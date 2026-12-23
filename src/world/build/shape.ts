import { f32, i8, packIndex, u32, u8 } from './mesh';

export interface ShapeGeo { pos: Float32Array; nrm: Int8Array; col: Uint8Array; idx: Uint16Array | Uint32Array }

/** Builds small solid models in a turned local frame: +x forward, +y up, +z right. */
export class Shape {
  pos = f32(3000); nrm = i8(4000); col = u8(4000); idx = u32(4000);
  v = 0;
  private ox = 0; private oy = 0; private oz = 0; private c = 1; private s = 0;

  /** Angle is a compass-free heading: 0 faces east, quarter turn faces north. */
  at(x: number, y: number, z: number, a = 0) { this.ox = x; this.oy = y; this.oz = z; this.c = Math.cos(a); this.s = Math.sin(a); return this; }

  private put(x: number, y: number, z: number, nx: number, ny: number, nz: number, h: number, m: number) {
    this.pos.push(this.ox + x * this.c + z * this.s, this.oy + y, this.oz - x * this.s + z * this.c);
    this.nrm.push((nx * this.c + nz * this.s) * 127, ny * 127, (-nx * this.s + nz * this.c) * 127, 0);
    this.col.push((h >> 16) & 255, (h >> 8) & 255, h & 255, m);
    return this.v++;
  }

  /** Four corners, counter-clockwise from outside. */
  quad(a: number[], b: number[], c: number[], d: number[], h: number, m = 0, both = false) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    const k = this.v;
    for (const p of [a, b, c, d]) this.put(p[0], p[1], p[2], nx, ny, nz, h, m);
    this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    if (both) this.quad(d, c, b, a, h, m);
  }

  /** Box by centre and full size. `skip` may list faces to leave out: t b f k l r. */
  box(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, h: number, m = 0, skip = '') {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    if (!skip.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], h, m);
    if (!skip.includes('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], h, m);
    if (!skip.includes('f')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], h, m);
    if (!skip.includes('k')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], h, m);
    if (!skip.includes('r')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], h, m);
    if (!skip.includes('l')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], h, m);
  }

  /** Upright cylinder or cone with n sides. */
  cyl(cx: number, cz: number, y0: number, y1: number, r0: number, r1: number, n: number, h: number, m = 0, cap = true) {
    const k = this.v, sl = (r0 - r1) / Math.max(0.001, y1 - y0), q = Math.hypot(1, sl);
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      this.put(cx + c * r0, y0, cz + s * r0, c / q, sl / q, s / q, h, m);
      this.put(cx + c * r1, y1, cz + s * r1, c / q, sl / q, s / q, h, m);
      if (i) { const o = k + i * 2; this.idx.push(o - 2, o - 1, o + 1, o - 2, o + 1, o); }
    }
    if (cap && r1 > 0.02) {
      const t = this.v;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; this.put(cx + Math.cos(a) * r1, y1, cz + Math.sin(a) * r1, 0, 1, 0, h, m); }
      for (let i = 1; i + 1 < n; i++) this.idx.push(t, t + i + 1, t + i);
    }
  }

  /** Flat disc or polygon facing local +x (or -x when dir is -1). */
  disc(x: number, cy: number, cz: number, r: number, n: number, h: number, m = 0, dir = 1, turn = 0) {
    const t = this.v;
    for (let i = 0; i < n; i++) { const a = turn + (i / n) * Math.PI * 2; this.put(x, cy + Math.sin(a) * r, cz - Math.cos(a) * r * dir, dir, 0, 0, h, m); }
    for (let i = 1; i + 1 < n; i++) this.idx.push(t, t + i, t + i + 1);
  }

  /** Wheel: a short cylinder with its axle along local z. */
  wheel(cx: number, cy: number, cz: number, r: number, w: number, n: number, tyre: number, hub: number) {
    const k = this.v;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      this.put(cx + c * r, cy + s * r, cz - w / 2, c, s, 0, tyre, 0);
      this.put(cx + c * r, cy + s * r, cz + w / 2, c, s, 0, tyre, 0);
      if (i) { const o = k + i * 2; this.idx.push(o - 2, o, o + 1, o - 2, o + 1, o - 1); }
    }
    for (const d of [1, -1]) for (const [q, col] of [[r, tyre], [r * 0.6, hub]] as const) {
      const t = this.v, z = cz + d * (w / 2 + (q === r ? 0 : 0.012));
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; this.put(cx + Math.cos(a) * q, cy + Math.sin(a) * q, z, 0, 0, d, col, 0); }
      for (let i = 1; i + 1 < n; i++) if (d > 0) this.idx.push(t, t + i, t + i + 1); else this.idx.push(t, t + i + 1, t + i);
    }
  }

  /** Square beam between two local points. */
  beam(a: number[], b: number[], w: number, h: number, m = 0) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const u = d.map((q) => q / l);
    let s = [-u[2], 0, u[0]];
    const sl = Math.hypot(s[0], s[2]);
    s = sl < 0.05 ? [1, 0, 0] : [s[0] / sl, 0, s[2] / sl];
    const t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]];
    const c = (p: number[], i: number, j: number) => [p[0] + (s[0] * i + t[0] * j) * w / 2, p[1] + (s[1] * i + t[1] * j) * w / 2, p[2] + (s[2] * i + t[2] * j) * w / 2];
    const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const [p, q] = [K[i], K[(i + 1) % 4]]; this.quad(c(a, q[0], q[1]), c(a, p[0], p[1]), c(b, p[0], p[1]), c(b, q[0], q[1]), h, m); }
  }

  done(): ShapeGeo { return { pos: this.pos.done() as Float32Array, nrm: this.nrm.done() as Int8Array, col: this.col.done() as Uint8Array, idx: packIndex(this.idx.done() as Uint32Array, this.v) }; }
}
