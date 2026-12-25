import { Fowl, fowlManner, type FowlBones, type FowlManner } from '../../anim/fowl';
import { bearing, type FowlAct } from '../../anim/poise';
import { manner, Quad, type Manner, type Stance } from '../../anim/quad';
import type { Skeleton } from '../../anim/skeleton';
import { lookOf } from './looks';
import { FAN, NUMS, OPEN, PITCH, ROLL, SIZE, X, Y, YAW, Z } from './skin';

export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const sat = (v: number) => clamp(v, 0, 1);
/** The short way round from one heading to another. */
export const turnBy = (from: number, to: number) => { const d = (to - from) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
/** Share of the way to go in dt seconds. */
export const gain = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
/** Yaw that looks along (dx, dz). 0 is north, positive turns left. */
export const heading = (dx: number, dz: number) => Math.atan2(-dx, -dz);
export const smooth = (a: number, b: number, v: number) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** A row of numbers from 0 to 1 that is always the same for the same seed. */
export const dice = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** What an animal knows about the ground under it. See Land.foot. */
export interface Lie { /** Where it was looked up, and how good the map was then. */ x: number; z: number; age: number; /** Height. */ y: number; /** Rise per metre to the east and to the south, and where that was looked up. */ e: number; s: number; u: number; v: number }
export const lie = (): Lie => ({ x: 1e9, z: 0, age: -1, y: 0, e: 0, s: 0, u: 1e9, v: 0 });

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** What the motions have to know about a bird: measures of the resting body in metres, angles in radians. */
export interface Build {
  /** Water line, back or head for the shadow, half length, half width, half a wingspan. */ water: number; tall: number; long: number; wide: number; span: number;
  /** Speed in the air and on foot. */ fly: number; walk: number;
  /** Everything else about how it moves: see fowl.ts. */ how: Partial<FowlManner>;
  /** Grazes instead of pecking. */ grazes?: boolean;
}
export type Act = FowlAct;
/** Where the feet can stand near an animal: along the slope it is on, or on whatever there is if it is looked at from close by. */
export type Foothold = (q: { x: number; z: number; lie: Lie }, x: number, z: number, y: number) => number;
/** On the ground it was looked up for, or level at y if that is something else: a lamp, a ledge, a branch. */
const under = (q: { x: number; z: number; lie: Lie }, y: number, foot: Foothold | null) => { const l = q.lie; return Math.abs(l.y - y) > 0.04 || l.age < 0 ? () => y : foot ? (x: number, z: number) => (Math.abs(x - l.x) + Math.abs(z - l.z) < 0.01 ? l.y : foot(q, x, z, l.y)) : (x: number, z: number) => l.y + l.e * (x - l.x) + l.s * (z - l.z); };

/** One bird: its place, and the motion of its body. What it does and why is up to the flock. The body is posed when it is drawn. */
export class Bird {
  readonly p = new Float32Array(NUMS);
  readonly body: Fowl;
  act: Act = 'stand';
  /** How far up the ladder from standing to flying: 0 on its feet, 1 on its wings. */ air = 0;
  /** Afloat. */ afloat = false;
  /** Metres per second over the ground. */ pace = 0;
  /** Seconds it goes on calling, bill open. */ cry = 0;
  /** About to jump off. */ ready = false;
  /** Way swum since the last ripple. */ trail = 0;
  /** Frames since its bones were worked out. */ stale = 99;
  readonly lie = lie();
  private t = Math.random() * 50; private due = 0; private mind: number | null = null;
  private up: { climb: number; bank: number; effort: number; brake: number; slope: number } | null = null;
  private idle = 8 + Math.random() * 30;
  /** Which way it tucks its head. */ readonly side = Math.random() < 0.5 ? 1 : -1;
  size: number;

  constructor(readonly k: Build, look: number, size = 1) { const m = fowlManner(k.how); this.body = new Fowl(lookOf(look).bones as FowlBones, m, size); this.body.span = k.span * size; this.p[SIZE] = this.size = size; this.p[7] = look; this.p[8] = Math.random(); }

  get x() { return this.p[X]; } get y() { return this.p[Y]; } get z() { return this.p[Z]; } get yaw() { return this.p[YAW]; }
  put(x: number, y: number, z: number, yaw = this.yaw) { const p = this.p; p[X] = x; p[Y] = y; p[Z] = z; p[YAW] = yaw; }
  /** Turn towards a heading at most `rate` radians a second. Gives what is left. */
  turn(to: number, rate: number, dt: number) { const d = turnBy(this.yaw, to), s = clamp(d, -rate * dt, rate * dt); this.p[YAW] += s; return Math.abs(d - s); }

  /** Another moment of standing, walking or swimming. `mind` is a heading worth a look, or null. */
  ground(dt: number, mind: number | null = null) { this.due += dt; this.t += dt; this.cry = Math.max(0, this.cry - dt); this.mind = mind; this.up = null; if ((this.idle -= dt) < 0) { this.idle = 12 + Math.random() * 40; if (this.act === 'stand' && !this.pace) this.body.shake = 0.7; } }
  /** Another moment in the air. `climb` is the vertical speed, `effort` runs from gliding, 0, to beating hard, 1; `brake` is landing. `v` is the speed over the ground. */
  fly(dt: number, climb: number, bank: number, effort: number, brake: number, v = 8) { this.due += dt; this.t += dt; this.cry = Math.max(0, this.cry - dt); this.up = { climb, bank, effort, brake, slope: Math.atan2(climb, Math.max(1.5, v)) }; }
  /** A butterfly: wings up by an angle, and the body tilted. */
  flutter(up: number, pitch: number, roll: number) { this.wings = [up, pitch, roll]; }
  private wings: [number, number, number] | null = null;
  /** How far the feet of the resting body are below where it is: a swimmer sits in the water up to its water line. */
  get low() { return this.afloat ? this.k.water * this.size : 0; }

  /** Work out the bones for what has happened since the last time. */
  pose(foot: Foothold | null) {
    if (this.wings) { this.body.butterfly(this.yaw + Math.PI / 2, ...this.wings); this.p[OPEN] = 1; return; }
    const { body: b, up: u, p } = this, dt = Math.min(0.15, this.due), a = this.yaw + Math.PI / 2;
    if (!dt) return;
    this.due = 0;
    if (u) { b.rests = false; b.want = {}; b.q.jaw = this.cry > 0 ? 0.4 : 0; b.fly(dt, this.x, this.y, this.z, a, u.climb, u.bank, u.effort, u.brake, 1, u.slope); } else {
      b.afloat = this.afloat; b.rests = this.act === 'sleep' && this.cry <= 0; b.ready = this.ready; this.ready = false;
      const act = this.cry > 0 ? 'call' : this.act; b.want = bearing(act, this.t + this.side, b.k, this.side, !!this.k.grazes, this.afloat);
      b.rate = act === 'dabble' ? 3.4 : act === 'sleep' ? 2 : 6; b.quick = act === 'peck' ? (this.k.grazes ? 8 : 26) : act === 'preen' ? 7 : act === 'sleep' ? 2.5 : act === 'dabble' ? 4 : 10;
      b.eye = this.mind === null || act === 'preen' || act === 'peck' || act === 'sleep' ? null : turnBy(this.yaw, this.mind);
      const y = this.y + this.low;
      if (this.afloat) b.update(dt, this.x, this.y, this.z, a); else b.update(dt, this.x, y, this.z, a, under(this, y, foot));
    }
    p[OPEN] = b.open; p[FAN] = b.fan;
  }
}

/** What the motions have to know about a four-legged animal. */
export interface Frame {
  tall: number; long: number; wide: number; walk: number; run: number;
  /** The point it is held by when it clings to something steep. */ pin: [number, number];
  /** A dog or something like it: how it sits, lies and scratches. */ hound?: boolean; /** Sits straight up, its tail round its feet. */ neat?: boolean;
  how: Partial<Manner>;
}
export type Mood = 'stand' | 'sit' | 'eat' | 'dig' | 'low' | 'look' | 'freeze' | 'scratch' | 'lie' | 'sleep' | /** asleep flat on one side */ 'side' | /** asleep in a ring, nose to tail */ 'curl';

/** One four-legged animal. */
export class Critter {
  readonly p = new Float32Array(NUMS);
  readonly body: Quad;
  mood: Mood = 'stand';
  pace = 0;
  /** Heading worth a look, or null, and how far up. */ mind: number | null = null; up = 0;
  /** Which hind foot it scratches with: right 1, left -1. */ paw: 1 | -1 = 1;
  /** Clinging to something steep: all of the body follows the pitch. */ steep = false;
  /** How much of it there is, while it slips into a hole or out of one. */ shown = 1;
  /** On top of its mood: a bow, a jump, a jaw that holds something. */ also: Partial<Stance> | null = null;
  /** Frames since its bones were worked out. */ stale = 99;
  readonly lie = lie();
  private t = Math.random() * 50; private due = 0; private tail = 0; private way = 0; private held = false;
  private flickAt = Math.random() * 3; private flick = 0;
  constructor(readonly k: Frame, look: number, readonly size = 1) { this.body = new Quad(lookOf(look).bones as Skeleton, manner({ ...k.how }), size); this.p[SIZE] = size; this.p[7] = look; this.p[8] = Math.random(); }

  get x() { return this.p[X]; } get y() { return this.p[Y]; } get z() { return this.p[Z]; } get yaw() { return this.p[YAW]; }
  put(x: number, y: number, z: number, yaw = this.yaw) { const p = this.p; p[X] = x; p[Y] = y; p[Z] = z; p[YAW] = yaw; }
  turn(to: number, rate: number, dt: number) { const d = turnBy(this.yaw, to), s = clamp(d, -rate * dt, rate * dt); this.p[YAW] += s; return Math.abs(d - s); }
  /** Stand on the ground at height y. */
  stand(y: number) { this.put(this.x, y, this.z); }

  /** Another moment. `tail` is how high the tail is carried at rest. */
  live(dt: number, tail = 0) {
    this.due += dt; this.t += dt; this.tail = tail; this.way += this.pace * dt;
    if ((this.flickAt -= dt) < 0) { this.flickAt = 0.8 + Math.random() * 3.5; this.flick = 0.7; } this.flick = Math.max(0, this.flick - dt);
    if (!this.steep) { const p = this.p; p[PITCH] -= p[PITCH] * gain(12, dt); p[ROLL] -= turnBy(0, p[ROLL]) * gain(12, dt); }
  }
  pose(foot: Foothold | null) {
    const { body: b, p, t, k } = this, dt = Math.min(0.15, this.due), T = b.tall / this.size, squirrel = this.tail > 0;
    if (!dt) return;
    this.due = 0;
    const jerk = this.flick > 0 ? Math.sin(this.flick * 26) * this.flick : 0, w: Partial<Stance> = { tail: 1.0 * this.tail + 0.25 * jerk * this.tail, curl: this.tail * (-0.12 + 0.25 * jerk), ess: 0.38 * this.tail }, m = this.pace > 0.05 ? 'stand' : this.mood, run = clamp(this.pace / k.run, 0, 1);
    if (this.pace > 0.05) { w.tail = this.tail * lerp(0.75, 0.12, run); w.curl = this.tail * -0.05; } else if (m === 'sit' || m === 'eat') { // on its haunches, tail along the back
      if (k.neat) Object.assign(w, { hip: 0.80, seat: 1, th: 1, sho: -0.02, bx: -0.05, ff: -0.10, neck: 0.42, tail: -0.05, tyaw: -0.75 * this.paw }); // a cat: forefeet close to the hind ones, tail laid round them
      else if (k.hound || T > 0.3) Object.assign(w, { hip: 0.75, seat: 1, th: 1, sho: 0.04, bx: -0.12, neck: 0.45, tail: 0.35 }); // a coyote sits like a dog
      else {
        Object.assign(w, { hip: 0.75, seat: 1, th: 1, pitch: squirrel ? 0.70 : 0.42, bx: -0.12, neck: -0.20, head: m === 'eat' ? -0.22 : 0.04, tail: squirrel ? 1.25 + 0.15 * jerk : 0.1, curl: squirrel ? 0.02 - 0.25 * jerk : 0, ess: squirrel ? 0.62 : 0, hr: 1, hl: 1, hx: 0.60, hy: -0.28, hz: 0.10 });
        if (m === 'eat') { const n = Math.sin(t * 27) * (Math.sin(t * 2.1) > -0.4 ? 1 : 0); w.mr = w.ml = 1; w.head! += 0.05 * n; w.jaw = 0.1 + 0.08 * n; }
      }
    } else if (m === 'dig') { const n = Math.sin(t * 17) * (Math.sin(t * 1.7) > -0.5 ? 1 : 0); Object.assign(w, { dip: 1, mouth: 0.04, head: -0.75, sho: 0.3, hr: 0.7, hl: 0.7, hx: 0.42 + 0.16 * n, hy: -0.62, hz: 0.1 }); w.hx = 0.42 + 0.16 * n; } else if (m === 'low') Object.assign(w, { dip: 1, mouth: 0.05 + 0.03 * Math.sin(t * 9), head: -0.5 + 0.06 * Math.sin(t * 9), hyaw: 0.3 * Math.sin(t * 0.8), sho: 0.08, hip: T < 0.2 ? 0.12 : 0, ears: 0.1, jaw: 0.05 + 0.05 * Math.sin(t * 16) }); else if (m === 'look') Object.assign(w, { neck: 0.22, head: 0.03, sho: -0.05 }); else if (m === 'freeze') Object.assign(w, { neck: 0.08, sho: squirrel ? -0.12 : 0, hip: squirrel ? 0 : 0.22, tail: squirrel ? 1.0 + 0.5 * jerk : 0 }); else if (m === 'lie') Object.assign(w, { hip: 1, sho: 0.85, tf: 1, th: 1 }); else if (m === 'sleep') Object.assign(w, k.hound ? { hip: 1, sho: 1, tf: 1, th: 1, roll: 0.14, dip: 1, mouth: 0.05, head: -0.1, nyaw: 0.4, tail: 0.1 - (k.how.tail ?? 0) } : T < 0.2 ? { hip: 1, sho: 0.9, tf: 1, th: 1, neck: -0.35, head: -0.15, ears: -0.9 } : { hip: 1, sho: 1, tf: 1, th: 1, roll: 0.15, neck: -0.6, nyaw: 1.4, hyaw: 0.5 });
    else if (m === 'side') Object.assign(w, { hip: 1, sho: 1, tf: 1, th: 1, flat: this.paw, tail: -(k.how.tail ?? 0) }); else if (m === 'curl') Object.assign(w, { hip: 1, sho: 1, tf: 1, th: 1, roll: 0.22 * -this.paw, ring: this.paw, dip: 1, mouth: 0.06, head: -0.12, nyaw: 1.25 * this.paw, hyaw: 0.55 * this.paw, tail: -0.1 - (k.how.tail ?? 0), tyaw: -0.9 * this.paw });
    else if (m === 'scratch') Object.assign(w, { hip: 0.75, seat: 1, th: 1, sho: 0.06, bx: -0.12, tail: 0.35, roll: -0.10 * this.paw, kick: this.paw, neck: -0.10, head: -0.15, hyaw: -0.45 * this.paw, beat: 0.055 * Math.sin(t * 52) });
    else if (m === 'stand' && T < 0.2 && !squirrel) Object.assign(w, { hip: 0.16, sho: 0.05 }); // a loaf rather than a table
    if (this.steep) Object.assign(w, { hip: 0.62, sho: 0.62, wide: 0.9, neck: Math.abs(turnBy(0, p[ROLL])) > 2 ? -0.1 : -0.55, head: 0.15, tail: 0.1 + 0.25 * this.tail * (1 - run), curl: 0, ess: 0.25 }); // flat on the bark, arms wide, the tail along the trunk; head down it looks out
    if (this.also) Object.assign(w, this.also);
    b.want = w; b.rate = 7; b.rests = m === 'sleep' || m === 'side' || m === 'curl'; b.eyeUp = this.up; b.eye = this.mind === null || m === 'eat' || m === 'dig' || m === 'low' ? null : turnBy(this.yaw, this.mind);
    const lean = Math.abs(p[PITCH]) + Math.abs(turnBy(0, p[ROLL]));
    // On a trunk it runs along the bark, which is a ground of its own.
    const a = this.yaw + Math.PI / 2, ground = under(this, this.y, foot); if (this.steep !== this.held) { this.held = this.steep; if (this.steep) b.jump(this.way, 0, 0, 0); else b.jump(this.x, this.y, this.z, a, ground); }
    if (this.steep) { b.update(dt, this.way, 0, 0, 0); this.hang(0); } else { b.update(dt, this.x, this.y, this.z, a, ground); if (lean > 0.004) this.hang(a); }
  }
  /** Tip the finished pose with the bark it holds on to. */
  private hang(a: number) {
    const { body: b, p, k, size: s } = this, [x, y] = [k.pin[0] * s, k.pin[1] * s], A = this.yaw + Math.PI / 2, c = Math.cos(A), n = Math.sin(A);
    if (a) b.P.tip(0, 0, 0, 0, -a, 0, 0, 0, 0);
    // First up on its hind legs, then round the line that points out of the bark: so it can come down head first.
    b.P.tip(x, y, 0, p[PITCH], 0, 0, 0, 0, 0); b.P.tip(0, 0, 0, 0, A, p[ROLL], c * x, y, -n * x);
  }
}
