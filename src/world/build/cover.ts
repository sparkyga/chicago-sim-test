import { C, isWater } from '../classes';
import type { Instances } from './plants';

/** What lies on the ground depends on more than its class. One texel per metre: distance to the next other surface, how much crown is overhead,
 *  how near a trunk is, and how near a wall or the water. */
export const COVER = 256;
/** Metres that the first and the last channel reach. */
export const EDGE = 8, WALL = 12;

const GROUP = new Uint8Array(256).fill(7);
for (const c of [C.STREET, C.HIGHWAY, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]) GROUP[c] = 1;
for (const c of [C.SIDEWALK, C.PLAZA, C.PAVED, C.CURB, C.STEPS]) GROUP[c] = 2;
for (const c of [C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.DIRT, C.PITCH]) GROUP[c] = 3;
for (const c of [C.ALLEY, C.SERVICE, C.PARKING, C.LOT_PAINT]) GROUP[c] = 4;
for (const c of [C.PATH, C.TRAIL]) GROUP[c] = 5;
for (const c of [C.LAKE, C.RIVER, C.POND]) GROUP[c] = 6;
GROUP[C.SAND] = 8;

/** Steps to the nearest marked cell of an n x n raster, straight 5 and across 7. */
function spread(d: Uint16Array, n: number) {
  for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o++) {
    let v = d[o]; if (!v) continue;
    if (i) v = Math.min(v, d[o - 1] + 5); if (j) { v = Math.min(v, d[o - n] + 5); if (i) v = Math.min(v, d[o - n - 1] + 7); if (i < n - 1) v = Math.min(v, d[o - n + 1] + 7); }
    d[o] = v;
  }
  for (let j = n - 1, o = n * n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--, o--) {
    let v = d[o]; if (!v) continue;
    if (i < n - 1) v = Math.min(v, d[o + 1] + 5); if (j < n - 1) { v = Math.min(v, d[o + n] + 5); if (i < n - 1) v = Math.min(v, d[o + n + 1] + 7); if (i) v = Math.min(v, d[o + n - 1] + 7); }
    d[o] = v;
  }
}

/** Pages per chunk. The first: metres to the next other surface (up to EDGE), crown overhead, nearness of a trunk, metres to a wall or to water (up to WALL).
 *  The second: half the width of the street, walk or lawn one is on (up to WIDE), share of meadow, share of woods, shade on the north side of buildings. */
export const PAGES = 2, WIDE = 16;
/** Metres over which the shade behind a building runs out. */
const LEE = 14;

/** `over`: x and z of the corners of what hangs over the ground, such as the tracks of the L: three corners each. It is as dim there as right behind a house.
 *  `shops`: both ends of every shop window at the ground and the way it faces. Hard ground before it has the light of the window in the place of the woods, which only soft ground has.
 *  `beds`: middle, turn, half length and half width of patches of soil, which count as if a trunk stood there. */
export function buildCover(cls: Uint8Array, trees: Instances, size: number, beds: number[] = [], over: number[] = [], shops: number[] = []): Uint8Array {
  const N = Math.round(Math.sqrt(cls.length)), M = COVER, k = N / M, per = (size / N) / 5, P = M * M * 4, out = new Uint8Array(P * PAGES), edge = new Uint16Array(N * N).fill(9999), wall = new Uint16Array(N * N).fill(9999);
  const kin = new Uint8Array(N * N); let wild = false; // any prairie or wood here?
  for (let o = 0; o < N * N; o++) { const c = cls[o]; kin[o] = GROUP[c]; if (c === C.BUILDING || isWater(c)) wall[o] = 0; else if (c === C.MEADOW || c === C.WOODS) wild = true; }
  for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++, o++) { const g = kin[o]; if ((i && kin[o - 1] !== g) || (j && kin[o - N] !== g) || (i < N - 1 && kin[o + 1] !== g) || (j < N - 1 && kin[o + N] !== g)) edge[o] = 2; }
  // The first pass leaves zeros alone, so edges start at 2: the border runs along the side of a cell, not through its middle.
  spread(edge, N); spread(wall, N);
  const at = (d: Uint16Array, i: number, j: number) => { let s = 0; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) s += d[(j * k + b) * N + i * k + a]; return (s / (k * k)) * per; };
  const E = new Float32Array(M * M), W = new Float32Array(M * M), G = new Uint8Array(M * M);
  for (let j = 0, o = 0; j < M; j++) for (let i = 0; i < M; i++, o++) {
    E[o] = Math.min(WIDE, at(edge, i, j)); G[o] = GROUP[cls[Math.floor((j + 0.5) * k) * N + Math.floor((i + 0.5) * k)]];
    out[o * 4] = Math.min(255, (E[o] / EDGE) * 255); out[o * 4 + 3] = Math.min(255, (at(wall, i, j) / WALL) * 255);
  }
  // How wide a street or a lawn is: every spot gets the radius of the largest circle that fits in and still covers it.
  const mids: number[] = [];
  for (let j = 1; j < M - 1; j++) for (let i = 1; i < M - 1; i++) { const o = j * M + i, e = E[o] + 1e-3; if (E[o] > 0.9 && e >= E[o - 1] && e >= E[o + 1] && e >= E[o - M] && e >= E[o + M]) mids.push(o); }
  mids.sort((a, b) => E[b] - E[a]);
  for (const o of mids) {
    const r = E[o]; if (W[o] >= r * 0.96) continue;
    const ci = o % M, cj = (o - ci) / M, R = Math.ceil(r), rr = (r + 0.7) ** 2;
    for (let j = Math.max(0, cj - R); j <= Math.min(M - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(M - 1, ci + R); i++) { const q = j * M + i; if (!W[q] && G[q] === G[o] && (i - ci) ** 2 + (j - cj) ** 2 <= rr) W[q] = r; }
  }
  // Smoothed, or tire tracks would jump sideways wherever a street gets wider.
  for (const step of [1, M]) { const V = W.slice(); for (let j = 3; j < M - 3; j++) for (let i = 3; i < M - 3; i++) { const o = j * M + i; if (G[o] !== 1 && G[o] !== 4) continue; let s = 0, n = 0; for (let d = -3; d <= 3; d++) { const q = o + d * step; if (G[q] === G[o] && V[q]) { s += V[q]; n++; } } if (n) W[o] = s / n; } }
  const lee = new Float32Array(M);
  for (let j = M - 1; j >= 0; j--) for (let i = 0; i < M; i++) { // the sun stands in the south
    const q = P + (j * M + i) * 4, mid = Math.floor((j + 0.5) * k) * N + Math.floor((i + 0.5) * k);
    let meadow = 0, woods = 0, n = 1;
    if (wild) { const a = Math.max(0, i * k - 1), b = Math.min(N, i * k + k + 1), c = Math.max(0, j * k - 1), d = Math.min(N, j * k + k + 1); n = (b - a) * (d - c); for (let v = c; v < d; v++) for (let u = a; u < b; u++) { const t = cls[v * N + u]; if (t === C.MEADOW) meadow++; else if (t === C.WOODS) woods++; } }
    lee[i] = cls[mid] === C.BUILDING ? 1 : Math.max(0, lee[i] - 1 / LEE);
    out[q] = Math.min(255, ((W[j * M + i] || E[j * M + i]) / WIDE) * 255); out[q + 1] = (meadow / n) * 255; out[q + 2] = (woods / n) * 255; out[q + 3] = lee[i] * 255;
  }
  const soft = (i: number, j: number) => G[Math.min(M - 1, Math.max(0, j)) * M + Math.min(M - 1, Math.max(0, i))] === 3;
  for (let t = 0; t < shops.length; t += 6) {
    const [ax, az, bx, bz, nx, nz] = shops.slice(t, t + 6), L = Math.hypot(bx - ax, bz - az); if (L < 0.8) continue;
    const ux = (bx - ax) / L, uz = (bz - az) / L, F = 6.5, X = [ax, bx, ax + nx * F, bx + nx * F], Z = [az, bz, az + nz * F, bz + nz * F];
    for (let j = Math.max(0, Math.floor(Math.min(...Z)) - 1); j <= Math.min(M - 1, Math.max(...Z) + 1); j++) for (let i = Math.max(0, Math.floor(Math.min(...X)) - 1); i <= Math.min(M - 1, Math.max(...X) + 1); i++) {
      const x = i + 0.5 - ax, z = j + 0.5 - az, u = x * ux + z * uz, v = x * nx + z * nz; if (v < -1 || v > F) continue;
      const side = Math.max(0, -u, u - L), lit = (1 - Math.max(0, v) / F) ** 1.6 * Math.max(0, 1 - side / 2.5); if (lit <= 0.02) continue;
      let near = false; for (let b = -1; b <= 1 && !near; b++) for (let a = -1; a <= 1; a++) if (soft(i + a, j + b)) { near = true; break; }
      if (!near) { const o = P + (j * M + i) * 4 + 2; out[o] = Math.max(out[o], lit * 255); }
    }
  }
  for (let t = 0; t < over.length; t += 6) {
    const [ax, az, bx, bz, cx, cz] = over.slice(t, t + 6), D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-6) continue;
    for (let j = Math.max(0, Math.floor(Math.min(az, bz, cz))); j <= Math.min(M - 1, Math.max(az, bz, cz)); j++) for (let i = Math.max(0, Math.floor(Math.min(ax, bx, cx))); i <= Math.min(M - 1, Math.max(ax, bx, cx)); i++) {
      const x = i + 0.5, z = j + 0.5, p = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, q = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D;
      if (p > -0.02 && q > -0.02 && p + q < 1.02) { const o = P + (j * M + i) * 4 + 3; out[o] = Math.max(out[o], 245); }
    }
  }
  for (let t = 0; t < trees.n; t++) {
    const q = t * 16, x = trees.m[q + 12], z = trees.m[q + 14], r = Math.hypot(trees.m[q], trees.m[q + 2]) * 1.15, R = Math.ceil(r + 1), ci = Math.floor(x), cj = Math.floor(z);
    for (let j = Math.max(0, cj - R); j <= Math.min(M - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(M - 1, ci + R); i++) {
      const dd = (i + 0.5 - x) ** 2 + (j + 0.5 - z) ** 2, o = (j * M + i) * 4, c = (1 - dd / (r * r)) * 200;
      if (c > 0) out[o + 1] = Math.min(255, out[o + 1] + c * (1 - out[o + 1] / 300));
      if (dd < 9) out[o + 2] = Math.max(out[o + 2], (1 - Math.sqrt(dd) / 3) * 255);
    }
  }
  for (let b = 0; b < beds.length; b += 5) {
    const x = beds[b], z = beds[b + 1], hx = beds[b + 3], hz = beds[b + 4], c = Math.cos(beds[b + 2]), s = Math.sin(beds[b + 2]), R = Math.sqrt(hx * hx + hz * hz) + 2.3;
    for (let j = Math.max(0, Math.floor(z - R)); j <= Math.min(M - 1, z + R); j++) for (let i = Math.max(0, Math.floor(x - R)); i <= Math.min(M - 1, x + R); i++) {
      const u = i + 0.5 - x, v = j + 0.5 - z, dx = Math.abs(u * c - v * s) - hx, dz = Math.abs(u * s + v * c) - hz; if (dx > 2.28 || dz > 2.28) continue;
      const d = (dx > 0 && dz > 0 ? Math.sqrt(dx * dx + dz * dz) : Math.max(dx, dz)), o = (j * M + i) * 4;
      out[o + 2] = Math.max(out[o + 2], Math.min(1, Math.max(0, 1 - (d + 0.72) / 3)) * 255);
    }
  }
  return out;
}
