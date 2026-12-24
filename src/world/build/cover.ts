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

/** Steps to the nearest marked cell, straight 5 and across 7. The raster has a rim of one cell all round, so that nobody has to ask where it ends: a chunk has a quarter of a million cells. */
function spread(d: Uint16Array, w: number) {
  for (let j = 1; j < w - 1; j++) for (let o = j * w + 1, e = o + w - 2, was = FAR; o < e; o++) {
    let v = d[o];
    if (v) {
      const a = was + 5, b = d[o - w] + 5, c = d[o - w - 1] + 7, f = d[o - w + 1] + 7;
      if (a < v) v = a; if (b < v) v = b; if (c < v) v = c; if (f < v) v = f;
      d[o] = v;
    }
    was = v;
  }
  for (let j = w - 2; j > 0; j--) for (let o = j * w + w - 2, e = j * w, was = FAR; o > e; o--) {
    let v = d[o];
    if (v) {
      const a = was + 5, b = d[o + w] + 5, c = d[o + w + 1] + 7, f = d[o + w - 1] + 7;
      if (a < v) v = a; if (b < v) v = b; if (c < v) v = c; if (f < v) v = f;
      d[o] = v;
    }
    was = v;
  }
}
/** As far as it gets, and the sum of the four cells of a metre above which a place is as wide as it gets. */
const FAR = 9999, TOP = 640;

/** Pages per chunk. The first: metres to the next other surface (up to EDGE), crown overhead, nearness of a trunk, metres to a wall or to water (up to WALL).
 *  The second: half the width of the street, walk or lawn one is on (up to WIDE), share of meadow, share of woods, shade on the north side of buildings. */
export const PAGES = 2, WIDE = 16;
/** Side of a page in metres, side of the map of classes, the same with a rim, and the bytes of a page. */
const M = COVER, N = M * 2, B = N + 2, P = M * M * 4;
/** Paper to work on, the same for every block: two megabytes that would have to be found, cleared and collected again each time. */
const { edge, wall, kin, E, W, V, G, A, mid, wild } = (() => { const M = COVER * COVER, B = (COVER * 2 + 2) ** 2; return { edge: new Uint16Array(B), wall: new Uint16Array(B), kin: new Uint8Array(B), E: new Float32Array(M), W: new Float32Array(M), V: new Float32Array(M), G: new Uint8Array(M), A: new Uint16Array(M), mid: new Uint8Array(M), /** Square metres with prairie or wood in or beside them. */ wild: new Uint8Array(M) }; })();
const SOLID = new Uint8Array(256).map((_, c) => (c === C.BUILDING || isWater(c) ? 1 : 0));
/** Metres over which the shade behind a building runs out. */
const LEE = 14;
/** A chunk knows its own trees only. What they do to the ground fades over so many metres before its end, or it would be cut off along a line. */
const RIM = 5;

// Every stage is a function of its own. In one long function the browser throws its translated code away again and again, whenever it comes to a part it had not seen yet when it translated it.
/** What kind of ground every cell is, and where houses and water are. Says whether there is any prairie or wood. */
function kinds(cls: Uint8Array): boolean {
  let any = false; edge.fill(FAR); wall.fill(FAR);
  for (let j = 0, o = 0; j < N; j++) for (let i = 0, q = (j + 1) * B + 1; i < N; i++, o++, q++) {
    const c = cls[o]; kin[q] = GROUP[c]; if (SOLID[c]) wall[q] = 0;
    else if (c === C.MEADOW || c === C.WOODS) { if (!any) { any = true; wild.fill(0); } for (let v = Math.max(0, (j - 1) >> 1), J = Math.min(M - 1, (j + 1) >> 1); v <= J; v++) for (let u = Math.max(0, (i - 1) >> 1), I = Math.min(M - 1, (i + 1) >> 1); u <= I; u++) wild[v * M + u] = 1; }
  }
  // The rim is of the same kind as what it touches: the end of the chunk is no edge.
  for (let q = 1; q <= N; q++) { kin[q] = kin[B + q]; kin[(N + 1) * B + q] = kin[N * B + q]; kin[q * B] = kin[q * B + 1]; kin[q * B + N + 1] = kin[q * B + N]; }
  return any;
}
/** Where one kind of ground ends and another begins. */
function borders() {
  // The first pass leaves zeros alone, so edges start at 2: the border runs along the side of a cell, not through its middle.
  for (let j = 1; j <= N; j++) for (let q = j * B + 1, e = q + N; q < e; q++) { const g = kin[q]; if (kin[q - 1] !== g || kin[q - B] !== g || kin[q + 1] !== g || kin[q + B] !== g) edge[q] = 2; }
}
/** The first page but for the trees. */
function means(cls: Uint8Array, out: Uint8Array, per: number) {
  for (let j = 0, o = 0; j < M; j++) for (let i = 0; i < M; i++, o++) {
    const q = (j * 2 + 1) * B + i * 2 + 1, e = edge[q] + edge[q + 1] + edge[q + B] + edge[q + B + 1], w = wall[q] + wall[q + 1] + wall[q + B] + wall[q + B + 1], c = (mid[o] = cls[(j * 2 + 1) * N + i * 2 + 1]);
    E[o] = Math.min(WIDE, (e / 4) * per); A[o] = Math.min(TOP, e); G[o] = GROUP[c];
    out[o * 4] = Math.min(255, (E[o] / EDGE) * 255); out[o * 4 + 3] = Math.min(255, (((w / 4) * per) / WALL) * 255);
  }
}
/** How wide a street or a lawn is: every spot gets the radius of the largest circle that fits in and still covers it. */
function widths() {
  W.fill(0);
  const mids: number[] = [], order = new Uint32Array(TOP + 2);
  // The rim counts too: a lawn that goes on in the next chunk is widest there, and would pass for a strip along the street otherwise.
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const o = j * M + i, e = E[o] + 1e-3; if (E[o] > 0.9 && (!i || e >= E[o - 1]) && (i === M - 1 || e >= E[o + 1]) && (!j || e >= E[o - M]) && (j === M - 1 || e >= E[o + M])) { mids.push(o); order[TOP - A[o] + 1]++; } }
  // The largest first. There are few different widths, so they are counted instead of compared.
  for (let q = 1; q <= TOP; q++) order[q] += order[q - 1];
  const from = new Uint32Array(mids.length); for (const o of mids) from[order[TOP - A[o]]++] = o;
  for (const o of from) {
    const r = E[o]; if (W[o] >= r * 0.96) continue;
    const ci = o % M, cj = (o - ci) / M, R = Math.ceil(r), rr = (r + 0.7) ** 2, g = G[o];
    for (let j = Math.max(0, cj - R); j <= Math.min(M - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(M - 1, ci + R); i++) { const q = j * M + i; if (!W[q] && G[q] === g && (i - ci) * (i - ci) + (j - cj) * (j - cj) <= rr) W[q] = r; }
  }
}
function smooth(step: number) {
  V.set(W);
  for (let j = 3; j < M - 3; j++) for (let i = 3; i < M - 3; i++) { const o = j * M + i; if (G[o] !== 1 && G[o] !== 4) continue; const g = G[o]; let s = 0, n = 0; for (let d = -3, q = o - 3 * step; d <= 3; d++, q += step) { if (G[q] === g && V[q]) { s += V[q]; n++; } } if (n) W[o] = s / n; }
}
/** The second page. */
function lies(cls: Uint8Array, out: Uint8Array, any: boolean) {
  const lee = new Float32Array(M);
  for (let j = M - 1; j >= 0; j--) for (let i = 0; i < M; i++) { // the sun stands in the south. The next chunk to the north does not know this one's houses, so their shade is gone where it begins
    const o = j * M + i, q = P + o * 4;
    let meadow = 0, woods = 0, n = 1;
    if (any && wild[o]) { const a = Math.max(0, i * 2 - 1), b = Math.min(N, i * 2 + 3), c = Math.max(0, j * 2 - 1), d = Math.min(N, j * 2 + 3); n = (b - a) * (d - c); for (let v = c; v < d; v++) for (let u = a; u < b; u++) { const t = cls[v * N + u]; if (t === C.MEADOW) meadow++; else if (t === C.WOODS) woods++; } }
    const l = (lee[i] = mid[o] === C.BUILDING ? 1 : Math.max(0, lee[i] - 1 / LEE));
    out[q] = Math.min(255, ((W[o] || E[o]) / WIDE) * 255); if (meadow) out[q + 1] = (meadow / n) * 255; if (woods) out[q + 2] = (woods / n) * 255; out[q + 3] = l * Math.min(1, (j + 0.5) / 9) * 255;
  }
}
const soft = (i: number, j: number) => G[Math.min(M - 1, Math.max(0, j)) * M + Math.min(M - 1, Math.max(0, i))] === 3;
function windows(out: Uint8Array, shops: number[]) {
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
}
function roofs(out: Uint8Array, over: number[]) {
  for (let t = 0; t < over.length; t += 6) {
    const [ax, az, bx, bz, cx, cz] = over.slice(t, t + 6), D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-6) continue;
    for (let j = Math.max(0, Math.floor(Math.min(az, bz, cz))); j <= Math.min(M - 1, Math.max(az, bz, cz)); j++) for (let i = Math.max(0, Math.floor(Math.min(ax, bx, cx))); i <= Math.min(M - 1, Math.max(ax, bx, cx)); i++) {
      const x = i + 0.5, z = j + 0.5, p = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, q = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D;
      if (p > -0.02 && q > -0.02 && p + q < 1.02) { const o = P + (j * M + i) * 4 + 3; out[o] = Math.max(out[o], 245); }
    }
  }
}
function crowns(out: Uint8Array, trees: Instances) {
  for (let t = 0; t < trees.n; t++) {
    const q = t * 16, x = trees.m[q + 12], z = trees.m[q + 14], r = Math.hypot(trees.m[q], trees.m[q + 2]) * 1.15, R = Math.ceil(r + 1), ci = Math.floor(x), cj = Math.floor(z);
    for (let j = Math.max(0, cj - R); j <= Math.min(M - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(M - 1, ci + R); i++) {
      const u = i + 0.5 - x, v = j + 0.5 - z, dd = u * u + v * v, o = (j * M + i) * 4, rim = Math.min(1, (Math.min(i, j, M - 1 - i, M - 1 - j) + 0.5) / RIM), c = (1 - dd / (r * r)) * 200 * rim;
      if (c > 0) out[o + 1] = Math.min(255, out[o + 1] + c * (1 - out[o + 1] / 300));
      if (dd < 9) out[o + 2] = Math.max(out[o + 2], (1 - Math.sqrt(dd) / 3) * 255 * rim);
    }
  }
}

/** `over`: x and z of the corners of what hangs over the ground, such as the tracks of the L: three corners each. It is as dim there as right behind a house.
 *  `shops`: both ends of every shop window at the ground and the way it faces. Hard ground before it has the light of the window in the place of the woods, which only soft ground has. */
export function buildCover(cls: Uint8Array, trees: Instances, size: number, over: number[] = [], shops: number[] = []): Uint8Array {
  const out = new Uint8Array(P * PAGES), any = kinds(cls);
  borders(); spread(edge, B); spread(wall, B); means(cls, out, (size / N) / 5); widths();
  smooth(1); smooth(M); // or tire tracks would jump sideways wherever a street gets wider
  lies(cls, out, any); windows(out, shops); roofs(out, over); crowns(out, trees);
  return out;
}

/** Patches of soil count as if a trunk stood there. `beds`: middle, turn, half length and half width of each. */
export function soil(out: Uint8Array, beds: number[]) {
  const M = COVER;
  for (let b = 0; b < beds.length; b += 5) {
    const x = beds[b], z = beds[b + 1], hx = beds[b + 3], hz = beds[b + 4], c = Math.cos(beds[b + 2]), s = Math.sin(beds[b + 2]), R = Math.sqrt(hx * hx + hz * hz) + 2.3;
    for (let j = Math.max(0, Math.floor(z - R)); j <= Math.min(M - 1, z + R); j++) for (let i = Math.max(0, Math.floor(x - R)); i <= Math.min(M - 1, x + R); i++) {
      const u = i + 0.5 - x, v = j + 0.5 - z, dx = Math.abs(u * c - v * s) - hx, dz = Math.abs(u * s + v * c) - hz; if (dx > 2.28 || dz > 2.28) continue;
      const d = (dx > 0 && dz > 0 ? Math.sqrt(dx * dx + dz * dz) : Math.max(dx, dz)), o = (j * M + i) * 4;
      out[o + 2] = Math.max(out[o + 2], Math.min(1, Math.max(0, 1 - (d + 0.72) / 3)) * 255);
    }
  }
}
