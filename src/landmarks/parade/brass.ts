import { M } from '../../game/art';
import { Shape } from '../../world/build/shape';

/** The instruments, drawn in the frame of the figure that plays them (+x ahead, +y up, +z to the right, feet at 0), with the mouthpiece at its lips. */
export type P3 = [number, number, number];
/** The lips. */
export const LIPS: P3 = [0.132, 1.55, 0];
const BRASS = 0xe2ab3c, PALE = 0xf0c768, SILVER = 0xd5dade, RED = 0xb3202c, WHITE = 0xf4f1e6, NAVY = 0x1c2a4c, BLACK = 0x1d1c1f, WOOD = 0xc99a5e;
const { sin, cos, PI } = Math;

const once = (f: (S: Shape) => void) => { let s: Shape | null = null; return () => { if (!s) { s = new Shape(); f(s); } return s; }; };
/** A round bend from one point to another: `out` is how far its middle bulges. */
const bow = (a: P3, b: P3, out: P3, n = 4): P3[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k = sin(PI * t); return [a[0] + (b[0] - a[0]) * t + out[0] * k, a[1] + (b[1] - a[1]) * t + out[1] * k, a[2] + (b[2] - a[2]) * t + out[2] * k] as P3; });
/** The flare of a bell that looks ahead: open in front, with a dark throat and a bright rim. */
function bell(S: Shape, x0: number, x1: number, y: number, z: number, r0: number, r1: number, rise: number, n: number) {
  const pts: P3[] = [], rad: number[] = [], K = 7;
  for (let i = 0; i <= K; i++) { const t = i / K; pts.push([x0 + (x1 - x0) * (1 - (1 - t) ** 1.25), y + rise * t, z]); rad.push(r0 + (r1 - r0) * t ** 3.1); }
  S.tube(pts, rad, n, BRASS, M.METAL, false);
  // Inside, seen from in front.
  const N = 4, back = pts.slice(-N).reverse().map((p) => [p[0] - 0.001, p[1], p[2]]), inner = rad.slice(-N).reverse().map((r) => r * 0.985);
  S.tube(back, inner, n, PALE, M.METAL, false);
  S.disc(back[N - 1][0], back[N - 1][1], back[N - 1][2], inner[N - 1], n, 0x4a3312, 0, 1);
  S.tube([[pts[K][0] - 0.003, pts[K][1], z], [pts[K][0] + 0.004, pts[K][1], z]], [r1 * 1.012, r1 * 1.012], n, PALE, M.METAL, false);
}

export const trumpet = once((S) => {
  const [x, y] = LIPS;
  S.tube([[x, y, 0], [x + 0.022, y, 0], [x + 0.05, y + 0.001, 0]], [0.0125, 0.0075, 0.0055], 6, SILVER, M.METAL);
  S.tube([[x + 0.05, y, 0], [x + 0.36, y + 0.012, 0], ...bow([x + 0.38, y + 0.012, 0], [x + 0.38, y - 0.066, 0], [0.042, 0, 0]), [x + 0.27, y - 0.068, 0]], [0.0062, 0.0062, 0.0075, 0.0075, 0.0075, 0.0075, 0.0075, 0.0068], 5, BRASS, M.METAL, false);
  S.tube([[x + 0.2, y - 0.066, -0.014], [x + 0.1, y - 0.066, -0.024], ...bow([x + 0.08, y - 0.066, -0.026], [x + 0.08, y + 0.012, -0.03], [-0.045, 0, 0]), [x + 0.2, y + 0.014, -0.03], [x + 0.33, y + 0.018, -0.03]], [0.007, 0.007, 0.0075, 0.0075, 0.0075, 0.0075, 0.0075, 0.0085, 0.0115], 6, BRASS, M.METAL, false);
  bell(S, x + 0.33, x + 0.475, y + 0.018, -0.03, 0.0115, 0.062, 0.003, 12);
  for (let i = 0; i < 3; i++) { const v = x + 0.21 + i * 0.026; S.cyl(v, -0.006, y - 0.1, y + 0.035, 0.0122, 0.0122, 7, i === 1 ? PALE : BRASS, M.METAL); S.cyl(v, -0.006, y + 0.035, y + 0.062, 0.004, 0.004, 4, SILVER, M.METAL, false); S.cyl(v, -0.006, y + 0.06, y + 0.066, 0.0085, 0.0085, 6, WHITE); }
});

/** All of a trombone but the part that slides. */
export const trombone = once((S) => {
  const [x, y] = LIPS, z = -0.165;
  S.tube([[x, y, 0], [x + 0.03, y, 0], [x + 0.07, y, 0]], [0.0155, 0.009, 0.0065], 6, SILVER, M.METAL);
  for (const h of [0, -0.085]) S.tube([[x + 0.07, y + h, 0], [x + 0.74, y + h, 0]], [0.0062, 0.0062], 5, SILVER, M.METAL, false);
  S.tube([[x + 0.055, y + 0.004, 0], [x + 0.055, y - 0.089, 0]], [0.007, 0.007], 5, BRASS, M.METAL, false);
  // Past the cheek to behind the shoulder, round the bow, and back over it to the bell.
  S.tube([[x + 0.08, y - 0.085, 0], [x + 0.02, y - 0.085, -0.03], [x - 0.05, y - 0.08, -0.1], [x - 0.14, y - 0.078, z + 0.01], [-0.24, y - 0.078, z], ...bow([-0.3, y - 0.076, z], [-0.3, y + 0.06, z], [-0.075, 0, 0]), [-0.1, y + 0.064, z], [0.2, y + 0.068, z], [0.34, y + 0.07, z]],
    [0.0075, 0.0078, 0.008, 0.0085, 0.009, 0.0105, 0.0115, 0.012, 0.0125, 0.0135, 0.0155, 0.0185, 0.0235], 7, BRASS, M.METAL, false);
  S.tube([[0.02, y - 0.078, z], [0.02, y + 0.064, z]], [0.005, 0.005], 4, BRASS, M.METAL, false);
  S.tube([[x + 0.055, y - 0.03, 0], [x + 0.03, y + 0.05, z + 0.01]], [0.005, 0.005], 4, BRASS, M.METAL, false);
  bell(S, 0.34, 0.56, y + 0.07, z, 0.0235, 0.108, 0.004, 14);
});
/** The slide, drawn in. */
export const slide = once((S) => {
  const [x, y] = LIPS, a = x + 0.09, b = x + 0.8;
  S.tube([[a, y, 0], [b, y, 0], ...bow([b + 0.01, y, 0], [b + 0.01, y - 0.085, 0], [0.045, 0, 0], 5), [b, y - 0.085, 0], [a, y - 0.085, 0]], Array(10).fill(0.0088), 6, BRASS, M.METAL, false);
  S.tube([[a + 0.012, y + 0.003, 0], [a + 0.012, y - 0.088, 0]], [0.0075, 0.0075], 5, PALE, M.METAL, false);
  S.tube([[a - 0.012, y, 0], [a + 0.012, y, 0]], [0.0125, 0.0125], 6, SILVER, M.METAL); S.tube([[a - 0.012, y - 0.085, 0], [a + 0.012, y - 0.085, 0]], [0.0125, 0.0125], 6, SILVER, M.METAL);
});

/** A point of the ring of the tuba that lies around the body: over the left shoulder and under the right arm. */
export const ring = (a: number): P3 => { const u = cos(a) * 0.3, v = sin(a) * 0.4; return [0.01 + u, 1.125 + v * 0.795, 0.0 - v * 0.607]; };
export const tuba = once((S) => {
  const pts: P3[] = [], r: number[] = [], K = 26, from = 0.55, to = from + PI * 2 + 1.35;
  for (let i = 0; i <= K; i++) { const t = i / K, a = from + (to - from) * t, p = ring(a), out = 1 + 0.09 * t; pts.push([0.01 + (p[0] - 0.01) * out, 1.125 + (p[1] - 1.125) * out, p[2] * out - 0.02 * t]); r.push(0.017 + 0.028 * t); }
  // From behind the shoulder up over the head.
  const e = pts[K]; pts.push([e[0] - 0.06, e[1] + 0.13, -0.265], [-0.235, 1.78, -0.235], [-0.18, 1.94, -0.2], [-0.07, 2.04, -0.17], [0.03, 2.07, -0.155]); r.push(0.048, 0.054, 0.061, 0.068, 0.077);
  S.tube(pts, r, 9, BRASS, M.METAL, false);
  bell(S, 0.03, 0.25, 2.07, -0.155, 0.077, 0.325, 0.012, 20);
  const m = pts[0]; S.tube([m, [m[0] + 0.012, m[1] + 0.07, m[2] + 0.02], [0.245, 1.49, -0.06], [0.185, 1.545, -0.012], [LIPS[0] + 0.02, 1.55, 0]], [0.016, 0.0125, 0.0095, 0.008, 0.0075], 6, BRASS, M.METAL, false);
  S.tube([[LIPS[0], 1.55, 0], [LIPS[0] + 0.03, 1.55, 0]], [0.017, 0.009], 7, SILVER, M.METAL);
  for (let i = 0; i < 3; i++) { const v = 0.335 + 0.004 * i, z = 0.012 + 0.036 * i; S.tube([[v, 1.05, z], [v, 1.19, z]], [0.0165, 0.0165], 7, i === 1 ? PALE : BRASS, M.METAL); S.tube([[v, 1.19, z], [v, 1.222, z]], [0.005, 0.005], 4, SILVER, M.METAL); S.tube([[v, 1.218, z], [v, 1.225, z]], [0.011, 0.011], 6, WHITE); }
});

export const piccolo = once((S) => {
  S.tube([[0.128, 1.546, -0.055], [0.128, 1.543, 0.33]], [0.0095, 0.0088], 7, BLACK, M.GLOSS);
  for (const [z, l] of [[0.055, 0.012], [0.1, 0.05], [0.2, 0.05], [0.3, 0.012], [-0.05, 0.012]]) S.tube([[0.128, 1.5455, z], [0.128, 1.5455, z + l]], [0.0108, 0.0108], 7, SILVER, M.METAL);
});

/** The snare: its middle, and how far its head is tipped to the right. */
export const SNARE = { x: 0.325, y: 0.955, z: -0.03, r: 0.168, tip: 0.13 };
export const snare = once((S) => {
  const { x, y, z, r, tip } = SNARE, at = (h: number): P3 => [x, y - h * cos(tip), z - h * sin(tip)];
  S.tube([at(0.012), at(0.196)], [r, r], 16, RED, M.GLOSS, false);
  S.tube([at(0), at(0.028)], [r + 0.009, r + 0.009], 16, WHITE, M.GLOSS, false); S.tube([at(0.18), at(0.208)], [r + 0.009, r + 0.009], 16, WHITE, M.GLOSS, false);
  S.tube([at(0.0), at(0.004)], [r + 0.008, r + 0.008], 16, 0xfffdf5);  S.tube([at(0.2), at(0.204)], [r + 0.006, r + 0.006], 16, 0xd8d3c4);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, b = a + PI / 8, q = (h: number, w: number): P3 => { const p = at(h); return [p[0] + cos(w) * (r + 0.004), p[1] + sin(w) * (r + 0.004) * sin(tip) * -1, p[2] + sin(w) * (r + 0.004)]; }; S.beam(q(0.02, a), q(0.188, b), 0.006, WHITE); S.beam(q(0.188, b), q(0.02, a + PI / 4), 0.006, WHITE); }
  for (const k of [1, -1]) S.beam([0.1, 1.05, 0.09 * k], [x - r + 0.02, y - 0.03, z + 0.07 * k], 0.012, SILVER, M.METAL); // the frame it hangs from
});
/** A drumstick in the frame of a hand. */
export const stick = once((S) => { S.tube([[-0.07, -0.066, 0], [0.24, -0.075, 0], [0.315, -0.077, 0]], [0.0085, 0.0072, 0.0045], 5, WOOD); S.ball(0.325, -0.077, 0, 0.011, 0.0085, 0.0085, 5, 0xe2bd88); });

export const DRUM = { x: 0.475, y: 1.045, r: 0.34, w: 0.19 };
export const bass = once((S) => {
  const { x, y, r, w } = DRUM; S.cylZ(x, y, 0, r, w * 2, 22, NAVY, M.GLOSS);
  for (const k of [1, -1]) { S.tube([[x, y, k * (w - 0.03)], [x, y, k * (w + 0.012)]], [r + 0.013, r + 0.013], 22, RED, M.GLOSS, false); S.cylZ(x, y, k * (w + 0.002), r - 0.002, 0.012, 22, 0xfbf6e6); }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2, p = (k: number): P3 => [x + cos(a) * (r + 0.004), y + sin(a) * (r + 0.004), k * (w - 0.03)]; S.beam(p(-1), p(1), 0.007, WHITE); }
  for (const k of [1, -1]) S.beam([0.1, 1.24, 0.09 * k], [x - r + 0.03, y + 0.09, 0.1 * k], 0.014, SILVER, M.METAL);
});
export const mallet = once((S) => { S.tube([[-0.05, -0.066, 0], [0.2, -0.07, 0]], [0.009, 0.008], 5, WOOD); S.ball(0.235, -0.07, 0, 0.044, 0.04, 0.04, 8, WHITE, M.FABRIC); });
/** A cymbal in the frame of the hand that holds its strap: `k` is 1 for the right hand. Its hollow side looks to the other one. */
const plate = (k: number) => once((S) => {
  const z = -0.05 * k, n = 20, R = 0.205, y = -0.075, ringAt = (r: number, d: number) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * PI * 2; return [cos(a) * r, y + sin(a) * r, z - d * k]; });
  const rows = [ringAt(0.001, -0.028), ringAt(0.034, -0.02), ringAt(0.05, -0.006), ringAt(0.13, 0.0), ringAt(R, 0.012)];
  for (let j = 1; j < rows.length; j++) for (let i = 0; i < n; i++) { const [a, b, c, d] = [rows[j - 1][i], rows[j - 1][i + 1], rows[j][i + 1], rows[j][i]], tone = j === 3 ? PALE : BRASS; S.quad(a, d, c, b, tone, M.METAL, true); }
  S.tube([[0, y, z + 0.022 * k], [0, y, z + 0.05 * k]], [0.012, 0.018], 5, 0x6b2a22);
});
export const cymbalR = plate(1), cymbalL = plate(-1);

/** What everybody wears: a tall hat with a plume, in the frame of the head, and a white strap across the chest, in the frame of the figure. */
export const shako = once((S) => {
  const lean = -0.012, at = (y: number): P3 => [lean * ((y - 0.13) / 0.2) + 0.008, y, 0];
  S.tube([at(0.135), at(0.15), at(0.33), at(0.345)], [[0.106, 0.117], [0.107, 0.118], [0.112, 0.112], [0.1, 0.1]], 14, NAVY); S.tube([at(0.137), at(0.163)], [[0.109, 0.12], [0.1095, 0.1195]], 14, WHITE, 0, false); S.tube([at(0.315), at(0.347)], [0.1145, 0.114], 14, WHITE, 0, false);
  S.quad([0.1, 0.142, -0.085], [0.178, 0.112, -0.05], [0.178, 0.112, 0.05], [0.1, 0.142, 0.085], BLACK, M.GLOSS, true); // peak
  for (const k of [1, -1]) S.quad([0.1, 0.142, 0.085 * k], [0.178, 0.112, 0.05 * k], [0.13, 0.13, 0.082 * k], [0.1, 0.142, 0.085 * k], BLACK, M.GLOSS, true);
  S.tube([[0.112, 0.235, 0], [0.122, 0.235, 0]], [0.028, 0.026], 6, BRASS, M.METAL); // badge
  S.tube([[0.1, 0.3, 0], [0.106, 0.36, 0], [0.112, 0.43, 0], [0.108, 0.5, 0], [0.095, 0.53, 0]], [0.01, 0.024, 0.031, 0.024, 0.006], 7, WHITE, M.FABRIC); // plume
  S.beam([0.062, 0.14, 0.106], [0.095, 0.0, 0.05], 0.009, BLACK); S.beam([0.062, 0.14, -0.106], [0.095, 0.0, -0.05], 0.009, BLACK); // chin strap
});
export const strap = once((S) => {
  const p: P3[] = [[0.0, 1.378, 0.12], [0.075, 1.335, 0.105], [0.122, 1.24, 0.045], [0.127, 1.13, -0.03], [0.1, 1.035, -0.1], [0.03, 0.985, -0.152], [-0.06, 1.01, -0.128], [-0.115, 1.1, -0.06], [-0.128, 1.22, 0.02], [-0.095, 1.33, 0.09], [0.0, 1.378, 0.12]];
  for (let i = 1; i < p.length; i++) S.beam(p[i - 1], p[i], 0.03, WHITE);
  S.box(0.128, 1.12, -0.022, 0.014, 0.045, 0.045, BRASS, M.METAL);
});

// ----------------------------------------------------------------- lanterns --
/** Paper lanterns: they hang from their top at 0, 0, 0. Lit by themselves at night. */
/** Paper shines by itself at night, and white paper would blind one. */
const dim = (c: number) => [16, 8, 0].reduce((o, k) => o | (Math.round(((c >> k) & 255) * 0.74) << k), 0);
const paper = (S: Shape, c: number) => (pts: number[][], r: (number | [number, number])[], n = 9) => S.tube(pts, r, n, dim(c), M.SIGN);
export const LANTERNS: (() => Shape)[] = [
  once((S) => { // a fish
    S.beam([0, 0, 0], [0, -0.1, 0], 0.005, BLACK); paper(S, 0xff8a3c)([[-0.2, -0.22, 0], [-0.12, -0.22, 0], [0, -0.22, 0], [0.12, -0.22, 0], [0.2, -0.22, 0]], [[0.02, 0.03], [0.05, 0.085], [0.07, 0.125], [0.055, 0.09], [0.02, 0.03]]);
    S.quad([-0.19, -0.22, 0], [-0.33, -0.1, 0], [-0.28, -0.22, 0], [-0.33, -0.34, 0], dim(0xffd05a), M.SIGN, true); S.quad([-0.05, -0.1, 0], [-0.1, -0.02, 0], [0.04, -0.05, 0], [0.06, -0.1, 0], dim(0xffd05a), M.SIGN, true);
    for (const k of [1, -1]) S.ball(0.115, -0.2, 0.052 * k, 0.02, 0.02, 0.012, 5, BLACK);
    for (const x of [-0.07, 0, 0.06]) S.tube([[x, -0.22, 0], [x + 0.006, -0.22, 0]], [[0.074, 0.13], [0.074, 0.13]], 9, dim(0xffe08a), M.SIGN, false);
  }),
  once((S) => { // the moon
    S.beam([0, 0, 0], [0.02, -0.06, 0], 0.005, BLACK); const n = 10, p: number[][] = [], r: [number, number][] = [];
    for (let i = 0; i <= n; i++) { const a = -1.75 + (3.5 * i) / n, k = Math.cos((a / 1.75) * PI / 2); p.push([-0.13 * cos(a) + 0.06, -0.23 + 0.18 * sin(a), 0]); r.push([0.012 + 0.05 * k, 0.008 + 0.062 * k]); }
    paper(S, 0xffe9a0)(p, r, 8);
  }),
  once((S) => { // a hot dog, with everything but ketchup
    S.beam([0, 0, 0], [0, -0.12, 0], 0.005, BLACK); for (const k of [1, -1]) paper(S, 0xf2c27a)([[-0.19, -0.2, 0.045 * k], [-0.14, -0.21, 0.05 * k], [0.14, -0.21, 0.05 * k], [0.19, -0.2, 0.045 * k]], [0.02, 0.055, 0.055, 0.02], 7);
    paper(S, 0xd8452e)([[-0.24, -0.15, 0], [-0.2, -0.165, 0], [0, -0.175, 0], [0.2, -0.165, 0], [0.24, -0.15, 0]], [0.012, 0.043, 0.045, 0.043, 0.012], 8);
    for (let i = 0; i < 9; i++) { const x = -0.17 + i * 0.0425, z = (i % 2 ? 1 : -1) * 0.02; if (i) S.beam([x - 0.0425, -0.127, -z], [x, -0.127, z], 0.014, dim(0xffe23c), M.SIGN); }
  }),
  once((S) => { // a car of the L
    S.beam([0, 0, 0], [0, -0.1, 0], 0.005, BLACK); S.box(0, -0.2, 0, 0.44, 0.17, 0.15, dim(0xe9eef2), M.SIGN); S.box(0, -0.107, 0, 0.42, 0.02, 0.12, dim(0xc3cbd2), M.SIGN); S.box(0, -0.262, 0, 0.444, 0.022, 0.154, dim(0x2f7de0), M.SIGN);
    for (const k of [1, -1]) { for (let i = 0; i < 5; i++) S.box(-0.16 + i * 0.08, -0.175, 0.0765 * k, 0.055, 0.06, 0.004, dim(0xffc95c), M.SIGN); S.box(0.2215 * k, -0.17, 0, 0.004, 0.075, 0.1, dim(0xffc95c), M.SIGN); for (const x of [-0.13, 0.13]) S.cylZ(x, -0.295, 0.06 * k, 0.025, 0.02, 7, BLACK); }
  }),
  once((S) => { // a goose
    S.beam([0, 0, 0], [-0.03, -0.14, 0], 0.005, BLACK); paper(S, 0xcdb48c)([[-0.27, -0.2, 0], [-0.17, -0.235, 0], [-0.03, -0.25, 0], [0.09, -0.235, 0], [0.13, -0.2, 0]], [[0.008, 0.02], [0.07, 0.065], [0.095, 0.1], [0.06, 0.07], [0.03, 0.03]], 8);
    paper(S, 0x3a332e)([[0.1, -0.21, 0], [0.16, -0.14, 0], [0.165, -0.05, 0], [0.18, 0.005, 0]], [0.034, 0.025, 0.022, 0.022], 6); S.ball(0.2, 0.012, 0, 0.042, 0.034, 0.03, 7, dim(0x3a332e), M.SIGN); S.tube([[0.19, -0.003, 0], [0.178, 0.0, 0]], [[0.034, 0.031], [0.034, 0.031]], 7, dim(0xfdf6e4), M.SIGN); S.tube([[0.235, 0.008, 0], [0.275, 0.0, 0]], [0.015, 0.006], 5, BLACK);
    for (const k of [1, -1]) S.quad([0.05, -0.2, 0.075 * k], [-0.24, -0.18, 0.05 * k], [-0.13, -0.27, 0.105 * k], [0.03, -0.27, 0.095 * k], dim(0xa88a60), M.SIGN, true);
  }),
  once((S) => { // a star with six points, as on the flag
    S.beam([0, 0, 0], [0, -0.05, 0], 0.005, BLACK); const c = [0, -0.22, 0], R = 0.17, q = 0.075; for (let i = 0; i < 12; i++) { const p = (j: number) => { const a = PI / 2 + (j * PI) / 6, r = j % 2 ? q * 1.2 : R; return [cos(a) * r, c[1] + sin(a) * r, 0]; }, a = p(i), b = p(i + 1); for (const k of [1, -1]) { const t = [0, c[1], 0.07 * k]; if (k > 0) S.tri(t, a, b, dim(i % 2 ? 0xff4a4a : 0xe8283a), M.SIGN); else S.tri(t, b, a, dim(i % 2 ? 0xff4a4a : 0xe8283a), M.SIGN); } }
  }),
];
/** The stick of a lantern: up from the belt behind the back, and over the hat. Its end is where the lantern hangs. */
export const POLE: P3 = [0.12, 2.36, 0.17];
export const pole = once((S) => { S.tube([[-0.135, 0.98, 0.1], [-0.17, 1.6, 0.14], [-0.15, 2.12, 0.165], [-0.06, 2.32, 0.17], POLE], [0.011, 0.009, 0.007, 0.006, 0.005], 5, WOOD); S.beam([-0.12, 1.02, 0.09], [-0.12, 1.12, 0.1], 0.03, BLACK); });
