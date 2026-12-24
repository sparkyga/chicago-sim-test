import { POINTS } from '../../game/lamps';
import { C } from '../../world/classes';
import type { World } from '../../world/world';

export interface Star { x: number; z: number; corner: string; plate: readonly string[] }
/** The four roofs with a star, all in one line, 1.4 km apart, halfway between river and lake, and what stands on each switch box. The fifth is the empty one. */
export const STARS: readonly Star[] = [
  { x: -765, z: -1917, corner: 'Nelson and Racine', plate: ['1812.', 'THE FORT.', 'BURNED DOWN.'] },
  { x: -121, z: -626, corner: 'Fullerton and Fremont', plate: ['1871.', 'THE FIRE.', 'BURNED DOWN.'] },
  { x: 611, z: 641, corner: 'Menomonee and Mohawk', plate: ['1893.', 'THE FAIR.', 'BURNED DOWN.'] },
  { x: 1318, z: 1875, corner: 'Elm and Wells', plate: ['1933.', 'THE OTHER FAIR.', 'MADE MONEY.'] },
  { x: -1547, z: -3219, corner: 'Ashland and Waveland', plate: ['NUMBER FIVE.', 'TO BE', 'ANNOUNCED.'] },
];
/** The row from the first to the fourth, and across it toward the lake. */
const L = Math.hypot(STARS[3].x - STARS[0].x, STARS[3].z - STARS[0].z);
export const U = [(STARS[3].x - STARS[0].x) / L, (STARS[3].z - STARS[0].z) / L] as const, V = [U[1], -U[0]] as const;

/** Radius of a star of lamps, how far from the river the lamps are blue, how far from the shore the lake is, and the ball that rolls along the shore: where it does not fit in there are no bays. */
export const R = 430;
/** Seconds on the clock of the lamps (`g.lamps.clock`): the river from Goose Island up to Belmont, the lake back down along the shore, and all stars at once. */
export const RIVER_AT = [0.4, 3.4] as const, LAKE_AT = [3.0, 6.2] as const, RED_AT = 7;
const byte = (t: number) => Math.round(Math.min(10, Math.max(0, t)) * 25);
const RIVER = 95, LAKE = 340, BALL = 900, P30 = Math.PI / 6;

/** Inside a star with six points around (0, 0), one of them toward the lake? */
export function inStar(x: number, z: number, r = R) {
  const a = x * U[0] + z * U[1], b = x * V[0] + z * V[1], d = Math.hypot(a, b);
  if (d > r) return false;
  const t = Math.atan2(a, b) + P30, k = Math.abs(t - Math.floor(t / (2 * P30)) * 2 * P30 - P30);
  return d < (r * Math.sin(P30 / 2)) / Math.sin(P30 / 2 + k);
}

/** Squares of the distance to the nearest 0 along one line: Felzenszwalb and Huttenlocher. */
function line(f: Float32Array, n: number, d: Float32Array, v: Int32Array, z: Float32Array) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = 0;
    do { const p = v[k]; s = (f[q] + q * q - (f[p] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && --k >= 0);
    v[++k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; d[q] = (q - v[j]) ** 2 + f[v[j]]; }
}
/** Distance in points to the nearest 0 of `g`, in place. */
function* distance(g: Float32Array, n: number) {
  const f = new Float32Array(n), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) f[j] = g[j * n + i]; line(f, n, d, v, z); for (let j = 0; j < n; j++) g[j * n + i] = d[j]; if (i % 4 === 3) yield; }
  for (let j = 0; j < n; j++) { f.set(g.subarray(j * n, j * n + n)); line(f, n, d, v, z); for (let i = 0; i < n; i++) g[j * n + i] = Math.sqrt(d[i]); if (j % 8 === 7) yield; }
}

const soft = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Where the flag ends: past it the lamps of the city go on as always. */
const inside = (x: number, z: number) => soft(-3380, -2900, x) * soft(-4080, -3680, z) * soft(2640, 2120, z);

/** Ground a lamp may stand on, the best first: behind the houses, along paths, then wherever there is room. */
const STANDS = [C.ALLEY, C.SERVICE, C.PARKING, C.PATH, C.SIDEWALK, C.STREET, C.PLAZA, C.PAVED];

export interface FlagMap { /** For `g.lamps.paint`. */ tex: Uint8Array; /** More lamps, x, z and color (1 white, 2 blue, 3 red): street lamps alone are too few to draw a star or to fill a field, and along the river there are hardly any. */ more: number[] }
/** The flag as a picture for the lamps: white, the river and the shore of the lake light blue, a red star around each of `stars`. Made a little at a time: run it until it is done. */
export function* flagMap(w: World, stars: readonly { x: number; z: number }[]): Generator<void, FlagMap> {
  const n = POINTS, M = w.man, side = M.chunk * M.nx, m = side / n, O = M.overview, out = new Uint8Array(n * n * 4), far = 1e10, at = (x: number, z: number) => w.overview[Math.floor((z - M.z0) / O.res) * O.w + Math.floor((x - M.x0) / O.res)];
  const wet = new Float32Array(n * n), dry = new Float32Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) { const c = at(M.x0 + (i + 0.5) * m, M.z0 + (j + 0.5) * m), q = j * n + i; wet[q] = c === C.RIVER ? 0 : far; dry[q] = c === C.LAKE || c === C.NONE ? far : 1; }
    if (j % 8 === 7) yield;
  }
  // Only the mainland counts, not the breakwaters.
  const todo = [Math.floor((STARS[0].z - M.z0) / m) * n + Math.floor((STARS[0].x - M.x0) / m)]; dry[todo[0]] = 0;
  for (let k = 0; todo.length; k++) {
    const q = todo.pop()!, i = q % n;
    for (const o of [i > 0 ? q - 1 : q, i < n - 1 ? q + 1 : q, q - n, q + n]) if (dry[o] === 1) { dry[o] = 0; todo.push(o); }
    if (k % 6000 === 5999) yield;
  }
  const lake = new Uint8Array(n * n), open = new Float32Array(n * n);
  for (let j = 0; j < n; j++) { for (let q = j * n; q < j * n + n; q++) { lake[q] = dry[q] === far ? 1 : 0; if (dry[q]) dry[q] = far; } if (j % 64 === 63) yield; }
  yield* distance(wet, n); yield* distance(dry, n);
  for (let j = 0; j < n; j++) { for (let q = j * n; q < j * n + n; q++) open[q] = dry[q] * m >= BALL ? 0 : far; if (j % 64 === 63) yield; }
  yield* distance(open, n);
  for (let j = 0; j < n; j++) {
    const z = M.z0 + (j + 0.5) * m;
    for (let i = 0; i < n; i++) {
      const q = j * n + i, x = M.x0 + (i + 0.5) * m, k = 255 * inside(x, z), north = Math.min(1, Math.max(0, (2300 - z) / 6200));
      if (lake[q]) { out[q * 4 + 3] = byte(LAKE_AT[1] + (LAKE_AT[0] - LAKE_AT[1]) * north); out[q * 4 + 1] = k * soft(BALL - LAKE, BALL - LAKE + 80, open[q] * m); continue; }
      const blue = soft(RIVER, RIVER - 30, wet[q] * m);
      out[q * 4] = k * (1 - blue); out[q * 4 + 1] = k * blue; out[q * 4 + 3] = byte(RIVER_AT[0] + (RIVER_AT[1] - RIVER_AT[0]) * north);
    }
    if (j % 8 === 7) yield;
  }
  const more: number[] = [];
  for (const s of stars) {
    const a = (v: number, o: number) => Math.floor((v - o) / m);
    for (let j = a(s.z - R, M.z0); j <= a(s.z + R, M.z0); j++) { if (j % 8 === 7) yield; for (let i = a(s.x - R, M.x0); i <= a(s.x + R, M.x0); i++) {
      let k = 0; for (const p of [0.25, 0.75]) for (const o of [0.25, 0.75]) if (inStar(M.x0 + (i + p) * m - s.x, M.z0 + (j + o) * m - s.z)) k += 0.25;
      if (k > 0) { const q = (j * n + i) * 4; out[q] *= 1 - k; out[q + 1] *= 1 - k; out[q + 2] = 255 * k; out[q + 3] = byte(RED_AT + 0.6 * Math.hypot(M.x0 + (i + 0.5) * m - s.x, M.z0 + (j + 0.5) * m - s.z) / R); }
    } }
  }
  // Every so many metres one more, where the best ground is.
  function* sow(x0: number, z0: number, x1: number, z1: number, color: number, ok: (x: number, z: number) => boolean, EVERY = 34) {
    for (let u = x0; u < x1; u += EVERY) {
      for (let v = z0; v < z1; v += EVERY) {
        let best = 99, bx = 0, bz = 0;
        for (let o = 2; o < EVERY; o += 6) for (let p = 2; p < EVERY; p += 6) {
          const x = u + o, z = v + p; if (!ok(x, z)) continue;
          const c = STANDS.indexOf(at(x, z) as never), f = (c < 0 ? 20 : c) + 0.06 * Math.hypot(o - EVERY / 2, p - EVERY / 2);
          if (f < best) { best = f; bx = x; bz = z; }
        }
        if (best < 99) more.push(bx, bz, color);
      }
      yield;
    }
  }
  for (const s of stars) yield* sow(s.x - R, s.z - R, s.x + R, s.z + R, 3, (x, z) => inStar(x - s.x, z - s.z, R - 12));
  const river = (x: number, z: number) => wet[Math.floor((z - M.z0) / m) * n + Math.floor((x - M.x0) / m)] * m;
  yield* sow(-3200, -3900, 1500, 2500, 2, (x, z) => { const d = river(x, z); return d > 9 && d < RIVER - 25 && inside(x, z) > 0.3; });
  // And between the streets, or the field would be a net and not white. Not in parks, on the tracks and on the water.
  yield* sow(-3380, -4080, 2700, 2640, 1, (x, z) => out[(Math.floor((z - M.z0) / m) * n + Math.floor((x - M.x0) / m)) * 4] > 120 && STANDS.includes(at(x, z) as never), 46);
  return { tex: out, more };
}
