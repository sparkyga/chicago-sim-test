import { ball, Field, STEP, type Ball, type What } from './ball';
import { LANES } from './table';

/** One game of NORTH SIDE: three balls, points, lamps, bonus, shoves and the tilt. No graphics here. Everything runs in the steps of the table, so the same presses at
 *  the same moments give the same game, whatever the picture does. */

export const BALLS = 3;
/** What things are worth. */
export const PAY = {
  sling: 10, gate: 50, lane: 100, inlane: 100, tank: 100, tankLit: 300, orbit: 500, star: 100, exit: 500, l: [500, 1000, 1500], stars: 1000, inning: 2000, letin: 10000, game: 25000,
  /** A stop of the L on the way to the end of the ball, and how many there are. */
  stop: 500, stops: 10,
};
export const INNINGS = 9;
/** Seconds: how long the tanks stay lit, the ball stays in the ballpark, and the letters blink. */
const LIT = 20, HELD = 1.1;
/** Two shoves in this many seconds are free. */
export const FREE = 5;
/** How long the raid takes the first two times, and later. */
export const RAID = 9, RERUN = 4;
/** The plunger. Nearly all of its speed goes into the climb, so the four exits lie within a tenth of a metre a second of each other. An old spring helps: after `from`
 *  seconds the ball just gets over the top, with `over`, and from there on what is left of its speed up there grows evenly, so that every exit has its own stretch of time.
 *  `time` is all the way out. */
export const PULL = { time: 1.45, from: 0.3, weak: 0.8, over: 1.57, gain: 1.05 };
/** Metres a second after holding it for `t` seconds. */
export const launch = (t: number) => { const q = Math.min(t, PULL.time); return q < PULL.from ? PULL.weak + (PULL.over - PULL.weak) * (q / PULL.from) : Math.hypot(PULL.over, PULL.gain * (q - PULL.from)); };

export type Phase = 'serve' | 'play' | 'bonus' | 'raid' | 'over';
/** Something to show or to hear: what, how much it was worth, and which one. */
export interface Note { what: 'lane' | 'exit' | 'inlane' | 'outlane' | 'tank' | 'sling' | 'star' | 'stars' | 'l' | 'orbit' | 'inning' | 'game' | 'goat' | 'gate' | 'letin' | 'bonus' | 'drain' | 'again' | 'shove' | 'tilt' | 'serve' | 'over' | 'two' | 'kick'; pay: number; i: number }

export class Round {
  readonly field: Field;
  score = 0;
  /** 1 to 3. */
  ball = 1;
  phase: Phase = 'serve';
  /** Seconds since the game and since this phase began. */
  time = 0; since = 0;
  /** G, O, A, T, and which of the four exits pays 500. */
  readonly goat = [false, false, false, false];
  exit = 0;
  readonly stars = [true, true, true, true];
  /** How often the bonus counts, and how many stops it has. */
  times = 1; stops = 1;
  /** Rides on the L with this ball, all of them, innings, and games won at the ballpark. */
  rides = 0; trips = 0; innings = 0; games = 0;
  /** The gate is open. */
  open = false;
  /** Seconds the tanks are still lit. */
  tanks = 0;
  /** Let in so often, best tank, raids so far. */
  letins = 0; raids = 0;
  /** Seconds the plunger has been held, or -1. */
  pull = -1;
  /** For the card. */
  readonly count = { tanks: 0, stars: 0, exits: 0, saves: 0 };
  tell: (n: Note) => void = () => {};
  /** What the table itself reports, for the sounds. */
  heard: (what: What, id: string, force: number, b: Ball) => void = () => {};

  private shoves: number[] = [];
  /** The ball has met a flipper, and whether one was given back already. */
  private met = false; private given = false;
  private hold = 0; private due = 0; private up = 0;
  /** Stops still to be counted, and seconds until the next one. */
  private rest = 0; private tick = 0;

  constructor(seed = 1) {
    this.field = new Field(seed);
    this.field.heard = (w, i, v, b) => this.hear(w, i, v, b);
    this.field.set('gate', true);
    this.exit = seed % LANES.length;
    this.serve();
  }

  private pay(what: Note['what'], n: number, i = 0) { this.score += n; this.tell({ what, pay: n, i }); }
  private stop() { if (this.stops < PAY.stops) this.stops++; }

  private serve() {
    this.phase = 'serve'; this.since = 0; this.pull = -1; this.met = false;
    this.field.balls.length = 0; this.field.balls.push(ball());
    this.tell({ what: 'serve', pay: 0, i: this.ball });
  }

  /** A button goes down or up: the flippers, or the one for plunger and shoves. */
  press(k: 'L' | 'R' | 'P', on: boolean) {
    if (k !== 'P') { const f = this.field.bats[k === 'L' ? 0 : 1]; f.on = on && this.phase !== 'raid' && this.phase !== 'over'; return; }
    if (this.field.balls.some((b) => b.at === 'rest') && this.phase !== 'raid') {
      if (on) this.pull = 0; else if (this.pull >= 0) { const v = launch(this.pull); this.pull = -1; this.field.plunge(v); if (this.phase === 'serve') { this.phase = 'play'; this.since = 0; } }
    } else if (on && this.phase === 'play') this.shove();
  }
  /** Forget a plunger that is being held: a menu came in between. */
  drop() { this.pull = -1; for (const f of this.field.bats) f.on = false; }

  /** Which way a shove sends the ball: `x` is what the player asks for, -1 to 1, or 0 for the way that helps: away from the wall it is about to fall along, and toward the nearer flipper in the middle. */
  lean = 0;
  private shove() {
    const f = this.field, low = f.balls.filter((b) => b.at === 'play').sort((a, b) => a.y - b.y)[0], t = this.time;
    this.shoves = this.shoves.filter((s) => t - s < FREE);
    this.shoves.push(t);
    if (this.shoves.length > 2) { this.tilt(); return; }
    let x = this.lean;
    if (!x && low) x = low.x < 0.1 ? 1 : low.x > 0.368 ? -1 : low.y < 0.3 ? (low.x < 0.234 ? -1 : 1) : low.vx < 0 ? 1 : -1;
    f.shove(x * 0.8, 0.75);
    this.tell({ what: 'shove', pay: 0, i: this.shoves.length });
  }
  /** Shoves that are left before it tilts. */
  get spare() { return 2 - this.shoves.filter((s) => this.time - s < FREE).length; }

  private tilt() {
    this.raids++; this.phase = 'raid'; this.since = 0; this.shoves = [];
    for (const f of this.field.bats) f.on = false;
    this.tell({ what: 'tilt', pay: 0, i: this.raids });
  }
  get raid() { return this.raids > 2 ? RERUN : RAID; }

  /** One step of the table. */
  step() {
    const f = this.field;
    this.time += STEP; this.since += STEP;
    if (this.pull >= 0) this.pull += STEP;
    if (this.phase === 'over') return;
    if (this.phase === 'raid') { if (this.since >= this.raid) this.end(false); return; } // the table is upside down: nothing rolls
    f.step();
    if (this.tanks > 0) this.tanks -= STEP;
    if (this.hold > 0 && (this.hold -= STEP) <= 0) { f.eject(); this.tell({ what: 'kick', pay: 0, i: 0 }); }
    if (this.due > 0 && (this.due -= STEP) <= 0) { f.balls.push(ball()); f.plunge(1.42); this.tell({ what: 'two', pay: 0, i: 0 }); }
    // The stars come back as soon as nothing is in their way.
    if (this.up > 0 && (this.up -= STEP) <= 0) { if ([0, 1, 2, 3].every((i) => f.clear(`star${i}`))) { this.stars.fill(true); for (let i = 0; i < 4; i++) f.set(`star${i}`, true); } else this.up = 0.05; }
    if (this.phase === 'bonus') { if ((this.tick -= STEP) <= 0) this.pour(); return; }
    if (this.phase === 'play' && this.due <= 0 && f.balls.every((b) => b.at === 'gone')) this.end(true);
  }

  /** The ball is over. With a tilt there is no bonus. */
  private end(fair: boolean) {
    if (fair && !this.met && !this.given) { this.given = true; this.count.saves++; this.serve(); this.tell({ what: 'again', pay: 0, i: this.ball }); return; } // it never came near a flipper: that one did not count
    this.phase = 'bonus'; this.since = 0; this.rest = fair ? this.stops * this.times : 0; this.tick = 0.45;
    this.field.balls.length = 0;
  }
  private pour() {
    if (this.rest > 0) { this.rest--; this.tick = this.times > 1 ? 0.075 : 0.1; this.pay('bonus', PAY.stop, this.rest); return; }
    this.stops = 1; this.times = 1; this.rides = 0; this.tanks = 0; this.given = false; this.hold = this.due = 0;
    if (this.ball >= BALLS) { this.phase = 'over'; this.since = 0; this.tell({ what: 'over', pay: 0, i: 0 }); return; }
    this.ball++; this.exit = (this.exit + 1) % LANES.length;
    this.serve();
  }

  private hear(what: What, id: string, v: number, b: Ball) {
    this.heard(what, id, v, b);
    if (this.phase === 'raid') return;
    switch (what) {
      case 'bat': this.met = true; break;
      case 'tank': this.count.tanks++; this.pay('tank', this.tanks > 0 ? PAY.tankLit : PAY.tank, Number(id[4])); break;
      case 'rubber': if (v === 9) this.pay('sling', PAY.sling, id === 'slingL' ? 0 : 1); break;
      case 'gate': if (v > 0.25) this.pay('gate', PAY.gate); break;
      case 'star': this.fall(Number(id[4])); break;
      case 'wire': this.over(id, v); break;
      case 'off': if (id === 'home') { this.trips++; const i = Math.min(this.rides++, 2); this.stop(); this.pay('l', PAY.l[i], i); } break;
      case 'cup': if (id === 'in') this.inning(); break;
      case 'out': this.tell({ what: 'drain', pay: 0, i: b.side }); break;
      case 'still': if (id !== 'plunger' && b.at === 'play') { this.field.shove(this.field.n % 2 ? 0.8 : -0.8, 0.9); this.tell({ what: 'kick', pay: 0, i: 1 }); } break; // an old man kicks the leg
    }
  }

  private fall(i: number) {
    if (!this.stars[i]) return;
    this.stars[i] = false; this.field.set(`star${i}`, false); this.count.stars++;
    this.pay('star', PAY.star, i);
    if (this.stars.some((s) => s)) return;
    this.times = 2; this.up = 0.9;
    this.pay('stars', PAY.stars, this.times);
  }

  private over(id: string, v: number) {
    const i = LANES.findIndex(([l]) => l === id);
    if (i >= 0) {
      if (i === this.exit) { this.count.exits++; this.exit = (this.exit + 1 + (this.field.n % 3)) % LANES.length; this.pay('exit', PAY.exit, i); } else this.pay('lane', PAY.lane, i);
      if (!this.goat[i] && !this.open) { this.goat[i] = true; this.stop(); if (this.goat.every((g) => g)) { this.open = true; this.field.set('gate', false); this.tell({ what: 'goat', pay: 0, i: 0 }); } }
    } else if (id === 'inL' || id === 'inR') { if (v < 0) this.pay('inlane', PAY.inlane, id === 'inL' ? 0 : 1); }
    else if (id === 'outL' || id === 'outR') { if (v < 0) this.tell({ what: 'outlane', pay: 0, i: id === 'outL' ? 0 : 1 }); }
    else if (id === 'orbit' && v > 0) { this.tanks = LIT; this.pay('orbit', PAY.orbit); }
    else if (id === 'letin' && v > 0 && this.open) {
      this.open = false; this.goat.fill(false); this.field.set('gate', true); this.letins++; this.stop();
      this.pay('letin', PAY.letin, this.letins);
      if (this.field.balls.filter((b) => b.at !== 'gone').length < 2) this.due = 1.2;
    }
  }

  private inning() {
    this.innings++; this.stop(); this.hold = HELD;
    if (this.innings < INNINGS) { this.pay('inning', PAY.inning, this.innings); return; }
    this.innings = 0; this.games++;
    this.pay('game', PAY.game, this.games);
  }
}
