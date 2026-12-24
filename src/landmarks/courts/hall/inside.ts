import { M } from '../../../game/art';
import type { Builder } from '../../../game/builder';
import type { Shape } from '../../../world/build/shape';
import { Face, facing, type P3, type Prints, tone, words } from '../../shows/kit';
import { turned, turnedRing } from '../../shows/furniture';
import { painted, type Shades } from './light';
import { lobby } from './lobby';
import { BLOCKS, CREAM, GREEN, HEAD } from './outside';
import { bench, type Bench, BOARD, CLOTH, cloth, CREAMY, DADO, DARKGREEN, dial, FLOOR, lining, STEEL, TIMBER, WOOD } from './parts';
import { BAY, CUT, deck, EAST, FALL, FRAMES, gate, GLOW, IN, LAMPS, LINE, LOW, NETTOP, PASS, RIDGE, ROWS, SIDETOP, SKIRT, VIEW, WEST } from './plan';

/** Where heaters hang, and the benches one can sit on: middle, and the way they look (local x and z). */
export const HEATERS: P3[] = [[18.1, 2.95, 0], [9.6, 2.95, -25.0]];
export const FOUNTAIN: P3 = [17.55, 0.9, IN.z1];
export const BENCHES: Bench[] = [...[-BAY, 0, BAY].map((z) => ({ x: 4.6, z: z + 6.98, dx: 0, dz: -1 })), { x: 2.2, z: -24.98, dx: 0, dz: 1 }, { x: 6.4, z: -24.98, dx: 0, dz: 1 }];
/** Where the parts of a list of corners begin and end. While somebody plays, the camera stands outside, behind the wall. What is between it and the court
 *  is then left out: up to `west` when it stands in the west, from `east` on when it stands in the east. The first and the last part, up to `lo` and
 *  from `hi`, are only there for a tall picture: the far half of the ceiling goes on over the ridge, or one would see the sky above it. */
export interface Cut { lo: number; west: number; east: number; hi: number; all: number }

/** The hall: roof, curtains, lamps and what stands beside the courts. `S` is seen from one side, `T` from both, `V` is netting, `G` glass. Made in small
 *  pieces, a few of them per frame, while the player walks up to the door. */
export function* inside(B: Builder, S: Shape, T: Shape, V: Shape, G: Shape, art: Prints, dark: Shades): Generator<void, { S: Cut; V: Cut; dark: Cut }> {
  beyond(S, dark, -1);
  const lo = S.idx.n, dlo = dark.n;
  half(S, -1);
  // The rail of the back curtain goes with the roof: from behind it would cross the picture.
  S.beam([WEST - 0.04, 3.03, -22.7], [WEST - 0.04, 3.03, 22.9], 0.07, STEEL);
  dark.quad([[WEST, -22.86, 0.4], [WEST + 1.1, -22.86, 0], [WEST + 1.1, 22.86, 0], [WEST, 22.86, 0.4]]);
  const west = S.idx.n, dwest = dark.n;
  yield;
  floors(B, S, dark); walls(S); yield;
  curtains(B, S, T, V, dark); yield;
  lamps(S); strip(B, S, art, dark); yield;
  for (const z of [-BAY, 0, BAY]) { court(B, S, dark, z); yield; }
  const east = S.idx.n, net = V.idx.n, deast = dark.n;
  half(S, 1); yield;
  damen(B, S, V, art, dark); yield;
  yield* lobby(B, S, T, G, art, dark);
  const hi = S.idx.n, dhi = dark.n;
  beyond(S, dark, 1);
  yield* painted(S); yield* painted(T);
  return { S: { lo, west, east, hi, all: S.idx.n }, V: { lo: 0, west: 0, east: net, hi: V.idx.n, all: V.idx.n }, dark: { lo: dlo, west: dwest, east: deast, hi: dhi, all: dark.n } };
}
/** For a tall picture: one half of the ceiling, drawn on past the ridge, and the floor behind the other baseline, drawn on past the wall. */
function beyond(S: Shape, dark: Shades, s: 1 | -1) { const x = (d: number) => RIDGE - s * d, y = (d: number) => deck(RIDGE) + d * FALL, n = 6; for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const a = i * 2.6, b = a + 2.6, z = IN.z0 + (j * (IN.z1 - IN.z0)) / 8, w = z + (IN.z1 - IN.z0) / 8; facing(S, [x(a), y(a), z], [x(b), y(b), z], [x(b), y(b), w], [x(a), y(a), w], [-s * FALL, -1, 0], BOARD, M.BOARDS); } const e = s > 0 ? WEST + 0.03 : EAST - 0.03; facing(S, [e, -0.004, -22.86], [e - s * 9, -0.004, -22.86], [e - s * 9, -0.004, 22.86], [e, -0.004, 22.86], [0, 1, 0], 0x567f63); const w = s > 0 ? WEST : IN.x1; dark.quad([[w, -22.86, dim(w, 5)], [w - s * 9, -22.86, 0.34], [w - s * 9, 22.86, 0.34], [w, 22.86, dim(w, 5)]]); }

/** One side of the roof from below: boards, beams along the hall, and its half of the four frames. */
function half(S: Shape, s: 1 | -1) {
  const end = s > 0 ? IN.x1 : IN.x0, nx = 9, nz = 13, X = (i: number) => (s < 0 && i === 7 ? CUT[1][0] : RIDGE + ((end - RIDGE) * i) / nx), Z = (j: number) => IN.z0 + ((IN.z1 - IN.z0) * j) / nz, down: P3 = [0, -1, 0];
  // In the northwest the outer corner is cut off.
  const nw = (x: number, z: number): P3 => { const lim = CUT[0][1] + ((x - CUT[0][0]) / (CUT[1][0] - CUT[0][0])) * (CUT[1][1] - CUT[0][1]); return [x, deck(x), s < 0 ? Math.max(z, Math.max(lim, IN.z0)) : z]; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) facing(S, nw(X(i), Z(j)), nw(X(i + 1), Z(j)), nw(X(i + 1), Z(j + 1)), nw(X(i), Z(j + 1)), down, BOARD, M.BOARDS);
  for (let d = 1.35; d < 18; d += 2.7) {
    const x = RIDGE + s * d, y = deck(x), w = 0.07, h = 0.3;
    if (Math.abs(x) > Math.abs(end) - 0.4) break;
    for (let j = 0; j < nz; j++) {
      const z0 = nw(x, Z(j))[2], a = z0 > Z(j) ? z0 - 0.14 : z0, b = Z(j + 1), p = (dx: number, dy: number, z: number): P3 => [x + dx, y - dy - s * dx * 0.33, z];
      if (b - a < 0.05) continue;
      facing(S, p(-w, h, a), p(w, h, a), p(w, h, b), p(-w, h, b), down, TIMBER); facing(S, p(-w, 0, a), p(-w, h, a), p(-w, h, b), p(-w, 0, b), [-1, 0, 0], TIMBER); facing(S, p(w, 0, a), p(w, h, a), p(w, h, b), p(w, 0, b), [1, 0, 0], TIMBER);
    }
  }
  // Frames: a post at the wall that widens into the rafter, and the rafter up to the ridge.
  const foot = end - s * 0.42, prof: [d: number, h: number][] = [[0, 0.62], [1.2, 0.5], [4, 0.46], [7.5, 0.5], [11, 0.58], [14, 0.72], [16, 0.95], [Math.abs(foot - RIDGE), 1.35]];
  for (const z of FRAMES) {
    const w = 0.11, x = (i: number) => RIDGE + s * prof[i][0], lo = (i: number) => deck(x(i)) - 0.02 - prof[i][1];
    for (let i = 0; i + 1 < prof.length; i++) {
      const [a, b, p, q] = [x(i), x(i + 1), lo(i), lo(i + 1)];
      for (const e of [1, -1]) facing(S, [a, p, z + e * w], [b, q, z + e * w], [b, deck(b), z + e * w], [a, deck(a), z + e * w], [0, 0, e], WOOD);
      facing(S, [a, p, z - w], [b, q, z - w], [b, q, z + w], [a, p, z + w], down, tone(WOOD, 0.86));
    }
    const n = 3, top = lo(prof.length - 1);
    for (let j = 0; j < n; j++) { const y = (k: number) => (top * k) / n; S.box((foot + end) / 2, (y(j) + y(j + 1)) / 2, z, 0.42, y(1), w * 2, WOOD, 0, `tb${s > 0 ? 'f' : 'k'}`); }
    for (const e of [1, -1]) facing(S, [foot, top, z + e * w], [end, top, z + e * w], [end, deck(end), z + e * w], [foot, deck(foot), z + e * w], [0, 0, e], WOOD);
    S.box((foot + end) / 2 - s * 0.01, 0.17, z, 0.46, 0.34, w * 2 + 0.04, 0x3f4744, 0, 'b');
  }
}

const NET = 0x2f6350;
/** How dark the floor is at a point. */
const dim = (x: number, z: number) => { const e = Math.max(0, Math.abs(x) - 9) / 9, m = Math.abs(Math.abs(((z / BAY) % 1 + 1) % 1 - 0.5) * 2); return 0.04 + 0.2 * e * e + 0.09 * (1 - m); };
const flat = (S: Shape, x0: number, z0: number, x1: number, z1: number, n = 1, k = 1) => { for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, c = z0 + ((z1 - z0) * j) / k, d = z0 + ((z1 - z0) * (j + 1)) / k; S.quad([a, 0, d], [b, 0, d], [b, 0, c], [a, 0, c], FLOOR, M.CONCRETE); } };
/** What one walks on outside the courts. The paving of the courts lies level with it. */
function floors(B: Builder, S: Shape, dark: Shades) {
  flat(S, CUT[1][0], IN.z0, IN.x1, -22.86, 14); flat(S, WEST, 22.85, EAST, IN.z1);
  S.quad([WEST, 0, -22.86], [CUT[1][0], 0, -22.86], [CUT[1][0], 0, IN.z0], [WEST, 0, -22.86], FLOOR, M.CONCRETE);
  flat(S, PASS.x0 - 0.05, IN.z0 - 0.3, PASS.x1 + 0.05, IN.z0);
  B.floors.poly(([[WEST - 0.4, -22.5], [WEST, -22.86], [CUT[1][0], IN.z0], [IN.x1 + 0.1, IN.z0], [IN.x1 + 0.1, IN.z1], [WEST - 0.4, IN.z1]] as [number, number][]).map(([x, z]) => { const p = B.world(x, 0, z); return [p[0], p[2]]; }), B.y, 0.2);
  // The lamps hang between the courts, so it gets darker toward the walls.
  const nx = 18, nz = 26, X = (i: number) => WEST + ((IN.x1 - WEST) * i) / nx, Z = (j: number) => -22.86 + ((IN.z1 + 22.86) * j) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) dark.quad([[X(i), Z(j), dim(X(i), Z(j))], [X(i + 1), Z(j), dim(X(i + 1), Z(j))], [X(i + 1), Z(j + 1), dim(X(i + 1), Z(j + 1))], [X(i), Z(j + 1), dim(X(i), Z(j + 1))]], 0.01, X(i) > EAST - 1 ? 0.25 : 1);
}

function walls(S: Shape) {
  const bands: [number, number, number][] = [[1.15, DADO, M.TILE], [99, CREAMY, M.STONE]];
  // North, with the window and the passage to the lobby; then the cut corner, west and south.
  const N = new Face(S, CUT[1][0], 0, IN.z0, 1, 0), at = (x: number) => x - CUT[1][0];
  lining(N, IN.x1 - CUT[1][0], (u) => deck(CUT[1][0] + u), [{ u0: at(PASS.x0), u1: at(PASS.x1), v0: 0, v1: PASS.h }, { u0: at(VIEW.x0), u1: at(VIEW.x1), v0: VIEW.y0, v1: VIEW.y1 }], bands, 1.9, at(RIDGE));
  const l = Math.hypot(CUT[1][0] - CUT[0][0], CUT[1][1] - CUT[0][1]), rx = (CUT[1][0] - CUT[0][0]) / l;
  lining(new Face(S, CUT[0][0], 0, CUT[0][1], rx, (CUT[1][1] - CUT[0][1]) / l), l, (u) => deck(CUT[0][0] + rx * u), [], bands);
  lining(new Face(S, IN.x0, 2.9, IN.z1, 0, -1), IN.z1 - CUT[0][1], () => deck(IN.x0) - 2.9, [], [[99, CREAMY, M.STONE]]);
  lining(new Face(S, IN.x1, 0, IN.z1, -1, 0), IN.x1 - IN.x0, (u) => deck(IN.x1 - u), [], bands, 1.9, IN.x1 - RIDGE);
  // Somebody painted the way of a ball on both ends of the hall, high up: a lob, a bounce, and gone. Pale, or one would play at it.
  for (const [F, x, s] of [[new Face(S, 0, 0, IN.z0, 1, 0), -11.5, 1], [new Face(S, 0, 0, IN.z1, -1, 0), -11, 1]] as const) {
    const way = (u: number) => (u < 14 ? 4.7 + 3.6 * (1 - ((u - 5.2) / 8.8) ** 2) : 4.7 + 1.5 * (1 - ((u - 18.4) / 4.4) ** 2));
    for (let u = 0.2; u < 20.6; u += 0.86) { const v = way(u); if (v < deck(F.p(x + u * s, 0)[0]) - 0.5) F.disc(x + u * s, v, 0.13, 0.02, 14, 0x6f9a85); }
    F.disc(x + 21.4 * s, way(21.4), 0.42, 0.02, 24, 0xc9bf62); for (const e of [-1, 1]) F.ring(x + 21.4 * s + e * 0.5, way(21.4) - e * 0.12, 0.31, 0.365, 0.02, 0.026, 0xe9e2d1, 0, e < 0 ? -0.13 : 0.37, e < 0 ? 0.13 : 0.63, 8);
  }
  // Timber round the window and the passage.
  for (const [x0, x1, y0, y1] of [[PASS.x0, PASS.x1, 0, PASS.h], [VIEW.x0, VIEW.x1, VIEW.y0, VIEW.y1]]) {
    const w = 0.09, q = (a: number, b: number, c: number, d: number) => { N.bar(at(a), b, at(c), d, -0.28, 0.03, TIMBER); N.back(at(a), b, at(c), d, -0.3, TIMBER); };
    q(x0 - w, y0, x0, y1 + w); q(x1, y0, x1 + w, y1 + w); q(x0, y1, x1, y1 + w); if (y0) q(x0 - w, y0 - w, x1 + w, y0);
  }
  S.box((VIEW.x0 + VIEW.x1) / 2, (VIEW.y0 + VIEW.y1) / 2, IN.z0 - 0.14, 0.05, VIEW.y1 - VIEW.y0, 0.06, TIMBER);
}

function curtains(B: Builder, S: Shape, T: Shape, V: Shape, dark: Shades) {
  // Behind the baselines in the west: heavy cloth, seen only from the front, so that a camera behind it looks through. Its folds stay above the paving, which ends here.
  cloth(S, WEST + 0.095, 22.86, WEST + 0.095, -22.86, 0.03, 3.0, 0.07, 0.62, CLOTH, 5);
  B.block([[IN.x0 - 0.05, -22.45], [WEST - 0.02, -22.86], [WEST - 0.02, IN.z1], [IN.x0 - 0.05, IN.z1]], -0.2, 3.02);
  // Between the courts, and beside the outer ones: a skirt of cloth that no ball gets under, netting above it.
  for (const z of ROWS) {
    const south = z > 22;
    cloth(T, WEST, z, EAST, z, 0.03, SKIRT, 0.007, 1.1, CLOTH, 4);
    const n = 9; for (let i = 0; i < n; i++) { const a = WEST + ((EAST - WEST) * i) / n, b = WEST + ((EAST - WEST) * (i + 1)) / n; V.quad([a, SKIRT - 0.04, z], [b, SKIRT - 0.04, z], [b, SIDETOP, z], [a, SIDETOP, z], NET, 0); }
    S.beam([WEST - 0.3, SIDETOP, z], [EAST + 0.05, SIDETOP, z], 0.022, 0x8c9490);
    S.beam([WEST, SKIRT, z], [EAST, SKIRT, z], 0.03, DARKGREEN);
    if (south) { B.block([[WEST, z - 0.03], [EAST, z - 0.03], [EAST, IN.z1 + 0.1], [WEST, IN.z1 + 0.1]], -0.2, SIDETOP); dark.quad([[WEST, z, 0.36], [EAST, z, 0.36], [EAST, z - 0.8, 0], [WEST, z - 0.8, 0]]); continue; }
    B.fence(WEST - 0.05, z, EAST + 0.05, z, -0.2, SIDETOP);
    for (const e of [1, -1]) dark.quad([[WEST, z, 0.36], [EAST, z, 0.36], [EAST, z + e * 0.8, 0], [WEST, z + e * 0.8, 0]]);
  }
}

/** Rows of lamps over the lines between the courts: green outside, white and bright inside. */
function lamps(S: Shape) {
  for (const r of ROWS) {
    const z = r > 22 ? 22.42 : r, y = GLOW + 0.62;
    S.box(0, y, z, 24.4, 0.07, 0.07, 0x6b736f);
    for (const x of [-11.6, -5.8, 0, 5.8, 11.6]) S.beam([x, y, z], [x, deck(x) - 0.3, z], 0.022, 0x6b736f);
    for (const x of LAMPS) {
      S.beam([x, GLOW + 0.3, z], [x, y, z], 0.03, 0x6b736f);
      S.cyl(x, z, GLOW, GLOW + 0.26, 0.4, 0.11, 12, 0x2f5a49, 0, false); S.cyl(x, z, GLOW + 0.26, GLOW + 0.36, 0.11, 0.08, 8, 0x2f5a49);
      const n = 12, p = (i: number, q: number, h: number): P3 => [x + Math.cos((i / n) * 6.28319) * q, GLOW + h, z + Math.sin((i / n) * 6.28319) * q];
      for (let i = 0; i < n; i++) { S.quad(p(i, 0.4, 0), p(i + 1, 0.4, 0), p(i + 1, 0.2, 0.16), p(i, 0.2, 0.16), 0xfff1d2, M.LIT); S.quad(p(i, 0.2, 0.16), p(i + 1, 0.2, 0.16), p(i + 1, 0, 0.16), p(i, 0, 0.16), 0xfffaf0, M.LIT); }
    }
  }
}

/** Bench, bottle, towel, bag and a basket of balls beside a court, on the side where the racket leans. */
function court(B: Builder, S: Shape, dark: Shades, z: number) {
  const b = BENCHES[1 + Math.round(z / BAY)], k = Math.round(z / BAY) + 1, y = 0.458, towel = [0xf1eee4, 0xe6b84a, 0x9fc3c9][k], bag = [0x8c3d33, 0x35506e, 0x55604a][k];
  bench(B, S, b, dark);
  S.cyl(b.x - 0.62, b.z, y, y + 0.2, 0.036, 0.034, 9, [0x4aa5d8, 0xd8e0e0, 0xc9574a][k], M.GLOSS); S.cyl(b.x - 0.62, b.z, y + 0.2, y + 0.245, 0.02, 0.018, 7, 0x2d3432);
  // The towel hangs over the front.
  S.box(b.x + 0.28, y + 0.012, b.z, 0.34, 0.024, 0.38, towel, M.FABRIC, 'b'); S.box(b.x + 0.28, y - 0.13, b.z - 0.205, 0.34, 0.28, 0.022, towel, M.FABRIC); S.box(b.x + 0.28, y - 0.2, b.z - 0.218, 0.34, 0.035, 0.004, tone(towel, 0.66), M.FABRIC);
  turned(S, b.x - 1.38, 0, b.z + 0.05, 0.25, () => { S.tube([[-0.34, 0.15, 0], [-0.3, 0.16, 0], [0.28, 0.16, 0], [0.33, 0.15, 0]], [[0.1, 0.1], [0.15, 0.15], [0.15, 0.15], [0.1, 0.1]], 9, bag, M.FABRIC); S.tube([[-0.18, 0.28, 0.05], [-0.1, 0.42, 0.05], [0.1, 0.42, 0.05], [0.18, 0.28, 0.05]], [0.014, 0.014, 0.014, 0.014], 4, tone(bag, 0.6)); S.box(0, 0.16, -0.155, 0.4, 0.05, 0.012, 0xe9e4d4, M.FABRIC); });
  dark.foot(b.x - 1.62, b.z - 0.02, b.x - 1.14, b.z + 0.14, 0.2, 0.4);
  hopper(B, S, b.x + 1.45, b.z - 0.02, k);
  dark.foot(b.x + 1.3, b.z - 0.15, b.x + 1.6, b.z + 0.12, 0.25, 0.36);
}
/** A wire basket on legs, full of balls. */
function hopper(B: Builder, S: Shape, x: number, z: number, seed: number) {
  const w = 0.18, d = 0.15, y0 = 0.42, y1 = 0.72, wire = 0x5c6562;
  for (const y of [y0, (y0 + y1) / 2, y1]) for (const s of [1, -1]) { S.beam([x - w, y, z + s * d], [x + w, y, z + s * d], y === y1 ? 0.02 : 0.009, wire); S.beam([x + s * w, y, z - d], [x + s * w, y, z + d], y === y1 ? 0.02 : 0.009, wire); }
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) S.beam([x - w + (2 * w * i) / 4, y0, z + s * d], [x - w + (2 * w * i) / 4, y1, z + s * d], 0.008, wire);
  for (const a of [1, -1]) for (const c of [1, -1]) S.beam([x + a * w, y1 + 0.16, z + c * d], [x + a * (w + 0.03), 0, z + c * (d + 0.03)], 0.016, 0x9aa2a0);
  for (const s of [1, -1]) S.beam([x - w, y1 + 0.16, z + s * d], [x + w, y1 + 0.16, z + s * d], 0.018, 0x9aa2a0);
  S.box(x, y0 + 0.05, z, w * 1.9, 0.1, d * 1.9, 0x9fae2f);
  for (let i = 0; i < 20; i++) { const u = (i % 5) - 2, v = Math.floor(i / 5) - 1.5, h = 0.14 + 0.05 * Math.sin(i * 2.4 + seed); S.ball(x + u * 0.07, y0 + h, z + v * 0.068, 0.035, 0.035, 0.035, 6, (i + seed) % 7 ? 0xd9e04a : 0xc9cf52, 0, -0.3, 1); }
  // A few that missed it.
  for (const [u, v] of [[0.42, 0.18], [0.3, 0.36], [-0.34, 0.3]]) S.ball(x + u, 0.034, z + v, 0.034, 0.034, 0.034, 7, 0xd9e04a);
  B.post(x, z, 0.21, -0.2, 0.86);
}

/** The strip north of the first court: benches to watch from, a clock, and what the club does not throw away. */
function strip(B: Builder, S: Shape, art: Prints, dark: Shades) {
  const N = new Face(S, 0, 0, IN.z0, 1, 0);
  for (const b of BENCHES.slice(3)) bench(B, S, b, dark, true);
  dark.quad([[CUT[1][0], IN.z0, 0.34], [IN.x1, IN.z0, 0.34], [IN.x1, IN.z0 + 0.7, 0], [CUT[1][0], IN.z0 + 0.7, 0]]);
  // Clock: hands are added by the hall itself.
  art.on(N, art.paint(256, 256, dial), CLOCK.x - CLOCK.r, CLOCK.y - CLOCK.r, CLOCK.x + CLOCK.r, CLOCK.y + CLOCK.r, 0.05);
  N.ring(CLOCK.x, CLOCK.y, CLOCK.r - 0.02, CLOCK.r + 0.06, 0, 0.09, DARKGREEN, 0, 0, 1, 28);
  // A ball machine, rolled-up nets, a ladder on hooks.
  turned(S, -9.4, 0, -24.7, 0.2, () => {
    S.box(0, 0.42, 0, 0.62, 0.62, 0.52, 0x35506e); S.quad([-0.42, 1.12, 0.36], [0.42, 1.12, 0.36], [0.31, 0.74, 0.26], [-0.31, 0.74, 0.26], 0xc9cdc9, 0, true); S.quad([0.42, 1.12, -0.36], [-0.42, 1.12, -0.36], [-0.31, 0.74, -0.26], [0.31, 0.74, -0.26], 0xc9cdc9, 0, true); S.quad([0.42, 1.12, 0.36], [0.42, 1.12, -0.36], [0.31, 0.74, -0.26], [0.31, 0.74, 0.26], 0xc9cdc9, 0, true); S.quad([-0.42, 1.12, -0.36], [-0.42, 1.12, 0.36], [-0.31, 0.74, 0.26], [-0.31, 0.74, -0.26], 0xc9cdc9, 0, true);
    S.quad([-0.36, 0.93, 0.31], [0.36, 0.93, 0.31], [0.36, 0.93, -0.31], [-0.36, 0.93, -0.31], 0x8f9c2e); for (let i = 0; i < 24; i++) S.ball((i % 6) * 0.115 - 0.29, 0.94 + 0.025 * Math.sin(i * 2.1), Math.floor(i / 6) * 0.13 - 0.195, 0.036, 0.036, 0.036, 6, i % 5 ? 0xd9e04a : 0xc9cf52, 0, -0.2, 1);
    S.disc(0.312, 0.5, 0, 0.09, 12, 0x15191b); for (const s of [-1, 1]) S.cylZ(-0.2, 0.11, s * 0.3, 0.11, 0.05, 12, 0x23282a);
  });
  B.block(turnedRing(-9.4, -24.7, 0.2, 0.42, 0.36), -0.2, 1.12); dark.foot(-9.7, -24.95, -9.1, -24.45, 0.3, 0.42);
  for (const [x, y, z, r] of [[-11.6, 0.17, -24.95, 0.17], [-11.6, 0.17, -24.58, 0.17], [-11.6, 0.46, -24.77, 0.16]]) { S.tube([[x - 1.1, y, z], [x + 1.1, y, z]], [r, r], 9, 0x2d3a36, M.FABRIC); for (const s of [-0.7, 0.75]) S.tube([[x + s - 0.03, y, z], [x + s + 0.03, y, z]], [r + 0.012, r + 0.012], 9, 0xe9e4d4, 0, false); }
  B.block([[-12.7, -25.2], [-10.5, -25.2], [-10.5, -24.35], [-12.7, -24.35]], -0.2, 0.62); dark.foot(-12.7, -25.1, -10.5, -24.45, 0.3, 0.42);
  for (const y of [1.55, 1.93]) S.beam([-7.6, y, IN.z0 + 0.12], [-3.6, y, IN.z0 + 0.12], 0.05, 0xb9bfbd); for (let i = 0; i < 12; i++) S.beam([-7.4 + i * 0.33, 1.55, IN.z0 + 0.12], [-7.4 + i * 0.33, 1.93, IN.z0 + 0.12], 0.03, 0xb9bfbd);
  heater(S, HEATERS[1], 0, 1);
}
export const CLOCK = { x: -0.6, y: 3.6, r: 0.62 };
/** Gas heater under the roof: a box with louvers, a pilot light, and its pipe. */
function heater(S: Shape, [x, y, z]: P3, dx: number, dz: number) {
  turned(S, x, y, z, Math.atan2(-dz, dx), () => {
    S.box(0, 0, 0, 0.5, 0.62, 0.74, 0xb9beba); S.box(0.252, 0, 0, 0.012, 0.5, 0.62, 0x6d7673, M.LOUVER); S.box(0.262, -0.24, 0.2, 0.01, 0.03, 0.16, 0xff9a3c, M.LIT);
    S.tube([[-0.08, 0.3, 0], [-0.08, 0.95, 0]], [0.07, 0.07], 7, 0x8d9693); for (const s of [-0.3, 0.3]) S.beam([0, 0.3, s], [0, 0.95, s], 0.02, 0x8d9693);
  });
}

/** The side toward Damen Avenue: a low wall with a net on it, gates, and the wall behind the walk with its glass blocks. */
function damen(B: Builder, S: Shape, V: Shape, art: Prints, dark: Shades) {
  flat(S, EAST - 0.02, -22.86, IN.x1, IN.z1, 1, 20);
  const X = EAST, th = 0.1, gates = [-BAY, 0, BAY].map(gate), ends = [-22.86, ...gates.flat(), IN.z1];
  const post = (z: number, y = NETTOP) => { S.cyl(X + th / 2, z, 0, y, 0.036, 0.036, 7, STEEL); };
  for (let i = 0; i < ends.length; i += 2) {
    const [a, b] = [ends[i], ends[i + 1]], n = Math.max(1, Math.round((b - a) / 2.9));
    for (let k = 0; k < n; k++) {
      const p = a + ((b - a) * k) / n, q = a + ((b - a) * (k + 1)) / n;
      S.box(X + th / 2, LOW / 2, (p + q) / 2, th, LOW, q - p, DADO, M.BOARDS, 'tb'); S.box(X + th / 2, 0.07, (p + q) / 2, th + 0.03, 0.14, q - p, DARKGREEN, 0, 'b');
      if (k) post(p);
    }
    for (const z of [a, b]) post(z);
    S.box(X + th / 2, LOW + 0.02, (a + b) / 2, 0.2, 0.05, b - a, WOOD);
    B.block([[X, a], [X + th, a], [X + th, b], [X, b]], -0.2, NETTOP);
    for (const e of [1, -1]) { const x = X + th / 2 + (e * th) / 2; dark.quad([[x, a, 0.36], [x, b, 0.36], [x + e * 0.6, b, 0], [x + e * 0.6, a, 0]]); }
  }
  for (let k = 0, n = 15; k < n; k++) { // netting runs on over the gates
    const p = -22.86 + ((IN.z1 + 22.86) * k) / n, q = -22.86 + ((IN.z1 + 22.86) * (k + 1)) / n, lo = (z: number) => (gates.some(([a, b]) => z > a - 0.01 && z < b + 0.01) ? 2.3 : LOW + 0.05), cuts = [p, ...gates.flat().filter((z) => z > p && z < q), q];
    for (let i = 0; i + 1 < cuts.length; i++) { const y = lo((cuts[i] + cuts[i + 1]) / 2); V.quad([X + th / 2, y, cuts[i + 1]], [X + th / 2, y, cuts[i]], [X + th / 2, NETTOP, cuts[i]], [X + th / 2, NETTOP, cuts[i + 1]], NET, 0); }
  }
  S.beam([X + th / 2, NETTOP, -22.86], [X + th / 2, NETTOP, IN.z1], 0.05, STEEL);
  gates.forEach(([a, b], i) => {
    S.beam([X + th / 2, 2.28, a], [X + th / 2, 2.28, b], 0.05, STEEL);
    // A number over every gate, readable from the walk, and a large one on the boards for whoever plays at the other end.
    const mid = (a + b) / 2, zc = (i - 1) * BAY, plate = art.paint(210, 84, (c, w, h) => { c.fillStyle = GREEN; c.fillRect(-4, -4, w + 8, h + 8); words(c, `COURT ${i + 1}`, w / 2, h / 2, w * 0.86, h * 0.76, CREAM, 800); });
    S.box(X + 0.13, 2.52, mid, 0.04, 0.38, 0.95, DARKGREEN);
    art.quad(plate, [X + 0.156, 2.34, mid + 0.46], [X + 0.156, 2.34, mid - 0.46], [X + 0.156, 2.7, mid - 0.46], [X + 0.156, 2.7, mid + 0.46]);
    const num = art.paint(120, 150, (c, w, h) => { c.fillStyle = '#3c6a56'; c.fillRect(-4, -4, w + 8, h + 8); words(c, String(i + 1), w / 2, h / 2 + 4, w * 0.8, h * 1.02, '#a9bfae', 800); });
    art.quad(num, [X - 0.012, 0.16, zc + 5.3], [X - 0.012, 0.16, zc + 5.98], [X - 0.012, 1.01, zc + 5.98], [X - 0.012, 1.01, zc + 5.3]);
  });
  // The wall: green to the elbow, cream above, and the old factory windows with two rows of glass blocks left.
  const E = new Face(S, IN.x1, 0, IN.z0, 0, 1), L = IN.z1 - IN.z0, bays = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => k * LINE), at = (z: number) => z - IN.z0;
  lining(E, L, () => deck(IN.x1), bays.map((z) => ({ u0: at(z - 2.35), u1: at(z + 2.35), v0: BLOCKS, v1: HEAD })), [[1.15, DADO, M.TILE], [99, CREAMY, M.STONE]]);
  E.bar(0, 1.15, L, 1.21, 0, 0.03, WOOD);
  const G = new Face(V, IN.x1, 0, IN.z0, 0, 1);
  for (const z of bays) { G.rect(at(z - 2.35), BLOCKS, at(z + 2.35), HEAD, -0.07, 0x9fb9ba, 1); E.bar(at(z - 2.45), BLOCKS - 0.06, at(z + 2.45), BLOCKS, -0.07, 0.07, 0xd8cfbb); E.bar(at(z - 2.35), HEAD - 0.03, at(z + 2.35), HEAD, -0.07, 0.015, 0xc9bfa9); for (const e of [-2.35, 2.32]) E.bar(at(z + e), BLOCKS, at(z + e + 0.03), HEAD, -0.07, 0.015, 0xc9bfa9); }
  dark.quad([[IN.x1, IN.z0, 0.3], [IN.x1, IN.z1, 0.3], [IN.x1 - 0.5, IN.z1, 0], [IN.x1 - 0.5, IN.z0, 0]]);
  for (const z of FRAMES) B.block([[IN.x1 - 0.43, z - 0.13], [IN.x1, z - 0.13], [IN.x1, z + 0.13], [IN.x1 - 0.43, z + 0.13]], -0.2, 3.9);
  heater(S, HEATERS[0], -1, 0);
  // At the far end a fountain, which costs nothing, unlike the machine.
  const [fx, , fz] = FOUNTAIN, F = new Face(S, IN.x1, 0, IN.z1, -1, 0), fu = IN.x1 - fx;
  F.bar(fu - 0.2, 0.32, fu + 0.2, 0.8, 0, 0.24, 0xe9e6dc); F.bar(fu - 0.24, 0.8, fu + 0.24, 0.86, 0, 0.34, 0xf1eee6); F.bar(fu - 0.2, 0.86, fu + 0.2, 1.0, 0, 0.05, 0xf1eee6); S.box(fx, 0.862, fz - 0.17, 0.36, 0.006, 0.2, 0x9fb0ae); S.tube([[fx - 0.1, 0.86, fz - 0.24], [fx - 0.1, 0.92, fz - 0.24], [fx - 0.06, 0.945, fz - 0.23]], [0.014, 0.014, 0.01], 6, 0xc3c8c6); S.beam([fx, 0.1, fz - 0.03], [fx, 0.34, fz - 0.03], 0.05, 0xc3c8c6);
  B.block([[fx - 0.24, fz - 0.34], [fx + 0.24, fz - 0.34], [fx + 0.24, fz], [fx - 0.24, fz]], -0.2, 0.95); dark.foot(fx - 0.18, fz - 0.2, fx + 0.18, fz, 0.22, 0.3);
  F.bar(fu - 0.26, 1.42, fu + 0.26, 1.72, 0, 0.02, DARKGREEN); art.on(F, art.paint(180, 96, (c, w, h) => { c.fillStyle = CREAM; c.fillRect(-4, -4, w + 8, h + 8); words(c, 'WATER', w / 2, 34, w * 0.8, 48, GREEN, 800); words(c, 'free since 1946', w / 2, 74, w * 0.84, 24, GREEN, 600); }), fu - 0.24, 1.44, fu + 0.24, 1.7, 0.024);
  // Radiators that nobody has painted since, and the board with the house rules.
  for (const z of [-11.43, 11.43]) { for (let i = 0; i < 11; i++) S.box(IN.x1 - 0.13, 0.42, z - 0.5 + i * 0.1, 0.17, 0.62, 0.07, 0xd9d3c2, 0, 'b'); B.block([[IN.x1 - 0.24, z - 0.58], [IN.x1, z - 0.58], [IN.x1, z + 0.58], [IN.x1 - 0.24, z + 0.58]], -0.2, 0.75); dark.foot(IN.x1 - 0.2, z - 0.5, IN.x1, z + 0.5, 0.2, 0.36); }
  const rules = art.paint(300, 390, (c, w, h) => {
    c.fillStyle = CREAM; c.fillRect(-4, -4, w + 8, h + 8); c.fillStyle = GREEN; c.fillRect(0, 0, w, 66); words(c, 'HOUSE RULES', w / 2, 34, w * 0.84, 46, CREAM, 800);
    ['The line is in.', 'Your side, your call.', 'Close the gate. Balls', 'have families too.', 'Sweep up your own', 'excuses.', 'Lights out at midnight,', 'even at deuce.'].forEach((t, i) => { c.fillStyle = GREEN; c.font = '600 27px Overpass, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, 22, 100 + i * 36); });
  });
  E.bar(at(3.0) - 0.06, 1.24, at(3.95) + 0.06, 2.5, 0, 0.03, WOOD); art.on(E, rules, at(3.0), 1.27, at(3.95), 2.47, 0.034);
}
