import type { Pack } from './format';
import { C, RAISE } from './classes';

/** Walkable surfaces above ground: bridge decks, platforms and L tracks. */
export interface DeckPack {
  /** x, z, y of three corners, then thickness and class: 11 floats each. */
  tri: Float32Array;
  start: Uint32Array;
  list: Uint32Array;
  /** Walls such as railings: ax, az, bx, bz, bottom, top. */
  segs: Float32Array;
}
const CELL = 4, N = 64, K = 11;

export function buildDecks(p: Pack, size: number): DeckPack | null {
  const a = p.a, q = size / 65535, tri: number[] = [], segs: number[] = [];
  if (a.di) for (let i = 0; i < a.di.length; i += 3) {
    for (let k = 0; k < 3; k++) { const v = a.di[i + k]; tri.push(a.dxy[v * 2] * q, a.dxy[v * 2 + 1] * q, a.dz[v] * 0.01 + RAISE[a.dk[v]]); }
    tri.push(a.dt[a.di[i]] * 0.1, a.dk[a.di[i]]);
  }
  if (a.dek) for (let i = 0; i < a.dek.length; i++) {
    const k = a.dek[i];
    if (k !== 1 && k !== 2 && k !== 5 && k !== 7) continue; // 5: the wall of a bank, 7: a railing that a landmark draws itself
    const ya = a.dez[i * 2] * 0.01, yb = a.dez[i * 2 + 1] * 0.01;
    segs.push(a.dex[i * 4] * q, a.dex[i * 4 + 1] * q, a.dex[i * 4 + 2] * q, a.dex[i * 4 + 3] * q, Math.min(ya, yb) - (k === 5 ? a.det[i] * 0.1 : 0.4), Math.max(ya, yb) + (k === 1 || k === 7 ? 1.05 : 0.86));
  }
  if (a.t0) for (let l = 0; l + 1 < a.t0.length; l++) for (let i = a.t0[l]; i + 1 < a.t0[l + 1]; i++) {
    if (!(a.tf[i] & 1)) continue;
    const ax = size / 2 + a.txy[i * 2] * 0.01, az = size / 2 + a.txy[i * 2 + 1] * 0.01, bx = size / 2 + a.txy[i * 2 + 2] * 0.01, bz = size / 2 + a.txy[i * 2 + 3] * 0.01;
    const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1, nx = (-dz / L) * 1.75, nz = (dx / L) * 1.75, ya = a.tz[i] * 0.01 - 0.15, yb = a.tz[i + 1] * 0.01 - 0.15;
    const th = a.tf[i] & 2 ? 0.55 : 1.4; // the railroad's thin floor, or the girders of the L (tracks() in build/props.ts)
    tri.push(ax + nx, az + nz, ya, bx + nx, bz + nz, yb, bx - nx, bz - nz, yb, th, C.TIES, ax + nx, az + nz, ya, bx - nx, bz - nz, yb, ax - nx, az - nz, ya, th, C.TIES);
  }
  const n = tri.length / K;
  if (!n && !segs.length) return null;
  const T = new Float32Array(tri), count = new Uint32Array(N * N + 1), cells: number[][] = Array.from({ length: N * N }, () => []);
  for (let t = 0; t < n; t++) {
    const o = t * K, cl = (v: number) => Math.min(N - 1, Math.max(0, Math.floor(v / CELL)));
    const e = 1e-3, i0 = cl(Math.min(T[o], T[o + 3], T[o + 6]) + e), i1 = cl(Math.max(T[o], T[o + 3], T[o + 6]) - e), j0 = cl(Math.min(T[o + 1], T[o + 4], T[o + 7]) + e), j1 = cl(Math.max(T[o + 1], T[o + 4], T[o + 7]) - e);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cells[j * N + i].push(t);
  }
  const list: number[] = [];
  cells.forEach((c, i) => { count[i] = list.length; list.push(...c); });
  count[N * N] = list.length;
  return { tri: T, start: count, list: new Uint32Array(list), segs: new Float32Array(segs) };
}

export class DeckGrid {
  constructor(readonly d: DeckPack, private x0: number, private z0: number) {}

  /** Calls f(y, thickness, class) for every deck over the point. */
  each(x: number, z: number, f: (y: number, th: number, cls: number) => void) {
    const { tri: T, start, list } = this.d, u = x - this.x0, v = z - this.z0;
    if (u < -CELL || v < -CELL || u > (N + 1) * CELL || v > (N + 1) * CELL) return;
    // Triangles that reach out of the chunk are filed in its outer cells.
    const i = Math.min(N - 1, Math.max(0, Math.floor(u / CELL))), j = Math.min(N - 1, Math.max(0, Math.floor(v / CELL)));
    for (let k = start[j * N + i]; k < start[j * N + i + 1]; k++) {
      const o = list[k] * K, ax = T[o], az = T[o + 1], bx = T[o + 3], bz = T[o + 4], cx = T[o + 6], cz = T[o + 7];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) continue;
      const p = ((bz - cz) * (u - cx) + (cx - bx) * (v - cz)) / d, q = ((cz - az) * (u - cx) + (ax - cx) * (v - cz)) / d, r = 1 - p - q;
      if (p < -1e-3 || q < -1e-3 || r < -1e-3) continue;
      f(p * T[o + 2] + q * T[o + 5] + r * T[o + 8], T[o + 9], T[o + 10]);
    }
  }
}
