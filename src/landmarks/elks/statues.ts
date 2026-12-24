import type { Shape } from '../../world/build/shape';
import { face3, loft, mix, sheet, smooth, TAU, type Ring, type V3 } from '../halls/form';

const { sin, cos, abs, exp, PI, hypot, min, max, floor } = Math;
/** Frame for a figure: feet at (x, y, z), turned like the player's models (0 faces +x, positive turns towards +z), k times life size. */
class Block {
  constructor(readonly S: Shape, readonly x: number, readonly y: number, readonly z: number, readonly t: number, readonly k: number, readonly h: number, readonly m: number, /** Share of the full number of sides. */ readonly q = 1) {}
  private n = (n: number) => Math.max(5, Math.round(n * this.q));
  p = (q: number[]): V3 => { const c = cos(this.t), s = sin(this.t), k = this.k; return [this.x + (q[0] * c - q[2] * s) * k, this.y + q[1] * k, this.z + (q[0] * s + q[2] * c) * k]; };
  /** Direction only. */
  d = (q: number[]): V3 => { const c = cos(this.t), s = sin(this.t); return [q[0] * c - q[2] * s, q[1], q[0] * s + q[2] * c]; };
  tube(R: (Omit<Ring, 'p'> & { p: number[] })[], n: number, up: number[] = [0, 0, 1], h = this.h) {
    const N = this.n(n), { S } = this, v = S.v; loft(S, R.map((r) => ({ ...r, p: this.p(r.p), a: r.a * this.k, b: (r.b ?? r.a) * this.k })), N, h, this.m, { up: this.d(up), ends: false });
    // Ends are closed only where they are wide enough to be looked into.
    for (const i of [0, R.length - 1]) if (min(R[i].a, R[i].b ?? R[i].a) > 0.013) { const c = this.p(R[i].p), at = (j: number) => { const o = (v + i * (N + 1) + j) * 3; return [S.pos.a[o], S.pos.a[o + 1], S.pos.a[o + 2]]; }; for (let j = 0; j < N; j++) if (i) face3(S, c, at(j + 1), at(j), h, this.m); else face3(S, c, at(j), at(j + 1), h, this.m); }
    return this;
  }
  ball(q: number[], rx: number, ry: number, rz: number, n: number, h = this.h) { const c = this.p(q); this.S.at(c[0], c[1], c[2], -this.t); this.S.ball(0, 0, 0, rx * this.k, ry * this.k, rz * this.k, this.n(n), h, this.m); this.S.at(0, 0, 0); return this; }
  beam(a: number[], b: number[], w: number, h = this.h) { this.S.beam(this.p(a), this.p(b), w * this.k, h, this.m); return this; }
  box(q: number[], sx: number, sy: number, sz: number, turn = 0, h = this.h) { const c = this.p(q); this.S.at(c[0], c[1], c[2], -this.t - turn); this.S.box(0, 0, 0, sx * this.k, sy * this.k, sz * this.k, h, this.m); this.S.at(0, 0, 0); return this; }
  part(q: number[], turn: number, k: number, y = 0) { const c = this.p(q); return new Block(this.S, c[0], c[1] + y, c[2], this.t + turn, this.k * k, this.h, this.m, this.q); }
  /** Cloth: `f` gives a point for an angle (0 in front, growing to the figure's right) and a share of the height from hem to top. */
  cloth(n: number, rows: number, f: (e: number, v: number) => number[], o: { e0?: number; e1?: number } = {}) {
    const N = this.n(n), R = this.n(rows), whole = o.e0 === undefined, a = o.e0 ?? 0, b = o.e1 ?? TAU, G = Array.from({ length: R + 1 }, (_, i) => Array.from({ length: whole ? N : N + 1 }, (_, j) => this.p(f(a + ((b - a) * j) / N, i / R))));
    sheet(this.S, G, this.h, this.m, { loop: whole }); if (!whole) sheet(this.S, G, this.h, this.m, { flip: true }); return this;
  }
}

/** Broad rounded folds with sharp valleys between them, -1 to 1. */
const pleat = (x: number) => 2 * abs(sin(x)) ** 0.75 - 1;
/** Angle brought to -PI..PI. */
const near = (e: number) => ((e + PI * 5) % TAU) - PI;
/** A standing body by height: how far its middle lies to the front and to the side, half its depth and half its width. */
const BODY: Record<'gown' | 'torso', number[][]> = {
  gown: [[0, 0.02, 0, 0.205, 0.235], [0.12, 0.02, 0, 0.19, 0.22], [0.45, 0.03, 0.005, 0.165, 0.2], [0.74, 0.015, 0.02, 0.155, 0.2], [0.95, 0, 0.03, 0.142, 0.192], [1.1, 0, 0.018, 0.11, 0.142], [1.24, 0.005, 0.005, 0.122, 0.162], [1.36, 0.012, 0, 0.128, 0.178], [1.45, 0, 0, 0.098, 0.178], [1.5, -0.008, 0, 0.07, 0.115], [1.545, 0, 0, 0.055, 0.058]],
  torso: [[0.84, 0, 0.03, 0.115, 0.165], [0.95, 0, 0.03, 0.122, 0.172], [1.08, 0, 0.018, 0.105, 0.15], [1.22, 0.005, 0.004, 0.12, 0.172], [1.34, 0.012, 0, 0.13, 0.198], [1.43, 0.002, 0, 0.108, 0.198], [1.49, -0.008, 0, 0.078, 0.13], [1.545, 0, 0, 0.06, 0.062]],
};
function at(B: number[][], y: number) {
  let i = 0; while (i < B.length - 2 && B[i + 1][0] < y) i++;
  const k = smooth(B[i][0], B[i + 1][0], y), a = B[i], b = B[i + 1]; return [1, 2, 3, 4].map((j) => mix(a[j], b[j], k));
}
/** Point on the body at an angle and a height, `out` metres off it. */
const skin = (B: number[][], e: number, y: number, out = 0) => { const [x, z, d, w] = at(B, y); return [x + cos(e) * (d + out), y, z + sin(e) * (w + out)]; };
const bump = (e: number, y: number, e0: number, y0: number, we: number, wy: number) => exp(-((near(e - e0) / we) ** 2 + ((y - y0) / wy) ** 2));

/** Open hand with fingers. `to` is where they point, `side` runs from the little finger to the thumb. */
function hand(b: Block, q: number[], to: number[], side: number[], curl = 0.25) {
  const l = hypot(to[0], to[1], to[2]), u = to.map((v) => v / l), s0 = side.map((v, i) => v - u[i] * (side[0] * u[0] + side[1] * u[1] + side[2] * u[2])), sl = hypot(s0[0], s0[1], s0[2]) || 1, s = s0.map((v) => v / sl), n = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]], g = (a: number, c: number, d: number) => [0, 1, 2].map((i) => q[i] + u[i] * a + s[i] * c + n[i] * d);
  b.tube([{ p: g(-0.01, 0, 0), a: 0.028, b: 0.024 }, { p: g(0.035, 0, 0), a: 0.043, b: 0.02 }, { p: g(0.085, 0, 0), a: 0.041, b: 0.016 }], 8, b.d(s) as number[]);
  for (let i = 0; i < 4; i++) { const c = (i - 1.5) * 0.02, f = [0.068, 0.08, 0.076, 0.06][3 - i]; b.tube([{ p: g(0.08, c, 0), a: 0.0115 }, { p: g(0.08 + f * 0.55, c * 1.1, -curl * 0.02), a: 0.0105 }, { p: g(0.08 + f, c * 1.15, -curl * 0.07), a: 0.007 }], 5); }
  b.tube([{ p: g(0.015, 0.035, 0), a: 0.015 }, { p: g(0.05, 0.062, -0.01), a: 0.013 }, { p: g(0.085, 0.07, -0.02), a: 0.009 }], 5);
}
/** Arm from the shoulder over the elbow to the wrist, thick or slender. */
function arm(b: Block, sh: number[], el: number[], wr: number[], k = 1) {
  const m = (p: number[], q: number[], t: number) => p.map((v, i) => mix(v, q[i], t));
  b.tube([{ p: m(sh, el, -0.08), a: 0.05 * k }, { p: m(sh, el, 0.1), a: 0.064 * k }, { p: m(sh, el, 0.42), a: 0.056 * k }, { p: m(sh, el, 0.8), a: 0.044 * k }, { p: el, a: 0.042 * k }, { p: m(el, wr, 0.25), a: 0.045 * k }, { p: m(el, wr, 0.65), a: 0.035 * k }, { p: wr, a: 0.026 * k }], 10);
}
/** Leg from the hip over the knee to the ankle, and a foot pointing `to` (radians to the right). */
function leg(b: Block, hp: number[], kn: number[], an: number[], to: number, k = 1) {
  const m = (p: number[], q: number[], t: number) => p.map((v, i) => mix(v, q[i], t)), c = cos(to), s = sin(to);
  b.tube([{ p: hp, a: 0.092 * k, b: 0.095 * k }, { p: m(hp, kn, 0.35), a: 0.088 * k, b: 0.09 * k }, { p: m(hp, kn, 0.8), a: 0.062 * k }, { p: kn, a: 0.056 * k, b: 0.06 * k }, { p: m(kn, an, 0.12), a: 0.05 * k }, { p: m(kn, an, 0.32).map((v, i) => v - (i ? 0 : 0.012)), a: 0.056 * k, b: 0.06 * k }, { p: m(kn, an, 0.7), a: 0.038 * k }, { p: an, a: 0.032 * k }], 11);
  b.tube([{ p: [an[0] - 0.045 * c, an[1] - 0.03, an[2] - 0.045 * s], a: 0.036, b: 0.034 }, { p: [an[0] + 0.03 * c, an[1] - 0.015, an[2] + 0.03 * s], a: 0.038, b: 0.045 }, { p: [an[0] + 0.12 * c, an[1] - 0.05, an[2] + 0.12 * s], a: 0.044, b: 0.026 }, { p: [an[0] + 0.19 * c, an[1] - 0.062, an[2] + 0.19 * s], a: 0.034, b: 0.014 }], 9, [-s, 0, c]);
}
/** Head with brow, nose, mouth and hair. `yaw` turns it to the right, `nod` tips it down. */
function head(b: Block, q: number[], yaw: number, nod: number, hair: 'short' | 'bun' | 'none' = 'short', leaves = false) {
  const c = cos(yaw), s = sin(yaw), cn = cos(nod), sn = sin(nod), g = (x: number, y: number, z: number) => { const X = x * cn + y * sn, Y = y * cn - x * sn; return [q[0] + X * c - z * s, q[1] + Y, q[2] + X * s + z * c]; };
  const e = (x: number, y: number, z: number, a: number, h: number, w: number, n: number) => { const p = b.part(g(x, y, z), yaw, 1); p.ball([0, 0, 0], a, h, w, n); };
  e(-0.005, 0.022, 0, 0.096, 0.108, 0.08, 14); e(0.022, -0.05, 0, 0.068, 0.072, 0.06, 11); e(0.066, -0.096, 0, 0.026, 0.022, 0.026, 7);
  b.tube([{ p: g(0.088, 0.03, 0), a: 0.011, b: 0.01 }, { p: g(0.103, -0.012, 0), a: 0.013, b: 0.013 }, { p: g(0.108, -0.026, 0), a: 0.017, b: 0.012 }, { p: g(0.092, -0.036, 0), a: 0.012, b: 0.006 }], 6);
  for (const d of [-1, 1]) { b.tube([{ p: g(0.082, 0.034, d * 0.006), a: 0.012 }, { p: g(0.084, 0.04, d * 0.034), a: 0.0125 }, { p: g(0.058, 0.032, d * 0.064), a: 0.01 }], 5); e(0.078, 0.012, d * 0.032, 0.012, 0.009, 0.016, 6); e(0.054, -0.024, d * 0.04, 0.03, 0.028, 0.022, 6); }
  b.tube([{ p: g(0.078, -0.06, -0.024), a: 0.005 }, { p: g(0.088, -0.057, 0), a: 0.0095 }, { p: g(0.078, -0.06, 0.024), a: 0.005 }], 5); b.tube([{ p: g(0.076, -0.071, -0.02), a: 0.004 }, { p: g(0.085, -0.071, 0), a: 0.0095 }, { p: g(0.076, -0.071, 0.02), a: 0.004 }], 5);
  if (hair === 'none') return;
  // Hair as a lumpy cap, higher in front, down to the nape behind.
  b.cloth(26, 7, (a, v) => { const f = 0.5 + 0.5 * cos(a), y = mix(mix(-0.085, 0.062, smooth(0.32, 0.8, f)), 0.137, sin(v * PI / 2)), r = (v > 0.99 ? 0.001 : Math.sqrt(max(0, 1 - ((y - 0.022) / 0.118) ** 2))) * (1.1 + 0.055 * pleat(a * 7 + v * 5) * (1 - v)); return g(-0.012 + cos(a) * 0.1 * r, y, sin(a) * 0.09 * r); });
  if (hair === 'bun') { e(-0.125, -0.012, 0, 0.05, 0.045, 0.048, 9); }
  if (leaves) for (let i = 0; i < 10; i++) for (const d of [-1, 1]) for (const k of [0, 1]) { // laurel: small pointed leaves in two rows, lying against the hair and pointing up to the brow
    const a0 = d * (0.10 + i * 0.29 + k * 0.14), y0 = 0.052 + k * 0.012 - i * 0.004, at = (t: number, y: number, r: number) => b.p(g(cos(a0 - d * t) * r - 0.01, y0 + y, sin(a0 - d * t) * r * 0.92)); b.S.quad(at(0, 0, 0.106), at(0.07, 0.034, 0.121), at(0.24, 0.046, 0.112), at(0.17, 0.008, 0.119), b.h, b.m, true); }
}
/** Bare chest and belly. */
function chest(b: Block) { b.cloth(26, 13, (e, v) => { const y = mix(0.84, 1.545, v), m = 0.016 * (bump(e, y, 0.5, 1.345, 0.42, 0.06) + bump(e, y, -0.5, 1.345, 0.42, 0.06)) - 0.012 * bump(e, y, 0, 1.2, 0.14, 0.2) + 0.007 * (bump(e, y, 0.22, 1.13, 0.2, 0.035) + bump(e, y, -0.22, 1.13, 0.2, 0.035) + bump(e, y, 0.22, 1.21, 0.2, 0.03) + bump(e, y, -0.22, 1.21, 0.2, 0.03)) - 0.014 * bump(e, y, PI, 1.25, 0.2, 0.25); return skin(BODY.torso, e, y, m); }); b.tube([{ p: [0, 1.5, 0], a: 0.056 }, { p: [0.012, 1.63, 0], a: 0.05 }], 11); }
/** Kilt to the knees in upright folds. */
const kilt = (b: Block, hem = 0.55) => b.cloth(38, 9, (e, v) => { const y = mix(hem + 0.03 * cos(e * 3), 1.0, v), f = 1 - v; return skin(BODY.torso, e, max(0.86, y), 0.010 + 0.022 * f + (0.006 + 0.018 * f) * pleat(e * 5.5 + 0.5 * sin(v * 3)) + 0.034 * f * (bump(e, y, 0.5, 0.6, 0.4, 0.3) + bump(e, y, -0.6, 0.6, 0.4, 0.3))).map((q, i) => (i === 1 ? y : q)); });
/** Cloak from the shoulders to near the ground, open in front. `e0` is where its edge begins, counted from the front. */
const cloak = (b: Block, e0 = 1.15, hem = 0.1, wide = 0.12) => b.cloth(30, 14, (e, v) => { const y = mix(hem + 0.03 * sin(e * 2), 1.47, v), f = 1 - v; return skin(BODY.gown, e, y, 0.022 + wide * f + (0.004 + 0.034 * f) * pleat(e * 4.6 + 0.7 * sin(v * 2.4))); }, { e0, e1: TAU - e0 });
/** Long gown with the left knee pushing forward. */
const gown = (b: Block, o: { bust?: boolean; hem?: number; n?: number } = {}) => b.cloth(o.n ?? 40, 24, (e, v) => {
  // The neckline hangs in a curve, deep in front, higher on the shoulders.
  const top = 1.505 - 0.115 * exp(-((near(e) / 0.62) ** 2)) - 0.05 * exp(-((near(e - PI) / 0.7) ** 2)), y = mix(o.hem ?? 0.02, top, v), low = smooth(0.95, 0.1, y), up = y > 1.0 ? 1 : 0;
  let r = (0.005 + 0.030 * low) * pleat(e * 5 + 0.8 * sin(y * 3.2) + 0.3) * (1 - 0.75 * bump(e, y, -0.42, 0.6, 0.42, 0.3)) + 0.045 * bump(e, y, -0.42, 0.56, 0.4, 0.24);
  if (o.bust !== false && up) r += 0.036 * (bump(e, y, 0.62, 1.325, 0.36, 0.062) + bump(e, y, -0.62, 1.325, 0.36, 0.062)) + 0.012 * pleat(e * 6 + (y - 1.1) * 14) * smooth(1.05, 1.15, y);
  return skin(BODY.gown, e, y, r + 0.012 * smooth(0.93, 1, v));
}).cloth(18, 5, (e, v) => skin(BODY.gown, e, mix(1.34, 1.545, v)));
/** Mantle wound round the hips, hanging in curved folds from one side to the other. */
const mantle = (b: Block, side = 1, lo = 0.36) => b.cloth(38, 13, (e, v) => { const s = sin(e) * side, y0 = lo + 0.17 * s + 0.03 * sin(e * 4), y1 = 0.99 + 0.10 * s, y = mix(y0, y1, v); return skin(BODY.gown, e, y, 0.014 + 0.018 * (1 - v) + 0.013 * pleat(y * 15 + 3.0 * cos(e - 0.9 * side) + 0.6 * sin(e * 3)) + 0.018 * bump(e, y, -0.42, 0.58, 0.5, 0.3)); });
/** Square plinth in two steps. */
const foot = (b: Block) => { b.box([0, -0.068, 0], 0.5, 0.045, 0.56); b.box([0, -0.022, 0], 0.43, 0.045, 0.48); };

export type Virtue = 'charity' | 'justice' | 'brothers' | 'fidelity';
/** Gilded figure for a niche inside, about 2 m tall, facing the middle. */
export function virtue(S: Shape, kind: Virtue, x: number, y: number, z: number, t: number, h: number, m: number) {
  const b = new Block(S, x, y + 0.1, z, t, 1.12, h, m, 0.66);
  foot(b);
  if (kind === 'charity') {
    // A bowl of fruit on one arm, the other hand open.
    gown(b); mantle(b); b.tube([{ p: [0, 1.5, 0], a: 0.05 }, { p: [0.012, 1.63, 0], a: 0.046 }], 10); head(b, [0.02, 1.70, 0], 0.32, 0.04, 'bun', true);
    arm(b, [0, 1.42, 0.17], [0.03, 1.14, 0.275], [0.23, 1.06, 0.275], 0.86); hand(b, [0.25, 1.06, 0.272], [0.85, 0.12, 0.3], [-0.2, 0.7, -0.6], 0.4); arm(b, [0, 1.42, -0.17], [-0.01, 1.14, -0.285], [0.2, 1.07, -0.2], 0.86); hand(b, [0.21, 1.07, -0.19], [0.5, 0.05, 0.8], [0.6, 0.5, -0.4], 1);
    b.tube([{ p: [0.2, 1.06, -0.15], a: 0.05 }, { p: [0.2, 1.1, -0.15], a: 0.12, b: 0.10 }, { p: [0.2, 1.135, -0.15], a: 0.15, b: 0.12 }], 14); for (let i = 0; i < 9; i++) { const a = i * 0.785, r = i < 8 ? 0.082 : 0; b.ball([0.2 + cos(a) * r * 0.8, 1.165 + (i < 8 ? (i % 2) * 0.02 : 0.04), -0.15 + sin(a) * r], 0.042, 0.04, 0.042, 7); }
    for (const [d, o] of [[0.07, 0.13], [-0.09, 0.2]]) b.tube([{ p: [o - 0.1, 0.03, d], a: 0.03, b: 0.03 }, { p: [o + 0.02, 0.028, d], a: 0.042, b: 0.026 }, { p: [o + 0.08, 0.016, d], a: 0.036, b: 0.014 }], 8);
  } else if (kind === 'justice') {
    // Hooded, one hand raised for quiet, a tablet in the other.
    gown(b, { bust: false }); head(b, [0.02, 1.69, 0], 0, 0.06, 'none');
    b.cloth(30, 9, (e, v) => { const y = mix(1.36, 1.86, v), f = max(0, sin(PI * min(1, (y - 1.5) / 0.36 * 0.5 + 0.5))), r = v > 0.98 ? 0.001 : v > 0.35 ? mix(0.112, 0.128, f) * Math.sqrt(max(0.001, 1 - max(0, (y - 1.7) / 0.165) ** 2)) : mix(0.2, 0.12, v / 0.35); return [-0.03 + cos(e) * r * (1.05 + (v > 0.4 ? 0.1 : 0)), y, sin(e) * r * 1.02 + 0]; }, { e0: 0.72, e1: TAU - 0.72 });
    b.cloth(34, 15, (e, v) => { const y = mix(0.2 + 0.10 * cos(e), 1.44, v), f = 1 - v; return skin(BODY.gown, e, y, 0.03 + 0.07 * f + (0.008 + 0.028 * f) * pleat(e * 3.6 + 1.2 * sin(v * 2.5))); }, { e0: 0.42, e1: TAU - 0.42 });
    arm(b, [0, 1.42, 0.17], [0.09, 1.2, 0.29], [0.2, 1.42, 0.28], 0.84); hand(b, [0.205, 1.44, 0.28], [0.1, 1, 0], [0, 0, -1], 0.5); b.tube([{ p: [0, 1.4, 0.17], a: 0.09 }, { p: [0.06, 1.22, 0.27], a: 0.1, b: 0.08, fold: 0.1, k: 5 }, { p: [0.11, 1.14, 0.3], a: 0.075, b: 0.11, fold: 0.12, k: 5 }], 14);
    arm(b, [0, 1.42, -0.17], [0.03, 1.13, -0.25], [0.2, 1.1, -0.07], 0.84); hand(b, [0.21, 1.1, -0.055], [0.1, 0.3, 0.9], [0.1, 1, -0.2], 1); b.box([0.225, 1.17, -0.03], 0.035, 0.24, 0.17, 0.12); b.tube([{ p: [0, 1.4, -0.17], a: 0.085 }, { p: [0.05, 1.18, -0.24], a: 0.09, fold: 0.1, k: 5 }, { p: [0.14, 1.09, -0.15], a: 0.07, b: 0.1, fold: 0.1, k: 5 }], 14);
  } else if (kind === 'brothers') {
    // Arms wide open; a mantle over one shoulder.
    chest(b); kilt(b, 0.64); head(b, [0.02, 1.69, 0], 0.12, 0, 'short');
    leg(b, [0, 0.9, 0.095], [0.03, 0.48, 0.1], [-0.02, 0.08, 0.1], 0.2); leg(b, [0, 0.9, -0.085], [0.09, 0.48, -0.1], [0.07, 0.08, -0.13], -0.25);
    arm(b, [0, 1.42, 0.19], [0.08, 1.28, 0.42], [0.24, 1.36, 0.53], 1.02); hand(b, [0.255, 1.37, 0.54], [0.45, 0.6, 0.45], [-0.3, 0.5, -0.5], 0.2); arm(b, [0, 1.42, -0.19], [0.08, 1.32, -0.43], [0.23, 1.44, -0.54], 1.02); hand(b, [0.245, 1.455, -0.55], [0.4, 0.75, -0.35], [-0.3, 0.4, 0.6], 0.2);
    b.cloth(20, 16, (e, v) => { const y = mix(0.66, 1.5, v), f = 1 - v; return skin(BODY.torso, e, max(0.86, y), 0.018 + 0.022 * f + (0.008 + 0.012 * f) * pleat(e * 6 + y * 5)).map((q, i) => (i === 1 ? y : q)); }, { e0: 0.05 + PI * 0.06, e1: PI * 0.62 }); b.cloth(26, 14, (e, v) => { const y = mix(0.36, 1.48, v), f = 1 - v; return skin(BODY.gown, e, y, 0.02 + 0.05 * f + (0.005 + 0.026 * f) * pleat(e * 4.6 + v * 2)); }, { e0: PI * 0.62, e1: PI * 1.38 }); b.ball([0, 1.46, 0.13], 0.1, 0.05, 0.1, 9);
  } else {
    // Both hands on the pommel of a sword that stays where it is, the shield at rest beside it.
    chest(b); kilt(b, 0.58); cloak(b, 1.25, 0.08, 0.14); head(b, [0.02, 1.69, 0], -0.32, 0, 'short'); b.tube([{ p: [0.02, 1.45, -0.18], a: 0.05 }, { p: [0.12, 1.45, 0], a: 0.03 }, { p: [0.02, 1.45, 0.18], a: 0.05 }], 8);
    leg(b, [0, 0.9, 0.095], [0.05, 0.48, 0.12], [0.0, 0.08, 0.14], 0.35); leg(b, [0, 0.9, -0.085], [0.08, 0.48, -0.09], [0.05, 0.08, -0.12], -0.3);
    b.beam([0.3, 0.02, 0.015], [0.3, 1.0, 0.015], 0.042).beam([0.3, 0.98, -0.11], [0.3, 0.98, 0.14], 0.032); b.tube([{ p: [0.3, 0.98, 0.015], a: 0.018 }, { p: [0.3, 1.1, 0.015], a: 0.02 }, { p: [0.3, 1.125, 0.015], a: 0.034 }, { p: [0.3, 1.15, 0.015], a: 0.02 }], 8);
    arm(b, [0, 1.42, 0.19], [0.05, 1.15, 0.29], [0.24, 1.14, 0.09], 1.04); hand(b, [0.25, 1.15, 0.08], [0.45, 0.05, -0.9], [0.9, 0.3, 0.4], 1.4); arm(b, [0, 1.42, -0.19], [0.05, 1.17, -0.29], [0.25, 1.19, -0.06], 1.04); hand(b, [0.26, 1.195, -0.05], [0.4, 0.02, 0.9], [0.9, 0.3, -0.4], 1.4);
    b.cloth(14, 12, (e, v) => { const y = mix(0.0, 1.08, v), w = 0.17 * (v < 0.45 ? (v / 0.45) ** 0.6 : 1 - 0.35 * ((v - 0.45) / 0.55) ** 2), u = near(e) / 1.2; return [0.10 + 0.05 * (1 - u * u) * (0.4 + v), y, -0.32 + u * w]; }, { e0: TAU - 1.2, e1: TAU + 1.2 });
  }
}

/** Bronze group in the front niche of a wing, 4 m high: friends under one tree to the south, home and country to the north. */
export function group(S: Shape, x: number, y: number, z: number, s: number, h: number, m: number) {
  const b = new Block(S, x, y, z, 0, 2.12, h, m, 0.62);
  /** Carved backdrop behind the figures: a lumpy mass of leaves with a ragged top, `top` high at each place across (-1 to 1), curling forward by `lean` at the edge. */
  const wood = (top: (u: number) => number, lean: number) => {
    const n = 22, rows = Array.from({ length: 19 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => {
      const u = (i / n) * 2 - 1, v = j / 18, e = smooth(0.55, 1, v), leaf = 0.5 + 0.5 * sin(u * 13 + v * 9 + sin(v * 21 + u * 3)) * sin(v * 26 - u * 7 + sin(u * 17)), y = v * (top(u) + 0.05 * sin(u * 8 + 1) + 0.025 * sin(u * 15 + 2));
      return b.p([-0.30 + 0.12 * leaf * smooth(0.1, 0.4, v) + lean * e * e * (1 - u * u * 0.4), y, u * 0.62 * (1 + 0.05 * sin(v * 17 + u * 2)) * (1 - 0.10 * e * u * u)]);
    }));
    sheet(b.S, rows, b.h, b.m); sheet(b.S, rows, b.h, b.m, { flip: true });
  };
  if (s > 0) {
    // A tall hooded friend with an arm round each of two others, in front of a trunk whose crown shelters them.
    wood((u) => 1.98 - 0.22 * u * u, 0.30);
    chest(b); gown(b, { n: 30, bust: false }); cloak(b, 0.75, 0.05, 0.1); head(b, [0.02, 1.68, 0], 0, 0.18, 'none'); b.cloth(20, 6, (e, v) => { const y = mix(1.5, 1.86, v), q = v > 0.98 ? 0.001 : mix(0.15, 0.125, v) * Math.sqrt(max(0.001, 1 - max(0, (y - 1.66) / 0.2) ** 2)); return [-0.02 + cos(e) * q * 1.15, y, sin(e) * q]; }, { e0: 0.8, e1: TAU - 0.8 });
    for (const d of [-1, 1]) { arm(b, [0, 1.42, d * 0.18], [0.1, 1.26, d * 0.34], [0.24, 1.2, d * 0.42], 1); hand(b, [0.25, 1.2, d * 0.43], [0.7, -0.4, d * 0.5], [0, 0.6, -d], 0.8); const c = b.part([0.22, 0.0, d * 0.36], -d * 0.5, 0.82); if (d > 0) { chest(c); kilt(c, 0.5); leg(c, [0, 0.9, 0.09], [0.04, 0.48, 0.1], [0, 0.08, 0.1], 0.2); leg(c, [0, 0.9, -0.09], [0.1, 0.48, -0.1], [0.06, 0.08, -0.1], -0.2); } else gown(c, { n: 28 }); head(c, [0.02, 1.69, 0], d * 0.5, 0.12, d > 0 ? 'short' : 'bun'); arm(c, [0, 1.42, 0.18], [0.12, 1.15, 0.24], [0.26, 1.2, 0.06]); hand(c, [0.27, 1.2, 0.05], [0.3, 0.3, -0.9], [0.5, 0.6, 0.2], 1); arm(c, [0, 1.42, -0.18], [0.1, 1.15, -0.26], [0.2, 0.96, -0.2]); hand(c, [0.2, 0.95, -0.2], [0.4, -0.8, 0.1], [0.3, 0, -0.8], 0.7); }
  } else {
    // A crowned figure with a torch; one stands guard, one kneels.
    wood((u) => 1.62 + 0.24 * abs(u + 0.15), 0.08);
    gown(b, { n: 30 }); mantle(b, -1); cloak(b, 1.1, 0.05, 0.13); head(b, [0.02, 1.69, 0], 0.1, 0, 'bun', true); arm(b, [0, 1.42, 0.18], [0.14, 1.32, 0.28], [0.18, 1.58, 0.28]); hand(b, [0.18, 1.6, 0.28], [0, 1, 0], [0.6, 0, -0.6], 1.5); b.tube([{ p: [0.2, 1.35, 0.28], a: 0.022 }, { p: [0.2, 1.72, 0.28], a: 0.03 }, { p: [0.2, 1.78, 0.28], a: 0.055 }, { p: [0.19, 1.86, 0.28], a: 0.05 }, { p: [0.21, 1.95, 0.27], a: 0.012 }], 8);
    arm(b, [0, 1.42, -0.18], [0.1, 1.22, -0.34], [0.26, 1.28, -0.38]); hand(b, [0.27, 1.28, -0.38], [0.9, 0.1, -0.2], [0, 0.3, 0.9], 0.6);
    { const c = b.part([0.22, 0, -0.40], 0.35, 0.86); chest(c); kilt(c, 0.66); head(c, [0.02, 1.69, 0], -0.5, -0.12, 'short'); leg(c, [0, 0.9, 0.09], [0.04, 0.48, 0.1], [0, 0.08, 0.1], 0.2); leg(c, [0, 0.9, -0.09], [0.1, 0.48, -0.12], [0.05, 0.08, -0.13], -0.3); arm(c, [0, 1.42, 0.19], [0.03, 1.13, 0.27], [0.1, 0.87, 0.28], 1.05); hand(c, [0.1, 0.86, 0.28], [0.2, -1, 0], [0.7, 0, -0.5], 1); arm(c, [0, 1.42, -0.19], [0.0, 1.15, -0.32], [0.2, 1.22, -0.24], 1.05); hand(c, [0.21, 1.23, -0.23], [0.3, 0.6, 0.5], [0, 0.4, 0.7], 1); c.cloth(16, 10, (e, v) => { const q = mix(0.25, 1.46, v), f = 1 - v; return skin(BODY.gown, e, q, 0.03 + 0.08 * f + 0.02 * pleat(e * 5 + v)); }, { e0: PI * 1.05, e1: PI * 1.6 }); }
    { const c = b.part([0.30, -0.34, 0.33], -0.5, 0.84); c.cloth(28, 12, (e, v) => { const q = mix(0.44, 1.1, v), f = 1 - v; const o = skin(BODY.gown, e, max(0.96, q), 0.02 + 0.17 * f + 0.03 * f * pleat(e * 5)); return [o[0] + 0.10 * f * cos(e) + 0.05 * f, q, o[2]]; }); b.q; c.cloth(26, 9, (e, v) => skin(BODY.gown, e, mix(1.0, 1.54, v), 0.006 * pleat(e * 7 + v * 6) + 0.034 * (bump(e, mix(1, 1.54, v), 0.62, 1.325, 0.36, 0.062) + bump(e, mix(1, 1.54, v), -0.62, 1.325, 0.36, 0.062)))); c.tube([{ p: [0, 1.5, 0], a: 0.05 }, { p: [0.012, 1.63, 0], a: 0.046 }], 9); head(c, [0.02, 1.69, 0], -0.3, -0.35, 'bun'); arm(c, [0, 1.42, 0.17], [0.16, 1.2, 0.2], [0.27, 1.38, 0.05], 0.9); hand(c, [0.28, 1.4, 0.04], [0.2, 0.9, -0.2], [0.4, 0, -0.8], 0.8); arm(c, [0, 1.42, -0.17], [0.14, 1.18, -0.24], [0.28, 1.3, -0.08], 0.9); hand(c, [0.29, 1.32, -0.07], [0.2, 0.9, 0.2], [0.4, 0, 0.8], 0.8); }
  }
}

/** Bull elk lying down, head high, in dark bronze on a slab of its own. Its nose points along +z when s is 1, along -z when s is -1, and it looks out over its shoulder to +x. */
export function elk(S: Shape, x: number, top: number, z: number, s: number, h: number, m: number, nose = 0x8a6a3a) {
  S.box(x, top + 0.035, z, 1.32, 0.07, 2.3, h, m, 'b'); S.box(x, top + 0.1, z, 1.2, 0.06, 2.16, h, m, 'b');
  const b = new Block(S, x - 0.02, top + 0.13, z - s * 0.1, s > 0 ? PI / 2 : -PI / 2, 1, h, m, 0.84), T = -s * 0.42;
  /** Neck and head turn towards the street from the shoulder on. */
  const f = (q: number[], k = 1): number[] => { const t = T * k, X = q[0] - 0.5; return [0.5 + X * cos(t) - q[2] * sin(t), q[1], X * sin(t) + q[2] * cos(t)]; };
  // Body: rump, belly, ribs, chest. Shaggy along the back and the flanks.
  const R = [[-1.0, 0.32, 0.05, 0.05], [-0.95, 0.36, 0.2, 0.22], [-0.78, 0.42, 0.3, 0.34], [-0.5, 0.43, 0.34, 0.38], [-0.15, 0.41, 0.33, 0.36], [0.2, 0.43, 0.31, 0.37], [0.45, 0.47, 0.27, 0.36], [0.62, 0.5, 0.2, 0.3], [0.74, 0.5, 0.05, 0.08]];
  b.cloth(30, 26, (e, v) => { const q = v * (R.length - 1), i = min(R.length - 2, floor(q)), k = smooth(0, 1, q - i), c = [0, 1, 2, 3].map((j) => mix(R[i][j], R[i + 1][j], k)), u = cos(e), w = sin(e), y = c[1] + u * c[3]; return [c[0], max(0.0, y), -w * c[2] * (1 + (y < 0.12 ? 0.06 : 0) + 0.035 * pleat(e * 5 + c[0] * 9) * smooth(-0.2, 0.3, abs(c[0] + 0.1)) * 0.6)]; });
  // Neck, carried high: short fur in fine ridges, a shaggy ruff down its front from the throat to the chest.
  b.tube([{ p: f([0.40, 0.56, 0], 0.2), a: 0.23, b: 0.30, fold: 0.03, k: 9 }, { p: f([0.52, 0.70, 0], 0.35), a: 0.205, b: 0.27, fold: 0.05, k: 9, ph: 0.6 }, { p: f([0.64, 0.86, 0], 0.55), a: 0.175, b: 0.225, fold: 0.06, k: 9, ph: 1.0 }, { p: f([0.74, 1.04, 0], 0.75), a: 0.148, b: 0.188, fold: 0.06, k: 9, ph: 1.6 }, { p: f([0.83, 1.23, 0], 0.95), a: 0.122, b: 0.152, fold: 0.05, k: 9, ph: 2.1 }, { p: f([0.9, 1.42, 0]), a: 0.1, b: 0.115 }], 30);
  for (let i = 0; i < 30; i++) {
    const r = (n: number) => (((i * 7919 + n * 104729) % 997) / 997), k = ((i * 11) % 30) / 29, a = (r(1) * 2 - 1) * 1.15, w = mix(0.235, 0.125, k), t = T * mix(0.25, 1, k), c = f([mix(0.47, 0.9, k), mix(0.62, 1.3, k), 0], mix(0.25, 1, k)), l = 0.15 + 0.13 * r(2), y = -0.03 * r(3);
    const g = (d: number, h: number, e = 0) => { const X = cos(a + e) * d * 1.12 + 0.02, Z = sin(a + e) * d; return [c[0] + X * cos(t) - Z * sin(t), c[1] + h, c[2] + X * sin(t) + Z * cos(t)]; };
    b.tube([{ p: g(w * 0.86, y + 0.06), a: 0.012 }, { p: g(w * 1.06, y - l * 0.2, 0.06), a: 0.034, b: 0.024 }, { p: g(w * 1.14, y - l * 0.62, -0.05), a: 0.026, b: 0.020 }, { p: g(w * 1.10, y - l, 0.10 * (r(4) - 0.5)), a: 0.004 }], 6);
  }
  // Head.
  b.tube([{ p: f([0.8, 1.44, 0]), a: 0.075, b: 0.085 }, { p: f([0.92, 1.47, 0]), a: 0.105, b: 0.115 }, { p: f([1.05, 1.44, 0]), a: 0.092, b: 0.108 }, { p: f([1.2, 1.38, 0]), a: 0.064, b: 0.08 }, { p: f([1.33, 1.32, 0]), a: 0.054, b: 0.062 }, { p: f([1.41, 1.285, 0]), a: 0.056, b: 0.056 }, { p: f([1.445, 1.27, 0]), a: 0.03, b: 0.034 }], 14);
  b.tube([{ p: f([1.02, 1.34, 0]), a: 0.05, b: 0.05 }, { p: f([1.2, 1.29, 0]), a: 0.038, b: 0.03 }, { p: f([1.36, 1.25, 0]), a: 0.034, b: 0.024 }], 9);
  { const q = b.p(f([1.42, 1.305, 0])); S.ball(q[0], q[1], q[2], 0.05, 0.036, 0.05, 9, nose, m); }
  for (const e of [1, -1]) {
    b.tube([{ p: f([1.0, 1.52, e * 0.06]), a: 0.02 }, { p: f([1.05, 1.5, e * 0.088]), a: 0.024, b: 0.014 }, { p: f([1.11, 1.46, e * 0.08]), a: 0.012 }], 6); b.ball(f([1.07, 1.478, e * 0.088]), 0.02, 0.017, 0.014, 6);
    b.tube([{ p: f([0.88, 1.49, e * 0.09]), a: 0.028, b: 0.022 }, { p: f([0.81, 1.54, e * 0.17]), a: 0.062, b: 0.022 }, { p: f([0.74, 1.60, e * 0.25]), a: 0.066, b: 0.016 }, { p: f([0.67, 1.66, e * 0.33]), a: 0.04, b: 0.010 }, { p: f([0.62, 1.70, e * 0.38]), a: 0.004 }], 8);
    // Antlers: a heavy beam sweeping back, out and up, hardly thinner until its end; two tines low over the brow, two long ones along it, a fork at the end. All of them curl upwards.
    const g = (v: number[]) => f([v[0], v[1], v[2] * e]), line = (P: [number, number, number, number][], n: number) => b.tube(P.map(([x0, y0, z0, a]) => ({ p: g([x0, y0, z0]), a })), n);
    line([[0.93, 1.52, 0.055, 0.052], [0.89, 1.62, 0.10, 0.044], [0.79, 1.80, 0.22, 0.045], [0.64, 1.97, 0.36, 0.043], [0.46, 2.11, 0.46, 0.042], [0.27, 2.21, 0.50, 0.041], [0.10, 2.29, 0.50, 0.034], [-0.04, 2.40, 0.47, 0.022], [-0.08, 2.52, 0.44, 0.005]], 9);
    line([[0.92, 1.56, 0.07, 0.034], [1.06, 1.60, 0.13, 0.029], [1.19, 1.68, 0.17, 0.022], [1.25, 1.80, 0.18, 0.004]], 7); line([[0.89, 1.63, 0.11, 0.033], [1.02, 1.71, 0.20, 0.028], [1.13, 1.84, 0.25, 0.021], [1.15, 1.98, 0.26, 0.004]], 7);
    line([[0.72, 1.88, 0.28, 0.035], [0.80, 2.00, 0.38, 0.030], [0.86, 2.18, 0.43, 0.022], [0.84, 2.36, 0.43, 0.004]], 7); line([[0.44, 2.12, 0.47, 0.035], [0.48, 2.26, 0.54, 0.029], [0.49, 2.42, 0.56, 0.020], [0.45, 2.56, 0.55, 0.004]], 7);
    line([[0.20, 2.23, 0.50, 0.032], [0.05, 2.22, 0.56, 0.026], [-0.08, 2.26, 0.60, 0.018], [-0.16, 2.35, 0.61, 0.004]], 7);
    // Haunch and hind leg folded beside the body.
    b.ball([-0.58, 0.31, e * 0.21], 0.38, 0.32, 0.17, 14);
    b.tube([{ p: [-0.36, 0.2, e * 0.34], a: 0.1 }, { p: [-0.12, 0.09, e * 0.4], a: 0.07 }, { p: [-0.45, 0.07, e * 0.45], a: 0.05 }, { p: [-0.68, 0.06, e * 0.45], a: 0.044 }, { p: [-0.8, 0.04, e * 0.44], a: 0.038, b: 0.03 }], 9);
    b.ball([0.36, 0.42, e * 0.2], 0.24, 0.3, 0.14, 11);
  }
  // Forelegs: one folded under, one stretched out.
  b.tube([{ p: [0.42, 0.3, s * -0.24], a: 0.11, b: 0.13 }, { p: [0.74, 0.17, s * -0.32], a: 0.07 }, { p: [0.4, 0.07, s * -0.37], a: 0.048 }, { p: [0.2, 0.05, s * -0.37], a: 0.045 }], 9);
  b.tube([{ p: [0.42, 0.3, s * 0.24], a: 0.11, b: 0.13 }, { p: [0.72, 0.2, s * 0.3], a: 0.07 }, { p: [0.92, 0.08, s * 0.29], a: 0.048 }, { p: [1.03, 0.055, s * 0.28], a: 0.05 }, { p: [1.12, 0.035, s * 0.28], a: 0.03 }], 9);
  b.tube([{ p: [-0.94, 0.44, 0], a: 0.05 }, { p: [-1.0, 0.34, 0], a: 0.045 }, { p: [-1.01, 0.24, 0], a: 0.012 }], 7);
}

/** A few plain lumps and sticks that throw the shadow of the elk. */
export function elkShade(S: Shape, x: number, top: number, z: number, s: number) {
  const q = (a: number, y: number, c: number) => [x - 0.02 + c, top + 0.13 + y, z - s * 0.1 + s * a]; S.box(x, top + 0.06, z, 1.3, 0.12, 2.28, 0);
  S.tube([q(-1.0, 0.36, 0), q(-0.6, 0.42, 0), q(0.2, 0.43, 0), q(0.7, 0.5, 0)], [0.12, 0.38, 0.36, 0.15], 6, 0); S.tube([q(0.5, 0.65, 0), q(0.72, 1.05, 0.1), q(0.85, 1.42, 0.18), q(1.3, 1.32, 0.38)], [0.26, 0.17, 0.11, 0.05], 5, 0);
  for (const e of [1, -1]) { const P = [[0.86, 1.55, 0.06], [0.78, 1.72, 0.2], [0.5, 2.05, 0.44], [0.1, 2.44, 0.5]].map(([a, y, c]) => q(a, y, 0.17 + c * e)); for (let i = 0; i < 3; i++) S.beam(P[i], P[i + 1], 0.07, 0); S.beam(P[1], q(1.1, 1.92, 0.2 + 0.28 * e), 0.045, 0); S.beam(P[0], q(1.2, 1.76, 0.2 + 0.2 * e), 0.045, 0); S.beam(P[2], q(0.7, 2.25, 0.17 + 0.5 * e), 0.045, 0); }
}

/** Eagle with its wings half open, looking to one side. */
export function eagle(S: Shape, x: number, y: number, z: number, t: number, k: number, h: number, m: number) {
  const b = new Block(S, x, y, z, t, k, h, m, 0.7); b.tube([{ p: [-0.25, 0.1, 0], a: 0.06 }, { p: [-0.05, 0.3, 0], a: 0.2 }, { p: [0.08, 0.62, 0], a: 0.22 }, { p: [0.1, 0.88, 0], a: 0.12 }, { p: [0.12, 1.02, 0], a: 0.1 }], 12); b.ball([0.15, 1.1, 0.03], 0.13, 0.11, 0.11, 9); b.tube([{ p: [0.24, 1.1, 0.06], a: 0.05 }, { p: [0.36, 1.05, 0.1], a: 0.02 }], 6);
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) b.tube([{ p: [0.02 - i * 0.03, 0.8, d * 0.16], a: 0.06 }, { p: [-0.05 - i * 0.05, 0.95 - i * 0.05, d * (0.42 + i * 0.04)], a: 0.1, b: 0.04 }, { p: [-0.12 - i * 0.08, 0.42 - i * 0.02, d * (0.62 - i * 0.09)], a: 0.03 }], 6);
}
