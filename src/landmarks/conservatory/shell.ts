import { M } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { lathe, type V3 } from '../halls/form';
import { BASE, F, MID, table, tent, VAULT, vaultAt, X, YARD, Z0 } from './plan';
import { run, Skin } from './skin';
import { G } from './glass';
import { pavilion, wings } from './porch';

const { sin, cos, min, max, PI, abs, sqrt, round } = Math;
const clamp = (v: number, a: number, b: number) => min(b, max(a, v));
const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const STONE = 0xb8b0a0, GOLD = 0xa9824f, CREAM = 0xd8d2c3, BRICK = 0x94604a, SLATE = 0x6d6a66, COPPER = 0x86c4aa, SHADE = 0x3b4038;

/** Palm house, from the plinth to the ridge: height, half length, half width, where the long side ends, half of the short end. */
const RINGS: number[][] = [[BASE, 25.9, 11.62, 19.4, 4.6], [8.35, 25.9, 11.62, 19.4, 4.6], [9.75, 24.3, 10.3, 18.75, 4.0], [11.6, 24.2, 10.15, 18.7, 3.95], [12.9, 22.3, 8.9, 17.9, 3.3], [14.3, 19.6, 6.9, 16.9, 2.3], [15.6, 17.2, 4.3, 15.9, 1.3], [16.9, 15, 0, 15, 0]];
const LANTERN = { x: 11.4, z: 6.35, y: 14.57 };
/** Its glass above the dark band at its foot: height, half length, half width. Upright below, then it curls in to the ridge. */
const LANTERN_UP: [number, number, number][] = [[15.25, 11.4, 6.35], [16.0, 11.35, 6.3], [16.75, 11.2, 6.15], [17.9, 10.6, 5.5], [19.1, 9.35, 4.25], [20.3, 7.75, 2.6], [21.5, 5.95, 0.75]];
/** Height of the main roof at a distance from its middle line. */
const roofAt = table([[0, 16.9], [4.3, 15.6], [6.9, 14.3], [8.9, 12.9], [10.15, 11.6]]);

export function* palmHouse(S: Skin): Generator<void> {
  S.core = [0, 9, Z0];
  const rail = (k0: number) => (i: number) => [0.12, 0.13, 0.15, 0.13, 0.07, 0.07, 0.07, 0.16][i + k0] ?? 0.07, W = 0.11;
  for (const sx of [1, -1]) {
    S.field(RINGS.map(([y, a, , , h]) => run([sx * a, y, Z0 - h], [sx * a, y, Z0 + h], 4)), { dir: [0, 0, 1], w: W, rails: rail(0) });
    for (const sz of [1, -1]) {
      S.field(RINGS.map(([y, a, b, l, h]) => run([sx * a, y, Z0 + sz * h], [sx * l, y, Z0 + sz * b], 4)), { dir: [-0.68 * sx, 0, 0.733 * sz], w: W, rails: rail(0) });
      // Beside the lantern the roof runs up to the ridge.
      S.field(RINGS.slice(2).map(([y, , b, l]) => [l, min(l, 16.26), 13.83, 11.4].map((x): V3 => [sx * x, y, Z0 + sz * b])), { dir: [1, 0, 0], w: W, rails: rail(2) });
    }
    yield;
    // Low glass wall and skirt on the park side, up to the front wing.
    S.field(RINGS.slice(0, 3).map(([y, , b, l], k) => { const v = k < 2 ? 10.3 : 7.75; return [v, max(v, 10.3), 12.6, 14.9, 17.2, l].map((x): V3 => [sx * x, y, Z0 + b]); }), { dir: [1, 0, 0], w: W, rails: rail(0) });
    // The same at the back, outside the houses that lean against it.
    const e = sx > 0 ? X.fernE : -X.orchidW;
    S.field(RINGS.slice(0, 3).map(([y, , b, l]) => [e, (e + 19.4) / 2, l].map((x): V3 => [sx * x, y, Z0 - b])), { dir: [1, 0, 0], w: W, rails: rail(0) });
    // Roof between the lantern and the front vault.
    S.field(VAULT.slice(0, 6).map(([y, v, a]) => [11.4, 8.87, max(v, 6.33), v].map((x): V3 => [sx * x, y, a])), { dir: [1, 0, 0], w: W, rails: (i) => [0.15, 0, 0.13, 0.07, 0.07, 0.14][i] });
    yield;
    frontWing(S, sx); yield;
  }
  const L = LANTERN, nine = steps(-L.x, L.x, 9), five = steps(-L.z, L.z, 5);
  S.field([[9.75, 10.3], [11.6, 10.15], [12.9, 8.9], [14.3, 6.9], [L.y, L.z]].map(([y, b]) => nine.map((x): V3 => [x, y, Z0 - b])), { dir: [1, 0, 0], w: W, rails: (i) => [0.15, 0.13, 0.07, 0.07, 0.14][i] });
  frontEnd(S); yield;
  // Lantern: a dark band of vents on the roofs, then glass that curls in to the ridge. Its second row is painted over, as is the row over the skirts.
  const D = S.steel, foot = (x: number) => max(L.y, vaultAt(abs(x))), white = (i: number) => (i === 0 ? 0.55 : 0);
  for (const s of [1, -1]) {
    const at = ([y, a, b]: [number, number, number], i: number) => nine.map((x): V3 => [(x * a) / L.x, s > 0 ? max(y, min(foot(x) + 0.12 * i, 21.5)) : y, Z0 + s * b]);
    S.field(LANTERN_UP.map(at), { dir: [1, 0, 0], w: W, milk: white, rails: (i) => (i === 6 ? 0.12 : 0.07) });
    S.field(LANTERN_UP.map(([y, a, b]) => five.map((z): V3 => [s * a, y, Z0 + (z * b) / L.z])), { dir: [0, 0, 1], w: W, milk: white, rails: () => 0.07 });
    const dark = (a: V3, b: V3, ya: number, yb: number) => { D.quad([a[0], ya, a[2]], [b[0], yb, b[2]], b, a, SHADE, G.PAINT, true); D.quad([a[0] * 0.995, ya, Z0 + (a[2] - Z0) * 0.99], [b[0] * 0.995, yb, Z0 + (b[2] - Z0) * 0.99], [b[0] * 0.995, b[1], Z0 + (b[2] - Z0) * 0.99], [a[0] * 0.995, a[1], Z0 + (a[2] - Z0) * 0.99], 0x8aa197, G.PAINT, true); };
    for (let j = 0; j < 9; j++) { const [a, b] = s > 0 ? [nine[j], nine[j + 1]] : [nine[j + 1], nine[j]]; if (s < 0 || min(abs(a), abs(b)) > 3.7) dark([a, 15.3, Z0 + s * L.z], [b, 15.3, Z0 + s * L.z], s > 0 ? foot(a) - 0.05 : L.y, s > 0 ? foot(b) - 0.05 : L.y); }
    for (let j = 0; j < 5; j++) dark([s * L.x, 15.3, Z0 + five[j]], [s * L.x, 15.3, Z0 + five[j + 1]], roofAt(abs(five[j])) - 0.05, roofAt(abs(five[j + 1])) - 0.05);
    // The gardeners' walk around it has a thin rail.
    const R: V3[] = [[s * 4.9, 14.42, Z0 + 6.95], [s * 11.95, 14.42, Z0 + 6.95], [s * 11.95, 14.42, Z0 - 6.95], [0, 14.42, Z0 - 6.95]];
    for (let j = 0; j < 3; j++) { const a = R[j], b = R[j + 1], n = round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.75); for (const h of [0.45, 0.88]) D.beam([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.035, SHADE, G.PAINT); for (let k = 0; k <= n; k++) { const p: V3 = [a[0] + ((b[0] - a[0]) * k) / n, a[1] - 0.25, a[2] + ((b[2] - a[2]) * k) / n]; D.beam(p, [p[0], p[1] + 1.15, p[2]], 0.04, SHADE, G.PAINT); } }
  }
  yield;
  // Copper caps along the ridges, with a slot to let the heat out.
  cap(D, 0, Z0, 5.95, 0.85, 21.42, 22.15); cap(D, 13.3, Z0, 1.9, 0.34, 16.82, 17.4); cap(D, -13.3, Z0, 1.9, 0.34, 16.82, 17.4); cap(D, 0, 8.75, 0.34, 2.15, 16.9, 17.42);
  D.cyl(0, 10.75, 16.72, 17.5, 0.62, 0.005, 4, COPPER, G.PAINT, false);
  D.box(0, 21.62, Z0, 7.2, 0.2, 1.62, SHADE, G.PAINT, 'tb');
}
/** Sheet of copper bent over a ridge: a low hipped box with its middle at (x, z). */
function cap(D: Shape, x: number, z: number, hx: number, hz: number, y0: number, y1: number) {
  const e = min(hx, hz) * 0.7, p = (u: number, v: number, y: number, k: number): V3 => [x + u * (hx - e * k), y, z + v * (hz - e * k)], C: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  C.forEach(([u, v], i) => { const [a, b] = C[(i + 1) % 4]; D.quad(p(u, v, y0, 0), p(a, b, y0, 0), p(a, b, y1, 1), p(u, v, y1, 1), COPPER, G.PAINT); D.quad(p(a, b, y0, 0), p(u, v, y0, 0), p(u, v, y0 - 0.1, 0), p(a, b, y0 - 0.1, 0), 0x5f9a85, G.PAINT, true); });
  D.quad(p(-1, 1, y1, 1), p(1, 1, y1, 1), p(1, -1, y1, 1), p(-1, -1, y1, 1), COPPER, G.PAINT);
}
/** Steel columns indoors: x, z, top, radius. They are drawn with the rooms (scenery.ts). */
export const POSTS: [number, number, number, number][] = [
  ...[-1, 1].flatMap((s): [number, number, number, number][] => [[s * 11.4, Z0 - 6.2, 14.4, 0.1], [s * 11.4, Z0 + 6.75, 14.4, 0.1], [s * 7.25, 16.4, 11.45, 0.07], [s * 12.6, Z0 + 10.0, 9.7, 0.06], [s * 17.2, Z0 + 10.0, 9.7, 0.06], [s * 21.6, Z0 + 7.0, 9.7, 0.06], [s * 21.6, Z0 - 7.0, 9.7, 0.06], [s * 23.9, Z0 + 3.4, 9.7, 0.06], [s * 23.9, Z0 - 3.4, 9.7, 0.06], [s * 3.8, Z0 - 6.05, 14.4, 0.09]]),
];

function frontWing(S: Skin, sx: number) {
  const zs = [12, 14.6];
  S.field([[BASE, 10.3, 11.84], [8.35, 10.3, 11.84], [9.75, 7.75, 10.52]].map(([y, x, z]) => [z, max(z, 11.84), 13.7, 15.6, 17.4].map((q): V3 => [sx * x, y, q])), { dir: [0, 0, 1], rails: (i) => [0.12, 0.13, 0.15][i] });
  S.field(VAULT.map(([y, w, a, b]) => [a, clamp(9.4, a, b), ...zs.map((z) => clamp(z, a, b)), b].map((z): V3 => [sx * w, y, z])), { dir: [0, 0, 1], rails: (i) => [0.14, 0, 0.07, 0.07, 0.07, 0, 0.07, 0.15][i] });
}

function frontEnd(S: Skin) {
  // The rounded end over the stone wings. Its lowest row is cut out where the tent of the entrance leans against it.
  const xs = [-7.6, -5.6, -3.9, -2.52, -1.9, 0, 1.9, 2.52, 3.9, 5.6, 7.6];
  S.field(VAULT.map(([y, w, , b], i) => xs.map((x): V3 => [clamp(x, -w, w), i ? y : max(y, min(abs(x) < 3.95 ? max(10.03, tent(x, 17.2)) : 9.95, 10.8)), b])), { dir: [1, 0, 0], ribs: (j) => j === 0 || j === 2 || j === 5 || j === 8 || j === 10, rails: (i) => (i ? 0.06 : 0.12) });
}

/** Glass wall between two rooms, straight along x at z, with doorways. */
function divide(S: Skin, z: number, xs: number[], doors: number[], top: number) {
  // Doors stand open against their frames.
  for (const j of doors) for (const x of [xs[j], xs[j + 1]]) S.field([F + 0.05, F + 2.42].map((y) => [z - 0.06, z - 0.98].map((q): V3 => [x, y, q])), { dir: [0, 0, 1], w: 0.06, shadow: false, milk: -1 });
  S.field([F + 0.02, F + 2.5, top].map((y) => xs.map((x): V3 => [x, y, z])), { dir: [1, 0, 0], w: 0.09, rails: (i) => [0, 0.1, 0.12][i], glass: (i, j) => i > 0 || !doors.includes(j), shadow: false, milk: -1 });
}

/** The three houses behind: ferns, orchids and the show house. */
export function* backHouses(S: Skin): Generator<void> {
  S.core = [0, 9, Z0];
  divide(S, X.back, [-15.9, -14.2, -12.25, -10.15, -8.2, -5.3, -3.7, -1.2, 1.9, 4.95, 7.05, 9.9, 12.6, 15.4], [2, 5, 9], 9.75);
  // Fern house: a plain gable from north to south, hipped at both ends.
  S.core = [6.8, 8, -24];
  const ys = [8.4, 9.7, 11.6, 13.5], e = (y: number) => 15.4 - 8.6 * ((y - 8.4) / 5.1), w = (y: number) => -2 + 8.8 * ((y - 8.4) / 5.1), a = table([[9.7, X.back], [13.5, -13.4]]), b = table([[9.7, X.north], [13.5, -34.4]]), zs = steps(X.back, X.north, 12), xs = steps(-2, 15.4, 7);
  const strong = (i: number) => (i === 0 ? 0.13 : i === 3 ? 0.15 : 0.07);
  S.field([BASE, 8.4].map((y) => zs.map((z): V3 => [15.4, y, z])), { dir: [0, 0, 1], rails: () => 0.13 }); S.field([MID, 8.4].map((y) => zs.map((z): V3 => [-2, y, z])), { dir: [0, 0, 1], rails: () => 0.1 });
  S.field(ys.map((y) => zs.map((z): V3 => [e(y), y, clamp(z, b(y), a(y))])), { dir: [0, 0, 1], rails: strong }); S.field(ys.map((y) => zs.map((z): V3 => [w(y), y, clamp(z, b(y), a(y))])), { dir: [0, 0, 1], rails: strong });
  for (const f of [a, b]) S.field([8.4, 9.7, 11.6, 13.5].map((y) => xs.map((x): V3 => [clamp(x, w(y), e(y)), y, f(y)])), { dir: [1, 0, 0], glass: (i) => i > 0, rails: (i) => (i === 1 ? 0.12 : 0.07) });
  cap(S.steel, 6.8, -23.9, 0.32, 10.4, 13.46, 13.88);
  yield;
  // Orchid house: a low barrel.
  S.core = [-10.65, 8.5, -24];
  const arc: [number, number][] = [[10, 5.25], [10.65, 4.7], [11.6, 3.1], [12.35, 1.2], [12.6, 0]], end = table([[11.6, X.back], [12.6, -8.97]]);
  for (const s of [1, -1]) {
    S.field([s > 0 ? MID : BASE, 10].map((y) => zs.map((z): V3 => [-10.65 + s * 5.25, y, z])), { dir: [0, 0, 1], rails: () => 0.13 });
    S.field(arc.map(([y, h]) => [end(y), ...zs.slice(1)].map((z): V3 => [-10.65 + s * h, y, z])), { dir: [0, 0, 1], rails: (i) => [0.13, 0.06, 0.07, 0, 0.13][i] });
  }
  S.core = [-10.65, 9, -20];
  S.field([[...arc.map(([, h]) => -h), ...arc.map(([, h]) => h).reverse().slice(1)].map((x): V3 => [-10.65 + x, 10, X.north]), [...arc.map(([y, h]): V3 => [-10.65 - h, y, X.north]), ...arc.map(([y, h]): V3 => [-10.65 + h, y, X.north]).reverse().slice(1)]], { dir: [1, 0, 0], w: 0.07 });
  cap(S.steel, -10.65, -24, 0.42, 14.1, 12.58, 12.95);
  yield;
  show(S);
}

/** Show house: a gable from east to west, with a higher round end. */
function show(S: Skin) {
  const zN = X.showN, mid = (X.north + zN) / 2, g: [number, number][] = [[10, (X.north - zN) / 2], [10.85, 3.85], [11.95, 2.05], [13, 0]], xs = steps(-12.5, 15.6, 12);
  S.core = [0, 8, mid];
  divide(S, X.north, [-15.9, -14.4, -12.85, -10.7, -8.4, -5.4, -2, 1.5, 4.6, 6.7, 9.6, 12.6, 15.6], [2, 8], 10);
  S.field([BASE, 10].map((y) => xs.map((x): V3 => [x, y, zN])), { dir: [1, 0, 0], rails: () => 0.13 });
  for (const s of [1, -1]) S.field(g.map(([y, h]) => xs.map((x): V3 => [x, y, mid + s * h])), { dir: [1, 0, 0], rails: (i) => [0.13, 0.06, 0.07, 0.15][i] });
  const prof = [...g.map(([y, h]) => [y, -h]), ...g.map(([y, h]) => [y, h]).reverse().slice(1)];
  S.field([prof.map(([, h]): V3 => [15.6, BASE, mid + h]), prof.map(([, h]): V3 => [15.6, 10, mid + h]), prof.map(([y, h]): V3 => [15.6, y, mid + h])], { dir: [0, 0, 1] });
  cap(S.steel, 1.6, mid, 13.8, 0.36, 12.98, 13.4);
  // Round end.
  const c = [-17.6, -43.9], P: [number, number][] = [[BASE, 5.45], [10, 5.45], [11, 4.7], [12.6, 3.2], [13.8, 1.5], [14.3, 0]];
  S.core = [c[0], 9, c[1]];
  S.field(P.map(([y, r]) => Array.from({ length: 10 }, (_, i): V3 => { const t = PI / 2 + (i / 9) * PI; return [c[0] + cos(t) * r, y, c[1] + sin(t) * r]; })), { rails: (i) => [0.12, 0.13, 0.06, 0.07, 0.06, 0.1][i] });
  for (const s of [1, -1]) S.field((s > 0 ? P.slice(1) : P).map(([y, r]) => [c[0], -15.05, -12.5].map((x): V3 => [x, y, c[1] + s * r])), { dir: [1, 0, 0], rails: (i) => (i === (s > 0 ? 0 : 1) ? 0.13 : 0.07) });
  // Glass between the high round end and the lower gable.
  const hi = table(P.slice(1).map(([y, r]): [number, number] => [r, y]).reverse()), lo = table(g.map(([y, h]): [number, number] => [h, y]).reverse()), zz = steps(c[1] - 5.45, c[1] + 5.45, 8);
  S.field([zz.map((z): V3 => [-12.5, z < zN ? BASE : min(lo(abs(z - mid)), hi(abs(z - c[1]))), z]), zz.map((z): V3 => [-12.5, hi(abs(z - c[1])), z])], { dir: [0, 0, 1], w: 0.08 });
}

/** Turn and shift of the working houses to the north-east, from their own frame into this one. */
const TURN = (10 * PI) / 180, NE = { x: 42.79, z: -37.55 };
const ne = (x: number, y: number, z: number): V3 => [NE.x + x * cos(TURN) + z * sin(TURN), y, NE.z - x * sin(TURN) + z * cos(TURN)];
/** Working greenhouses: gutter-connected gables behind whitewashed glass. Closed to visitors. */
export function* nursery(S: Skin, D: Shape): Generator<void> {
  const house = (at: (x: number, y: number, z: number) => V3, xs: number[], z0: number, z1: number, eave: number, ridge: number, foot: number) => {
    const n = Math.max(2, Math.round(abs(z1 - z0) / 4)), zs = steps(z0, z1, n), xm = (xs[0] + xs[xs.length - 1]) / 2;
    S.core = at(xm, eave - 0.6, (z0 + z1) / 2);
    const o = { milk: 1, ribs: () => false }, d = at(0, 0, 1).map((v, i) => v - at(0, 0, 0)[i]) as V3, q = at(1, 0, 0).map((v, i) => v - at(0, 0, 0)[i]) as V3;
    for (const x of xs) S.rib(at(x, eave, z0), at(x, eave, z1), 0.16, false);
    for (let i = 0; i + 1 < xs.length; i++) {
      const a = xs[i], b = xs[i + 1], m = (a + b) / 2;
      S.rib(at(m, ridge, z0), at(m, ridge, z1), 0.14, false); for (const z of [z0, z1]) for (const x of [a, b]) S.rib(at(x, eave, z), at(m, ridge, z), 0.1, false);
      for (const e of [a, b]) S.field([[e, eave], [m, ridge]].map(([x, y]) => zs.map((z) => at(x, y, z))), { ...o, dir: d });
      for (const z of [z0, z1]) S.field([[a, m, b].map((x) => at(x, foot + 0.8, z)), [at(a, eave, z), at(m, ridge, z), at(b, eave, z)]], { ...o, dir: q });
      // Benches full of young plants, seen as shapes through the milky glass.
      for (const k of [0.28, 0.72]) { const c = at(a + (b - a) * k, foot + 1.0, (z0 + z1) / 2), turn = Math.atan2(d[0], d[2]); D.at(c[0], c[1], c[2], turn); D.box(0, 0, 0, (b - a) * 0.3, 0.12, abs(z1 - z0) - 2, 0x9a9c96); D.box(0, 0.3, 0, (b - a) * 0.28, 0.5, abs(z1 - z0) - 2.3, 0x4f7a3c, M.FOLIAGE, 'b'); D.at(0, 0, 0); }
    }
    for (const x of [xs[0], xs[xs.length - 1]]) S.field([foot + 0.8, eave].map((y) => zs.map((z) => at(x, y, z))), { ...o, dir: d });
    foundation(D, [at(xs[0], 0, z0), at(xs[xs.length - 1], 0, z0), at(xs[xs.length - 1], 0, z1), at(xs[0], 0, z1), at(xs[0], 0, z0)], foot + 0.8);
  };
  const id = (x: number, y: number, z: number): V3 => [x, y, z];
  house(id, [-16.4, -6, 2, 9.6], -49.7, -78.3, 7.9, 10.6, 5.6);
  yield;
  const five = [-18, -11.8, -5.7, 0.6, 6.8, 13];
  house(ne, five, 26, -11.2, 8.85, 10.95, 6.3);
  house(ne, five, -22, -61.4, 10, 11.5, 6.4);
  yield;
  // At the south end the ridges run the other way.
  house((x, y, z) => ne(z, y, x), [27, 34.8, 42, 50.2], -13, 10.6, 8.1, 10.4, 6);
  // Potting shed between the two big blocks, and the link to the show house.
  const f = (x: number, y: number, z: number) => ne(x, y, z);
  const wall = (p: V3, q: V3, y1: number) => D.quad([p[0], 4.4, p[2]], [q[0], 4.4, q[2]], [q[0], y1, q[2]], [p[0], y1, p[2]], BRICK, M.BRICK);
  const a = f(-18.6, 0, -11), b = f(13.4, 0, -11), c = f(13.4, 0, -22.2), d = f(-18.6, 0, -22.2), r0 = f(-18.9, 14.3, -16.5), r1 = f(13.7, 14.3, -16.5), up = (p: V3, y: number): V3 => [p[0], y, p[2]];
  wall(a, b, 10); wall(b, c, 10); wall(c, d, 10); wall(d, a, 10);
  D.quad(up(b, 10), up(c, 10), r1, r1, BRICK, M.BRICK); D.quad(up(d, 10), up(a, 10), r0, r0, BRICK, M.BRICK);
  D.quad(f(-18.9, 9.85, -10.6), f(13.7, 9.85, -10.6), r1, r0, SLATE, M.SHINGLE, true); D.quad(f(13.7, 9.85, -22.6), f(-18.9, 9.85, -22.6), r0, r1, SLATE, M.SHINGLE, true);
  D.box(14, 7, -53.2, 7.2, 5.2, 7.2, CREAM, M.CONCRETE, 'b'); D.box(14, 9.7, -53.2, 7.6, 0.3, 7.6, 0xb7b2a6);
}

/** Low wall under glass: outside, top and inside. */
export function foundation(D: Shape, P: V3[], top: number, bottom = 4.3, stone = STONE, code: number = M.STONE) {
  const n = P.length, W = 0.17, ring = n > 2 && abs(P[0][0] - P[n - 1][0]) + abs(P[0][2] - P[n - 1][2]) < 1e-6;
  /** Outwards from the run between two corners. */
  const out = (i: number) => { const a = P[i], b = P[i + 1], l = sqrt((b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2) || 1; return [(b[2] - a[2]) / l, -(b[0] - a[0]) / l]; };
  // At a corner both faces run on until they meet.
  const J = P.map((_, i) => { const u = out(i ? i - 1 : ring ? n - 2 : 0), v = out(i < n - 1 ? i : ring ? 0 : n - 2), k = W / max(0.25, 1 + u[0] * v[0] + u[1] * v[1]); return [(u[0] + v[0]) * k, (u[1] + v[1]) * k]; });
  const p = (i: number, s: number, y: number) => [P[i][0] + J[i][0] * s, y, P[i][2] + J[i][1] * s];
  for (let i = 0; i + 1 < n; i++) {
    const j = i + 1;
    D.quad(p(j, 1, bottom), p(i, 1, bottom), p(i, 1, top), p(j, 1, top), stone, code); D.quad(p(i, -1, bottom), p(j, -1, bottom), p(j, -1, top), p(i, -1, top), stone, code);
    D.quad(p(i, -1, top), p(j, -1, top), p(j, 1, top), p(i, 1, top), 0xc9c1b0, 0);
  }
  if (!ring) { D.quad(p(0, 1, bottom), p(0, -1, bottom), p(0, -1, top), p(0, 1, top), stone, code); D.quad(p(n - 1, -1, bottom), p(n - 1, 1, bottom), p(n - 1, 1, top), p(n - 1, -1, top), stone, code); }
}

/** Masonry round the visitor houses: plinths, the entrance with its two wings, and the service strip. */
export function masonry(D: Shape, S: Skin) {
  const o = RINGS[0], q = (x: number, z: number): V3 => [x, 0, z];
  // One wall all the way round, from one side of the front to the other.
  foundation(D, [
    q(10.3, 17.4), q(10.3, Z0 + o[2]), q(o[3], Z0 + o[2]), q(o[1], Z0 + o[4]), q(o[1], Z0 - o[4]), q(o[3], Z0 - o[2]), q(X.fernE, Z0 - o[2]), q(X.fernE, X.north), q(15.6, X.north), q(15.6, X.showN), q(-12.5, X.showN), q(-12.5, -49.35), q(-17.6, -49.35),
    ...Array.from({ length: 10 }, (_, i): V3 => { const t = PI * 1.5 - (i / 9) * PI; return [-17.6 + cos(t) * 5.45, 0, -43.9 + sin(t) * 5.45]; }), q(X.orchidW, X.north), q(X.orchidW, Z0 - o[2]), q(-o[3], Z0 - o[2]), q(-o[1], Z0 - o[4]), q(-o[1], Z0 + o[4]), q(-o[3], Z0 + o[2]), q(-10.3, Z0 + o[2]), q(-10.3, 17.4),
  ], BASE, 4.3, GOLD, G.RUBBLE);
  wings(D, S.steel); pavilion(S, D);
  // Back of the rock wall behind the orchids, plastered.
  D.quad([-5.33, MID - 0.2, X.back], [-5.33, MID - 0.2, X.north], [-5.33, 9.95, X.north], [-5.33, 9.95, X.back], 0x9a948a, 0);
  D.box(-3.7, (MID + 4.6) / 2, (X.back + X.north) / 2, 3.4, MID - 4.6, abs(X.north - X.back), 0x8f8a80, M.CONCRETE, 'b');
  // The gardeners' strip between the houses, open to the sky: a step up to it, pipes, a potting bench, soil and spare pots.
  D.box(-4.5, F + 0.098, X.back + 0.16, 1.6, 0.196, 0.32, 0xa79d8a);
  for (const x of [-5.15, -4.95]) D.beam([x, MID + 0.14, X.back - 1.2], [x, MID + 0.14, X.north], 0.1, 0x9aa19c);
  // They come up from a cast iron valve with a red wheel.
  D.box(-5.05, MID + 0.15, X.back - 1.14, 0.36, 0.3, 0.24, 0x5d6468, 0, 'b'); D.cyl(-5.05, X.back - 1.14, MID + 0.3, MID + 0.4, 0.03, 0.03, 6, 0x5d6468); D.cyl(-5.05, X.back - 1.14, MID + 0.4, MID + 0.43, 0.13, 0.13, 10, 0xb23a2e);
  const W = 0x9a7048, y = MID, z = YARD.z;
  D.box(YARD.x, y + 0.87, z, 0.7, 0.05, 2.2, W, M.BOARDS); D.box(YARD.x, y + 0.3, z, 0.6, 0.04, 2.0, W, M.BOARDS); for (const a of [-1, 1]) for (const b of [-0.29, 0.29]) D.box(YARD.x + b, y + 0.43, z + a * 1.02, 0.06, 0.86, 0.06, W, 0, 'tb');
  const pot = (x: number, h: number, q: number, r: number, stack = 1) => { for (let i = 0; i < stack; i++) { const b = h + i * r * 0.55; lathe(D, [[r * 0.68, b], [r * 0.94, b + r * 1.5], [r * 1.06, b + r * 1.5], [r * 1.06, b + r * 1.85], [r * 0.9, b + r * 1.85], [r * 0.84, b + r * 1.6], [0.004, b + r * 1.6]], 0xb5633f, 0, { n: 9, cx: x, cz: q }); } };
  pot(YARD.x, y + 0.895, z - 0.8, 0.13, 4); pot(YARD.x - 0.05, y + 0.895, z - 0.42, 0.1, 3); pot(YARD.x + 0.05, y + 0.895, z + 0.5, 0.16); pot(YARD.x, y + 0.32, z + 0.3, 0.15, 2); pot(YARD.x, y, z + 1.7, 0.24); pot(YARD.x + 0.05, y, z + 2.3, 0.2, 2);
  for (const [dz, h, t] of [[-2.0, 0.09, 0], [-2.05, 0.26, 0.12], [-1.95, 0.43, -0.1]]) { D.at(YARD.x - 0.05, y + h, z + dz, t); D.box(0, 0, 0, 0.5, 0.17, 0.8, [0x5f7a4a, 0x6b5a44, 0x5f7a4a][round(h * 6) % 3], M.FABRIC); D.at(0, 0, 0); }
}
