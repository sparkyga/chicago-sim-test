/** Everything one does with a racket as key poses, and the way from a row of numbers to a whole body that holds one.
 *
 *  Figure space as in anim/rig.ts: +x toward the net, +y up, +z to the right, metres, feet on y = 0. Right-handed. t = 0 is the ball on the strings.
 *  Hips and chest are turned on their own, counted from the figure: to the left, forward, to the right, in degrees. The right hand is given by the middle of its fist, by the
 *  way the racket runs from there to its head, and by the way its forehand side faces. The palm faces that way too, as far as the wrist can. */
import { arm } from '../../anim/foot';
import { fromAxes, mul, mulInv, spin, toward, type Nums } from '../../anim/quat';
import { ARM, B, Body, PARENT, REST, type V3 } from '../../anim/rig';
import { step } from '../../anim/solve';

const { sin, cos, min, max, abs, asin, hypot, PI } = Math, D = PI / 180;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), ramp = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Foot: ball of the foot ahead and to the side, turned to the left, heel up (degrees), height off the ground. */
type Sole = [x: number, z: number, yaw?: number, heel?: number, lift?: number];
export interface Key {
  t: number; hip: V3; h?: V3; c?: V3; look?: [left: number, up: number];
  /** Right fist, the racket's direction, where its forehand side faces. */
  g: V3; r: V3; n: V3;
  /** Left wrist, or how far up the racket from the right fist the left hand holds on. */
  l: V3 | number;
  /** Which way the elbows point. */
  er?: V3; el?: V3;
  rf: Sole; lf: Sole;
  /** The left palm looks up, with a ball on the fingers; -1 is down. */
  up?: number;
}
/** Where things are in a row. */
export const HIP = 0, HT = 3, CT = 6, LK = 9, FI = 11, LH = 14, ER = 17, EL = 20, RF = 23, LF = 28, AX = 33, PA = 36, ON = 39, AT = 40, UP = 41, SIZE = 42;
export type Row = Float64Array;
export const row = (): Row => new Float64Array(SIZE);

/** From the middle of the fist to the middle of the strings, and to the middle of a paddle. */
export const LONG = 0.46, PADDLE = 0.205;

function fill(k: Key): Row {
  const o = row(), at = (i: number, a: ArrayLike<number>, s = 1) => { for (let e = 0; e < a.length; e++) o[i + e] = (a[e] ?? 0) * s; };
  const l = hypot(...k.r), on = typeof k.l === 'number';
  at(HIP, k.hip); at(HT, k.h ?? [0, 0, 0], D); at(CT, k.c ?? [0, 0, 0], D); at(LK, k.look ?? [0, 0], D); at(FI, k.g); at(AX, k.r, 1 / l); at(PA, k.n, 1 / hypot(...k.n));
  at(ER, k.er ?? [-0.5, -0.8, 0.45]); at(EL, k.el ?? [-0.5, -0.8, -0.45]);
  if (on) { for (let e = 0; e < 3; e++) o[LH + e] = k.g[e] + (k.r[e] / l) * (k.l as number); o[ON] = 1; o[AT] = k.l as number; } else { at(LH, k.l as V3); o[AT] = 0.12; }
  for (const [i, f] of [[RF, k.rf], [LF, k.lf]] as const) { o[i] = f[0]; o[i + 1] = f[1]; o[i + 2] = (f[2] ?? 0) * D; o[i + 3] = (f[3] ?? 0) * D; o[i + 4] = f[4] ?? 0; }
  o[UP] = k.up ?? 0;
  return o;
}
/** One move: times and rows. */
export class Move {
  readonly t: number[]; private rows: Row[];
  constructor(keys: Key[]) { this.t = keys.map((k) => k.t); this.rows = keys.map(fill); }
  get from() { return this.t[0]; }
  get to() { return this.t[this.t.length - 1]; }
  /** A smooth curve through the keys. It stops where two of them are the same, so a foot that carries stays where it is. */
  at(t: number, out: Row): Row {
    const { t: T, rows: R } = this, n = T.length;
    let i = 0;
    while (i < n - 2 && t > T[i + 1]) i++;
    const a = R[i], b = R[i + 1], l = T[i + 1] - T[i], u = clamp((t - T[i]) / l, 0, 1), p = R[i - 1], q = R[i + 2];
    for (let k = 0; k < SIZE; k++) {
      const d = b[k] - a[k];
      let m = p ? ((b[k] - p[k]) / (T[i + 1] - T[i - 1])) * l : 0, w = q ? ((q[k] - a[k]) / (T[i + 2] - T[i])) * l : 0;
      if (k >= RF && k < AX) { if (p && (a[k] - p[k]) * d <= 0) m = 0; if (q && (q[k] - b[k]) * d <= 0) w = 0; }
      out[k] = a[k] + u * (m + u * (3 * d - 2 * m - w + u * (m + w - 2 * d)));
    }
    return out;
  }
}
/** Bring a row nearer to another one. */
export function mix(a: Row, b: Row, k: number, out: Row = a) { for (let i = 0; i < SIZE; i++) out[i] = a[i] + (b[i] - a[i]) * k; return out; }

// ----------------------------------------------------------------------- the body --
const Q = new Float64Array(4), Q1 = new Float64Array(4), HQ = new Float64Array(8), V = [0, 0, 0], W = [0, 0, 0], S = [0, 0, 0], F = [0, 0, 0];
/** Turned to the left, then forward, then to the right, each about the axis that the turn before has left. */
function turn(o: Nums, y: number, l: number, s: number) {
  const cy = cos(y / 2), sy = sin(y / 2), cz = cos(l / 2), sz = -sin(l / 2), cx = cos(s / 2), sx = sin(s / 2);
  // Y · Z · X
  const a = sy * sz, b = sy * cz, c = cy * sz, d = cy * cz;
  o[0] = d * sx + a * cx; o[1] = b * cx + c * sx; o[2] = c * cx - b * sx; o[3] = d * cx - a * sx;
}
/** Place of a bone from its parent, and its turn in the frame of the figure. */
function hang(b: Body, i: number, q: Nums, at = 0) {
  const P = PARENT[i];
  if (P < 0) { for (let e = 0; e < 3; e++) b.p[e] = b.hips[e]; for (let e = 0; e < 4; e++) b.w[e] = b.q[e] = q[at + e]; return; }
  place(b, i);
  mulInv(b.q, i * 4, b.w, P * 4, q, at);
  for (let e = 0; e < 4; e++) b.w[i * 4 + e] = q[at + e];
}
function place(b: Body, i: number) { const P = PARENT[i], r = REST[i]; spin(V, 0, b.w, P * 4, r[0], r[1], r[2]); for (let e = 0; e < 3; e++) b.p[i * 3 + e] = b.p[P * 3 + e] + V[e]; }

/** Diagonally across the palm: how far the racket leans from the thumb toward the fingers. And from the wrist to the middle of the fist: down the hand, out of the palm. */
const LEAN = 0.62, SL = sin(LEAN), CL = cos(LEAN), PALM = 0.066, HOLD = 0.031;
/** How far a hand turns around the handle, away from where its wrist would be straightest, and how often arm and grip are worked out in turn. */
const ROUND = 0.95, TRIES = 7;
/** The hand around a racket that runs along `r`, with the palm facing `n` as far as a wrist can; `f` is the forearm. s is 1 for the right hand.
 *  A wrist cannot do everything a stroke asks for. The hand sits then where it can, and the racket is turned in it: that is what grips are for.
 *  `was` is where the hand ran the last time: from there it turns by `most` at a time, for with the racket in line with the arm every place around the handle is as good as another. */
export function fist(o: Nums, r: Nums, ri: number, n: Nums, ni: number, sgn: number, f: Nums, s: number, was: V3, most: number) {
  const X = r[ri], Y = r[ri + 1], Z = r[ri + 2], k = -s * sgn;
  // Where the hand would run, across the handle, for that palm: r × n, on this side or the other.
  let wx = (Y * n[ni + 2] - Z * n[ni + 1]) * k, wy = (Z * n[ni] - X * n[ni + 2]) * k, wz = (X * n[ni + 1] - Y * n[ni]) * k, l = hypot(wx, wy, wz) || 1; wx /= l; wy /= l; wz /= l;
  // And where it runs on in line with the forearm. A racket in line with the arm leaves that open: then it is the first one that counts.
  let d = f[0] * X + f[1] * Y + f[2] * Z, px = f[0] - X * d + 0.12 * wx, py = f[1] - Y * d + 0.12 * wy, pz = f[2] - Z * d + 0.12 * wz; l = hypot(px, py, pz) || 1; px /= l; py /= l; pz /= l;
  // From this one toward that one. The sine makes it come back for what is quite out of reach, so nothing ever jumps from one side to the other.
  d = ROUND * ((py * wz - pz * wy) * X + (pz * wx - px * wz) * Y + (px * wy - py * wx) * Z);
  let c = cos(d), a = sin(d), qx = px * c + (Y * pz - Z * py) * a, qy = py * c + (Z * px - X * pz) * a, qz = pz * c + (X * py - Y * px) * a;
  if (was[0] || was[1] || was[2]) {
    d = was[0] * X + was[1] * Y + was[2] * Z; let ux = was[0] - X * d, uy = was[1] - Y * d, uz = was[2] - Z * d; l = hypot(ux, uy, uz);
    if (l > 0.2) { ux /= l; uy /= l; uz /= l; d = Math.atan2((uy * qz - uz * qy) * X + (uz * qx - ux * qz) * Y + (ux * qy - uy * qx) * Z, ux * qx + uy * qy + uz * qz); if (abs(d) > most) { d = d > 0 ? most : -most; c = cos(d); a = sin(d); qx = ux * c + (Y * uz - Z * uy) * a; qy = uy * c + (Z * ux - X * uz) * a; qz = uz * c + (X * uy - Y * ux) * a; } }
  }
  was[0] = qx; was[1] = qy; was[2] = qz;
  const dx = SL * X + CL * qx, dy = SL * Y + CL * qy, dz = SL * Z + CL * qz, xx = CL * X - SL * qx, xy = CL * Y - SL * qy, xz = CL * Z - SL * qz;
  // columns x, y = -d, z = x × y
  fromAxes(o, 0, xx, xy, xz, -dx, -dy, -dz, xy * -dz - xz * -dy, xz * -dx - xx * -dz, xx * -dy - xy * -dx);
}

/** Collar bone and shoulder of one arm: it goes along when the hand is high or far. */
function shoulder(b: Body, side: 0 | 1, x: number, y: number, z: number) {
  const s = side ? -1 : 1, C = side ? B.collarL : B.collarR, c = B.chest * 4;
  spin(V, 0, b.w, c, 0, 0.17, s * ARM.half);
  x -= b.p[B.chest * 3] + V[0]; y -= b.p[B.chest * 3 + 1] + V[1]; z -= b.p[B.chest * 3 + 2] + V[2];
  Q[0] = -b.w[c]; Q[1] = -b.w[c + 1]; Q[2] = -b.w[c + 2]; Q[3] = b.w[c + 3];
  spin(V, 0, Q, 0, x, y, z);
  const far = hypot(V[0], V[1], V[2]) || 1e-6, high = asin(clamp(V[1] / far, -1, 1)), len = ramp(0.36, 0.54, far), up = 0.42 * ramp(-0.35, 1.45, high) * (0.4 + 0.6 * len), fwd = 0.4 * len * clamp(V[0] / far, -0.6, 1) + 0.2 * max(0, (-s * V[2]) / far);
  // y to the left by s·fwd, x by -s·up, on top of the chest
  Q1[0] = sin((-s * up) / 2) * cos((s * fwd) / 2); Q1[1] = cos((-s * up) / 2) * sin((s * fwd) / 2); Q1[2] = -sin((-s * up) / 2) * sin((s * fwd) / 2); Q1[3] = cos((-s * up) / 2) * cos((s * fwd) / 2);
  mul(Q, 0, b.w, c, Q1, 0); hang(b, C, Q); place(b, C + 1);
  for (let e = 0; e < 3; e++) S[e] = b.p[(C + 1) * 3 + e];
}
/** Bones of an arm from its two turns in HQ and the hand in Q: half of the hand's twist goes to the forearm. */
function limb(b: Body, side: 0 | 1, hand: Nums) {
  const U = side ? B.upperL : B.upperR;
  hang(b, U, HQ, 0);
  // twist of the hand about the forearm
  mulInv(Q1, 0, HQ, 4, hand, 0);
  let a = 2 * Math.atan2(Q1[1], Q1[3]); if (a > PI) a -= 2 * PI; else if (a < -PI) a += 2 * PI;
  a = clamp(a, -2.4, 2.4) * 0.55;
  T4[0] = T4[2] = 0; T4[1] = sin(a / 2); T4[3] = cos(a / 2);
  mul(T5, 0, HQ, 4, T4, 0); hang(b, U + 1, T5); hang(b, U + 2, hand);
}
const T4 = new Float64Array(4), T5 = new Float64Array(4), HAND = new Float64Array(4), OFF = [0, 0, 0];

/** The left hand by itself: a little open, in line with the arm, or with the palm up and a ball on it. */
function open(o: Nums, f: Nums, up: number, s: number) {
  // Relaxed: x of the hand is as far forward as the arm allows.
  let xx = 1 - f[0] * f[0], xy = -f[0] * f[1], xz = -f[0] * f[2], l = hypot(xx, xy, xz);
  if (l < 0.2) { xx = -f[1] * f[0]; xy = 1 - f[1] * f[1]; xz = -f[1] * f[2]; l = hypot(xx, xy, xz) || 1; }
  xx /= l; xy /= l; xz /= l;
  const yx = -f[0], yy = -f[1], yz = -f[2];
  fromAxes(o, 0, xx, xy, xz, yx, yy, yz, xy * yz - xz * yy, xz * yx - xx * yz, xx * yy - xy * yx);
  if (abs(up) > 0.01) { // palm up, or down: z of the left hand is its palm
    const k = f[1], g = (s < 0) === up > 0 ? 1 : -1; let zx = -f[0] * k, zy = 1 - f[1] * k, zz = -f[2] * k; l = hypot(zx, zy, zz) * g;
    if (abs(l) > 0.05) { zx /= l; zy /= l; zz /= l; const ax = yy * zz - yz * zy, ay = yz * zx - yx * zz, az = yx * zy - yy * zx; fromAxes(T4, 0, ax, ay, az, yx, yy, yz, zx, zy, zz); toward(o, 0, T4, 0, min(1, abs(up))); }
  }
}

/** Which way an elbow points: where it is told to, but what it is told says little when that lies along the arm. Then it stays where it was, and from there it turns by `most` at a time. */
function elbow(s: Nums, w: Nums, r: Row, i: number, was: V3, most: number): V3 {
  let ax = w[0] - s[0], ay = w[1] - s[1], az = w[2] - s[2], l = hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
  let ex = r[i], ey = r[i + 1], ez = r[i + 2]; l = hypot(ex, ey, ez) || 1; ex /= l; ey /= l; ez /= l;
  let d = ex * ax + ey * ay + ez * az; ex -= ax * d; ey -= ay * d; ez -= az * d;
  d = was[0] * ax + was[1] * ay + was[2] * az; let mx = was[0] - ax * d, my = was[1] - ay * d, mz = was[2] - az * d; l = hypot(mx, my, mz);
  if (l > 0.15) {
    mx /= l; my /= l; mz /= l; ex += 0.3 * mx; ey += 0.3 * my; ez += 0.3 * mz;
    d = Math.atan2((my * ez - mz * ey) * ax + (mz * ex - mx * ez) * ay + (mx * ey - my * ex) * az, mx * ex + my * ey + mz * ez);
    if (abs(d) > most) { d = d > 0 ? most : -most; const c = cos(d), n = sin(d); ex = mx * c + (ay * mz - az * my) * n; ey = my * c + (az * mx - ax * mz) * n; ez = mz * c + (ax * my - ay * mx) * n; }
  }
  l = hypot(ex, ey, ez) || 1; EB[0] = ex / l; EB[1] = ey / l; EB[2] = ez / l;
  return EB;
}
const EB: V3 = [0, 0, 0];

export interface Racket { /** Middle of the fist, direction to the head, and the way its forehand side faces, in figure space. */ g: V3; r: V3; n: V3; /** Which way the right and the left hand run across the handle, and where the elbows point: they remember it. Zero: from scratch. */ hands: [V3, V3]; elbows: [V3, V3] }
export const racket = (): Racket => ({ g: [0, 0, 0], r: [0, 1, 0], n: [1, 0, 0], hands: [[0, 0, 0], [0, 0, 0]], elbows: [[0, 0, 0], [0, 0, 0]] });

/** Bend a body into a row. Without `legs` hips and legs are left as they are and only what is above them is set. The racket as it really lies in the hand goes into `hold`. */
export function bend(b: Body, r: Row, hold: Racket, legs = true) {
  if (legs) { b.hips[0] = r[HIP]; b.hips[1] = r[HIP + 1]; b.hips[2] = r[HIP + 2]; turn(Q, r[HT], r[HT + 1], r[HT + 2]); hang(b, B.hips, Q); } else for (let e = 0; e < 3; e++) b.p[e] = b.hips[e];
  // The back bends evenly between hips and chest; the neck does nearly half of the head's turn.
  turn(TC, r[CT], r[CT + 1], r[CT + 2]);
  for (let e = 0; e < 4; e++) T5[e] = b.w[e];
  toward(T5, 0, TC, 0, 0.5); hang(b, B.spine, T5); hang(b, B.chest, TC);
  turn(TH, r[LK], -r[LK + 1], 0);
  for (let e = 0; e < 4; e++) T5[e] = TC[e];
  toward(T5, 0, TH, 0, 0.45); hang(b, B.neck, T5); hang(b, B.head, TH);
  // The arm with the racket: shoulder, elbow, and a wrist that lets the handle lie across the palm.
  let l = hypot(r[AX], r[AX + 1], r[AX + 2]) || 1;
  for (let e = 0; e < 3; e++) hold.r[e] = r[AX + e] / l;
  shoulder(b, 0, r[FI], r[FI + 1], r[FI + 2]);
  for (let e = 0; e < 3; e++) W[e] = r[FI + e];
  let [ex, ey, ez] = elbow(S, W, r, ER, hold.elbows[0], 0.45); hold.elbows[0][0] = ex; hold.elbows[0][1] = ey; hold.elbows[0][2] = ez;
  for (let k = 0; k < TRIES; k++) {
    arm(HQ, 0, 4, S[0], S[1], S[2], W[0], W[1], W[2], ex, ey, ez);
    spin(F, 0, HQ, 4, 0, -1, 0);
    fist(HAND, hold.r, 0, r, PA, 1, F, 1, hold.hands[0], 0.07);
    spin(OFF, 0, HAND, 0, 0.003, -PALM, -HOLD);
    // Forearm and grip depend on each other, and near the end of what a wrist can do they would swing to and fro: from the third time on it goes half the way.
    if (k < TRIES - 1) for (let e = 0; e < 3; e++) { const want = r[FI + e] - OFF[e]; W[e] = k < 2 ? want : (W[e] + want) / 2; }
  }
  limb(b, 0, HAND);
  // Where the hand has really come to: the racket goes with it.
  for (let e = 0; e < 3; e++) hold.g[e] = b.p[B.handR * 3 + e] + OFF[e];
  l = r[PA] * hold.r[0] + r[PA + 1] * hold.r[1] + r[PA + 2] * hold.r[2];
  for (let e = 0; e < 3; e++) hold.n[e] = r[PA + e] - hold.r[e] * l;
  l = hypot(hold.n[0], hold.n[1], hold.n[2]) || 1; for (let e = 0; e < 3; e++) hold.n[e] /= l;
  // The left one: on the racket, or on its own.
  const on = clamp(r[ON], 0, 1);
  for (let e = 0; e < 3; e++) { W[e] = r[LH + e] * (1 - on) + (hold.g[e] + hold.r[e] * r[AT]) * on; G1[e] = W[e]; }
  shoulder(b, 1, W[0], W[1], W[2]);
  [ex, ey, ez] = elbow(S, W, r, EL, hold.elbows[1], 0.45); hold.elbows[1][0] = ex; hold.elbows[1][1] = ey; hold.elbows[1][2] = ez;
  for (let k = 0; k < (on > 0.02 ? 4 : 1); k++) {
    arm(HQ, 0, 4, S[0], S[1], S[2], W[0], W[1], W[2], ex, ey, ez);
    spin(F, 0, HQ, 4, 0, -1, 0);
    open(HAND, F, r[UP], -1);
    if (on <= 0.02) { hold.hands[1].fill(0); break; }
    fist(T5, hold.r, 0, hold.n, 0, -1, F, -1, hold.hands[1], 0.12); toward(HAND, 0, T5, 0, on);
    spin(OFF, 0, HAND, 0, 0.003, -PALM, HOLD);
    if (k < 3) for (let e = 0; e < 3; e++) W[e] = G1[e] - OFF[e] * on;
  }
  limb(b, 1, HAND);
  if (legs) { foot(b, 0, r, RF); foot(b, 1, r, LF); }
}
const TC = new Float64Array(4), TH = new Float64Array(4), G1 = [0, 0, 0];

/** One foot of a row, by the ball of it. */
export function foot(b: Body, side: 0 | 1, r: ArrayLike<number>, i: number) {
  const yaw = r[i + 2], heel = max(-0.4, r[i + 3]), c = cos(heel), s = sin(heel), back = -0.115 * c + 0.045 * s, up = 0.115 * s + 0.045 * c; // from the ball of the foot to the ankle
  SOLE.at = AN; AN[0] = r[i] + cos(yaw) * back; AN[2] = r[i + 1] - sin(yaw) * back; AN[1] = 0.03 + r[i + 4] + up;
  SOLE.yaw = yaw; SOLE.toe = -heel; SOLE.floor = r[i + 4] < 0.03 ? 0 : null;
  step(b, side, SOLE);
}
const AN: V3 = [0, 0, 0], SOLE: { at: V3; yaw: number; toe: number; floor: number | null } = { at: AN, yaw: 0, toe: 0, floor: 0 };

// ----------------------------------------------------------------------- the moves --
const EASY: Omit<Key, 't'> = { hip: [-0.02, 0.85, 0], h: [0, 10, 0], c: [0, 17, 0], look: [0, 4], g: [0.39, 1.04, 0.06], r: [0.4, 0.82, -0.32], n: [0.1, 0, -1], l: 0.27, er: [-0.8, -0.5, 0.6], el: [-0.6, -0.6, -0.7], rf: [0.03, 0.29, -16, 14], lf: [0.03, -0.29, 16, 14] };
/** Waiting for the ball, on the balls of the feet. */
export const READY = fill({ t: 0, ...EASY });

/** A small hop that lands wide as the other one hits. */
const ready: Key[] = [{ ...EASY, t: 0 }, { ...EASY, t: 0.14, hip: [0, 0.95, 0], h: [0, 6, 0], c: [0, 12, 0], rf: [0.03, 0.24, -12, 45, 0.05], lf: [0.03, -0.24, 12, 45, 0.05] }, { ...EASY, t: 0.28, hip: [-0.02, 0.79, 0], h: [0, 13, 0], c: [0, 20, 0], rf: [0.03, 0.33, -20, 10], lf: [0.03, -0.33, 20, 10] }, { ...EASY, t: 0.55 }];

const forehand: Key[] = [
  { ...EASY, t: -0.72, hip: [-0.02, 0.79, 0] },
  { t: -0.52, hip: [-0.02, 0.83, 0.05], h: [-40, 7, 0], c: [-60, 9, 0], look: [0, 4], g: [0.17, 1.27, 0.36], r: [-0.1, 0.95, 0.25], n: [0.87, 0, -0.5], l: 0.27, er: [-0.6, -0.7, 0.7], el: [0.2, -0.9, -0.3], rf: [-0.08, 0.42, -75, 0], lf: [0.06, -0.2, -25, 25] },
  { t: -0.32, hip: [-0.08, 0.78, 0.12], h: [-55, 5, 0], c: [-92, 7, 0], look: [-6, 2], g: [-0.32, 1.3, 0.5], r: [-0.6, 0.78, 0.15], n: [0.25, 0, 0.95], l: [0.36, 1.22, 0.3], er: [-0.6, -0.5, 0.6], el: [0.2, -0.9, -0.2], rf: [-0.08, 0.42, -75, 0], lf: [0.12, -0.18, -35, 35] },
  { t: -0.15, hip: [-0.02, 0.76, 0.1], h: [-32, 6, 0], c: [-78, 9, 0], look: [-10, -2], g: [-0.29, 0.82, 0.52], r: [-0.8, -0.3, 0.5], n: [0.5, -0.1, 0.8], l: [0.38, 1.14, 0.12], er: [-0.5, -0.4, 0.7], el: [0.1, -0.9, -0.4], rf: [-0.08, 0.42, -70, 14], lf: [0.32, -0.16, -20, 0] },
  { t: -0.05, hip: [0.05, 0.8, 0.06], h: [-6, 6, 0], c: [-38, 9, 0], look: [-14, -6], g: [0.09, 0.84, 0.52], r: [-0.42, -0.3, 0.86], n: [0.88, -0.1, 0.4], l: [0.26, 1.2, -0.12], er: [-0.5, -0.5, 0.6], el: [-0.1, -0.8, -0.6], rf: [-0.08, 0.42, -60, 32], lf: [0.32, -0.16, -10, 0] },
  { t: 0, hip: [0.08, 0.84, 0.03], h: [12, 5, 0], c: [-8, 7, 0], look: [-16, -8], g: [0.37, 1.01, 0.35], r: [0.2, -0.02, 0.98], n: [1, 0, -0.2], l: [0.14, 1.22, -0.24], er: [-0.4, -0.7, 0.5], el: [-0.4, -0.7, -0.6], rf: [-0.08, 0.42, -45, 46], lf: [0.32, -0.16, 0, 0] },
  { t: 0.08, hip: [0.1, 0.87, 0.01], h: [28, 4, 0], c: [22, 5, 0], look: [-10, -4], g: [0.53, 1.29, 0.17], r: [0.75, 0.38, 0.52], n: [0.57, -0.1, -0.82], l: [0.06, 1.22, -0.3], er: [-0.2, -0.8, 0.5], el: [-0.6, -0.6, -0.5], rf: [-0.07, 0.4, -30, 58], lf: [0.32, -0.16, 5, 0] },
  { t: 0.2, hip: [0.12, 0.88, -0.02], h: [45, 4, 0], c: [58, 4, 0], look: [0, 4], g: [0.25, 1.55, -0.14], r: [-0.15, 0.32, -0.93], n: [-0.9, -0.35, 0], l: [0.18, 1.3, -0.36], er: [0.9, -0.1, -0.1], el: [-0.6, -0.6, -0.4], rf: [-0.03, 0.3, -15, 60], lf: [0.32, -0.16, 10, 0] },
  { t: 0.36, hip: [0.12, 0.88, -0.02], h: [48, 4, 0], c: [66, 5, 0], look: [0, 6], g: [0.1, 1.5, -0.24], r: [-0.72, -0.12, -0.66], n: [-0.66, -0.1, 0.72], l: [0.26, 1.28, -0.34], er: [0.85, 0.05, -0.4], el: [-0.6, -0.6, -0.4], rf: [0.06, 0.26, -5, 40, 0.04], lf: [0.32, -0.16, 12, 0] },
  { t: 0.52, hip: [0.11, 0.86, -0.01], h: [26, 7, 0], c: [38, 10, 0], look: [0, 5], g: [0.45, 1.25, -0.2], r: [-0.25, 0.65, -0.7], n: [-0.9, -0.05, 0.25], l: [0.4, 1.22, -0.36], er: [0.3, -0.9, 0.2], el: [-0.6, -0.6, -0.5], rf: [0.1, 0.27, -10, 24, 0.02], lf: [0.26, -0.21, 13, 5] },
  { ...EASY, t: 0.72, hip: [0.1, 0.85, 0], g: [0.49, 1.04, 0.06], rf: [0.13, 0.28, -14, 10], lf: [0.17, -0.27, 14, 10] },
];
/** Two hands. The left one holds on above the right one until the racket is over the right shoulder. */
const backhand: Key[] = [
  { ...EASY, t: -0.72, hip: [-0.02, 0.79, 0] },
  { t: -0.52, hip: [-0.02, 0.83, -0.05], h: [40, 7, 0], c: [60, 9, 0], look: [0, 4], g: [0.2, 1.16, -0.24], r: [-0.15, 0.95, -0.28], n: [-1, 0, 0], l: 0.18, er: [-0.2, -0.9, 0.2], el: [-0.6, -0.7, -0.7], lf: [-0.08, -0.42, 75, 0], rf: [0.06, 0.2, 25, 25] },
  { t: -0.32, hip: [-0.08, 0.78, -0.12], h: [58, 5, 0], c: [104, 8, 0], look: [8, 2], g: [-0.08, 1.07, -0.44], r: [-0.86, 0.48, -0.15], n: [0, 0, 1], l: 0.1, er: [0.5, -0.8, 0], el: [-0.6, -0.4, -0.6], lf: [-0.08, -0.42, 75, 0], rf: [0.14, 0.16, 40, 35] },
  { t: -0.15, hip: [0, 0.76, -0.09], h: [40, 7, 0], c: [86, 11, 0], look: [12, -2], g: [-0.03, 0.83, -0.47], r: [-0.85, -0.32, -0.42], n: [-0.4, 0, 0.85], l: 0.1, er: [0.4, -0.8, 0.1], el: [-0.7, -0.4, -0.6], lf: [-0.08, -0.42, 72, 12], rf: [0.4, 0.04, 40, 0] },
  { t: -0.05, hip: [0.06, 0.8, -0.06], h: [22, 6, 0], c: [50, 10, 0], look: [16, -6], g: [0.17, 0.86, -0.43], r: [-0.4, -0.22, -0.89], n: [-0.9, 0, 0.4], l: 0.1, er: [0.2, -0.9, 0.2], el: [-0.6, -0.5, -0.6], lf: [-0.08, -0.42, 65, 28], rf: [0.4, 0.04, 30, 0] },
  { t: 0, hip: [0.1, 0.84, -0.04], h: [6, 5, 0], c: [18, 8, 0], look: [16, -8], g: [0.4, 1.0, -0.31], r: [0.2, 0, -0.98], n: [-1, 0, -0.2], l: 0.1, er: [-0.1, -0.9, 0.3], el: [-0.5, -0.6, -0.6], lf: [-0.08, -0.42, 55, 42], rf: [0.4, 0.04, 20, 0] },
  { t: 0.08, hip: [0.12, 0.87, -0.02], h: [-8, 4, 0], c: [-16, 5, 0], look: [8, -2], g: [0.52, 1.23, -0.09], r: [0.76, 0.36, -0.54], n: [-0.57, 0, -0.82], l: 0.1, er: [-0.2, -0.8, 0.5], el: [-0.3, -0.8, -0.5], lf: [-0.07, -0.4, 45, 54], rf: [0.4, 0.04, 12, 0] },
  { t: 0.2, hip: [0.13, 0.88, 0], h: [-24, 4, 0], c: [-50, 4, 0], look: [0, 4], g: [0.27, 1.46, 0.19], r: [-0.1, 0.5, 0.86], n: [0.95, 0, 0.1], l: 0.1, er: [-0.4, -0.6, 0.7], el: [0.6, -0.6, -0.4], lf: [-0.04, -0.34, 25, 58], rf: [0.4, 0.04, 4, 0] },
  { t: 0.36, hip: [0.13, 0.88, 0], h: [-26, 4, 0], c: [-56, 5, 0], look: [0, 6], g: [0.14, 1.43, 0.29], r: [-0.7, 0.2, 0.68], n: [0.7, 0, 0.7], l: 0.1, er: [-0.5, -0.5, 0.7], el: [0.7, -0.5, -0.3], lf: [0.05, -0.3, 12, 40, 0.04], rf: [0.38, 0.06, 0, 0] },
  { ...EASY, t: 0.72, hip: [0.1, 0.85, 0], g: [0.49, 1.04, 0.06], rf: [0.17, 0.27, -14, 10], lf: [0.13, -0.28, 14, 10] },
];
/** Something on the way from one pose to the next, with whatever has to be different there. */
function mid(a: Key, b: Key, t: number, o: Partial<Key>): Key {
  const u = (t - a.t) / (b.t - a.t), on = (p: readonly (number | undefined)[] | undefined, q: readonly (number | undefined)[] | undefined, d: readonly number[]) => Array.from({ length: d.length }, (_, i) => ((p ?? d)[i] ?? 0) + (((q ?? d)[i] ?? 0) - ((p ?? d)[i] ?? 0)) * u);
  return { t, hip: on(a.hip, b.hip, [0, 0, 0]) as V3, h: on(a.h, b.h, [0, 0, 0]) as V3, c: on(a.c, b.c, [0, 0, 0]) as V3, look: on(a.look, b.look, [0, 0]) as [number, number], g: on(a.g, b.g, [0, 0, 0]) as V3, r: on(a.r, b.r, [0, 0, 0]) as V3, n: on(a.n, b.n, [0, 0, 0]) as V3, l: on(a.l as V3, b.l as V3, [0, 0, 0]) as V3,
    er: on(a.er, b.er, [-0.5, -0.8, 0.45]) as V3, el: on(a.el, b.el, [-0.5, -0.8, -0.45]) as V3, rf: on(a.rf, b.rf, [0, 0, 0, 0, 0]) as unknown as Sole, lf: on(a.lf, b.lf, [0, 0, 0, 0, 0]) as unknown as Sole, up: (a.up ?? 0) + ((b.up ?? 0) - (a.up ?? 0)) * u, ...o };
}
/** The ball leaves the left hand at -0.8, the racket falls behind the back at -0.22, and he lands inside the court on the left foot. */
const serve: Key[] = [
  { t: -1.45, hip: [0, 0.9, 0], h: [-65, 3, 0], c: [-72, 5, 0], look: [0, 2], g: [0.31, 0.98, 0.12], r: [0.78, 0.6, 0], n: [0, 0, -1], l: [0.36, 1.03, 0.03], rf: [-0.24, 0.12, -85, 0], lf: [0.2, -0.05, -45, 0], up: 0.6 },
  { t: -1.12, hip: [-0.05, 0.9, 0], h: [-65, 3, 0], c: [-78, 5, 0], look: [0, 4], g: [0.12, 0.8, 0.24], r: [0.5, -0.75, 0.3], n: [0, -0.2, -1], l: [0.3, 0.76, 0.02], rf: [-0.24, 0.12, -85, 0], lf: [0.2, -0.05, -45, 8], up: 0.9 },
  { t: -0.8, hip: [0, 0.88, 0], h: [-64, 1, 0], c: [-84, -2, 0], look: [0, 26], g: [-0.36, 1.12, 0.42], r: [-0.55, 0.8, 0.2], n: [0.5, 0.3, -0.8], l: [0.47, 1.72, 0], er: [-0.6, -0.4, 0.5], el: [0.3, -0.8, -0.3], rf: [-0.24, 0.12, -85, 0], lf: [0.2, -0.05, -45, 0], up: 1 },
  { t: -0.45, hip: [0.07, 0.77, 0], h: [-60, -6, 0], c: [-82, -14, 0], look: [0, 56], g: [-0.36, 1.46, 0.28], r: [0.1, 0.98, 0.1], n: [0.6, 0, -0.8], l: [0.24, 1.84, -0.02], er: [-0.8, -0.3, 0.4], el: [0.3, -0.8, -0.3], rf: [-0.1, 0.1, -85, 10], lf: [0.2, -0.05, -45, 12], up: 0.6 },
  { t: -0.34, hip: [0.1, 0.83, 0], h: [-46, -5, 0], c: [-70, -14, 0], look: [0, 55], g: [-0.38, 1.53, 0.28], r: [-0.95, 0.12, 0.2], n: [-0.05, 0.2, -0.95], l: [0.28, 1.66, -0.06], er: [-0.35, -0.3, 0.75], el: [0.2, -0.8, -0.4], rf: [-0.09, 0.1, -78, 26], lf: [0.2, -0.05, -40, 26], up: 0.3 },
  { t: -0.22, hip: [0.14, 0.92, 0], h: [-28, -4, 0], c: [-54, -12, 0], look: [0, 52], g: [-0.33, 1.63, 0.25], r: [-0.25, -0.94, 0.1], n: [-0.5, 0.1, -0.85], l: [0.32, 1.42, -0.1], er: [-0.3, 0.5, 0.8], el: [0, -0.8, -0.5], rf: [-0.08, 0.1, -70, 44], lf: [0.2, -0.05, -35, 40] },
  { t: -0.08, hip: [0.18, 1.06, 0], h: [0, 2, 0], c: [-16, 0, -10], look: [0, 48], g: [-0.07, 1.9, 0.22], r: [-0.6, -0.1, 0.62], n: [0.1, -0.9, 0], l: [0.24, 1.26, -0.18], er: [0.3, 0.3, 0.9], el: [-0.3, -0.7, -0.6], rf: [-0.05, 0.1, -55, 58, 0.1], lf: [0.24, -0.05, -25, 58, 0.06] },
  { t: 0, hip: [0.22, 1.12, 0], h: [12, 6, 0], c: [6, 8, -16], look: [0, 44], g: [0.27, 2.1, 0.08], r: [0.2, 0.98, 0], n: [1, -0.2, 0], l: [0.18, 1.2, -0.18], er: [0.4, -0.2, 0.8], el: [-0.4, -0.7, -0.6], rf: [-0.04, 0.12, -45, 62, 0.22], lf: [0.28, -0.05, -18, 58, 0.14] },
  { t: 0.07, hip: [0.28, 1.08, 0], h: [20, 12, 0], c: [28, 24, -10], look: [0, 20], g: [0.84, 1.8, 0.02], r: [0.94, -0.05, -0.2], n: [-0.1, -1, 0], l: [0.16, 1.14, -0.2], er: [0.3, -0.6, 0.7], el: [-0.6, -0.6, -0.5], rf: [-0.04, 0.12, -35, 60, 0.3], lf: [0.36, -0.05, -10, 45, 0.12] },
  { t: 0.14, hip: [0.35, 0.95, 0], h: [26, 18, 0], c: [40, 33, -4], look: [0, 12], g: [1.04, 1.34, -0.09], r: [0.6, -0.72, -0.32], n: [-0.72, -0.62, 0.05], l: [0.2, 1.06, -0.27], er: [0.1, -0.7, 0.7], el: [-0.7, -0.5, -0.5], rf: [-0.02, 0.13, -26, 65, 0.33], lf: [0.45, -0.05, -8, 20, 0.05] },
  { t: 0.22, hip: [0.42, 0.8, 0], h: [32, 26, 0], c: [50, 42, 0], look: [0, 6], g: [0.94, 0.9, -0.3], r: [-0.05, -0.85, -0.5], n: [-0.95, 0.1, 0.05], l: [0.26, 0.98, -0.32], er: [0.2, -0.6, 0.7], el: [-0.8, -0.3, -0.5], rf: [0, 0.14, -15, 70, 0.34], lf: [0.52, -0.05, -5, 0] },
  { t: 0.42, hip: [0.5, 0.82, 0], h: [20, 16, 0], c: [26, 28, 0], look: [0, 4], g: [0.86, 0.96, -0.22], r: [0.35, 0.1, -0.9], n: [-0.85, 0.3, -0.35], l: [0.6, 1.0, -0.3], er: [-0.2, -0.8, 0.5], rf: [0.55, 0.26, -10, 10, 0.08], lf: [0.52, -0.1, 0, 0] },
  { ...EASY, t: 0.75, hip: [0.52, 0.85, 0], g: [0.93, 1.04, 0.06], rf: [0.57, 0.29, -16, 10], lf: [0.57, -0.29, 16, 10] },
];
// Down and back like a pendulum, past the leg, before it goes up.
serve.splice(2, 0, mid(serve[1], serve[2], -0.98, { g: [-0.05, 0.79, 0.36], r: [-0.35, -0.92, 0.15], n: [0.1, 0, -1] }), mid(serve[1], serve[2], -0.88, { g: [-0.25, 0.94, 0.43], r: [-0.98, 0.05, 0.15], n: [0.3, 0.15, -0.95] }));
/** At the net: hardly any backswing, a step into the ball. */
const volley: Key[] = [
  { ...EASY, t: -0.4 },
  { t: -0.2, hip: [0, 0.8, 0.03], h: [-18, 9, 0], c: [-36, 13, 0], look: [-4, 4], g: [0.24, 1.26, 0.35], r: [0.05, 0.92, 0.38], n: [0.95, 0, -0.3], l: [0.34, 1.2, 0.08], rf: [0.05, 0.34, -40, 0], lf: [0.14, -0.2, 0, 35] },
  { t: 0, hip: [0.2, 0.78, 0.02], h: [-10, 10, 0], c: [-22, 14, 0], look: [-10, 2], g: [0.53, 1.13, 0.35], r: [0.26, 0.6, 0.76], n: [0.95, 0.1, -0.4], l: [0.36, 1.1, -0.18], er: [-0.4, -0.8, 0.5], rf: [0.05, 0.34, -40, 30], lf: [0.5, -0.02, -8, 0] },
  { t: 0.12, hip: [0.24, 0.78, 0.02], h: [-4, 10, 0], c: [-10, 15, 0], look: [-6, 2], g: [0.73, 1.03, 0.25], r: [0.5, 0.62, 0.6], n: [0.8, 0.1, -0.6], l: [0.4, 1.06, -0.24], er: [-0.3, -0.9, 0.4], rf: [0.05, 0.34, -36, 40], lf: [0.5, -0.02, -4, 0] },
  { ...EASY, t: 0.5, hip: [0.22, 0.84, 0], g: [0.63, 1.04, 0.06], rf: [0.26, 0.28, -14, 10], lf: [0.32, -0.27, 14, 10] },
];
/** The same to the other side, with one hand; the right foot crosses over. */
const backvolley: Key[] = [
  { ...EASY, t: -0.4 },
  { t: -0.2, hip: [0, 0.8, -0.03], h: [22, 9, 0], c: [44, 13, 0], look: [4, 4], g: [0.26, 1.2, -0.2], r: [-0.05, 0.9, -0.42], n: [-0.95, 0, 0.2], l: 0.26, er: [0, -0.8, 0.6], lf: [0.05, -0.34, 40, 0], rf: [0.14, 0.2, 0, 35] },
  { t: 0, hip: [0.2, 0.78, -0.02], h: [20, 10, 0], c: [34, 14, 0], look: [10, 2], g: [0.55, 1.14, -0.3], r: [0.24, 0.62, -0.75], n: [-0.95, -0.1, -0.3], l: [0.12, 1.12, -0.42], er: [0, -0.8, 0.6], el: [-0.8, -0.4, -0.5], lf: [0.05, -0.34, 40, 30], rf: [0.5, -0.06, 16, 0] },
  { t: 0.12, hip: [0.24, 0.78, -0.02], h: [14, 10, 0], c: [22, 15, 0], look: [6, 2], g: [0.74, 1.05, -0.16], r: [0.5, 0.64, -0.58], n: [-0.8, -0.1, -0.5], l: [0.02, 1.08, -0.42], er: [0, -0.9, 0.5], el: [-0.8, -0.4, -0.5], lf: [0.05, -0.34, 36, 40], rf: [0.5, -0.06, 10, 0] },
  { ...EASY, t: 0.5, hip: [0.22, 0.84, 0], g: [0.63, 1.04, 0.06], rf: [0.32, 0.27, -14, 10], lf: [0.26, -0.28, 14, 10] },
];
/** Under the ball with an open racket, slow and high to the end: lob, drop shot and slice. */
const soft: Key[] = [
  { ...EASY, t: -0.6 },
  { t: -0.28, hip: [-0.04, 0.8, 0.06], h: [-44, 7, 0], c: [-70, 11, 0], look: [-6, 2], g: [-0.03, 1.28, 0.51], r: [-0.3, 0.9, 0.3], n: [0.85, 0.4, -0.1], l: [0.34, 1.22, 0.24], rf: [-0.08, 0.4, -70, 0], lf: [0.12, -0.18, -25, 30] },
  { t: 0, hip: [0.08, 0.74, 0.04], h: [-14, 14, 0], c: [-30, 24, 0], look: [-14, -10], g: [0.4, 0.81, 0.37], r: [0.2, 0.25, 0.94], n: [0.8, 0.55, -0.3], l: [0.2, 1.05, -0.2], er: [-0.4, -0.7, 0.5], rf: [-0.08, 0.4, -50, 36], lf: [0.44, -0.12, -8, 0] },
  { t: 0.22, hip: [0.12, 0.84, 0.02], h: [-4, 6, 0], c: [-8, 9, 0], look: [-4, 14], g: [0.61, 1.38, 0.23], r: [0.55, 0.75, 0.36], n: [0.6, -0.1, -0.7], l: [0.16, 1.05, -0.3], er: [-0.2, -0.9, 0.3], rf: [-0.08, 0.4, -40, 44], lf: [0.44, -0.12, -4, 0] },
  { ...EASY, t: 0.65, hip: [0.12, 0.85, 0], g: [0.51, 1.04, 0.06], rf: [0.17, 0.28, -14, 10], lf: [0.2, -0.27, 14, 10] },
];
/** Slice from the other side: one hand, the left one goes back as the right one goes out. */
const backsoft: Key[] = [
  { ...EASY, t: -0.6 },
  { t: -0.45, hip: [-0.02, 0.82, -0.03], h: [28, 8, 0], c: [46, 13, 0], look: [3, 3], g: [0.29, 1.16, -0.21], r: [-0.05, 0.95, -0.3], n: [-0.8, -0.15, -0.45], l: 0.26, er: [-0.15, -0.9, 0.35], el: [-0.6, -0.6, -0.6], lf: [-0.02, -0.36, 44, 6], rf: [0.08, 0.22, 6, 24] },
  { t: -0.28, hip: [-0.04, 0.8, -0.06], h: [50, 7, 0], c: [84, 11, 0], look: [6, 2], g: [-0.02, 1.3, -0.36], r: [-0.45, 0.85, -0.2], n: [-0.6, -0.4, 0.6], l: 0.26, er: [0.5, -0.8, 0.2], el: [-0.6, -0.6, -0.5], lf: [-0.08, -0.4, 70, 0], rf: [0.12, 0.16, 25, 30] },
  { t: 0, hip: [0.08, 0.74, -0.04], h: [34, 14, 0], c: [48, 24, 0], look: [14, -10], g: [0.42, 0.82, -0.36], r: [0.2, 0.25, -0.94], n: [-0.8, -0.55, -0.3], l: [-0.1, 1.1, -0.5], er: [0, -0.9, 0.4], el: [-0.9, -0.2, -0.4], lf: [-0.08, -0.4, 60, 36], rf: [0.46, 0, 30, 0] },
  { t: 0.22, hip: [0.12, 0.82, -0.02], h: [26, 6, 0], c: [30, 9, 0], look: [4, 14], g: [0.66, 1.3, -0.12], r: [0.6, 0.72, -0.3], n: [-0.6, 0.1, -0.7], l: [-0.3, 1.12, -0.42], er: [0, -0.9, 0.4], el: [-0.9, 0, -0.5], lf: [-0.08, -0.4, 50, 44], rf: [0.46, 0, 20, 0] },
  { ...EASY, t: 0.65, hip: [0.12, 0.85, 0], g: [0.51, 1.04, 0.06], rf: [0.2, 0.27, -14, 10], lf: [0.17, -0.28, 14, 10] },
];
/** Overhead: the serve from the trophy pose on, with the left hand pointing at the ball. */
const smash: Key[] = [{ ...EASY, t: -0.8 },
  { t: -0.62, hip: [0, 0.85, 0], h: [-28, 3, 0], c: [-44, 5, 0], look: [0, 30], g: [0.06, 1.2, 0.52], r: [-0.1, 0.95, 0.3], n: [0.6, 0, -0.8], l: [0.4, 1.45, -0.05], er: [-0.5, -0.8, 0.3], rf: [-0.03, 0.2, -45, 10], lf: [0.1, -0.16, -15, 14] },
  ...serve.slice(5).map((k): Key => ({ ...k, l: k.t < -0.3 ? [0.36, 1.78, 0.02] : k.l, up: 0, ...(k.t < -0.3 ? { hip: [0.02, 0.84, 0] as V3 } : {}) }))];
/** To begin a rally: the ball is dropped in front, and a short swing sends it off. */
const drop: Key[] = [
  { t: -0.7, hip: [0, 0.89, 0], h: [-40, 4, 0], c: [-46, 7, 0], look: [-4, -14], g: [0.16, 0.96, 0.38], r: [0.62, 0.72, 0.2], n: [0.3, 0, -1], l: [0.42, 1.06, 0.2], rf: [-0.14, 0.24, -70, 0], lf: [0.2, -0.12, -30, 0], up: 1 },
  { t: -0.45, hip: [-0.02, 0.86, 0.03], h: [-48, 5, 0], c: [-66, 8, 0], look: [-8, -18], g: [-0.2, 1.02, 0.5], r: [-0.55, 0.7, 0.35], n: [0.4, 0, 0.9], l: [0.42, 1.08, 0.3], rf: [-0.14, 0.24, -72, 0], lf: [0.2, -0.12, -30, 4], up: 0.7 },
  { ...forehand[3], t: -0.15, hip: [-0.02, 0.8, 0.06], rf: [-0.14, 0.24, -66, 12], lf: [0.26, -0.12, -20, 0] },
  { ...forehand[4], rf: [-0.14, 0.24, -58, 30], lf: [0.26, -0.12, -10, 0] },
  { ...forehand[5], rf: [-0.14, 0.24, -45, 44], lf: [0.26, -0.12, 0, 0] },
  { ...forehand[6], rf: [-0.13, 0.24, -30, 54], lf: [0.26, -0.12, 5, 0] },
  { ...forehand[7], rf: [-0.08, 0.24, -15, 56], lf: [0.26, -0.12, 10, 0] },
  { ...forehand[8], rf: [0.02, 0.25, -5, 40, 0.04], lf: [0.26, -0.12, 12, 0] },
  { ...forehand[9] },
  { ...forehand[10] },
];

// With a paddle: the ball hardly bounces, so everything is shorter, lower and in front of the body.
const chop: Key[] = [
  { ...EASY, t: -0.6 },
  { t: -0.26, hip: [-0.05, 0.8, 0.06], h: [-32, 8, 0], c: [-50, 13, 0], look: [-4, 0], g: [-0.02, 0.95, 0.5], r: [-0.5, 0.6, 0.6], n: [0.75, 0.1, 0.6], l: [0.36, 1.12, 0.14], er: [-0.7, -0.4, 0.6], rf: [-0.06, 0.34, -55, 0], lf: [0.14, -0.18, -20, 28] },
  { t: -0.1, hip: [0.02, 0.79, 0.05], h: [-22, 9, 0], c: [-36, 15, 0], look: [-10, -6], g: [0.08, 0.82, 0.5], r: [-0.4, -0.25, 0.86], n: [0.92, 0.15, 0.35], l: [0.34, 1.08, 0.0], er: [-0.6, -0.4, 0.6], rf: [-0.06, 0.34, -52, 14], lf: [0.32, -0.14, -10, 0] },
  { t: 0, hip: [0.07, 0.81, 0.03], h: [-4, 8, 0], c: [-12, 13, 0], look: [-12, -8], g: [0.39, 0.89, 0.42], r: [0.15, 0.05, 0.98], n: [1, 0.12, -0.15], l: [0.24, 1.08, -0.2], er: [-0.4, -0.8, 0.5], rf: [-0.06, 0.34, -46, 34], lf: [0.32, -0.14, -4, 0] },
  { t: 0.14, hip: [0.1, 0.84, 0.01], h: [8, 6, 0], c: [12, 9, 0], look: [-4, 0], g: [0.58, 1.18, 0.18], r: [0.5, 0.58, 0.55], n: [0.75, -0.2, -0.6], l: [0.2, 1.1, -0.28], er: [-0.2, -0.9, 0.4], rf: [-0.06, 0.34, -40, 42], lf: [0.32, -0.14, 0, 0] },
  { ...EASY, t: 0.5, hip: [0.09, 0.84, 0], g: [0.48, 1.04, 0.06], rf: [0.1, 0.28, -14, 10], lf: [0.16, -0.28, 14, 10] },
];
const backchop: Key[] = [
  { ...EASY, t: -0.6 },
  { t: -0.26, hip: [-0.05, 0.8, -0.05], h: [44, 8, 0], c: [74, 13, 0], look: [8, 0], g: [0.08, 1.0, -0.36], r: [-0.45, 0.6, -0.5], n: [-0.7, 0, 0.6], l: 0.12, er: [0.1, -0.9, 0.4], el: [-0.7, -0.5, -0.6], lf: [-0.06, -0.34, 55, 0], rf: [0.14, 0.18, 20, 28] },
  { t: -0.1, hip: [0.02, 0.79, -0.04], h: [40, 9, 0], c: [68, 15, 0], look: [10, -6], g: [0.2, 0.84, -0.4], r: [-0.4, -0.2, -0.85], n: [-0.92, -0.1, 0.35], l: 0.12, er: [0.1, -0.9, 0.4], el: [-0.7, -0.5, -0.6], lf: [-0.06, -0.34, 52, 14], rf: [0.34, 0.1, 18, 0] },
  { t: 0, hip: [0.07, 0.81, -0.03], h: [34, 8, 0], c: [55, 12, 0], look: [14, -8], g: [0.45, 0.9, -0.36], r: [0.15, 0.08, -0.98], n: [-1, -0.12, -0.15], l: [0.08, 1.06, -0.42], er: [0, -0.9, 0.5], el: [-0.8, -0.4, -0.5], lf: [-0.06, -0.34, 46, 34], rf: [0.34, 0.1, 10, 0] },
  { t: 0.14, hip: [0.1, 0.84, -0.01], h: [22, 6, 0], c: [32, 9, 0], look: [6, 0], g: [0.66, 1.14, -0.08], r: [0.62, 0.55, -0.45], n: [-0.6, 0.1, -0.8], l: [0.0, 1.08, -0.44], er: [0, -0.9, 0.5], el: [-0.8, -0.3, -0.5], lf: [-0.06, -0.34, 40, 42], rf: [0.34, 0.1, 4, 0] },
  { ...EASY, t: 0.5, hip: [0.09, 0.84, 0], g: [0.48, 1.04, 0.06], rf: [0.16, 0.28, -14, 10], lf: [0.1, -0.28, 14, 10] },
];
/** Pickleball is served from below: the ball falls, comes up again, and the paddle swings through under it like a pendulum. */
const under: Key[] = [
  { t: -1.12, hip: [-0.03, 0.89, 0], h: [-56, 4, 0], c: [-58, 14, 0], look: [-16, -20], g: [0.14, 0.92, 0.42], r: [0.5, -0.5, 0.5], n: [0.3, -0.2, -0.9], l: [0.34, 1.0, 0.36], er: [-0.8, -0.3, 0.5], el: [0, -0.9, -0.5], rf: [-0.24, 0.12, -85, 0], lf: [0.2, -0.05, -45, 0], up: 1 },
  { t: -0.78, hip: [-0.05, 0.86, 0.02], h: [-58, 5, 0], c: [-66, 17, 0], look: [-22, -34], g: [-0.16, 0.86, 0.5], r: [-0.45, -0.6, 0.4], n: [0.5, -0.4, 0.7], l: [0.34, 1.08, 0.4], er: [-0.8, -0.2, 0.5], el: [0, -0.9, -0.5], rf: [-0.24, 0.12, -84, 0], lf: [0.2, -0.05, -44, 0], up: 0.8 },
  { t: -0.24, hip: [-0.02, 0.81, 0.02], h: [-50, 7, 0], c: [-66, 20, 0], look: [-24, -36], g: [-0.32, 0.82, 0.46], r: [-0.8, -0.5, 0.15], n: [0.4, -0.7, 0.5], l: [0.42, 1.1, 0.2], er: [-0.8, -0.1, 0.5], el: [0.1, -0.9, -0.4], rf: [-0.23, 0.12, -80, 8], lf: [0.2, -0.05, -42, 0] },
  { t: -0.09, hip: [0.04, 0.8, 0.01], h: [-32, 8, 0], c: [-44, 20, 0], look: [-22, -32], g: [0.08, 0.72, 0.52], r: [-0.35, -0.9, 0.2], n: [0.9, -0.3, 0.2], l: [0.4, 1.08, 0.02], er: [-0.7, -0.2, 0.6], rf: [-0.22, 0.12, -72, 26], lf: [0.2, -0.05, -36, 0] },
  { t: 0, hip: [0.09, 0.82, 0], h: [-14, 7, 0], c: [-20, 17, 0], look: [-18, -26], g: [0.4, 0.91, 0.46], r: [0.22, -0.78, 0.18], n: [0.96, 0.25, -0.1], l: [0.32, 1.06, -0.14], er: [-0.5, -0.7, 0.5], rf: [-0.21, 0.12, -62, 42], lf: [0.2, -0.05, -30, 0] },
  { t: 0.16, hip: [0.13, 0.87, -0.01], h: [6, 3, 0], c: [10, 6, 0], look: [-6, 4], g: [0.62, 1.42, 0.24], r: [0.62, 0.75, 0.1], n: [-0.2, 0.3, -0.9], l: [0.16, 1.02, -0.26], er: [0, -0.9, 0.4], rf: [-0.19, 0.12, -48, 56], lf: [0.2, -0.05, -20, 0] },
  { t: 0.34, hip: [0.14, 0.87, -0.01], h: [10, 3, 0], c: [16, 6, 0], look: [0, 5], g: [0.5, 1.4, 0.12], r: [0.35, 0.9, -0.2], n: [-0.4, 0.2, -0.9], l: [0.2, 1.06, -0.24], er: [-0.1, -0.9, 0.4], rf: [0.0, 0.2, -26, 40, 0.05], lf: [0.2, -0.07, -10, 0] },
  { ...EASY, t: 0.65, hip: [0.12, 0.85, 0], g: [0.51, 1.04, 0.06], rf: [0.15, 0.29, -16, 10], lf: [0.17, -0.27, 14, 10] },
];

const LIST = { ready, forehand, backhand, serve, volley, backvolley, soft, backsoft, smash, drop, chop, backchop, under };
export const MOVES = Object.fromEntries(Object.entries(LIST).map(([n, k]) => [n, new Move(k)])) as Record<keyof typeof LIST, Move>;
export type Stroked = keyof typeof MOVES;
