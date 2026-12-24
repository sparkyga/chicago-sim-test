import { B, type Body, type V3 } from '../../anim/rig';
import { face, head, reach, step, type Reach, type Step } from '../../anim/solve';

/** Hand-made moves out of a handful of key poses, solved on the same bones as everything else. `src/anim/keys.ts` plays one move at a time; the angler needs two or three
 *  of them at once (pumping, bending, leaning over), goes from any of them into any other, and stands on feet that stay where they are while it turns. Hence this one.
 *
 *    const swing = new Keys([{ t: -0.5, hip: [0, 0.9, 0], R: [...], L: [...], rf: [...], lf: [...] }, …]);   // t = 0 is the moment that counts
 *    const F = new Flow(); … F.toward(swing.at(t, ROW), dt, changed); act(body, F.now);                      // mixed, bent and carried over from move to move
 *
 *  Figure space as in rig.ts: +x forward, +y up, +z to the right, metres, feet on y = 0. Look at a move with tests/tools/strip.mjs before calling it finished. */
export interface Key {
  t: number;
  /** Middle of the hips. 0.925 is standing straight. */
  hip: V3;
  /** Degrees: hips turned to the left, leaning forward, tipped to the right; and the same for the chest. All are counted from the figure, not from each other. */
  hy?: number; hl?: number; hs?: number; cy?: number; cl?: number; cs?: number;
  /** Degrees: head turned to the left, up. */
  look?: [number, number];
  /** Wrists, or with a `bar` the middle of what the hand holds. Which way the elbows point. */
  R: V3; L: V3; eR?: V3; eL?: V3;
  /** Balls of the feet: x, z, turned to the left, heel up (degrees), height off the ground. */
  rf: number[]; lf: number[];
  /** Which way the fingers point and the palms face. Left out, the hands hang as they like. */
  fR?: V3; fL?: V3; pR?: V3; pL?: V3;
  /** How far the hands are closed, 0 to 1. */
  gR?: number; gL?: number;
  /** Direction of what the right hand holds, from the hand to its far end. The hand closes around it. */
  tool?: V3;
  /** A place for something else that moves along: a ball, a fish. */
  ball?: V3;
  /** Two numbers of your own, mixed like the rest. */
  a?: number; b?: number;
  /** Straight to this key at an even pace, without a smooth curve. */
  snap?: boolean;
}

/** Where the numbers of a pose stand in a row. */
export const AT = { hip: 0, hy: 3, hl: 4, hs: 5, cy: 6, cl: 7, cs: 8, left: 9, up: 10, R: 11, L: 14, eR: 17, eL: 20, rf: 23, lf: 28, fR: 33, pR: 36, fL: 39, pL: 42, tool: 45, gR: 48, gL: 49, a: 50, b: 51, ball: 52 } as const;
export const WIDE = 55;
/** One pose as plain numbers (angles in radians). Mix two by mixing their numbers. */
export type Row = Float64Array;
export const row = (): Row => new Float64Array(WIDE);
const D = Math.PI / 180, { sin, cos, min, max, abs, hypot, exp, sqrt } = Math;

function fill(k: Key, o: Row) {
  const v = (at: number, a: readonly number[] | undefined, f = 1) => { if (a) for (let i = 0; i < a.length; i++) o[at + i] = a[i] * f; };
  v(AT.hip, k.hip); o[AT.hy] = (k.hy ?? 0) * D; o[AT.hl] = (k.hl ?? 0) * D; o[AT.hs] = (k.hs ?? 0) * D; o[AT.cy] = (k.cy ?? 0) * D; o[AT.cl] = (k.cl ?? 0) * D; o[AT.cs] = (k.cs ?? 0) * D;
  v(AT.left, k.look, D); v(AT.R, k.R); v(AT.L, k.L); v(AT.eR, k.eR ?? [-0.5, -0.8, 0.45]); v(AT.eL, k.eL ?? [-0.5, -0.8, -0.45]);
  for (const [at, f] of [[AT.rf, k.rf], [AT.lf, k.lf]] as const) { o[at] = f[0]; o[at + 1] = f[1]; o[at + 2] = (f[2] ?? 0) * D; o[at + 3] = (f[3] ?? 0) * D; o[at + 4] = f[4] ?? 0; }
  for (const [at, d] of [[AT.fR, k.fR], [AT.pR, k.pR], [AT.fL, k.fL], [AT.pL, k.pL], [AT.tool, k.tool]] as const) if (d) { const l = hypot(...d) || 1; for (let i = 0; i < 3; i++) o[at + i] = d[i] / l; }
  o[AT.gR] = k.gR ?? (k.tool ? 0.92 : 0.27); o[AT.gL] = k.gL ?? 0.27; o[AT.a] = k.a ?? 0; o[AT.b] = k.b ?? 0; v(AT.ball, k.ball);
  return o;
}

export class Keys {
  readonly t: number[]; readonly rows: Row[]; private snap: boolean[];
  readonly from: number; readonly to: number;
  constructor(keys: Key[], readonly loop = false) { this.t = keys.map((k) => k.t); this.rows = keys.map((k) => fill(k, row())); this.snap = keys.map((k) => !!k.snap); this.from = this.t[0]; this.to = this.t[this.t.length - 1]; }
  get length() { return this.to - this.from; }

  /** The pose at a time: a smooth curve through the keys. Before the first and after the last one it stays there, a loop begins again. */
  at(t: number, o: Row): Row {
    const T = this.t, K = this.rows, n = T.length;
    if (this.loop) t = this.from + ((((t - this.from) % this.length) + this.length) % this.length);
    if (n === 1 || t <= T[0]) { o.set(K[0]); return o; }
    if (t >= T[n - 1]) { o.set(K[n - 1]); return o; }
    let i = 0;
    while (t > T[i + 1]) i++;
    const p = i ? i - 1 : this.loop ? n - 2 : 0, q = i + 2 < n ? i + 2 : this.loop ? 1 : n - 1, h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
    const tp = i ? T[p] : this.loop ? T[0] - (T[n - 1] - T[n - 2]) : T[0], tq = i + 2 < n ? T[q] : this.loop ? T[n - 1] + (T[1] - T[0]) : T[n - 1];
    const a = K[i], b = K[i + 1], c = K[p], d = K[q], line = this.snap[i + 1], m1 = i || this.loop ? h / (T[i + 1] - tp) : 0, m2 = i + 2 < n || this.loop ? h / (tq - T[i]) : 0, w0 = 2 * u3 - 3 * u2 + 1, w1 = u3 - 2 * u2 + u, w2 = 3 * u2 - 2 * u3, w3 = u3 - u2;
    for (let e = 0; e < WIDE; e++) o[e] = line ? a[e] + (b[e] - a[e]) * u : w0 * a[e] + w1 * (b[e] - c[e]) * m1 + w2 * b[e] + w3 * (d[e] - a[e]) * m2;
    o[AT.rf + 4] = max(0, o[AT.rf + 4]); o[AT.lf + 4] = max(0, o[AT.lf + 4]);
    return o;
  }

  /** For `Avatar.update(dt, 'ride', 0, { motion: { motion, t } })`. Its time begins at 0 with the first key. */
  motion(body: Body) { const r = row(), K = this; return { length: this.length, loop: this.loop, sample(t: number, b: Pick<Body, 'hips' | 'q'>) { act(body, K.at(K.from + t, r)); b.hips.set(body.hips); b.q.set(body.q); } }; }
}

/** o = a and b mixed, k is the share of b. */
export function blend(o: Row, a: Row, b: Row, k: number) { for (let i = 0; i < WIDE; i++) o[i] = a[i] + (b[i] - a[i]) * k; return o; }

/** Carries a figure from one move into the next. What it did before dies away as an offset on top of the new move, place and speed included, so nothing jumps and the new move is never late. */
export class Flow {
  readonly now = row(); private off = row(); private pace = row(); private was = row(); private fresh = true;
  /** How fast the old move is forgotten, per second. 14 takes about a third of a second. */
  soft = 14;
  /** Begin without a past. */
  reset() { this.fresh = true; }
  /** One frame. `changed` says that `want` belongs to another move than in the frame before. */
  toward(want: Row, dt: number, changed: boolean): Row {
    const { now, off, pace, was } = this;
    if (this.fresh) { this.fresh = false; now.set(want); off.fill(0); pace.fill(0); was.set(want); return now; }
    if (changed) for (let i = 0; i < WIDE; i++) { const v = dt > 0 ? (now[i] - was[i]) / this.last : 0; off[i] = now[i] - want[i]; pace[i] = max(-9, min(9, v)); }
    if (dt > 0) { const w = this.soft, e = exp(-w * dt); for (let i = 0; i < WIDE; i++) { const c = pace[i] + w * off[i]; off[i] = (off[i] + c * dt) * e; pace[i] = (pace[i] - w * c * dt) * e; } was.set(now); this.last = dt; }
    for (let i = 0; i < WIDE; i++) now[i] = want[i] + off[i];
    return now;
  }
  private last = 1 / 60;
}

// ------------------------------------------------------------ onto the bones --
type Q4 = Float64Array;
const Q1: Q4 = new Float64Array(4), Q2: Q4 = new Float64Array(4), T = new Float64Array(3), HAND: Reach = { at: [0, 0, 0] }, FOOT: Step = { at: [0, 0, 0] }, V = [0, 1, 2, 3, 4, 5].map(() => new Float64Array(3));
/** Turned to the left by y, then leaned forward by l and tipped to the right by s. */
function turned(o: Q4, y: number, l: number, s: number) {
  const cy = cos(y / 2), sy = sin(y / 2), cl = cos(l / 2), sl = -sin(l / 2), cs = cos(s / 2), ss = sin(s / 2);
  // y about +y, then l about -z, then s about +x, each in the frame of the one before
  const x1 = sy * sl, y1 = sy * cl, z1 = cy * sl, w1 = cy * cl;
  o[0] = w1 * ss + x1 * cs; o[1] = y1 * cs + z1 * ss; o[2] = z1 * cs - y1 * ss; o[3] = w1 * cs - x1 * ss;
  return o;
}
function spin(o: Float64Array, q: ArrayLike<number>, i: number, x: number, y: number, z: number) { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; }
const LONG = 0.43 + 0.42 - 0.004, HALF = 0.085;

/** Trunk, head and legs of a row. The arms come afterwards: `hands`, or your own calls of `reach`. */
export function stance(b: Body, r: Row, floor: number | null = 0) {
  b.q.fill(0); for (let i = 3; i < b.q.length; i += 4) b.q[i] = 1;
  // Feet first: hips that are out of reach of a foot come down to it.
  const low = r[AT.hip + 1];
  let y = low;
  turned(Q1, r[AT.hy], r[AT.hl], r[AT.hs]);
  for (const i of [0, 1] as const) {
    const at = i ? AT.lf : AT.rf, yaw = r[at + 2], heel = r[at + 3], a = V[i], s = i ? -1 : 1;
    // The ankle, from the ball of the foot.
    const u = -0.115 * cos(heel) + 0.045 * sin(heel), v = 0.115 * sin(heel) + 0.045 * cos(heel);
    a[0] = r[at] + u * cos(yaw); a[1] = 0.03 + r[at + 4] + v; a[2] = r[at + 1] - u * sin(yaw);
    spin(T, Q1, 0, 0, 0, HALF * s);
    const dx = a[0] - r[AT.hip] - T[0], dz = a[2] - r[AT.hip + 2] - T[2], flat = dx * dx + dz * dz;
    if (flat < LONG * LONG) y = min(y, a[1] - T[1] + sqrt(LONG * LONG - flat));
  }
  b.hips[0] = r[AT.hip]; b.hips[1] = max(y, low - 0.12); b.hips[2] = r[AT.hip + 2];
  for (let k = 0; k < 3; k++) b.p[k] = b.hips[k];
  face(b, B.hips, Q1); b.solve();
  turned(Q2, (r[AT.hy] + r[AT.cy]) / 2, (r[AT.hl] + r[AT.cl]) / 2, (r[AT.hs] + r[AT.cs]) / 2); face(b, B.spine, Q2);
  turned(Q2, r[AT.cy], r[AT.cl], r[AT.cs]); face(b, B.chest, Q2); b.solve();
  head(b, r[AT.left], -r[AT.up], 0); b.solve();
  for (const i of [0, 1] as const) {
    const at = i ? AT.lf : AT.rf; FOOT.at = V[i]; FOOT.yaw = r[at + 2]; FOOT.toe = -r[at + 3]; FOOT.floor = floor !== null && r[at + 4] < 0.02 ? floor : null;
    step(b, i, FOOT);
  }
  return b;
}

const get = (r: Row, at: number, o: Float64Array) => { o[0] = r[at]; o[1] = r[at + 1]; o[2] = r[at + 2]; return hypot(o[0], o[1], o[2]); };
/** Both arms of a row: the right hand closes around the tool if there is one, the others point where they are told. */
export function hands(b: Body, r: Row, only?: 0 | 1) {
  for (const i of [0, 1] as const) {
    if (only !== undefined && i !== only) continue;
    const h = HAND, tool = !i && get(r, AT.tool, V[4]) > 0.3, f = get(r, i ? AT.fL : AT.fR, V[2]), p = get(r, i ? AT.pL : AT.pR, V[3]), k = min(1, max(f, p));
    get(r, i ? AT.L : AT.R, V[0]); get(r, i ? AT.eL : AT.eR, V[1]);
    h.at = V[0]; h.bend = V[1]; h.grip = r[i ? AT.gL : AT.gR]; h.bar = tool ? V[4] : null; h.palm = h.tips = null; h.k = 1; h.swivel = 0;
    reach(b, i, h);
    if (tool || k < 0.05) continue;
    h.tips = f > 0.3 ? V[2] : null; h.palm = p > 0.3 ? V[3] : null; h.k = k > 0.95 ? 1 : k;
    if (h.tips || h.palm) reach(b, i, h);
  }
  b.solve();
  return b;
}
/** A whole pose. */
export function act(b: Body, r: Row, floor: number | null = 0) { return hands(stance(b, r, floor), r); }

// ------------------------------------------------------------------- the feet --
interface Sole { x: number; z: number; a: number; t: number; x0: number; z0: number; a0: number }
/** Keeps the feet nailed to the ground of the world while the figure above them turns or shifts, and takes a small step when a foot is no longer where the move wants it. */
export class Soles {
  private f: [Sole, Sole] = [0, 1].map(() => ({ x: 0, z: 0, a: 0, t: 1, x0: 0, z0: 0, a0: 0 })) as [Sole, Sole];
  private fresh = true; private rest = 0;
  /** How far a foot may be off before it steps, in metres and radians; how long a step takes; how high it goes. */
  near = 0.09; turn = 0.3; time = 0.27; high = 0.055;
  /** A foot has come down: 0 right, 1 left, and where in the world. */
  onstep: ((foot: 0 | 1, x: number, z: number) => void) | null = null;
  reset() { this.fresh = true; }
  get busy() { return this.f[0].t < 1 || this.f[1].t < 1; }
  /** `r` is changed: its feet become those on the ground. The figure stands at x, z and is turned by `yaw` (0 north, as for the player). `rise` is how much higher than at x, z the ground is somewhere. */
  hold(r: Row, x: number, z: number, yaw: number, dt: number, rise?: (x: number, z: number) => number) {
    const c = cos(yaw + Math.PI / 2), s = sin(yaw + Math.PI / 2), F = this.f;
    this.rest -= dt;
    let worst = -1, by = 1;
    for (const i of [0, 1] as const) {
      const at = i ? AT.lf : AT.rf, f = F[i], wx = x + r[at] * c + r[at + 1] * s, wz = z - r[at] * s + r[at + 1] * c, wa = r[at + 2] + yaw;
      if (this.fresh) { f.x = wx; f.z = wz; f.a = wa; f.t = 1; }
      if (f.t < 1) { // on its way: it follows the place it is going to
        f.t = min(1, f.t + dt / this.time);
        const k = f.t * f.t * (3 - 2 * f.t); f.x = f.x0 + (wx - f.x0) * k; f.z = f.z0 + (wz - f.z0) * k; f.a = f.a0 + wrap(wa - f.a0) * k;
        if (f.t >= 1) { this.rest = 0.05; this.onstep?.(i, f.x, f.z); }
      } else { const over = wrap(wa - f.a); if (abs(over) > 0.6) f.a += over - 0.6 * Math.sign(over); // a foot that stays turns on its ball before the knee has to
        const off = max(hypot(wx - f.x, wz - f.z) / this.near, abs(wrap(wa - f.a)) / this.turn); if (off > by) { by = off; worst = i; } }
    }
    this.fresh = false;
    if (worst >= 0 && F[1 - worst].t >= 1 && this.rest <= 0) { const f = F[worst]; f.t = 0; f.x0 = f.x; f.z0 = f.z; f.a0 = f.a; }
    for (const i of [0, 1] as const) {
      const at = i ? AT.lf : AT.rf, f = F[i], dx = f.x - x, dz = f.z - z, up = f.t < 1 ? sin(f.t * Math.PI) : 0;
      r[at] = dx * c - dz * s; r[at + 1] = dx * s + dz * c; r[at + 2] = wrap(f.a - yaw);
      r[at + 4] += this.high * up + (rise ? rise(f.x, f.z) : 0); r[at + 3] += 0.35 * up * (1 - f.t);
      if (up) r[AT.hip + 2] += (i ? 1 : -1) * 0.022 * up; // over to the leg that carries
    }
  }
}
const wrap = (a: number) => { a %= 2 * Math.PI; return a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a; };
