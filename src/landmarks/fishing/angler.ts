import { Hole } from './hole';
import { GOLDEN, type Fight, type Rod } from './kinds';
import { after, follower, goldenOne, hunters, LURE, Swim, type Follower } from './lure';
import { deep, draw, patience, type Catch, type Env, type Past } from './odds';

/** One person with a rod: cast, wait for the bobber or bring the lure home or sit over a hole, strike, fight, land. Knows nothing about
 *  graphics, keys or the map, so a bot can play it as well as a person. Distances are metres from the player's feet, angles are measured from the
 *  direction of the cast, positive to the right. */

/** `swim` is a lure on its way home, `round` once around with it at one's feet, `jig` waiting over a hole in the ice. */
export type Phase = 'ready' | 'load' | 'fly' | 'wait' | 'swim' | 'round' | 'jig' | 'fight' | 'land' | 'back';
/** What just happened, for sounds, splashes and words. */
export type Cue = 'load' | 'dry' | 'cast' | 'plop' | 'nibble' | 'bite' | 'hook' | 'early' | 'late' | 'twitch' | 'wary' | 'home' | 'run' | 'jump' | 'burst' | 'sulk' | 'turn' | 'snap' | 'free' | 'land' | 'toss'
  | 'follow' | 'knock' | 'gone' | 'around' | 'half' | 'tap' | 'mark' | 'good' | 'hasty';

export interface Hands { /** The one button. */ hold: boolean; /** It was taken away, by a locked phone or a call, not let go. */ lost?: boolean; /** Rod leaned left (-1) or right (1). */ lean: number }

export interface Setup {
  env: () => Env;
  rod: () => Rod;
  past: Past;
  rnd: () => number;
  /** Nearest and farthest metre of open water ahead, or null when there is none to cast into. */
  reach: () => [number, number] | null;
  /** 0..1: how close a sign of fish is to the bobber. */
  sign: (dist: number, side: number) => number;
  /** The fish that can be seen beside the bobber, if there is one. */
  seen?: (dist: number, side: number) => Catch | null;
  /** Is there open water here? */
  free: (dist: number, side: number) => boolean;
  /** A lure is on the line instead of the bobber. */
  lure?: () => boolean;
  /** Metres of water under the hole, for whoever sits on the ice. There is no cast then. */
  deep?: number;
  /** A derby: waits are halved, and half of the small ones give way to something bigger. */
  brisk?: () => boolean;
}

/** One thing a hooked fish does: how long, how hard it pulls, how much line that takes, how fast it goes sideways. */
interface Move { name: 'rest' | 'swim' | 'run' | 'jump' | 'sulk' | 'dart' | 'burst'; t: number; e: number; out: number; swim: number }
type Style = (f: Fish, rnd: () => number) => Move;

const m = (name: Move['name'], t: number, e: number, out: number, swim: number): Move => ({ name, t, e, out, swim });
const rest = (r: number) => m('rest', 0.8 + 0.9 * r, 0.2, 0, 0.35), swim = (r: number, e = 0.55) => m('swim', 1.3 + 1.5 * r, e, 0.15, 1), run = (r: number, e = 1.15) => m('run', 1 + 1.1 * r, e, 1, 0.8), jump = () => m('jump', 1, 1.55, 0.3, 0.5);

/** Every kind fights in its own way. Each returns the next move. */
const STYLES: Record<Fight, Style> = {
  // Short jerks from side to side: sunfish, gobies, rock bass.
  dart: (f, rnd) => (f.move.name === 'dart' ? rest(rnd() * 0.5) : m('dart', 0.4 + 0.35 * rnd(), 1.05, 0.25, 1.9)),
  // Never still, never strong: perch, crappie, shad.
  flutter: (f, rnd) => (f.move.e > 0.8 ? m('swim', 0.35 + 0.3 * rnd(), 0.4, 0, 1.2) : m('dart', 0.45 + 0.5 * rnd(), 1.12, 0.2, 1.4)),
  // Runs for the rocks, sometimes jumps.
  bass: (f, rnd) => (f.move.name === 'run' ? (f.energy > 0.45 && rnd() < 0.4 ? jump() : rest(rnd())) : f.move.name === 'jump' ? rest(rnd()) : rnd() < 0.62 ? run(rnd(), 1.2) : swim(rnd(), 0.7)),
  // Slow and long: carp and drum.
  haul: (f, rnd) => (f.move.name === 'run' ? (rnd() < 0.6 ? swim(rnd(), 0.6) : rest(rnd())) : m('run', 1.8 + 1.6 * rnd(), 1.08, 0.8, 0.6)),
  // Long runs and leaps. Give line when it jumps.
  salmon: (f, rnd) => (f.move.name === 'run' ? (rnd() < 0.3 + 0.35 * f.energy ? jump() : rest(rnd())) : f.move.name === 'jump' ? (rnd() < 0.25 ? run(rnd() * 0.5) : rest(rnd())) : rnd() < 0.7 ? run(rnd(), 1.25) : swim(rnd(), 0.65)),
  // Goes deep and stays there until it is pulled off balance.
  sulk: (f, rnd) => (f.move.name === 'sulk' ? run(rnd() * 0.7, 1.1) : f.move.name === 'run' ? swim(rnd(), 0.55) : m('sulk', 2.6 + 2.2 * rnd(), 0.8, 0, 0)),
  // Comes along quietly, then wakes up beside the wall.
  burst: (f, rnd) => (f.woken && f.move.name !== 'burst' && f.energy > 0.25 && rnd() < 0.75 ? m('burst', 1.1 + 0.8 * rnd(), 1.45, 1.3, 1) : f.move.name === 'burst' ? rest(rnd()) : rnd() < 0.3 ? run(rnd() * 0.6, 1.05) : swim(rnd(), 0.5)),
  // One long calm walk with a heavy dog.
  cruise: (f, rnd) => (f.move.name === 'swim' ? m('run', 2 + 1.8 * rnd(), 0.98, 0.75, 0.5) : f.move.name === 'run' && rnd() < 0.35 ? rest(rnd()) : m('swim', 2.4 + 2 * rnd(), 0.72, 0.2, 0.6)),
  // A bit of everything, but it always takes a breath in between.
  golden: (f, rnd) => { if (f.move.name !== 'rest' && f.move.name !== 'swim') return rnd() < 0.55 ? rest(0.3 + 0.7 * rnd()) : swim(rnd() * 0.6, 0.6); const u = rnd(); return u < 0.4 ? run(rnd(), 1.22) : u < 0.65 ? jump() : u < 0.82 ? m('dart', 0.6 + 0.4 * rnd(), 1.1, 0.3, 2) : m('sulk', 1.8 + rnd(), 0.85, 0, 0); },
};

/** A fish on the line. */
export interface Fish {
  what: Catch;
  move: Move;
  left: number;
  /** Effort now, following the move. */
  e: number;
  /** 1 fresh, 0 worn out. */
  energy: number;
  /** Seconds of hard work it has in it. */
  stamina: number;
  /** How hard it pulls against this rod. */
  power: number;
  side: number;
  dir: 1 | -1;
  /** Seconds until it turns round. */
  turn: number;
  /** The late burst has started. */
  woken: boolean;
  /** Clean strike 1, sloppy 0.7. */
  hook: number;
  /** When a badly set hook slips out, in seconds of the fight. */
  slips: number;
  /** It has shaken its head in this leap already. */
  shook: boolean;
  scares: number;
  /** Seconds since the fight began. */
  age: number;
}

interface Plan { what: Catch; /** When it takes the bait. */ at: number; nibbles: number[]; window: number; /** It has already come back once. */ again: boolean }

/** How a fight feels: seconds for the fish to get going and for the line to tighten and ease, pull of the reel and of
 *  the fish, how fast the line frays and snaps, chances of a slipped and of a thrown hook, how much longer somebody lasts who has chased a lure. Tuned with the bots in tests/browser/fishing-odds.cjs. */
export const T_ = { fish: 0.2, rise: 0.24, fall: 0.15, base: 0.24, gain: 1.05, fray: 0.085, fray2: 0.48, snap: 0.58, snap2: 2.1, slip: 0.04, shake: 0.05, chased: 1.6 };

/** Seconds for the power to rise and fall once. */
export const SWING = 2.9;
export const SHOW = 4, TOSS = 0.7, BRISK = 1.2 + TOSS;
/** Casts until the line is as strict as it gets. */
export const GREEN = 30;
const NEAREST = 3.5;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export class Angler {
  phase: Phase = 'ready';
  /** Seconds in this phase. */
  t = 0;
  /** Strength of the cast, 0 to 1. */
  power = 0;
  /** Where the bobber is, or the fish while fighting. */
  dist = 0; side = 0;
  /** Where the bobber would land now. */
  aim = 0;
  /** How far under the bobber is: 0 floats, 1 gone. */
  dip = 0;
  /** Pull on the line. Above `limit` it is in danger, near 0 it hangs loose. */
  tension = 0;
  /** What the line stands. Every moment above it frays the line, so it sinks during a clumsy fight. */
  limit = 1;
  /** Line about to snap, and hook about to fall out: 0 to 1. */
  strain = 0; slack = 0;
  /** Line is coming in. */
  reeling = false;
  fish: Fish | null = null;
  /** What was on the hook last. */
  got: Catch | null = null;
  /** 0 nobody near, 1 at the bait: for the shadow under the bobber. */
  coming = 0;
  /** Seconds of flight of the cast. */
  flight = 1;
  cues: Cue[] = [];
  /** Who is about to bite. */
  plan: Plan | null = null;
  /** The lure on its way home, and whoever follows it. */
  swim: Swim | null = null;
  /** Once around: turns made, and which way the last one went. */
  turns = 0; private way = 0;
  /** The hole one sits at. */
  readonly hole: Hole | null = null;

  private was = false; private leaned = false;
  private held = 0;
  private fuss = 0; private wary = 0; private twitched = -9;
  private near = 2;
  private sign = 0;
  private show = SHOW;
  private nib = 0;
  /** The last visible fish that looked at the bait, and seconds until somebody looks again. */
  private asked: Catch | null = null; private ask = 0;

  constructor(private o: Setup) {
    if (o.deep) { this.hole = new Hole(o.deep, () => o.rnd(), () => this.comer(o.deep!), () => (o.brisk?.() ? 0.5 : 1)); this.phase = 'jig'; }
  }
  private get brisk() { return !!this.o.brisk?.(); }

  /** Somebody comes by under the ice: most keep near the bottom. The golden one as often as on half a cast. */
  private comer(depth: number) {
    const { rnd } = this.o, e = this.o.env(), r = this.o.rod();
    let what = draw(e, rnd() < 0.5 ? r : { ...r, gold: 0 }, this.o.past, rnd, 0, 0.55);
    for (let i = 0; i < 9 && (!what.kind || what.kind.turtle || what.kind.fight === 'cruise'); i++) what = draw(e, { ...r, gold: 0 }, this.o.past, rnd, 0, 0.55); // no boots on the sounder, and nobody who does not fit through the hole
    if (this.brisk) what = this.bigger(what);
    return { what, d: rnd() < 0.7 ? depth * (0.74 + 0.24 * rnd()) : depth * (0.22 + 0.54 * rnd()) };
  }
  /** In a derby every second small one gives way to something that is worth the ruler. */
  private bigger(c: Catch): Catch {
    const { rnd } = this.o;
    if (c.kind && c.kind.lb < 0.6 && rnd() < 0.5) for (let i = 0; i < 6; i++) { const b = draw(this.o.env(), this.o.rod(), this.o.past, rnd, 1, 1); if (b.kind && b.kind.lb >= 0.6) return b; }
    return c;
  }

  /** A bite is on and can be struck. */
  get biting() { return this.phase === 'jig' ? !!this.hole!.bite : this.phase === 'swim' ? this.swim!.hit >= 0 : this.phase === 'wait' && !!this.plan && this.t >= this.plan.at && this.t < this.plan.at + this.plan.window; }

  private go(p: Phase) { this.phase = p; this.t = 0; }

  /** Time is up: whatever is on the line lets go, and nothing goes on until the next cast. */
  halt() { this.fish = null; this.plan = null; this.swim = null; this.tension = this.strain = this.slack = this.coming = this.dip = 0; this.reeling = false; this.was = true; if (this.hole) { this.hole.again(); this.go('jig'); } else this.go('ready'); }

  /** The feet have moved: where the bobber or the fish is from here. */
  moved(d: number, s: number) { this.dist = d; this.side = s; if (this.fish) this.fish.side = s; }

  /** Hold up the catch a little longer. */
  linger(s: number) { this.show += s; }
  /** Seconds until the catch is back in the water. */
  get remains() { return this.show - this.t; }

  step(dt: number, h: Hands) {
    for (let left = Math.min(dt, 0.25); left > 1e-6; left -= 1 / 60) this.tick(Math.min(left, 1 / 60), h);
  }

  private tick(dt: number, h: Hands) {
    const press = h.hold && !this.was;
    this.was = h.hold;
    this.t += dt;
    switch (this.phase) {
      case 'ready': {
        const w = this.o.reach();
        this.aim = w ? this.landing(w) : 0;
        if (!press) break;
        if (!w) { this.cues.push('dry'); break; }
        this.power = 0;
        this.go('load'); this.cues.push('load');
        break;
      }
      case 'load': {
        const w = this.o.reach();
        this.power = 0.5 - 0.5 * Math.cos((this.t / SWING) * 2 * Math.PI);
        this.aim = w ? this.landing(w) : 0;
        if (h.hold) break;
        if (h.lost) { this.go('ready'); break; }
        if (!w) { this.go('ready'); this.cues.push('dry'); break; }
        this.near = w[0];
        this.dist = this.aim; this.side = 0;
        this.flight = 0.4 + 0.042 * this.dist;
        this.go('fly'); this.cues.push('cast');
        break;
      }
      case 'fly':
        if (this.t < this.flight) break;
        this.cues.push('plop');
        this.settle();
        break;
      case 'wait': this.waiting(dt, h, press); break;
      case 'swim': this.luring(dt, h); break;
      case 'round': this.around(h); break;
      case 'jig': this.jigging(dt, h, press); break;
      case 'fight': this.fighting(dt, h); break;
      case 'land':
        if (press && !this.brisk && this.t > 0.9 && this.t < this.show - TOSS) this.t = this.show - TOSS; // a derby takes its time to measure
        if (this.t >= this.show - TOSS && this.t - dt < this.show - TOSS) this.cues.push('toss');
        if (this.t >= this.show) this.home();
        break;
      case 'back':
        // The line comes home by itself.
        this.tension = 0;
        this.dist += ((this.hole ? 0.3 : 1.5) - this.dist) * (1 - Math.exp(-5 * dt));
        if (this.t > 1.3 || (press && this.t > 0.3)) this.home();
    }
  }

  /** Ready for the next cast, or the jig goes down again. */
  private home() { this.swim = null; if (this.hole) { this.hole.again(); this.go('jig'); } else this.go('ready'); }

  private landing([a, b]: [number, number]) { return clamp(NEAREST + (this.o.rod().cast - NEAREST) * this.power, Math.min(a + 0.8, (a + b) / 2), Math.max(b - 0.8, (a + b) / 2)); }

  /** The bobber lies on the water: decide who comes. */
  private settle() {
    const e = this.o.env(), r = this.o.rod();
    if (this.o.lure?.()) {
      // Whatever lies on its way home counts: rings, weeds, a post. And a shadow it passes is one certain fish.
      const { rnd, past } = this.o, from = this.dist;
      let sign = 0, seen: Follower | null = null;
      for (let d = from; d > this.near + 1; d -= 1) { sign = Math.max(sign, this.o.sign(d, this.side)); seen ??= after(this.o.seen?.(d, this.side)); }
      this.dip = this.coming = this.held = 0; this.turns = this.way = 0;
      const gold = goldenOne(e, r, past, rnd), h = hunters(e, r, sign, from), sure = gold ?? seen, often = LURE.comes + (sign > 0.4 ? LURE.sign : 0), chance = gold ? 1 : seen ? 0.85 : this.brisk ? (h.often ? 1.15 * often : 0) : h.often * often;
      this.swim = new Swim(from, rnd, chance, () => sure ?? follower(h.l, rnd, sign, this.brisk), Math.max(LURE.home, this.near + 0.5));
      this.go('swim');
      return;
    }
    this.sign = this.o.sign(this.dist, this.side);
    this.dip = 0; this.fuss = 0; this.wary = 0; this.coming = 0; this.held = 0; this.nib = 0; this.twitched = -9; this.asked = null; this.ask = 0;
    this.go('wait');
    this.invite(draw(e, r, this.o.past, this.o.rnd, this.sign, deep(this.dist)), patience(e, r, this.o.rnd, this.sign));
  }

  /** What one sees is what bites: a shadow right beside the bobber usually takes the bait, whoever else was on the way. */
  private meet() {
    const { rnd } = this.o, p = this.plan!, c = this.o.seen?.(this.dist, this.side);
    if (!c || c === this.asked || c === p.what || p.what.kind === GOLDEN || this.wary || p.at - this.t < 1.2) return;
    this.asked = c;
    if (rnd() < 0.85) this.invite(c, 1.6 + 2.2 * rnd());
  }

  private invite(what: Catch, wait: number, again = false) {
    if (this.brisk) { wait = Math.max(1.6, wait * 0.5); if (!again) what = this.bigger(what); }
    const { rnd } = this.o, at = this.t + wait, nibbles: number[] = [];
    if (what.kind) for (let i = 0, t = at, n = Math.floor(rnd() * 3.4); i < n; i++) { t -= 0.95 + 1.15 * rnd(); if (t > this.t + 0.8) nibbles.unshift(t); }
    this.plan = { what, at, nibbles, window: (what.kind?.window ?? 1.6) * this.o.rod().feel, again };
  }

  private waiting(dt: number, h: Hands, press: boolean) {
    const p = this.plan!, { rnd } = this.o, bite = this.t - p.at;
    this.fuss = Math.max(0, this.fuss - 0.32 * dt);
    this.wary = Math.max(0, this.wary - dt);
    this.nib = Math.max(0, this.nib - dt);
    this.held = h.hold ? this.held + dt : 0;

    if (bite >= 0 && bite < dt && this.wary) { this.shift(1.5 + 2.5 * rnd()); return; } // not while somebody hammers on the line
    if (bite >= 0) {
      if (bite < dt) this.cues.push('bite');
      this.coming = 1;
      if (press) { this.plan = null; this.hook(p.what, bite / p.window); return; }
      if (bite > p.window) { this.cues.push('late'); this.plan = null; this.dip = 0; this.coming = 0; this.go('back'); return; }
      this.dip += (1 - this.dip) * (1 - Math.exp(-22 * dt));
      return;
    }

    // Reeling in slowly, to bring the bobber somewhere better or to cast again.
    const reeled = this.reeling;
    this.reeling = this.held > 0.45;
    if (this.reeling) {
      this.shift(dt);
      this.dist -= this.o.rod().reel * 0.8 * dt;
      this.dip = 0;
      this.coming = Math.max(0, this.coming - dt);
      if (this.dist <= this.near + 0.7) { this.reeling = false; this.plan = null; this.cues.push('home'); this.go('ready'); }
      return;
    }
    if (reeled) { const s = this.o.sign(this.dist, this.side); if (s > this.sign + 0.25) this.shift(-0.36 * (s - this.sign) * (p.at - this.t)); this.sign = s; }

    if ((this.ask -= dt) <= 0 && !this.nib) { this.ask = 0.25; this.meet(); if (this.plan !== p) return; }

    const n = p.nibbles[0];
    if (n !== undefined && this.t >= n) { p.nibbles.shift(); this.nib = 0.55; this.cues.push('nibble'); }
    this.dip = this.nib > 0.15 ? 0.34 * Math.sin(((0.55 - this.nib) / 0.4) * Math.PI) : 0;
    this.coming = clamp(1 - ((n ?? p.at) - this.t) / 5, this.nib > 0 ? 0.9 : 0, 1);

    const lean = Math.abs(h.lean) > 0.5, move = press || (lean && !this.leaned);
    this.leaned = lean;
    if (h.lean) { const s = clamp(this.side + h.lean * 0.05 * dt, -0.3, 0.3); if (this.o.free(this.dist, s)) this.side = s; } // drags the bobber along, toward a fish perhaps
    if (!move) return;
    if (press && this.nib > 0) {
      // Pulled the bait away from a fish that was only tasting. It may come back, once.
      this.cues.push('early');
      this.nib = 0;
      const back = !p.again && (p.what.kind === GOLDEN || rnd() < 0.6);
      this.invite(back ? p.what : draw(this.o.env(), this.o.rod(), this.o.past, rnd, this.sign, deep(this.dist)), back ? 2.4 + 2.6 * rnd() : 5 + 5 * rnd(), back);
      return;
    }
    // A twitch now and then helps a little. Too many scare everybody off for a while.
    this.fuss += 1;
    if (this.fuss > 2.4) { if (!this.wary) this.cues.push('wary'); this.wary = 3; this.shift(Math.min(2.5, Math.max(0, 25 - p.at))); } else { if (this.t - this.twitched > 1.3) this.shift(-0.14 * (p.at - this.t)); this.asked = null; this.cues.push('twitch'); } // and whoever was not convinced has another look
    this.twitched = this.t;
  }

  private shift(s: number) { const p = this.plan!; p.at += s; p.nibbles = p.nibbles.map((n) => n + s).filter((n) => n > this.t); }

  /** A lure on its way home. */
  private luring(dt: number, h: Hands) {
    const s = this.swim!, was = s.followed, struck = s.hit >= 0;
    s.step(dt, h.hold);
    this.dist = s.d; this.reeling = h.hold && s.hit < 0;
    this.tension = this.reeling ? 0.12 : 0;
    if (h.lean) { const a = clamp(this.side + h.lean * 0.07 * dt, -0.4, 0.4); if (this.o.free(this.dist, a)) this.side = a; }
    if (!was && s.followed) this.cues.push('follow');
    if (!struck && s.hit >= 0) this.cues.push('knock');
    if (!s.over) return;
    this.reeling = false;
    if (s.over === 'hook') { const w = s.who!.what; this.swim = null; this.hook(w, clamp(s.hit / LURE.hit, 0, 1), T_.chased); }
    else if (s.over === 'miss') { this.cues.push('late'); this.go('back'); }
    else if (s.over === 'gone') { this.cues.push('gone'); this.go('back'); }
    else if (s.followed) { this.cues.push('around'); this.turns = this.way = 0; this.go('round'); }
    else { this.cues.push('home'); this.home(); }
  }

  /** Whoever is still there gets the lure led round once more: left, right, left, right. */
  private around(h: Hands) {
    const side = Math.abs(h.lean) > 0.5 ? Math.sign(h.lean) : 0;
    if (side && side !== this.way) { this.way = side; this.turns++; this.cues.push('half'); }
    if (this.turns >= 4) { const w = this.swim!.who!.what; this.swim = null; if (this.o.rnd() < LURE.edge) { this.cues.push('knock'); this.hook(w, 0, T_.chased); this.last = true; } else { this.cues.push('gone'); this.go('back'); } } else if (this.t > LURE.around) { this.cues.push('gone'); this.go('back'); }
  }
  /** The fish on the line made up its mind at one's feet. */
  last = false;

  /** Sitting over a hole. */
  private jigging(dt: number, h: Hands, press: boolean) {
    const H = this.hole!;
    this.held = h.hold ? this.held + dt : 0;
    const k = H.step(dt, h.hold, press, this.held);
    this.dist = H.y; this.side = 0; this.reeling = h.hold && this.held > 0.25 && !H.bite; this.tension = this.reeling ? 0.1 : 0;
    this.dip = H.bite ? 1 : 0;
    if (H.cues.length) { for (const c of H.cues) if (c !== 'hook') this.cues.push(c); H.cues.length = 0; }
    if (k) { this.near = 0.35; this.hook(k.what, 0.3); }
  }

  private hook(what: Catch, late: number, stamina = 1) {
    const { rnd } = this.o, q = what.kind, r = this.o.rod(), lb = what.lb * (q?.pull ?? 0.8);
    this.last = false;
    this.got = what;
    if (what.junk?.id === 'duck') { this.show = 2.7; this.dip = 0; this.go('land'); this.cues.push('land'); return; } // nobody reels in a duck
    this.fish = {
      what, move: rest(0), left: q ? 0.35 : 99, e: 0.3, energy: q && q !== GOLDEN && what.lb > 3 && rnd() < 0.1 ? 0.25 : 1 /* one in ten big ones comes tired */, stamina: Math.max(2.6, 7.4 * lb ** 0.62) * stamina, power: 0.42 + 0.5 * Math.sqrt(lb / r.hold),
      side: this.side, dir: rnd() < 0.5 ? 1 : -1, turn: 1.2 + 1.5 * rnd(), woken: false, hook: late < 0.6 ? 1 : 0.72, slips: rnd() < (late < 0.6 ? T_.slip : T_.slip * 3.5) ? 0.8 + 5 * rnd() : 1e9, shook: false, scares: 0, age: 0,
    };
    this.tension = 0.3; this.limit = 1; this.strain = this.slack = 0; this.dip = 1;
    this.go('fight');
    this.cues.push('hook');
  }

  private fighting(dt: number, h: Hands) {
    const f = this.fish!, r = this.o.rod(), { rnd } = this.o, q = f.what.kind, gold = q === GOLDEN;
    f.age += dt;
    if ((f.left -= dt) <= 0) this.next(f, q ? STYLES[q.fight](f, rnd) : rest(1));
    const v = f.move, tired = 0.24 + 0.76 * f.energy;
    f.e += (v.e * tired - f.e) * (1 - Math.exp(-dt / T_.fish));

    // Leaning away from where the fish is heading wears it out. Leaning the same way only strains the line.
    const against = v.name === 'sulk' || !q ? 0 : clamp(-h.lean * f.dir, -1, 1), P = f.power * f.e;
    const stuck = v.name === 'sulk' ? Math.min(0.42, (v.t - f.left) * 0.2) : 0;
    const want = (h.hold ? T_.base + T_.gain * P + stuck : 0.5 * P) + (against < -0.3 ? 0.13 : against > 0.3 ? 0.03 : 0);
    this.tension += (want - this.tension) * (1 - Math.exp(-dt / (want > this.tension ? T_.rise : T_.fall)));
    const T = this.tension, over = T - this.limit;

    this.reeling = h.hold;
    const gain = h.hold ? r.reel * Math.max(0, 1.1 - T) * (v.name === 'sulk' ? 0.12 : 1) : 0, loss = P * v.out * (h.hold ? 0.4 : 1) * 3;
    const to = Math.min(this.dist + (loss - gain) * dt, 46);
    // Not over the far bank and not through a dock: there it slides along until the way is open. Straight ahead it always comes in.
    if (this.o.free(to, f.side) || (to < this.dist && Math.abs(f.side) < 0.02)) this.dist = to; else f.side -= Math.sign(f.side) * Math.min(Math.abs(f.side), 0.35 * dt);
    f.energy = Math.max(0, f.energy - (dt * (0.22 + 0.7 * Math.min(1.2, T)) * (1 + 1.15 * Math.max(0, against))) / f.stamina);
    // Pulling it off balance to one side gets a sulking fish going again.
    if (v.name === 'sulk' && Math.abs(h.lean) > 0.4) f.left -= dt * 1.6;

    // Sideways: it turns by itself, sooner when it is held back, and at the edge of the water.
    if ((f.turn -= dt * (1 + 0.9 * Math.max(0, against))) <= 0) this.about(f);
    const step = f.dir * v.swim * 0.17 * (0.4 + 0.6 * tired) * Math.min(1.6, 9 / Math.max(4, this.dist)) * dt, s = f.side + step;
    if ((Math.abs(s) > 0.62 && Math.sign(s) === f.dir) || !this.o.free(this.dist, s)) this.about(f); else f.side = s;
    this.side = f.side;

    // Too much for too long snaps the line, slack for too long frees the fish. Beginners get a line that forgives more.
    const mercy = 0.3 + 0.7 * Math.min(1, this.o.past.casts / GREEN);
    if (over > 0) this.limit = Math.max(0.6, this.limit - (T_.fray + T_.fray2 * over) * mercy * dt);
    this.strain = clamp(this.strain + (over > 0 ? (T_.snap + T_.snap2 * over) * (gold ? 0.8 : 1) * mercy : -0.75) * dt, 0, 1);
    this.slack = clamp(this.slack + (T < 0.13 && f.age > 0.8 ? 1 / (2.5 * f.hook * (gold ? 1.2 : 1)) : -1.2) * dt, 0, 1);
    if (this.strain >= 1 && q) { this.lose('snap'); return; }
    if ((this.slack >= 1 || f.age > f.slips) && q) { this.lose('free'); return; }
    // In the air it shakes its head. A tight line then gives the hook away.
    if ((v.name === 'jump' || v.name === 'burst') && !f.shook && v.t - f.left > 0.55) {
      f.shook = true;
      if (q && rnd() < (T_.shake + (T > 0.85 * this.limit ? 0.16 : 0)) / f.hook * (v.name === 'burst' ? 0.45 : gold ? 0.7 : 1)) { this.lose('free'); return; }
    }

    if (q && !f.woken && q.fight === 'burst' && this.dist < this.near + 4.2) { f.woken = true; if (f.energy > 0.2) this.next(f, m('burst', 1.4 + 0.7 * rnd(), 1.5, 1.3, 1)); }
    if (this.dist > this.near + 0.5) return;
    this.dist = this.near + 0.5;
    if (q && f.energy > 0.42 && f.what.lb > 1.4 && f.scares < 4) { f.scares++; this.next(f, run(rnd() * 0.4, 1.12)); return; } // it has seen you
    this.fish = null;
    this.tension = this.strain = this.slack = 0;
    this.reeling = false;
    this.show = this.brisk ? BRISK : SHOW;
    this.go('land');
    this.cues.push('land');
  }

  private next(f: Fish, v: Move) {
    f.move = v; f.left = v.t; f.shook = false;
    if (v.name === 'dart') this.about(f);
    if (v.name === 'run' || v.name === 'jump' || v.name === 'burst' || v.name === 'sulk') this.cues.push(v.name);
  }

  private about(f: Fish) { f.dir = -f.dir as 1 | -1; f.turn = 1.5 + 2 * this.o.rnd(); this.cues.push('turn'); }

  private lose(why: 'snap' | 'free') { this.fish = null; this.tension = this.strain = this.slack = 0; this.reeling = false; this.dip = 0; this.cues.push(why); this.go('back'); }
}
