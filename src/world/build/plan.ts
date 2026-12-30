import type { Pack } from '../format';
import { C } from '../classes';
import { inRing } from '../collision';
import { STYLE } from '../palette';

/** What a module makes of the ground inside a ring (landmarks/ground.ts), in chunk metres. */
export interface Laying { ring: Float32Array; to: Record<number, number> }
/** Draws it into the raster of a block. */
function paint(out: Uint8Array, N: number, k: number, { ring: R, to }: Laying) {
  let lo = 1e9, hi = -1e9; for (let i = 1; i < R.length; i += 2) { lo = Math.min(lo, R[i]); hi = Math.max(hi, R[i]); }
  for (let j = Math.max(0, Math.ceil(lo * k - 0.5)); j <= Math.min(N - 1, hi * k - 0.5); j++) {
    const z = (j + 0.5) / k, X: number[] = []; for (let i = 0, h = R.length - 2; i < R.length; h = i, i += 2) if (R[i + 1] > z !== R[h + 1] > z) X.push(((R[h] - R[i]) * (z - R[i + 1])) / (R[h + 1] - R[i + 1]) + R[i]); X.sort((p, q) => p - q);
    for (let c = 0; c + 1 < X.length; c += 2) for (let i = Math.max(0, Math.ceil(X[c] * k - 0.5)); i < Math.min(N, X[c + 1] * k - 0.5); i++) out[j * N + i] = to[out[j * N + i]] ?? out[j * N + i];
  }
}

/** The ground of a chunk with the houses drawn in, half a metre to a cell. The raster of the map only says what the ground under a house is.
 *  `pads`: the floors of front porches (see houseTrim.ts), which are drawn in as well: gardens begin before them. */
export function withHouses(p: Pack, size: number, pads: number[] = [], laid?: Laying[]): Uint8Array | null {
  const a = p.a, cls = a.cls as Uint8Array | undefined;
  if (!cls) return null;
  const out = cls.slice(), N = Math.round(Math.sqrt(cls.length)), k = N / size, mid = size / 2, { bp0, pr0, rv0, vxy, pz0, bgmed, bstyle } = a, X = new Float64Array(256);
  for (const l of laid ?? []) paint(out, N, k, l);
  for (let b = 0; b < (bstyle?.length ?? 0); b++) {
    if (bstyle[b] === STYLE.CANOPY) continue;
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      if (pz0[q] > bgmed[b] + 200) continue; // what hangs high over the ground leaves room below
      const s = rv0[pr0[q]], e = rv0[pr0[q + 1]]; let lo = 1e9, hi = -1e9;
      for (let i = s; i < e; i++) { const z = mid + vxy[i * 2 + 1] * 0.01; if (z < lo) lo = z; if (z > hi) hi = z; }
      for (let j = Math.max(0, Math.ceil(lo * k - 0.5)), J = Math.min(N - 1, Math.floor(hi * k - 0.5)); j <= J; j++) {
        const z = (j + 0.5) / k; let n = 0;
        for (let r = pr0[q]; r < pr0[q + 1]; r++) for (let i = rv0[r], l = rv0[r + 1], h = l - 1; i < l; h = i++) { const zi = mid + vxy[i * 2 + 1] * 0.01, zh = mid + vxy[h * 2 + 1] * 0.01; if (zi > z !== zh > z && n < 256) X[n++] = mid + (vxy[i * 2] + ((vxy[h * 2] - vxy[i * 2]) * (z - zi)) / (zh - zi)) * 0.01; }
        const row = X.subarray(0, n).sort();
        for (let c = 0; c + 1 < n; c += 2) out.fill(C.BUILDING, j * N + Math.max(0, Math.ceil(row[c] * k - 0.5)), j * N + Math.min(N, Math.floor(row[c + 1] * k - 0.5) + 1));
      }
    }
  }
  for (let q = 0; q < pads.length; q += 9) {
    const [x, z, w, u0, u1, w0, w1] = pads.slice(q, q + 7), c = Math.cos(w), s = Math.sin(w), at = (u: number, v: number) => [x + u * c + v * s, z - u * s + v * c], Q = [at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1)], X = Q.map((v) => v[0] * k), Z = Q.map((v) => v[1] * k);
    for (let j = Math.max(0, Math.floor(Math.min(...Z))); j <= Math.min(N - 1, Math.max(...Z)); j++) for (let i = Math.max(0, Math.floor(Math.min(...X))); i <= Math.min(N - 1, Math.max(...X)); i++) {
      const dx = (i + 0.5) / k - x, dz = (j + 0.5) / k - z, u = dx * c - dz * s, v = dx * s + dz * c;
      if (u > u0 && u < u1 && v > w0 && v < w1) out[j * N + i] = C.BUILDING;
    }
  }
  return out;
}

/** Where the edges of a ring run. Every ring has a number of its own, so that nothing has to be wiped out in between. */
let EDGES = new Int32Array(0), stamp = 0;
/** Asks whether a point lies in any of some rings, many thousand times: square metres that no edge runs through are answered once and for all. */
export function insideAny(rings: Float32Array[], size: number): (x: number, z: number) => boolean {
  if (!rings.length) return () => false;
  const M = Math.ceil(size), known = new Uint8Array(M * M), edge = EDGES.length >= M * M ? EDGES : (EDGES = new Int32Array(M * M)), lists = new Map<number, Float32Array[]>(), cut = (v: number) => Math.max(0, Math.min(M - 1, Math.floor(v))), E = 1e-3; // known: 1 in, 2 has to be asked
  rings.forEach((r) => {
    const mark = ++stamp; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const up = r[i + 1] > r[j + 1], ax = up ? r[j] : r[i], az = up ? r[j + 1] : r[i + 1], bx = up ? r[i] : r[j], bz = up ? r[i + 1] : r[j + 1]; // from low z to high z
      x0 = Math.min(x0, ax, bx); x1 = Math.max(x1, ax, bx); z0 = Math.min(z0, az); z1 = Math.max(z1, bz);
      if (bz + E < 0 || az - E >= M) continue;
      for (let v = cut(az - E); v <= cut(bz + E); v++) {
        const s = bz > az ? Math.max(0, Math.min(1, (v - E - az) / (bz - az))) : 0, t = bz > az ? Math.max(0, Math.min(1, (v + 1 + E - az) / (bz - az))) : 1, p = ax + (bx - ax) * s, q = ax + (bx - ax) * t, lo = Math.min(p, q) - E, hi = Math.max(p, q) + E;
        if (hi < 0 || lo >= M) continue;
        for (let u = cut(lo), e = cut(hi); u <= e; u++) edge[v * M + u] = mark;
      }
    }
    if (x1 < 0 || z1 < 0 || x0 >= M || z0 >= M) return;
    for (let v = cut(z0); v <= cut(z1); v++) for (let u = cut(x0), e = cut(x1), run = -1; u <= e; u++) {
      const o = v * M + u;
      if (edge[o] === mark) { if (!known[o]) known[o] = 2; run = -1; } else { if (run < 0) run = inRing(r, u + 0.5, v + 0.5) ? 1 : 0; if (run) known[o] = 1; }
    }
    for (let v = cut(z0) >> 3; v <= cut(z1) >> 3; v++) for (let u = cut(x0) >> 3; u <= cut(x1) >> 3; u++) { const k = v * 64 + u, c = lists.get(k); if (c) c.push(r); else lists.set(k, [r]); }
  });
  return (x, z) => {
    if (x < 0 || z < 0 || x >= M || z >= M) return rings.some((r) => inRing(r, x, z));
    const k = known[(z | 0) * M + (x | 0)];
    if (k !== 2) return k === 1;
    for (const r of lists.get((z >> 3) * 64 + (x >> 3))!) if (inRing(r, x, z)) return true;
    return false;
  };
}
