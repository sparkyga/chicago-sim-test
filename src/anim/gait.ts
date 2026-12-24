/** Walking and running as one thing: neighbours by speed mixed at the same part of the stride, with the feet kept apart from the rest.
 *
 *  Of every gait the feet are stored as where they would stand level (`along`, `up`, `side`), how they are turned, how far they are rolled over heel or ball,
 *  how the toes bend and where the knee points. That is what the engine needs to keep a foot in its place and solve the leg again. */
import { clip, clipsReady, type Clip } from './clips';
import { roll } from './foot';
import { B, Body, LEG } from './rig';
import { after, fromVec, hypot, spin, toVec } from './quat';

/** Bones above the legs, in the order of `rig.ts`: hips to the left hand. */
export const TOP = 13;
/** Numbers per foot and moment: along, up, side, roll, turn (4), toes, knee (which way it points, to the left). */
export const FOOT = 10;
export const SAMPLES = 64;

export interface Feet { /** Rows of right and left foot. */ f: Float32Array; n: number; loop: boolean }

const body = new Body(), v = [0, 0, 0], o = [0, 0];
/** Two rows, right and left foot of a solved body. */
export function feetOfBody(b: Body, f: Float32Array | Float64Array, at = 0) {
  for (let s = 0; s < 2; s++) {
    const e = at + s * FOOT, a = s ? B.footL : B.footR, q = b.w, p = b.p;
    spin(v, 0, q, a * 4, 1, 0, 0);
    // The roll about the ankle, also beyond upright; seen along the way the foot points when it is level.
    const kx = Math.abs(v[0]) + Math.abs(v[2]) < 1e-3 ? 1 : v[0], pitch = Math.atan2(v[1], kx < -0.35 && Math.abs(v[1]) > 0.3 ? -hypot(v[0], v[2]) : hypot(v[0], v[2]));
    spin(v, 0, q, a * 4, 0, 0, 1);
    const yaw = Math.atan2(v[0], v[2]);
    roll(pitch, o);
    f[e] = p[a * 3] - Math.cos(yaw) * o[0]; f[e + 2] = p[a * 3 + 2] + Math.sin(yaw) * o[0]; f[e + 1] = p[a * 3 + 1] - o[1] - LEG.ankle; f[e + 3] = pitch;
    for (let k = 0; k < 4; k++) f[e + 4 + k] = q[a * 4 + k];
    f[e + 8] = 2 * Math.atan2(b.q[(a + 1) * 4 + 2], b.q[(a + 1) * 4 + 3]);
    spin(v, 0, q, (a - 2) * 4, 0, 0, 1);
    f[e + 9] = Math.atan2(v[0], v[2]);
  }
  return f;
}
/** The feet of a clip, moment by moment. */
export function feetOf(c: Clip, n: number): Feet {
  const f = new Float32Array(n * FOOT * 2);
  for (let i = 0; i < n; i++) { c.at(c.loop ? i / n : i / (n - 1), body); body.solve(); feetOfBody(body, f, i * 2 * FOOT); }
  return { f, n, loop: c.loop };
}

/** Actors look at the floor or at the ceiling of the studio. How far a head has to be raised so that on average it looks ahead; the moods keep theirs. */
const MOODS = new Set(['tired', 'old', 'sad', 'careful', 'zombie', 'sneak', 'crouch', 'idle_look', 'idle_cold']), levels = new Map<Clip, number>();
export function levelOf(c: Clip): number {
  let a = levels.get(c);
  if (a !== undefined) return a;
  a = 0;
  if (!MOODS.has(c.name)) { for (let i = 0; i < 32; i++) { c.at(i / 32, body); body.solve(); spin(v, 0, body.w, B.head * 4, 1, 0, 0); a -= Math.asin(Math.max(-1, Math.min(1, v[1]))) / 32; } a = Math.max(-0.35, Math.min(0.35, a - 0.02)); }
  if (clipsReady()) levels.set(c, a);
  return a;
}

/** One gait, ready to be mixed. */
export class Gait {
  feet!: Feet;
  /** Hips (3) and turns of the bones above the legs, per moment. */
  top!: Float32Array;
  /** Metres per stride, and when the feet land and leave as parts of it: right, left. */
  stride = 1;
  on: [number, number, number, number] = [0, 0.6, 0.5, 0.1];
  speed = 1;
  time = 1;
  constructor(readonly c: Clip) {
    const n = SAMPLES, W = 3 + TOP * 4;
    this.feet = feetOf(c, n);
    this.top = new Float32Array(n * W);
    for (let i = 0; i < n; i++) { c.at(i / n, body); this.top.set(body.hips, i * W); this.top.set(body.q.subarray(0, TOP * 4), i * W + 3); }
    const lv = levelOf(c);
    if (lv) for (let i = 0; i < n; i++) { after(this.top, i * W + 3 + B.neck * 4, 2, lv * 0.4); after(this.top, i * W + 3 + B.head * 4, 2, lv * 0.6); }
    this.speed = c.speed; this.time = c.length; this.stride = c.speed * c.length;
    const [r, l] = c.on as [[number, number], [number, number]];
    this.on = [r[0], r[1], l[0], l[1]];
  }
}

const made = new Map<string, Gait>();
export const gait = (name: string): Gait => { let g = made.get(name); if (!g) made.set(name, (g = new Gait(clip(name)))); return g; };

/** Gaits by speed. Below the first and above the last the stride is stretched. */
export interface Style {
  walk: string[]; run: string[];
  /** A good speed to walk at this way, m/s. It may be faster or slower; about twice as fast begins to look driven. */
  pace: number;
  /** Turn from walking to running above, and back below, in m/s. */
  up: number; down: number;
  /** Standing: the loop to stand in, and what to do now and then. */
  idle: string; fidget: string[];
}
const RUN = ['jog', 'run', 'fast', 'sprint'], WALK = ['walk06', 'walk10', 'walk13', 'walk16', 'walk20'], FIDGET = ['idle_look', 'stretch', 'watch', 'yawn', 'scratch'];
const one = (name: string, pace: number, up: number, o: Partial<Style> = {}): Style => ({ walk: [name], run: RUN, pace, up, down: up - 0.35, idle: 'idle', fidget: FIDGET, ...o });
/** Ways of going about. `plain` is everybody's; the rest are for people who differ, and for players who want to. */
export const STYLES: Record<string, Style> = {
  plain: { ...one('', 1.35, 2.3), walk: WALK }, stroll: one('stroll', 1.2, 2.9), jaunty: one('jaunty', 1.3, 2.9), heavy: one('heavy', 1, 2.9), hurried: one('hurried', 1.8, 2.6, { idle: 'idle_wait' }),
  tired: one('tired', 0.7, 1.9, { idle: 'idle_hips' }), old: one('old', 0.55, 1.6), sad: one('sad', 0.75, 1.9), careful: one('careful', 0.45, 1.5), cold: { ...one('', 1.4, 2.3, { idle: 'idle_cold', fidget: [] }), walk: WALK }, carry: one('carry', 0.9, 2.6, { fidget: [] }),
  zombie: one('zombie', 0.8, 2.9, { fidget: [] }), sneak: one('sneak', 0.45, 2.9, { fidget: ['idle_look'] }), march: one('march', 0.85, 2.9), kicks: one('kicks', 0.9, 2.9), wild: one('wild', 0.9, 2.5), swagger: one('swagger', 0.95, 2.9),
  /** Behind a band: walks longer than others do before breaking into a run. The band goes faster than `pace`, with steps as short as its music asks for. */
  parade: { ...one('', 1.35, 3), walk: WALK }, strut: one('strut', 0.95, 2.5), rope: one('rope', 0.5, 2), crouch: one('crouch', 0.8, 2.8),
};

/** What two neighbours are at a speed. */
export class Mix {
  a!: Gait; b!: Gait;
  /** Share of `b`. */
  k = 0;
  stride = 1;
  on: [number, number, number, number] = [0, 0.6, 0.5, 0.1];
  /** Pick the neighbours for a speed. */
  set(names: string[], v: number) {
    const n = names.length;
    let i = 0;
    while (i < n - 2 && v > gait(names[i + 1]).speed) i++;
    this.a = gait(names[i]); this.b = gait(names[Math.min(n - 1, i + 1)]);
    const d = this.b.speed - this.a.speed;
    this.k = d > 0.01 ? Math.max(0, Math.min(1, (v - this.a.speed) / d)) : 0;
    const k = this.k, own = this.a.speed * (1 - k) + this.b.speed * k, S = this.a.stride * (1 - k) + this.b.stride * k, x = Math.max(0.02, v) / Math.max(0.1, own);
    // Off the speeds that were recorded, stride and pace share the difference; slowly it is mostly the stride that shrinks, above it is both.
    for (let j = 0; j < 4; j++) { let p = this.a.on[j], q = this.b.on[j]; if (q - p > 0.5) q -= 1; else if (p - q > 0.5) q += 1; p += (q - p) * k; this.on[j] = p - Math.floor(p); }
    // A foot can only stay on the ground for as far as the legs reach, about a metre.
    const o = this.on, long = Math.max((o[1] - o[0] + 1) % 1, (o[3] - o[2] + 1) % 1);
    this.stride = Math.min(S * (x < 1 ? Math.pow(x, 0.62) : Math.min(1.4, Math.pow(x, 0.55))), Math.max(S, 0.96 / long));
    return this;
  }
  /** How much longer the stride is than recorded. */
  get stretch() { return this.stride / (this.a.stride * (1 - this.k) + this.b.stride * this.k); }
  /** Hips and upper body at a part of the stride. */
  top(ph: number, hips: Float32Array, q: Float32Array) {
    const W = 3 + TOP * 4, x = (ph - Math.floor(ph)) * SAMPLES, i = Math.floor(x) % SAMPLES, j = (i + 1) % SAMPLES, t = x - Math.floor(x), k = this.k, A = this.a.top, C = this.b.top, w0 = (1 - t) * (1 - k), w1 = t * (1 - k), w2 = (1 - t) * k, w3 = t * k, a = i * W, b = j * W;
    for (let e = 0; e < 3; e++) hips[e] = A[a + e] * w0 + A[b + e] * w1 + C[a + e] * w2 + C[b + e] * w3;
    for (let e = 3; e < W; e += 4) {
      const X = A[a + e], Y = A[a + e + 1], Z = A[a + e + 2], V = A[a + e + 3], s1 = X * A[b + e] + Y * A[b + e + 1] + Z * A[b + e + 2] + V * A[b + e + 3] < 0 ? -w1 : w1, s2 = X * C[a + e] + Y * C[a + e + 1] + Z * C[a + e + 2] + V * C[a + e + 3] < 0 ? -w2 : w2, s3 = X * C[b + e] + Y * C[b + e + 1] + Z * C[b + e + 2] + V * C[b + e + 3] < 0 ? -w3 : w3;
      const x0 = X * w0 + A[b + e] * s1 + C[a + e] * s2 + C[b + e] * s3, y0 = Y * w0 + A[b + e + 1] * s1 + C[a + e + 1] * s2 + C[b + e + 1] * s3, z0 = Z * w0 + A[b + e + 2] * s1 + C[a + e + 2] * s2 + C[b + e + 2] * s3, v0 = V * w0 + A[b + e + 3] * s1 + C[a + e + 3] * s2 + C[b + e + 3] * s3, l = 1 / Math.sqrt(x0 * x0 + y0 * y0 + z0 * z0 + v0 * v0);
      q[e - 3] = x0 * l; q[e - 2] = y0 * l; q[e - 1] = z0 * l; q[e] = v0 * l;
    }
  }
  /** One foot (0 right, 1 left) at a part of the stride: FOOT numbers. */
  foot(s: 0 | 1, ph: number, out: Float32Array | Float64Array, at = 0) {
    const x = (ph - Math.floor(ph)) * SAMPLES, i = Math.floor(x) % SAMPLES, j = (i + 1) % SAMPLES, t = x - Math.floor(x), k = this.k;
    rowMix(this.a.feet.f, (i * 2 + s) * FOOT, (j * 2 + s) * FOOT, t, this.b.feet.f, k, out, at);
  }
}
function rowMix(A: Float32Array, a: number, b: number, t: number, C: Float32Array, k: number, out: Float32Array | Float64Array, at: number) {
  const w0 = (1 - t) * (1 - k), w1 = t * (1 - k), w2 = (1 - t) * k, w3 = t * k;
  for (let e = 0; e < FOOT; e++) if (e < 4 || e > 7) out[at + e] = A[a + e] * w0 + A[b + e] * w1 + C[a + e] * w2 + C[b + e] * w3;
  const X = A[a + 4], Y = A[a + 5], Z = A[a + 6], V = A[a + 7], d = (r: Float32Array, i: number) => X * r[i] + Y * r[i + 1] + Z * r[i + 2] + V * r[i + 3], s1 = d(A, b + 4) < 0 ? -w1 : w1, s2 = d(C, a + 4) < 0 ? -w2 : w2, s3 = d(C, b + 4) < 0 ? -w3 : w3;
  const x = X * w0 + A[b + 4] * s1 + C[a + 4] * s2 + C[b + 4] * s3, y = Y * w0 + A[b + 5] * s1 + C[a + 5] * s2 + C[b + 5] * s3, z = Z * w0 + A[b + 6] * s1 + C[a + 6] * s2 + C[b + 6] * s3, w = V * w0 + A[b + 7] * s1 + C[a + 7] * s2 + C[b + 7] * s3, l = 1 / Math.sqrt(x * x + y * y + z * z + w * w);
  out[at + 4] = x * l; out[at + 5] = y * l; out[at + 6] = z * l; out[at + 7] = w * l;
}

/** Feet of a single move or a loop for standing, made when first needed. */
const feet = new Map<Clip, Feet>();
export function feetFor(c: Clip): Feet { let f = feet.get(c); if (!f) { f = feetOf(c, Math.max(2, Math.min(256, Math.round(c.length * 24))) + (c.loop ? 0 : 1)); if (clipsReady()) feet.set(c, f); } return f; }
export function footAt(F: Feet, s: 0 | 1, u: number, out: Float32Array | Float64Array, at = 0) {
  const x = F.loop ? (u - Math.floor(u)) * F.n : Math.max(0, Math.min(1, u)) * (F.n - 1), i = Math.min(F.n - 1, Math.floor(x)), j = i + 1 < F.n ? i + 1 : F.loop ? 0 : i;
  rowMix(F.f, (i * 2 + s) * FOOT, (j * 2 + s) * FOOT, x - i, F.f, 0, out, at);
}

/** Bring back a turn as a vector and the other way round, for offsets that die away. */
export const vec = toVec, turn = fromVec;
