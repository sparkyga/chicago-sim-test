import * as THREE from 'three';
import type { Look } from '../core/save';
import { drawFlag, star, DISPLAY } from '../game/art';
import { BOTTOMS, GLASSES, HAIR_COLOR, HATS, pick, SKIN, TOPS, type Item } from '../game/looks';
import { fishArt, trim } from '../landmarks/fishing/clothes';
import { Shape } from '../world/build/shape';
import type { V3 } from './rig';
import { HAIR_OF, HATS_OF, LOWS_OF, scalp, type Scalp, shirtArt } from './wardrobe';
import { around, BIND, chain, type Field, HIPS, J, melt, onto, put, Skin, soft, SPREAD, stiff, type Weigh, type Weight } from './skin';
import { hypot } from './quat';

/* The shapes below can be made with fewer corners (`plain`) for the people of anim/folk.ts. */

/** The player's body in its clothes, as one skin. Figure space with the arms held out, see skin.ts. Heights of the trunk are measured from the hips. */

const GLOSS = 10, LIT = 12, { sin, cos, abs, min, max, PI } = Math, TAU = PI * 2;

/** Smooth curve through rows of numbers; the first of each is where it is. */
export function curve(R: number[][]) {
  return (y: number) => {
    let i = 0;
    while (i < R.length - 2 && y > R[i + 1][0]) i++;
    const a = R[i], b = R[i + 1], l = b[0] - a[0], t = min(1, max(0, (y - a[0]) / l)), p = R[i - 1], q = R[i + 2], out: number[] = [];
    for (let k = 1; k < a.length; k++) { const u = (p ? (b[k] - p[k]) / (b[0] - p[0]) : (b[k] - a[k]) / l) * l, v = (q ? (q[k] - a[k]) / (q[0] - a[0]) : (b[k] - a[k]) / l) * l; out.push(a[k] + t * (u + t * (3 * (b[k] - a[k]) - 2 * u - v + t * (2 * (a[k] - b[k]) + u + v)))); }
    return out;
  };
}

/** The trunk under a shirt: height, half width, half depth, how far its middle lies ahead. */
const TRUNK = [[-0.06, 0.174, 0.134, 0], [0.03, 0.161, 0.122, 0.002], [0.13, 0.147, 0.11, 0.005], [0.22, 0.16, 0.116, 0.005], [0.32, 0.176, 0.122, 0.002], [0.42, 0.168, 0.106, -0.004], [0.485, 0.112, 0.078, -0.004], [0.512, 0.067, 0.06, 0]];
/** Trousers at the hips. */
const SEAT = [[-0.2, 0.03, 0.03, 0], [-0.15, 0.09, 0.07, -0.018], [-0.1, 0.139, 0.099, -0.016], [-0.05, 0.151, 0.108, -0.012], [0, 0.151, 0.108, -0.005], [0.05, 0.145, 0.105, 0.002]];
const POW = 2.25;
const loft = (R: number[][], k = 1, more = 0): Field => { const c = curve(R); return (x, y, z) => { const [a, b, m] = c(y - HIPS), A = a * k + more, B = b * k + more; return (((abs(z) / A) ** POW + (abs(x - m) / B) ** POW) ** (1 / POW) - 1) * min(A, B); }; };

const S0 = BIND[J.upperR], D0: V3 = [0, -cos(SPREAD), sin(SPREAD)], V0: V3 = [0, sin(SPREAD), cos(SPREAD)];
/** A point along the arm that is held out, `s` metres from the shoulder; `u` ahead, `v` away from the body. Side 1 is the right one. */
export const arm = (k: 1 | -1, s: number, u = 0, v = 0): V3 => [u, S0[1] + D0[1] * s + V0[1] * v, k * (S0[2] + D0[2] * s + V0[2] * v)];

/** What a shirt does to the body under it. */
export interface Cloth { puff: number; /** Radius of the sleeve at the shoulder, the elbow and the cuff. */ sleeve: [number, number, number]; long: boolean; /** Quilted: how deep. */ quilt?: number; hem?: number; /** Worn inside the trousers. */ tuck?: boolean }
const CLOTH = (t: Item): Cloth => t.id === 'parka' ? { puff: 1.14, sleeve: [0.071, 0.064, 0.052], long: true, quilt: 0.0095, hem: -0.085 } : t.id === 'jacket' ? { puff: 1.10, sleeve: [0.069, 0.061, 0.050], long: true, quilt: 0.0075, hem: -0.075 } : t.id === 'hoodie' ? { puff: 1.07, sleeve: [0.064, 0.055, 0.045], long: true } : t.id === 'sweater' ? { puff: 1.06, sleeve: [0.063, 0.054, 0.044], long: true } : t.sleeves === 'long' ? { puff: 1, sleeve: [0.06, 0.051, 0.042], long: true } : { puff: 1, sleeve: [0.0605, 0.0625, 0], long: false };

/** Which bones the trunk goes with, by height: hips, spine, chest, and toward the shoulders the collar bones. Below the belt cloth hangs from flaps. */
export function trunkWeight(loose = 0.45): Weigh {
  return ([x, Y, z]): Weight => {
    const y = Y - HIPS, k = z >= 0 ? 'R' : 'L';
    if (y < 0.015) return flap(x, z, loose * soft(0.015, -0.06, y));
    if (y < 0.18) return [J.spine, soft(0.02, 0.18, y)];
    const out = soft(0.045, 0.155, abs(z)) * soft(0.3, 0.42, y);
    if (out > 0.02 && y > 0.3) return [J[`collar${k}`], out];
    return [J.chest, soft(0.18, 0.34, y)];
  };
}
/** Cloth that hangs around the legs: in front and behind it goes with a flap, at the sides with the thigh. */
function flap(x: number, z: number, w: number): Weight {
  const a = abs(Math.atan2(z, x)) / PI, k = z >= 0 ? 'R' : 'L'; // 0 in front, 1 behind
  if (abs(z) < 0.02) return [x > 0 ? J.flapF : J.flapB, w];
  return a < 0.4 ? [J[`flapF${k}`], w] : a > 0.6 ? [J[`flapB${k}`], w] : [J[`thigh${k}`], w * 0.6];
}

/** Shirt, jacket or sweater: the trunk with two holes and the sleeves grown onto them. Gives the numbers of the corners by row and column, from the collar down. */
export interface Made { rows: number[][]; /** The trunk without its arms, for what is drawn on it. */ trunk: Field }
export function shirt(S: Skin, color: number, c: Cloth, m = 0, plain = false): Made {
  const cols = plain ? 12 : 20, half = plain ? 1 : 2;
  const [r0, r1, r2] = c.sleeve, el = 0.27, wr = 0.5, side = cols / 4, n = 4 * half + 4, more = (c.puff - 1) * 0.12;
  const sleeveR = (s: number) => (c.long ? (s < el ? r0 + ((r1 - r0) * max(0, s)) / el : r1 + ((r2 - r1) * (s - el)) / (wr - el)) : r0 + ((r1 - r0) * s) / 0.15);
  const arms: Field[] = ([1, -1] as const).map((k) => chain([arm(k, -0.02), arm(k, 0.075), arm(k, el)], [r0 - 0.0145, r0, sleeveR(c.long ? el : 0.15)]));
  const trunk = melt(0.035, loft(TRUNK, 1, more), chain([[-0.004, HIPS + 0.425, -0.165], [-0.004, HIPS + 0.437, 0], [-0.004, HIPS + 0.425, 0.165]], [0.051 + more, 0.064 + more, 0.051 + more])), field = melt(0.035, trunk, ...arms), slim = (y: number) => (c.tuck ? -0.034 * soft(0.13, 0.02, y) : 0);
  const W = trunkWeight(), T = curve(TRUNK), hem = c.hem ?? -0.058;
  // Heights of the rows. The arms leave the trunk between the third and the fifth.
  const low = (plain ? [0.345, 0.24, 0.13, 0.03] : [0.345, 0.287, 0.232, 0.18, 0.13, 0.08, 0.03, -0.018]).filter((y) => y > hem + 0.02), P: V3[][] = [], ring = (f: (a: number, s: number, c: number) => V3) => P.push(Array.from({ length: cols }, (_, i) => { const a = (i / cols) * TAU; return f(a, sin(a), cos(a)); }));
  const e = more * 0.6;
  ring((_, s, c) => [0.045 * c + 0.002, HIPS + 0.497 + 0.006 * abs(s) - 0.01 * c, 0.048 * s]);
  ring((_, s, c) => [(0.063 + e) * c - 0.001, HIPS + 0.512 + 0.006 * abs(s) - 0.012 * c, (0.069 + e) * s]);
  ring((_, s, c) => [(0.08 + e) * c - 0.004, HIPS + 0.478 + 0.025 * s * s, (0.112 + e) * s]);
  ring((_, s, c) => [0.092 * c - 0.004, HIPS + 0.44 + 0.036 * soft(0.2, 0.85, abs(s)), (0.158 + more) * s]);
  ring((_, s, c) => [0.108 * c - 0.004, HIPS + 0.4 + 0.02 * abs(s), (0.17 + more) * s]);
  for (const y of low) ring((_, s, q) => { const [a, b, o] = T(y); return [(b + more) * q + o, HIPS + y, (a + more) * s]; });
  ring((_, s, q) => { const [a, b, o] = T(hem), d = more + 0.002 + slim(hem); return [(b + d) * q + o, HIPS + hem, (a + d) * s]; });
  ring((_, s, c) => { const [a, b, o] = T(hem); return [(b + more - 0.01) * c + o, HIPS + hem + 0.015, (a + more - 0.01) * s]; });
  ring((_, s, c) => [0.095 * c - 0.008, HIPS + hem + 0.034, 0.14 * s]);
  const f0 = S.idx.length, R: number[][] = [];
  S.piece('torso', color, m, () => {
    P.forEach((Q, r) => { if (r > 1 && r < P.length - 3) { Q.forEach((p) => { const y = p[1]; onto(field, p); if (r > 4) p[1] = y; const d = slim(y - HIPS); if (d) { const l = hypot(p[0], p[2]); p[0] *= 1 + d / l; p[2] *= 1 + d / l; } }); if (c.quilt && r > 4) { const q = r % 2 ? c.quilt : -c.quilt; Q.forEach((p) => { const l = hypot(p[0], p[2]); p[0] *= 1 + q / l; p[2] *= 1 + q / l; }); } } R.push(S.ring(Q, W)); });
    const hole = (i: number, k: number) => { const j = k > 0 ? i : (cols - 1 - i + cols) % cols; return j >= side - half && j < side + half; };
    for (let r = 1; r < R.length; r++) for (let i = 0; i < cols; i++) if (!((r === 4 || r === 5) && (hole(i, 1) || hole(i, -1)))) { const j = (i + 1) % cols; S.quad(R[r - 1][i], R[r - 1][j], R[r][j], R[r][i]); }
    // Sleeves.
    const loop = (k: 1 | -1) => { const at = (r: number, i: number) => R[r][k > 0 ? i : (cols - i) % cols], a = side - half, b = side + half, L: number[] = [at(5, a), at(4, a), at(3, a)]; for (let i = a + 1; i <= b; i++) L.push(at(3, i)); L.push(at(4, b), at(5, b)); for (let i = b - 1; i > a; i--) L.push(at(5, i)); return L; };
    const free: number[] = [];
    for (const k of [1, -1] as const) {
      const X = k > 0 ? 'R' : 'L', L = loop(k), up = J[`upper${X}`], fo = J[`fore${X}`], ha = J[`hand${X}`];
      S.flip = k < 0;
      const at = (mid: number, tilt: number, r: number, w?: Weight) => Array.from({ length: n }, (_, i) => { const a = ((i - 1) / n) * TAU, u = sin(a), s = mid - tilt * u, top = (1 + u) / 2; return S.put(arm(k, s, r * cos(a), r * u), w ?? [up, soft(0.02 - 0.1 * top, 0.11 - 0.01 * top, s)]); });
      S.part = `upper${X}`;
      const A = at(0.02, 0.045, r0), B = plain ? [] : at(0.06, 0.03, sleeveR(0.05)); free.push(...A, ...B);
      const rings = plain ? [L, A, at(0.075, 0.025, sleeveR(0.07))] : [L, A, B, at(0.102, 0.015, sleeveR(0.1))];
      if (plain) rings.push(at(0.155, 0, sleeveR(0.152), [up, 1]), at(0.135, 0, 0.036, [up, 1]));
      else if (!c.long) rings.push(at(0.152, 0, sleeveR(0.152), [up, 1]), at(0.14, 0, sleeveR(0.15) - 0.01, [up, 1]), at(0.128, 0, 0.04, [up, 1]));
      else {
        const q = (s: number) => (c.quilt ? c.quilt * (Math.round((s - 0.12) / 0.045) % 2 ? 0.75 : -0.75) : 0);
        for (const s of [0.155, 0.205, 0.24, 0.27, 0.3, 0.335, 0.375, 0.42, 0.465]) { S.part = s < el + 0.01 ? `upper${X}` : `fore${X}`; rings.push(at(s, 0, sleeveR(s) + (s > 0.2 && s < 0.34 ? 0 : q(s)) + 0.003 * soft(0.05, 0, abs(s - 0.36)), s < 0.2 ? [up, 1] : [fo, soft(el - 0.055, el + 0.055, s)])); }
        S.part = `fore${X}`;
        rings.push(at(wr - 0.004, 0, sleeveR(wr), [ha, 0.1]), at(wr - 0.016, 0, sleeveR(wr) - 0.011, [ha, 0]), at(wr - 0.03, 0, 0.021, [ha, 0]));
      }
      S.bands(rings);
      S.flip = false;
    }
    S.part = 'torso';
    const mov = [2, 3, 4, 5].flatMap((r) => R[r]).concat(free);
    S.relax(field, mov, f0, 3, 0.4);
    S.weigh([2, 3, 4, 5].flatMap((r) => R[r]), W);
  });
  return { rows: R, trunk };
}

/** Trousers down to `end` below the hips, as one piece with both legs. `wide` around the legs, `over` around the shirt that is tucked into them. */
export function trousers(S: Skin, color: number, end: number, wide = 0, over = 0, m = 0, plain = false) {
  const cols = plain ? 8 : 16, n = cols / 2 + 4, half = cols / 2, form = SEAT.map(([y, a, b, c]) => { const q = over * soft(-0.16, 0.04, y); return [y, a + q, b + q, c]; }), bulk = loft(form), leg = ([1, -1] as const).map((k) => chain([[0, HIPS, 0.085 * k], [0.002, HIPS - 0.1, 0.086 * k], [0.002, HIPS - 0.2, 0.086 * k], [0.003, HIPS - 0.43, 0.085 * k], [-0.006, HIPS - 0.56, 0.085 * k], [0, HIPS - 0.86, 0.085 * k]], [0.076, 0.083, 0.078, 0.0625, 0.0635, 0.0585].map((r, i) => r + wide * [0, 0.25, 0.8, 1, 1, 1][i])));
  const field = melt(0.03, bulk, ...leg), T = curve(form), all: number[] = [];
  S.piece('torso', color, m, () => {
    const f0 = S.idx.length, W: Weigh = ([, Y, z]) => [J[z >= 0 ? 'thighR' : 'thighL'], 0.12 * soft(0.02, 0.09, abs(z)) * soft(0.02, -0.04, Y - HIPS)];
    const ring = (y: number, k = 1) => { const [a, b, o] = T(y); return Array.from({ length: cols }, (_, i): V3 => { const t = (i / cols) * TAU; return [b * cos(t) * k + o, HIPS + y, a * sin(t) * k]; }); };
    const top = [S.ring(ring(0.05, 0.96), () => [J.spine, 0.1]), S.ring(ring(0.02), W), S.ring(ring(-0.025).map((p) => onto(field, p)), W)];
    S.bands(top);
    // Where the legs part: the ring runs lower and has a bridge from front to back.
    const fork = ring(-0.068).map((p, i) => { p[1] -= 0.006 * abs(cos((i / cols) * TAU)); return onto(field, p); }), F = S.ring(fork, ([, , z]) => [J[z >= 0 ? 'thighR' : 'thighL'], 0.34 * soft(0, 0.07, abs(z))]);
    S.band(top[2], F);
    const under = [[-0.062, 0.092], [-0.006, 0.1], [0.046, 0.095]].map(([x, y]) => S.put([x, HIPS - y, 0], [J.hips, 1]));
    all.push(...F);
    for (const k of [1, -1] as const) {
      const X = k > 0 ? 'R' : 'L', th = J[`thigh${X}`], sh = J[`shin${X}`], loop = [...Array.from({ length: cols / 2 + 1 }, (_, i) => F[k > 0 ? i : (cols - i) % cols]), ...under];
      S.flip = k < 0;
      const angle = (i: number) => (i <= half ? -45 + (270 / half) * i : 225 + 22.5 * (i - half)) * (PI / 180), even = (i: number) => (-45 + (360 / n) * i) * (PI / 180), rows = [loop], own = leg[k > 0 ? 0 : 1], outer = melt(0.05, bulk, own);
      const knee = 0.43, list = (plain ? [0.15, 0.36, 0.43, 0.49, 0.61] : [0.125, 0.18, 0.25, 0.32, 0.37, 0.405, 0.43, 0.455, 0.49, 0.54, 0.61, 0.69, 0.77]).filter((y) => y < end - 0.02);
      for (const y of list) {
        S.part = y < 0.15 ? 'torso' : y < knee + 0.01 ? `thigh${X}` : `shin${X}`;
        const u = soft(0.1, 0.4, y), Q = Array.from({ length: n }, (_, i): V3 => { const a = angle(i) * (1 - u) + even(i) * u; return onto(y < 0.2 && sin(a) > -0.3 ? outer : own, [0.085 * cos(a), HIPS - y, k * (0.086 + 0.078 * sin(a))]); });
        for (const p of Q) p[1] = HIPS - y;
        rows.push(S.ring(Q, ([, , z]) => (y < 0.3 ? [th, y < 0.15 ? 0.62 + 0.25 * soft(0.0, 0.08, k * z) : 1] : [sh, soft(knee - 0.07, knee + 0.07, y)])));
      }
      S.part = end > 0.5 ? `shin${X}` : `thigh${X}`;
      // The hem, turned in.
      for (const [y, d] of [[end, 0.001], [end - 0.014, -0.01], [end - 0.03, end > 0.5 ? -0.03 : -0.034]]) rows.push(S.ring(Array.from({ length: n }, (_, i): V3 => { const a = even(i), p = onto(own, [0.07 * cos(a), HIPS - end, k * (0.085 + 0.07 * sin(a))]), c: V3 = [0, 0, k * 0.085], l = hypot(p[0] - c[0], p[2] - c[2]), f = end > 0.5 ? cos(a) : 0; return [p[0] + ((p[0] - c[0]) / l) * d + (f > 0 ? 0.013 : 0.019) * f, HIPS - y + (f > 0 ? 0.034 : 0.014) * f, p[2] + ((p[2] - c[2]) / l) * d]; }), () => (end > 0.5 ? [sh, 1] : [th, 1])));
      S.bands(rows);
      S.flip = false;
    }
    S.part = 'torso';
    S.relax(field, all, f0, 4, 0.4);
  });
  return field;
}

/** Bare legs from under the hem down to the socks. */
function legs(S: Skin, skin: number, from: number) {
  for (const k of [1, -1] as const) {
    const X = k > 0 ? 'R' : 'L', th = J[`thigh${X}`], sh = J[`shin${X}`], z = 0.085 * k, rows: number[][] = [];
    // Depth below the hips, radius ahead, radius to the side, middle ahead: a knee cap in front, a calf behind.
    const R = [[from, 0.072, 0.072, 0], [0.3, 0.066, 0.065, 0.002], [0.36, 0.057, 0.056, 0.003], [0.4, 0.0535, 0.052, 0.005], [0.43, 0.053, 0.051, 0.007], [0.46, 0.0515, 0.05, 0.005], [0.5, 0.053, 0.0505, -0.002], [0.555, 0.0565, 0.053, -0.009], [0.62, 0.052, 0.049, -0.009], [0.7, 0.042, 0.041, -0.005], [0.78, 0.037, 0.036, 0], [0.84, 0.037, 0.036, 0]];
    S.piece(`thigh${X}`, skin, 0, () => { S.flip = k < 0; for (const [y, a, b, c] of R) { S.part = y < 0.44 ? `thigh${X}` : `shin${X}`; rows.push(S.ring(around(10, [c, HIPS - y, z], [1, 0, 0], [0, 0, k], a, b), () => (y < 0.33 ? [th, 1] : [sh, soft(0.36, 0.5, y)]))); } S.bands(rows); });
    S.piece(`shin${X}`, 0xe4e1da, 0, () => { S.flip = k < 0; S.bands([[0.77, 0.0385, 0], [0.765, 0.043, 0], [0.785, 0.0435, 0], [0.82, 0.044, 0.25], [0.855, 0.047, 0.6]].map(([y, r, w]) => S.ring(around(10, [0, HIPS - y, z], [1, 0, 0], [0, 0, k], r * 1.05, r), () => [J[`foot${X}`], w]))); });
    S.flip = false;
  }
}

/** High boots around bare legs, with a rim of fleece. */
function shafts(S: Skin, color: number) {
  for (const k of [1, -1] as const) {
    const X = k > 0 ? 'R' : 'L', sh = J[`shin${X}`], z = 0.085 * k, bands = (h: number, R: number[][]) => S.piece(`shin${X}`, h, 26, () => { S.flip = k < 0; S.bands(R.map(([y, r, w, m]) => S.ring(around(12, [m, HIPS - y, z], [1, 0, 0], [0, 0, k], r * 1.06, r), () => (w ? [J[`foot${X}`], w] : [sh, 1])))); });
    bands(color, [[0.665, 0.052, 0, -0.006], [0.655, 0.066, 0, -0.006], [0.72, 0.063, 0, -0.004], [0.79, 0.056, 0, -0.001], [0.84, 0.054, 0.35, 0], [0.875, 0.058, 0.8, 0.002]]);
    bands(0xe9e0cc, [[0.662, 0.05, 0, -0.006], [0.64, 0.064, 0, -0.006], [0.645, 0.073, 0, -0.006], [0.672, 0.074, 0, -0.006], [0.682, 0.062, 0, -0.006]]);
    S.flip = false;
  }
}

/** A sneaker, drawn from heel to toe. It bends at the ball of the foot. */
export function shoes(S: Skin, upper: number, sole: number, lace: number, bare: boolean, boot = 0, plain = false) {
  const H = curve([[-0.092, -0.028], [-0.082, 0.012], [-0.06, 0.036], [-0.02, 0.043], [0.03, 0.041], [0.065, 0.027], [0.1, 0.004], [0.13, -0.009], [0.16, -0.018], [0.185, -0.03], [0.199, -0.047]]), w = curve([[-0.092, 0.018], [-0.082, 0.032], [-0.055, 0.041], [0, 0.043], [0.05, 0.046], [0.09, 0.053], [0.12, 0.056], [0.15, 0.052], [0.175, 0.04], [0.19, 0.026], [0.199, 0.012]]);
  const X0 = plain ? [-0.092, -0.06, 0.045, 0.105, 0.165, 0.199] : [-0.092, -0.08, -0.055, -0.015, 0.03, 0.062, 0.088, 0.105, 0.12, 0.137, 0.16, 0.18, 0.192, 0.199], bend = (j: number, foot: number): Weigh => ([x]) => (x < 0.08 ? [foot, 1] : [j, soft(0.082, 0.15, x)]);
  for (const k of [1, -1] as const) {
    const X = k > 0 ? 'R' : 'L', foot = J[`foot${X}`], B = bend(J[`toe${X}`], foot), [, y0, z0] = BIND[foot], turn = 0.09, spring = (x: number) => 0.09 * max(0, x - 0.13), P = (x: number, y: number, z: number): V3 => [x * cos(turn) - z * sin(turn) * 1, y0 + y + spring(x), z0 + k * (x * sin(turn) + z * cos(turn))];
    S.flip = k < 0;
    // Upper: an arch over every section.
    S.piece(`foot${X}`, upper, 0, () => { S.flip = k > 0; const U = S.bands(X0.map((x) => { const h = H(x)[0] + boot * 0.012, b = w(x)[0] + boot * 0.006, n = plain ? 4 : 7; return S.ring(Array.from({ length: n + 1 }, (_, i) => { const a = -PI * 0.04 + ((i / n) * PI * 1.08), c = cos(a), s = sin(a), y = -0.044 + (h + 0.044) * Math.sign(s) * abs(s) ** 0.8; return P(x, max(y, -0.05), b * Math.sign(c) * abs(c) ** 0.75); }), B); }), false), end = U.length - 1; S.lid([...U[0]].reverse(), P(X0[0] - 0.002, -0.042, 0), [foot, 1]); S.lid(U[end], P(X0[end] + 0.001, -0.05, 0), [J[`toe${X}`], 1]); S.flip = k < 0; });
    // Sole: its wall and its underside.
    const edge = (g: number, y: number) => { const L: V3[] = []; for (const x of X0) L.push(P(x, y, w(x)[0] + g)); for (const x of [...X0].reverse()) L.push(P(x, y, -w(x)[0] - g)); return L; }, wall = 0.004 + boot * 0.006;
    S.piece(`foot${X}`, sole, 0, () => { const a = S.ring(edge(wall - 0.004, -0.0395), B), b = S.ring(edge(wall, -0.046), B), c = S.ring(edge(wall, -0.069), B), d = S.ring(edge(wall - 0.004, -0.075), B), n = X0.length; S.flip = k > 0; S.bands(plain ? [a, d] : [a, b, c, d]); for (let i = 1; i < n; i++) S.quad(d[i - 1], d[i], d[2 * n - 1 - i], d[2 * n - i]); S.flip = k < 0; });
    if (lace) { const L = new Shape(); for (const x of bare ? [0.05, 0.074, 0.098] : [0.074, 0.098]) { const h = H(x)[0], g = H(x + 0.01)[0] - H(x - 0.01)[0], t = Math.atan2(g, 0.02), [cx, , cz] = P(x, 0, 0); L.at(0, 0, 0); L.quad([cx - 0.007 * cos(t), y0 + h + 0.0025 - 0.007 * sin(t), cz + 0.02], [cx + 0.007 * cos(t), y0 + h + 0.0025 + 0.007 * sin(t), cz + 0.02], [cx + 0.007 * cos(t), y0 + h + 0.0025 + 0.007 * sin(t), cz - 0.02], [cx - 0.007 * cos(t), y0 + h + 0.0025 - 0.007 * sin(t), cz - 0.02], lace); } S.flip = false; S.shape(L, `foot${X}`, B); }
    S.flip = false;
  }
}

/** Bare arm from under the sleeve, or from the cuff, and the hand with its fingers. */
export function arms(S: Skin, skin: number, from: number) {
  const n = 10;
  for (const k of [1, -1] as const) {
    const X = k > 0 ? 'R' : 'L', up = J[`upper${X}`], fo = J[`fore${X}`], ha = J[`hand${X}`];
    const R = [[0.1, 0.0445, 0.0445, 0], [0.15, 0.0435, 0.0425, 0.003], [0.2, 0.0405, 0.0395, 0.002], [0.235, 0.0375, 0.037, 0], [0.262, 0.0365, 0.036, -0.003], [0.285, 0.037, 0.036, -0.002], [0.32, 0.0405, 0.0375, 0.002], [0.37, 0.0385, 0.0345, 0.002], [0.43, 0.033, 0.0285, 0], [0.485, 0.0285, 0.0225, 0]].filter((r) => r[0] >= from - 0.001);
    S.piece(`upper${X}`, skin, 0, () => {
      S.flip = k < 0;
      const rows = R.map(([s, a, b, c]) => { S.part = s < 0.275 ? `upper${X}` : `fore${X}`; return S.ring(around(n, arm(k, s, c), [1, 0, 0], [0, V0[1], k * V0[2]], a, b), () => (s < 0.2 ? [up, 1] : s < 0.44 ? [fo, soft(0.215, 0.325, s)] : [ha, 0.12])); });
      // The hand hangs from the wrist: x is ahead (thumb), z away from the body (back of the hand).
      const H = (x: number, y: number, z: number): V3 => put(ha, x, y, z * k);
      S.part = `hand${X}`;
      for (const [y, a, b, c, w] of [[0, 0.0275, 0.021, 0, 0.5], [-0.022, 0.0315, 0.02, 0.001, 0.9], [-0.046, 0.0365, 0.0185, 0.001, 1], [-0.066, 0.0375, 0.016, 0.0005, 1]]) rows.push(S.ring(Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU; return H(c + a * cos(t), y, b * sin(t)); }), () => [ha, w]));
      S.bands(rows);
      S.lid(rows[rows.length - 1], H(0, -0.074, 0), [ha, 1]);
    });
    // Fingers: five sides, two joints.
    const finger = (P: V3[], r: number[], w: Weight[], squash = 1) => S.piece(`hand${X}`, skin, 0, () => {
      S.flip = k < 0;
      const rows = P.map((p, i) => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, ux = -dy / l, uy = dx / l; return S.ring(Array.from({ length: 6 }, (_, e) => { const t = (e / 6) * TAU + PI / 6; return put(ha, p[0] + ux * cos(t) * r[i], p[1] + uy * cos(t) * r[i], k * (p[2] + sin(t) * r[i] * squash)); }), () => w[i]); }), q = P[P.length - 1], z = P[P.length - 2], l = hypot(q[0] - z[0], q[1] - z[1]);
      S.bands(rows);
      S.lid(rows[rows.length - 1], put(ha, q[0] + ((q[0] - z[0]) / l) * 0.005, q[1] + ((q[1] - z[1]) / l) * 0.005, k * q[2]), w[w.length - 1]);
    });
    const F: [number, number, number, string][] = [[0.028, 0.054, 0.0108, 'index'], [0.0095, 0.06, 0.0112, 'fingers'], [-0.0095, 0.056, 0.0108, 'fingers'], [-0.0272, 0.045, 0.0098, 'fingers']];
    for (const [x, l, r, j] of F) { const a = J[j + X], b = J[`${j}Tip${X}`], y = -0.062, m = -0.07 - (j === 'index' ? 0.03 : 0.032); finger([[x * 0.96, y, 0], [x, -0.076, 0], [x, (m - 0.076) / 2, 0], [x, m, 0], [x, -0.07 - l * 0.82, 0], [x, -0.07 - l, 0]], [r * 0.95, r, r * 0.98, r * 0.95, r * 0.88, r * 0.6], [[ha, 1], [a, 0.65], [a, 1], [b, 0.5], [b, 1], [b, 1]], 0.95); }
    finger([[0.012, -0.008, -0.004], [0.022, -0.02, -0.006], [0.034, -0.033, -0.008], [0.046, -0.046, -0.01], [0.055, -0.06, -0.011], [0.06, -0.07, -0.011]], [0.0125, 0.0135, 0.0125, 0.0112, 0.0105, 0.007], [[ha, 1], [J[`thumb${X}`], 0.5], [J[`thumb${X}`], 1], [J[`thumbTip${X}`], 0.5], [J[`thumbTip${X}`], 1], [J[`thumbTip${X}`], 1]]);
    S.flip = false;
  }
}

/** A skirt: it hangs from the waist and lies on whichever thigh comes forward. */
function skirt(S: Skin, color: number) {
  const cols = 20, R: [number, number, number][] = [[0.045, 0.144, 0.106], [0.0, 0.153, 0.115], [-0.052, 0.163, 0.126], [-0.12, 0.19, 0.159], [-0.2, 0.21, 0.181], [-0.27, 0.224, 0.194], [-0.34, 0.236, 0.204], [-0.335, 0.224, 0.192], [-0.2, 0.196, 0.166], [-0.09, 0.172, 0.138], [-0.05, 0.13, 0.09]];
  S.piece('torso', color, 0, () => { S.bands(R.map(([y, a, b], r) => S.ring(Array.from({ length: cols }, (_, i): V3 => { const t = (i / cols) * TAU, fold = 1 + (r < 7 ? 0.022 : 0.012) * cos(t * 10) * soft(-0.05, -0.3, y); return [b * cos(t) * fold, HIPS + y, a * sin(t) * fold]; }), ([x, Y, z]) => flap(x, z, soft(0.02, -0.1, Y - HIPS))))); });
}

export const NECK: Weigh = ([, Y]) => { const y = Y - HIPS; return y < 0.52 ? [J.neck, soft(0.455, 0.505, y)] : [J.head, 0.85 * soft(0.525, 0.6, y)]; };

/** The front of a shirt with a picture on it. */
export interface Print { geometry: THREE.BufferGeometry; map: THREE.Texture }

/** Body, clothes, hair and hat for a look, and the picture on the shirt if there is one. */
export function dress(look: Look, cold = false): { geometry: THREE.BufferGeometry; print: Print | null } {
  const S = new Skin(), skin = pick(SKIN, look.skin).color, tee = pick(TOPS, look.top), coat = cold && tee.sleeves !== 'long' && look.bottom !== 'waders', top: Item = coat ? { id: 'jacket', name: '', color: jacketOf(tee.color), sleeves: 'long' } : tee, low = pick(BOTTOMS, look.bottom), hair = pick(HAIR_COLOR, look.hairColor).color, waders = look.bottom === 'waders', c = { ...CLOTH(top), tuck: waders }, W = trunkWeight(), shiny = top.id === 'gold' ? GLOSS : 0;
  const own = LOWS_OF.get(low.id), cut = own?.cut ?? (low.id === 'shorts' ? 'short' : low.id === 'skirt' ? 'skirt' : 'long'), bare = cut !== 'long', boots = own?.boots;
  const made = shirt(S, top.color, c, shiny);
  if (cut === 'skirt') { trousers(S, low.color, 0.16, -0.006); skirt(S, low.color); } else trousers(S, low.color, bare ? 0.275 : 0.857, bare ? 0.012 : waders ? 0.008 : 0, waders ? 0.028 : 0);
  if (bare) legs(S, skin, cut === 'skirt' ? 0.14 : 0.25);
  if (waders) shoes(S, 0x2f3329, 0x1f221c, 0, false, 1); else if (boots !== undefined) { shoes(S, boots, 0x2a2724, 0xd8d4ca, false, 1); if (bare) shafts(S, boots); } else shoes(S, 0xf1efe9, 0xd8d4ca, 0xc4c0b6, bare);
  arms(S, skin, c.long ? 0.43 : 0.1);
  // The neck goes with the head: through one's own eyes both are gone.
  S.piece('head', skin, 0, () => { S.bands([[0.585, 0.045, 0.045, 0.012], [0.555, 0.0455, 0.045, 0.009], [0.53, 0.046, 0.0455, 0.007], [0.508, 0.0485, 0.0495, 0.004], [0.488, 0.053, 0.0565, 0.002], [0.47, 0.055, 0.059, 0]].map(([y, a, b, x]) => S.ring(around(12, [x, HIPS + y, 0], [1, 0, 0], [0, 0, 1], a, b), NECK))); });
  // Trunk decorations are drawn in the frame of the hips.
  const T = new Shape().at(0, HIPS, 0);
  extras(T, look, made.trunk); if (coat) zipped(T, made.trunk, top.color); trim('torso', T, look, (y, a, out) => surface(made.trunk, y, a, out));
  if (T.v) S.shape(T, 'torso', W);
  for (const X of ['R', 'L']) for (const [name, part] of [['foot', 'foot'], ['upper', 'upper']] as const) { const Q = new Shape(); trim(name + X, Q, look); if (Q.v) S.shape(Q, `${part}${X}` as 'footR', stiff(J[name + X]), J[name + X]); }
  head(S, look, skin, hair);
  const art = top.art && !waders ? top.art : null; // the bib covers the picture
  return { geometry: S.geometry(), print: art ? { geometry: print(S, made.rows), map: shirtArt(top, (g, w, h) => drawArt(g, art, w, h)) } : null };
}

/** A point on the trunk at height y above the hips, in the frame of the hips: `a` from the front to the right, `out` in front of the cloth. */
export function surface(F: Field, y: number, a: number, out = 0): V3 {
  const c = cos(a), s = sin(a);
  let lo = 0.02, hi = 0.4;
  for (let i = 0; i < 18; i++) { const r = (lo + hi) / 2; if (F(c * r, HIPS + y, s * r) < 0) lo = r; else hi = r; }
  return [c * (lo + out), y, s * (lo + out)];
}

/** What one puts on over a T-shirt in the cold: a quilted jacket in the color of the shirt, or a dark one over a light shirt. */
const jacketOf = (c: number) => { const [r, g, b] = [c >> 16, (c >> 8) & 255, c & 255], light = 0.3 * r + 0.59 * g + 0.11 * b; return light > 150 ? 0x34465f : light < 45 ? 0x3a4048 : (((r * 0.8) | 0) << 16) | (((g * 0.8) | 0) << 8) | ((b * 0.8) | 0); };
/** Its collar, which stands up to the chin, and the zipper. */
function zipped(S: Shape, F: Field, color: number) {
  const dark = ((((color >> 16) * 0.72) | 0) << 16) | ((((color >> 8) & 255) * 0.72 | 0) << 8) | (((color & 255) * 0.72) | 0);
  S.tube([[0.078, 0.492, 0.03], [0.05, 0.508, 0.062], [0, 0.52, 0.078], [-0.05, 0.526, 0.062], [-0.072, 0.528, 0], [-0.05, 0.526, -0.062], [0, 0.52, -0.078], [0.05, 0.508, -0.062], [0.078, 0.492, -0.03]], [0.020, 0.026, 0.030, 0.032, 0.033, 0.032, 0.030, 0.026, 0.020], 8, dark);
  for (let i = 0; i < 9; i++) { const y = -0.065 + i * 0.06, p = (v: number, z: number) => surface(F, v, z, 0.0105); S.quad(p(y, 0.05), p(y, -0.05), p(y + 0.06, -0.05), p(y + 0.06, 0.05), dark); }
}

/** What belongs to a top besides the cloth: hood, pocket, collar, zipper, cables. */
function extras(S: Shape, look: Look, F: Field) {
  if (look.top === 'hoodie') {
    S.tube([[0.045, 0.488, 0.075], [-0.04, 0.505, 0.095], [-0.095, 0.5, 0.05], [-0.108, 0.492, 0], [-0.095, 0.5, -0.05], [-0.04, 0.505, -0.095], [0.045, 0.488, -0.075]], [0.022, 0.042, 0.054, 0.06, 0.054, 0.042, 0.022], 9, 0x8a9094);
    const q = (y: number, z: number, o = 0.008) => { const p = surface(F, y, z / 0.125, o); return p; };
    for (let i = 0; i < 4; i++) { const u = (k: number, y: number) => (-0.5 + k / 4) * (y > 0.1 ? 0.12 : 0.2); S.quad(q(0.02, -u(i, 0)), q(0.02, -u(i + 1, 0)), q(0.075, -u(i + 1, 0)), q(0.075, -u(i, 0)), 0x8d9397); S.quad(q(0.075, -u(i, 0)), q(0.075, -u(i + 1, 0)), q(0.135, -u(i + 1, 1)), q(0.135, -u(i, 1)), 0x8d9397); }
    for (const s of [1, -1]) S.tube([[...surface(F, 0.46, 0.35 * s, 0.006)], [...surface(F, 0.4, 0.26 * s, 0.006)], [...surface(F, 0.35, 0.24 * s, 0.006)]], [0.0035, 0.0035, 0.0045], 5, 0xe4e2da);
  }
  if (look.top === 'parka') {
    S.tube([[0.085, 0.498, 0.055], [0.03, 0.52, 0.098], [-0.05, 0.527, 0.105], [-0.108, 0.525, 0.06], [-0.124, 0.523, 0], [-0.108, 0.525, -0.06], [-0.05, 0.527, -0.105], [0.03, 0.52, -0.098], [0.085, 0.498, -0.055]], [0.03, 0.04, 0.045, 0.049, 0.051, 0.049, 0.045, 0.04, 0.03], 9, 0xe9dcc2);
    for (let i = 0; i < 9; i++) { const y = -0.075 + i * 0.06, p = (v: number, z: number) => surface(F, v, z, 0.0115); S.quad(p(y, 0.085), p(y, -0.085), p(y + 0.06, -0.085), p(y + 0.06, 0.085), 0x3a3f42); }
  }
  if (look.top === 'sweater') knit(S, F);
}

const KNIT: [number, number][] = [[0, 0x24406e], [-0.022, 0xa5303a]];
/** Tennis sweater: cables down the front, a deep neck with two stripes, and the same stripes around the hem. */
function knit(S: Shape, F: Field) {
  const on = (y: number, z: number, off = 0.004) => { const r = surface(F, y, 0, 0)[0]; return surface(F, y, Math.asin(max(-1, min(1, z / max(0.12, r)))), off); };
  for (const z of [-0.105, -0.052, 0.052, 0.105]) S.tube(Array.from({ length: 13 }, (_, i) => on(-0.02 + i * 0.026, z + 0.006 * sin(i * 2.1), 0.001)), Array(13).fill(0.0085), 5, 0xe3dabf, 0, false);
  const N = 6, side = (i: number, s: number, low: number, off: number) => on(0.325 + low + (0.165 * i) / N, s * (0.078 * i) / N, off);
  for (let i = 0; i < N; i++) S.quad(side(i, 1, 0, 0.006), side(i, -1, 0, 0.006), side(i + 1, -1, 0, 0.006), side(i + 1, 1, 0, 0.006), 0xcfdfe8);
  for (const [y, c] of KNIT) for (const s of [1, -1]) S.tube(Array.from({ length: N + 1 }, (_, i) => side(i, s, y - 0.006, 0.006)), Array(N + 1).fill(0.0095), 5, c, 0, false);
  for (const [y, c] of KNIT) { const q = (v: number, i: number) => surface(F, v, (i / 24) * TAU, 0.005); for (let i = 0; i < 24; i++) S.quad(q(y - 0.045, i + 1), q(y - 0.045, i), q(y - 0.03, i), q(y - 0.03, i + 1), c); }
}

/** Curved patch on the front of the shirt, made of the shirt's own corners, so it never parts from the cloth. */
function print(S: Skin, R: number[][]) {
  const pos: number[] = [], nrm: number[] = [], uv: number[] = [], rig: number[] = [], idx: number[] = [], cols = R[0].length, half = 3, w = 2 * half + 1, rows = R.filter((r) => { const y = S.at(r[0])[1] - HIPS; return y > 0.07 && y < 0.45; });
  rows.forEach((r, k) => { for (let i = -half; i <= half; i++) { const v = r[(i + cols) % cols], p = S.at(v), a = Math.atan2(p[2], p[0]); for (let e = 0; e < 3; e++) { nrm.push(S.nrm[v * 3 + e]); pos.push(p[e] + S.nrm[v * 3 + e] * 0.0016); } uv.push(0.5 - a / 1.72, (p[1] - HIPS - 0.1) / 0.3); rig.push(...S.rig.slice(v * 4, v * 4 + 4)); if (k && i > -half) { const o = k * w + i + half, u = o - w; idx.push(u - 1, u, o, u - 1, o, o - 1); } } });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('rig', new THREE.Uint8BufferAttribute(rig, 4)); g.setIndex(idx);
  return g;
}

/** Face, ears, hair, hat and glasses, in the frame of the head. */
function head(K: Skin, look: Look, skin: number, hair: number) {
  const S = new Shape(), E = new Shape(), Z = new Shape(), L = new Shape(), at = J.head;
  { // skull and jaw of one piece
    const egg = (c: V3, r: V3): Field => (x, y, z) => (hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * min(...r), F = melt(0.035, egg([0, 0.1, 0], [0.118, 0.142, 0.108]), egg([0.035, 0.035, 0], [0.082, 0.07, 0.078])), o = BIND[at], n = 18;
    K.piece('head', skin, 0, () => {
      const rows = [0.88, 0.7, 0.5, 0.3, 0.12, -0.06, -0.24, -0.42, -0.6, -0.78, -0.92].map((v) => K.ring(Array.from({ length: n }, (_, i): V3 => { const t = (i / n) * TAU, r = cos(v * PI / 2), p = onto(F, [0.012 + 0.11 * r * cos(t), 0.08 + 0.15 * sin(v * PI / 2), 0.1 * r * sin(t)]); return [p[0] + o[0], p[1] + o[1], p[2]]; }), stiff(at)));
      K.bands(rows);
      const lip = (y: number, z: number): V3 => { let x = 0.13; while (F(x, y, z) > 0.0002) x -= 0.0004; return [x, y, z]; };
      S.tube([lip(0.041, -0.031), lip(0.034, -0.0165), lip(0.0315, 0), lip(0.034, 0.0165), lip(0.041, 0.031)], [0.0032, 0.0046, 0.005, 0.0046, 0.0032], 5, 0x7d3f36); // a small smile
      const pole = (y: number) => { const p = onto(F, [0.012, y, 0]); return [p[0] + o[0], p[1] + o[1], p[2]] as V3; };
      K.lid([...rows[0]].reverse(), pole(0.24), [at, 1]); K.lid(rows[rows.length - 1], pole(-0.04), [at, 1]);
    });
  }
  S.ball(0.122, 0.082, 0, 0.022, 0.024, 0.016, 7, skin); // nose
  for (const s of [1, -1]) {
    S.ball(-0.005, 0.088, s * 0.107, 0.022, 0.034, 0.012, 7, skin); // ear
    E.ball(0.1, 0.112, s * 0.043, 0.012, 0.018, 0.012, 7, 0x241c1a); E.ball(0.1115, 0.118, s * 0.047, 0.003, 0.005, 0.004, 4, 0xffffff, LIT);
    Z.tube([[0.1065, 0.111, s * 0.031], [0.111, 0.107, s * 0.043], [0.1035, 0.111, s * 0.055]], [0.003, 0.004, 0.003], 4, 0x241c1a); // shut
    if (look.hair !== 'bald' || look.hat === 'none') S.box(0.106, 0.146, s * 0.043, 0.012, 0.009, 0.042, hair);
  }
  const H = pick(HATS, look.hat), own = HATS_OF.get(H.id), hat = own ? !own.over : H.id !== 'none' && H.id !== 'hotdog' && H.id !== 'sweatband', ways = HAIR_OF.get(look.hair);
  if (ways && !hat) ways.draw(S, hair);
  else if (ways) { if (ways.covered) ways.covered(S, hair); else S.ball(-0.05, 0.11, 0, 0.09, 0.125, 0.118, 14, hair, 0, -0.72, 0.98); }
  if (look.hair === 'buzz') S.ball(-0.008, 0.106, 0, 0.12, 0.146, 0.113, 14, hair, 0, 0.18, 1);
  if (look.hair === 'short') { if (!hat) { S.ball(-0.014, 0.112, 0, 0.128, 0.156, 0.12, 14, hair, 0, 0.35, 1); S.ball(0.05, 0.215, 0.02, 0.075, 0.04, 0.085, 10, hair); } S.ball(-0.05, 0.11, 0, 0.09, 0.125, 0.118, 14, hair, 0, -0.72, 0.98); } // flush with the upper half
  if (look.hair === 'long') { if (!hat) S.ball(-0.012, 0.112, 0, 0.13, 0.158, 0.123, 14, hair, 0, 0.15, 1); L.tube([[-0.045, 0.13, 0], [-0.068, 0.045, 0], [-0.078, -0.03, 0], [-0.084, -0.085, 0], [-0.086, -0.135, 0]], [[0.12, 0.085], [0.126, 0.068], [0.123, 0.052], [0.115, 0.04], [0.09, 0.024]], 12, hair); }
  if (look.hair === 'bun') { if (!hat) S.ball(-0.012, 0.112, 0, 0.127, 0.154, 0.119, 14, hair, 0, 0.15, 1); S.ball(-0.05, 0.11, 0, 0.09, 0.122, 0.117, 14, hair, 0, -0.62, 0.98); S.ball(-0.13, hat ? 0.09 : 0.2, 0, 0.055, 0.055, 0.055, 10, hair); }
  if (look.hair === 'curly') { let q = 5; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const a = r() * 6.28, e = hat ? -0.25 + r() * 0.35 : -0.1 + r() * 1.5, x = cos(a) * cos(e), z = sin(a) * cos(e); if (x > 0.35 && e < 0.75) continue; S.ball(-0.012 + x * 0.118, 0.12 + sin(e) * 0.13, z * 0.112, 0.048, 0.048, 0.048, 6, hair); } }
  own?.draw(S, hat ? scalp('short') : scalp(look.hair));
  if (H.id === 'cap') { S.ball(-0.005, 0.135, 0, 0.135, 0.14, 0.125, 16, H.color, 0, 0.08, 1); S.box(0.165, 0.15, 0, 0.13, 0.012, 0.17, 0xd3243b); S.ball(-0.005, 0.275, 0, 0.014, 0.008, 0.014, 6, 0xd3243b); }
  if (H.id === 'beanie') { S.ball(-0.008, 0.135, 0, 0.134, 0.165, 0.126, 16, H.color, 0, 0.1, 1); S.tube([[-0.008, 0.13, 0], [-0.008, 0.175, 0]], [[0.133, 0.142], [0.13, 0.139]], 16, 0xf3f1ea); S.ball(-0.008, 0.315, 0, 0.04, 0.04, 0.04, 8, 0xf3f1ea); }
  if (H.id === 'fedora') { S.tube([[-0.005, 0.158, 0], [-0.005, 0.17, 0]], [[0.185, 0.215], [0.19, 0.22]], 18, H.color); S.tube([[-0.005, 0.165, 0], [-0.005, 0.2, 0]], [[0.127, 0.138], [0.126, 0.137]], 16, 0x1d1b1a); S.tube([[-0.005, 0.2, 0], [-0.01, 0.285, 0], [-0.015, 0.3, 0]], [[0.125, 0.136], [0.1, 0.12], [0.06, 0.08]], 16, H.color); }
  if (H.id === 'sweatband') band(S, scalp(look.hair), H.color);
  if (H.id === 'hotdog') { for (const s of [0.048, -0.048]) S.tube([[s, 0.29, -0.19], [s, 0.278, -0.15], [s, 0.27, 0], [s, 0.278, 0.15], [s, 0.29, 0.19]], [0.012, 0.047, 0.054, 0.047, 0.012], 12, 0xdba45f); S.tube([[0, 0.345, -0.235], [0, 0.322, -0.18], [0, 0.312, 0], [0, 0.322, 0.18], [0, 0.345, 0.235]], [0.01, 0.036, 0.039, 0.036, 0.01], 12, 0xb1432a, GLOSS); S.tube(Array.from({ length: 21 }, (_, i) => [sin(i * 1.25) * 0.017, 0.353 + abs(i - 10) ** 2 * 0.0001, -0.16 + i * 0.016]), Array(21).fill(0.0075), 6, 0xf6c711); }
  if (H.id === 'golfcap') { S.ball(0.012, 0.158, 0, 0.158, 0.088, 0.139, 18, H.color, 26, -0.05, 1); S.tube([[-0.006, 0.142, 0], [-0.006, 0.166, 0]], [[0.127, 0.138], [0.137, 0.149]], 18, 0x655c43, 26, false); S.ball(0.128, 0.163, 0, 0.058, 0.017, 0.092, 12, H.color, 26); S.ball(0.004, 0.246, 0, 0.013, 0.007, 0.013, 6, 0x4d4632); for (const z of [-0.07, 0, 0.07]) S.tube([[-0.112 + abs(z) * 0.3, 0.194, z], [-0.04, 0.236 - abs(z) * 0.2, z], [0.06, 0.236 - abs(z) * 0.24, z], [0.124 - abs(z) * 0.2, 0.2, z]], [0.0035, 0.0035, 0.0035, 0.003], 4, 0x9a9070, 0, false); }
  const G = pick(GLASSES, look.glasses);
  if (G.id !== 'none') for (const s of [1, -1]) {
    if (G.id === 'shades') S.box(0.12, 0.112, s * 0.045, 0.012, 0.045, 0.066, 0x111214, GLOSS);
    else S.tube(Array.from({ length: 13 }, (_, i) => [0.121, 0.112 + sin(i * 0.5236) * 0.03, s * 0.045 + cos(i * 0.5236) * 0.03]), Array(13).fill(0.0045), 5, G.color, 0, false);
    S.beam([0.12, 0.12, s * 0.078], [0.0, 0.12, s * 0.112], 0.006, G.color);
  }
  if (G.id !== 'none') S.box(0.122, 0.118, 0, 0.008, 0.007, 0.03, G.color);
  trim('head', S, look);
  K.shape(S, 'head', stiff(at), at); K.shape(E, 'eyes', stiff(at), at); K.shape(Z, 'lids', stiff(at), at);
  if (L.v) K.shape(L, 'head', ([, Y]) => [at, 1 - 0.55 * soft(BIND[at][1] + 0.02, BIND[at][1] - 0.13, Y)], at); // the ends stay behind when the head turns
}

/** A terry band around the forehead, snug on whatever hair there is. */
function band(S: Shape, { x, y, ahead: a, up: b, side: d }: Scalp, c: number) {
  const ring = (rows: [number, number][], h: number) => S.tube(rows.map(([q]) => [x, q, 0]), rows.map(([q, o]): [number, number] => { const f = Math.sqrt(1 - ((q - y) / b) ** 2); return [d * f + o, a * f + o]; }), 20, h, 26, false);
  ring([[0.15, 0.001], [0.157, 0.006], [0.183, 0.007], [0.19, 0.002]], c);
  ring([[0.163, 0.0075], [0.168, 0.0077]], 0x24406e); ring([[0.173, 0.0078], [0.178, 0.008]], 0xc9382f);
}

export function drawArt(c: CanvasRenderingContext2D, art: NonNullable<Item['art']>, w: number, h: number) {
  const text = (s: string, y: number, px: number, fill: string, wt = 800) => { c.fillStyle = fill; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${wt} ${px}px ${DISPLAY}`; c.fillText(s, w / 2, y); };
  switch (art) {
    case 'flag': c.save(); c.translate(w * 0.12, h * 0.26); drawFlag(c, w * 0.76, h * 0.46); c.restore(); break;
    case 'stripe': c.fillStyle = '#24406e'; for (let i = 0; i < 6; i++) c.fillRect(0, h * (0.06 + i * 0.17), w, h * 0.07); break;
    case '606': text('THE', h * 0.2, 44, '#f4efdc'); text('606', h * 0.52, 132, '#f4efdc', 900); c.strokeStyle = '#e8b04a'; c.lineWidth = 9; c.beginPath(); c.moveTo(w * 0.1, h * 0.86); c.bezierCurveTo(w * 0.35, h * 0.72, w * 0.6, h * 0.98, w * 0.9, h * 0.82); c.stroke(); break;
    case 'ketchup': c.fillStyle = '#c22a1c'; c.beginPath(); c.moveTo(w * 0.42, h * 0.24); c.lineTo(w * 0.58, h * 0.24); c.lineTo(w * 0.65, h * 0.38); c.lineTo(w * 0.65, h * 0.84); c.lineTo(w * 0.35, h * 0.84); c.lineTo(w * 0.35, h * 0.38); c.fill(); c.fillRect(w * 0.465, h * 0.1, w * 0.07, h * 0.15); c.strokeStyle = '#17252f'; c.lineWidth = 18; c.beginPath(); c.arc(w / 2, h * 0.5, w * 0.36, 0, 7); c.moveTo(w * 0.25, h * 0.25); c.lineTo(w * 0.75, h * 0.75); c.stroke(); break;
    case 'dibs': c.strokeStyle = '#f7f5ee'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); for (const [a, b, d, e] of [[0.3, 0.62, 0.68, 0.62], [0.68, 0.62, 0.8, 0.22], [0.34, 0.62, 0.7, 0.86], [0.64, 0.62, 0.3, 0.86], [0.3, 0.46, 0.7, 0.46]]) { c.moveTo(w * a, h * b); c.lineTo(w * d, h * e); } c.stroke(); c.strokeStyle = '#3f9b5c'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(w * (0.7 + 0.025 * i), h * (0.54 - 0.085 * i)); c.lineTo(w * (0.52 + 0.025 * i), h * (0.54 - 0.085 * i)); } c.stroke(); text('DIBS', h * 0.16, 62, '#17252f', 900); break;
    case 'goby': case 'golden': fishArt(c, art, w, h, text); break;
    case 'bags': { // a board seen by whoever throws, and four bags that knew where to go
      text("IT'S CALLED", h * 0.075, 34, '#17252f'); text('BAGS', h * 0.295, 92, '#c4202c', 900);
      const q = (x: number, y: number): [number, number] => [w * (0.5 + (x - 0.5) * (0.62 - 0.2 * y)), h * (0.97 - 0.5 * y)];
      c.fillStyle = '#b98d58'; c.beginPath(); for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) c.lineTo(...q(x, y)); c.fill(); c.fillStyle = '#24406e'; c.beginPath(); for (const [x, y] of [[0.06, 0.02], [0.94, 0.02], [0.94, 0.97], [0.06, 0.97]]) c.lineTo(...q(x, y)); c.fill();
      const [hx, hy] = q(0.5, 0.76); c.fillStyle = '#0f1418'; c.beginPath(); c.ellipse(hx, hy, w * 0.065, h * 0.036, 0, 0, 7); c.fill();
      c.fillStyle = '#e4002b'; for (const [x, y, a] of [[0.45, 0.5, 0.2], [0.57, 0.3, -0.3], [0.4, 0.14, 0.5]]) { const [bx, by] = q(x, y); c.save(); c.translate(bx, by); c.rotate(a); c.beginPath(); c.roundRect(-15, -11, 30, 22, 5); c.fill(); c.restore(); }
      break;
    }
    case 'goat': {
      c.fillStyle = '#f7f5ee'; c.beginPath(); c.ellipse(w / 2, h * 0.5, w * 0.15, h * 0.22, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * 0.44, h * 0.68); c.lineTo(w * 0.5, h * 0.9); c.lineTo(w * 0.56, h * 0.68); c.fill();
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * w * 0.2, h * 0.42, w * 0.09, h * 0.035, s * 0.35, 0, 7); c.fill(); c.lineWidth = 13; c.strokeStyle = '#d9b36a'; c.beginPath(); c.moveTo(w / 2 + s * w * 0.06, h * 0.32); c.quadraticCurveTo(w / 2 + s * w * 0.1, h * 0.1, w / 2 + s * w * 0.27, h * 0.14); c.stroke(); }
      c.fillStyle = '#1d3f8f'; for (const s of [-1, 1]) c.fillRect(w / 2 + s * w * 0.07 - 9, h * 0.44, 18, 7);
      star(c, w * 0.18, h * 0.78, 15); star(c, w * 0.82, h * 0.78, 15); break;
    }
  }
}
