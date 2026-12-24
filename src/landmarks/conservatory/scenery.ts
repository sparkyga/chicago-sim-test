import { M } from '../../game/art';
import { person } from '../exteriors/figures';
import { Shape } from '../../world/build/shape';
import { dice, face3, mix, smooth, TAU, type V3 } from '../halls/form';
import { G } from './glass';
import { BRIDGE, F, FALLS, LILY, ORCHID_POND, PAGODA, STUMPS, X, Z0 } from './plan';

/** What the rooms are built of besides plants, after photos: porous rock along the beds, a wall of split rock behind the orchids, the pond, bridge, cascade and
 *  pagoda of the show house, the green iron columns and the lamps under the roof. */
const { sin, cos, max, min, hypot, floor, PI, abs, round } = Math;
type Ring = [number, number][];
const TUFA = 0xa89a80, ROSE = 0xa38f86, GREY = 0x9a948a, CLIFF = 0xa9775a, LEDGE = 0xb2a37c, BARK = 0x4d3b2f, INK = 0x2e2723, RED = 0x7d2230, WET = 0x3b362f;

/** Where the statue stands; the big pots of the show house as x, z and size; and the arch over its path: x, from z to z, height. */
const STATUE = [-14.7, -37.25];
export const POTS: [number, number, number][] = [[-9.75, -39.55, 1.05], [6.95, -39.25, 1.1], [-13.35, -39.25, 0.9], [4.0, -39.3, 0.95]];
export const ARCH: [number, number, number, number] = [2.3, -45.0, -42.68, 2.75];
/** Height of the planted ground over the floor in the show house: it climbs beside the cascade. */
export function hill(x: number, z: number) {
  if (x > -18.3) return 0;
  const t = max(0, min(1, (FALLS.x0 - x) / (FALLS.x0 - FALLS.x1))), side = abs(z - FALLS.z);
  return t * (FALLS.top - F - 0.12) * (1 - smooth(1.0, 3.2, side)) * smooth(0.1, 0.9, 5.35 - hypot(x + 17.6, z + 43.9));
}
/** The raised ground as cells of four corners, for drawing and for walking. */
export const mound: [number, number, number][][] = [];
for (let x = -22.9; x < -18.3; x += 0.46) for (let z = -48; z < -40; z += 0.5) { const c = [[x, z + 0.5], [x + 0.46, z + 0.5], [x + 0.46, z], [x, z]].map(([a, b]): [number, number, number] => [a, b, F + 0.115 + hill(a, b)]); if (c.some((q) => q[2] > F + 0.14) && c.every((q) => hypot(q[0] + 17.6, q[1] + 43.9) < 5.6)) mound.push(c); }
/** Outline of the lily pond: a kidney, wide in the east and drawn in where the bridge crosses. */
export const lily = (k = 1, n = 30): Ring => Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU, c = cos(t), s = sin(t), a = 2.55, b = 1.15 + 0.16 * cos(t * 2 + 0.6) - 0.34 * smooth(0.35, -1, c) + (s > 0 ? -0.22 * (1 - c * c) : 0.10); return [LILY.x + c * a * (1 + (k - 1) * 0.5), LILY.z + s * b * k]; });
/** Outline of the orchid pond. */
export const koi = (k = 1, n = 24): Ring => Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU, w = 1 + 0.09 * sin(t * 3 + 0.7) + 0.05 * sin(t * 5); return [ORCHID_POND.x + cos(t) * ORCHID_POND.a * w * k, ORCHID_POND.z + sin(t) * ORCHID_POND.b * w * (1 + (k - 1) * 0.45)]; });
const inside = (R: Ring, x: number, z: number) => { let on = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [c, d] = R[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) on = !on; } return on; };
const LILY_OUT = lily(1.32), KOI_OUT = koi(1.3);
/** Water, stone or steps where nothing is planted. */
export const wet = (x: number, z: number) => inside(LILY_OUT, x, z) || inside(KOI_OUT, x, z) || (x < -18.2 && x > -22.2 && abs(z - FALLS.z) < FALLS.w + 0.42) || hypot(x - PAGODA.x, z - PAGODA.z) < 0.95 || hypot(x - STATUE[0], z - STATUE[1]) < 0.6 || POTS.some((q) => hypot(x - q[0], z - q[1]) < 0.55 * q[2]);

/** A run of rocks along an edge: a lumpy ridge with a face towards the path. `side` is +1 if the bed lies to the left of a to b as seen from above. */
export function ridge(D: Shape, pts: [number, number][], side: number, o: { h?: number; w?: number; color?: number; code?: number; seed?: number; y?: number; closed?: boolean } = {}) {
  const { h = 0.37, w = 0.34, color = TUFA, code = G.TUFA, seed = 1, y = F, closed = false } = o, r = dice(seed * 77 + 13), P: Ring = [];
  for (let i = 0; i + 1 < pts.length + (closed ? 1 : 0); i++) { const a = pts[i % pts.length], b = pts[(i + 1) % pts.length], l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, round(l / 0.42)); for (let k = 0; k < n; k++) P.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]); }
  if (!closed) P.push(pts[pts.length - 1]);
  const N = P.length, rows = P.map((p, i) => {
    const a = P[closed ? (i + N - 1) % N : max(0, i - 1)], b = P[closed ? (i + 1) % N : min(N - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * side, nz = ((b[0] - a[0]) / l) * side, j = (q: number) => (r() - 0.5) * q, at = (u: number, v: number): V3 => [p[0] + nx * u, y + v, p[1] + nz * u], g = h * (0.80 + r() * 0.42);
    return [at(-0.05 + j(0.03), -0.04), at(-0.075 + j(0.08), g * 0.55), at(0.05 + j(0.06), g), at(w * 0.62 + j(0.06), g * (0.84 + j(0.3))), at(w + j(0.05), 0.08)];
  });
  for (let i = 0; i + 1 < N + (closed ? 1 : 0); i++) { const a = rows[i], b = rows[(i + 1) % N]; for (let k = 0; k < 4; k++) if (side > 0) D.quad(b[k], a[k], a[k + 1], b[k + 1], color, code); else D.quad(a[k], b[k], b[k + 1], a[k + 1], color, code); }
}
/** Rounded stone of few faces: two rings and a top. */
function rock(D: Shape, x: number, y: number, z: number, s: number, r: () => number, color: number, code: number = M.ROCK, n = 5) {
  const t = r() * 6.28, lo: V3[] = [], hi: V3[] = [], e = 0.8 + r() * 0.4;
  for (let i = 0; i < n; i++) { const a = t + (i / n) * TAU, k = s * (0.92 + r() * 0.26); lo.push([x + cos(a) * k * e, y - s * 0.2, z + (sin(a) * k) / e]); const b = a + 0.3, q = s * (0.66 + r() * 0.2); hi.push([x + cos(b) * q * e, y + s * (0.5 + r() * 0.14), z + (sin(b) * q) / e]); }
  const top: V3 = [x, y + s * 0.8, z];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; D.quad(lo[j], lo[i], hi[i], hi[j], color, code); face3(D, hi[j], hi[i], top, color, code); }
}
/** Loose boulders along an edge, for the show house. */
export function cobbles(D: Shape, pts: [number, number][], seed: number, y = F + 0.05) {
  const r = dice(seed * 31 + 7), C = [0xb59a8c, 0xc7bba9, 0x9c948a, 0xa98876, 0xcfc8ba];
  let left = 0.2;
  for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); for (; left < l; left += 0.36 + r() * 0.24) { const k = left / l, s = 0.14 + r() * 0.12; rock(D, mix(a[0], b[0], k), y, mix(a[1], b[1], k), s, r, C[floor(r() * 5)]); } left -= l; }
}

/** Flat patch over any star-shaped outline. */
const patch = (D: Shape, R: Ring, x: number, z: number, y: number, h: number, code: number) => R.forEach((a, i) => { const b = R[(i + 1) % R.length]; face3(D, [x, y, z], [b[0], y, b[1]], [a[0], y, a[1]], h, code); });
/** Band between two outlines with the same number of corners. */
const band = (D: Shape, A: Ring, ya: number, B: Ring, yb: number, h: number, code: number) => A.forEach((a, i) => { const j = (i + 1) % A.length, b = A[j], c = B[j], d = B[i]; D.quad([a[0], ya, a[1]], [b[0], ya, b[1]], [c[0], yb, c[1]], [d[0], yb, d[1]], h, code); });

/** Orchid house: the rock wall along the east side with ledges at its foot, stumps, the pond, and the plastered end wall. */
export function* orchidRoom(D: Shape): Generator<void> {
  const r = dice(204), x0 = -5.52, y1 = 9.92, zs = Array.from({ length: 53 }, (_, i) => mix(-10.2, -38.28, i / 52)), ys = [F, F + 0.42, F + 0.86, F + 1.3, F + 1.75, F + 2.2, F + 2.62, y1];
  // Relief of the wall: slabs that stand out by up to a hand.
  const G2 = ys.map((y, j) => zs.map((z): V3 => { const e = 0.10 + 0.30 * r() + 0.16 * sin(z * 0.9 + j) * sin(j * 1.3 + z * 0.35) + (j === 0 ? 0.12 : 0); return [x0 - max(0.02, e), y + (j && j < 7 ? (r() - 0.5) * 0.24 : 0), z + (r() - 0.5) * 0.22]; }));
  for (let j = 0; j + 1 < ys.length; j++) for (let i = 0; i + 1 < zs.length; i++) { const a = G2[j][i], b = G2[j][i + 1], c = G2[j + 1][i + 1], d = G2[j + 1][i]; face3(D, a, c, b, CLIFF, G.CLIFF); face3(D, a, d, c, CLIFF, G.CLIFF); }
  for (let i = 0; i + 1 < zs.length; i++) { const a = G2[7][i], b = G2[7][i + 1]; D.quad([a[0], y1, a[2]], [x0 + 0.1, y1, a[2]], [x0 + 0.1, y1, b[2]], [b[0], y1, b[2]], 0x7d6a58, G.TUFA); }
  yield;
  // Two ledges of yellow rock at its foot, broken here and there.
  for (const [o, h, w, seed, gaps] of [[0.62, 0.62, 0.55, 5, [3, 9, 17]], [1.45, 0.34, 0.5, 9, [2, 6, 12, 19]]] as [number, number, number, number, number[]][]) { let run: Ring = []; for (let i = 0; i <= 26; i++) { const z = mix(-10.7, -37.9, i / 26); if (gaps.includes(i) || i === 26) { if (run.length > 1) ridge(D, run, -1, { h, w, color: LEDGE, seed: seed + i }); run = []; } else run.push([x0 - o - w * 0.6 + 0.12 * sin(z * 1.7), z]); } }
  yield;
  // Stumps, bark and all, sawn flat.
  for (const [x, z, h, R] of STUMPS) { D.at(x, F + 0.06, z, x * 3); D.cyl(0, 0, -0.05, h * 0.35, R * 1.28, R * 1.02, 9, BARK, M.BOARDS, false); D.cyl(0, 0, h * 0.35, h, R * 1.02, R, 9, BARK, M.BOARDS, false); D.cyl(0, 0, h - 0.004, h, R * 0.98, R * 0.94, 9, 0xb39a74); D.at(0, 0, 0); }
  // Pond: dark water behind a rim of the same porous rock.
  const P = ORCHID_POND, rim = koi(1.08); patch(D, koi(1.12), P.x, P.z, P.y, 0x18211e, G.WATER); ridge(D, rim.slice().reverse(), 1, { h: 0.26, w: 0.3, seed: 31, closed: true, y: F + 0.05 });
  yield;
  // A white figure stands behind the water, one arm over her head.
  { const [x, z] = STATUE, st = 0xe6e2d8; D.box(x, F + 0.2, z, 0.62, 0.36, 0.62, 0xb9b2a4, M.STONE, 'b'); D.box(x, F + 0.42, z, 0.5, 0.1, 0.5, st, G.PAINT, 'b'); D.at(x, F + 0.47, z, -0.95); person(D, { k: 0.86, hips: [0, 0.95, 0.03], chest: [0.02, 1.44, -0.02], look: [0.3, 0.2], rh: [0.02, 1.86, -0.04], re: [-0.2, 0.6, 1], lh: [0.16, 0.92, -0.2], le: [-0.6, 0, -1], rf: [0.08, 0, 0.12], lf: [-0.04, 0, -0.08] }, { skin: st, cloth: st, code: G.PAINT, hem: 0.12, flare: 0.92, long: true, bare: true, sleeve: 0, sides: 8 }); D.at(0, 0, 0); }
  // End wall: grey plaster with a pipe along its top. The other face of it, towards the show house, is under ivy.
  const z = X.north, wall = (a: number, b: number, lo: number, hi: number) => { D.quad([a, lo, z + 0.09], [b, lo, z + 0.09], [b, hi, z + 0.09], [a, hi, z + 0.09], GREY, G.PAINT); D.quad([b, lo, z - 0.09], [a, lo, z - 0.09], [a, hi, z - 0.09], [b, hi, z - 0.09], 0x7ba35a, M.IVY); };
  wall(-15.86, -12.9, F - 0.1, 10); wall(-10.65, -5.42, F - 0.1, 10); wall(-12.9, -10.65, F + 2.46, 10); for (const x of [-12.9, -10.65]) D.box(x, F + 1.22, z, 0.1, 2.5, 0.26, 0x4c6a58, G.PAINT); D.box(-11.775, F + 2.5, z, 2.3, 0.1, 0.26, 0x4c6a58, G.PAINT);
  D.tube([[-15.7, 9.72, z + 0.2], [-5.6, 9.72, z + 0.2]], [0.055, 0.055], 7, 0x3a403e, G.PAINT); D.tube([[-15.7, 9.5, z + 0.18], [-5.6, 9.5, z + 0.18]], [0.03, 0.03], 6, 0x8b8f8a, G.PAINT);
  yield;
}

/** Show house: pond with duckweed, the bridge, the cascade and the pagoda. */
export function* showRoom(D: Shape): Generator<void> {
  // Pond: a pale concrete rim, hardly higher than the path.
  const I = lily(), O = lily(1.24), y = F + 0.21;
  patch(D, I, LILY.x, LILY.z, LILY.y, 0x8fa55c, G.WEED); band(D, I, LILY.y - 0.05, I, y, 0x8f8a80, G.PAINT); band(D, I, y, O, y, 0xb5aea2, G.CRACKED); band(D, O, y, O, y - 0.14, 0x9b948a, G.CRACKED);
  yield;
  // Bridge: boards across, posts and a picket rail on both sides, all in dark brown.
  const { x0, x1, z0, z1, y: b } = BRIDGE, n = 17;
  for (let i = 0; i < n; i++) D.box((x0 + x1) / 2, b - 0.03, mix(z0, z1, (i + 0.5) / n), x1 - x0, 0.06, (z1 - z0) / n - 0.014, 0x54402f, M.BOARDS);
  for (const [x, s] of [[x0 + 0.02, 1], [x1 - 0.02, -1]]) {
    // On the pond's side the rail bends outwards a little, as the edge of the bed does.
    const at = (k: number): [number, number] => [x + s * -0.05 * sin(k * PI), mix(z0 - 0.35, z1 + 0.35, k)], N = 21;
    for (let i = 0; i <= N; i++) { const [u, v] = at(i / N), post = i % 7 === 0, w = post ? 0.085 : 0.06; D.box(u, F + (post ? 0.42 : 0.44), v, 0.045 + (post ? 0.04 : 0), post ? 0.84 : 0.62, w, INK, G.PAINT); if (post) D.box(u, F + 0.855, v, 0.11, 0.04, 0.12, INK, G.PAINT); }
    for (const h of [0.24, 0.64]) for (let i = 0; i < 6; i++) { const [a, c] = at(i / 6), [d, e] = at((i + 1) / 6); D.beam([a + s * 0.02, F + h, c], [d + s * 0.02, F + h, e], 0.05, INK, G.PAINT); }
  }
  yield;
  // Cascade: flat dark steps with water running over them, between banks of rounded boulders.
  const { x0: a, x1: c, z, w, top, steps } = FALLS, st = (i: number) => mix(a, c, i / steps), lift = (i: number) => mix(F + 0.05, top, i / steps), r = dice(88);
  for (let i = 0; i < steps; i++) {
    const u = st(i), v = st(i + 1), h = lift(i + 1) - 0.02, q = 0.05 * (r() - 0.5);
    D.quad([v, h, z + w], [u + 0.04, h, z + w + q], [u + 0.04, h, z - w + q], [v, h, z - w], WET, G.WET); D.quad([u + 0.04, F - 0.1, z + w], [u + 0.04, F - 0.1, z - w], [u + 0.04, h, z - w + q], [u + 0.04, h, z + w + q], 0x2c2823, M.ROCK);
    // Water runs down the face of the step.
    D.quad([u + 0.055, max(F, h - 0.2), z + w * 0.92], [u + 0.055, max(F, h - 0.2), z - w * 0.92], [u + 0.045, h, z - w * 0.92], [u + 0.045, h, z + w * 0.92], WET, G.FALL);
    for (const s of [1, -1]) D.quad(s > 0 ? [u, F, z + w] : [v, F, z - w], s > 0 ? [v, F, z + w] : [u, F, z - w], s > 0 ? [v, h + 0.12, z + w + 0.06] : [u, h + 0.12, z - w - 0.06], s > 0 ? [u, h + 0.12, z + w + 0.06] : [v, h + 0.12, z - w - 0.06], ROSE, M.ROCK, true);
  }
  const pool: Ring = Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * TAU; return [-21.55 + cos(t) * 0.75, z - 0.25 + sin(t) * 1.15]; });
  patch(D, pool, -21.55, z - 0.25, top + 0.02, 0x1b211e, G.WATER);
  yield;
  const stone = (x: number, q: number, s: number, o = 0.3) => rock(D, x, F + 0.08 + hill(x, q) + s * (o - 0.3), q, s * 1.1, r, [ROSE, 0xb09c92, 0x978a86, 0xa9988a][floor(r() * 4)], M.ROCK, 6);
  for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const x = mix(a + 0.05, c - 0.35, i / 8), k = 0.2 + r() * 0.1; stone(x, z + s * (w + 0.2 + r() * 0.08), k, 0.42); if (i % 2) stone(x - 0.1, z + s * (w + 0.55 + r() * 0.15), k * 0.85); }
  pool.forEach(([x, q], i) => { if (i % 2 === 0 && x < -21.5) stone(x - 0.12, q, 0.2 + r() * 0.08, 0.5); });
  yield;
  pagoda(D);
  // Cobalt pots for the crotons, and an arch over the path for the ivy.
  for (const [x, z, s] of POTS) { const y = F + 0.1; for (const [a, b, ra, rb] of [[0, 0.1, 0.24, 0.31], [0.1, 0.3, 0.31, 0.335], [0.3, 0.42, 0.335, 0.285], [0.42, 0.47, 0.31, 0.32]]) D.cyl(x, z, y + a * s, y + b * s, ra * s, rb * s, 12, 0x2348a8, M.GLOSS, false); D.cyl(x, z, y + 0.42 * s, y + 0.44 * s, 0.29 * s, 0.29 * s, 10, 0x4a3627); }
  { const [x, z0, z1, h] = ARCH, m = (z0 + z1) / 2, hw = (z1 - z0) / 2, pts = Array.from({ length: 9 }, (_, i): V3 => { const t = PI * (i / 8); return [x, F + h - 0.8 + sin(t) * 0.8, m - cos(t) * hw]; }); D.tube([[x, F, z0], ...pts, [x, F, z1]], Array(11).fill(0.03), 5, INK, G.PAINT); }
  // Low laths along the glass, behind the flowers.
  const lath = (p: [number, number], q: [number, number], h = 1.05) => { D.quad([p[0], F + 0.08, p[1]], [q[0], F + 0.08, q[1]], [q[0], F + h, q[1]], [p[0], F + h, p[1]], 0xb59c7d, G.LATTICE, true); D.beam([p[0], F + h, p[1]], [q[0], F + h, q[1]], 0.05, 0xa68c6c, G.PAINT); };
  const arc = Array.from({ length: 10 }, (_, i): [number, number] => { const t = PI * 0.52 + (i / 9) * PI * 0.96; return [-17.6 + cos(t) * 5.12, -43.9 + sin(t) * 5.12]; }); for (let i = 0; i < 9; i++) lath(arc[i], arc[i + 1]);
  for (let x = -9; x < 4; x += 2.25) lath([x, X.showN + 0.2], [x + 2.25, X.showN + 0.2]); for (let q = -47.6; q < -39.5; q += 2.2) lath([15.35, q + 2.2], [15.35, q]);
  yield;
}

/** Garden pagoda of three storeys, as tall as a door and a half: dark red boxes on black legs, roofs with turned-up corners, a gold tassel at each. */
function pagoda(D: Shape) {
  const { x, z, y } = PAGODA;
  D.at(x, y, z, 0.35);
  for (const [i, w, h] of [[0, 0.46, 0], [1, 0.40, 0.86], [2, 0.33, 1.66]]) {
    const R = w * 1.78, lo = h + 0.56, hi = h + 0.76;
    D.box(0, h + 0.17, 0, w * 2, 0.34, w * 2, RED, G.PAINT, i ? '' : 'b'); for (const u of [-1, 1]) for (const v of [-1, 1]) D.box(u * w * 0.72, h + 0.46, v * w * 0.72, 0.07, 0.26, 0.07, 0x1d1a1a, G.PAINT, 'tb');
    // Roof: four sides, each drawn in two halves so that the corners can rise.
    for (let k = 0; k < 4; k++) { const e = (k * PI) / 2, t = (p: number, q: number, v: number): V3 => [p * cos(e) - q * sin(e), v, p * sin(e) + q * cos(e)], m = t(R * 0.94, 0, lo), a = t(R, -R, lo + 0.13), b = t(R, R, lo + 0.13), c = t(w * 0.55, w * 0.55, hi + 0.04), d = t(w * 0.55, -w * 0.55, hi + 0.04), o = t(w * 0.55, 0, hi + 0.04); D.quad(m, a, d, o, RED, M.CORRUGATED, true); D.quad(b, m, o, c, RED, M.CORRUGATED, true); D.beam(a, m, 0.035, 0x6b1a26, G.PAINT); D.beam(m, b, 0.035, 0x6b1a26, G.PAINT);
      D.beam([a[0], a[1] - 0.02, a[2]], [a[0], a[1] - 0.14, a[2]], 0.012, 0xc99a2e, G.PAINT); D.cyl(a[0], a[2], a[1] - 0.34, a[1] - 0.14, 0.042, 0.024, 6, 0xd9ab35, G.PAINT); }
    if (i === 2) { D.cyl(0, 0, hi, hi + 0.12, 0.12, 0.09, 8, RED, G.PAINT); D.ball(0, hi + 0.2, 0, 0.085, 0.085, 0.085, 8, 0xd9c06a, G.PAINT); D.cyl(0, 0, hi + 0.26, hi + 0.55, 0.035, 0.004, 6, 0xd9c06a, G.PAINT, false); }
  }
  D.at(0, 0, 0);
}

/** Corner columns of the lantern: a green iron pedestal, riveted plates above it, and curved braces under the roof. */
export function columns(D: Shape, posts: [number, number, number, number][]) {
  const GREEN = 0x3d6b5b, PALE = 0x9fb0ac;
  for (const [x, z, y, r] of posts) {
    if (r < 0.09) { D.cyl(x, z, F, y, r, r, 6, PALE, G.PAINT, false); D.cyl(x, z, F, F + 0.55, r * 2.0, r * 1.7, 6, GREEN, G.PAINT, false); D.cyl(x, z, y - 0.35, y, r, r * 2, 6, PALE, G.PAINT, false); continue; }
    const w = 0.27, h = 1.5;
    D.box(x, F + h / 2, z, w * 2, h, w * 2, GREEN, G.PAINT, 'tb'); { const p = (u: number, v: number, k: number, q: number): V3 => [x + u * k, F + q, z + v * k], C = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; C.forEach(([u, v], i) => { const [a, b] = C[(i + 1) % 4]; D.quad(p(u, v, w, h), p(a, b, w, h), p(a, b, 0.17, h + 0.16), p(u, v, 0.17, h + 0.16), GREEN, G.PAINT); }); }
    D.box(x, (F + h + 0.1 + y) / 2, z, 0.3, y - F - h - 0.1, 0.24, PALE, G.PAINT, 'tb'); for (const q of [2.35, 4.6]) D.box(x, F + q, z, 0.36, 0.34, 0.30, GREEN, G.PAINT);
    // Braces, with short struts between them and the column.
    const inX = x > 0 ? -1 : 1, inZ = z > Z0 ? -1 : 1;
    for (const [ax, az, L] of [[inX, 0, 3.4], [0, inZ, 2.6]]) { let last: V3 | null = null; for (let k = 0; k <= 5; k++) { const t = (k / 5) * PI * 0.5, u = L * (1 - cos(t)), v = 2.6 * sin(t), p: V3 = [x + ax * u, y - 2.65 + v, z + az * u]; if (last) D.beam(last, p, 0.09, PALE, G.PAINT); if (k === 2 || k === 3) D.beam(p, [x + ax * u * 0.25, y - 2.65 + v * 1.05, z + az * u * 0.25], 0.05, PALE, G.PAINT); last = p; } }
  }
}

/** Bell-shaped lamps on rods, over the paths. */
export const LAMPS: [number, number, number, number][] = [
  [0, 14.6, 11.2, 14.0], [-7.4, 9.4, 11.0, 12.6], [7.0, 7.0, 11.0, 13.6], [-14.2, 5.9, 10.9, 13.2], [13.8, 1.9, 11.0, 16.2], [-19.7, 0.6, 10.7, 14.0], [17.8, -2.8, 10.8, 15.0], [-11.4, -7.0, 11.0, 14.0], [1.0, -7.8, 11.0, 13.4], [10.6, -7.4, 11.0, 13.6],
  [-11.2, -13.0, 10.2, 12.5], [-12.2, -21.0, 10.2, 12.4], [-10.8, -29.0, 10.2, 12.5], [-11.6, -36.6, 10.2, 12.5], [10.6, -40.6, 10.5, 12.0], [4.8, -43.4, 10.8, 13.0], [-2.6, -43.8, 10.8, 12.8], [-8.6, -42.0, 10.6, 12.2], [-13.0, -47.0, 10.6, 11.7],
];
export function lamps(D: Shape, z0: number, z1: number) {
  for (const [x, z, y, top] of LAMPS) { if (z < z0 || z >= z1) continue; D.beam([x, y + 0.2, z], [x, top, z], 0.022, 0x3a403e, G.PAINT); D.cyl(x, z, y + 0.12, y + 0.24, 0.07, 0.045, 5, 0x5d7a6d, G.PAINT); D.cyl(x, z, y - 0.17, y + 0.13, 0.25, 0.075, 8, 0x6d8a7d, G.PAINT, false); D.ball(x, y - 0.12, z, 0.15, 0.13, 0.15, 6, 0xf6ead0, G.GLOBE, -1, 0.2); }
}
