import { M } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { lathe, type V3 } from '../halls/form';
import { BASE, F, MID, X, YARD, Z0 } from './plan';
import { run, Skin, WHITE } from './skin';
import { G } from './glass';

const { sin, cos, min, max, PI, abs, sqrt, round } = Math;
const clamp = (v: number, a: number, b: number) => min(b, max(a, v));
/** Straight-line table: x to y. */
const table = (T: [number, number][]) => (x: number) => { let i = 1; while (i < T.length - 1 && x > T[i][0]) i++; const [a, b] = [T[i - 1], T[i]]; return a[1] + ((b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); };
const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const STONE = 0xb8b0a0, CREAM = 0xd8d2c3, BRICK = 0x94604a, SLATE = 0x6d6a66;

/** Palm house, from the plinth to the ridge: height, half length, half width, where the long side ends, half of the short end. */
const RINGS: number[][] = [[BASE, 25.9, 11.62, 19.4, 4.6], [8.35, 25.9, 11.62, 19.4, 4.6], [9.75, 24.3, 10.3, 18.75, 4.0], [11.6, 24.2, 10.15, 18.7, 3.95], [12.9, 22.3, 8.9, 17.9, 3.3], [14.3, 19.6, 6.9, 16.9, 2.3], [15.6, 17.2, 4.3, 15.9, 1.3], [16.9, 15, 0, 15, 0]];
const LANTERN = { x: 11.4, z: 6.35, y: 14.57, top: 18.15, tx: 10.75, tz: 5.5 };
/** Height of the main roof at a distance from its middle line, and of the front vault at a distance from its own. */
const roofAt = table([[0, 16.9], [4.3, 15.6], [6.9, 14.3], [8.9, 12.9], [10.15, 11.6]]), vaultAt = table([[0, 17], [2.05, 15.8], [4.1, 14.57], [4.6, 14.3], [6.9, 12.9], [7.6, 12.4]]);
/** Vault over the front wing: height, half width, where it starts in the main roof, and where its round end comes to. */
const VAULT: number[][] = [[12.4, 7.6, 9.6, 17.2], [12.9, 6.9, 9.12, 16.4], [14.3, 4.6, 7.12, 14.1], [14.57, 4.1, 6.57, 13.7], [15.8, 2.05, 6.57, 12.1], [17, 0, 6.57, 10.7]];
const LOBBY: number[][] = [[10.5, 3.9, 17.2, 24.6], [11.05, 3.2, 17.2, 23.9], [12.25, 1.6, 16.6, 22.4], [13.3, 0, 15.75, 21.2]];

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
    S.field([[9.75, 10.3, 7.6], [11.6, 10.15, 7.6], [12.4, 9.38, 7.6], [12.9, 8.9, 6.9], [14.3, 6.9, 4.6], [14.57, 6.35, 4.1]].map(([y, b, v]) => [11.4, 8.87, max(v, 6.33), v].map((x): V3 => [sx * x, y, Z0 + b])), { dir: [1, 0, 0], w: W, rails: (i) => [0.15, 0.13, 0, 0.07, 0.07, 0.14][i] });
    yield;
    frontWing(S, sx); yield;
  }
  const L = LANTERN, nine = steps(-L.x, L.x, 9), five = steps(-L.z, L.z, 5);
  S.field([[9.75, 10.3], [11.6, 10.15], [12.9, 8.9], [14.3, 6.9], [L.y, L.z]].map(([y, b]) => nine.map((x): V3 => [x, y, Z0 - b])), { dir: [1, 0, 0], w: W, rails: (i) => [0.15, 0.13, 0.07, 0.07, 0.14][i] });
  frontEnd(S); yield;
  // Lantern: walls that stand on the roofs, then a hipped roof of its own.
  const up: [number, number, number][] = [[L.top, L.tx, L.tz], [20.15, 8.15, 2.85], [22, 5.5, 0]];
  for (const s of [1, -1]) {
    S.field([nine.map((x): V3 => [x, s > 0 ? max(L.y, vaultAt(abs(x))) : L.y, Z0 + s * L.z]), nine.map((x): V3 => [(x * L.tx) / L.x, L.top, Z0 + s * L.tz])], { dir: [1, 0, 0], w: W, rails: () => 0.14 });
    S.field(up.map(([y, a, b]) => nine.map((x): V3 => [clamp((x * L.tx) / L.x, -a, a), y, Z0 + s * b])), { dir: [1, 0, 0], w: W, rails: (i) => (i === 2 ? 0.16 : 0.07) });
    S.field([five.map((z): V3 => [s * L.x, roofAt(abs(z)), Z0 + z]), five.map((z): V3 => [s * L.tx, L.top, Z0 + (z * L.tz) / L.z])], { dir: [0, 0, 1], w: W, rails: () => 0.14 });
    S.field(up.map(([y, a, b]) => five.map((z): V3 => [s * a, y, Z0 + clamp((z * L.tz) / L.z, -b, b)])), { dir: [0, 0, 1], w: W });
  }
  yield;
  // Vents along the ridges.
  const D = S.steel;
  D.box(0, 22.16, Z0, 11.4, 0.4, 0.62, WHITE, G.PAINT); D.box(0, 22.4, Z0, 11.6, 0.08, 0.86, WHITE, G.PAINT);
  for (const s of [1, -1]) D.box(s * 13.3, 17.06, Z0, 3.4, 0.4, 0.55, WHITE, G.PAINT);
  D.box(0, 17.16, 8.7, 0.55, 0.4, 3.8, WHITE, G.PAINT);
  // Slim columns under the clerestory and under the corners of the lantern.
  const post = (x: number, z: number, y: number, r = 0.06) => { D.cyl(x, z, F, y, r, r, 6, WHITE, G.PAINT, false); D.cyl(x, z, F, F + 0.3, r * 1.9, r * 1.5, 6, WHITE, G.PAINT, false); D.cyl(x, z, y - 0.35, y, r, r * 2, 6, WHITE, G.PAINT, false); };
  for (const p of POSTS) post(p[0], p[1], p[2], p[3]);
}
/** Steel columns indoors: x, z, top, radius. */
export const POSTS: [number, number, number, number][] = [
  ...[-1, 1].flatMap((s): [number, number, number, number][] => [[s * 11.4, Z0 - 6.2, 14.4, 0.1], [s * 11.4, Z0 + 6.75, 14.4, 0.1], [s * 7.7, 16.4, 12.3, 0.07], [s * 12.6, Z0 + 10.0, 9.7, 0.06], [s * 17.2, Z0 + 10.0, 9.7, 0.06], [s * 21.6, Z0 + 7.0, 9.7, 0.06], [s * 21.6, Z0 - 7.0, 9.7, 0.06], [s * 23.9, Z0 + 3.4, 9.7, 0.06], [s * 23.9, Z0 - 3.4, 9.7, 0.06], [s * 3.8, Z0 - 6.05, 14.4, 0.09]]),
];

function frontWing(S: Skin, sx: number) {
  const zs = [12, 14.6];
  S.field([[BASE, 10.3, 11.84], [8.35, 10.3, 11.84], [9.75, 7.75, 10.52]].map(([y, x, z]) => [z, max(z, 11.84), 13.7, 15.6, 17.4].map((q): V3 => [sx * x, y, q])), { dir: [0, 0, 1], rails: (i) => [0.12, 0.13, 0.15][i] });
  S.field([[9.75, 7.6, 10.52], [11.6, 7.6, 10.37], [12.4, 7.6, 9.6]].map(([y, x, z]) => [z, ...zs, 17.2].map((q): V3 => [sx * x, y, q])), { dir: [0, 0, 1], rails: (i) => [0.15, 0, 0.13][i] });
  S.field(VAULT.map(([y, w, a, b]) => [a, clamp(9.4, a, b), ...zs.map((z) => clamp(z, a, b)), b].map((z): V3 => [sx * w, y, z])), { dir: [0, 0, 1], rails: (i) => (i === 5 ? 0.15 : i === 3 ? 0 : 0.07) });
  // End wall above the flat blocks, then the lobby: glass above them and in front of them.
  S.field([9.5, 12.4].map((y) => [3.9, 5.75, 7.6].map((x): V3 => [sx * x, y, 17.2])), { dir: [1, 0, 0] });
  S.field([[10.5, 11.05, 12.25], [12.4, 12.4, 12.4]].map((h) => [3.9, 3.2, 1.6].map((x, j): V3 => [sx * x, h[j], 17.2])), { dir: [1, 0, 0], ribs: () => false });
  S.field([9.5, 10.5].map((y) => [17.2, 19, 20.9, 22.7, 24.6].map((z): V3 => [sx * 3.9, y, z])), { dir: [0, 0, 1], rails: () => 0.12 });
  S.field([BASE, 9.5].map((y) => [22.7, 24.6].map((z): V3 => [sx * 3.9, y, z])), { dir: [0, 0, 1] });
  S.field(LOBBY.map(([y, w, a, b]) => [a, clamp(19, a, b), clamp(20.9, a, b), b].map((z): V3 => [sx * w, y, z])), { dir: [0, 0, 1], rails: (i) => (i === 3 ? 0.13 : i ? 0.07 : 0.12) });
}

function frontEnd(S: Skin) {
  S.field(VAULT.map(([y, w, , b]) => [-7.6, -5.07, -2.53, 0, 2.53, 5.07, 7.6].map((x): V3 => [clamp(x, -w, w), y, b])), { dir: [1, 0, 0], rails: (i) => (i === 3 ? 0 : i ? 0.07 : 0.13) });
  S.field(LOBBY.map(([y, w, , b]) => [-3.9, -1.3, 1.3, 3.9].map((x): V3 => [clamp(x, -w, w), y, b])), { dir: [1, 0, 0] });
  // Front of the lobby with the way in.
  S.field([F + 0.05, 9.35, 10.5].map((y) => [-3.9, -2.6, -1.3, 1.3, 2.6, 3.9].map((x): V3 => [x, y, 24.6])), { dir: [1, 0, 0], w: 0.12, rails: () => 0.12, glass: (i, j) => i > 0 || j !== 2 });
  for (const x of [-1.3, 1.3]) S.field([F + 0.06, 9.28].map((y) => [24.5, 23.3].map((z): V3 => [x, y, z])), { dir: [0, 0, 1], w: 0.07, shadow: false });
}

/** Glass wall between two rooms, straight along x at z, with doorways. */
function divide(S: Skin, z: number, xs: number[], doors: number[], top: number) {
  // Doors stand open against their frames.
  for (const j of doors) for (const x of [xs[j], xs[j + 1]]) S.field([F + 0.05, F + 2.42].map((y) => [z - 0.06, z - 0.98].map((q): V3 => [x, y, q])), { dir: [0, 0, 1], w: 0.06, shadow: false });
  S.field([F + 0.02, F + 2.5, top].map((y) => xs.map((x): V3 => [x, y, z])), { dir: [1, 0, 0], w: 0.09, rails: (i) => [0, 0.1, 0.12][i], glass: (i, j) => i > 0 || !doors.includes(j), shadow: false });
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
  S.steel.box(6.8, 13.66, -23.9, 0.5, 0.36, 20.6, WHITE, G.PAINT);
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
  S.steel.box(-10.65, 12.75, -24, 0.7, 0.3, 28, WHITE, G.PAINT);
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
  S.steel.box(1.6, 13.16, mid, 27.6, 0.36, 0.55, WHITE, G.PAINT);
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
export function foundation(D: Shape, P: V3[], top: number, bottom = 4.3) {
  const n = P.length, W = 0.17, ring = n > 2 && abs(P[0][0] - P[n - 1][0]) + abs(P[0][2] - P[n - 1][2]) < 1e-6;
  /** Outwards from the run between two corners. */
  const out = (i: number) => { const a = P[i], b = P[i + 1], l = sqrt((b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2) || 1; return [(b[2] - a[2]) / l, -(b[0] - a[0]) / l]; };
  // At a corner both faces run on until they meet.
  const J = P.map((_, i) => { const u = out(i ? i - 1 : ring ? n - 2 : 0), v = out(i < n - 1 ? i : ring ? 0 : n - 2), k = W / max(0.25, 1 + u[0] * v[0] + u[1] * v[1]); return [(u[0] + v[0]) * k, (u[1] + v[1]) * k]; });
  const p = (i: number, s: number, y: number) => [P[i][0] + J[i][0] * s, y, P[i][2] + J[i][1] * s];
  for (let i = 0; i + 1 < n; i++) {
    const j = i + 1;
    D.quad(p(j, 1, bottom), p(i, 1, bottom), p(i, 1, top), p(j, 1, top), STONE, M.STONE); D.quad(p(i, -1, bottom), p(j, -1, bottom), p(j, -1, top), p(i, -1, top), STONE, M.STONE);
    D.quad(p(i, -1, top), p(j, -1, top), p(j, 1, top), p(i, 1, top), 0xc9c1b0, 0);
  }
  if (!ring) { D.quad(p(0, 1, bottom), p(0, -1, bottom), p(0, -1, top), p(0, 1, top), STONE, M.STONE); D.quad(p(n - 1, -1, bottom), p(n - 1, 1, bottom), p(n - 1, 1, top), p(n - 1, -1, top), STONE, M.STONE); }
}

/** Masonry round the visitor houses: plinths, the two flat blocks beside the lobby, the canopy and the service strip. */
export function masonry(D: Shape, S: Shape) {
  const o = RINGS[0], q = (x: number, z: number): V3 => [x, 0, z];
  // One wall all the way round, from one side of the front to the other.
  foundation(D, [
    q(10.3, 17.4), q(10.3, Z0 + o[2]), q(o[3], Z0 + o[2]), q(o[1], Z0 + o[4]), q(o[1], Z0 - o[4]), q(o[3], Z0 - o[2]), q(X.fernE, Z0 - o[2]), q(X.fernE, X.north), q(15.6, X.north), q(15.6, X.showN), q(-12.5, X.showN), q(-12.5, -49.35), q(-17.6, -49.35),
    ...Array.from({ length: 10 }, (_, i): V3 => { const t = PI * 1.5 - (i / 9) * PI; return [-17.6 + cos(t) * 5.45, 0, -43.9 + sin(t) * 5.45]; }), q(X.orchidW, X.north), q(X.orchidW, Z0 - o[2]), q(-o[3], Z0 - o[2]), q(-o[1], Z0 - o[4]), q(-o[1], Z0 + o[4]), q(-o[3], Z0 + o[2]), q(-10.3, Z0 + o[2]), q(-10.3, 17.4),
  ], BASE);
  for (const s of [1, -1]) {
    // The side towards the lobby has the sun almost along it, under an overhang: it goes with the steel, which takes no shadows.
    D.box(s * 7.1, 7.1, 20.05, 6.4, 5.0, 5.3, CREAM, M.CONCRETE, s > 0 ? 'bk' : 'bf'); S.box(s * 3.95, 8.1, 20.05, 0.1, 2.6, 5.3, 0xd6cfbf, M.CONCRETE, s > 0 ? 'btflr' : 'btklr'); D.box(s * 7.1, 9.5, 20.05, 6.8, 0.26, 5.7, 0xe5e0d3); D.box(s * 7.1, 7.0, 22.74, 6.5, 0.5, 0.08, 0xb8b0a0, 0, 'b');
    // Tall blind panels on the front, and a plain door on the lobby side.
    for (const k of [-1.9, 0, 1.9]) { D.box(s * 7.1 + k, 8.2, 22.72, 1.3, 1.7, 0.06, 0xe5e0d3); D.box(s * 7.1 + k, 8.2, 22.76, 1.1, 1.5, 0.04, 0x4c5a56, M.GLASS); }
    foundation(D, [q(s * 3.9, 22.7), q(s * 3.9, 24.6), q(s * 1.32, 24.6)], BASE);
    D.beam([s * 3.2, 5.8, 26.05], [s * 3.2, 9.4, 26.05], 0.11, WHITE);
  }
  D.box(0, 9.6, 25.45, 7.2, 0.46, 1.8, WHITE); D.box(0, 9.34, 25.45, 7.0, 0.08, 1.6, 0xd9d9d2);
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
