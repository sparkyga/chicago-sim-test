import type { Pack } from '../format';
import { C, CURB_H, RAISE, isWater } from '../classes';
import { packIndex } from './mesh';

/** Terrain heights on a square grid covering one chunk (metres). */
export class HeightGrid {
  constructor(readonly h: Int16Array | null, readonly n = 129, readonly step = 2) {}
  at(x: number, z: number): number {
    const h = this.h;
    if (!h) return 0;
    const n = this.n;
    const m = n - 1.001;
    const u = Math.min(Math.max(x / this.step, 0), m);
    const v = Math.min(Math.max(z / this.step, 0), m);
    const i = u | 0, j = v | 0, fu = u - i, fv = v - j, o = j * n + i;
    return ((h[o] * (1 - fu) + h[o + 1] * fu) * (1 - fv) + (h[o + n] * (1 - fu) + h[o + n + 1] * fu) * fv) * 0.01;
  }
}

export interface GroundGeo {
  pos: Float32Array; nrm: Int8Array; cls: Uint8Array; idx: Uint16Array | Uint32Array;
  wpos: Float32Array; wkind: Uint8Array; widx: Uint16Array | Uint32Array;
}

/** Level of still water by class; ponds carry their own level. */
export const FLAT_WATER = -0.6;

export function buildGround(p: Pack, size: number, flat: boolean): GroundGeo {
  const a = p.a;
  const gxy = a.gxy as Uint16Array, gk = a.gk as Uint8Array, gi = a.gi, sk = a.sk as Uint16Array;
  const wxy = a.wxy as Uint16Array, wk = a.wk as Uint8Array, wi = a.wi;
  const wy = a.wy as Int16Array | undefined;
  const H = new HeightGrid(flat ? null : (a.hgt as Int16Array));
  const q = size / 65535;
  const nv = gk.length, ns = sk.length / 6;
  // Each height step adds a vertical face, kerbs also a light top strip.
  let kerbs = 0;
  for (let s = 0; s < ns; s++) if (!isWater(sk[s * 6 + 5])) kerbs++;
  const V = nv + ns * 4 + kerbs * 4;
  const pos = new Float32Array(V * 3), nrm = new Int8Array(V * 4), cls = new Uint8Array(V);
  const idx = new Uint32Array(gi.length + (ns + kerbs) * 6);
  for (let i = 0; i < nv; i++) {
    const x = gxy[i * 2] * q, z = gxy[i * 2 + 1] * q;
    pos[i * 3] = x;
    pos[i * 3 + 1] = H.at(x, z) + RAISE[gk[i]];
    pos[i * 3 + 2] = z;
    cls[i] = gk[i];
    if (flat) nrm[i * 4 + 1] = 127;
    else {
      const dx = (H.at(x + 1.5, z) - H.at(x - 1.5, z)) / 3, dz = (H.at(x, z + 1.5) - H.at(x, z - 1.5)) / 3;
      const l = 127 / Math.hypot(dx, 1, dz);
      nrm[i * 4] = -dx * l; nrm[i * 4 + 1] = l; nrm[i * 4 + 2] = -dz * l;
    }
  }
  idx.set(gi);
  let v = nv, k = gi.length;
  const quad = () => {
    idx[k++] = v; idx[k++] = v + 1; idx[k++] = v + 2; idx[k++] = v; idx[k++] = v + 2; idx[k++] = v + 3;
    v += 4;
  };
  const put = (o: number, x: number, y: number, z: number, nx: number, ny: number, nz: number, c: number) => {
    const i = v + o;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    nrm[i * 4] = nx * 127; nrm[i * 4 + 1] = ny * 127; nrm[i * 4 + 2] = nz * 127;
    cls[i] = c;
  };
  for (let s = 0; s < ns; s++) {
    const o = s * 6;
    const ax = sk[o] * q, az = sk[o + 1] * q, bx = sk[o + 2] * q, bz = sk[o + 3] * q;
    const hi = sk[o + 4], lo = sk[o + 5];
    const ya = H.at(ax, az) + RAISE[hi], yb = H.at(bx, bz) + RAISE[hi];
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1;
    const nx = -dz / l, nz = dx / l; // towards the lower side
    if (isWater(lo)) {
      const c = hi === C.SAND ? C.SAND : hi === C.GRASS || hi === C.WOODS || hi === C.LAWN || hi === C.MEADOW ? C.DIRT : C.WALL;
      const y = Math.min(ya, yb, flat ? FLAT_WATER : 0) - 1.2;
      put(0, ax, y, az, nx, 0, nz, c); put(1, bx, y, bz, nx, 0, nz, c);
      put(2, bx, yb, bz, nx, 0, nz, c); put(3, ax, ya, az, nx, 0, nz, c);
      quad();
    } else {
      const d = CURB_H + 0.04;
      put(0, ax, ya - d, az, nx, 0, nz, C.CURB); put(1, bx, yb - d, bz, nx, 0, nz, C.CURB);
      put(2, bx, yb, bz, nx, 0, nz, C.CURB); put(3, ax, ya, az, nx, 0, nz, C.CURB);
      quad();
      const w = 0.16, e = 0.006;
      put(0, ax, ya + e, az, 0, 1, 0, C.CURB); put(1, bx, yb + e, bz, 0, 1, 0, C.CURB);
      put(2, bx - nx * w, yb + e, bz - nz * w, 0, 1, 0, C.CURB); put(3, ax - nx * w, ya + e, az - nz * w, 0, 1, 0, C.CURB);
      quad();
    }
  }
  const wn = wk.length;
  const wpos = new Float32Array(wn * 3);
  for (let i = 0; i < wn; i++) {
    wpos[i * 3] = wxy[i * 2] * q;
    wpos[i * 3 + 1] = flat ? FLAT_WATER : wy ? wy[i] * 0.01 : 0;
    wpos[i * 3 + 2] = wxy[i * 2 + 1] * q;
  }
  return { pos, nrm, cls, idx: packIndex(idx, V), wpos, wkind: wk.slice(), widx: wi.slice() as Uint16Array };
}
