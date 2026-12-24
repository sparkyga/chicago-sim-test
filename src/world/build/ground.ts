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

/** What a cut in this kind of ground looks like. */
const bank = (k: number) => (k === C.SAND ? C.SAND : k === C.GRASS || k === C.WOODS || k === C.LAWN || k === C.MEADOW ? C.DIRT : C.WALL);

/** Height of the ground at a point of class `k` where the map says `h`, with the docks brought down to the water. */
export type Level = (x: number, z: number, k: number, h: number) => number;
const fade = (v: number, a: number, b: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return 1 - t * t * (3 - 2 * t); };
/** From lines: x and z of both ends, how far around, height, and what it is: 0 a dock that lies on the water, 1 the end of a path at the wall before it, which lies level there and blends into the ground around it. */
export const docked = (lines: readonly number[][]): Level => (x, z, k, h) => {
  let y = h;
  for (const [ax, az, bx, bz, r, to, path] of lines) {
    if (path ? k === C.PIER || isWater(k) : k !== C.PIER) continue;
    const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), d = Math.hypot(x - ax - ex * t, z - az - ez * t);
    if (!path) { if (d <= r) return to; } else y += (to - y) * fade(d, r, r + 2.4);
  }
  return y;
};

/** Faces that close the step where a dock that lies on the water meets the land: along the open edges of its surface that have dry ground behind them.
 *  Each is two corners with their lower and upper height, the way it faces, and what the ground is: 11 numbers. */
function quay(p: Pack, size: number, H: HeightGrid, level: Level): number[] {
  const { gxy, gk, gi, cls } = p.a, q = size / 65535, out: number[] = [], edges = new Map<string, number[] | null>(), at = (x: number, z: number) => (x < 0 || z < 0 || x >= size || z >= size ? 0 : cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]);
  for (let i = 0; i < gi.length; i += 3) if (gk[gi[i]] === C.PIER) for (let e = 0; e < 3; e++) {
    const [a, b, c] = [gi[i + e], gi[i + ((e + 1) % 3)], gi[i + ((e + 2) % 3)]], A = `${gxy[a * 2]},${gxy[a * 2 + 1]}`, B = `${gxy[b * 2]},${gxy[b * 2 + 1]}`, k = A < B ? `${A}|${B}` : `${B}|${A}`;
    edges.set(k, edges.has(k) ? null : [a, b, c]);
  }
  for (const t of edges.values()) {
    if (!t) continue;
    const [ax, az, bx, bz, cx, cz] = t.flatMap((v) => [gxy[v * 2] * q, gxy[v * 2 + 1] * q]), l = Math.hypot(bx - ax, bz - az);
    if (l < 0.02) continue;
    let nx = -(bz - az) / l, nz = (bx - ax) / l;
    if ((cx - ax) * nx + (cz - az) * nz < 0) { nx = -nx; nz = -nz; } // toward the dock
    const mx = (ax + bx) / 2, mz = (az + bz) / 2, k = at(mx - nx * 0.4, mz - nz * 0.4), y = level(mx, mz, C.PIER, NaN);
    if (y !== y || !k || k === C.PIER || isWater(k)) continue;
    const ya = level(ax, az, k, H.at(ax, az) + RAISE[k]), yb = level(bx, bz, k, H.at(bx, bz) + RAISE[k]);
    if (Math.max(ya, yb) < y + 0.02) continue;
    // Seen from the dock, from left to right.
    if ((bx - ax) * nz - (bz - az) * nx < 0) out.push(bx, bz, yb, ax, az, ya, y, nx, nz, k, 0); else out.push(ax, az, ya, bx, bz, yb, y, nx, nz, k, 0);
  }
  return out;
}

export function buildGround(p: Pack, size: number, level?: Level): GroundGeo {
  const a = p.a;
  const gxy = a.gxy as Uint16Array, gk = a.gk as Uint8Array, gi = a.gi, sk = a.sk as Uint16Array;
  const wxy = a.wxy as Uint16Array, wk = a.wk as Uint8Array, wi = a.wi;
  const wy = a.wy as Int16Array | undefined;
  const H = new HeightGrid(a.hgt as Int16Array);
  const q = size / 65535;
  const nv = gk.length, ns = sk.length / 6;
  // Each height step adds a vertical face, kerbs also a light top strip.
  let kerbs = 0;
  for (let s = 0; s < ns; s++) if (!isWater(sk[s * 6 + 5])) kerbs++;
  // Decks: top, underside, kerbs and edges.
  const dk = a.dk as Uint8Array | undefined, nd = dk ? dk.length : 0, di = a.di, dkb = a.dkbx ? a.dkbx.length / 4 : 0, de = a.dek ? a.dek.length : 0;
  let par = 0;
  for (let i = 0; i < de; i++) if (a.dek[i] === 2) par++;
  const steps = level ? quay(p, size, H, level) : [], nq = steps.length / 11;
  const V = nv + (ns + nq) * 4 + kerbs * 4 + nd * 2 + (dkb + de + par * 2) * 4;
  const pos = new Float32Array(V * 3), nrm = new Int8Array(V * 4), cls = new Uint8Array(V);
  const idx = new Uint32Array(gi.length + (ns + nq + kerbs) * 6 + (nd ? di.length * 2 : 0) + (dkb + de + par * 2) * 6);
  for (let i = 0; i < nv; i++) {
    const x = gxy[i * 2] * q, z = gxy[i * 2 + 1] * q;
    pos[i * 3] = x;
    const raw = H.at(x, z) + RAISE[gk[i]], y = level ? level(x, z, gk[i], raw) : raw;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    cls[i] = gk[i];
    if (y !== raw && gk[i] === C.PIER) nrm[i * 4 + 1] = 127; else {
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
    const up = (x: number, z: number) => { const h = H.at(x, z) + RAISE[hi]; return level ? level(x, z, hi, h) : h; }, ya = up(ax, az), yb = up(bx, bz);
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1;
    const nx = -dz / l, nz = dx / l; // towards the lower side
    if (isWater(lo)) {
      const c = bank(hi);
      const y = Math.min(ya, yb, 0) - 1.2;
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
  for (let i = 0; i < steps.length; i += 11) {
    const [ax, az, ya, bx, bz, yb, y, nx, nz, k] = steps.slice(i, i + 11), c = bank(k);
    put(0, ax, y - 0.3, az, nx, 0, nz, c); put(1, bx, y - 0.3, bz, nx, 0, nz, c); put(2, bx, yb, bz, nx, 0, nz, c); put(3, ax, ya, az, nx, 0, nz, c);
    quad();
  }
  if (dk) {
    const { dxy, dz, dt, dkbx, dkbz, dex, dez, dek, det } = a, o = v;
    for (let i = 0; i < nd; i++) {
      const x = dxy[i * 2] * q, z = dxy[i * 2 + 1] * q, y = dz[i] * 0.01;
      for (const s of [0, 1]) {
        const j = o + i + s * nd;
        pos[j * 3] = x; pos[j * 3 + 1] = s ? y - dt[i] * 0.1 : y + RAISE[dk[i]]; pos[j * 3 + 2] = z;
        nrm[j * 4 + 1] = s ? -127 : 127;
        cls[j] = s ? C.WALL : dk[i];
      }
    }
    for (let i = 0; i < di.length; i += 3) {
      idx[k++] = o + di[i]; idx[k++] = o + di[i + 1]; idx[k++] = o + di[i + 2];
      idx[k++] = o + nd + di[i]; idx[k++] = o + nd + di[i + 2]; idx[k++] = o + nd + di[i + 1];
    }
    v += nd * 2;
    const face = (ax: number, az: number, bx: number, bz: number, a0: number, b0: number, a1: number, b1: number, sign: number, c: number) => {
      const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * sign, nz = (dx / l) * sign;
      if (sign > 0) { put(0, ax, a0, az, nx, 0, nz, c); put(1, bx, b0, bz, nx, 0, nz, c); put(2, bx, b1, bz, nx, 0, nz, c); put(3, ax, a1, az, nx, 0, nz, c); }
      else { put(0, bx, b0, bz, nx, 0, nz, c); put(1, ax, a0, az, nx, 0, nz, c); put(2, ax, a1, az, nx, 0, nz, c); put(3, bx, b1, bz, nx, 0, nz, c); }
      quad();
    };
    for (let i = 0; i < dkb; i++) {
      const [ax, az, bx, bz] = [dkbx[i * 4] * q, dkbx[i * 4 + 1] * q, dkbx[i * 4 + 2] * q, dkbx[i * 4 + 3] * q], ya = dkbz[i * 2] * 0.01, yb = dkbz[i * 2 + 1] * 0.01;
      face(ax, az, bx, bz, ya - 0.04, yb - 0.04, ya + CURB_H, yb + CURB_H, 1, C.CURB);
    }
    for (let i = 0; i < de; i++) {
      const [ax, az, bx, bz] = [dex[i * 4] * q, dex[i * 4 + 1] * q, dex[i * 4 + 2] * q, dex[i * 4 + 3] * q], ya = dez[i * 2] * 0.01, yb = dez[i * 2 + 1] * 0.01;
      const th = dek[i] ? det[i] * 0.1 : 0.35, up = dek[i] === 2 ? 0.86 : CURB_H;
      face(ax, az, bx, bz, ya - th, yb - th, ya + up, yb + up, 1, dek[i] === 4 ? C.DECK : C.WALL);
      if (dek[i] !== 2) continue;
      const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, w = 0.24, ix = (dz / l) * w, iz = (-dx / l) * w;
      face(ax + ix, az + iz, bx + ix, bz + iz, ya, yb, ya + up, yb + up, -1, C.WALL);
      put(0, ax, ya + up, az, 0, 1, 0, C.DECK); put(1, bx, yb + up, bz, 0, 1, 0, C.DECK); put(2, bx + ix, yb + up, bz + iz, 0, 1, 0, C.DECK); put(3, ax + ix, ya + up, az + iz, 0, 1, 0, C.DECK);
      quad();
    }
  }
  const wn = wk.length;
  const wpos = new Float32Array(wn * 3);
  for (let i = 0; i < wn; i++) {
    wpos[i * 3] = wxy[i * 2] * q;
    wpos[i * 3 + 1] = wy ? wy[i] * 0.01 : 0;
    wpos[i * 3 + 2] = wxy[i * 2 + 1] * q;
  }
  return { pos, nrm, cls, idx: packIndex(idx, V), wpos, wkind: wk.slice(), widx: wi.slice() as Uint16Array };
}
