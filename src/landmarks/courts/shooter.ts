import type { V3 } from '../../anim/rig';
import { audio } from '../../core/audio';
import type { Mode, Person } from '../../render/people';
import { U } from '../../render/materials';
import { R, type Ball, type Hoop } from './ball';
import type { Court } from './data';
import { Beat, type Spot } from './doll';
import { along, drive } from './drive';
import { turnTo, type Hoops, type Yard } from './hoops';
import { marks } from './look';
import { motion, type Swing } from './motion';
import { arm, at, AT_BALL, bounce, carried, follow, handed, HIT, mirror, row, SCOOPED, take, type Row } from './moves';
import { Puppet } from './puppet';
import { HOW, type Kind, type Shot } from './shots';
import { sound } from './sounds';
import { chance, decided, slam } from './throw';

const { sin, cos, atan2, hypot, min, max, abs, PI } = Math;
const smooth = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Something that takes a while: goes on by one frame each time it is asked. */
export type Step = Generator<undefined, void, void>;

export interface Skill {
  /** Height, 1 is the player. */
  size: number;
  /** How often they score from 3.5 m, and how much less for every metre more. */
  base: number; slope: number;
  /** Their own way to shoot, and from how far on it is their own. */
  own: Kind; from?: number;
  /** What they throw by themselves: way, how often, from how far to how far. */
  likes: [Kind, number, number, number][];
}

/** Somebody who plays basketball by themselves with a ball of their own: walks to a spot, shoots, goes after the ball, begins again. A game can take over with `run`. */
export class Shooter {
  x = 0; y = 0; z = 0; yaw = 0;
  /** Metres per second. */
  v = 0;
  readonly puppet: Puppet;
  readonly ball: Ball;
  /** In their hands? */
  has = true;
  /** What they are in the middle of, and the shot that is in the air or has just landed. */
  swing: Swing | null = null; shot: Shot | null = null;
  /** Do they stop for the player? Decided by whoever looks after them. */
  company = false;
  /** Where their ball should come down after a shot, if not where they stand. */
  wants: [number, number] | null = null;
  /** Whose turn is it to step aside when the two meet? Normally the player's. */
  yields = false;
  /** Seconds they have been waving at the player. */
  waves = 0;
  /** Where they look, if not where the body does. */
  eyes: { x: number; y: number; z: number } | null = null;
  private script: Step | null = null;
  protected dt = 0;
  private drawn = false;
  private beat = new Beat(); private hand: 1 | -1 = 1;
  /** Counts turns on the spot, so that the body finds its way round. */
  private turns = 0;
  private r = row(); private r2 = row();
  /** The way the ball is held, since when, and where it was before. */
  private grip = ''; private since = 9; private from: V3 = [0, 0, 0];
  private walked = 0; private shoe = 1; private shots = 0;
  /** What People shows when they are too far away for a pose of their own. */
  private far: [Mode, number] = ['stand', 0];

  constructor(readonly H: Hoops, readonly yard: Yard, readonly i: number, readonly court: Court, public hoop: Hoop, readonly skill: Skill, readonly rnd: () => number = Math.random) {
    this.ball = yard.balls[i]; this.puppet = new Puppet(skill.size, 7 + i * 31 + yard.id, (x, z) => yard.ground.y(x, z));
    H.led.add(this.ball);
  }

  /** Stand somewhere, at once, with the ball in the hands. */
  put(x: number, z: number, yaw: number) { this.x = x; this.z = z; this.y = this.ground(x, z); this.yaw = yaw; this.v = 0; this.swing = null; this.take(); this.grip = ''; }
  /** Do this from now on. When it is over they stand and wait. */
  run(s: Step | null) { this.script = s; this.swing = null; }
  get idle() { return !this.script; }

  protected ground(x: number, z: number) { return this.yard.ground.y(x, z); }
  protected get spot(): Spot { return { x: this.x, y: this.y, z: this.z, yaw: this.yaw }; }
  private near(range = 45) { return audio.near(this.x, this.z, range); }

  tick(dt: number) {
    if (dt <= 0) return;
    this.dt = dt; this.drawn = false; this.puppet.asleep = (this.worn -= dt) < 0;
    this.wasX = this.x; this.wasZ = this.z;
    const now = this.script;
    if (now?.next().done && this.script === now) this.script = null;
    if (!this.drawn) this.stand();
    this.apart();
    if (this.has) { const b = this.ball, q = this.yard.turn[this.i]; this.H.roll(q, b, dt); this.yard.cast.put(this.i + 2, b.x, b.y, b.z, q); }
  }

  private worn = 0;
  /** Put it onto a person, every frame while there is one. */
  wear(q: Person) {
    this.worn = 0.5;
    const C = this.H.g.stage.camera.position, close = hypot(q.x - C.x, q.y - C.y, q.z - C.z) < 31;
    q.x = this.x; q.y = this.y; q.z = this.z; q.yaw = this.yaw; q.scale = this.skill.size; q.pose = null;
    if (q.bones?.body !== this.puppet.body) q.bones = { body: this.puppet.body, grip: this.puppet.grip };
    [q.mode, q.speed] = close ? ['stand', 0] : this.far;
    q.look = this.eyes;
  }

  /** Nobody walks through anybody. */
  private apart() {
    const { g } = this.H, P = g.player, dx = P.x - this.x, dz = P.z - this.z, d = hypot(dx, dz), room = 0.52;
    if (d >= room || abs(P.y - this.y) > 1.2 || !g.garage.walking) return;
    const k = d > 0.01 ? room / d : 0;
    if (this.yields && !this.swing) { this.x = P.x - (k ? dx * k : room); this.z = P.z - dz * k; this.y = this.ground(this.x, this.z); return; }
    P.x = this.x + (k ? dx * k : room); P.z = this.z + dz * k;
  }

  // ---------------------------------------------------------------- the ball --
  /** It is in their hands from now on. */
  take() { const b = this.ball; this.has = true; this.H.led.add(b); b.still = false; b.touches.length = 0; b.made = null; }
  /** Hold the ball at a place in the frame of the figure. It comes there from wherever it was. */
  private carry(how: string, p: V3, turn = 0, ease = 0.18): V3 {
    const b = this.ball, s = this.spot, { puppet: A, dt } = this;
    if (how !== this.grip) { if (this.grip || hypot(b.x - this.x, b.z - this.z) < 2) { this.from = A.inside(s, b.x, b.y, b.z); this.since = 0; } else this.since = 9; this.grip = how; }
    this.since += dt;
    const k = smooth(0, ease, this.since), q: V3 = [this.from[0] + (p[0] - this.from[0]) * k, this.from[1] + (p[1] - this.from[1]) * k, this.from[2] + (p[2] - this.from[2]) * k], [x, y, z] = A.outside(s, q);
    b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt; b.vz = (z - b.z) / dt; b.x = x; b.y = y; b.z = z;
    b.wx = cos(s.yaw) * -turn; b.wz = sin(s.yaw) * turn; b.wy = 0;
    return q;
  }
  private bounced(v: number): { ball: V3; palm: V3 } {
    const o = carried(v), u = this.beat.b, side = o[2] * this.hand, [x, , z] = this.puppet.outside(this.spot, [o[0], 0, side]), low = (this.ground(x, z) + R - this.y) / this.skill.size, top = o[1];
    return { ball: [o[0], low + (top - low) * bounce(u), side], palm: [o[0] - 0.01, low + (top - low) * follow(u) + R, side] };
  }
  private dribble(v: number): [V3, boolean] {
    if (this.beat.update(this.dt, v, this.puppet.lead, HIT, this.hand)) { sound.bounce(4, this.near() * 0.55); marks.add(this.ball.x, this.ball.z, 0.12); }
    const d = this.bounced(v), q = this.carry('dribble', d.ball, 3), on = handed(this.beat.b) || this.since < 0.18;
    return [on ? [q[0] - 0.01, q[1] + R, q[2]] : d.palm, !!on];
  }

  // ---------------------------------------------------------------- the body --
  /** Breathing, and weight from one leg to the other. */
  private breathe(r: Row) { const t = U.uTime.value + this.i * 7.3, s = sin(t * 0.7) * 0.6 + sin(t * 0.43 + 2) * 0.4; r[1] += 0.004 * s; r[2] += 0.004 * sin(t * 1.75); r[3] += 0.012 * s; }
  /** Stand: with the ball on the hip, ready to shoot, bouncing it, or without one. */
  stand(how: 'hip' | 'hold' | 'low' | 'wait' = this.has ? 'hip' : 'wait') {
    const { r, puppet: A } = this;
    this.drawn = true; this.v = 0; this.far = ['stand', 0];
    if (how === 'low') {
      take('low', 0, r); this.breathe(r);
      at.palm(r, 0, this.dribble(0)[0]); this.hand = 1;
      A.play(this.dt, this.spot, `low${this.turns}`, r, null, 0.28);
      return;
    }
    if (how === 'wait') take('reach', 0, r); else take(how, 0, r);
    this.breathe(r); if (how === 'hip') at.tap(r, U.uTime.value + this.i * 2.9);
    const k = smooth(0, 0.3, this.waves) * (1 - smooth(1.5, 1.9, this.waves));
    if (k > 0) {
      // The ball goes to the other side, and the right hand up.
      if (how === 'hip') mirror(r, r);
      const a = sin(this.waves * 11) * 0.11;
      at.hand(r, 0, [0.16, 1.02 + 0.68 * k, 0.33 + a * k], [0.85, 0.1, -0.2], [0.1, 0.96, a * 2], [-0.2, -0.75, 0.75], 0.1);
    }
    A.play(this.dt, this.spot, how + this.turns + (k > 0 ? 'wave' : ''), r, how === 'wait' ? null : this.carry(how + (k > 0 ? 'wave' : ''), at.ball(r), 0, 0.26), 0.3);
  }
  /** Walk on by a frame at the speed they have, bouncing the ball if they have it. */
  private stroll() {
    const { v, puppet: A } = this;
    this.drawn = true; this.far = ['walk', v]; this.eyes = null;
    if ((this.walked += v * this.dt) > 0.7) { this.walked = 0; this.shoe = -this.shoe; marks.add(this.x + cos(this.yaw) * 0.1 * this.shoe, this.z - sin(this.yaw) * 0.1 * this.shoe, 0.1, 0.75); }
    const vx = (this.x - this.wasX) / this.dt, vz = (this.z - this.wasZ) / this.dt;
    if (!this.has) { A.walk(this.dt, this.spot, vx, vz); return; }
    const [top] = this.dribble(v), i = this.hand > 0 ? 0 : 1;
    A.walk(this.dt, this.spot, vx, vz, i, top, arm);
  }
  /** Where they were a frame ago. */
  private wasX = 0; private wasZ = 0;

  // ------------------------------------------------------- things that take a while --
  /** Go somewhere, around the player if need be. `until` ends it earlier. */
  *walk(x: number, z: number, pace = 1.5, until?: () => boolean, near = 0.1): Step {
    // Time enough to stroll to the other basket of a long court. It only ends the walk of somebody who does not get through.
    const P = this.H.g.player, most = max(14, 6 + (1.3 * hypot(x - this.x, z - this.z)) / pace);
    for (let T = 0; T < most && !until?.(); T += this.dt) {
      const { dt } = this, d = hypot(x - this.x, z - this.z);
      if (d < near) break;
      let dx = (x - this.x) / d, dz = (z - this.z) / d;
      const px = P.x - this.x, pz = P.z - this.z, q = hypot(px, pz);
      if (q < 0.8 && hypot(P.x - x, P.z - z) < 0.7) break; // somebody stands there: near enough
      if (q < 1.7 && d > q * 0.7 && px * dx + pz * dz > 0) { const side = px * -dz + pz * dx > 0 ? -1 : 1, k = (1.7 - q) * 1.5 * side, ox = dx; dx -= dz * k; dz += ox * k; const l = hypot(dx, dz) || 1; dx /= l; dz /= l; }
      const turn = turnTo(this.yaw, atan2(-dx, -dz));
      this.yaw += max(-9 * dt, min(9 * dt, turn));
      const go = min(pace, 0.5 + d * 2.6) * max(0.1, cos(turn));
      this.v += max(-8 * dt, min(5 * dt, go - this.v));
      const s = min(d, this.v * dt);
      this.x += dx * s; this.z += dz * s; this.y = this.ground(this.x, this.z);
      this.stroll();
      yield;
    }
  }
  /** Turn to a point, or the back to it. */
  toward(x: number, z: number, away = false) {
    const yaw = atan2(this.x - x, this.z - z) + (away ? PI : 0), d = turnTo(this.yaw, yaw);
    if (abs(d) > 0.5) this.turns++; // a pivot; less than that the feet do not notice
    this.yaw += d;
  }
  /** Stand like that for a while, or until something happens. */
  *wait(seconds: number, how?: 'hip' | 'hold' | 'low' | 'wait', until?: () => boolean): Step { for (let t = 0; t < seconds && !until?.(); t += this.dt) { this.stand(how); yield; } }

  /** Down on one knee and two strokes. `draw` hears how much of them is done. */
  *chalk(draw: (part: number) => void): Step {
    const { r, puppet: A } = this;
    this.eyes = null;
    for (let t = 0; t < 1; t += this.dt * 1.25) {
      if (t >= 0.3 && t - this.dt * 1.25 < 0.3) sound.chalk(this.near(25));
      take('chalk', t, r); A.play(this.dt, this.spot, `chalk${this.turns}`, r, this.carry('chalk', at.ball(r), 0, 0.2), 0.2);
      this.drawn = true; this.far = ['crouch', 0]; draw(smooth(0.3, 0.68, t));
      yield;
    }
    draw(1);
  }
  /** Shoot at the ring, and it goes in or not, as wanted. Ends when they can leave the spot. */
  *shoot(kind: Kind, make: boolean): Step {
    const { hoop: h, puppet: A, skill, r, r2, ball: b } = this, how = HOW[kind], runs = kind === 'layup' || kind === 'dunk', way = runs ? drive(h, kind, this.x, this.z, this.v, this.y, skill.size).way : null;
    if (way) this.yaw = atan2(-way.dx, -way.dz); else this.toward(h.x, h.z, kind === 'back');
    const m: Swing = (this.swing = { kind, rise: how.rise, t: 0, out: -1, from: 0, end: 0, since: 0, drive: way, legs: [0, 2, 1][this.shots % 3], stays: [0, 1, 0, 2][this.shots++ % 4] }), far = way ? 1 : hypot(this.x - h.x, this.z - h.z);
    this.eyes = null; this.v = 0;
    for (;;) {
      const { dt } = this;
      m.t += dt; if (m.out >= 0) m.out += dt; if (m.end) m.since += dt;
      if (way) { const s = along(way, m.t); this.x = way.x + way.dx * s; this.z = way.z + way.dz * s; this.y = this.ground(this.x, this.z); }
      if (m.out < 0 && m.t >= m.rise) {
        m.out = m.t - m.rise;
        const [x, y, z] = A.outside(this.spot, at.ball(take(how.move, 0, r2)));
        b.x = x; b.y = y; b.z = z;
        this.has = false; this.H.led.delete(b); b.still = false; b.made = null; b.touches.length = 0; this.grip = '';
        const off = kind === 'dunk' ? (slam(b, h, this.spot, make), 0) : decided(b, h, kind, far, make, this.rnd);
        this.shot = { ball: b, hoop: h, court: this.court, kind, far, late: off, off, aside: 0, t: 0, glass: false, iron: false, done: false, made: false, down: false, by: this };
        this.H.shots.push(this.shot);
        sound.whoosh(0.5 * this.near(25));
      }
      motion(m, r, skill.size);
      A.play(dt, this.spot, `shot${kind}`, r, m.out < 0 ? this.carry('shot', at.ball(r), 0, 0.16) : null, 0.2);
      this.drawn = true; this.far = ['toss', min(1, m.t / (m.rise + 0.5))];
      // The arm stays up until one knows, but not for ever.
      if (m.out > (kind === 'dunk' ? 0.7 : 0.55) && (m.since > (m.end > 0 ? 0.3 : 0.55) || m.out > 2.4)) break;
      yield;
    }
    this.swing = null;
  }
  /** What came of a shot of theirs. */
  over(s: Shot) { if (this.swing && s === this.shot) { this.swing.end = s.made ? 1 : -1; this.swing.way = !s.made && s.iron && Math.random() < 0.5 ? 1 : s.made && Math.random() < 0.35 ? (Math.random() < 0.6 ? 1 : 2) : 0; } }

  /** Go after the ball and take it, from the ground or out of the air. If it goes `far` metres off the court, or takes `long`, somebody throws it back. */
  *fetch(pace = 2.6, until?: () => boolean, far = 7, long = 11): Step {
    const b = this.ball, s = this.skill.size;
    for (let T = 0; !this.has && !until?.(); T += this.dt) {
      const high = max(0, b.y - this.y - 1.2), t = b.vy > 0 || high > 0 ? (b.vy + Math.sqrt(max(0, b.vy * b.vy + 19.6 * high))) / 9.81 : 0.12, x = b.x + b.vx * t, z = b.z + b.vz * t, d = hypot(b.x - this.x, b.z - this.z), up = (b.y - this.y) / s;
      if (T > long || this.court.off(b.x, b.z) > far) { yield* this.catch(); return; }
      if (d < 0.8 * s && up < 1.45 && hypot(b.vx, b.vz) < 5) { yield* up < 0.6 ? this.scoop() : this.catch(0.12); return; }
      const run = this.walk(x, z, min(pace, 1.2 + hypot(x - this.x, z - this.z) * 0.9), undefined, 0.25);
      if (run.next().done) { this.toward(b.x, b.z); this.stand('wait'); }
      yield;
    }
  }
  private *scoop(): Step {
    const { ball: b, r, puppet: A } = this;
    this.toward(b.x, b.z); this.take(); this.turns++;
    for (let t = 0; t < SCOOPED; t += this.dt) {
      take('scoop', t, r);
      // Until the hands are there the ball stays where it is.
      A.play(this.dt, this.spot, `scoop${this.turns}`, r, this.carry('scoop', at.ball(t < AT_BALL ? take('scoop', AT_BALL, this.r2) : r), 0, AT_BALL), 0.24);
      if (t >= AT_BALL && t - this.dt < AT_BALL) sound.hands(0.6 * this.near(20));
      this.drawn = true; this.far = ['stand', 0];
      yield;
    }
  }
  /** Both hands take it out of the air. With a longer time it comes flying from wherever it is. */
  private *catch(seconds = 0.9): Step {
    const { ball: b, r, puppet: A } = this, x = b.x, y = b.y, z = b.z;
    this.toward(b.x, b.z); this.take();
    for (let t = 0; t < seconds; t += this.dt) {
      const k = min(1, t / seconds), [u, v, w] = A.outside(this.spot, [0.42, 1.16, 0]);
      take('reach', min(1, 0.4 + k), r);
      b.x = x + (u - x) * k; b.y = y + (v - y) * k + (seconds > 0.3 ? 5 * k * (1 - k) : 0); b.z = z + (w - z) * k; this.grip = '';
      A.play(this.dt, this.spot, `catch${this.turns}`, r, null, 0.14);
      this.drawn = true;
      yield;
    }
    sound.slap(0.6 * this.near(20));
  }

  /** Somewhere on the paving, that far from the ring and not where the player is. `worth` is one more thing that counts, about 1 for a good place. */
  place(near: number, far: number, wide = 1.25, worth: (x: number, z: number) => number = () => 0): [number, number] {
    const { hoop: h, court: c, rnd } = this, P = this.H.g.player, base = atan2(h.dz, h.dx);
    let best: [number, number] = [h.x + h.dx * near, h.z + h.dz * near], score = -1e9;
    for (let i = 0; i < 12; i++) {
      const a = base + (rnd() * 2 - 1) * wide, d = near + (far - near) * rnd(), x = h.x + cos(a) * d, z = h.z + sin(a) * d, [u, v] = c.local(x, z), [a0, a1, b0, b1] = c.ends;
      const s = min(0.4, u - a0, a1 - u, v - b0, b1 - v) * 8 + min(2.2, hypot(P.x - x, P.z - z)) + min(1.5, hypot(this.x - x, this.z - z)) * 0.6 + rnd() * 0.5 + worth(x, z);
      if (s > score) { score = s; best = [x, z]; }
    }
    return best;
  }
  private likes(): [Kind, number, number, number] { const L = this.skill.likes; let k = this.rnd() * L.reduce((s, l) => s + l[1], 0); return L.find((l) => (k -= l[1]) <= 0) ?? L[0]; }

  /** The ring for their next shot. They change over between two shots, never between the walk and the throw. */
  next: Hoop | null = null;
  /** What they do all day. */
  *practise(): Step {
    for (;;) {
      if (this.next) this.hoop = this.next;
      if (!this.has) yield* this.fetch();
      if (this.company) { yield* this.attend(); continue; }
      const [kind, , near, far] = this.likes(), runs = kind === 'layup' || kind === 'dunk', make = this.rnd() < min(0.95, chance(this.skill, kind, (near + far) / 2) + 0.08), stop = () => this.company;
      yield* this.walk(...this.place(runs ? 5 : near, runs ? 6.5 : far, runs ? 0.7 : 1.25), 1.35 + 0.5 * this.rnd(), stop);
      if (this.company) continue;
      if (runs) yield* this.runup(kind); else { this.toward(this.hoop.x, this.hoop.z); yield* this.wait(0.45 + 0.9 * this.rnd(), 'low', stop); }
      if (!this.company) yield* this.shoot(kind, make);
    }
  }
  /** Run at the ring until it is time for the last two steps. */
  *runup(kind: Kind): Step { const h = this.hoop, d = kind === 'dunk' ? 3.2 : 3; yield* this.walk(h.x, h.z, kind === 'dunk' ? 4.4 : 3.5, () => hypot(h.x - this.x, h.z - this.z) < d); }
  /** The player is here: wait, ball on the hip. */
  *attend(): Step {
    const P = this.H.g.player, eye = { x: 0, y: 0, z: 0 };
    while (this.company) { if (abs(turnTo(this.yaw, atan2(this.x - P.x, this.z - P.z))) > 0.6) this.toward(P.x, P.z); eye.x = P.x; eye.y = P.y + 1.55; eye.z = P.z; this.eyes = eye; this.stand(); yield; }
    this.eyes = null;
  }
  /** Stand for a frame and look at something. */
  watching(e: { x: number; y: number; z: number }) { if (abs(turnTo(this.yaw, atan2(this.x - e.x, this.z - e.z))) > 0.7) this.toward(e.x, e.z); this.eyes = e; this.stand(); }
  /** Go and stand somewhere, look at something, and stay there. */
  *rest(x: number, z: number, look: () => { x: number; y: number; z: number }): Step {
    if (!this.has) yield* this.fetch();
    yield* this.walk(x, z, 1.8);
    for (;;) { this.watching(look()); yield; }
  }
  dispose() { this.script = null; this.H.led.delete(this.ball); }
}
