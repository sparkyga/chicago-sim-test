import earcut from 'earcut';
import { M } from '../../game/art';
import type { Builder } from '../../game/builder';
import type { Shape } from '../../world/build/shape';
import { ART, type Prints } from './art';
import { alongX, alongZ, type Hole, type Masonry } from './walls';

/** The two gable ends of the Lion House, after photos: a gable of dark glazed bricks in a light grid, animals in brick relief on both sides of a
 *  deep round arch, a red string course, a stone band with the name, and under the vault a glass porch with three pairs of doors. */
export interface Ends {
  /** Floor of the hall, middle of the front along z, and its two edges. */
  F: number; RZ: number; zs: number; ze: number;
  /** The arch, and how far the porch reaches into the house. */
  gate: Hole; deep: number;
  /** Height of the wall's top at a place along z. */
  top: (z: number) => number; brick: number;
}
interface House { B: Builder; S: Shape; glass: Shape; m: Masonry; prints: Prints }
type P2 = [number, number];

const CLAY = 0xb0543a, STONE = 0xc9bfab, MINT = 0xb4cbbc, DARK = 0x23272a, RELIEF = 0xb27a5e, PALE = 0xd9e6dc, JOINT = 0xb9a98f, GLAZE = [0x40343a, 0x59403a, 0x4a3a35, 0x6a4a3f, 0x3c3a40, 0x52443f], BRICKS = [0xa66b53, 0x9a6049, 0xb0765c], TAN = [0xd49a5c, 0xc4854a, 0xdfae72, 0xb97a45];
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Outlines of the animals, in metres, looking to the right. */
const LYING: P2[] = [[0, 0], [2.55, 0], [2.55, 0.2], [2.2, 0.27], [2.12, 0.55], [2.2, 0.9], [2.42, 1.02], [2.46, 1.2], [2.32, 1.32], [2.22, 1.5], [1.95, 1.62], [1.65, 1.52], [1.5, 1.25], [1.3, 0.98], [0.9, 0.86], [0.45, 0.76], [0.14, 0.55], [0.02, 0.25]];
const LIES: [P2, P2][] = [[[1.72, 0.3], [2.1, 0.24]], [[1.6, 0.05], [1.72, 0.55]], [[1.72, 0.55], [1.62, 0.95]], [[1.62, 0.95], [1.86, 1.2]], [[1.86, 1.2], [1.9, 1.52]], [[0.62, 0.1], [0.8, 0.5]], [[0.8, 0.5], [0.4, 0.7]], [[2, 1.24], [2.3, 1.18]], [[1.1, 0.06], [1.16, 0.84]]];
const PROWL: P2[] = [[2.7, 0.9], [2.65, 1.08], [2.45, 1.25], [2.28, 1.27], [2.1, 1.16], [1.6, 1.1], [1, 1.14], [0.55, 1.06], [0.42, 0.98], [0.2, 0.78], [0.06, 0.4], [0.12, 0.36], [0.28, 0.68], [0.42, 0.8], [0.42, 0.5], [0.48, 0.25], [0.4, 0], [0.7, 0], [0.72, 0.22], [0.8, 0.45], [0.88, 0.2], [0.86, 0], [1.15, 0], [1.1, 0.3], [1.15, 0.52], [1.7, 0.46], [1.72, 0.2], [1.68, 0], [1.96, 0], [1.94, 0.25], [2, 0.45], [2.1, 0.25], [2.14, 0], [2.4, 0], [2.34, 0.3], [2.28, 0.62], [2.4, 0.78], [2.58, 0.78]];
const PROWLS: [P2, P2][] = [[[0.7, 0.62], [0.74, 1.08]], [[1.0, 0.6], [1.02, 1.12]], [[1.3, 0.54], [1.32, 1.1]], [[1.6, 0.52], [1.62, 1.08]], [[1.9, 0.56], [1.92, 1.12]], [[2.18, 0.7], [2.1, 1.14]], [[2.42, 0.94], [2.66, 0.94]]];
const RAMPANT: P2[] = [[0.28, 0], [0.62, 0], [0.56, 0.2], [0.72, 0.45], [0.7, 0.8], [0.55, 1.1], [0.5, 1.35], [0.36, 1.55], [0.16, 1.5], [0.12, 1.32], [0.26, 1.22], [0.28, 1.05], [0.02, 1], [0, 0.88], [0.26, 0.85], [0.34, 0.55], [0.24, 0.3]], TAIL: P2[] = [[0.72, 0.3], [0.86, 0.5], [0.84, 0.85], [0.78, 0.85], [0.78, 0.52], [0.66, 0.36]];

/** `H` is the house. The small work throws no shadows and is only drawn for people nearby: `A` takes that of the gable, seen from in front of it,
 *  and `N` that of the porch, which also shows from inside. */
export function lionFront(H: House, A: House, N: House, x: number, dir: 1 | -1, e: Ends) {
  let S = A.S;
  const { B, m } = H, W = H.S, { F, RZ, gate, deep, brick } = e, P = dir < 0 ? alongZ() : alongZ(true), r = gate.r, spring = gate.spring;
  // From here on: u to the right as one looks at the front, y up, d out of the wall.
  const at = (u: number, y: number, d: number) => [x + dir * d, y, RZ - dir * u], uL = dir < 0 ? e.zs - RZ : RZ - e.ze, uR = dir < 0 ? e.ze - RZ : RZ - e.zs, top = (u: number) => e.top(RZ - dir * u);
  const face = (u0: number, y0: number, u1: number, y1: number, d: number, c: number, code = 0) => S.quad(at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d), c, code);
  /** Block on the wall, from d0 out to d1. */
  const bar = (u0: number, y0: number, u1: number, y1: number, d0: number, d1: number, c: number, code = 0, S = W) => {
    S.quad(at(u0, y0, d1), at(u1, y0, d1), at(u1, y1, d1), at(u0, y1, d1), c, code); S.quad(at(u0, y1, d1), at(u1, y1, d1), at(u1, y1, d0), at(u0, y1, d0), c, code); S.quad(at(u0, y0, d0), at(u1, y0, d0), at(u1, y0, d1), at(u0, y0, d1), c, code);
    S.quad(at(u0, y0, d0), at(u0, y0, d1), at(u0, y1, d1), at(u0, y1, d0), c, code); S.quad(at(u1, y0, d1), at(u1, y0, d0), at(u1, y1, d0), at(u1, y1, d1), c, code);
  };
  /** Outline standing out of the wall. */
  const relief = (ring: P2[], u: number, y: number, k: number, flip: boolean, d0: number, d1: number, c: number) => {
    const R = ring.map(([a, b]): P2 => [u + (flip ? -a : a) * k, y + b * k]), T = earcut(R.flat());
    for (let i = 0; i < T.length; i += 3) { const [a, b, q] = [R[T[i]], R[T[i + 1]], R[T[i + 2]]], w = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0, [A, C, D] = (w ? [a, b, q] : [a, q, b]).map(([s, t]) => at(s, t, d1)); S.tri(A, C, D, c, M.BRICK); }
    const ccw = R.reduce((s, [a, b], i) => { const [p, q] = R[(i + 1) % R.length]; return s + a * q - p * b; }, 0) > 0;
    R.forEach((a, i) => { const [p, q] = ccw ? [a, R[(i + 1) % R.length]] : [R[(i + 1) % R.length], a]; S.quad(at(p[0], p[1], d0), at(q[0], q[1], d0), at(q[0], q[1], d1), at(p[0], p[1], d1), 0x8a5742); });
  };
  const line = (a: P2, b: P2, d: number, w: number, c: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * w, ny = ((b[0] - a[0]) / l) * w; S.quad(at(a[0] - nx, a[1] - ny, d), at(b[0] - nx, b[1] - ny, d), at(b[0] + nx, b[1] + ny, d), at(a[0] + nx, a[1] + ny, d), c, 0, true); };

  // ---------------------------------------------------------------- the wall
  m.face(P, x, e.zs, e.ze, 4.8, e.top, [gate], brick, M.BRICK, [RZ]);
  const BAND = spring + 0.42, SHELF = BAND + 0.72, IN = 6.35, slope = (u: number) => top(u) - 1.42;
  // The grid: a light ground, and on it square bricks with a dark glaze. What sticks out over its edges lies under the parts in front.
  m.face(P, x + dir * 0.015, RZ - IN, RZ + IN, SHELF - 0.7, (z) => e.top(z) - 1.32, [gate], 0x5d4a42, 0, [RZ]); A.m.face(P, x + dir * 0.024, RZ - IN, RZ + IN, SHELF - 0.7, (z) => e.top(z) - 1.32, [gate], JOINT, 0, [RZ]);
  const CELL = 0.365, ring = r + 0.9;
  for (let i = -18; i < 18; i++) for (let y = SHELF - 0.72, j = 0; y < 19.4; y += CELL, j++) {
    const a = i * CELL, b = a + CELL, c = (a + b) / 2; if (b > IN + 0.1 || a < -IN - 0.1) continue;
    if (Math.min(slope(a), slope(b)) + 0.42 < y + CELL || Math.min(...[a, b].flatMap((u) => [y, y + CELL].map((v) => (v < spring ? Math.abs(u) : Math.hypot(u, v - spring))))) < r + 0.3) continue;
    face(a + 0.022, y + 0.022, b - 0.022, y + CELL - 0.022, 0.036, GLAZE[Math.floor(rnd(c * 7.3 + j * 3.1 + x) * 6)]);
  }
  // Brick band under the slopes, with a row of pale diamonds.
  for (const s of [-1, 1]) {
    const E = s < 0 ? uL : uR, q = [[0, -1.42], [E, -1.42], [E, -0.02], [0, -0.02]].map(([u, k]) => at(u, top(u) + k, 0.1)); if (s > 0) W.quad(q[0], q[1], q[2], q[3], brick, M.BRICK); else W.quad(q[1], q[0], q[3], q[2], brick, M.BRICK);
    const w = [[0, -1.42], [E, -1.42]].map(([u, k]) => [at(u, top(u) + k, 0.1), at(u, top(u) + k, 0)]); S.quad(w[0][0], w[1][0], w[1][1], w[0][1], 0x7f4d3b, 0, true);
    for (let u = 0.55; u < Math.abs(E) - 1.3; u += 0.93) { const U = s * u, Y = top(U) - 0.72, h = 0.155; S.quad(at(U, Y - h, 0.115), at(U + h, Y, 0.115), at(U, Y + h, 0.115), at(U - h, Y, 0.115), PALE, M.GLOSS); }
    line([0, top(0) - 1.36], [E, top(E) - 1.36], 0.112, 0.05, 0x7a4635); line([0, top(0) - 0.24], [E, top(E) - 0.24], 0.112, 0.05, 0x7a4635);
    // Coping of red tiles, with short level ends.
    const O = E + s * 0.32, k = (u: number, h: number, d: number) => at(u, top(Math.abs(u) > Math.abs(E) - 0.9 ? E - s * 0.9 : u) + h, d);
    const S1 = E - s * 0.9; for (const [ua, ub] of [[0, S1], [S1, O]]) { const f = (h0: number, d0: number, h1: number, d1: number, c: number, code: number) => { const v = [k(ua, h0, d0), k(ub, h0, d0), k(ub, h1, d1), k(ua, h1, d1)]; if (s > 0) W.quad(v[0], v[1], v[2], v[3], c, code); else W.quad(v[1], v[0], v[3], v[2], c, code); }; f(-0.02, 0.34, 0.2, 0.34, CLAY, 0); f(0.2, 0.34, 0.34, -0.12, CLAY, M.SHINGLE); f(0.34, -0.12, 0.14, -0.74, CLAY, M.SHINGLE); f(-0.02, 0, -0.02, 0.34, 0x8d4631, 0); f(0.14, -0.74, -0.08, -0.74, CLAY, 0); f(-0.08, -0.74, -0.08, -0.6, 0x8d4631, 0); }
    W.quad(k(E, -0.05, 0.33), k(O, -0.05, 0.33), k(O, -0.09, -0.73), k(E, -0.09, -0.73), 0x8d4631, 0, true);
    { const v = [k(O, -0.02, 0.34), k(O, 0.2, 0.34), k(O, 0.34, -0.12), k(O, 0.14, -0.74), k(O, -0.08, -0.74)]; for (let i = 1; i < 4; i++) W.quad(v[0], v[i], v[i + 1], v[i + 1], CLAY, 0, true); }
    W.quad(at(E, top(E) - 0.1, -0.6), at(S1, top(S1) - 0.1, -0.6), at(S1, top(S1), -0.6), at(E, top(S1), -0.6), brick, M.BRICK, true);
    for (let u = 0.45; u < Math.abs(S1); u += 0.62) { const U = s * u, Y = top(U); bar(U - 0.07, Y - 0.2, U + 0.07, Y, 0.1, 0.27, 0x8d4631, 0, S); } // the ends of the tiles' brackets
  }
  // Corner piers, plinth of limestone, string course, and the shelf the animals stand on.
  for (const s of [-1, 1]) {
    const E = s < 0 ? uL : uR, I = E - s * 1.12, lo = Math.min(E, I), hi = Math.max(E, I), a = s < 0 ? E - 0.12 : r, b = s < 0 ? -r : E + 0.12;
    bar(lo, BAND + 0.2, hi, top(E - s * 0.9) - 0.03, 0, 0.15, brick, M.BRICK); { const h = 0.155, U = (lo + hi) / 2, Y = top(E - s * 0.9) - 0.7; S.quad(at(U, Y - h, 0.16), at(U + h, Y, 0.16), at(U, Y + h, 0.16), at(U - h, Y, 0.16), PALE, M.GLOSS); }
    bar(a, 4.8, b, F + 0.1, 0, 0.24, STONE, M.STONE); bar(a, F + 0.1, b, F + 0.22, 0, 0.31, 0xd8cfbd, M.STONE);
    bar(a, BAND, b, BAND + 0.2, 0, 0.34, CLAY); bar(a, BAND + 0.2, b, BAND + 0.3, 0, 0.26, 0x9a4a35); for (let u = a + 0.5; u < b - 0.2; u += 1.36) bar(u - 0.11, BAND - 0.02, u + 0.11, BAND + 0.22, 0.3, 0.42, CLAY, 0, S);
    const c0 = s < 0 ? -IN - 0.2 : r + 0.4, c1 = s < 0 ? -r - 0.4 : IN + 0.2; bar(c0, BAND + 0.3, c1, SHELF, 0, 0.11, brick, M.BRICK); bar(c0, SHELF, c1, SHELF + 0.07, 0, 0.18, RELIEF);
    for (let u = c0 + 0.08; u < c1; u += 0.17) line([u, BAND + 0.34], [u, SHELF - 0.03], 0.118, 0.012, 0x6f4334);
  }
  // Animals: lying lions in the west, tigers on the prowl in the east, both looking at the arch.
  for (const s of [-1, 1]) { const [o, L, k] = dir < 0 ? [LYING, LIES, 1] as const : [PROWL, PROWLS, 0.98] as const, u = s * 6.42, Y = SHELF + 0.07; relief(o as P2[], u, Y, k, s > 0, 0.03, 0.17, RELIEF); for (const [a, b] of L) line([u - s * a[0] * k, Y + a[1] * k], [u - s * b[0] * k, Y + b[1] * k], 0.178, 0.018, 0x7a4a39); }
  const key = spring + ring; bar(-0.62, key - 0.35, 0.62, key + 0.3, 0, 0.26, brick, M.BRICK); bar(-0.8, key + 0.3, 0.8, key + 0.4, 0, 0.3, RELIEF);
  for (const u of [-0.36, 0, 0.36]) S.quad(at(u, key - 0.16, 0.27), at(u + 0.14, key - 0.02, 0.27), at(u, key + 0.12, 0.27), at(u - 0.14, key - 0.02, 0.27), PALE, M.GLOSS);
  const room = Math.min(1, (slope(0.7) - key - 0.42) / 1.5); for (const f of [false, true]) { relief(RAMPANT, f ? -0.05 : 0.05, key + 0.4, room, f, 0.03, 0.16, RELIEF); relief(TAIL, f ? -0.05 : 0.05, key + 0.4, room, f, 0.03, 0.12, RELIEF); }

  // The arch: rings of bricks set on edge, each a shade of its own.
  const Q = 30, pt = (i: number, R: number, d: number) => { const a = (i / Q) * Math.PI; return at(-Math.cos(a) * R, spring + Math.sin(a) * R, d); };
  const hoop = (R0: number, R1: number, d: number, seed: number) => {
    for (let i = 0; i < Q; i++) { S.quad(pt(i, R0, d), pt(i, R1, d), pt(i + 1, R1, d), pt(i + 1, R0, d), BRICKS[Math.floor(rnd(i * 3.7 + seed) * 3)], M.BRICK, true); S.quad(pt(i, R1, d), pt(i, R1, 0), pt(i + 1, R1, 0), pt(i + 1, R1, d), 0x7f4d3b, 0, true); }
    for (const s of [-1, 1]) { const a = Math.min(s * R0, s * R1), b = Math.max(s * R0, s * R1); bar(a, F + 0.22, b, spring, 0, d, brick, M.BRICK, S); }
  };
  m.band(P, x, dir * 0.05, gate, 0.85, 0x9a6049, M.BRICK);
  hoop(r, r + 0.3, 0.07, 1); hoop(r + 0.3, r + 0.8, 0.13, 7); hoop(r + 0.8, ring, 0.19, 13);

  // The name on a band of stone, right of the arch.
  { const a = r + 0.95, b = uR - 0.35, h = 0.5, y = 10.05, w = b - a - 0.2; bar(a, y, b, y + h, 0, 0.2, 0xb9b3a4, M.CONCRETE); A.prints.add(S.v, 'lionhouse', 0.24, 0.76); S.quad(at(a + 0.1, y + 0.08, 0.208), at(a + 0.1 + w, y + 0.08, 0.208), at(a + 0.1 + w, y + h - 0.08, 0.208), at(a + 0.1, y + h - 0.08, 0.208), 0xffffff, ART); }

  // ---------------------------------------------------------------- the porch
  S = N.S;
  // Vault of tan tiles in herringbone: rows of slanting bricks, every other row the other way.
  const rows = Math.round(deep / 0.3), K = 58, vz = (t: number, d: number) => { const a = Math.max(0, Math.min(1, t)) * Math.PI; return at(-Math.cos(a) * r, spring + Math.sin(a) * r, d); };
  for (let j = 0; j < rows; j++) for (let i = -1; i < K; i++) { const s = j % 2 ? 1 : 0, t = (n: number, w: number) => (n + (s ? w : 1 - w)) / K, d0 = (-deep * j) / rows, d1 = (-deep * (j + 1)) / rows, c = TAN[Math.floor(rnd(i * 5.1 + j * 11.3) * 4)]; S.quad(vz(t(i, 0), d0), vz(t(i + 0.93, 0), d0), vz(t(i + 0.93, 1), d1), vz(t(i, 1), d1), c, 0, true); }
  for (let i = 0; i < 14; i++) { const a = i / 14, b = (i + 1) / 14, w = (t: number, d: number) => { const q = t * Math.PI; return at(-Math.cos(q) * (r + 0.05), spring + Math.sin(q) * (r + 0.05), d); }; W.quad(w(a, 0), w(b, 0), w(b, -deep), w(a, -deep), 0xa87a48, 0, true); }
  for (const s of [-1, 1]) { const q = [at(s * r, F, 0), at(s * r, F, -deep), at(s * r, spring, -deep), at(s * r, spring, 0)]; if (s > 0) W.quad(q[1], q[0], q[3], q[2], brick, M.BRICK); else W.quad(q[0], q[1], q[2], q[3], brick, M.BRICK); }
  // The window above the porch: an arch within an arch, with bars like rays between the two.
  const w0 = -deep + 0.02, roof = F + 3.72, fan: Hole = { ...gate, sill: roof }; m.fill(P, x + dir * w0, fan, 0xffffff, 0, H.glass);
  const V = (u: number, y: number) => at(u, y, w0 + 0.05), arc = (R: number, w: number, n = 18) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, b = ((i + 1) / n) * Math.PI; S.beam(V(-Math.cos(a) * R, spring + Math.sin(a) * R), V(-Math.cos(b) * R, spring + Math.sin(b) * R), w, MINT); } };
  arc(r - 0.08, 0.18); arc(r * 0.52, 0.12, 12); arc(r * 0.76, 0.045, 14); for (const a of [30, 60, 90, 120, 150]) { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); S.beam(V(c * r * 0.52, spring + s * r * 0.52), V(c * (r - 0.08), spring + s * (r - 0.08)), 0.09, MINT); }
  for (const u of [-r + 0.08, -r * 0.52, 0, r * 0.52, r - 0.08]) S.beam(V(u, roof), V(u, spring + (Math.abs(u) < r * 0.4 ? r * 0.52 : 0)), Math.abs(u) < 0.1 ? 0.07 : 0.12, MINT); for (const y of [spring, (roof + spring) / 2]) S.beam(V(-r + 0.05, y), V(r - 0.05, y), y === spring ? 0.1 : 0.05, MINT); for (const u of [-0.75, -0.25, 0.25, 0.75]) S.beam(V(u * r * 0.7, roof), V(u * r * 0.7, spring), 0.035, MINT);
  // Glass porch: pale frame with a cornice and little shells on it, lights above the doors, and six leaves that stand open.
  const f0 = -0.42; for (const u of [-r + 0.1, -r / 3, r / 3, r - 0.1]) bar(u - 0.1, F, u + 0.1, F + 3.3, f0 - 0.16, f0, MINT); bar(-r, F + 2.45, r, F + 2.62, f0 - 0.14, f0 + 0.02, MINT); bar(-r, F + 3.26, r, F + 3.56, f0 - 0.2, f0 + 0.06, MINT); bar(-r, F + 3.56, r, F + 3.68, f0 - 0.2, f0 + 0.18, 0xcfe0d4);
  for (let u = -r + 0.35; u < r; u += 0.485) S.ball(...(at(u, F + 3.74, f0 + 0.08) as [number, number, number]), 0.09, 0.1, 0.09, 6, 0xcfe0d4);
  for (const [a, b] of [[-r + 0.2, -r / 3 - 0.1], [-r / 3 + 0.1, r / 3 - 0.1], [r / 3 + 0.1, r - 0.2]]) { H.glass.quad(at(a, F + 2.62, f0 - 0.08), at(b, F + 2.62, f0 - 0.08), at(b, F + 3.26, f0 - 0.08), at(a, F + 3.26, f0 - 0.08), 0xffffff); }
  W.quad(at(-r, F + 3.68, f0 + 0.1), at(r, F + 3.68, f0 + 0.1), at(r, F + 3.68, -deep), at(-r, F + 3.68, -deep), 0x8f938c, M.CONCRETE); W.quad(at(-r, F + 3.3, -deep), at(r, F + 3.3, -deep), at(r, F + 3.3, f0), at(-r, F + 3.3, f0), 0xd9d3c4);
  const L = 0.92, leaf = (u: number, s: number) => { // a leaf that has swung out, hinged at u
    const A = 1.52, q = (t: number, y: number, k: number) => at(u + s * (Math.cos(A) * t) + k * 0.02 * Math.sin(A), y, f0 + 0.05 + Math.sin(A) * t), y0 = F + 0.03;
    for (const [t0, t1, a, b] of [[0, 0.08, 0, 2.38], [L - 0.08, L, 0, 2.38], [0.08, L - 0.08, 0, 0.22], [0.08, L - 0.08, 2.28, 2.38], [0.08, L - 0.08, 0.98, 1.05]]) for (const k of [-1, 1]) S.quad(q(t0, y0 + a, k), q(t1, y0 + a, k), q(t1, y0 + b, k), q(t0, y0 + b, k), DARK, 0, true);
    H.glass.quad(q(0.08, y0 + 0.22, 0), q(L - 0.08, y0 + 0.22, 0), q(L - 0.08, y0 + 2.28, 0), q(0.08, y0 + 2.28, 0), 0xffffff);
  };
  for (const [a, b] of [[-r + 0.2, -r / 3 - 0.1], [-r / 3 + 0.1, r / 3 - 0.1], [r / 3 + 0.1, r - 0.2]]) { leaf(a, 1); leaf(b, -1); }
  // Solid are the posts with the leaves folded against them, as narrow as they are, so that nobody is caught between two doors.
  for (const [a, b] of [[-r, -r + 0.24], [-r / 3 - 0.09, -r / 3 + 0.09], [r / 3 - 0.09, r / 3 + 0.09], [r - 0.24, r]]) B.block([[a, f0 - 0.16], [b, f0 - 0.16], [b, f0 + 0.95], [a, f0 + 0.95]].map(([u, d]) => { const p = at(u, 0, d); return [p[0], p[2]]; }), F - 1, F + 2.45);
  // Floor of the porch, and a lantern under the vault.
  W.quad(at(-r, F + 0.006, 0.05), at(r, F + 0.006, 0.05), at(r, F + 0.006, -deep - 0.2), at(-r, F + 0.006, -deep - 0.2), 0xb8ad99, M.STONE);
  { const c = at(0, 0, -0.5) as [number, number, number], y = spring + 1.15; S.beam([c[0], spring + r - 0.02, c[2]], [c[0], y + 0.42, c[2]], 0.025, DARK); S.cyl(c[0], c[2], y + 0.34, y + 0.5, 0.17, 0.04, 6, 0x6d5230, M.GLOSS); S.cyl(c[0], c[2], y - 0.2, y + 0.34, 0.12, 0.15, 6, 0xffdf9e, M.LAMP); S.cyl(c[0], c[2], y - 0.3, y - 0.2, 0.05, 0.13, 6, 0x6d5230, M.GLOSS); }

  // ---------------------------------------------------------------- behind the front
  const inn = x - dir * 0.6;
  for (const z of [e.zs, e.ze]) { const Q = alongX(z === e.zs); m.face(Q, z, Math.min(x, inn), Math.max(x, inn), 4.8, e.top(z) + 0.5, [], brick, M.BRICK); }

  // ---------------------------------------------------------------- steps, with stone blocks and wide bowls of flowers beside them
  B.stairs(x + dir * 1.75, 6.15, RZ, x - dir * 0.05, F, RZ, r * 2, 0xc3b9a6, M.STONE);
  for (const s of [-1, 1]) {
    const c = at(s * (r + 0.86), 0, 1.12), z = c[2], X = c[0]; B.box(X, 6.6, z, 2.2, 1.9, 1.62, STONE, M.STONE); W.box(X, 7.6, z, 2.36, 0.14, 1.78, 0xd8cfbd, M.STONE);
    W.tube([[X, 7.66, z], [X, 7.8, z], [X, 7.98, z], [X, 8.2, z]], [0.3, 0.34, 0.6, 0.72], 11, 0xc98a62, M.CONCRETE); B.post(X, z, 0.6, 7.5, 8.3);

  }
}
