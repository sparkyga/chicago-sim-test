import { inRing } from '../../world/collision';
import { Fowl, type Bearing } from '../../anim/fowl';
import { bearing } from '../../anim/poise';
import { Quad, type Stance } from '../../anim/quad';
import { Seal } from '../../anim/seal';
import type { Skeleton } from '../../anim/skeleton';
import type { View } from '../../anim/view';
import type { Body } from './body';
import type { Beast } from './rig';
import { birdAct, going, perch, stance, type Act, type Way } from './stances';
import { VOICES, type Voice } from './voices';

export type P2 = [number, number];
const TAU = Math.PI * 2, wrap = (v: number) => { v = (v + Math.PI) % TAU; return (v < 0 ? v + TAU : v) - Math.PI; }, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Water inside a pen: an outline and its level. */
export interface Pool { ring: Float32Array; y: number }

/** Where a group of animals may go. */
export class Yard {
  readonly ring: Float32Array;
  readonly box: [number, number, number, number];
  /** Rocks, trunks and shelters to keep clear of. */
  readonly avoid: { x: number; z: number; r: number }[] = [];
  readonly pools: Pool[] = [];
  /** Low flat rocks they may lie on. */
  readonly steps: Pool[] = [];
  /** Outlines nobody walks into: deep ponds, cliffs. */
  readonly holes: Float32Array[] = [];
  readonly folk: Animal[] = [];

  constructor(ring: P2[], private bare: (x: number, z: number) => number) {
    this.ring = new Float32Array(ring.flat());
    const X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]);
    this.box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)];
  }

  /** Height of the ground, low rocks included. */
  ground(x: number, z: number) { for (const s of this.steps) if (inRing(s.ring, x, z)) return s.y; return this.bare(x, z); }

  /** Is there room for something of radius r here? */
  free(x: number, z: number, r: number) {
    if (!inRing(this.ring, x, z) || rim(this.ring, x, z, r)) return false;
    for (const h of this.holes) if (inRing(h, x, z) || rim(h, x, z, r * 0.7)) return false;
    for (const a of this.avoid) if ((x - a.x) ** 2 + (z - a.z) ** 2 < (a.r + r) ** 2) return false;
    return true;
  }
  clear(ax: number, az: number, bx: number, bz: number, r: number) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.6); for (let i = 1; i <= n; i++) if (!this.free(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n, r)) return false; return true; }
  /** Level of the water at a point, if it is deep enough to matter there. */
  water(x: number, z: number) { for (const p of this.pools) if (inRing(p.ring, x, z) && this.ground(x, z) < p.y - 0.12) return p.y; return null; }
  /** A random spot with room, perhaps close to a point. */
  spot(r: number, near?: P2, reach = 0): P2 | null {
    const [x0, x1, z0, z1] = this.box;
    for (let i = 0; i < 40; i++) { const x = near ? near[0] + (Math.random() - 0.5) * 2 * reach : x0 + Math.random() * (x1 - x0), z = near ? near[1] + (Math.random() - 0.5) * 2 * reach : z0 + Math.random() * (z1 - z0); if (this.free(x, z, r)) return [x, z]; }
    return null;
  }
}

/** Is the edge of an outline closer than r? */
function rim(R: Float32Array, x: number, z: number, r: number) {
  for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) {
    const ex = R[i] - R[j], ez = R[i + 1] - R[j + 1], t = clamp(((x - R[j]) * ex + (z - R[j + 1]) * ez) / (ex * ex + ez * ez || 1), 0, 1);
    if ((x - R[j] - ex * t) ** 2 + (z - R[j + 1] - ez * t) ** 2 < r * r) return true;
  }
  return false;
}

/** How a kind of animal lives. */
export interface Habits {
  way: Way;
  /** Walking speed in m/s. */ speed: number;
  /** Room it needs around its middle. */ r: number;
  /** What it does between walks: activity, how often, shortest and longest time. */
  acts: [Act, number, number, number][];
  /** Share of the time it sets out for a walk instead. */ roam: number;
  voice: Voice; /** Metres the voice carries. */ range: number;
  /** What it does when greeted. */ hello: Hello;
  /** Comes up to the fence when someone stays. */ bold?: number;
  /** Height of the feet below the water line when it swims. */ float?: number;
  /** Metres its middle lies above the ground, for animals without legs to stand on. */ lift?: number;
  /** Runs from anyone who comes closer than this. */ shy?: number;
  /** Stands in a stall and does not turn round. */ tied?: boolean;
  /** Busy at night, when the others sleep. */ owl?: boolean;
  /** Laps in the water: closed line of points, level of the surface. */ laps?: { line: P2[]; y: number; deep: number };
}
export type Hello = 'roar' | 'bow' | 'toss' | 'bark' | 'beat' | 'hoot' | 'flap' | 'hop' | 'rear' | 'howl' | 'call' | 'slap' | 'nod' | 'spread' | 'look';

/** What the animals can know about the player and the hour. */
export interface Env { x: number; y: number; z: number; /** Seconds the player has been standing about. */ still: number; night: boolean; near: (x: number, z: number, range: number) => number; /** What the camera sees, and whether to go easy on a phone. */ view: View; few: boolean }

/** Posture of a greeting, k running from 0 to 1. Angles of neck and head are against the ground, not against each other. */
export function greet(h: Hello, k: number, t: number): Partial<Stance> {
  const on = Math.min(1, k * 7) * Math.min(1, (1 - k) * 5), w = Math.sin(t * 9);
  switch (h) {
    case 'roar': { const o = k < 0.62 ? (k % 0.31 < 0.24 ? 1 : 0.35) : 0.45 + 0.4 * Math.max(0, Math.sin((k - 0.62) * 48)); return { neck: (0.02 - 0.12 * o) * on, head: 0.42 * on * o, jaw: 0.62 * on * o }; }
    case 'bow': return { ff: 0.10 * on, wide: 0.8 * on, neck: -0.95 * on, head: -0.25 * on, jaw: 0.05 * on * (1 + w) };
    case 'toss': return { neck: (0.16 + 0.16 * Math.sin(t * 7)) * on, head: (0.3 + 0.36 * Math.sin(t * 7 + 0.5)) * on, jaw: 0.18 * on * Math.max(0, w), ears: -0.3 * on };
    case 'beat': return { pitch: 0.80 * on, hip: 0.08 * on, bx: -0.05 * on, neck: -0.2 * on, head: 0.12 * on, hr: on, hl: on, hx: 0.60, hy: -0.34, hz: 0.14, beat: k > 0.12 && k < 0.76 ? 0.17 * Math.sin(t * 34) : 0 };
    case 'hoot': return { pitch: 0.16 * on, neck: 0.2 * on, head: 0.45 * on, jaw: 0.4 * on * (0.5 + 0.5 * Math.sin(t * 12)), rise: 0.04 * on * Math.abs(Math.sin(t * 8)) };
    case 'hop': return { neck: 0.15 * on, head: 0.1 * on, rise: 0.42 * Math.max(0, Math.sin(k * TAU * 2)) * on, hr: 1, hl: 1, hx: 0.34, hy: -0.2 };
    case 'rear': return { pitch: 1.30 * on, bx: -0.05 * on, rise: 0.10 * on, neck: -0.55 * on, head: 0.1 * on, hr: on, hl: on, hx: 0.34 + 0.03 * w, hy: -0.52, beat: 0.05 * w, jaw: 0.2 * on * Math.max(0, w) };
    case 'howl': return { neck: 0.55 * on, head: 1.05 * on, jaw: 0.24 * on, ears: -0.4 * on };
    case 'call': return { neck: 0.12 * on, head: 0.38 * on, jaw: 0.34 * on };
    case 'slap': return { tail: (k < 0.2 ? 0.9 : k < 0.3 ? -0.5 : 0) * on, curl: (k < 0.2 ? 0.25 : 0) * on, neck: 0.15 * on, head: 0.15 * on };
    case 'nod': return { neck: (-0.10 + 0.14 * w) * on, head: 0.10 * w * on, jaw: 0.12 * on * Math.max(0, w), ears: 0.2 * on };
    default: return { neck: 0.12 * on, head: 0.14 * on, jaw: 0.12 * on * Math.max(0, w) };
  }
}
/** The same for birds. */
export function salute(h: Hello, k: number, t: number, kind: string): Partial<Bearing> {
  const on = Math.min(1, k * 7) * Math.min(1, (1 - k) * 5), w = Math.sin(t * 9);
  if (h === 'spread') return { ...bearing('stand', t, NOBONES, 1, false), wing: on * (0.35 + 0.28 * Math.sin(t * 5)), open: on, hy: 0.04 * on, lean: -0.05 * on, yaw: 0.35 * Math.sin(t * 2.2) * on, jaw: 0.1 * on };
  if (kind === 'penguin') return { wing: on * (0.6 + 0.3 * Math.sin(t * 14)), hy: 0.10 * on, pitch: 0.75 * on, jaw: 0.2 * on };
  return { wing: on * (0.25 + 0.85 * Math.sin(t * 15)), open: on, lean: 0.28 * on, hy: 0.06 * on, pitch: 0.12 * on, jaw: 0.2 * on * Math.max(0, w), tail: 0.2 * on };
}
const NOBONES = null as never;
export const LONG: Partial<Record<Hello, number>> = { roar: 5.4, howl: 3.8, beat: 3.2, bow: 3.6, rear: 3.4, spread: 3.4, hop: 1.7 };

/** Who sleeps flat on its side, and who curled up, as shares of their sleep. The others lie on their belly. */
export const REST: Record<string, [side: number, curl: number]> = { lion: [0.55, 0], dog: [0.3, 0.45], wolf: [0.2, 0.55], polar: [0.35, 0.1], bear: [0.3, 0.3], otter: [0.1, 0.5], beaver: [0, 0.5], pig: [0.7, 0], pony: [0.25, 0], zebra: [0.15, 0], grevy: [0.15, 0], cow: [0.08, 0], goat: [0.05, 0.35], deer: [0, 0.25] };
/** One animal going about its day. */
export class Animal {
  /** The body, moved by its own rules: see src/anim. */
  readonly rig: Quad | Fowl | Seal;
  private t = Math.random() * 40;
  act: Act = 'stand';
  goal: P2 | null = null;
  /** Not out today, or gone in for the night. */
  away = false;
  /** Has something else to do tonight, somewhere else. */
  called = false;
  /** Greeting under way: seconds since it began, or -1. */
  hello = -1;
  private left = Math.random() * 6;
  private v = 0;
  private want: Partial<Stance> = {}; private mix: Partial<Stance> = {};
  /** How fast it turns, and whether it is in a hop or a hurry. */ private spin = 0; private fast = false;
  private side = Math.random() < 0.5 ? 1 : -1;
  private mind = Math.random() * 6;
  private keen = Math.random() < 0.5;
  private lap = Math.random();
  private fright = 0;
  /** Seconds until it moves on while it grazes, and below zero how long it has been doing so. */ private crop = 2 + Math.random() * 6;
  private down = 0;
  readonly size: number;

  constructor(/** What kind it is. */ readonly kind: string, readonly h: Habits, readonly body: Body, readonly beast: Beast, readonly yard: Yard, at: P2, a = Math.random() * TAU, size = 1) {
    this.size = size;
    beast.size = size;
    [beast.x, beast.z] = at;
    beast.a = a;
    beast.y = this.foot(at[0], at[1]);
    this.rig = body.move(size); beast.puppet = this.rig.P;
    yard.folk.push(this);
    // Begin in the middle of something, not all standing to attention.
    this.pick(h.acts[Math.floor(Math.random() * h.acts.length)][0], 2 + Math.random() * 14);
    if (this.rig instanceof Quad) this.rig.want = this.want;
    if (!(this.rig instanceof Seal)) { this.wade(); this.rig.place(...this.mid(), beast.a, this.floor); }
    if (h.laps) this.swim(0);
  }

  get x() { return this.beast.x; } get z() { return this.beast.z; } get y() { return this.beast.y; }
  get asleep() { return this.act === 'sleep' || this.act === 'side' || this.act === 'curl'; }
  /** How it sleeps this time, on the side it prefers. */ private bed(): Act { const [flat, ring] = REST[this.kind] ?? [0, 0], r = Math.random(); return r < flat ? 'side' : r < flat + ring ? 'curl' : 'sleep'; }

  /** Height of its feet: on the ground, or hanging in the water where that is deeper. */
  private foot(x: number, z: number) { const g = this.yard.ground(x, z), w = this.h.float === undefined ? null : this.yard.water(x, z); return (w === null ? g : Math.max(g, w - this.h.float! * this.size)) + (this.h.lift ?? 0) * this.size; }

  private pick(act: Act, seconds: number) { this.act = act; this.left = seconds; this.pose(); }
  /** What its body does for that at the moment. */
  private pose() { if (this.rig instanceof Quad) this.want = stance(this.h.way, this.act, this.body.bones as Skeleton, this.t, this.rig.m.sits, this.side as 1 | -1); }
  private odd = false;
  /** Where the middle between hips and shoulders is. */
  private mid(): [number, number, number] { const b = this.beast, m = this.body.mid * this.size; return [b.x + Math.cos(b.a) * m, b.y, b.z - Math.sin(b.a) * m]; }
  /** Ground under a foot. */
  private floor = (x: number, z: number) => this.foot(x, z);
  /** Swimming, or only walking through water that reaches its belly. */
  private wade() { const b = this.beast, w = this.h.float === undefined ? null : this.yard.water(b.x, b.z), wet = w !== null && w - this.yard.ground(b.x, b.z) > this.h.float! * this.size * 0.92; if (!(this.rig instanceof Seal)) this.rig.afloat = this.h.way === 'swan' || wet; return wet; }

  /** Decide what to do next. */
  private next(e: Env) {
    const { h, yard: Y } = this, d = Math.hypot(e.x - this.x, e.z - this.z);
    if (e.night && !h.owl) { this.pick(this.asleep && Math.random() < 0.7 ? this.act : this.bed(), 30 + Math.random() * 60); return; }
    if (this.asleep && !e.night && !h.acts.some(([a]) => a === 'sleep')) this.pick('stand', 1);
    const room = h.r * this.size, tight = h.roam > 0 && Y.folk.some((o) => o !== this && !o.away && Math.hypot(o.x - this.x, o.z - this.z) < room + o.h.r * o.size + 0.1);
    if (tight || Math.random() < h.roam) {
      const visit = h.bold && e.still > 2 && d < 45 && Math.random() < h.bold;
      for (let i = 0; i < 14; i++) {
        const s = visit && i < 3 ? this.toward(e) : i % 2 ? Y.spot(room, [this.x, this.z], 3 + Math.random() * 7) : Y.spot(room);
        if (!s || Math.hypot(s[0] - this.x, s[1] - this.z) < 1.2 * room + 0.5) continue;
        if (Y.folk.some((o) => o !== this && !o.away && Math.min(Math.hypot(o.x - s[0], o.z - s[1]), o.goal ? Math.hypot(o.goal[0] - s[0], o.goal[1] - s[1]) : 1e9) < room + o.h.r * o.size + 0.35)) continue;
        if (!Y.clear(this.x, this.z, s[0], s[1], room * 0.8)) continue;
        this.goal = s; this.pick('stand', 40);
        return;
      }
    }
    let sum = 0;
    for (const a of h.acts) sum += a[1];
    let n = Math.random() * sum;
    for (const [a, w, lo, hi] of h.acts) if ((n -= w) <= 0) { this.pick(a === 'lie' && Math.random() < 0.6 * (REST[this.kind]?.[0] ?? 0) ? 'side' : a, lo + Math.random() * (hi - lo)); return; }
  }

  /** The place in the yard closest to the visitor. */
  private toward(e: Env): P2 | null {
    let best: P2 | null = null, bd = 1e9;
    for (let i = 0; i < 24; i++) { const s = this.yard.spot(this.h.r * this.size); if (s) { const d = Math.hypot(s[0] - e.x, s[1] - e.z); if (d < bd) { bd = d; best = s; } } }
    return best;
  }

  /** Asleep for the night, and not only having a nap. */
  sound(e: Env) { return this.asleep && e.night && !this.h.owl; }
  /** Answer someone who says hello. Whoever sleeps at night only lifts its head; whoever naps by day wakes up, stays lying for a while, and answers. */
  greet(e: Env, mute = false) {
    if (this.hello >= 0) return;
    this.hello = 0;
    this.goal = null;
    if (this.asleep && !this.sound(e)) this.pick(this.h.way === 'seal' ? 'haul' : this.rig instanceof Quad ? 'lie' : 'stand', 8 + Math.random() * 8);
    if (!this.asleep) this.left = Math.max(this.left, 5);
    if (!mute) VOICES[this.h.voice](Math.min(1, e.near(this.x, this.z, this.h.range) * 1.25 + 0.12) * (this.asleep ? 0.3 : 1));
  }

  /** Time that has gone by since it last moved, and whose turn it is. */
  private due = 0; private turn = Math.floor(Math.random() * 8);

  update(dt: number, e: Env) {
    const { h, beast: b, rig: R } = this;
    if (this.away) return;
    this.due += dt; if (++this.turn % e.view.every(b.x, b.y, b.z, this.body.half * this.size, this.fast || this.fright > 0, e.few)) return;
    dt = Math.min(0.15, this.due); this.due = 0; this.t += dt;
    const d = Math.hypot(e.x - this.x, e.z - this.z), t = this.t;
    if (h.laps) this.swim(dt); else this.walk(dt, e);
    R.rests = this.asleep && this.hello < 0;
    let k = -1;
    if (this.hello >= 0) { k = (this.hello += dt) / (LONG[h.hello] ?? 2.4); if (k >= 1) k = this.hello = -1; }
    // Look at someone who stays, now and then.
    if ((this.mind -= dt) <= 0) { this.keen = !this.keen || Math.random() < 0.3; this.mind = this.keen ? 4 + Math.random() * 6 : 5 + Math.random() * 9; }
    let eye: number | null = null, up = 0;
    if (!this.asleep && (this.hello >= 0 || (this.keen && d < 17 && (e.still > 1.5 || d < 5) && this.act !== 'graze' && this.act !== 'preen'))) {
      const rel = wrap(Math.atan2(-(e.z - this.z), e.x - this.x) - b.a);
      eye = clamp(rel, -1.3, 1.3); up = clamp(Math.atan2(e.y + 1.5 - this.y - this.body.eyes * this.size, Math.max(1.5, d)), -0.55, 0.5) * 0.75;
      // Someone behind it: turn round, a step at a time, but only when up and idle.
      if (Math.abs(rel) > 1.15 && !h.tied && !this.goal && !h.laps && this.standing) { this.spin += (Math.sign(rel) * Math.min(Math.abs(rel) - 0.9, h.r > 0.9 ? 0.55 : 1) - this.spin) * Math.min(1, dt * 3); this.turned = true; }
    }
    if (!this.goal) { if (!this.turned) this.spin -= this.spin * Math.min(1, dt * 5); b.a += this.spin * dt; } this.turned = false;
    if (R instanceof Quad) {
      if ((this.odd = !this.odd) || dt > 0.03) this.pose(); const w = this.mix; for (const n in w) delete w[n as keyof Stance]; Object.assign(w, this.v > 0.05 ? going(h.way, this.fast) : null, this.want);
      if (this.v > 0.05 && h.way === 'hopper') Object.assign(w, going('hopper', this.fast));
      if (R.afloat) { w.neck = (w.neck ?? 0) + 0.25; w.head = 0.12; w.dip = 0; }
      if (k >= 0) { // a greeting goes on top of whatever it was doing
        const resting = R.down > 0.3 || (w.up ?? 0) > 0; if (this.asleep) { w.neck = (w.neck ?? 0) * 0.2 + 0.2; w.head = 0.1; w.nyaw = 0; w.dip = 0; } else { const q = greet(h.hello, k, t); w.dip = 0; if (w.neck && w.neck < 0) w.neck *= 0.5; for (const n in q) { const e = n as keyof Stance; if (resting && (e === 'pitch' || e === 'hip' || e === 'hr' || e === 'hl' || e === 'bx' || e === 'rise' || e === 'ff')) continue; w[e] = e === 'neck' || e === 'head' ? (w[e] ?? 0) + q[e]! : q[e]!; } }
      }
      R.want = w; R.rate = k >= 0 ? 9 : 4; R.eye = eye; R.eyeUp = up; R.update(dt, ...this.mid(), b.a, this.floor);
    } else if (R instanceof Fowl) {
      const act = this.v > 0.04 && !R.afloat ? 'stand' : birdAct(h.way, this.act, this.kind), w = perch(act, this.kind, t, R.k, this.side, R.afloat);
      if (k >= 0) { const q = salute(h.hello, k, t, this.kind); if (!this.asleep) { w.dip = 0; Object.assign(w, q); } }
      R.want = w; R.rate = k >= 0 ? 14 : act === 'dabble' ? 3 : 5; R.quick = act === 'peck' ? (this.kind === 'chicken' ? 24 : 5) : act === 'sleep' ? 2 : act === 'preen' ? 5 : act === 'filter' ? 5 : 8;
      R.eye = act === 'preen' || act === 'peck' || act === 'sleep' || act === 'filter' || act === 'dabble' ? null : eye; R.update(dt, ...this.mid(), b.a, this.floor);
    } else { R.dry = !h.laps; R.eye = eye; R.eyeUp = up * 0.6; R.update(dt, this.v, b.a, b.pitch, b.roll); }
  }
  private turned = false;
  /** Up on its feet and free to go. */
  private get standing() { const R = this.rig; return R instanceof Quad ? (R.down < 0.05 && R.q.pitch < 0.15) || this.h.way === 'hopper' && R.q.hip < 0.1 : R instanceof Fowl ? R.q.sit < 0.12 && R.q.one < 0.2 : true; }

  /** Where someone of radius r has to go so as not to stand inside it: a shift in x and z, or null. */
  shove(x: number, y: number, z: number, r: number): [number, number] | null {
    const b = this.beast, dx = x - b.x, dz = z - b.z, l = this.body.half * this.size * 0.85, w = this.h.r * this.size * 0.42 + r;
    if (this.away || this.h.laps || Math.abs(dx) > l + w || Math.abs(dz) > l + w || y > b.y + this.body.tall * this.size * 1.35 || y < b.y - 1.6) return null;
    const c = Math.cos(b.a), s = -Math.sin(b.a), t = clamp(dx * c + dz * s, -l, l), ex = dx - c * t, ez = dz - s * t, d = Math.hypot(ex, ez);
    if (d >= w) return null;
    return d > 1e-3 ? [(ex / d) * (w - d), (ez / d) * (w - d)] : [-s * w, c * w];
  }

  /** Is something of radius r right ahead? */
  private ahead(x: number, z: number, r: number) { const b = this.beast, ex = x - b.x, ez = z - b.z, q = Math.hypot(ex, ez); return q < r && ex * Math.cos(b.a) - ez * Math.sin(b.a) > 0.25 * q; }
  private crowded(room: number) { for (const o of this.yard.folk) if (o !== this && !o.away && this.ahead(o.x, o.z, room + o.h.r * o.size + 0.3)) return true; return false; }

  private walk(dt: number, e: Env) {
    const { h, beast: b, yard: Y } = this, room = h.r * this.size;
    if (e.night && !h.owl && !this.asleep && this.hello < 0 && !this.goal && this.left > 6) this.left = Math.random() * 6;
    if (!this.goal && (this.left -= dt) <= 0) { if (this.asleep && !e.night) this.pick('stand', 1.5); else this.next(e); }
    if (h.shy && (this.fright -= dt) < 0.2 && !e.night) {
      const ex = b.x - e.x, ez = b.z - e.z, d = Math.hypot(ex, ez) || 1;
      if (d < h.shy && Math.abs(e.y - b.y) < 1.5) for (let i = 0, a = Math.atan2(ez, ex); i < 7; i++) { // away from the feet, or as near to that as the fence allows
        const t = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5, s: P2 = [b.x + Math.cos(t) * 1.8, b.z + Math.sin(t) * 1.8];
        if (Y.clear(b.x, b.z, s[0], s[1], room)) { this.goal = s; this.pick('stand', 40); this.fright = 0.8; break; }
      }
    }
    const haste = this.fright > 0 ? 3 : 1;
    let push = 0;
    if (this.goal && this.standing) {
      const [gx, gz] = this.goal, left = Math.hypot(gx - b.x, gz - b.z), turn = wrap(Math.atan2(-(gz - b.z), gx - b.x) - b.a), most = (h.r > 0.9 ? 0.9 : 1.7) * haste * 1.4 ** (haste - 1) * dt;
      this.spin += (clamp(turn * 2.4, -most / dt, most / dt) - this.spin) * Math.min(1, dt * 6); b.a += this.spin * dt;
      // A kangaroo with some way to go hops; for a few steps it uses its hands and its tail.
      this.fast = h.way === 'hopper' && (this.fast ? left > 1.4 : left > 4);
      push = (this.fast ? 2.9 : h.speed) * haste * this.size * (Math.abs(turn) > 1 ? 0.12 : Math.cos(turn)) * Math.min(1, 0.25 + left / (1 + room));
      if (left < 0.25 + room * 0.2) this.stop(0.5); else if (haste === 1 && ((Math.abs(e.y - b.y) < 2 && this.ahead(e.x, e.z, room + 0.75)) || this.crowded(room))) { push = 0; this.stop(1 + Math.random() * 2.5); }
    }
    else if (!this.goal && this.act === 'graze' && this.rig instanceof Quad && h.roam > 0 && this.hello < 0) { // nose down, it moves on by a step or two when the grass in front of it is gone
      if ((this.crop -= dt) < -1.1) this.crop = 4 + Math.random() * 7;
      if (this.crop < 0 && !this.ahead(e.x, e.z, room + 0.75) && !this.crowded(room)) push = 0.32 * Math.sqrt(this.body.tall * this.size);
    }
    this.v += (push - this.v) * Math.min(1, dt * 2.6);
    if (this.v > 0.01) {
      const x = b.x + Math.cos(b.a) * this.v * dt, z = b.z - Math.sin(b.a) * this.v * dt;
      if (Y.free(x, z, room * 0.55)) { b.x = x; b.z = z; } else { this.v = 0; this.stop(0.4); }
    }
    // Too close together: the ones who can give way do so.
    if (h.roam > 0) for (const o of Y.folk) {
      if (o === this || o.away) continue;
      const ex = b.x - o.x, ez = b.z - o.z, q = Math.hypot(ex, ez) || 1e-3, w = (room + o.h.r * o.size) * 0.8;
      if (q >= w) continue;
      const m = Math.min(w - q, 0.45 * dt) / q, x = b.x + ex * m, z = b.z + ez * m;
      if (Y.free(x, z, room * 0.55)) { b.x = x; b.z = z; }
    }
    // Its place follows the ground; hips and shoulders find their own height from the feet.
    this.wade(); const y = this.foot(b.x, b.z), k = 1 - Math.exp(-9 * dt);
    b.y += Math.abs(y - b.y) > 1.6 ? y - b.y : (y - b.y) * k;
  }

  private stop(seconds: number) { this.goal = null; this.pick('stand', seconds); }

  /** Points along the lap, close enough together to swim from one to the next. */
  private track: Float32Array | null = null;
  private long = 0;
  private lay(L: P2[]) {
    const n = L.length, N = 160, T = new Float32Array(N * 2);
    for (let s = 0; s < N; s++) {
      const f = (s / N) * n, i = Math.floor(f), t = f - i, p = [0, 1, 2, 3].map((k) => L[(i + k + n - 1) % n]);
      for (const k of [0, 1] as const) T[s * 2 + k] = 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t);
      if (s) this.long += Math.hypot(T[s * 2] - T[s * 2 - 2], T[s * 2 + 1] - T[s * 2 - 1]);
    }
    return T;
  }

  /** Round and round the pool, up for air and down again. */
  private swim(dt: number) {
    const { h, beast: b } = this, L = h.laps!, T = (this.track ??= this.lay(L.line)), N = T.length / 2;
    // Greeted, it comes up and hangs in the water.
    const up = this.hello >= 0, want = up ? 0.12 : h.speed * (0.75 + 0.35 * Math.sin(this.t * 0.37 + this.size * 9));
    this.v += (want - this.v) * Math.min(1, dt * 1.6);
    this.lap = (this.lap + (this.v * dt) / this.long) % 1;
    const f = this.lap * N, i = Math.floor(f) % N, j = (i + 1) % N, m = (i + 5) % N, t = f - Math.floor(f), x = T[i * 2] + (T[j * 2] - T[i * 2]) * t, z = T[i * 2 + 1] + (T[j * 2 + 1] - T[i * 2 + 1]) * t;
    const a = Math.atan2(-(T[m * 2 + 1] - z), T[m * 2] - x), bend = wrap(a - b.a), deep = up ? 0 : clamp((Math.sin(this.t * 0.31 + this.size * 40) - 0.1) * 1.8, 0, 1) * L.deep;
    this.down += (deep - this.down) * Math.min(1, dt * 0.9);
    const y = L.y - 0.13 * this.size - this.down, vy = dt > 0 ? (y - b.y) / dt : 0;
    b.a += bend * (dt === 0 ? 1 : Math.min(1, dt * 5));
    b.roll += (clamp(bend * 2.4, -0.7, 0.7) - b.roll) * Math.min(1, dt * 3);
    b.pitch += (clamp(vy / Math.max(0.6, this.v), -0.6, 0.6) - b.pitch) * Math.min(1, dt * 3);
    b.x = x; b.z = z; b.y = y;
  }
}
