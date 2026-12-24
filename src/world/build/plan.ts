import type { Pack } from '../format';
import { C } from '../classes';
import { STYLE } from '../palette';

/** The ground of a chunk with the houses drawn in, half a metre to a cell. The raster of the map only says what the ground under a house is.
 *  `pads`: the floors of front porches (see houseTrim.ts), which are drawn in as well: gardens begin before them. */
export function withHouses(p: Pack, size: number, pads: number[] = []): Uint8Array | null {
  const a = p.a, cls = a.cls as Uint8Array | undefined;
  if (!cls) return null;
  const out = cls.slice(), N = Math.round(Math.sqrt(cls.length)), k = N / size, mid = size / 2, { bp0, pr0, rv0, vxy, pz0, bgmed, bstyle } = a, X = new Float64Array(256);
  for (let b = 0; b < (bstyle?.length ?? 0); b++) {
    if (bstyle[b] === STYLE.CANOPY) continue;
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      if (q > bp0[b] && pz0[q] > bgmed[b] + 200) continue; // what hangs high over the ground leaves room below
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
