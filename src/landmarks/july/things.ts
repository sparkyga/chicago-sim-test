import * as THREE from 'three';
import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { rod } from '../shows/kit';
import { BOARD } from './sits';

const { cos, sin, PI } = Math, TAU = PI * 2;
const STEEL = 0xb9bfc3, DARK = 0x2c3134, WOOD = 0x9a6a3c, PALE = 0xd8c39a, WHITE = 0xf3f0e6;
type Draw = (S: Shape) => void;

// ------------------------------------------------- what saves the spaces --
/** All of them look along +x, the way somebody on them looks; +z is to their right. */
const kitchen: Draw = (S) => { // the wrong way round: its back is in front
  const w = 0.19, seat = 0xb5483a;
  for (const z of [w, -w]) { rod(S, [[-0.2, 0, z * 1.05], [-0.18, 0.43, z]], 0.016, STEEL, M.GLOSS); rod(S, [[0.22, 0, z * 1.05], [0.19, 0.43, z], [0.215, 0.62, z], [0.25, 0.92, z * 0.94]], 0.016, STEEL, M.GLOSS); }
  S.tube([[-0.21, 0.445, 0], [-0.18, 0.45, 0], [0.15, 0.45, 0], [0.19, 0.445, 0]], [[0.17, 0.018], [0.205, 0.026], [0.205, 0.026], [0.18, 0.018]], 12, seat, M.GLOSS);
  S.tube([[0.232, 0.69, 0], [0.238, 0.72, 0], [0.252, 0.88, 0], [0.255, 0.905, 0]], [[0.165, 0.014], [0.178, 0.02], [0.17, 0.02], [0.155, 0.014]], 12, seat, M.GLOSS);
};
const piano: Draw = (S) => {
  S.cyl(0, 0, 0.445, 0.5, 0.19, 0.185, 20, 0x5a2f1c, M.GLOSS); S.cyl(0, 0, 0.425, 0.445, 0.165, 0.19, 20, 0x46240f, M.GLOSS); S.cyl(0, 0, 0.24, 0.43, 0.024, 0.024, 10, STEEL, M.GLOSS); S.cyl(0, 0, 0.17, 0.3, 0.05, 0.05, 12, 0x46240f, M.GLOSS);
  for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2, c = cos(a), s = sin(a); S.tube([[c * 0.03, 0.27, s * 0.03], [c * 0.13, 0.25, s * 0.13], [c * 0.17, 0.12, s * 0.17], [c * 0.225, 0.02, s * 0.225]], [0.024, 0.026, 0.02, 0.022], 7, 0x5a2f1c, M.GLOSS); }
};
const bar: Draw = (S) => {
  S.cyl(0, 0, 0.7, 0.755, 0.185, 0.18, 20, 0x8f2f2a, M.GLOSS); S.cyl(0, 0, 0.69, 0.715, 0.188, 0.19, 20, STEEL, M.GLOSS, false);
  for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; rod(S, [[cos(a) * 0.12, 0.7, sin(a) * 0.12], [cos(a) * 0.21, 0, sin(a) * 0.21]], 0.013, STEEL, M.GLOSS); }
  const R = Array.from({ length: 17 }, (_, i) => [cos((i / 16) * TAU) * 0.172, 0.3, sin((i / 16) * TAU) * 0.172]); rod(S, R, 0.01, STEEL, M.GLOSS);
};
const plank: Draw = (S) => {
  for (const z of [0.72, -0.72]) { S.box(0, 0.015, z, 0.29, 0.03, 0.29, 0x2a2a2c); S.cyl(0, z, 0.03, 0.42, 0.115, 0.045, 14, 0xe8641e); S.cyl(0, z, 0.2, 0.3, 0.081, 0.063, 14, WHITE, 0, false); }
  S.box(0, 0.44, 0, 0.27, 0.04, 2.0, PALE, M.PLANKS); for (const z of [0.93, -0.9]) S.box(0.03, 0.4605, z, 0.02, 0.003, 0.02, 0x6a6259);
};
const recliner: Draw = (S) => { // low, with a rest for the legs; the back leans at the angle of whoever sleeps in it
  const w = 0.27, h = 0.31, back = [-0.13, h, 0], top = [-0.74, h + 0.56, 0], knee = [0.36, h + 0.02, 0], foot = [0.98, h - 0.03, 0];
  for (const z of [w, -w]) { rod(S, [foot, knee, back, top].map((p) => [p[0], p[1], z]), 0.013, STEEL, M.GLOSS); rod(S, [[0.5, 0.01, z], [0.3, 0.012, z], [-0.05, h + 0.2, z], [-0.38, h + 0.225, z]], 0.012, STEEL, M.GLOSS); rod(S, [[-0.55, 0.012, z], [-0.36, 0.012, z], [0.18, h + 0.22, z]], 0.012, STEEL, M.GLOSS); S.tube([[0.2, h + 0.235, z], [0, h + 0.245, z], [-0.38, h + 0.24, z]], [[0.022, 0.011], [0.026, 0.012], [0.02, 0.01]], 8, WHITE); }
  for (const p of [foot, top]) rod(S, [[p[0], p[1], w], [p[0], p[1], -w]], 0.013, STEEL, M.GLOSS); rod(S, [[0.5, 0.012, w], [0.5, 0.012, -w]], 0.012, STEEL, M.GLOSS); rod(S, [[-0.55, 0.012, w], [-0.55, 0.012, -w]], 0.012, STEEL, M.GLOSS);
  const C = [0xe0a13a, 0xf2ead4, 0x3f8f9a], strip = (a: number[], b: number[], n: number, o: number) => { for (let i = 0; i < n; i++) { const p = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], u = p((i + 0.06) / n), v = p((i + 0.94) / n); S.quad([u[0], u[1], w], [v[0], v[1], w], [v[0], v[1], -w], [u[0], u[1], -w], C[(i + o) % 3], M.FABRIC, true); } };
  strip(foot, knee, 8, 0); strip(knee, back, 6, 2); strip(back, top, 11, 2);
};
/** As low as it goes, so that people can play cards on it. */
const ironing: Draw = (S) => {
  const y = BOARD - 0.02, P: [number, number][] = [[-0.68, 0.15], [-0.62, 0.185], [0.2, 0.185], [0.48, 0.13], [0.64, 0.065], [0.69, 0]], top = [...P, ...P.slice(0, -1).reverse().map(([x, z]) => [x, -z] as [number, number])], n = top.length;
  top.forEach((a, i) => { const b = top[(i + 1) % n], q = 0x6f8fb5; S.quad([a[0], y + 0.02, a[1]], [b[0], y + 0.02, b[1]], [0, y + 0.02, 0], [0, y + 0.02, 0], (i % 3) ? 0x9fb9d6 : 0x93afce, M.FABRIC, true); S.quad([a[0], y - 0.015, a[1]], [b[0], y - 0.015, b[1]], [b[0], y + 0.02, b[1]], [a[0], y + 0.02, a[1]], q, M.FABRIC, true); });
  for (const s of [1, -1]) { rod(S, [[-0.44 * s, y - 0.02, 0.06 * s], [0.4 * s, 0.015, 0.06 * s]], 0.012, STEEL, M.GLOSS); rod(S, [[0.4 * s, 0.015, 0.21], [0.4 * s, 0.015, -0.21]], 0.012, STEEL, M.GLOSS); }
  rod(S, [[-0.5, y - 0.03, 0], [0.5, y - 0.03, 0]], 0.012, STEEL, M.GLOSS);
};
const stroller: Draw = (S) => {
  const w = 0.23, B = 0x2f5d74, wheel = (x: number, z: number, r: number) => S.hoop(x, r, z, r, 0.022, 12, 0x26282a, 0xb9bec0);
  for (const z of [w, -w]) { wheel(-0.3, z, 0.125); wheel(0.34, z, 0.095); rod(S, [[0.34, 0.1, z], [0.12, 0.42, z], [-0.34, 0.86, z], [-0.5, 1.0, z]], 0.012, DARK); rod(S, [[-0.3, 0.13, z], [-0.02, 0.56, z]], 0.012, DARK); rod(S, [[-0.3, 0.13, z], [0.34, 0.12, z]], 0.01, DARK); }
  rod(S, [[-0.5, 1.0, w], [-0.535, 1.02, w * 0.8], [-0.535, 1.02, -w * 0.8], [-0.5, 1.0, -w]], 0.015, 0x1e2022); rod(S, [[-0.3, 0.125, w], [-0.3, 0.125, -w]], 0.008, DARK);
  // Seat, foot rest, the basket below, and a hood that is folded half back.
  const q = (a: number[], b: number[], c = B) => S.quad([a[0], a[1], w * 0.94], [b[0], b[1], w * 0.94], [b[0], b[1], -w * 0.94], [a[0], a[1], -w * 0.94], c, M.FABRIC, true); q([0.26, 0.24], [0.2, 0.4]); q([0.2, 0.4], [-0.08, 0.44]); q([-0.08, 0.44], [-0.26, 0.82]); q([0.28, 0.2], [-0.2, 0.21], 0x274a5c);
  for (let i = 0; i < 4; i++) { const a = 0.35 + i * 0.42, b = a + 0.42, p = (t: number, k = 1) => [-0.2 + cos(t + 0.35) * 0.27 * k, 0.76 + sin(t + 0.35) * 0.27 * k]; q(p(a), p(b), i % 2 ? B : 0x376a83); for (const z of [w * 0.94, -w * 0.94]) S.quad([-0.2, 0.76, z], [p(a)[0], p(a)[1], z], [p(b)[0], p(b)[1], z], [p(b)[0], p(b)[1], z], i % 2 ? B : 0x376a83, M.FABRIC, true); }
};

// --------------------------------------------------- what comes with them --
/** Folding chair of steel tube and two boards. */
const folding = (c: number): Draw => (S) => {
  const w = 0.2;
  for (const z of [w, -w]) { rod(S, [[0.22, 0.01, z], [-0.02, 0.42, z], [-0.27, 0.86, z]], 0.012, 0x7d8488, M.GLOSS); rod(S, [[-0.26, 0.01, z * 0.9], [0.17, 0.42, z * 0.9]], 0.012, 0x7d8488, M.GLOSS); }
  for (const [x, y] of [[0.22, 0.012], [-0.26, 0.012], [-0.27, 0.86]]) rod(S, [[x, y, w], [x, y, -w]], 0.011, 0x7d8488, M.GLOSS);
  for (let i = 0; i < 4; i++) S.box(0.17 - i * 0.105, 0.432, 0, 0.09, 0.018, 0.4, c, M.PLANKS); for (const k of [0, 1]) { const x = -0.205 - k * 0.045, y = 0.72 + k * 0.08; S.quad([x + 0.012, y - 0.033, w], [x - 0.024, y + 0.033, w], [x - 0.024, y + 0.033, -w], [x + 0.012, y - 0.033, -w], c, 0, true); }
};
const cooler: Draw = (S) => {
  const red = 0xb63a30; S.box(0, 0.19, 0, 0.37, 0.34, 0.62, red, M.GLOSS); S.box(0, 0.385, 0, 0.39, 0.06, 0.64, WHITE); S.box(0, 0.355, 0, 0.38, 0.012, 0.63, 0xcfcabb); S.box(0.19, 0.33, 0, 0.02, 0.05, 0.07, WHITE);
  for (const s of [1, -1]) rod(S, [[0.1, 0.27, s * 0.312], [0.09, 0.24, s * 0.345], [-0.09, 0.24, s * 0.345], [-0.1, 0.27, s * 0.312]], 0.009, WHITE); S.box(0.187, 0.2, 0, 0.004, 0.09, 0.3, WHITE);
};
/** Three legs, a black bowl, a lid that hangs on its side, and coals. +x is where the cook stands. */
const grill: Draw = (S) => {
  const K = 0x232528; for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; rod(S, [[cos(a) * 0.2, 0.6, sin(a) * 0.2], [cos(a) * 0.31, 0.01, sin(a) * 0.31]], 0.012, 0x9aa0a4, M.GLOSS); } for (const s of [1, -1]) S.hoop(cos(0.5 + (s * TAU) / 3) * 0.31, 0.08, sin(0.5 + (s * TAU) / 3) * 0.33, 0.08, 0.03, 10, K, 0x8b9196);
  S.ball(0, 0.83, 0, 0.29, 0.25, 0.29, 18, K, M.GLOSS, -1, 0.0); S.cyl(0, 0, 0.822, 0.842, 0.295, 0.295, 22, 0x34373a, M.GLOSS, false); S.disc(0, 0, 0, 0.001, 3, K); S.cyl(0, 0, 0.76, 0.775, 0.26, 0.26, 18, 0x35201a); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.07 * Math.sqrt(i); S.ball(cos(a) * r, 0.782, sin(a) * r, 0.035, 0.02, 0.03, 6, i % 2 ? 0xe0561c : 0x6a5a52, i % 2 ? M.LIT : 0); }
  for (let i = -4; i <= 4; i++) { const x = i * 0.058, l = Math.sqrt(0.278 ** 2 - x * x); S.beam([x, 0.843, -l], [x, 0.843, l], 0.007, 0x9ca2a6, M.GLOSS); }
  for (const [x, z] of [[0.1, 0.08], [-0.05, 0.13], [0.03, -0.05]]) S.ball(x, 0.862, z, 0.052, 0.014, 0.052, 10, 0x5b3222, M.GLOSS); for (const z of [-0.13, -0.17, -0.21]) S.tube([[-0.09, 0.862, z], [0.07, 0.862, z]], [0.013, 0.013], 7, 0xa8431f, M.GLOSS);
  S.tube([[0, 0.6, 0.31], [0, 0.6, 0.36], [0, 0.6, 0.42], [0, 0.6, 0.45]], [0.28, 0.265, 0.18, 0.03], 18, 0x2b2e31);
};
const radio: Draw = (S) => { S.box(0, 0.095, 0, 0.09, 0.17, 0.28, 0x8c4a2f); S.box(0.047, 0.095, -0.05, 0.004, 0.13, 0.15, 0xd8cba8, M.FABRIC); S.box(0.047, 0.13, 0.09, 0.004, 0.05, 0.07, WHITE, M.LIT); S.ball(0.05, 0.065, 0.09, 0.008, 0.018, 0.018, 8, 0xe9e2cf); rod(S, [[-0.02, 0.18, 0.12], [-0.05, 0.5, 0.2]], 0.003, 0xd9dde0, M.GLOSS, 5); };
/** The game so far: a deck and what has been played. */
const deck: Draw = (S) => { const card = (x: number, z: number, a: number, y: number, c: number) => { const u = 0.044, v = 0.031, p = (i: number, j: number) => [x + i * u * cos(a) + j * v * sin(a), y, z - i * u * sin(a) + j * v * cos(a)]; S.quad(p(-1, 1), p(1, 1), p(1, -1), p(-1, -1), WHITE, 0, true); S.quad(p(-0.35, 0.35).map((q, i) => (i === 1 ? q + 0.001 : q)), p(0.35, 0.35).map((q, i) => (i === 1 ? q + 0.001 : q)), p(0.35, -0.35).map((q, i) => (i === 1 ? q + 0.001 : q)), p(-0.35, -0.35).map((q, i) => (i === 1 ? q + 0.001 : q)), c); }; S.box(0.12, 0.014, -0.07, 0.088, 0.024, 0.062, WHITE); S.box(0.12, 0.0268, -0.07, 0.078, 0.002, 0.052, 0x2f4f8f); [[-0.06, 0.03, 0.3], [-0.02, 0.01, 1.2], [0.0, 0.05, -0.5], [-0.05, -0.02, 2.0], [0.02, 0.03, 0.1]].forEach(([x, z, a], i) => card(x, z, a, 0.004 + i * 0.0022, i % 2 ? 0xb5282c : 0x26282c)); };
/** Bowls, a jug, mustard, and a candle against mosquitoes. There is no ketchup on it. */
const table: Draw = (S) => {
  const y = 0.72; for (const x of [0.62, -0.62]) for (const s of [1, -1]) rod(S, [[x, 0.01, 0.3 * s], [x * 0.94, y, -0.24 * s]], 0.013, 0x7d8488, M.GLOSS); S.box(0, y, 0, 1.5, 0.03, 0.7, 0xded8c8);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) S.box(-0.675 + i * 0.15, y + 0.017, -0.28 + j * 0.14, 0.15, 0.003, 0.14, 0xb5483a, M.FABRIC); for (const s of [1, -1]) for (let i = 0; i < 10; i++) S.box(-0.675 + i * 0.15, y - 0.06, s * 0.353, 0.15, 0.15, 0.004, i % 2 ? 0xb5483a : 0xf1ece0, M.FABRIC);
  const bowl = (x: number, z: number, r: number, c: number, f: number) => { S.tube([[x, y + 0.02, z], [x, y + 0.05, z], [x, y + 0.1, z]], [r * 0.5, r * 0.85, r], 14, c); S.ball(x, y + 0.085, z, r * 0.9, 0.035, r * 0.9, 12, f, 0, 0, 1); }; bowl(-0.45, 0.1, 0.13, 0x4a7f9a, 0xf0e3b0); bowl(-0.12, -0.14, 0.12, 0xe9e2cf, 0x7fa850); bowl(0.5, -0.12, 0.11, 0xc9a24a, 0xb5442f);
  S.tube([[0.16, y + 0.02, 0.12], [0.16, y + 0.2, 0.12], [0.16, y + 0.24, 0.12]], [0.055, 0.06, 0.045], 12, 0xf2dc7a, M.GLOSS); rod(S, [[0.22, y + 0.19, 0.12], [0.265, y + 0.17, 0.12], [0.265, y + 0.09, 0.12], [0.218, y + 0.07, 0.12]], 0.008, 0xe9e2cf); S.tube([[0.33, y + 0.02, 0.2], [0.33, y + 0.13, 0.2], [0.33, y + 0.15, 0.2], [0.33, y + 0.18, 0.2]], [0.026, 0.026, 0.012, 0.005], 9, 0xf2c010, M.GLOSS);
  S.tube([[-0.2, y + 0.02, 0.2], [-0.2, y + 0.075, 0.2]], [0.045, 0.05], 12, 0x7a3b2e); S.ball(-0.2, y + 0.095, 0.2, 0.007, 0.018, 0.007, 6, 0xffc45a, M.LIT);
};
/** Hopscotch, and a sun with a face, in chalk. */
const chalk: Draw = (S) => {
  const C = [0xe9e4d6, 0xe3b5bd, 0xb7d3e0, 0xe8dca0], y = 0.035, l = (a: number[], b: number[], c: number, w = 0.022) => { const dx = b[0] - a[0], dz = b[1] - a[1], k = w / Math.hypot(dx, dz), n = [-dz * k, dx * k]; S.quad([a[0] + n[0], y, a[1] + n[1]], [b[0] + n[0], y, b[1] + n[1]], [b[0] - n[0], y, b[1] - n[1]], [a[0] - n[0], y, a[1] - n[1]], c, 0, true); };
  const sq = (x: number, z: number, c: number) => { const h = 0.2; l([x - h, z - h], [x + h, z - h + 0.01], c); l([x + h, z - h], [x + h - 0.01, z + h], c); l([x + h, z + h], [x - h, z + h - 0.01], c); l([x - h, z + h], [x - h + 0.01, z - h], c); l([x - 0.05, z - 0.07], [x + 0.06, z + 0.06], c, 0.014); };
  let x = -1.5; [1, 1, 2, 1, 2, 1].forEach((n, i) => { if (n === 1) sq(x, 0, C[i % 4]); else { sq(x, 0.21, C[i % 4]); sq(x, -0.21, C[(i + 1) % 4]); } x += 0.42; });
  const X = 1.75, Z = 0.1, n = 14; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; l([X + cos(a) * 0.3, Z + sin(a) * 0.3], [X + cos(b) * 0.3, Z + sin(b) * 0.3], C[3], 0.018); if (i % 2) l([X + cos(a) * 0.38, Z + sin(a) * 0.38], [X + cos(a) * 0.55, Z + sin(a) * 0.55], C[3], 0.018); } l([X - 0.1, Z - 0.1], [X - 0.1, Z - 0.03], C[0], 0.02); l([X - 0.1, Z + 0.1], [X - 0.1, Z + 0.03], C[0], 0.02); l([X + 0.08, Z - 0.12], [X + 0.14, Z], C[1], 0.016); l([X + 0.14, Z], [X + 0.08, Z + 0.12], C[1], 0.016);
};
const sled: Draw = (S) => { for (const z of [0.17, -0.17]) S.tube([[-0.5, 0.03, z], [0.35, 0.03, z], [0.52, 0.1, z], [0.56, 0.2, z]], [0.012, 0.012, 0.012, 0.01], 6, 0xa7302a, M.GLOSS); for (const z of [0.15, 0.05, -0.05, -0.15]) S.box(-0.02, 0.15, z, 0.94, 0.016, 0.08, PALE, M.BOARDS); for (const x of [-0.36, 0, 0.32]) { S.box(x, 0.135, 0, 0.05, 0.02, 0.38, WOOD); for (const z of [0.17, -0.17]) S.box(x, 0.08, z, 0.03, 0.1, 0.012, 0xa7302a); } };
/** One metre of clothesline, to be stretched. */
const rope: Draw = (S) => { S.beam([0, 0, 0], [1, 0, 0], 0.012, 0xe9e2cf); };
/** A small bicycle; the wheels and the crank turn by themselves elsewhere. */
export const WHEELS = { r: 0.23, back: -0.36, front: 0.38, crank: [-0.04, 0.23] as const };
const bike: Draw = (S) => {
  const c = 0x3a8f5c, P = { r: [WHEELS.back, WHEELS.r, 0], b: [-0.04, 0.23, 0], s: [-0.16, 0.53, 0], h: [0.24, 0.55, 0], f: [WHEELS.front, WHEELS.r, 0] }, bar = (a: number[], b: number[], r: number, q = c) => rod(S, [a, b], r, q, M.GLOSS);
  bar(P.r, P.b, 0.012); bar(P.r, P.s, 0.01); bar(P.b, P.s, 0.015); bar(P.b, P.h, 0.017); bar(P.s, P.h, 0.014); for (const z of [0.035, -0.035]) bar([0.25, 0.55, 0], [WHEELS.front, WHEELS.r, z], 0.01, 0xb9bec0);
  bar(P.s, [-0.18, 0.6, 0], 0.011, 0xb9bec0); S.tube([[-0.31, 0.63, 0], [-0.2, 0.625, 0], [-0.06, 0.62, 0]], [[0.07, 0.022], [0.06, 0.024], [0.02, 0.014]], 8, 0x26282a); rod(S, [[0.24, 0.55, 0], [0.22, 0.7, 0]], 0.012, 0xb9bec0, M.GLOSS); rod(S, [[0.13, 0.78, 0.22], [0.2, 0.78, 0.17], [0.23, 0.7, 0.04], [0.23, 0.7, -0.04], [0.2, 0.78, -0.17], [0.13, 0.78, -0.22]], 0.011, 0xb9bec0, M.GLOSS);
};
const wheel: Draw = (S) => { S.hoop(0, 0, 0, WHEELS.r, 0.032, 18, 0x26282a, 0xb9bec0); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; S.beam([0, 0, 0], [cos(a) * WHEELS.r * 0.92, sin(a) * WHEELS.r * 0.92, 0], 0.004, 0xb9bec0); } S.quad([0.09, 0.05, 0.02], [0.15, 0.06, 0.02], [0.14, 0.12, 0.02], [0.08, 0.11, 0.02], WHITE, 0, true); };
/** An oscillating lawn sprinkler, and the hose that feeds it. */
const sprinkler: Draw = (S) => { for (const z of [0.09, -0.09]) S.tube([[-0.24, 0.02, z], [0.24, 0.02, z]], [0.014, 0.014], 6, 0xd9a21f); for (const x of [0.22, -0.22]) S.box(x, 0.035, 0, 0.03, 0.05, 0.2, 0xd9a21f); S.tube([[-0.21, 0.075, 0], [0, 0.095, 0], [0.21, 0.075, 0]], [0.012, 0.012, 0.012], 7, STEEL, M.GLOSS); S.tube([[-0.24, 0.03, 0], [-0.6, 0.015, 0.1], [-1.1, 0.012, -0.25], [-1.6, 0.012, 0.15], [-2.2, 0.012, 0.5]], [0.011, 0.011, 0.011, 0.011, 0.011], 6, 0x2f7a44); };
/** The same water in January. */
const fountain: Draw = (S) => {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, ICE = [0xd6e9f4, 0xc3dff0, 0xe6f3fa];
  for (let i = 0; i < 26; i++) { const x = (i % 13) / 12 - 0.5, side = i < 13 ? 1 : -1, h = 1.5 + r() * 0.8, far = (0.5 + r() * 0.55) * side; S.tube([[x * 0.38, 0.06, 0], [x * 0.5, h * 0.55, far * 0.16], [x * 0.6, h * 0.92, far * 0.42], [x * 0.66, h, far * 0.62], [x * 0.7, h * 0.86, far * 0.85], [x * 0.74, h * 0.3, far * 1.12], [x * 0.75, 0.0, far * 1.18]], [0.035, 0.022, 0.017, 0.016, 0.015, 0.02, 0.05], 5, ICE[i % 3], M.GLOSS); for (let k = 0; k < 3; k++) { const u = 0.6 + k * 0.17; S.tube([[x * 0.68, h * (1.04 - k * 0.09), far * u], [x * 0.68, h * (1.04 - k * 0.09) - 0.12 - r() * 0.3, far * u]], [0.011, 0.002], 4, ICE[(i + k) % 3], M.GLOSS); } }
  S.ball(0, 0, 0, 0.7, 0.09, 1.1, 14, 0xe3f0f8, 0, 0.05, 1);
};

// --------------------------------------------------- in somebody's hand --
/** In the frame of a hand: along -y, the thumb toward +x, the right palm looks along -z. */
const tin = (c: number): Draw => (S) => { const y = -0.078, z = -0.04; S.tube([[-0.055, y, z], [-0.05, y, z], [0.055, y, z], [0.062, y, z]], [0.027, 0.032, 0.032, 0.026], 12, c, M.GLOSS); S.tube([[0.062, y, z], [0.064, y, z]], [0.026, 0.026], 10, 0xd3d8db, M.GLOSS); };
const mug = (c: number): Draw => (S) => { const y = -0.082, z = -0.045; S.tube([[-0.05, y, z], [0.055, y, z]], [0.034, 0.041], 12, c); S.tube([[0.046, y, z], [0.05, y, z]], [0.034, 0.034], 10, 0x3a2114); };
/** Five cards spread in the left hand. */
const fan: Draw = (S) => { for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.2, c = cos(a), s = sin(a), z = 0.03 + i * 0.0016, p = (x: number, y: number) => [0.005 + x * c - y * s, -0.075 - (x * s + y * c), z]; S.quad(p(-0.031, 0.0), p(0.031, 0.0), p(0.031, 0.092), p(-0.031, 0.092), i % 2 ? WHITE : 0xe9e4d6, 0, true); S.quad(p(-0.02, 0.07).map((q, k) => (k === 2 ? q + 0.001 : q)), p(-0.01, 0.07).map((q, k) => (k === 2 ? q + 0.001 : q)), p(-0.01, 0.084).map((q, k) => (k === 2 ? q + 0.001 : q)), p(-0.02, 0.084).map((q, k) => (k === 2 ? q + 0.001 : q)), i % 2 ? 0xb5282c : 0x26282c, 0, true); } };
const tongs: Draw = (S) => { const z = -0.03; for (const s of [1, -1]) S.tube([[0.0, 0.05, z], [0.006 * s, -0.08, z + s * 0.012], [0.012 * s, -0.25, z + s * 0.02], [0.004 * s, -0.34, z + s * 0.008]], [[0.006, 0.003], [0.009, 0.003], [0.008, 0.003], [0.012, 0.003]], 6, STEEL, M.GLOSS); };
const fork: Draw = (S) => { S.tube([[0.02, -0.03, -0.03], [0.012, -0.09, -0.034], [0.0, -0.16, -0.02], [-0.004, -0.19, -0.012]], [[0.004, 0.002], [0.003, 0.002], [0.003, 0.002], [0.011, 0.002]], 6, WHITE); };
const paddle: Draw = (S) => { const y = -0.2, z = -0.03; S.tube([[0, y, z - 0.004], [0, y, z], [0, y, z + 0.006]], [0.105, 0.1, 0.075], 16, WHITE); }; // a paper plate as a fan
const sparkler: Draw = (S) => { S.tube([[0.0, -0.06, -0.03], [0.24, -0.09, -0.03]], [0.0025, 0.0025], 5, 0x8a8f93); S.tube([[0.12, -0.075, -0.03], [0.24, -0.09, -0.03]], [0.004, 0.004], 5, 0x4d4a47); };
/** On the knees: a plate with something on it. */
const plate = (n: number): Draw => (S) => { S.tube([[0, 0, 0], [0, 0.004, 0], [0, 0.016, 0]], [0.082, 0.09, 0.115], 18, WHITE); if (n % 2) { S.ball(0.02, 0.035, 0.02, 0.05, 0.026, 0.05, 12, 0xc98a45, 0, 0, 1); S.cyl(0.02, 0.02, 0.018, 0.036, 0.05, 0.05, 12, 0x5b3222); } else { S.tube([[-0.06, 0.026, 0.02], [0.07, 0.026, 0.03]], [0.021, 0.021], 8, 0xd59a50); S.tube([[-0.072, 0.037, 0.02], [0.082, 0.037, 0.03]], [0.013, 0.013], 8, 0xa23c1f, M.GLOSS); } S.ball(-0.02, 0.026, -0.055, 0.038, 0.017, 0.026, 8, n > 1 ? 0xf0e3b0 : 0x8fb35a); };
/** What a very large person has in front, and who sleeps on it. In the frame of the chest: the spine runs along +y, +x is ahead. */
const baby = (shirt: number): Draw => (S) => {
  S.ball(0.085, -0.13, 0, 0.175, 0.225, 0.215, 18, shirt, M.FABRIC);
  const o = [0.245, 0.0, 0.0], c = 0xf0dc8c, skin = 0xd9a684; S.tube([[o[0] - 0.015, o[1] - 0.17, 0.0], [o[0] + 0.015, o[1] - 0.13, 0], [o[0] + 0.02, o[1] - 0.03, 0], [o[0] - 0.005, o[1] + 0.06, 0]], [[0.05, 0.045], [0.075, 0.062], [0.07, 0.055], [0.04, 0.035]], 10, c, M.FABRIC);
  S.ball(o[0] - 0.004, o[1] + 0.115, 0.012, 0.062, 0.066, 0.06, 12, skin); S.ball(o[0] + 0.012, o[1] + 0.13, 0.012, 0.055, 0.056, 0.057, 10, 0x6b4a30);
  for (const s of [1, -1]) { S.tube([[o[0], o[1] + 0.03, s * 0.055], [o[0] - 0.02, o[1] + 0.02, s * 0.1], [o[0] - 0.035, o[1] + 0.07, s * 0.115]], [0.024, 0.021, 0.018], 7, c, M.FABRIC); S.ball(o[0] - 0.037, o[1] + 0.088, s * 0.116, 0.018, 0.02, 0.017, 6, skin); S.tube([[o[0], o[1] - 0.14, s * 0.05], [o[0] - 0.035, o[1] - 0.15, s * 0.115], [o[0] - 0.03, o[1] - 0.215, s * 0.12]], [0.034, 0.03, 0.022], 7, c, M.FABRIC); S.ball(o[0] - 0.026, o[1] - 0.235, s * 0.12, 0.022, 0.018, 0.018, 6, skin); }
};
/** A hat that has slid over somebody's face, in the frame of the head. */
const hatOn: Draw = (S) => { S.tube([[0.085, 0.09, 0], [0.095, 0.092, 0], [0.105, 0.094, 0]], [[0.19, 0.2], [0.195, 0.205], [0.185, 0.195]], 18, PALE, M.FABRIC); S.tube([[0.1, 0.09, 0], [0.16, 0.1, 0], [0.19, 0.105, 0]], [[0.105, 0.105], [0.098, 0.098], [0.07, 0.07]], 14, 0xd0b888, M.FABRIC); S.tube([[0.108, 0.092, 0], [0.128, 0.095, 0]], [0.108, 0.105], 14, 0x7a3b2e, 0, false); };

/** Eddie's snow boots, in the frame of a foot: the ankle is the origin. */
const boot: Draw = (S) => { const c = 0x4a5a4a, d = 0x2a2624, y = -0.085; S.tube([[-0.085, y + 0.012, 0], [-0.06, y + 0.012, 0], [0.06, y + 0.012, 0], [0.14, y + 0.012, 0], [0.18, y + 0.014, 0]], [[0.03, 0.014], [0.05, 0.016], [0.055, 0.016], [0.052, 0.016], [0.03, 0.013]], 10, d); S.tube([[-0.075, y + 0.05, 0], [-0.05, y + 0.055, 0], [0.05, y + 0.055, 0], [0.13, y + 0.045, 0], [0.17, y + 0.035, 0]], [[0.032, 0.03], [0.05, 0.046], [0.054, 0.046], [0.05, 0.034], [0.026, 0.02]], 10, c, M.FABRIC); S.tube([[-0.008, y + 0.05, 0], [-0.008, 0.06, 0], [-0.012, 0.17, 0]], [[0.058, 0.055], [0.06, 0.057], [0.066, 0.063]], 12, c, M.FABRIC); S.tube([[-0.012, 0.165, 0], [-0.012, 0.185, 0], [-0.012, 0.2, 0]], [[0.068, 0.066], [0.077, 0.075], [0.066, 0.064]], 12, 0xe8e0cc, M.FABRIC); };

const LIST = {
  kitchen, piano, bar, plank, recliner, ironing, stroller,
  chairA: folding(0x8a5a34), chairB: folding(0x55758a), chairC: folding(0x6d7f57), chairD: folding(0x8a5a34), cooler, grill, radio, deck, table, chalk, sled, rope, bike, sprinkler, fountain, wheelF: wheel, wheelB: wheel,
  plateL: plate(1), plateR: plate(0), plateE: plate(3), paddle, canE: tin(0xc9a24a), canB: tin(0x4a7f9a), mugE: mug(0x3f6f9a), mugB: mug(0xa84a34), mugK: mug(0x5f8a55), mugC: mug(0xd8a53c), fanL: fan, fanR: fan, tongs, forkL: fork, forkR: fork, spark1: sparkler, spark2: sparkler, bootR: boot, bootL: boot, baby: baby(0x7d6a58), hat: hatOn,
} satisfies Record<string, Draw>;
export type Item = keyof typeof LIST;
export const ITEMS = Object.keys(LIST) as Item[];

const V = new THREE.Vector3(), NONE = new THREE.Matrix4().makeScale(0, 0, 0), UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1);
/** All of these in one mesh and one draw call. Each has its own place, and one that is away takes no room. */
export class Things {
  readonly mesh: THREE.Mesh;
  private at = new Map<Item, { a: number; b: number; m: THREE.Matrix4; seen: boolean; dirty: boolean }>();
  private pos: Float32Array; private nrm: Int8Array; private p: THREE.BufferAttribute; private n: THREE.BufferAttribute;
  constructor(private o: { x: number; y: number; z: number }, only: readonly Item[] = ITEMS) {
    const S = new Shape(); for (const k of only) { const a = S.v; (LIST[k] as Draw)(S); this.at.set(k, { a, b: S.v, m: NONE.clone(), seen: false, dirty: true }); }
    this.mesh = solid(S, true); this.mesh.name = 'july-things'; this.mesh.position.set(o.x, o.y, o.z); this.mesh.frustumCulled = false;
    this.p = this.mesh.geometry.getAttribute('position') as THREE.BufferAttribute; this.n = this.mesh.geometry.getAttribute('normal') as THREE.BufferAttribute; this.p.setUsage(THREE.DynamicDrawUsage); this.n.setUsage(THREE.DynamicDrawUsage);
    this.pos = (this.p.array as Float32Array).slice(); this.nrm = (this.n.array as Int8Array).slice(); this.flush();
  }
  /** In the world. */
  set(k: Item, m: THREE.Matrix4) { const e = this.at.get(k); if (!e || (e.seen && e.m.equals(m))) return; e.m.copy(m); e.seen = e.dirty = true; }
  private m = new THREE.Matrix4();
  put(k: Item, x: number, y: number, z: number, a = 0, s = 1) { this.set(k, this.m.compose(V.set(x, y, z), Q.setFromAxisAngle(UP, a), ONE.setScalar(s))); ONE.setScalar(1); }
  hide(k: Item) { const e = this.at.get(k); if (e?.seen) { e.seen = false; e.dirty = true; } }
  shows(k: Item) { return !!this.at.get(k)?.seen; }
  where(k: Item) { return this.at.get(k)!.m; }
  /** Once a frame, after everything has its place. Only what has moved is worked out and sent. */
  flush() {
    let any = false; const P = this.p.array as Float32Array, N = this.n.array as Int8Array, { x: ox, y: oy, z: oz } = this.o;
    for (const e of this.at.values()) {
      if (!e.dirty) continue; any = true; e.dirty = false;
      this.p.addUpdateRange(e.a * 3, (e.b - e.a) * 3); // they are taken away when they have been sent
      if (!e.seen) { P.fill(0, e.a * 3, e.b * 3); continue; }
      this.n.addUpdateRange(e.a * 4, (e.b - e.a) * 4);
      const q = e.m.elements, s = 1 / (Math.hypot(q[0], q[1], q[2]) || 1);
      for (let i = e.a; i < e.b; i++) {
        const x = this.pos[i * 3], y = this.pos[i * 3 + 1], z = this.pos[i * 3 + 2], u = this.nrm[i * 4] * s, v = this.nrm[i * 4 + 1] * s, w = this.nrm[i * 4 + 2] * s;
        P[i * 3] = q[0] * x + q[4] * y + q[8] * z + q[12] - ox; P[i * 3 + 1] = q[1] * x + q[5] * y + q[9] * z + q[13] - oy; P[i * 3 + 2] = q[2] * x + q[6] * y + q[10] * z + q[14] - oz;
        N[i * 4] = q[0] * u + q[4] * v + q[8] * w; N[i * 4 + 1] = q[1] * u + q[5] * v + q[9] * w; N[i * 4 + 2] = q[2] * u + q[6] * v + q[10] * w;
      }
    }
    if (!any) return;
    for (const a of [this.p, this.n]) { a.needsUpdate = true; if (a.updateRanges.length > 120) { a.clearUpdateRanges(); a.addUpdateRange(0, a.array.length); } } // nobody has looked for a while
  }
}
