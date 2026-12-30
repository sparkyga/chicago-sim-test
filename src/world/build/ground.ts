import type { Pack } from '../format';
import { carve, floorIn, slopes, type Room } from './carve';
import type { DeckGrid } from '../decks';
import { C, CURB_H, RAISE, isWater } from '../classes';
import { packIndex } from './mesh';

/** Terrain heights on a square grid covering one chunk (metres). */
export class HeightGrid {
  constructor(readonly h: Int16Array | null, readonly n = 129, readonly step = 2, private rooms?: readonly Room[]) {}
  /** With the floors of the rooms that are cut into it, see carve.ts. */
  at(x: number, z: number): number { const h = this.bare(x, z); return this.rooms ? Math.min(h, floorIn(this.rooms, x, z)) : h; }
  bare(x: number, z: number): number {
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
  /** Where the triangles of each square of 4 m begin in `list`, and of each triangle its first corner, the ways to the other two, and twice its area. */
  private from = new Int32Array(64 * 64 + 1); private list: Int32Array; private T: Float64Array; private K: Uint8Array;
  constructor(g: GroundGeo, count: number, private H: HeightGrid) {
    const { pos: p, idx: I } = g, n = count / 3, box = new Uint8Array(n * 4), from = this.from, T = (this.T = new Float64Array(n * 10)), K = (this.K = new Uint8Array(n));
    for (let t = 0, o = 0; t < n; t++, o += 10) {
      const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ax = p[a], ay = p[a + 1], az = p[a + 2], bx = p[b], bz = p[b + 2], cx = p[c], cz = p[c + 2];
      K[t] = g.cls[I[t * 3]]; box[t * 4] = square(Math.min(ax, bx, cx)); box[t * 4 + 1] = square(Math.max(ax, bx, cx)); box[t * 4 + 2] = square(Math.min(az, bz, cz)); box[t * 4 + 3] = square(Math.max(az, bz, cz));
      T[o] = ax; T[o + 1] = ay; T[o + 2] = az; T[o + 3] = bx - ax; T[o + 4] = bz - az; T[o + 5] = cx - ax; T[o + 6] = cz - az; T[o + 7] = (bz - az) * (cx - ax) - (bx - ax) * (cz - az); T[o + 8] = p[b + 1] - ay; T[o + 9] = p[c + 1] - ay;
      if (T[o + 7]) for (let j = box[t * 4 + 2]; j <= box[t * 4 + 3]; j++) for (let i = box[t * 4]; i <= box[t * 4 + 1]; i++) from[j * 64 + i + 1]++;
    }
    for (let k = 0; k < 4096; k++) from[k + 1] += from[k];
    const list = (this.list = new Int32Array(from[4096])), next = from.slice();
    for (let t = 0; t < n; t++) if (T[t * 10 + 7]) for (let j = box[t * 4 + 2]; j <= box[t * 4 + 3]; j++) for (let i = box[t * 4]; i <= box[t * 4 + 1]; i++) list[next[j * 64 + i]++] = t * 10;
  }
  y(x: number, z: number) { const o = this.find(x, z); if (o < 0) return this.H.at(x, z) + CURB_H; const T = this.T, u = x - T[o], v = z - T[o + 2], D = T[o + 7]; return T[o + 1] + (T[o + 8] * (v * T[o + 5] - u * T[o + 6])) / D + (T[o + 9] * (u * T[o + 4] - v * T[o + 3])) / D; }
  /** Kind of ground by the outlines of the map, exact where the raster has steps of half a metre. 0 where there is none. */
  kind(x: number, z: number) { const o = this.find(x, z); return o < 0 ? 0 : this.K[o / 10]; }
  /** The triangle at a point: where it begins in T, or -1. */
  private find(x: number, z: number) {
    const T = this.T, list = this.list, k = square(z) * 64 + square(x);
    for (let q = this.from[k], e = this.from[k + 1]; q < e; q++) {
      const o = list[q], u = x - T[o], v = z - T[o + 2], D = T[o + 7], s = (v * T[o + 5] - u * T[o + 6]) / D;
      if (s < -1e-4) continue;
      const r = (u * T[o + 4] - v * T[o + 3]) / D;
      if (r >= -1e-4 && s + r <= 1.0001) return o;
    }
    return -1;
  }
}
const square = (v: number) => Math.min(63, Math.max(0, Math.floor(v / 4)));

export interface GroundGeo {
  pos: Float32Array; nrm: Int8Array; cls: Uint8Array; idx: Uint16Array | Uint32Array;
  wpos: Float32Array; wkind: Uint8Array; widx: Uint16Array | Uint32Array;
  /** How many numbers of `idx` are the surface itself, and how many it and its curbs and banks. The bridges come after them. */ flat: number; land: number;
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

/** `D` are the bridges over this ground. Where a road runs onto one, neither a curb nor the lip of the slab may cross it. `level` knows the docks that lie on the water. */
export function buildGround(p: Pack, size: number, D: DeckGrid | null = null, level?: Level, dip: (x: number, z: number) => number = () => 0, rooms?: readonly Room[]): GroundGeo {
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
  // Beside a sidewalk the edge of a wall reaches up to it, so that no slit is left.
  const high = new Set<number>(), key = (i: number) => gxy[i * 2] * 65536 + gxy[i * 2 + 1];
  if (gk.includes(C.WALL)) for (let i = 0; i < nv; i++) if (RAISE[gk[i]] > 0) high.add(key(i));
  const steps: number[] = [];
  for (let s = 0; s < sk.length / 6; s++) {
    if (sk[s * 6 + 4] === C.WALL && !isWater(sk[s * 6 + 5]) && ![0, 2].some((e) => high.has(sk[s * 6 + e] * 65536 + sk[s * 6 + e + 1]))) continue; // the same height as the road, so no curb, but where it reaches up to a sidewalk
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
  for (let i = 0; i < de; i++) if (a.dek[i] === 2 || a.dek[i] === 5) par++;
  const ends = curbEnds(ns < sk.length / 6 ? steps.flatMap((s) => Array.from(sk.subarray(s * 6, s * 6 + 6))) : sk, size), caps = ends.length / 6, banks = level ? quay(p, size, H, level) : [], nq = banks.length / 11;
  const V = nv + (ns + caps + nq) * 4 + kerbs * 4 + nd * 2 + (dkb + de + par * 2) * 4;
  const pos = new Float32Array(V * 3), nrm = new Int8Array(V * 4), cls = new Uint8Array(V);
  const idx = new Uint32Array(gi.length + (ns + caps + nq + kerbs) * 6 + (nd ? di.length * 2 : 0) + (dkb + de + par * 2) * 6);
  for (let i = 0; i < nv; i++) {
    const x = gxy[i * 2] * q, z = gxy[i * 2 + 1] * q;
    pos[i * 3] = x;
    const raw = H.at(x, z) + (gk[i] === C.WALL && high.has(key(i)) ? CURB_H : RAISE[gk[i]]), y = level ? level(x, z, gk[i], raw) : RAISE[gk[i]] > 0 ? raw - dip(x, z) : raw;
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
  for (let s = 0; s < ns + caps; s++) {
    const cap = s >= ns, o = (cap ? s - ns : steps[s]) * 6, S = cap ? ends : sk, k0 = cap ? 1 : q;
    const ax = S[o] * k0, az = S[o + 1] * k0, bx = S[o + 2] * k0, bz = S[o + 3] * k0;
    const hi = S[o + 4], lo = S[o + 5];
    const up = (x: number, z: number, e: number) => { const h = H.at(x, z) + (hi === C.WALL && !cap && high.has(S[o + e] * 65536 + S[o + e + 1]) ? CURB_H : RAISE[hi]); return level ? level(x, z, hi, h) : h - dip(x, z); }, ya = up(ax, az, 0), yb = up(bx, bz, 2); // the edge of a wall that was raised beside a sidewalk has its face, too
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
      if (cap) continue;
      const w = 0.16, e = 0.008, back = (x: number, z: number, y: number, k: number) => { const h = up(x - nx * w, z - nz * w, k); return (Math.abs(h - y) < 0.05 ? h : y) + e; }; // the stone follows the paving behind it, or one of them would show through the other
      put(0, ax, ya + e, az, 0, 1, 0, C.CURB); put(1, bx, yb + e, bz, 0, 1, 0, C.CURB);
      put(2, bx - nx * w, back(bx, bz, yb, 2), bz - nz * w, 0, 1, 0, C.CURB); put(3, ax - nx * w, back(ax, az, ya, 0), az - nz * w, 0, 1, 0, C.CURB);
      quad();
    }
  }
  for (let i = 0; i < banks.length; i += 11) {
    const [ax, az, ya, bx, bz, yb, y, nx, nz, k] = banks.slice(i, i + 11), c = bank(k);
    put(0, ax, y - 0.3, az, nx, 0, nz, c); put(1, bx, y - 0.3, bz, nx, 0, nz, c); put(2, bx, yb, bz, nx, 0, nz, c); put(3, ax, ya, az, nx, 0, nz, c);
    quad();
  }
  const land = k;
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
    /** The map leaves out pieces of a wall shorter than a hand or two where a block ends, and one could look through the slit: the end of a wall from a to b that close to the edge of the block goes on up to it. */
    const seam = (ax: number, az: number, x: number, z: number): [number, number] => { const l = Math.hypot(x - ax, z - az) || 1, u = (x - ax) / l, v = (z - az) / l; let t = 0.4; for (const [p, d] of [[x, u], [z, v]]) if (Math.abs(d) > 0.3) t = Math.min(t, (d > 0 ? size - p : -p) / d); return t < 0.4 && t > 0.002 ? [x + u * t, z + v * t] : [x, z]; };
    for (let i = 0; i < de; i++) {
      let [ax, az, bx, bz] = [dex[i * 4] * q, dex[i * 4 + 1] * q, dex[i * 4 + 2] * q, dex[i * 4 + 3] * q]; const ya = dez[i * 2] * 0.01, yb = dez[i * 2 + 1] * 0.01;
      if (dek[i] === 5) { [ax, az] = seam(bx, bz, ax, az); [bx, bz] = seam(ax, az, bx, bz); }
      if (dek[i] === 0 && ((ax === bx && (ax < 0.01 || ax > size - 0.01)) || (az === bz && (az < 0.01 || az > size - 0.01)))) continue; // the slab goes on in the next chunk
      const wall = dek[i] === 2 || dek[i] === 5, l = Math.hypot(bx - ax, bz - az) || 1, th = dek[i] ? det[i] * 0.1 : 0.35, up = wall ? 0.86 : CURB_H; // 5 is the wall of a bank, 6 its side
      face(ax, az, bx, bz, ya - th, yb - th, ya + up, yb + up, 1, dek[i] === 4 ? C.DECK : C.WALL);
      if (!wall) continue;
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
  const G = rooms?.length ? carve({ pos, nrm, cls, idx }, rooms, land, gi.length, (x, z) => H.at(x, z)) : { pos, nrm, cls, idx, flat: gi.length, land }, S = slopes(G, G.flat);
  return { pos: S.pos, nrm: S.nrm, cls: S.cls, idx: packIndex(S.idx, S.cls.length), wpos, wkind: wk.slice(), widx: wi.slice() as Uint16Array, flat: G.flat, land: G.land };
}
