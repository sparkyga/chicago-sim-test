import type { Sketch } from '../../anim/modes';
import { B, Body, type V3 } from '../../anim/rig';
import { ANKLE, HIP, pose } from '../../anim/solve';
import { BASE, GO, KEYS, ROLLS, SPAN, TOUCH, type Key, type Move, type V } from './keys';

/** The moves of the game on a body: keys.ts worked out for any moment, bent so that the hands really meet the ball, and jumps as high as they are. */

const { sin, cos, min, max, sqrt, PI, abs } = Math, hypot = (x: number, y: number, z: number) => sqrt(x * x + y * y + z * z), D = PI / 180;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v));
export const ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------- the tables --
/** Columns of a table: hips, turns of hips and chest, head, wrists, elbows, feet, fingers, palms, ball, grip. */
const AT = { hip: 0, hy: 3, hl: 4, hs: 5, cy: 6, cl: 7, cs: 8, look: 9, R: 11, L: 14, eR: 17, eL: 20, rf: 23, lf: 28, fR: 33, fL: 36, pR: 39, pL: 42, ball: 45, grip: 48 } as const, WIDTH = 49;
interface Table { t: number[]; v: Float64Array[]; /** Slopes. */ m: Float64Array[]; /** When the ball is in the keys: from, to. */ held: [number, number] }

const put3 = (o: Float64Array, at: number, v: readonly number[] | undefined) => { if (v) for (let e = 0; e < v.length; e++) o[at + e] = v[e]; };
/** Which way fingers and palm of a hand look on a solved body. */
export function reads(b: Body, i: 0 | 1): [V, V] { const o = (i ? B.handL : B.handR) * 4, [x, y, z, w] = [b.w[o], b.w[o + 1], b.w[o + 2], b.w[o + 3]], s = i ? -1 : 1; return [[-2 * (x * y - w * z), -(1 - 2 * (x * x + z * z)), -2 * (y * z + w * x)], [-s * 2 * (x * z + w * y), -s * 2 * (y * z - w * x), -s * (1 - 2 * (x * x + y * y))]]; }

function compile(K: Key[]): Table {
  const v = K.map((k) => {
    const o = new Float64Array(WIDTH);
    put3(o, AT.hip, k.hip); o[AT.hy] = k.hy ?? 0; o[AT.hl] = k.hl ?? 0; o[AT.hs] = k.hs ?? 0; o[AT.cy] = k.cy ?? 0; o[AT.cl] = k.cl ?? 0; o[AT.cs] = k.cs ?? 0; put3(o, AT.look, k.look);
    put3(o, AT.R, k.R); put3(o, AT.L, k.L); put3(o, AT.eR, k.eR ?? [-0.5, -0.8, 0.45]); put3(o, AT.eL, k.eL ?? [-0.5, -0.8, -0.45]); put3(o, AT.rf, k.rf); put3(o, AT.lf, k.lf); o[AT.grip] = k.grip ?? 0.27;
    if (k.ball) put3(o, AT.ball, k.ball);
    return o;
  });
  // Hands that say nothing about their fingers have them where a relaxed hand on that arm has them, so that nothing flips on the way there.
  const S = new SketchLike(), body = new Body();
  K.forEach((k, i) => {
    fill(S as unknown as Sketch, v[i], false); pose(body, S.p as never, null);
    for (const [f, p, e] of [['fR', 'pR', 0], ['fL', 'pL', 1]] as const) { const [tips, palm] = reads(body, e); put3(v[i], AT[f], k[f] ?? tips); put3(v[i], AT[p], k[p] ?? (k[f] ? sideways(k[f]!, palm) : palm)); }
  });
  const t = K.map((k) => k.t), n = K.length, m = v.map((c, i) => {
    const o = new Float64Array(WIDTH); if (!i || i === n - 1) return o;
    for (let e = 0; e < WIDTH; e++) { const a = v[i - 1][e], b = v[i + 1][e], foot = e >= AT.rf && e < AT.lf + 5; o[e] = foot && (abs(a - c[e]) < 1e-6 || abs(b - c[e]) < 1e-6) ? 0 : (b - a) / (t[i + 1] - t[i - 1]); }
    return o;
  }), balls = K.filter((k) => k.ball).map((k) => k.t);
  return { t, v, m, held: balls.length ? [balls[0], balls[balls.length - 1]] : [9, 9] };
}
/** The palm of a hand whose fingers point somewhere else: as near to `p` as it can be. */
function sideways(f: V, p: V): V { const l = hypot(...f), d = (f[0] * p[0] + f[1] * p[1] + f[2] * p[2]) / (l * l), o: V = [p[0] - f[0] * d, p[1] - f[1] * d, p[2] - f[2] * d], k = hypot(...o) || 1; return [o[0] / k, o[1] / k, o[2] / k]; }

const TABLES = new Map<Move, Table>();
const table = (m: Move) => { let T = TABLES.get(m); if (!T) TABLES.set(m, (T = compile(KEYS[m]))); return T; };
/** After keys were changed (for looking at them). */
export const forget = () => TABLES.clear();

const NOW = new Float64Array(WIDTH);
function sample(T: Table, t: number, o = NOW) {
  const { t: K, v, m } = T, n = K.length;
  if (t <= K[0]) { o.set(v[0]); return o; }
  if (t >= K[n - 1]) { o.set(v[n - 1]); return o; }
  let i = 0; while (t > K[i + 1]) i++;
  const h = K[i + 1] - K[i], u = (t - K[i]) / h, u2 = u * u, u3 = u2 * u, p = 2 * u3 - 3 * u2 + 1, q = (u3 - 2 * u2 + u) * h, r = 3 * u2 - 2 * u3, s = (u3 - u2) * h, a = v[i], b = v[i + 1], ma = m[i], mb = m[i + 1];
  for (let e = 0; e < WIDTH; e++) o[e] = p * a[e] + q * ma[e] + r * b[e] + s * mb[e];
  return o;
}

// ------------------------------------------------------------------ the body --
/** The smallest thing `fill` can write into, for working out the tables before anybody is there. */
class SketchLike { p = { hip: [0, HIP, 0] as V3, lean: 0, twist: 0, look: 0, face: 0, tilt: 0, hands: [[0, 0, 0], [0, 0, 0]] as [V3, V3], feet: [[0, 0, 0], [0, 0, 0]] as [V3, V3], toe: [0, 0], hips: [0, 0, 0], spine: [0, 0, 0], chest: [0, 0, 0], shrug: [[0, 0], [0, 0]], elbow: [0, 0], knee: [0, 0], out: [0, 0], edge: [0, 0], bend: [null, null] as (V3 | null)[], bar: [null, null] as (V3 | null)[], palm: [null, null] as (V3 | null)[], tips: [null, null] as (V3 | null)[], grip: [0.27, 0.27], point: [0, 0], seat: false }; rest() { return this; } bend(i: 0 | 1, x: number, y: number, z: number) { this.p.bend[i] = [x, y, z]; return this; } }

/** From heights of the hips as in the keys to those of a Pose, which stands up straight by itself. */
const low = (y: number) => { let h = y; for (let k = 0; k < 3; k++) h = y - (-0.01 + 0.032 * ease(0.55, 0.88, h)); return h; };
/** Write a row of a table into a sketch. */
function fill(S: Sketch, V: Float64Array, hands = true) {
  const p = S.rest().p, sits = low(V[AT.hip + 1]) < 0.7, a = V[AT.cl] * D, tw = V[AT.cy] * D, h1 = sits ? 0.34 : a < 0 ? 0.3 : 0.5, t1 = sits ? 0.12 : 0.42;
  p.hip[0] = V[AT.hip]; p.hip[1] = low(V[AT.hip + 1]); p.hip[2] = V[AT.hip + 2];
  p.lean = a; p.twist = tw; p.hips[0] = V[AT.hy] * D - t1 * tw; p.hips[1] = V[AT.hl] * D - h1 * a; p.hips[2] = V[AT.hs] * D; p.chest[2] = V[AT.cs] * D;
  p.face = V[AT.look] * D; p.look = (-V[AT.look + 1] * D - 0.35 * a) / 0.6;
  S.bend(0, V[AT.eR], V[AT.eR + 1], V[AT.eR + 2]); S.bend(1, V[AT.eL], V[AT.eL + 1], V[AT.eL + 2]);
  foot(S, 0, V, AT.rf); foot(S, 1, V, AT.lf);
  for (const i of [0, 1] as const) {
    const w = i ? AT.L : AT.R, f = i ? AT.fL : AT.fR, q = i ? AT.pL : AT.pR, h = p.hands[i];
    p.grip[i] = V[AT.grip];
    if (!hands) { h[0] = V[w]; h[1] = V[w + 1]; h[2] = V[w + 2]; continue; }
    // The keys give the wrist, a hand with a palm wants the middle of the palm.
    const l = 1 / (hypot(V[f], V[f + 1], V[f + 2]) || 1), n = 1 / (hypot(V[q], V[q + 1], V[q + 2]) || 1);
    for (let e = 0; e < 3; e++) h[e] = V[w + e] + V[f + e] * l * 0.029 + V[q + e] * n * 0.017;
    S.tips(i, V[f], V[f + 1], V[f + 2]).palm(i, V[q], V[q + 1], V[q + 2]);
  }
  return S;
}
/** From the ball of the foot, on which it turns and lifts its heel, back to the ankle. */
export function sole(S: Sketch, i: 0 | 1, x: number, z: number, turn: number, heel: number, up: number) {
  const p = S.p, l = 0.115 * cos(heel) - 0.045 * sin(heel), f = p.feet[i];
  f[0] = x - l * cos(turn); f[1] = 0.03 + max(0, up) + 0.115 * sin(heel) + 0.045 * cos(heel); f[2] = z + l * sin(turn);
  p.toe[i] = -heel; p.out[i] = (i ? turn : -turn) - 0.1;
}
const foot = (S: Sketch, i: 0 | 1, V: Float64Array, c: number) => sole(S, i, V[c], V[c + 1], V[c + 2] * D, V[c + 3] * D, V[c + 4]);

/** Height of the body in the air at every moment of a jump, against a full one. */
const AIR: Partial<Record<Move, [number, number][]>> = { spike: [[-0.36, 0], [-0.14, 0.36], [0, 0.42], [0.08, 0.4], [0.2, 0.19], [0.36, 0]], tip: [[-0.36, 0], [-0.14, 0.36], [0, 0.42], [0.08, 0.4], [0.2, 0.18], [0.36, 0]], block: [[-0.24, 0], [-0.1, 0.33], [0, 0.42], [0.1, 0.36], [0.2, 0.2], [0.34, 0]] };
function air(m: Move, t: number) { const A = AIR[m]; if (!A || t <= A[0][0] || t >= A[A.length - 1][0]) return 0; let i = 0; while (t > A[i + 1][0]) i++; const [a, b] = [A[i], A[i + 1]]; return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0])); }

export interface Moment {
  move: Move;
  /** Seconds since the touch. */
  t: number;
  /** The ball at the touch, seen from the body as it stands then: ahead, up, right. */
  ball: V | null;
  /** Height of the jump against a full one. */
  lift: number;
  left?: boolean;
}
/** Fill a sketch with a moment of a move. The figure stands where the match says; hands, trunk and knees make up what is missing to the ball. */
export function play(S: Sketch, q: Moment): Sketch {
  const V = sample(table(q.move), q.t), g = ROLLS[q.move] ? 0 : GO[q.move](q.t) + (BASE[q.move] ?? 0);
  if (g) for (const c of [AT.hip, AT.R, AT.L, AT.rf, AT.lf, AT.ball]) V[c] -= g;
  const drop = (1 - q.lift) * air(q.move, q.t);
  if (drop) { for (const c of [AT.hip + 1, AT.R + 1, AT.L + 1, AT.ball + 1]) V[c] -= drop; for (const c of [AT.rf, AT.lf]) V[c + 4] = max(0, V[c + 4] - drop); }
  if (q.ball) meet(V, q);
  fill(S, V);
  if (q.left) flip(S);
  return S;
}
/** Bring the hands to where the ball is, most of all in the moment of the touch. */
function meet(V: Float64Array, q: Moment) {
  const T = TOUCH[q.move], z = q.left ? -1 : 1, k = q.t < 0 ? ease(-0.3, -0.03, q.t) : 1 - ease(0.05, 0.28, q.t);
  if (k <= 0) return;
  const both = q.move === 'bump' || q.move === 'set' || q.move === 'block' || q.move === 'pick' || q.move === 'throw', lift = q.move === 'spike' || q.move === 'tip' || q.move === 'block' ? (1 - q.lift) * 0.42 : 0;
  // How far the ball is from where the move expects it; nobody stretches endlessly.
  let dx = clamp(q.ball![0] - T[0], -0.5, 0.5), dy = clamp(q.ball![1] - (T[1] - lift), -0.6, 0.35), dz = clamp(q.ball![2] * z - T[2], -0.55, 0.55);
  dx *= k; dy *= k; dz *= k;
  const hip = q.move === 'dig' ? 0.6 : 0.5;
  V[AT.hip] += dx * hip; V[AT.hip + 2] += dz * hip; V[AT.hip + 1] += min(0, dy) * 0.45 + max(0, dy) * 0.12;
  V[AT.cl] += max(0, -dy) * 26 + max(0, dx) * 18; V[AT.cs] += dz * 22;
  for (const c of both ? [AT.R, AT.L] : [AT.R]) { V[c] += dx; V[c + 1] += dy; V[c + 2] += dz; }
  if (!both) { V[AT.L] += dx * hip; V[AT.L + 2] += dz * hip; }
}
/** Left and right swapped. */
function flip(S: Sketch) { const p = S.p; p.hip[2] *= -1; p.twist *= -1; p.face *= -1; for (const a of [p.hips, p.spine, p.chest]) { a[0] *= -1; a[2] *= -1; } for (const P of [p.hands, p.feet, p.bend, p.palm, p.tips] as (V3 | null)[][]) { const a = P[0]; P[0] = P[1]; P[1] = a; for (const e of P) if (e) e[2] *= -1; } for (const a of [p.toe, p.out, p.grip, p.point]) { const e = a[0]; a[0] = a[1]; a[1] = e; } }

/** Where the ball is in the hands, in the frame of the body, or null when the move has none then. */
export function cradled(m: Move, t: number, o: V): V | null { const T = table(m); if (t < T.held[0] || t > T.held[1]) return null; const V = sample(T, t, BALL), g = ROLLS[m] ? 0 : GO[m](t) + (BASE[m] ?? 0); o[0] = V[AT.ball] - g; o[1] = V[AT.ball + 1]; o[2] = V[AT.ball + 2]; return o; }
const BALL = new Float64Array(WIDTH);
void ANKLE; void SPAN;
