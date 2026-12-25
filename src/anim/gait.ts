/** Walking and running as one thing: neighbours by speed mixed at the same part of the stride, with the feet kept apart from the rest.
 *
 *  Of every gait the feet are stored as where they would stand level (`along`, `up`, `side`), how they are turned, how far they are rolled over heel or ball,
 *  how the toes bend and where the knee points. That is what the engine needs to keep a foot in its place and solve the leg again. */
import { clip, clipsReady, type Clip, type Motion } from './clips';
import { roll } from './foot';
import { B, Body, LEG } from './rig';
import { after, before, fromVec, hypot, spin, toVec, toward } from './quat';
import type { Way } from './ways';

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

/** Actors overdo it: this share of somebody plainly walking goes into what they did. */
const TAME: Record<string, [string, number]> = { old: ['walk06', 0.35], tired: ['walk06', 0.2], swagger: ['walk10', 0.35], jaunty: ['walk13', 0.2] }, other = new Body();
/** How far a head swings to and fro in one stride at most, radians. The eyes hold on to something ahead; an actor's do not, and what comes again with every stride looks like a machine. */
const NOD = 0.16;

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
    const [tame, share] = TAME[c.name] ?? ['', 0], d = tame ? clip(tame) : null;
    this.feet = feetOf(c, n);
    if (d) { const f = feetOf(d, n).f, a = this.feet.f; for (let i = 0; i < a.length; i += FOOT) rowMix(a, i, i, 0, f, share, a, i); }
    this.top = new Float32Array(n * W);
    for (let i = 0; i < n; i++) {
      c.at(i / n, body);
      if (d) { d.at(i / n, other); for (let e = 0; e < 3; e++) body.hips[e] += (other.hips[e] - body.hips[e]) * share; for (let e = 0; e < TOP * 4; e += 4) toward(body.q, e, other.q, e, share); }
      this.top.set(body.hips, i * W); this.top.set(body.q.subarray(0, TOP * 4), i * W + 3);
    }
    this.steady(n, W);
    const lv = levelOf(c);
    if (lv) for (let i = 0; i < n; i++) { after(this.top, i * W + 3 + B.neck * 4, 2, lv * 0.4); after(this.top, i * W + 3 + B.head * 4, 2, lv * 0.6); }
    const mixed = (a: number, b: number) => a + (b - a) * share, turn = (a: number, b: number) => { const x = a + (b - a - Math.round(b - a)) * share; return x - Math.floor(x); };
    this.speed = d ? mixed(c.speed, d.speed) : c.speed; this.time = d ? mixed(c.length, d.length) : c.length; this.stride = d ? mixed(c.speed * c.length, d.speed * d.length) : c.speed * c.length;
    const [r, l] = c.on as [[number, number], [number, number]];
    this.on = [r[0], r[1], l[0], l[1]];
    if (d) { const [x, y] = d.on as [[number, number], [number, number]]; this.on = [turn(r[0], x[0]), turn(r[1], x[1]), turn(l[0], y[0]), turn(l[1], y[1])]; }
    if (!c.runs) this.toeOff(n);
  }
  /** In quick walks the recorded foot stumbles over its own toes as it leaves: it stops, goes back and starts again within three samples, and the knee twitches with it. A smooth way from the ground into the air there. */
  private toeOff(n: number) {
    const f = this.feet.f;
    // Nobody but a dancer goes over the tips of the toes: from 70 degrees on the heel comes up less and less. What the roll says ends at upright, so the foot itself is asked.
    for (let e = 3; e < f.length; e += FOOT) if (f[e] < -1.05) {
      spin(v, 0, f, e + 1, 0, 0, 1); const y = Math.atan2(v[0], v[2]); spin(v, 0, f, e + 1, 1, 0, 0);
      const a = Math.atan2(v[1], v[0] * Math.cos(y) - v[2] * Math.sin(y)), b = a < -1.22 ? -1.22 - 0.22 * (1 - Math.exp((a + 1.22) / 0.22)) : a; after(f, e + 1, 2, b - a); f[e] = b;
    }
    for (let s = 0; s < 2; s++) {
      const off = this.on[s * 2 + 1], c = Math.round(off * n), at = (i: number, e: number) => (((i % n) + n) % n * 2 + s) * FOOT + e, v = (i: number) => f[at(i, 0)] - f[at(i - 1, 0)];
      let kink = 0; for (let i = c - 1; i <= c + 3; i++) kink = Math.max(kink, Math.abs(v(i + 1) - 2 * v(i) + v(i - 1)));
      if (kink < (0.3 * this.stride) / n) continue;
      const a = c - 2, b = c + 4, L = b - a;
      for (const e of [0, 1, 3, 8]) {
        const y0 = f[at(a, e)], y1 = f[at(b, e)], m0 = (f[at(a, e)] - f[at(a - 1, e)]) * L, m1 = (f[at(b + 1, e)] - f[at(b, e)]) * L;
        for (let i = 1; i < L; i++) { const t = i / L, t2 = t * t, t3 = t2 * t, y = (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * m1; if (e === 3) after(f, at(a + i, 4), 2, y - f[at(a + i, 3)]); f[at(a + i, e)] = y; }
      }
      const cut = off - 1 / n; this.on[s * 2 + 1] = cut - Math.floor(cut);
    }
  }
  /** Take away what a head swings too far from side to side. */
  private steady(n: number, W: number) {
    const a = new Float32Array(n); let lo = 9, hi = -9, mean = 0;
    for (let i = 0; i < n; i++) { body.q.set(this.top.subarray(i * W + 3, i * W + 3 + TOP * 4)); body.solve(); spin(v, 0, body.w, B.head * 4, 1, 0, 0); a[i] = Math.atan2(-v[2], v[0]); lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); mean += a[i] / n; }
    const k = 1 - NOD / Math.max(NOD, hi - lo);
    for (let i = 0; i < n; i++) { const d = -(a[i] - mean) * k - mean * 0.7, e = i * W + 3; before(this.top, e + B.neck * 4, 1, d * 0.4); before(this.top, e + B.head * 4, 1, d * 0.6); }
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
  /** Other ways to stand, taken in turns with `idle` by whoever stands for longer. */
  stands?: string[];
  /** What is different from the recordings. */
  way?: Way;
}
const RUN = ['jog', 'run', 'fast', 'sprint'], WALK = ['walk06', 'walk10', 'walk13', 'walk16', 'walk20'], FIDGET = ['idle_look', 'stretch', 'watch', 'yawn', 'scratch'], STANDS = ['idle_crossed', 'idle_hips'];
const one = (name: string, pace: number, up: number, o: Partial<Style> = {}): Style => ({ walk: [name], run: RUN, pace, up, down: up - 0.35, idle: 'idle', fidget: FIDGET, stands: STANDS, ...o });
/** The plain walk with something of its own, at every speed. */
const own = (pace: number, way: Way, o: Partial<Style> = {}): Style => ({ ...one('', pace, 2.3), walk: WALK, way, ...o });
/** Ways of going about. `plain` is everybody's; the rest are for people who differ, and for players who want to. */
export const STYLES: Record<string, Style> = {
  plain: { ...one('', 1.35, 2.3), walk: WALK }, stroll: one('stroll', 1.2, 2.9), jaunty: one('jaunty', 1.3, 2.9), heavy: one('heavy', 1, 2.9), hurried: one('hurried', 1.8, 2.6, { idle: 'idle_wait', stands: ['idle_hips'] }),
  tired: one('tired', 0.7, 1.9, { idle: 'idle_hips', stands: ['idle'] }), old: one('old', 0.6, 1.6, { stands: [], way: { stoop: 0.07, elbow: 0.15, swing: -0.2, wide: 0.01, out: 0.06 } }), sad: one('sad', 0.75, 1.9), careful: one('careful', 0.45, 1.5), cold: own(1.4, {}, { idle: 'idle_cold', fidget: [], stands: [] }), carry: one('carry', 0.9, 2.6, { fidget: [], stands: [] }),
  zombie: one('zombie', 0.8, 2.9, { fidget: [], stands: [] }), sneak: one('sneak', 0.45, 2.9, { fidget: ['idle_look'], stands: [] }), march: one('march', 0.85, 2.9), kicks: one('kicks', 0.9, 2.9), wild: one('wild', 0.9, 2.5), swagger: one('swagger', 0.95, 2.9),
  /** Behind a band: walks longer than others do before breaking into a run. The band goes faster than `pace`, with steps as short as its music asks for. */
  parade: own(1.35, {}, { up: 3, down: 2.65 }), strut: one('strut', 0.95, 2.5), rope: one('rope', 0.5, 2, { stands: [] }), crouch: one('crouch', 0.8, 2.8, { stands: [] }),
  // Without a recording of their own. Long quick steps; nowhere to be; hands anywhere but where they belong; a broad body; sore feet; a bad knee; shoes with heels; sandals; a straight back; heavy boots; older, but not frail; small steps on ice.
  brisk: own(1.65, { swing: 0.35, stride: 0.05, elbow: 0.25, stoop: 0.05, twist: 0.05 }), amble: own(0.95, { sway: 0.4, swing: -0.25, stoop: -0.05, out: 0.06, stride: -0.04 }), slouch: own(1.15, { stoop: 0.11, head: 0.16, swing: -0.4, shrug: -0.04, sway: 0.3, low: 0.012, lift: -0.2 }),
  broad: own(1.1, { wide: 0.032, out: 0.14, sway: 0.6, stoop: -0.09, spread: 0.13, swing: -0.1, stride: -0.1, twist: -0.02 }), sore: own(0.85, { stride: -0.18, limp: 0.35, stoop: 0.05, swing: -0.3, head: 0.06, wide: 0.01 }), limp: own(0.9, { limp: 1, stride: -0.12, swing: -0.2, stoop: 0.04 }, { up: 2.6, down: 2.2 }),
  heels: own(1.2, { stride: -0.13, wide: -0.022, sway: 0.5, twist: 0.09, stoop: -0.05, spread: 0.06, swing: -0.1, out: -0.02 }), sandals: own(1.05, { lift: -0.35, stride: -0.1, out: 0.07, sway: 0.15, swing: -0.1 }), upright: own(1.4, { stoop: -0.08, head: -0.05, swing: 0.1, sway: -0.3, shrug: 0.02 }), boots: own(1.2, { lift: 0.35, wide: 0.014, stride: -0.05, low: 0.01, spread: 0.06, sway: 0.25 }),
  elder: own(0.9, { stoop: 0.13, head: 0.02, stride: -0.12, swing: -0.35, low: 0.014, wide: 0.012, out: 0.07, elbow: 0.25 }, { up: 1.9, down: 1.5 }), ice: own(0.8, { stride: -0.25, spread: 0.2, head: 0.14, swing: -0.45, wide: 0.02, low: 0.02 }, { fidget: ['idle_look'], stands: [] }),
};

const more = new Map<string, Motion>();
/** Give something small to do a name, for `Style.fidget`: a movement of the whole body, of somebody who stands and stands again when it is over. `styles` are those who do it; without them, all who have time. */
export function fidget(name: string, m: Motion, styles?: string[]) { more.set(name, m); if (!styles) FIDGET.push(name); else for (const s of styles) { const S = STYLES[s]; if (S.fidget === FIDGET) S.fidget = [...FIDGET]; S.fidget.push(name); } }
/** Something small on the way, without stopping: with the arms (`Motion.arms`), and with the head, turned to the left, down and to the right. `worn`: only of somebody who has run for a while. For whoever has `Mover.idles`. */
export interface Passing { name: string; motion: Motion; head?: (t: number, o: [number, number, number]) => void; worn?: boolean; /** It looks wrong in the mirror. */ handed?: boolean }
export const PASSING: Passing[] = [];
/** A movement by its name: one of these, or a recording. */
export const moveOf = (name: string): Motion => more.get(name) ?? clip(name);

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
  const w0 = (1 - t) * (1 - k), w1 = t * (1 - k), w2 = (1 - t) * k, w3 = t * k, X = A[a + 4], Y = A[a + 5], Z = A[a + 6], V = A[a + 7];
  for (let e = 0; e < FOOT; e++) if (e < 4 || e > 7) out[at + e] = A[a + e] * w0 + A[b + e] * w1 + C[a + e] * w2 + C[b + e] * w3;
  const d = (r: Float32Array, i: number) => X * r[i] + Y * r[i + 1] + Z * r[i + 2] + V * r[i + 3], s1 = d(A, b + 4) < 0 ? -w1 : w1, s2 = d(C, a + 4) < 0 ? -w2 : w2, s3 = d(C, b + 4) < 0 ? -w3 : w3;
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
