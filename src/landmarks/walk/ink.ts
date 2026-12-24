/** A figure pressed flat: strokes with round ends, drawn from the bones of a body. The same strokes go to the shader (flat.ts) and to the strips (tests/sim/flatstrip.mjs). */
import { B, type Body } from '../../anim/rig';

/** Strokes a picture can have at most. The shader goes through all of them for every pixel. */
export const MOST = 30;

/** Strokes from back to front: ends in metres (along the wall, up), radii there, and how wide a dark line runs around the stroke at each end where it lies over another one.
 *  A radius below 0 begins a new limb: the strokes of one limb flow into each other, and the dark line runs around all of them. */
export class Ink {
  readonly at = new Float32Array(MOST * 4); readonly r = new Float32Array(MOST * 4);
  n = 0; private fresh = true; /** Hips and shoulders of the last figure drawn, for the suite. */ readonly trunk = new Float32Array(4);
  clear() { this.n = 0; this.fresh = true; return this; }
  /** What comes now is another limb. */
  limb() { this.fresh = true; return this; }
  line(ax: number, ay: number, bx: number, by: number, r0: number, r1 = r0, g0 = 0, g1 = g0) {
    const i = this.n * 4; if (this.n >= MOST) return this;
    this.at[i] = ax; this.at[i + 1] = ay; this.at[i + 2] = bx; this.at[i + 3] = by; this.r[i] = this.fresh ? -r0 : r0; this.fresh = false; this.r[i + 1] = r1; this.r[i + 2] = g0; this.r[i + 3] = g1; this.n++;
    return this;
  }
  dot(x: number, y: number, r: number, g = 0) { return this.line(x, y, x + 1e-4, y, r, r, g, g); }
}

/** What he looks like when he is not only a walk: the measures of the man in the lamp, who is all head, chest and stride. */
export const CUT = { head: 0.172, up: 0.075, chest: 0.142, waist: 0.112, arm: 0.066, fore: 0.06, hand: 0.07, thigh: 0.102, knee: 0.084, ankle: 0.068, foot: 0.058, gap: 0.03 };
export type Cut = typeof CUT;

export interface Look {
  /** A finger of the right hand (1) or of the left (2) that sticks out, and where to, in the frame of the figure. */
  finger?: 0 | 1 | 2;
  /** Always the same strokes in the same order: legs, trunk, right arm, left arm, head. */
  plain?: boolean;
  /** In the skirt of the other door. */
  skirt?: boolean;
  /** A daisy in the right hand: 0 to 1, how much of it is there. */
  flower?: number; /** How far it leans ahead. */ bow?: number;
  /** Where the loose head is, from where it belongs: along the wall, up. */
  head?: ArrayLike<number>;
  /** Arms made longer, for somebody who reaches across a wall: right, left. */
  reach?: [number, number];
  cut?: Cut;
}

const P = new Float32Array(48);
/** Draw a solved body as seen from the side of the wall. `turn` 0 walks along the wall toward +h, a quarter turn looks at us. `x`, `y` is where it stands, `k` its size. `side` -1 when we stand to its right. */
export function figure(ink: Ink, b: Body, turn: number, x = 0, y = 0, k = 1, look: Look = {}, side = 1) {
  const c = Math.cos(turn), s = Math.sin(turn), p = b.p, w = b.w, C = look.cut ?? CUT;
  const H = (i: number) => x + (p[i * 3] * c + p[i * 3 + 2] * s) * k, V = (i: number) => y + p[i * 3 + 1] * k, near = (i: number) => (p[i * 3] * s - p[i * 3 + 2] * c) * side;
  /** A point in the frame of a bone. */
  const off = (i: number, X: number, Y: number, Z: number, o: number) => {
    const a = i * 4, qx = w[a], qy = w[a + 1], qz = w[a + 2], qw = w[a + 3], tx = 2 * (qy * Z - qz * Y), ty = 2 * (qz * X - qx * Z), tz = 2 * (qx * Y - qy * X), wx = p[i * 3] + X + qw * tx + qy * tz - qz * ty, wy = p[i * 3 + 1] + Y + qw * ty + qz * tx - qx * tz, wz = p[i * 3 + 2] + Z + qw * tz + qx * ty - qy * tx;
    P[o] = x + (wx * c + wz * s) * k; P[o + 1] = y + wy * k; P[o + 2] = (wx * s - wz * c) * side;
  };
  const G = C.gap * k, L = (ax: number, ay: number, bx: number, by: number, r0: number, r1: number, g0 = 0, g1 = g0) => ink.line(ax, ay, bx, by, r0 * k, r1 * k, g0, g1);
  // Where the loose head is, and the finger that is held before it.
  off(B.head, 0.02, 0.1 + C.up, 0, 9); const headX = P[9] + (look.head?.[0] ?? 0) * k, headY = P[10] + (look.head?.[1] ?? 0) * k;
  const tip = [0, 0, 0];
  const arm = (R: boolean) => {
    const u = R ? B.upperR : B.upperL, f = R ? B.foreR : B.foreL, h = R ? B.handR : B.handL, more = look.reach?.[R ? 0 : 1] ?? 0;
    let ex = H(f), ey = V(f), hx = H(h), hy = V(h);
    if (more) { const dx = hx - H(u), dy = hy - V(u), l = Math.hypot(dx, dy) || 1; ex += (dx / l) * more * 0.5; ey += (dy / l) * more * 0.5; hx += (dx / l) * more; hy += (dy / l) * more; }
    off(h, 0, -0.075, 0, 0); const px = P[0] - H(h) + hx, py = P[1] - V(h) + hy;
    ink.limb(); L(H(u), V(u), ex, ey, C.arm, C.arm * 0.95, 0, G); L(ex, ey, hx, hy, C.arm * 0.95, C.fore, G); L(hx, hy, px, py, C.fore, C.hand, G);
    if (look.finger === (R ? 1 : 2) && Math.hypot(px - headX, py - headY) < 0.42 * k) { tip[0] = px; tip[1] = py; tip[2] = 1; }
    else if (look.finger === (R ? 1 : 2)) { off(h, 0.0, -0.245, 0, 3); L(px, py, P[3] - H(h) + hx, P[4] - V(h) + hy, 0.028, 0.024, G * 0.8); }
    if (R && look.flower) { const q = look.flower, d = Math.cos(turn) * (look.bow ?? 0.12), fx = px + d * k, fy = py + (0.3 - Math.abs(d) * 0.4) * k * Math.min(1, q * 1.5), r = 0.055 * q * k; ink.limb(); L(px, py, fx, fy, 0.013, 0.013, G * 0.6); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.3; ink.dot(fx + Math.cos(a) * r, fy + Math.sin(a) * r, 0.036 * q * k, G * 0.6); } }
  };
  const leg = (R: boolean) => {
    const t = R ? B.thighR : B.thighL, n = R ? B.shinR : B.shinL, f = R ? B.footR : B.footL;
    off(f, -0.035, -0.022, 0, 0); off(f, 0.165, -0.03, 0, 3);
    ink.limb(); L(H(t), V(t), H(n), V(n), C.thigh, C.knee, 0, G); L(H(n), V(n), H(f), V(f), C.knee, C.ankle, G); L(P[0], P[1], P[3], P[4], C.foot, C.foot * 0.92, G);
  };
  const hx = H(B.hips), hy = V(B.hips), sx = (H(B.upperR) + H(B.upperL)) / 2, sy = (V(B.upperR) + V(B.upperL)) / 2;

  const front = (R: boolean) => { const i = R ? B.handR : B.handL, e = R ? B.foreR : B.foreL; return Math.max(near(i) - near(B.chest), 0.6 * (near(e) - near(B.chest))); }, R = front(true), Lf = front(false), farR = near(B.thighR) < near(B.thighL);
  if (!look.plain) { if (R <= 0) arm(true); if (Lf <= 0) arm(false); }
  leg(farR); leg(!farR);
  ink.trunk[0] = hx; ink.trunk[1] = hy; ink.trunk[2] = sx; ink.trunk[3] = sy;
  // Trunk: from the hips to between the shoulders, and across them for somebody who is seen from the front.
  ink.limb(); L(H(B.thighR), V(B.thighR) + 0.02 * k, H(B.thighL), V(B.thighL) + 0.02 * k, C.thigh, C.thigh);
  L(hx, hy + 0.03 * k, sx, sy - 0.045 * k, C.waist, C.chest);
  L(H(B.upperR), V(B.upperR) - 0.01 * k, H(B.upperL), V(B.upperL) - 0.01 * k, C.arm * 1.25, C.arm * 1.25);
  if (look.skirt) { const kx = (H(B.shinR) + H(B.shinL)) / 2, ky = (V(B.shinR) + V(B.shinL)) / 2, d = Math.max(0.2 * k, Math.abs(H(B.shinR) - H(B.shinL)) / 2 + 0.07 * k); for (const e of [-1, -0.4, 0.4, 1]) L(sx + (hx - sx) * 0.6 + e * 0.03 * k, hy + 0.2 * k, kx + e * d, ky + 0.02 * k, 0.08, 0.055); }
  if (look.plain) { arm(true); arm(false); ink.limb().dot(headX, headY, C.head * k, 0.03 * k); return ink; }
  if (R > 0 && R <= Lf) arm(true); if (Lf > 0) arm(false); if (R > 0 && R > Lf) arm(true);
  // The head never touches the rest: that is how one knows him. A hand in front of the face lies over it.
  const over = (i: number) => Math.hypot(H(i) - headX, V(i) - headY) < 0.26 * k;
  ink.limb().dot(headX, headY, C.head * k, 0.03 * k);
  if (R > 0 && over(B.handR)) arm(true); if (Lf > 0 && over(B.handL)) arm(false);
  if (tip[2]) { ink.limb(); L(tip[0] + (headX - tip[0]) * 0.2, tip[1] + 0.02 * k, headX, headY - 0.01 * k, 0.04, 0.034, 0, C.gap * k * 1.3); }
  return ink;
}

/** His arms: the elbows are held at a right angle and go farther than anybody's. `k` how much of that, `amp` how much farther, `bend` the elbows. Changes the solved places only. */
export function arms(b: Body, k: number, amp = 1.5, bend = 1.35) {
  if (k <= 0) return b;
  const p = b.p, w = b.w;
  for (const [u, f, h] of [[B.upperR, B.foreR, B.handR], [B.upperL, B.foreL, B.handL]]) {
    const ux = p[u * 3], uy = p[u * 3 + 1], ex = p[f * 3] - ux, ey = p[f * 3 + 1] - uy, wx = p[h * 3] - p[f * 3], wy = p[h * 3 + 1] - p[f * 3 + 1];
    const l0 = Math.hypot(ex, ey), l1 = Math.hypot(wx, wy), a = Math.atan2(ex, -ey), c = Math.atan2(wx, -wy), A = a + (a * amp - 0.12 - a) * k, D = c + (A + bend - c) * k;
    p[f * 3] = ux + Math.sin(A) * l0; p[f * 3 + 1] = uy - Math.cos(A) * l0;
    p[h * 3] = p[f * 3] + Math.sin(D) * l1; p[h * 3 + 1] = p[f * 3 + 1] - Math.cos(D) * l1;
    if (k > 0.5) { w[h * 4] = 0; w[h * 4 + 1] = 0; w[h * 4 + 2] = Math.sin(D / 2); w[h * 4 + 3] = Math.cos(D / 2); }
  }
  return b;
}

/** An A with a round head: legs, trunk, arms and head in the order of a `plain` figure, `k` metres to a metre. */
export function letterA(ink: Ink, k = 1, C = CUT) {
  const L = (ax: number, ay: number, bx: number, by: number, r0: number, r1: number, g = 0) => ink.line(ax * k, ay * k, bx * k, by * k, r0 * k, r1 * k, g, g);
  for (const e of [-1, 1]) { ink.limb(); L(0.05 * e, 1.42, 0.25 * e, 0.74, 0.085, 0.085); L(0.25 * e, 0.74, 0.44 * e, 0.1, 0.085, 0.08); L(0.44 * e, 0.06, 0.52 * e, 0.06, 0.058, 0.054); }
  ink.limb(); L(-0.04, 1.42, 0.04, 1.42, 0.09, 0.09); L(0, 1.4, 0, 1.44, 0.09, 0.09); L(-0.04, 1.44, 0.04, 1.44, 0.08, 0.08);
  for (const e of [1, -1]) { ink.limb(); L(0.27 * e, 0.62, 0.16 * e, 0.62, 0.066, 0.066); L(0.16 * e, 0.62, 0.05 * e, 0.62, 0.066, 0.066); L(0.05 * e, 0.62, 0, 0.62, 0.066, 0.066); }
  ink.limb().dot(0, 1.72 * k, C.head * k, 0.03 * k);
  return ink;
}
/** Somewhere between two pictures with the same strokes. */
export function between(a: Ink, b: Ink, k: number, out: Ink) {
  out.n = Math.min(a.n, b.n);
  for (let i = 0; i < out.n * 4; i++) { out.at[i] = a.at[i] + (b.at[i] - a.at[i]) * k; const r = a.r[i], q = b.r[i], s = i % 4 === 0 && r < 0 ? -1 : 1; out.r[i] = s * (Math.abs(r) + (Math.abs(q) - Math.abs(r)) * k); }
  return out;
}
