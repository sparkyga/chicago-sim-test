import { ARM, B, type Body, LEG, N, PARENT, REST, type V3 } from './rig';
import { type Bend, J } from './skin';
import { hypot } from './quat';

/** From a few wishes to a whole body: where the hips, hands and feet are, how the trunk leans and turns. Whatever is left out is filled in the way a person
 *  would do it: the trunk bends along the spine, collar bones follow raised arms, elbows hang, knees go with the feet, the head stays level. */

/** Where the joints should be, in the frame of the figure: +x forward, +y up, +z right. Pairs are [right, left]. Angles in radians.
 *  Only the first five are needed; try a pose without the others first and add them where it does not look right. Look at it with tests/tools/strip.mjs. */
export interface Pose {
  /** Middle of the hips. Standing it is HIP high; the figure then stands up straight by itself. */
  hip: V3;
  /** The trunk: forward, and turned to the left. */
  lean: number; twist?: number;
  /** The wrists. For a hand with a `bar` in it the middle of the bar. */
  hands: [V3, V3];
  /** The ankles. ANKLE high a foot stands on the ground. */
  feet: [V3, V3];
  /** Feet: toes up. A foot with its heel up keeps its toes on the ground. */
  toe?: [number, number];
  /** The head: looks down, turned to the left, tipped to the right. */
  look?: number; face?: number; tilt?: number;
  /** Which way the elbows point. Left out, they hang where they would on a person. */
  bend?: [V3 | null, V3 | null];

  /** The hips rest on something: they stay exactly where `hip` says. */
  seat?: boolean;
  /** The hips by themselves, added to what the trunk does: turned to the left, tilted forward, right side lower. */
  hips?: V3;
  /** Lower and upper half of the back by themselves, added: turned to the left, forward, to the right. */
  spine?: V3; chest?: V3;
  /** Shoulders, right and left: up and forward. */
  shrug?: [[number, number], [number, number]];
  /** What a hand holds runs this way, from the little finger to the thumb: the grip of a bat, a handlebar, a rope. It closes the fist. */
  bar?: [V3 | null, V3 | null];
  /** Or: where the palm faces, and where the fingers point. One of them is enough. With a `bar`, `tips` says which way the fingers lie around it: wrists that roll need that, because
   *  otherwise they follow the forearm and turn over at once when the bar passes its line. */
  palm?: [V3 | null, V3 | null]; tips?: [V3 | null, V3 | null];
  /** 0 flat hand, 0.25 relaxed, 1 fist. And 1 for a finger that points, and for a thumb that presses a button or a bell. */
  grip?: [number, number]; point?: [number, number]; thumb?: [number, number];
  /** How much `bar`, `palm` and `tips` count, for a hand on its way to something or away from it: 0 hangs loosely from the wrist at `hands`, 1 holds. Left out it is 1. */
  hold?: [number, number];
  /** Elbows and knees turned outward around the line from shoulder to hand and from hip to foot. */
  elbow?: [number, number]; knee?: [number, number];
  /** Feet turned outward, and tipped onto their outer edge. */
  out?: [number, number]; edge?: [number, number];
}

/** Height of `hip` for someone who stands, and of `feet` for a foot on the ground. */
export const HIP = 0.9, ANKLE = LEG.ankle;
export function stand(): Pose { return { hip: [0, HIP, 0], lean: 0, twist: 0, look: 0, hands: [[0.05, 0.86, 0.26], [0.05, 0.86, -0.26]], feet: [[0.02, ANKLE, 0.1], [-0.02, ANKLE, -0.1]], toe: [0, 0] }; }

const { sin, cos, min, max, abs, sqrt, acos, asin, atan2 } = Math, PI = Math.PI;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), ramp = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ------------------------------------------------- turns, without making objects --
type Q4 = Float64Array;
const quat = () => new Float64Array([0, 0, 0, 1]), vec = () => new Float64Array(3);
type A3 = Float64Array | V3 | number[];
function mul(o: Q4, a: ArrayLike<number>, b: ArrayLike<number>, i = 0, j = 0) { const x = a[i], y = a[i + 1], z = a[i + 2], w = a[i + 3], X = b[j], Y = b[j + 1], Z = b[j + 2], W = b[j + 3]; o[0] = w * X + x * W + y * Z - z * Y; o[1] = w * Y - x * Z + y * W + z * X; o[2] = w * Z + x * Y - y * X + z * W; o[3] = w * W - x * X - y * Y - z * Z; return o; }
/** conj(a) * b */
function rel(o: Q4, a: ArrayLike<number>, b: ArrayLike<number>, i = 0, j = 0) { const x = -a[i], y = -a[i + 1], z = -a[i + 2], w = a[i + 3], X = b[j], Y = b[j + 1], Z = b[j + 2], W = b[j + 3]; o[0] = w * X + x * W + y * Z - z * Y; o[1] = w * Y - x * Z + y * W + z * X; o[2] = w * Z + x * Y - y * X + z * W; o[3] = w * W - x * X - y * Y - z * Z; return o; }
function about(o: Q4, x: number, y: number, z: number, a: number) { const s = sin(a / 2); o[0] = x * s; o[1] = y * s; o[2] = z * s; o[3] = cos(a / 2); return o; }
/** Turn a vector. */
function spin(o: A3, q: ArrayLike<number>, i: number, x: number, y: number, z: number) { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; }
/** Turn a vector back. */
function unspin(o: A3, q: ArrayLike<number>, i: number, x: number, y: number, z: number) { const a = -q[i], b = -q[i + 1], c = -q[i + 2], w = q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; }
/** The turn that takes the axes to x, y, z (columns, orthogonal, of length 1). */
function basis(o: Q4, x: A3, y: A3, z: A3) {
  const m00 = x[0], m10 = x[1], m20 = x[2], m01 = y[0], m11 = y[1], m21 = y[2], m02 = z[0], m12 = z[1], m22 = z[2], t = m00 + m11 + m22;
  if (t > 0) { const s = 0.5 / sqrt(t + 1); o[3] = 0.25 / s; o[0] = (m21 - m12) * s; o[1] = (m02 - m20) * s; o[2] = (m10 - m01) * s; } else if (m00 > m11 && m00 > m22) { const s = 2 * sqrt(1 + m00 - m11 - m22); o[3] = (m21 - m12) / s; o[0] = 0.25 * s; o[1] = (m01 + m10) / s; o[2] = (m02 + m20) / s; } else if (m11 > m22) { const s = 2 * sqrt(1 + m11 - m00 - m22); o[3] = (m02 - m20) / s; o[0] = (m01 + m10) / s; o[1] = 0.25 * s; o[2] = (m12 + m21) / s; } else { const s = 2 * sqrt(1 + m22 - m00 - m11); o[3] = (m10 - m01) / s; o[0] = (m02 + m20) / s; o[1] = (m12 + m21) / s; o[2] = 0.25 * s; }
  return o;
}
const cross = (o: A3, a: A3, b: A3) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; }, dot = (a: A3, b: A3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function unit(o: A3) { const l = hypot(o[0], o[1], o[2]); if (l > 1e-9) { o[0] /= l; o[1] /= l; o[2] /= l; } return l; }
/** Part of the way from one turn to another. */
export function toward(o: { [i: number]: number }, a: ArrayLike<number>, b: ArrayLike<number>, k: number, i = 0, j = 0, e = 0) {
  const d = a[i] * b[j] + a[i + 1] * b[j + 1] + a[i + 2] * b[j + 2] + a[i + 3] * b[j + 3], s = d < 0 ? -k : k, r = 1 - k, x = a[i] * r + b[j] * s, y = a[i + 1] * r + b[j + 1] * s, z = a[i + 2] * r + b[j + 2] * s, w = a[i + 3] * r + b[j + 3] * s, l = 1 / (hypot(x, y, z, w) || 1);
  o[e] = x * l; o[e + 1] = y * l; o[e + 2] = z * l; o[e + 3] = w * l;
}

/** Give a bone a turn in the frame of the figure. Its parent has to be solved; whatever hangs on it has to be solved afterwards. */
export function face(b: Body, i: number, q: ArrayLike<number>) { const P = PARENT[i]; b.w.set(q as Float64Array, i * 4); if (P < 0) b.q.set(q as Float64Array, 0); else { rel(QA, b.w, q, P * 4, 0); b.q.set(QA, i * 4); } }
/** Turn a bone on top of its turn, about axes of its parent: z (forward is negative for the trunk), y to the left, x to the right. */
export function nudge(b: Body, i: number, z: number, y = 0, x = 0) {
  const cx = cos(x / 2), sx = sin(x / 2), cy = cos(y / 2), sy = sin(y / 2), cz = cos(z / 2), sz = sin(z / 2);
  QB[0] = sx * cy * cz + cx * sy * sz; QB[1] = cx * sy * cz - sx * cy * sz; QB[2] = cx * cy * sz + sx * sy * cz; QB[3] = cx * cy * cz - sx * sy * sz;
  mul(QA, QB, b.q, 0, i * 4); b.q.set(QA, i * 4);
}
const QA = quat(), QB = quat(), QC = quat(), QD = quat(), QE = quat();
const VA = vec(), VB = vec(), VC = vec(), VD = vec(), VE = vec(), VF = vec(), VG = vec(), VH = vec(), T1 = vec(), T2 = vec();

// ---------------------------------------------------------------------- limbs --
/** Middle joint of two bones from `a` to `t`. Gives the direction of both in VA and VB and the middle in VC. `t` is pulled in if it is out of reach. `pole` is where the middle joint points. */
function middle(a: A3, t: A3, l1: number, l2: number, pole: A3, most: number) {
  VD[0] = t[0] - a[0]; VD[1] = t[1] - a[1]; VD[2] = t[2] - a[2];
  let L = unit(VD);
  if (L < 1e-6) { VD[0] = 0; VD[1] = -1; VD[2] = 0; }
  // `most` is how far the joint can close.
  L = clamp(L, sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * cos(most)), l1 + l2 - 0.0004);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = sqrt(max(0, l1 * l1 - x * x)), d = dot(pole, VD);
  VE[0] = pole[0] - VD[0] * d; VE[1] = pole[1] - VD[1] * d; VE[2] = pole[2] - VD[2] * d;
  if (unit(VE) < 1e-6) { VE[0] = abs(VD[1]) > 0.9 ? 1 : 0; VE[1] = abs(VD[1]) > 0.9 ? 0 : 1; VE[2] = 0; const e = dot(VE, VD); VE[0] -= VD[0] * e; VE[1] -= VD[1] * e; VE[2] -= VD[2] * e; unit(VE); }
  for (let k = 0; k < 3; k++) { VC[k] = a[k] + VD[k] * x + VE[k] * h; VA[k] = (VC[k] - a[k]) / l1; VB[k] = a[k] + VD[k] * L - VC[k]; }
  unit(VA); unit(VB);
}

/** Where the elbow of a relaxed person points, by the way the hand lies from the shoulder. Both in the frame of the chest, with z away from the body. */
const HANG: [V3, V3][] = [[[0, -1, 0], [-1, 0, 0.3]], [[1, 0, 0], [-0.1, -1, 0.42]], [[0, 1, 0], [0.45, -0.1, 1]], [[0, 0, 1], [-0.55, -1, 0]], [[0, 0, -1], [0.35, -0.75, 0.8]], [[-1, 0, 0], [-0.2, 0.75, 0.6]]];
function hang(o: A3, d: A3) {
  o[0] = o[1] = o[2] = 0;
  for (const [a, p] of HANG) { const w = max(0, a[0] * d[0] + a[1] * d[1] + a[2] * d[2]), k = w * w; o[0] += p[0] * k; o[1] += p[1] * k; o[2] += p[2] * k; }
}

/** Where the elbow of a relaxed arm points when the hand is at a place, in the frame of the figure. The trunk has to be solved. */
export function loose(o: A3, b: Body, side: 0 | 1, at: A3) {
  const s = side ? -1 : 1, ch = B.chest * 4;
  spin(T1, b.w, ch, 0, 0.17, s * ARM.half);
  unspin(T2, b.w, ch, at[0] - b.p[B.chest * 3] - T1[0], at[1] - b.p[B.chest * 3 + 1] - T1[1], at[2] - b.p[B.chest * 3 + 2] - T1[2]);
  unit(T2); T2[2] *= s; hang(T1, T2);
  return spin(o, b.w, ch, T1[0], T1[1], T1[2] * s);
}

/** Wishes for one hand. */
export interface Reach { at: A3; bend?: A3 | null; swivel?: number; bar?: A3 | null; palm?: A3 | null; tips?: A3 | null; grip?: number; up?: number; fore?: number; /** 0..1 how much of the wish counts. */ k?: number; /** `at` is the wrist itself, however the hand is turned. */ wrist?: boolean }
/** From the wrist to the middle of the palm: down the hand, and out of the palm. */
const PALM = 0.064, DEEP = 0.017, HOLD = 0.032, OLD = 0.035;
const G = { q: new Float64Array(16) };

/** Bring a hand to a place. Trunk and head have to be solved; the bones of this arm are left solved. Side 0 is the right one. */
export function reach(b: Body, side: 0 | 1, r: Reach) {
  const s = side ? -1 : 1, C = side ? B.collarL : B.collarR, U = C + 1, F = C + 2, H = C + 3, ch = B.chest * 4, k = r.k ?? 1, grips = !r.wrist && ((r.grip ?? (r.bar ? 0.9 : 0)) > 0.45 || !!r.palm);
  if (k < 1) G.q.set(b.q.subarray(C * 4, H * 4 + 4));
  // The collar bone goes along when the hand is high or far, and with a shrug.
  spin(T1, b.w, ch, 0, 0.17, s * ARM.half);
  unspin(T2, b.w, ch, r.at[0] - b.p[B.chest * 3] - T1[0], r.at[1] - b.p[B.chest * 3 + 1] - T1[1], r.at[2] - b.p[B.chest * 3 + 2] - T1[2]);
  const far = hypot(T2[0], T2[1], T2[2]) || 1e-6, high = asin(clamp(T2[1] / far, -1, 1)), len = ramp(0.36, 0.54, far), up = 0.42 * ramp(-0.35, 1.45, high) * (0.4 + 0.6 * len) + (r.up ?? 0) + (high < -0.8 ? -0.03 : 0), fwd = 0.36 * len * clamp(T2[0] / far, -0.5, 1) + 0.16 * max(0, (-s * T2[2]) / far) + (r.fore ?? 0);
  b.q[C * 4] = 0; b.q[C * 4 + 1] = 0; b.q[C * 4 + 2] = 0; b.q[C * 4 + 3] = 1;
  nudge(b, C, 0, s * fwd, -s * up);
  part(b, C); part(b, U);
  const S = VF; for (let i = 0; i < 3; i++) S[i] = b.p[U * 3 + i];
  const T = VG; for (let i = 0; i < 3; i++) T[i] = r.at[i];
  const pole = VH;
  if (r.bend) { pole[0] = r.bend[0]; pole[1] = r.bend[1]; pole[2] = r.bend[2]; } else { T2[0] /= far; T2[1] /= far; T2[2] /= far * s; hang(T1, T2); spin(pole, b.w, ch, T1[0], T1[1], T1[2] * s); }
  if (r.swivel) { T1[0] = T[0] - S[0]; T1[1] = T[1] - S[1]; T1[2] = T[2] - S[2]; unit(T1); about(QC, T1[0], T1[1], T1[2], s * r.swivel); spin(pole, QC, 0, pole[0], pole[1], pole[2]); }
  for (let pass = grips ? 0 : 1; pass < 6; pass++) {
    middle(S, T, ARM.upper, ARM.fore, pole, 2.62);
    // The axis of the elbow: right across the plane of the arm.
    cross(T1, VE, VD); // z of both bones
    axes(QC, VA, T1); face(b, U, QC); part(b, F, false);
    axes(QD, VB, T1); // the forearm without its own twist
    hand(QE, QD, side, r, b);
    // Half of the twist goes to the forearm, the rest to the wrist.
    rel(QA, QD, QE); const tw = 2 * atan2(QA[1], QA[3]), t = clamp(tw > PI ? tw - 2 * PI : tw < -PI ? tw + 2 * PI : tw, -1.9, 1.9);
    about(QB, 0, 1, 0, t / 2); mul(QA, QD, QB); face(b, F, QA); part(b, H, false); face(b, H, QE);
    if (!grips || (pass && !r.bar)) break;
    // What is held lies in the palm, not at the wrist. The hand turns with the arm that brings it there: once more, until the two agree.
    spin(T2, QE, 0, r.bar ? 0.004 : 0, -PALM, -s * (r.bar ? HOLD : DEEP));
    let off = 0; for (let i = 0; i < 3; i++) { const q = r.at[i] + (r.bar ? 0 : VB[i] * OLD) - T2[i]; off = max(off, abs(q - T[i])); T[i] = q; }
    if (pass && off < 0.003) break;
  }
  if (k < 1) { for (let i = 0; i < 4; i++) toward(b.q, G.q, b.q, k, i * 4, (C + i) * 4, (C + i) * 4); for (let i = C; i <= H; i++) part(b, i); }
}
/** Place (and turn) of one bone from its parent. */
function part(b: Body, i: number, turn = true) { const P = PARENT[i], r = REST[i]; spin(T2, b.w, P * 4, r[0], r[1], r[2]); for (let k = 0; k < 3; k++) b.p[i * 3 + k] = b.p[P * 3 + k] + T2[k]; if (turn) { mul(QA, b.w, b.q, P * 4, i * 4); b.w.set(QA, i * 4); } }
/** A bone that runs along `d` (its -y) and bends about `z`. */
function axes(o: Q4, d: A3, z: A3) { XA[0] = -d[0]; XA[1] = -d[1]; XA[2] = -d[2]; const e = dot(XA, z); XB[0] = z[0] - XA[0] * e; XB[1] = z[1] - XA[1] * e; XB[2] = z[2] - XA[2] * e; unit(XB); cross(XC, XA, XB); return basis(o, XC, XA, XB); }
const XA = vec(), XB = vec(), XC = vec(), XD = vec();

/** How the hand is turned: by what it holds or where it points, else in line with the forearm (`f`) the way a relaxed hand is. */
function hand(o: Q4, f: Q4, side: 0 | 1, r: Reach, b: Body) {
  const s = side ? -1 : 1;
  spin(XD, f, 0, 0, -1, 0); // along the forearm
  if (r.bar) {
    // x of the hand runs along the bar; the fingers are as much in line with the arm as that allows.
    XC[0] = r.bar[0]; XC[1] = r.bar[1]; XC[2] = r.bar[2]; unit(XC);
    let d = dot(XD, XC);
    if (abs(d) > 0.78) { const q = d - Math.sign(d) * 0.78; for (let i = 0; i < 3; i++) XC[i] -= XD[i] * q * 1.3; unit(XC); d = dot(XD, XC); } // a wrist only bends so far
    const w = r.tips ?? XD, e = r.tips ? dot(w, XC) : d;
    for (let i = 0; i < 3; i++) XA[i] = -(w[i] - XC[i] * e);
    if (unit(XA) < 0.05) spin(XA, f, 0, 0, 1, 0);
    cross(XB, XC, XA); unit(XB);
    return basis(o, XC, XA, XB);
  }
  if (r.palm || r.tips) {
    const t = r.tips ?? XD;
    XA[0] = -t[0]; XA[1] = -t[1]; XA[2] = -t[2]; unit(XA);
    if (r.palm) { XB[0] = -s * r.palm[0]; XB[1] = -s * r.palm[1]; XB[2] = -s * r.palm[2]; } else spin(XB, f, 0, 0, 0, 1);
    unit(XB);
    if (r.palm && !r.tips) { const e = dot(XA, XB); for (let i = 0; i < 3; i++) XA[i] -= XB[i] * e; if (unit(XA) < 0.1) spin(XA, f, 0, 1, 0, 0); } else { const e = dot(XA, XB); for (let i = 0; i < 3; i++) XB[i] -= XA[i] * e; if (unit(XB) < 0.1) spin(XB, f, 0, 0, 0, 1); }
    cross(XC, XA, XB);
    return basis(o, XC, XA, XB);
  }
  // Relaxed: the palm a little to the back while the arm hangs, a little down when it is bent, and the wrist nearly straight.
  const e = 2 * acos(clamp(abs(rest(f, b, side)), 0, 1)), k = ramp(0.3, 1.6, e);
  about(QA, 0, 1, 0, s * (0.35 + 0.3 * k)); mul(QB, f, QA); about(QA, 0, 0, 1, -0.06 - 0.1 * k); return mul(o, QB, QA);
}
/** How much the elbow is bent, as the cosine of half the angle. */
function rest(f: Q4, b: Body, side: 0 | 1) { const u = (side ? B.upperL : B.upperR) * 4; return b.w[u] * f[0] + b.w[u + 1] * f[1] + b.w[u + 2] * f[2] + b.w[u + 3] * f[3]; }

/** Wishes for one foot: the ankle, its turn in the frame of the figure (left positive), toes up, onto the outer edge. */
export interface Step { at: A3; yaw?: number; toe?: number; edge?: number; swivel?: number; /** The ground is at this height: toes and soles do not go through it. */ floor?: number | null; k?: number }
/** Put a foot somewhere. The hips have to be solved. */
export function step(b: Body, side: 0 | 1, r: Step) {
  const s = side ? -1 : 1, T = side ? B.thighL : B.thighR, S = T + 1, F = T + 2, O = T + 3, yaw = r.yaw ?? -0.1 * s, toe = r.toe ?? 0, hq = 0, k = r.k ?? 1;
  if (k < 1) G.q.set(b.q.subarray(T * 4, O * 4 + 4));
  part(b, T, false);
  for (let i = 0; i < 3; i++) { VF[i] = b.p[T * 3 + i]; VG[i] = r.at[i]; }
  // The foot itself: turned, tipped up or down, onto an edge.
  about(QC, 0, 1, 0, yaw); about(QA, 0, 0, 1, toe); mul(QD, QC, QA); if (r.edge) { about(QA, 1, 0, 0, s * r.edge); mul(QC, QD, QA); QD.set(QC); }
  let curl = 0;
  if (r.floor !== undefined && r.floor !== null) {
    // Heel up: the toes stay flat on the ground, and the ball of the foot does not go into it.
    spin(T1, QD, 0, 0.115, -0.045, 0);
    const ball = VG[1] + T1[1] - r.floor, need = 0.03;
    if (toe < 0) { if (ball < need) VG[1] += need - ball; curl = -toe * ramp(0.075, 0.0, max(0, ball - need)); } else { spin(T1, QD, 0, -0.085, -0.075, 0); const heel = VG[1] + T1[1] - r.floor; if (heel < 0) VG[1] -= heel; }
  }
  // Knees point ahead of the hips and with the foot, a little outward.
  spin(T1, b.w, hq, 1, 0.12, s * 0.1); VH[0] = T1[0] * 0.5 + cos(yaw) * 0.6; VH[1] = T1[1] * 0.5 + 0.1; VH[2] = T1[2] * 0.5 - sin(yaw) * 0.6;
  if (r.swivel) { T1[0] = VG[0] - VF[0]; T1[1] = VG[1] - VF[1]; T1[2] = VG[2] - VF[2]; unit(T1); about(QC, T1[0], T1[1], T1[2], -s * r.swivel); spin(VH, QC, 0, VH[0], VH[1], VH[2]); }
  middle(VF, VG, LEG.thigh, LEG.shin, VH, 2.6);
  cross(T1, VD, VE);
  axes(QC, VA, T1); face(b, T, QC); part(b, S, false);
  axes(QC, VB, T1); face(b, S, QC); part(b, F, false); face(b, F, QD);
  about(QA, 0, 0, 1, curl); b.q.set(QA, O * 4); part(b, O);
  if (k < 1) { for (let i = 0; i < 4; i++) toward(b.q, G.q, b.q, k, i * 4, (T + i) * 4, (T + i) * 4); for (let i = T; i <= O; i++) part(b, i); }
}

/** Put a foot back to a place with a turn of its own, the knee staying on the side where it is now. */
export function plant(b: Body, side: 0 | 1, at: A3, q: ArrayLike<number>) {
  const T = side ? B.thighL : B.thighR, S = T + 1, F = T + 2, O = T + 3;
  for (let i = 0; i < 3; i++) { VF[i] = b.p[T * 3 + i]; VG[i] = at[i]; }
  // Where the knee is now, seen from the line between hip and foot; a leg that is nearly straight bends the way the thigh is turned.
  spin(VH, b.w, T * 4, 1, 0, 0);
  middle(VF, VG, LEG.thigh, LEG.shin, VH, 2.6);
  cross(T1, VD, VE); QD.set(q as Float64Array);
  axes(QC, VA, T1); face(b, T, QC); part(b, S, false);
  axes(QC, VB, T1); face(b, S, QC); part(b, F, false); face(b, F, QD); part(b, O);
}
/** A body part of the way from `a` to `b`, written into `o` (which may be one of them) and solved. Feet that stand in both take a step, one after the other; others go straight there.
 *  `treads`, two times -1 when a change begins, keeps what was settled in its first picture, 0 for no step, 1 for the first and 2 for the second: a foot that comes near the ground on the way, or has farther to go than the other one all of a sudden, would jump. */
export function between(a: Body, b: Body, o: Body, k: number, treads?: [number, number]) {
  const R = B.footR * 3, L = B.footL * 3, on = LEG.ankle + 0.035, far = (f: number) => hypot(b.p[f] - a.p[f], b.p[f + 2] - a.p[f + 2]), r = far(R), l = far(L), first = r >= l ? 0 : 1;
  for (let i = 0; i < 2; i++) {
    const f = i ? B.footL : B.footR, O = f * 3, d = i ? l : r, can = d > 0.012 && a.p[O + 1] < on && b.p[O + 1] < on, turn = treads ? (treads[i] < 0 ? (treads[i] = can ? (i === first ? 1 : 2) : 0) : treads[i]) : can ? (i === first ? 1 : 2) : 0, steps = turn > 0, t = steps ? clamp((k - (turn === 1 ? 0 : 0.42)) / 0.58, 0, 1) : k, u = steps ? t * t * (3 - 2 * t) : t;
    for (let e = 0; e < 3; e++) FEET[i][e] = a.p[O + e] + (b.p[O + e] - a.p[O + e]) * u;
    if (steps) FEET[i][1] += sin(PI * t) * min(0.07, 0.02 + d * 0.22);
    toward(TURN[i], a.w, b.w, u, f * 4, f * 4);
  }
  for (let i = 0; i < 3; i++) o.hips[i] = a.hips[i] + (b.hips[i] - a.hips[i]) * k;
  for (let i = 0; i < N * 4; i += 4) toward(o.q, a.q, b.q, k, i, i, i);
  o.solve();
  plant(o, 0, FEET[0], TURN[0]); plant(o, 1, FEET[1], TURN[1]);
}
const FEET = [vec(), vec()], TURN = [quat(), quat()];

// ----------------------------------------------------------------- whole body --
/** How much higher the hips are than V1's when somebody stands: legs that carry are nearly straight. */
const rise = (y: number) => -0.01 + 0.032 * ramp(0.55, 0.88, y);
const LONG = LEG.thigh + LEG.shin - 0.0015;

/** The trunk from hips to head. `lean` forward and `twist` to the left are spread over hips and spine: a seated person bends in the back, a standing one more in the hips. */
export function trunk(b: Body, p: Pose) {
  const tw = p.twist ?? 0, sits = p.seat || p.hip[1] < 0.7, a = p.lean, H = p.hips, S = p.spine, C = p.chest, [h1, h2] = sits ? [0.34, 0.33] : a < 0 ? [0.3, 0.32] : [0.5, 0.24], t1 = sits ? 0.12 : 0.42, t2 = sits ? 0.4 : 0.26;
  b.hips[0] = p.hip[0]; b.hips[1] = p.hip[1] + (p.seat ? -0.01 : rise(p.hip[1])); b.hips[2] = p.hip[2];
  b.q.fill(0); for (let i = 3; i < N * 4; i += 4) b.q[i] = 1;
  // Lean is about the axis across the figure, whichever way the trunk is turned: turns are applied first.
  bow(QC, tw * t1 + (H?.[0] ?? 0), a * h1 + (H?.[1] ?? 0), H?.[2] ?? 0); face(b, B.hips, QC);
  for (let k = 0; k < 3; k++) b.p[k] = b.hips[k];
  bow(QD, tw * (t1 + t2) + (H?.[0] ?? 0) + (S?.[0] ?? 0), a * (h1 + h2) + (H?.[1] ?? 0) * 0.5 + (S?.[1] ?? 0), (H?.[2] ?? 0) * 0.15 + (S?.[2] ?? 0)); part(b, B.spine, false); face(b, B.spine, QD);
  bow(QD, tw + (S?.[0] ?? 0) + (C?.[0] ?? 0), a + (S?.[1] ?? 0) + (C?.[1] ?? 0), (S?.[2] ?? 0) + (C?.[2] ?? 0)); part(b, B.chest, false); face(b, B.chest, QD);
  head(b, p.face ?? 0, p.lean * 0.35 + (p.look ?? 0) * 0.6, p.tilt ?? 0);
}
/** Turned to the left by `y`, then forward by `z`, then to the right by `x`. */
function bow(o: Q4, y: number, z: number, x: number) { about(QA, 0, 0, 1, -z); about(QB, 0, 1, 0, y); mul(o, QA, QB); if (x) { about(QA, 1, 0, 0, x); mul(QB, QA, o); o.set(QB); } return o; }

/** Turn the head in the frame of the figure: to the left, down, to the right. The neck takes its share, and neither goes farther than a neck can. */
export function head(b: Body, left: number, down: number, tip = 0) {
  about(QA, 0, 1, 0, left); about(QB, 0, 0, 1, -down); mul(QC, QA, QB); if (tip) { about(QA, 1, 0, 0, tip); mul(QB, QC, QA); QC.set(QB); }
  bear(b);
}
/** The same, but the last number turns the head about the neck: to the left for somebody who lies on their belly and looks down. */
export function gaze(b: Body, left: number, down: number, about_ = 0) { about(QA, 0, 1, 0, left); about(QB, 0, 0, 1, -down); mul(QC, QA, QB); if (about_) { about(QA, 0, 1, 0, about_); mul(QB, QC, QA); QC.set(QB); } bear(b); }
/** Give the head the turn in QC. */
function bear(b: Body) {
  part(b, B.neck, false);
  const c = B.chest * 4, d = clamp(abs(b.w[c] * QC[0] + b.w[c + 1] * QC[1] + b.w[c + 2] * QC[2] + b.w[c + 3] * QC[3]), 0, 1), a = 2 * acos(d), most = 1.35;
  if (a > most) { toward(QD, b.w, QC, most / a, c); QC.set(QD); }
  toward(QE, b.w, QC, 0.42, c); face(b, B.neck, QE); part(b, B.head, false); face(b, B.head, QC);
}

/** Solve a whole pose. `floor` is the height of the ground under the feet in the frame of the figure, or null where there is none to stand on. */
export function pose(b: Body, p: Pose, floor: number | null = 0) {
  trunk(b, p);
  // Legs that cannot reach bring the hips down. A seated person's feet have to do without.
  const s0 = p.feet;
  if (!p.seat && p.hip[1] > 0.6) for (let pass = 0; pass < 2; pass++) {
    let low = 0;
    for (const i of [0, 1] as const) {
      const f = s0[i];
      part(b, i ? B.thighL : B.thighR, false);
      const o = (i ? B.thighL : B.thighR) * 3, dx = f[0] - b.p[o], dz = f[2] - b.p[o + 2], y = b.p[o + 1] - f[1], flat = dx * dx + dz * dz;
      if (y > 0 && flat < LONG * LONG) low = max(low, y - sqrt(LONG * LONG - flat));
    }
    if (low < 1e-4) break;
    b.hips[1] -= low; b.p[1] -= low;
    for (const i of UPPER) part(b, i);
  }
  for (const i of [0, 1] as const) step(b, i, wish(STEP, p, i, floor));
  for (const i of [0, 1] as const) {
    const k = p.hold?.[i] ?? 1, r = grab(REACH, p, i);
    if (k < 1) { r.bar = r.palm = r.tips = null; r.grip = 0; reach(b, i, r); grab(r, p, i); r.k = k; }
    if (k > 0) reach(b, i, r);
  }
  return b;
}
const UPPER = [B.spine, B.chest, B.neck, B.head], STEP: Step = { at: [0, 0, 0] }, REACH: Reach = { at: [0, 0, 0] };
/** What a pose asks of one foot and of one hand. */
export function wish(o: Step, p: Pose, i: 0 | 1, floor: number | null) { const f = p.feet[i]; o.at = f; o.toe = p.toe?.[i] ?? 0; o.yaw = (i ? 1 : -1) * (0.1 + (p.out?.[i] ?? 0)); o.edge = p.edge?.[i] ?? 0; o.swivel = p.knee?.[i] ?? 0; o.floor = floor !== null && f[1] > floor + 0.03 && f[1] < floor + 0.32 ? floor : null; o.k = 1; return o; }
export function grab(o: Reach, p: Pose, i: 0 | 1) { o.at = p.hands[i]; o.bend = p.bend?.[i]; o.swivel = p.elbow?.[i] ?? 0; o.bar = p.bar?.[i]; o.palm = p.palm?.[i]; o.tips = p.tips?.[i]; o.grip = p.grip?.[i]; o.up = p.shrug?.[i][0] ?? 0; o.fore = p.shrug?.[i][1] ?? 0; o.k = 1; return o; }

/** Read a solved body back as a pose, for whoever wants to change only some of it. */
export function read(b: Body, p: Pose) {
  const at = (i: number, o: V3) => { o[0] = b.p[i * 3]; o[1] = b.p[i * 3 + 1]; o[2] = b.p[i * 3 + 2]; };
  at(B.hips, p.hip); p.hip[1] -= 0.022;
  at(B.handR, p.hands[0]); at(B.handL, p.hands[1]); at(B.footR, p.feet[0]); at(B.footL, p.feet[1]);
  spin(T1, b.w, B.chest * 4, 0, 1, 0); p.lean = asin(clamp(T1[0], -1, 1)); spin(T1, b.w, B.chest * 4, 0, 0, 1); p.twist = atan2(T1[0], T1[2]);
  p.toe ??= [0, 0]; for (const i of [0, 1]) { spin(T1, b.w, (i ? B.footL : B.footR) * 4, 1, 0, 0); p.toe[i] = asin(clamp(T1[1], -1, 1)); }
  spin(T1, b.w, B.head * 4, 1, 0, 0); p.face = atan2(-T1[2], T1[0]); p.look = (-asin(clamp(T1[1], -1, 1)) - p.lean * 0.35) / 0.6;
  return p;
}

// ------------------------------------------------------------ fingers and cloth --
/** Close the fingers of a hand: 0 flat, 0.25 relaxed, 1 a fist. `point` keeps the index finger out, `thumb` lifts the thumb off what is held and lays it down along it. */
export function fingers(o: Bend, side: 0 | 1, grip: number, point = 0, thumb = 0) {
  const X = side ? 'L' : 'R', s = side ? -1 : 1, g = clamp(grip, 0, 1.1), i = g * (1 - point) + 0.02 * point;
  o.turn(J[`fingers${X}`], 0, s * g * 1.42);
  if (o.joints <= J.fingersTipR) return;
  o.turn(J[`fingersTip${X}`], 0, s * (0.05 + g * 1.6)); o.turn(J[`index${X}`], 0, s * i * 1.36); o.turn(J[`indexTip${X}`], 0, s * (0.04 + i * 1.6));
  o.turn(J[`thumb${X}`], -0.25 * g + 0.35 * thumb, s * (0.1 + g * 0.85) * (1 - 0.75 * thumb)); o.turn(J[`thumbTip${X}`], 0.1 * g, s * g * 0.85 * (1 - thumb));
}
/** Angles of the flaps of cloth: front right, front left, back right, back left, front, back. In front cloth lies on the thigh that comes forward, behind it is pushed by the one that goes back,
 *  and somebody who sits, sits on it. Otherwise it hangs straight down, also when the hips are tipped. */
export function cloth(o: Bend, b: Body, soft: Float32Array, dt: number) {
  const at = (t: number) => { spin(T1, b.q, t * 4, 0, -1, 0); return atan2(T1[0], -T1[1]); }, r = at(B.thighR), l = at(B.thighL);
  spin(T1, b.w, 0, 0, 1, 0);
  const plumb = clamp(asin(clamp(T1[0], -1, 1)), -0.6, 0.6), k = dt > 0 ? 1 - Math.exp(-22 * dt) : 1, back = (a: number) => min(0, plumb, a) + max(0, a - 0.75) * 0.95, front = (a: number) => max(0, plumb * 0.8, a);
  const w = [front(r), front(l), back(r), back(l), 0, 0];
  w[4] = max(w[0], w[1]) * 0.7 + min(w[0], w[1]) * 0.3; w[5] = min(w[2], w[3]) * 0.7 + max(w[2], w[3]) * 0.3;
  for (let i = 0; i < 6; i++) { soft[i] += (w[i] - soft[i]) * k; o.turn(J.flapFR + i, soft[i]); }
}
