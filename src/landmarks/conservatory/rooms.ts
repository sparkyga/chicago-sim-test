import earcut from 'earcut';
import { Builder } from '../../game/builder';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { dice, face3, lathe, mix, smooth, TAU, vert } from '../halls/form';
import { BEDS } from './beds';
import { G } from './glass';
import { BENCH, BENCH2, BRIDGE, F, FERN, FIG, LABELS, LOW, MID, ORCHID, PAGODA, PATH, POOL, PORCH, porch, STUMPS, TRUNKS, VAULT, VINE, WING, X, YARD, Z0, type P3 } from './plan';
import { DOOR } from './porch';
import { ARCH, cobbles, columns, lamps, mound, orchidRoom, POTS, ridge, showRoom } from './scenery';
import { POSTS } from './shell';
import { RIB } from './skin';

const { hypot, sin, cos, min, max, PI, floor } = Math;
const PAVE = 0xb58c79, BRICK = 0xb18576, KERB = 0x9d9384, SOIL = 0x5c4331, CHIPS = 0x74492f, ROCK = 0x8d887c, WOOD = 0xa98a62, IRON = 0x33403a, SLATE = 0xa88472;
type Ring = [number, number][];

/** Distance from a point to a path (negative on it), and the height of the path there. */
export function fernPath(x: number, z: number): [number, number] {
  let d = 1e9, y = F;
  const seg = (a: P3, b: P3) => { const ex = b[0] - a[0], ez = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))), q = hypot(x - a[0] - ex * t, z - a[1] - ez * t); if (q < d) { d = q; y = a[2] + (b[2] - a[2]) * t; } };
  for (const w of FERN.ways) for (let i = 1; i < w.length; i++) seg(w[i - 1], w[i]);
  for (const [a, b] of FERN.stairs) seg(a, b);
  return [d - FERN.half, y];
}
const noise = (x: number, z: number) => sin(x * 1.7 + z * 0.6) * 0.5 + sin(z * 2.1 - x * 0.9 + 1.3) * 0.3 + sin((x + z) * 3.7) * 0.2;
/** Height of the planted ground in the fern room: rock steps along the path, then banks that rise to the walls. */
export function fernGround(x: number, z: number): number {
  const [d, hp] = fernPath(x, z), wall = min(x + 2, X.fernE - x, X.back - z, z - X.north), bank = mix(7.02, 6.98, smooth(0, 0.8, wall)) + noise(x, z) * 0.16 * smooth(0, 1.2, wall) + (hypot(x - 6.1, z + 16.5) < 3 || hypot(x - 5.9, z + 34.3) < 3 ? 0.35 : 0);
  if (d < 0) return hp - 0.07;
  const top = max(bank, hp + 0.55), face = min(top - hp, 0.62 + noise(z, x) * 0.12);
  // Boulders stand along the path (see planting.ts); the bank starts behind them.
  let h = hp - 0.05 + (face + 0.05) * smooth(0.12, 0.55, d) + (top - hp - face) * smooth(0.5, 2.4, d);
  // The stream cuts in.
  let ds = 1e9, wy = 0;
  for (let i = 1; i < FERN.stream.length; i++) { const a = FERN.stream[i - 1], b = FERN.stream[i], ex = b[0] - a[0], ez = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))), q = hypot(x - a[0] - ex * t, z - a[1] - ez * t); if (q < ds) { ds = q; wy = a[2] + (b[2] - a[2]) * t; } }
  const p = hypot(x - FERN.pool.x, z - FERN.pool.z) - FERN.pool.r;
  h = min(h, wy - 0.14 + max(0, ds - 0.28) * 1.5, FERN.pool.y - 0.22 + max(0, p + 0.1) * 1.4);
  return h;
}
export const orchidPath = (z: number) => { let i = 1; while (i < ORCHID.length - 1 && z < ORCHID[i][1]) i++; const [a, b] = [ORCHID[i - 1], ORCHID[i]]; return mix(a[0], b[0], max(0, min(1, (z - a[1]) / (b[1] - a[1])))); };

/** Floor of the pavilion, up to the sill of the doors. */
const LOBBY: Ring = [[-3.9, 17.4], [3.9, 17.4], ...[2, 1, 0, 7].map((i) => porch()[i])];
/** Rooms that share the light of the open glasshouses, drawn. */
export function* furnish(D: Shape) {
  const flat = (x0: number, z0: number, x1: number, z1: number, y = F, col = PAVE, code: number = G.CUT) => D.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col, code);
  slab(D, [[25.8, Z0 - 4.6], [25.8, Z0 + 4.6], [19.3, Z0 + 11.5], [10.25, Z0 + 11.5], [10.25, 17.4], [-10.25, 17.4], [-10.25, Z0 + 11.5], [-19.3, Z0 + 11.5], [-25.8, Z0 + 4.6], [-25.8, Z0 - 4.6], [-19.3, Z0 - 11.5], [X.orchidW, Z0 - 11.5], [X.orchidW, X.back], [X.fernE, X.back], [X.fernE, Z0 - 11.5], [19.3, Z0 - 11.5]], F, PAVE, G.CUT);
  slab(D, LOBBY, F, PAVE, G.CUT); flat(X.orchidW, X.north, -5.4, X.back);
  slab(D, [[15.6, X.showN], [15.6, X.north], [-17.6, X.north], ...Array.from({ length: 8 }, (_, i): [number, number] => { const t = PI / 2 + ((i + 1) / 9) * PI; return [-17.6 + cos(t) * 5.4, -43.9 + sin(t) * 5.4]; }), [-17.6, -49.3], [-12.5, -49.3], [-12.5, X.showN]], F, BRICK, G.PAVERS);
  yield;
  for (const [i, b] of BEDS.palm.entries()) bed(D, b.ring, b.edge, 'palm', i);
  yield;
  pool(D); for (const b of [BENCH, BENCH2]) bench(D, b.x, b.z, b.t, F);
  columns(D, POSTS); lamps(D, X.back, 30);
  // Stakes for the labels; the plates are in labels.ts.
  for (const l of Object.values(LABELS)) { D.beam([l.x - cos(l.t) * 0.04, l.y, l.z - sin(l.t) * 0.04], [l.x - cos(l.t) * 0.04, l.y + 0.62, l.z - sin(l.t) * 0.04], 0.035, IRON); }
  yield;
}

/** What stands in the orchid house, and in the show house: drawn only from where it can be seen. */
export function* furnishOrchid(D: Shape) { for (const [i, b] of BEDS.orchid.entries()) bed(D, b.ring, b.edge, 'orchid', i); yield; rods(D); lamps(D, X.north, X.back); yield* orchidRoom(D); }
export function* furnishShow(D: Shape) {
  for (const [i, b] of BEDS.show.entries()) bed(D, b.ring, b.edge, 'show', i);
  for (const [a, b, c, d] of mound) D.quad([a[0], a[2], a[1]], [b[0], b[2], b[1]], [c[0], c[2], c[1]], [d[0], d[2], d[1]], CHIPS, G.BARK);
  yield; lamps(D, -60, X.north); yield* showRoom(D);
}

/** Level floor of any outline. */
function slab(D: Shape, R: Ring, y: number, col: number, code: number) {
  const ix = earcut(R.flat());
  for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]].map((q) => [R[q][0], y, R[q][1]]); if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0) face3(D, a, b, c, col, code); else face3(D, a, c, b, col, code); }
}

/** Raised bed: soil or bark, and an edge of rocks wherever a path runs past: porous ones in the first rooms, loose boulders in the show house. */
function bed(D: Shape, R: Ring, edge: string, room: 'palm' | 'orchid' | 'show', seed: number) {
  const show = room === 'show', k = F + 0.13;
  slab(D, R, F + 0.12, room === 'palm' ? SOIL : CHIPS, room === 'palm' ? G.SOIL : G.BARK);
  let area = 0;
  for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length]; area += a[0] * b[1] - b[0] * a[1]; }
  const g = area > 0 ? 1 : -1, n = R.length;
  // Runs of edges with a path along them; a bed in the middle of a room has one that closes.
  if (![...edge].includes('0')) { if (show) cobbles(D, [...R, R[0]], seed + 3); else ridge(D, R, g, { seed: seed + 3, closed: true }); }
  else for (let i = 0; i < n; i++) if (edge[i] === '1' && edge[(i + n - 1) % n] !== '1') { const run = [R[i]]; for (let j = i; edge[j % n] === '1'; j++) run.push(R[(j + 1) % n]); if (show) cobbles(D, run, seed + i); else ridge(D, run, g, { seed: seed * 7 + i }); }
  if (show) for (let i = 0; i < n; i++) { if (edge[i] !== '1') continue; const a = R[i], b = R[(i + 1) % n]; if (g > 0) D.quad([b[0], F - 0.02, b[1]], [a[0], F - 0.02, a[1]], [a[0], k, a[1]], [b[0], k, b[1]], KERB); else D.quad([a[0], F - 0.02, a[1]], [b[0], F - 0.02, b[1]], [b[0], k, b[1]], [a[0], k, a[1]], KERB); }
}

function pool(D: Shape) {
  const n = 26, at = (k: number, i: number, y: number) => { const t = (i / n) * TAU, w = 1 + 0.10 * sin(t * 3 + 1) + 0.05 * sin(t * 5); return [POOL.x + cos(t) * POOL.a * w * k, y, POOL.z + sin(t) * POOL.b * w * k]; }, r = dice(12);
  for (let i = 0; i < n; i++) D.quad(at(0, i, POOL.y + 0.1), at(0, i, POOL.y + 0.1), at(1, i + 1, POOL.y + 0.1), at(1, i, POOL.y + 0.1), 0x2f5a4e, M.POOL);
  for (let i = 0; i < n; i++) { const q = at(1.06, i, F + 0.12), s = 0.2 + r() * 0.16; D.ball(q[0], F + 0.14, q[2], s, s * 0.62, s * 0.85, 5, [ROCK, 0xa39d8f, 0x7b776c][i % 3], M.ROCK, -0.3, 1); }
  // Lily pads.
  for (let i = 0; i < 9; i++) { const a = r() * TAU, k = 0.25 + r() * 0.6, x = POOL.x + cos(a) * POOL.a * k, z = POOL.z + sin(a) * POOL.b * k; lathe(D, [[0.17 + r() * 0.08, POOL.y + 0.115], [0.003, POOL.y + 0.115]], 0x5f8f45, 0, { n: 9, cx: x, cz: z, t0: a, t1: a + 5.6 }); }
}

/** Slatted bench, seat at 0.45 m. t is the way a sitter faces. */
export function bench(D: Shape, x: number, z: number, t: number, y: number, L = 1.8) {
  D.at(x, y, z, -t);
  for (let i = 0; i < 4; i++) D.box(-0.17 + i * 0.12, 0.435, 0, 0.1, 0.035, L, WOOD);
  for (let i = 0; i < 3; i++) D.box(-0.27 - i * 0.022, 0.58 + i * 0.13, 0, 0.03, 0.1, L, WOOD);
  for (const s of [-1, 1]) { D.box(0, 0.21, s * (L / 2 - 0.18), 0.42, 0.42, 0.05, IRON, 0, 'b'); D.beam([-0.23, 0.42, s * (L / 2 - 0.18)], [-0.33, 0.9, s * (L / 2 - 0.18)], 0.05, IRON); D.box(-0.33, 0.905, s * (L / 2 - 0.18), 0.07, 0.03, 0.07, IRON); D.box(0.02, 0.64, s * (L / 2 - 0.05), 0.42, 0.04, 0.06, IRON); }
  D.at(0, 0, 0);
}

/** Rods under the roof of the orchid house, for the hanging baskets. */
function rods(D: Shape) { for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const a = -11.2 - i * 2.7, b = a - 2.7; D.beam([orchidPath(a) + s * 1.6, 10.1, a], [orchidPath(b) + s * 1.6, 10.1, b], 0.035, RIB, G.PAINT); } }

/** The banks of the fern room as a grid of heights, the same for drawing and for walking. */
const BANK = { x0: -2, x1: X.fernE, z0: X.north, z1: X.back, nx: 32, nz: 52 };
let heights: { H: number[]; P: number[] } | null = null;
function* bankHeights() {
  const { x0, x1, z0, z1, nx, nz } = BANK, H: number[] = [], P: number[] = [];
  if (heights) return heights;
  for (let j = 0; j <= nz; j++) { for (let i = 0; i <= nx; i++) { const x = mix(x0, x1, i / nx), z = mix(z0, z1, j / nz); H.push(fernGround(x, z)); P.push(fernPath(x, z)[0]); } if (j % 16 === 15) yield; }
  return (heights = { H, P });
}
/** Every cell that is not all path: its four corners, going round, as column, row and place. */
function* banks({ H, P }: { H: number[]; P: number[] }): Generator<[number, number, P3][]> {
  const { x0, x1, z0, z1, nx, nz } = BANK, at = (i: number, j: number): [number, number, P3] => [i, j, [mix(x0, x1, i / nx), mix(z0, z1, j / nz), H[j * (nx + 1) + i]]];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const o = j * (nx + 1) + i; if (max(P[o], P[o + 1], P[o + nx + 1], P[o + nx + 2]) >= -0.12) yield [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)]; }
}

/** The fern room: banks, path, steps and running water. */
export function* grotto(D: Shape) {
  const G2 = yield* bankHeights(), { nx, nz } = BANK, sx = (BANK.x1 - BANK.x0) / nx, sz = (BANK.z1 - BANK.z0) / nz, hh = (i: number, j: number) => G2.H[max(0, min(nz, j)) * (nx + 1) + max(0, min(nx, i))];
  for (const c of banks(G2)) {
    const k = D.v;
    for (const [i, j, q] of c) { const gx = (hh(i + 1, j) - hh(i - 1, j)) / (2 * sx), gz = (hh(i, j + 1) - hh(i, j - 1)) / (2 * sz), l = hypot(gx, 1, gz); vert(D, [q[0], q[2], q[1]], -gx / l, 1 / l, -gz / l, ROCK, G.BANK); }
    D.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  // Down to the ground at the four walls, which are glass.
  const at = (i: number, j: number, y?: number) => [mix(BANK.x0, BANK.x1, i / nx), y ?? hh(i, j), mix(BANK.z0, BANK.z1, j / nz)], cut = (i: number, j: number, u: number, v: number) => { if (max(G2.P[j * (nx + 1) + i], G2.P[v * (nx + 1) + u]) > -0.12) D.quad(at(i, j, 5), at(u, v, 5), at(u, v), at(i, j), ROCK, G.BANK); };
  for (let i = 0; i < nx; i++) { cut(i, nz, i + 1, nz); cut(i + 1, 0, i, 0); }
  for (let j = 0; j < nz; j++) { cut(nx, j + 1, nx, j); cut(0, j, 0, j + 1); }
  yield;
  // Three flights of stone steps, with blocks at their sides.
  for (const [a, b] of FERN.stairs) {
    const l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.round((a[2] - b[2]) / 0.165), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, w = FERN.half + 0.12, h = (a[2] - b[2]) / n, p = (f: number, k: number, y: number) => [a[0] + ux * f - uz * w * k, y, a[1] + uz * f + ux * w * k];
    for (let i = 0; i < n; i++) {
      const y = a[2] - i * h, f0 = (l * i) / n, f1 = (l * (i + 1)) / n;
      D.quad(p(f0, 1, y), p(f1, 1, y), p(f1, -1, y), p(f0, -1, y), SLATE, M.CONCRETE); D.quad(p(f1, 1, y - h - 0.02), p(f1, -1, y - h - 0.02), p(f1, -1, y), p(f1, 1, y), 0x74776b, M.CONCRETE);
      D.quad(p(f0, 1, y - 0.6), p(f1, 1, y - 0.6), p(f1, 1, y), p(f0, 1, y), 0x74776b); D.quad(p(f1, -1, y - 0.6), p(f0, -1, y - 0.6), p(f0, -1, y), p(f1, -1, y), 0x74776b);
    }
  }
  yield;
  // Path of flat stones, laid a little proud of the ground.
  for (const w of FERN.ways) for (let i = 1; i < w.length; i++) {
    const a = w[i - 1], b = w[i], l = hypot(b[0] - a[0], b[1] - a[1]), nx2 = (-(b[1] - a[1]) / l) * (FERN.half + 0.06), nz2 = ((b[0] - a[0]) / l) * (FERN.half + 0.06);
    const h = 0.005;
    D.quad([a[0] + nx2, a[2] + h, a[1] + nz2], [b[0] + nx2, b[2] + h, b[1] + nz2], [b[0] - nx2, b[2] + h, b[1] - nz2], [a[0] - nx2, a[2] + h, a[1] - nz2], SLATE, G.CUT);
    if (i + 1 < w.length) lathe(D, [[FERN.half + 0.06, b[2] + 0.002], [0.01, b[2] + 0.002]], SLATE, G.CUT, { n: 14, cx: b[0], cz: b[1] });
  }
  for (const [x, z] of [[7.0, -19.5], [5.7, -31.6], [5.66, -37.0], [6, -13.3]]) { const y = fernPath(x, z)[1]; lathe(D, [[FERN.half + 0.06, y - 0.003], [0.01, y - 0.003]], SLATE, G.CUT, { n: 14, cx: x, cz: z }); }
  for (const [x, z, y] of [[10.35, -15.35, PATH], [1.95, -33.6, LOW], [9.95, -33.4, LOW], [8.3, -13.8, F], [3.5, -36.5, F], [8.3, -36.5, F]]) lathe(D, [[FERN.half + 0.06, y - 0.004], [0.01, y - 0.004]], SLATE, G.CUT, { n: 14, cx: x, cz: z });
  // Water.
  const S = FERN.stream, Q = FERN.pool;
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1], b = S[i], l = hypot(b[0] - a[0], b[1] - a[1]), w = 0.36, u = -(b[1] - a[1]) / l * w, v = (b[0] - a[0]) / l * w, e = i < 4 ? 0.72 : 1, m = [mix(a[0], b[0], e), mix(a[1], b[1], e)], fall = i < 4;
    // Each upper reach is nearly level and then drops over a lip.
    D.quad([a[0] + u, a[2], a[1] + v], [m[0] + u, fall ? a[2] - 0.03 : b[2], m[1] + v], [m[0] - u, fall ? a[2] - 0.03 : b[2], m[1] - v], [a[0] - u, a[2], a[1] - v], 0x3f6a5e, M.POOL);
    if (fall) D.quad([m[0] + u * 0.8, a[2] - 0.03, m[1] + v * 0.8], [b[0] + u * 0.7, b[2], b[1] + v * 0.7], [b[0] - u * 0.7, b[2], b[1] - v * 0.7], [m[0] - u * 0.8, a[2] - 0.03, m[1] - v * 0.8], 0xc3d8d2, 0, true);
  }
  lathe(D, [[Q.r + 0.12, Q.y], [0.01, Q.y]], 0x2f5548, M.POOL, { n: 20, cx: Q.x, cz: Q.z });
  const r = dice(33);
  for (let i = 0; i < 15; i++) { const t = (i / 15) * TAU, s = 0.17 + r() * 0.16; D.ball(Q.x + cos(t) * (Q.r + 0.16), Q.y + 0.02, Q.z + sin(t) * (Q.r + 0.16), s, s * 0.7, s, 6, [ROCK, 0xa09a8c][i % 2], M.ROCK, -0.4, 1); }
  for (let i = 0; i < 16; i++) { const k = r() * (S.length - 1.01), j = floor(k), a = S[j], b = S[j + 1], q = k - j, sd = i % 2 ? 1 : -1, s = 0.18 + r() * 0.22, l = hypot(b[0] - a[0], b[1] - a[1]), x = mix(a[0], b[0], q) - ((b[1] - a[1]) / l) * sd * 0.55, z = mix(a[1], b[1], q) + ((b[0] - a[0]) / l) * sd * 0.55; D.ball(x, fernGround(x, z) + s * 0.1, z, s, s * 0.8, s * 0.9, 6, [ROCK, 0xa09a8c, 0x77736a][i % 3], M.ROCK, -0.5, 1); }
  yield;
}

/** Walls, floors, rails and roofs that stop or carry people. */
export function* solids(B: Builder): Generator<void> {
  const W = B.floors, up = (x: number, y: number, z: number) => B.world(x, y, z);
  const wall = (P: [number, number][], y0: number, y1: number, th = 0.36) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = ((b[0] - a[0]) / l) * th * 0.5, v = ((b[1] - a[1]) / l) * th * 0.5; B.block([[a[0] - u - v, a[1] - v + u], [b[0] + u - v, b[1] + v + u], [b[0] + u + v, b[1] + v - u], [a[0] - u + v, a[1] - v - u]], y0, y1); } };
  const quad = (a: P3, b: P3, c: P3, d: P3, th = 0.2) => W.quad(up(a[0], a[2], a[1]), up(b[0], b[2], b[1]), up(c[0], c[2], c[1]), up(d[0], d[2], d[1]), th, C.PAVED);
  const flat = (x0: number, z0: number, x1: number, z1: number, y = F) => quad([x0, z0, y], [x1, z0, y], [x1, z1, y], [x0, z1, y], 0.25);
  // ---- floors ----
  const oct = (a: number, b: number, l: number, h: number): Ring => [[a, Z0 - h], [a, Z0 + h], [l, Z0 + b], [-l, Z0 + b], [-a, Z0 + h], [-a, Z0 - h], [-l, Z0 - b], [l, Z0 - b]];
  W.poly(oct(25.9, 11.62, 19.4, 4.6).map(([x, z]) => { const p = up(x, 0, z); return [p[0], p[2]] as [number, number]; }), F, 0.25);
  flat(-10.3, Z0 + 11.62, 10.3, 17.4); W.poly(LOBBY.map(([x, z]) => { const p = up(x, 0, z); return [p[0], p[2]] as [number, number]; }), F, 0.25); flat(X.orchidW, X.north, -5.4, X.back); flat(-23.2, -49.4, 15.6, X.north); flat(-2.1, 24.4, 2.1, 25.0);
  for (const room of ['palm', 'orchid', 'show'] as const) for (const b of BEDS[room]) {
    const R = b.ring, ix = earcut(R.flat()), p = (i: number) => up(R[i][0], F + 0.12, R[i][1]);
    for (let i = 0; i < ix.length; i += 3) W.tri3(p(ix[i]), p(ix[i + 1]), p(ix[i + 2]), 0.1, C.DIRT);
    // The low rails: they stop a walk, not a jump.
    for (let i = 0; i < R.length; i++) if (b.edge[i] === '1') { const a = R[i], c = R[(i + 1) % R.length]; B.fence(a[0], a[1], c[0], c[1], F - 0.1, F + 0.7); }
  }
  yield;
  // ---- fern room ----
  for (const w of FERN.ways) for (let i = 1; i < w.length; i++) { const a = w[i - 1], b = w[i], p = up(a[0], a[2], a[1]), q = up(b[0], b[2], b[1]); W.ramp(p[0], p[1], p[2], q[0], q[1], q[2], FERN.half * 2 + 0.1, 0.25); }
  for (const w of [...FERN.ways, ...FERN.stairs]) for (const n of w) { const p = up(n[0], n[2], n[1]); W.poly(Array.from({ length: 8 }, (_, i): [number, number] => [p[0] + cos(i * PI / 4) * 0.98, p[2] + sin(i * PI / 4) * 0.98]), p[1] - 0.004, 0.25); }
  for (const [a, b] of FERN.stairs) { const p = up(a[0], a[2], a[1]), q = up(b[0], b[2], b[1]); W.ramp(p[0], p[1], p[2], q[0], q[1], q[2], FERN.half * 2, 0.25, undefined, Math.round((a[2] - b[2]) / 0.165)); }
  { const it = bankHeights(); let r = it.next(); while (!r.done) r = it.next(); let n = 0; for (const [a, b, c, d] of banks(r.value)) { quad(a[2], b[2], c[2], d[2], 0.3); if (++n % 500 === 0) yield; } }
  yield;
  // Under the low edges of the roof there is no room to stand.
  for (const x of [13.6, -0.2]) B.fence(x, X.back, x, X.north, 4.3, 9.2);
  for (const [a, b, y] of fernEdges()) B.fence(a[0], a[1], b[0], b[1], y - 0.4, y + 1.05);
  yield;
  // ---- walls ----
  const O = oct(25.9, 11.62, 19.4, 4.6), I = oct(24.3, 10.25, 18.7, 4.0);
  wall([[X.fernE, Z0 - 11.62], O[7], O[0], O[1], O[2], [10.3, Z0 + 11.62], [10.3, 17.4]], 4.3, 8.4); wall([[X.orchidW, Z0 - 11.62], O[6], O[5], O[4], O[3], [-10.3, Z0 + 11.62], [-10.3, 17.4]], 4.3, 8.4);
  for (let i = 0; i < 8; i++) { const a = I[i], b = I[(i + 1) % 8]; if (i === 2) { B.fence(a[0], a[1], 7.6, a[1], 9.6, 11.7, true); B.fence(-7.6, a[1], b[0], b[1], 9.6, 11.7, true); } else B.fence(a[0], a[1], b[0], b[1], 9.6, 11.7, true); }
  const doors = (z: number, gaps: [number, number][], x0: number, x1: number, top: number) => { let a = x0; for (const [p, q] of gaps) { wall([[a, z], [p, z]], 4.6, top, 0.2); B.block([[p, z - 0.1], [q, z - 0.1], [q, z + 0.1], [p, z + 0.1]], F + 2.5, top); a = q; } wall([[a, z], [x1, z]], 4.6, top, 0.2); };
  doors(X.back, [[-12.25, -10.15], [-5.3, -3.7], [4.95, 7.05]], X.orchidW, X.fernE, 11.6); quad([-5.3, X.back, F + 0.196], [-3.7, X.back, F + 0.196], [-3.7, X.back + 0.32, F + 0.196], [-5.3, X.back + 0.32, F + 0.196], 0.1); doors(X.north, [[-12.85, -10.7], [4.6, 6.7]], X.orchidW, 15.6, 10);
  wall([[X.orchidW, Z0 - 11.62], [X.orchidW, X.north]], 4.3, 10); B.block([[-5.9, X.north], [-5.3, X.north], [-5.3, X.back], [-5.9, X.back]], 4.3, 10); wall([[-2, X.back], [-2, X.north]], 4.3, 8.4, 0.2); wall([[X.fernE, Z0 - 11.62], [X.fernE, X.north]], 4.3, 8.4);
  B.block([[-5.4, X.north], [-2, X.north], [-2, X.back], [-5.4, X.back]], 4.3, MID); B.block([[YARD.x - 0.35, YARD.z - 2.4], [YARD.x + 0.55, YARD.z - 2.4], [YARD.x + 0.55, YARD.z + 1.1], [YARD.x - 0.35, YARD.z + 1.1]], MID, MID + 0.9); B.block([[YARD.x - 0.25, YARD.z + 1.4], [YARD.x + 0.55, YARD.z + 1.4], [YARD.x + 0.55, YARD.z + 2.5], [YARD.x - 0.25, YARD.z + 2.5]], MID, MID + 0.45);
  const round = Array.from({ length: 10 }, (_, i): [number, number] => { const t = PI * 1.5 - (i / 9) * PI; return [-17.6 + cos(t) * 5.45, -43.9 + sin(t) * 5.45]; });
  wall([[15.6, X.north], [15.6, X.showN], [-12.5, X.showN], [-12.5, -49.35], ...round, [X.orchidW, X.north]], 4.3, 10);
  // The entrance: a stone wing on either side, the slanted walls, and the posts between the doors.
  for (const s of [1, -1]) { const { x0, x1, z0, z1, top } = WING; B.block([[s * x0, z0], [s * x1, z0], [s * x1, z1], [s * x0, z1]], 4.3, top); wall([[s * PORCH.a, PORCH.z + PORCH.b - 0.12], [s * (PORCH.b - 0.1), PORCH.z + PORCH.a - 0.02]], 4.3, 10.0, 0.26); B.block([[s * 1.99, 24.38], [s * 2.2, 24.38], [s * 2.2, 24.64], [s * 1.99, 24.64]], 4.3, 10.0); }
  B.block([[-0.12, 24.4], [0.12, 24.4], [0.12, 24.62], [-0.12, 24.62]], F - 0.5, 10.0); B.block([[-2.2, 24.38], [2.2, 24.38], [2.2, 24.64], [-2.2, 24.64]], F + DOOR.h, 10.0);
  for (const [x, z, y, r] of POSTS) { if (r > 0.085) B.block([[x - 0.27, z - 0.27], [x + 0.27, z - 0.27], [x + 0.27, z + 0.27], [x - 0.27, z + 0.27]], F - 0.2, F + 1.6); B.post(x, z, max(0.09, r * 1.6), F - 0.2, y); }
  yield;
  // ---- trunks and stumps, for whoever hops over a rail ----
  B.post(FIG.x, FIG.z, 0.5, F, F + 2.4); B.post(VINE.x, VINE.z, 0.09, F, F + 2.1);
  for (const [x, z, H] of [...TRUNKS.palms, TRUNKS.coconut, ...TRUNKS.fans, ...TRUNKS.bananas]) B.post(x, z, 0.19, F, F + min(H, 2.2));
  for (const [x, z] of TRUNKS.citrus) B.post(x, z, 0.12, F, F + 1.9);
  for (const [x, z, H] of [...TRUNKS.ferns, ...TRUNKS.cycads]) { const y = fernGround(x, z); B.post(x, z, 0.12, y - 0.3, y + H); }
  for (const [x, z, h, r] of STUMPS) B.post(x, z, r, F, F + h);
  for (const [x, z, s] of POTS) B.post(x, z, 0.33 * s, F, F + 0.5 * s); for (const z of [ARCH[1], ARCH[2]]) B.post(ARCH[0], z, 0.05, F, F + 2);
  // Show house: the boards of the bridge, the ground beside the cascade, and the pagoda.
  flat(BRIDGE.x0, BRIDGE.z0, BRIDGE.x1, BRIDGE.z1, BRIDGE.y); for (const [a, b, c, d] of mound) quad(a, b, c, d, 0.2); B.block([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([u, v]): [number, number] => [PAGODA.x + u, PAGODA.z + v]), F, PAGODA.y + 2.4);
  // ---- furniture ----
  for (const { x, z, t } of [BENCH, BENCH2]) { const L = 1.8; const c = cos(t), s = sin(t), q = (f: number, w: number): [number, number] => [x + c * f - s * w, z + s * f + c * w]; B.block([q(0.22, -L / 2), q(0.22, L / 2), q(-0.34, L / 2), q(-0.34, -L / 2)], F, F + 0.9); }
  yield;
  roofs(B, quad);
}

/** Edges of the fern path, as short pieces with the path's height at each. */
export function fernEdges() {
  const out: [[number, number], [number, number], number][] = [], e = FERN.half + 0.1;
  for (const w of [...FERN.ways, ...FERN.stairs]) for (let i = 1; i < w.length; i++) {
    const a = w[i - 1], b = w[i], l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, Math.round(l / 0.45)), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
    for (const s of [1, -1]) for (let k = 0; k < n; k++) {
      const p = (t: number): [number, number] => [mix(a[0], b[0], t) + nx * s * e, mix(a[1], b[1], t) + nz * s * e], u = p(k / n), v = p((k + 1) / n), m: [number, number] = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
      // Leave out pieces that would cross another stretch of path.
      if (fernPath(m[0], m[1])[0] < 0.06 || m[1] > X.back - 0.3 || m[1] < X.north + 0.15) continue;
      out.push([u, v, mix(a[2], b[2], (k + 0.5) / n)]);
    }
  }
  // Close the outside of each bend.
  for (const w of [...FERN.ways, ...FERN.stairs]) for (const q of w) for (let k = 0; k < 16; k++) {
    const p = (j: number): [number, number] => [q[0] + cos((j / 16) * TAU) * e, q[1] + sin((j / 16) * TAU) * e], u = p(k), v = p(k + 1), m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
    if (fernPath(m[0], m[1])[0] < 0.06 || m[1] > X.back - 0.3 || m[1] < X.north + 0.15) continue;
    out.push([u, v, q[2]]);
  }
  return out;
}

/** Roofs as sloping floors: a lid for whoever flies inside, a landing place for whoever flies outside. */
function roofs(B: Builder, quad: (a: P3, b: P3, c: P3, d: P3, th?: number) => unknown) {
  const R = [[8.4, 25.9, 11.62, 19.4, 4.6], [9.75, 24.3, 10.25, 18.7, 4.0], [11.65, 24.2, 10.15, 18.7, 3.95], [14.35, 19.6, 6.9, 16.9, 2.3], [16.95, 15, 0.05, 15, 0.05]];
  const pt = (k: number): P3[] => { const [y, a, b, l, h] = R[k]; return [[a, Z0 - h, y], [a, Z0 + h, y], [l, Z0 + b, y], [-l, Z0 + b, y], [-a, Z0 + h, y], [-a, Z0 - h, y], [-l, Z0 - b, y], [l, Z0 - b, y]]; };
  for (const [k0, k1] of [[0, 1], [2, 3], [3, 4]]) { const a = pt(k0), b = pt(k1); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; if (k0 === 0 && i === 6) { for (const s of [1, -1]) quad([s * 19.4, a[i][1], 8.4], [s * 15.6, a[i][1], 8.4], [s * 15.6, b[i][1], 9.75], [s * 18.7, b[i][1], 9.75]); continue; }
    // To the front the house is open: the lobby joins it below, its vault above.
    if (k0 < 3 && i === 2) { const w = k0 ? 7.6 : 10.3; for (const s of [1, -1]) quad([s * R[k0][3], a[i][1], a[i][2]], [s * w, a[i][1], a[i][2]], [s * w, b[i][1], b[i][2]], [s * R[k1][3], b[i][1], b[i][2]]); continue; }
    if (k0 === 3 && (i === 2 || i === 6)) { for (const s of [1, -1]) quad([s * 16.9, a[i][1], 14.35], [s * 11.4, a[i][1], 14.35], [s * 11.4, Z0, 16.95], [s * 15, Z0, 16.95]); continue; } quad(a[i], a[j], b[j], b[i]); } }
  // Lantern: walls, a roof that reaches over them, and the ledge round its foot.
  for (const s of [1, -1]) {
    B.fence(-11.4, Z0 + s * 6.35, 11.4, Z0 + s * 6.35, 14.3, 18.2); B.fence(s * 11.4, Z0 - 6.35, s * 11.4, Z0 + 6.35, 14.3, 18.2);
    quad([-11.5, Z0 + s * 6.45, 17.55], [11.5, Z0 + s * 6.45, 17.55], [5.5, Z0, 22.3], [-5.5, Z0, 22.3]); quad([s * 11.5, Z0 - 6.45, 17.55], [s * 11.5, Z0 + 6.45, 17.55], [s * 5.5, Z0 + 0.05, 22.3], [s * 5.5, Z0 - 0.05, 22.3]);
    quad([0, Z0 - 6.9, 14.35], [s * 11.4, Z0 - 6.9, 14.35], [s * 11.4, Z0 - 6.3, 14.56], [0, Z0 - 6.3, 14.56]); quad([s * 4.46, Z0 + 6.9, 14.35], [s * 11.4, Z0 + 6.9, 14.35], [s * 11.4, Z0 + 6.3, 14.56], [s * 4.1, Z0 + 6.3, 14.56]);
    // Main roof beside the vault, down to where the two meet.
    quad([s * 7.65, 10.3, 11.75], [s * 7.15, 10.3, 11.75], [s * 6.35, 9.36, 12.75], [s * 7.65, 9.36, 12.75]); quad([s * 7.65, 9.36, 12.75], [s * 6.35, 9.36, 12.75], [s * 4.4, Z0 + 6.9, 14.35], [s * 7.65, Z0 + 6.9, 14.35]);
  }
  // Front vault, its skirts, and the lobby.
  for (const s of [1, -1]) {
quad([s * 10.3, 11.84, 8.4], [s * 10.3, 17.4, 8.4], [s * 7.75, 17.4, 9.75], [s * 7.75, 10.5, 9.75]); B.fence(s * 7.6, 10.4, s * 7.6, 17.2, 9.6, 11.0, true);
    B.fence(s * 3.9, 17.2, s * 7.6, 17.2, 9.5, 11.0, true); B.fence(0, 17.2, s * 3.9, 17.2, 10.35, 11.0, true);
  }
  for (const [i, j] of [[1, 3], [3, 5], [5, 7]]) { const p = (k: number, x: number, end: boolean): P3 => { const [y, w, a, b] = VAULT[k]; return [x * (w + 0.03), end ? b + 0.03 : a, y + 0.05]; }; for (const s of [1, -1]) quad(p(i, s, false), p(i, s, true), p(j, s, true), p(j, s, false)); quad(p(i, -1, true), p(i, 1, true), p(j, 1, true), p(j, -1, true)); }
  // The tent over the entrance, and the green skirt below its eaves.
  { const E = porch(0.2), L = porch(0.74), t: P3 = [0, PORCH.z, PORCH.tip]; for (let i = 0; i < 8; i++) { const a = E[i], b = E[(i + 1) % 8]; quad([...a, PORCH.eave], [...b, PORCH.eave], t, t); if (i === 7 || i < 2) quad([...a, PORCH.eave - 0.03], [...b, PORCH.eave - 0.03], [...L[(i + 1) % 8], PORCH.skirt + 0.1], [...L[i], PORCH.skirt + 0.1], 0.12); } }
  // Ferns, orchids, show house.
  // The hips of the fern house start above its doors.
  for (const [x0, x1] of [[15.4, 13.2], [-2, 0.24]]) { quad([x0, X.back, 8.45], [x0, X.north, 8.45], [x1, X.north, 9.72], [x1, X.back, 9.72]); quad([x1, X.back, 9.72], [x1, X.north, 9.72], [6.8, -34.4, 13.55], [6.8, -13.4, 13.55]); }
  for (const [z0, z1] of [[X.back, -13.4], [X.north, -34.4]]) quad([0.24, z0, 9.72], [13.2, z0, 9.72], [6.85, z1, 13.55], [6.75, z1, 13.55]);
  for (const s of [1, -1]) { const c = -10.65; quad([c + s * 5.25, X.back, 10.05], [c + s * 5.25, X.north, 10.05], [c + s * 3.1, X.north, 11.65], [c + s * 3.1, X.back, 11.65]); quad([c + s * 3.1, X.back, 11.65], [c + s * 3.1, X.north, 11.65], [c, X.north, 12.65], [c, X.back, 12.65]); const m = (X.north + X.showN) / 2, h = (X.north - X.showN) / 2; quad([-12.5, m + s * h, 10.05], [15.6, m + s * h, 10.05], [15.6, m, 13.05], [-12.5, m, 13.05]); }
  B.fence(15.6, X.showN, 15.6, X.north, 9.9, 12); B.fence(-13.75, X.north, -7.55, X.north, 9.9, 10.9);
  const c: P3 = [-17.6, -43.9, 14.35];
  for (let i = 0; i < 9; i++) { const p = (k: number): P3 => { const t = PI / 2 + (k / 9) * PI; return [c[0] + cos(t) * 5.45, c[1] + sin(t) * 5.45, 10.05]; }; quad(p(i), p(i + 1), c, c); }
  for (const s of [1, -1]) quad([-17.6, -43.9 + s * 5.45, 10.05], [-12.5, -43.9 + s * 5.45, 10.05], [-12.5, -43.9, 14.35], [-17.6, -43.9, 14.35]);
  // Working greenhouses: solid to the gutter, with their saw-tooth roofs on top.
  const T = (10 * PI) / 180, ne = (x: number, z: number): [number, number] => [42.79 + x * cos(T) + z * sin(T), -37.55 - x * sin(T) + z * cos(T)], id = (x: number, z: number): [number, number] => [x, z];
  const work = (at: (x: number, z: number) => [number, number], xs: number[], z0: number, z1: number, eave: number, ridge: number) => { const e = xs[xs.length - 1]; B.block([at(xs[0], z0), at(e, z0), at(e, z1), at(xs[0], z1)], 4, eave); for (let i = 0; i + 1 < xs.length; i++) { const m = (xs[i] + xs[i + 1]) / 2; for (const x of [xs[i], xs[i + 1]]) {
      quad([...at(x, z0), eave] as P3, [...at(x, z1), eave] as P3, [...at(m, z1), ridge] as P3, [...at(m, z0), ridge] as P3);
      // Gables, or somebody falling past would get caught under the edge of the roof.
      for (const [z, o] of [[z0, Math.sign(z0 - z1) * 0.03], [z1, Math.sign(z1 - z0) * 0.03]]) for (const k of [0, 1, 2]) { const [ax, az] = at(mix(x, m, k / 3), z + o), [bx, bz] = at(mix(x, m, (k + 1) / 3), z + o); B.fence(ax, az, bx, bz, eave - 1, mix(eave, ridge, (k + 1) / 3) + 0.1); }
    } } };
  work(id, [-16.4, -6, 2, 9.6], -49.7, -78.3, 7.95, 10.65); work(ne, [-18, -11.8, -5.7, 0.6, 6.8, 13], 26, -11.2, 8.9, 11); work(ne, [-18, -11.8, -5.7, 0.6, 6.8, 13], -22, -61.4, 10.05, 11.55); work((x, z) => ne(z, x), [27, 34.8, 42, 50.2], -13, 10.6, 8.15, 10.45);
  B.block([ne(-18.6, -11), ne(13.4, -11), ne(13.4, -22.2), ne(-18.6, -22.2)], 4, 10); const [r0, r1] = [ne(-18.9, -16.5), ne(13.7, -16.5)]; for (const z of [-10.6, -22.6]) quad([...ne(-18.9, z), 9.9] as P3, [...ne(13.7, z), 9.9] as P3, [...r1, 14.35] as P3, [...r0, 14.35] as P3);
  B.block([[10.4, -49.6], [17.6, -49.6], [17.6, -56.8], [10.4, -56.8]], 4, 9.85);
}
