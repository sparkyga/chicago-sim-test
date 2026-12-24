import type { Pack } from '../format';
import type { DeckGrid } from '../decks';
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

/** Heights of the ground as it is drawn: flat triangles between few points, up to a hand's breadth off the height grid. In chunk metres. */
export class Laid {
  private cells: number[][] = [];
  constructor(private g: GroundGeo, count: number, private H: HeightGrid) {
    const { pos: p, idx: I } = g, at = (v: number) => Math.min(63, Math.max(0, Math.floor(v / 4)));
    for (let t = 0; t < count; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, x0 = at(Math.min(p[a], p[b], p[c])), x1 = at(Math.max(p[a], p[b], p[c])), z0 = at(Math.min(p[a + 2], p[b + 2], p[c + 2])), z1 = at(Math.max(p[a + 2], p[b + 2], p[c + 2]));
      for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) (this.cells[j * 64 + i] ??= []).push(t);
    }
  }
  y(x: number, z: number) {
    const { pos: p, idx: I } = this.g, at = (v: number) => Math.min(63, Math.max(0, Math.floor(v / 4)));
    for (const t of this.cells[at(z) * 64 + at(x)] ?? []) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ax = p[a], az = p[a + 2], bx = p[b] - ax, bz = p[b + 2] - az, cx = p[c] - ax, cz = p[c + 2] - az, D = bz * cx - bx * cz;
      if (!D) continue;
      const s = ((z - az) * cx - (x - ax) * cz) / D, r = ((x - ax) * bz - (z - az) * bx) / D;
      if (s >= -1e-4 && r >= -1e-4 && s + r <= 1.0001) return p[a + 1] + (p[b + 1] - p[a + 1]) * s + (p[c + 1] - p[a + 1]) * r;
    }
    return this.H.at(x, z) + CURB_H;
  }
}

export interface GroundGeo {
  pos: Float32Array; nrm: Int8Array; cls: Uint8Array; idx: Uint16Array | Uint32Array;
  wpos: Float32Array; wkind: Uint8Array; widx: Uint16Array | Uint32Array;
}

/** Longest face that closes the end of a curb, in metres. */
const CAP = 1.5;
/** Where a curb or a bank ends at the border of the chunk: it goes on in the next one, but a few centimetres further left or right, and one
 *  would look into the ground through the step. So the raised side gets a face in the plane of the border there; where the two fit it is out
 *  of sight. Six numbers each: the two ends of the face (x, z), then the classes above and below. */
export function curbEnds(sk: ArrayLike<number>, size: number): number[] {
  const q = size / 65535, out: number[] = [];
  for (const [axis, at, side] of [[0, 0, -1], [0, 65535, 1], [1, 0, -1], [1, 65535, 1]] as const) {
    const ends: [number, number, number, number][] = []; // place along the border, way to the raised side, classes
    for (let o = 0; o < sk.length; o += 6) {
      const a = sk[o + axis] === at, b = sk[o + 2 + axis] === at;
      if (a === b) continue;
      const up = axis ? Math.sign(sk[o + 3] - sk[o + 1]) : Math.sign(sk[o] - sk[o + 2]);
      if (up) ends.push([sk[o + (b ? 2 : 0) + 1 - axis] * q, up, sk[o + 4], sk[o + 5]]);
    }
    for (const [t, up, hi, lo] of ends) {
      let l = Math.min(CAP, up > 0 ? size - t : t);
      for (const [u] of ends) if ((u - t) * up > 1e-6) l = Math.min(l, (u - t) * up);
      if (l < 0.02) continue;
      const v = t + up * l, [r, s] = (axis ? side : -side) * up > 0 ? [t, v] : [v, t], w = at * q; // seen from the next chunk
      out.push(...(axis ? [r, w, s, w] : [w, r, w, s]), hi, lo);
    }
  }
  return out;
}

/** `D` are the bridges over this ground. Where a road runs onto one, neither a curb nor the lip of the slab may cross it. */
export function buildGround(p: Pack, size: number, D: DeckGrid | null = null): GroundGeo {
  const a = p.a;
  const gxy = a.gxy as Uint16Array, gk = a.gk as Uint8Array, gi = a.gi, sk = a.sk as Uint16Array;
  const wxy = a.wxy as Uint16Array, wk = a.wk as Uint8Array, wi = a.wi;
  const wy = a.wy as Int16Array | undefined;
  const H = new HeightGrid(a.hgt as Int16Array);
  const q = size / 65535;
  const nv = gk.length;
  /** How high the bridge surface lies above its slab at a point near height y: 0 for its roadway, a curb for its sidewalks, -1 where there is none. */
  let hit = -1;
  const rise = (x: number, z: number, y: number) => { hit = -1; D?.each(x, z, (h, _t, c) => { if (Math.abs(h - y) < 0.45 && (hit < 0 || RAISE[c] < hit)) hit = RAISE[c]; }); return hit; };
  const steps: number[] = [];
  for (let s = 0; s < sk.length / 6; s++) {
    if (D && !isWater(sk[s * 6 + 5])) { const x = (sk[s * 6] + sk[s * 6 + 2]) * q / 2, z = (sk[s * 6 + 1] + sk[s * 6 + 3]) * q / 2, y = H.at(x, z) + RAISE[sk[s * 6 + 4]]; if ([[0, 0], [0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].some(([a, b]) => rise(x + a, z + b, y) === 0)) continue; }
    steps.push(s);
  }
  const ns = steps.length;
  // Each height step adds a vertical face, kerbs also a light top strip.
  let kerbs = 0;
  for (const s of steps) if (!isWater(sk[s * 6 + 5])) kerbs++;
  // Decks: top, underside, kerbs and edges.
  const dk = a.dk as Uint8Array | undefined, nd = dk ? dk.length : 0, di = a.di, dkb = a.dkbx ? a.dkbx.length / 4 : 0, de = a.dek ? a.dek.length : 0;
  let par = 0;
  for (let i = 0; i < de; i++) if (a.dek[i] === 2) par++;
  const ends = curbEnds(sk, size), caps = ends.length / 6;
  const V = nv + (ns + caps) * 4 + kerbs * 4 + nd * 2 + (dkb + de + par * 2) * 4;
  const pos = new Float32Array(V * 3), nrm = new Int8Array(V * 4), cls = new Uint8Array(V);
  const idx = new Uint32Array(gi.length + (ns + caps + kerbs) * 6 + (nd ? di.length * 2 : 0) + (dkb + de + par * 2) * 6);
  for (let i = 0; i < nv; i++) {
    const x = gxy[i * 2] * q, z = gxy[i * 2 + 1] * q;
    pos[i * 3] = x;
    pos[i * 3 + 1] = H.at(x, z) + RAISE[gk[i]];
    pos[i * 3 + 2] = z;
    cls[i] = gk[i];
    {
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
  for (let n = 0; n < steps.length + caps; n++) {
    const cap = n >= steps.length, o = (cap ? n - steps.length : steps[n]) * 6, S = cap ? ends : sk, k0 = cap ? 1 : q;
    const ax = S[o] * k0, az = S[o + 1] * k0, bx = S[o + 2] * k0, bz = S[o + 3] * k0;
    const hi = S[o + 4], lo = S[o + 5];
    const ya = H.at(ax, az) + RAISE[hi], yb = H.at(bx, bz) + RAISE[hi];
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1;
    const nx = -dz / l, nz = dx / l; // towards the lower side
    if (isWater(lo)) {
      const c = hi === C.SAND ? C.SAND : hi === C.GRASS || hi === C.WOODS || hi === C.LAWN || hi === C.MEADOW ? C.DIRT : C.WALL;
      const y = Math.min(ya, yb, 0) - 1.2;
      put(0, ax, y, az, nx, 0, nz, c); put(1, bx, y, bz, nx, 0, nz, c);
      put(2, bx, yb, bz, nx, 0, nz, c); put(3, ax, ya, az, nx, 0, nz, c);
      quad();
    } else {
      const d = CURB_H + 0.04;
      put(0, ax, ya - d, az, nx, 0, nz, C.CURB); put(1, bx, yb - d, bz, nx, 0, nz, C.CURB);
      put(2, bx, yb, bz, nx, 0, nz, C.CURB); put(3, ax, ya, az, nx, 0, nz, C.CURB);
      quad();
      if (cap) continue;
      const w = 0.16, e = 0.006;
      put(0, ax, ya + e, az, 0, 1, 0, C.CURB); put(1, bx, yb + e, bz, 0, 1, 0, C.CURB);
      put(2, bx - nx * w, yb + e, bz - nz * w, 0, 1, 0, C.CURB); put(3, ax - nx * w, ya + e, az - nz * w, 0, 1, 0, C.CURB);
      quad();
    }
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
      if (dek[i] === 0 && ((ax === bx && (ax < 0.01 || ax > size - 0.01)) || (az === bz && (az < 0.01 || az > size - 0.01)))) continue; // the slab goes on in the next chunk
      // The face rises as high as the lowest thing behind it, so that nothing crosses a road.
      const l = Math.hypot(bx - ax, bz - az) || 1; let on = -1;
      if (D) for (const f of l > 1 && dek[i] === 0 ? [0.5, 0.1, 0.9] : [0.5]) { const h = rise(ax + (bx - ax) * f + ((bz - az) / l) * 0.2, az + (bz - az) * f - ((bx - ax) / l) * 0.2, ya + (yb - ya) * f); if (h >= 0 && (on < 0 || h < on)) on = h; }
      const th = dek[i] ? det[i] * 0.1 : 0.35, up = dek[i] === 2 ? 0.86 : on < 0 ? CURB_H : on;
      face(ax, az, bx, bz, ya - th, yb - th, ya + up, yb + up, 1, dek[i] === 4 ? C.DECK : C.WALL);
      if (dek[i] !== 2) continue;
      const w = 0.24, ix = ((bz - az) / l) * w, iz = (-(bx - ax) / l) * w;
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
