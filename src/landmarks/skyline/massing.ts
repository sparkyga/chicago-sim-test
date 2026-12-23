import earcut from 'earcut';
import * as THREE from 'three';
import { capIndices } from '../../world/build/buildings';
import { f32, i8, packIndex, u32, u8 } from '../../world/build/mesh';
import { W } from './material';

/** Outline as [x, z] corners in world metres, counter-clockwise on a map with north up. */
export type Ring = [number, number][];

/** Puts an outline into the order the walls need. */
export const wind = (r: Ring): Ring => (r.reduce((s, [x, z], i) => { const [u, w] = r[(i + 1) % r.length]; return s + x * w - u * z; }, 0) < 0 ? r : [...r].reverse());

/** Rectangle by centre, half sizes and turn (0 is along east, positive turns towards north). */
export function rect(cx: number, cz: number, hx: number, hz: number, a = 0): Ring {
  const c = Math.cos(a), s = Math.sin(a);
  return ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as const).map(([i, j]) => [cx + i * hx * c + j * hz * s, cz - i * hx * s + j * hz * c]);
}
export const circle = (cx: number, cz: number, r: number, n: number): Ring => Array.from({ length: n }, (_, i) => { const a = (-i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
/** The same outline, larger or smaller around a point. */
export const scale = (r: Ring, cx: number, cz: number, k: number, kz = k): Ring => r.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * kz]);

/** The map lies north of all this, so walls that look due south never come into view. */
const unseen = (nz: number, z: number) => nz > 0.985 && z > 2600;

/** Collects the walls and roofs of the whole skyline in one buffer. Walls carry their own metres for the windows. */
export class Massing {
  private pos = f32(360000); private nrm = i8(480000); private col = u8(480000); private suv = f32(480000); private idx = u32(200000);
  v = 0;
  /** Storeys are counted from here. */
  constructor(readonly ground: number) {}

  private put(x: number, y: number, z: number, nx: number, ny: number, nz: number, h: number, k: number, u: number, l: number, top: number, seed: number) {
    this.pos.push(x, y, z); this.nrm.push(nx * 127, ny * 127, nz * 127, 0); this.col.push((h >> 16) & 255, (h >> 8) & 255, h & 255, k);
    this.suv.push(u, y - this.ground, l, Math.round(top) + seed / 256);
    return this.v++;
  }

  /** Wall between two outlines of equal length: straight, leaning or tapering. `braced` walls count from -1 to 1 across. */
  loft(A: Ring, y0: number, B: Ring, y1: number, kind: number, color: number, seed = 0, top = y1 - this.ground) {
    const n = A.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, [ax, az] = A[i], [bx, bz] = A[j], [cx, cz] = B[j], [dx, dz] = B[i], l = Math.hypot(bx - ax, bz - az), m = Math.hypot(cx - dx, cz - dz);
      if (l < 0.05 && m < 0.05) continue;
      // Cross of the diagonals.
      const p = [cx - ax, y1 - y0, cz - az], q = [dx - bx, y1 - y0, dz - bz];
      let nx = p[1] * q[2] - p[2] * q[1], ny = p[2] * q[0] - p[0] * q[2], nz = p[0] * q[1] - p[1] * q[0];
      const d = Math.hypot(nx, ny, nz) || 1;
      nx /= d; ny /= d; nz /= d;
      if (unseen(nz, az)) continue;
      const br = kind === W.BRACED, k = this.put(ax, y0, az, nx, ny, nz, color, kind, br ? -1 : 0, l, top, seed);
      this.put(bx, y0, bz, nx, ny, nz, color, kind, br ? 1 : l, l, top, seed);
      this.put(cx, y1, cz, nx, ny, nz, color, kind, br ? 1 : (l + m) / 2, m, top, seed);
      this.put(dx, y1, dz, nx, ny, nz, color, kind, br ? -1 : (l - m) / 2, m, top, seed);
      this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    return this;
  }

  /** Flat roof. */
  cap(r: Ring, y: number, color: number) {
    const flat = r.flat(), k = this.v;
    for (const [x, z] of r) this.put(x, y, z, 0, 1, 0, color, W.PLAIN, 0, 1, 0, 0);
    capIndices(flat, earcut(flat), k, this.idx);
    return this;
  }

  /** Upright block with a flat roof. `top` is the height of the whole building when this is only a part of it. */
  prism(r: Ring, y0: number, y1: number, kind: number, color: number, seed = 0, o: { top?: number; roof?: number } = {}) { this.loft(r, y0, r, y1, kind, color, seed, o.top ?? y1 - this.ground); return this.cap(r, y1, o.roof ?? roofOf(seed)); }

  /** Roof that rises to a point. */
  peak(r: Ring, y: number, x: number, apex: number, z: number, color: number, kind: number = W.PLAIN) {
    for (let i = 0; i < r.length; i++) {
      const [ax, az] = r[i], [bx, bz] = r[(i + 1) % r.length], p = [bx - ax, 0, bz - az], q = [x - ax, apex - y, z - az];
      let nx = p[1] * q[2] - p[2] * q[1], ny = p[2] * q[0] - p[0] * q[2], nz = p[0] * q[1] - p[1] * q[0];
      const d = Math.hypot(nx, ny, nz) || 1;
      nx /= d; ny /= d; nz /= d;
      const k = this.put(ax, y, az, nx, ny, nz, color, kind, 0, 1, 0, 0);
      this.put(bx, y, bz, nx, ny, nz, color, kind, 1, 1, 0, 0); this.put(x, apex, z, nx, ny, nz, color, kind, 0.5, 1, 0, 0);
      this.idx.push(k, k + 1, k + 2);
    }
    return this;
  }

  /** Block whose roof leans: `h` gives its height at a corner. */
  lean(r: Ring, y0: number, h: (x: number, z: number) => number, kind: number, color: number, seed: number, roof: number, roofKind: number = W.PLAIN) {
    const top = Math.max(...r.map(([x, z]) => h(x, z))) - this.ground;
    r.forEach(([ax, az], i) => {
      const [bx, bz] = r[(i + 1) % r.length], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l;
      if (unseen(nz, az)) return;
      const k = this.put(ax, y0, az, nx, 0, nz, color, kind, 0, l, top, seed);
      this.put(bx, y0, bz, nx, 0, nz, color, kind, l, l, top, seed); this.put(bx, h(bx, bz), bz, nx, 0, nz, color, kind, l, l, top, seed); this.put(ax, h(ax, az), az, nx, 0, nz, color, kind, 0, l, top, seed);
      this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    });
    const [x, z] = r[0], gx = h(x + 1, z) - h(x, z), gz = h(x, z + 1) - h(x, z), d = Math.hypot(gx, 1, gz), k = this.v, flat = r.flat();
    for (const [u, w] of r) this.put(u, h(u, w), w, -gx / d, 1 / d, -gz / d, roof, roofKind, u, 1, 0, 0);
    capIndices(flat, earcut(flat), k, this.idx);
    return this;
  }

  /** Flat face of three or four corners [x, y, z], counter-clockwise from outside. */
  face(p: number[][], color: number, kind: number = W.PLAIN, seed = 0, top = 0) {
    const c = p[3] ?? p[2], a = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]], b = p[3] ? [c[0] - p[1][0], c[1] - p[1][1], c[2] - p[1][2]] : [p[2][0] - p[1][0], p[2][1] - p[1][1], p[2][2] - p[1][2]];
    let nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0];
    const d = Math.hypot(nx, ny, nz) || 1, l = Math.hypot(p[1][0] - p[0][0], p[1][2] - p[0][2]), ux = (p[1][0] - p[0][0]) / l, uz = (p[1][2] - p[0][2]) / l, k = this.v;
    nx /= d; ny /= d; nz /= d;
    for (const [x, y, z] of p) this.put(x, y, z, nx, ny, nz, color, kind, (x - p[0][0]) * ux + (z - p[0][2]) * uz, l, top, seed);
    this.idx.push(k, k + 1, k + 2);
    if (p[3]) this.idx.push(k, k + 2, k + 3);
    return this;
  }

  /** Mast or round tower. */
  pole(cx: number, cz: number, y0: number, y1: number, r0: number, r1: number, n: number, color: number, kind: number = W.METAL) { this.loft(circle(cx, cz, r0, n), y0, circle(cx, cz, r1, n), y1, kind, color); return r1 > 0.3 ? this.cap(circle(cx, cz, r1, n), y1, color) : this; }

  /** Beam between two points, for lattices and wheels. */
  beam(a: number[], b: number[], w: number, color: number, kind: number = W.METAL) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, u = d.map((q) => q / l);
    let s = [-u[2], 0, u[0]];
    const sl = Math.hypot(s[0], s[2]);
    s = sl < 0.05 ? [1, 0, 0] : [s[0] / sl, 0, s[2] / sl];
    const t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], K = [[-1, -1], [1, -1], [1, 1], [-1, 1]], c = (p: number[], q: number[]) => [0, 1, 2].map((i) => p[i] + (s[i] * q[0] + t[i] * q[1]) * w / 2);
    for (let i = 0; i < 4; i++) {
      const p = K[i], q = K[(i + 1) % 4], N = [0, 1, 2].map((e) => (s[e] * (p[0] + q[0]) + t[e] * (p[1] + q[1])) / 2), k = this.v;
      for (const e of [c(a, q), c(a, p), c(b, p), c(b, q)]) this.put(e[0], e[1], e[2], N[0], N[1], N[2], color, kind, 0, 1, 0, 0);
      this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    return this;
  }

  get triangles() { return this.idx.n / 3; }

  done() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.done() as Float32Array, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nrm.done() as Int8Array, 4, true));
    g.setAttribute('pcol', new THREE.BufferAttribute(this.col.done() as Uint8Array, 4, true));
    g.setAttribute('suv', new THREE.BufferAttribute(this.suv.done() as Float32Array, 4));
    g.setIndex(new THREE.BufferAttribute(packIndex(this.idx.done() as Uint32Array, this.v), 1));
    return g;
  }
}

const ROOFS = [0xa9a59d, 0x918d87, 0x7d7b77, 0xbab7af, 0x8f877e];
export const roofOf = (seed: number) => ROOFS[seed % ROOFS.length];
