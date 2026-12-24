import { f32, i8, packIndex, u32, u8 } from './mesh';

export interface ShapeGeo { pos: Float32Array; nrm: Int8Array; col: Uint8Array; idx: Uint16Array | Uint32Array }

const same = (p: number[], q: number[]) => p[0] === q[0] && p[1] === q[1] && p[2] === q[2];

/** Builds small solid models in a turned local frame: +x forward, +y up, +z right. */
export class Shape {
  pos = f32(3000); nrm = i8(4000); col = u8(4000); idx = u32(4000);
  v = 0;
  /** For a material that shows both sides: no second sheet where `both` is asked for. */
  twoSided = false;
  private ox = 0; private oy = 0; private oz = 0; private c = 1; private s = 0;

  /** Angle is a compass-free heading: 0 faces east, quarter turn faces north. */
  at(x: number, y: number, z: number, a = 0) { this.ox = x; this.oy = y; this.oz = z; this.c = Math.cos(a); this.s = Math.sin(a); return this; }

  /** One corner with its own normal, for whoever builds a surface by hand and adds to `idx`. */
  put(x: number, y: number, z: number, nx: number, ny: number, nz: number, h: number, m: number) {
    this.pos.push3(this.ox + x * this.c + z * this.s, this.oy + y, this.oz - x * this.s + z * this.c);
    this.nrm.push4((nx * this.c + nz * this.s) * 127, ny * 127, (-nx * this.s + nz * this.c) * 127, 0);
    this.col.push4((h >> 16) & 255, (h >> 8) & 255, h & 255, m);
    return this.v++;
  }

  /** One corner of a grid that somebody connects through `idx`: where it is, which way it looks, colour and code. */
  at0(p: number[], n: number[], h: number, m = 0) { return this.put(p[0], p[1], p[2], n[0], n[1], n[2], h, m); }

  /** Four corners, counter-clockwise from outside. Two may be the same: that is a triangle. */
  quad(a: number[], b: number[], c: number[], d: number[], h: number, m = 0, both = false) {
    // Cross of the diagonals, which also works when two corners coincide.
    const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], wx = d[0] - b[0], wy = d[1] - b[1], wz = d[2] - b[2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    const k = this.v;
    for (const p of [a, b, c, d]) this.put(p[0], p[1], p[2], nx, ny, nz, h, m);
    if (!same(b, c)) this.idx.push3(k, k + 1, k + 2);
    if (!same(c, d) && !same(a, d)) this.idx.push3(k, k + 2, k + 3);
    if (both && !this.twoSided) this.quad(d, c, b, a, h, m);
  }

  /** Three corners, counter-clockwise from outside. A quad with two equal corners looks the same and costs twice as much. */
  tri(a: number[], b: number[], c: number[], h: number, m = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.hypot(nx, ny, nz) || 1, k = this.v;
    for (const p of [a, b, c]) this.put(p[0], p[1], p[2], nx / l, ny / l, nz / l, h, m);
    this.idx.push(k, k + 1, k + 2);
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
      if (i) { const o = k + i * 2; if (r1) this.idx.push(o - 2, o - 1, o + 1); if (r0) this.idx.push(o - 2, o + 1, o); } // a cone has only one of the two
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
  beam(a: number[], b: number[], w: number, h: number, m = 0, skip = -1) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    const u = d.map((q) => q / l);
    let s = [-u[2], 0, u[0]];
    const sl = Math.hypot(s[0], s[2]);
    s = sl < 0.05 ? [1, 0, 0] : [s[0] / sl, 0, s[2] / sl];
    const t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]];
    const c = (p: number[], i: number, j: number) => [p[0] + (s[0] * i + t[0] * j) * w / 2, p[1] + (s[1] * i + t[1] * j) * w / 2, p[2] + (s[2] * i + t[2] * j) * w / 2];
    const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) if (i !== skip) { const [p, q] = [K[i], K[(i + 1) % 4]]; this.quad(c(a, q[0], q[1]), c(a, p[0], p[1]), c(b, p[0], p[1]), c(b, q[0], q[1]), h, m); }
  }

  /** Round tube through points, with a radius at each (a number, or [across, up]). With `arc` only that part of the way round, in radians: a trough. */
  tube(pts: number[][], radii: (number | [number, number])[], n: number, h: number, m = 0, caps = true, arc: [number, number] = [0, Math.PI * 2]) {
    const k = this.v, N = pts.length, dirs: number[][] = [];
    for (let i = 0; i < N; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      dirs.push(d.map((q) => q / l));
    }
    // Carry one side vector along the path, so the tube does not twist.
    const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const frames: number[][][] = [];
    let side = Math.hypot(dirs[0][0], dirs[0][2]) < 0.05 ? [0, 0, 1] : [-dirs[0][2], 0, dirs[0][0]];
    for (const u of dirs) {
      const d = side[0] * u[0] + side[1] * u[1] + side[2] * u[2];
      side = side.map((q, e) => q - d * u[e]);
      const l = Math.hypot(side[0], side[1], side[2]) || 1;
      side = side.map((q) => q / l);
      frames.push([side, cross(side, u)]);
    }
    for (let i = 0; i < N; i++) {
      const [s, t] = frames[i], r = radii[i], [ra, rb] = typeof r === 'number' ? [r, r] : r, j = Math.min(N - 1, i + 1), p = Math.max(0, i - 1), q = radii[j], w = radii[p];
      const slope = -((typeof q === 'number' ? q : q[0]) - (typeof w === 'number' ? w : w[0])) / (Math.hypot(pts[j][0] - pts[p][0], pts[j][1] - pts[p][1], pts[j][2] - pts[p][2]) || 1);
      for (let e = 0; e <= n; e++) {
        const a = arc[0] + (e / n) * (arc[1] - arc[0]), c = Math.cos(a), z = Math.sin(a), P = [0, 1, 2].map((v) => pts[i][v] + s[v] * c * ra + t[v] * z * rb), M = [0, 1, 2].map((v) => s[v] * c * rb + t[v] * z * ra + dirs[i][v] * slope * Math.min(ra, rb)), l = Math.hypot(M[0], M[1], M[2]) || 1;
        this.put(P[0], P[1], P[2], M[0] / l, M[1] / l, M[2] / l, h, m);
        if (i && e) { const o = k + i * (n + 1) + e, b = o - n - 1; this.idx.push(b - 1, o - 1, o, b - 1, o, b); }
      }
    }
    if (caps) for (const i of [0, N - 1]) {
      const [s, t] = frames[i], r = radii[i], [ra, rb] = typeof r === 'number' ? [r, r] : r, g = i ? 1 : -1, o = this.v;
      if (ra < 0.004) continue;
      for (let e = 0; e < n; e++) { const a = (e / n) * Math.PI * 2, P = [0, 1, 2].map((v) => pts[i][v] + s[v] * Math.cos(a) * ra + t[v] * Math.sin(a) * rb); this.put(P[0], P[1], P[2], dirs[i][0] * g, dirs[i][1] * g, dirs[i][2] * g, h, m); }
      for (let e = 1; e + 1 < n; e++) if (g > 0) this.idx.push(o, o + e + 1, o + e); else this.idx.push(o, o + e, o + e + 1);
    }
  }

  /** Ellipsoid, or part of one between two heights (-1 bottom .. 1 top). */
  ball(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, n: number, h: number, m = 0, lo = -1, hi = 1) {
    const k = this.v, rows = Math.max(3, Math.round(n / 2)), a0 = Math.asin(lo), a1 = Math.asin(hi);
    for (let i = 0; i <= rows; i++) {
      const f = a0 + ((a1 - a0) * i) / rows, y = Math.sin(f), r = Math.cos(f);
      for (let e = 0; e <= n; e++) {
        const a = (e / n) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, l = Math.hypot(x / rx, y / ry, z / rz) || 1;
        this.put(cx + x * rx, cy + y * ry, cz + z * rz, x / rx / l, y / ry / l, z / rz / l, h, m);
        if (i && e) { const o = k + i * (n + 1) + e, b = o - n - 1; if (i < rows || hi < 1) this.idx.push(b - 1, o - 1, o); if (i > 1 || lo > -1) this.idx.push(b - 1, o, b); } // at the poles one of the two has no area
      }
    }
  }

  /** Thin bicycle wheel with its axle along local z: tyre ring and spokes. */
  hoop(cx: number, cy: number, cz: number, r: number, w: number, n: number, tyre: number, rim: number) {
    const q = r - 0.045;
    for (let i = 0; i < n; i++) {
      const p = (k: number, d: number, z: number) => [cx + Math.cos((k / n) * 6.28319) * d, cy + Math.sin((k / n) * 6.28319) * d, cz + z];
      this.quad(p(i, r, w), p(i, r, -w), p(i + 1, r, -w), p(i + 1, r, w), tyre); this.quad(p(i, q, -w), p(i, q, w), p(i + 1, q, w), p(i + 1, q, -w), rim);
      this.quad(p(i, r, w), p(i + 1, r, w), p(i + 1, q, w), p(i, q, w), tyre); this.quad(p(i + 1, r, -w), p(i, r, -w), p(i, q, -w), p(i + 1, q, -w), tyre);
      if (i % 2 === 0) { const a = (i / n) * 6.28319, e = 0.012 / q; const c = [cx, cy, cz + (i % 4 ? 0.02 : -0.02)]; this.quad(c, [cx + Math.cos(a - e) * q, cy + Math.sin(a - e) * q, cz], [cx + Math.cos(a + e) * q, cy + Math.sin(a + e) * q, cz], c, rim, 0, true); }
    }
    this.cylZ(cx, cy, cz, 0.03, 0.12, 6, rim);
  }

  /** A grid of points with a normal for each: rows run to the right seen from outside, the next one above. `dir` -1 draws the back of it. */
  patch(G: number[][][], N: number[][][], h: number, m = 0, dir = 1) {
    const k = this.v, C = G[0].length;
    G.forEach((r, i) => r.forEach((p, j) => { const n = N[i][j]; this.put(p[0], p[1], p[2], n[0] * dir, n[1] * dir, n[2] * dir, h, m); }));
    for (let i = 1; i < G.length; i++) for (let j = 1; j < C; j++) { const a = k + (i - 1) * C + j - 1, b = a + 1, d = a + C, c = d + 1; if (dir > 0) this.idx.push(a, b, c, a, c, d); else this.idx.push(a, c, b, a, d, c); }
  }
  /** Part of a surface worked out elsewhere, in the local frame: points `a` to `b` of the lists, with three numbers each for place, normal and colour (0 to 255). */
  points(pos: number[], nrm: number[], col: number[], m: number, a: number, b: number) { for (let i = a * 3; i < b * 3; i += 3) this.put(pos[i], pos[i + 1], pos[i + 2], nrm[i], nrm[i + 1], nrm[i + 2], (col[i] << 16) | (col[i + 1] << 8) | col[i + 2], m); }
  /** Its faces `a` to `b`, three points each, counted from `base`. */
  faces(idx: number[], base: number, a: number, b: number) { for (let i = a * 3; i < b * 3; i += 3) this.idx.push(base + idx[i], base + idx[i + 1], base + idx[i + 2]); }

  /** Short cylinder with its axis along local z. */
  cylZ(cx: number, cy: number, cz: number, r: number, w: number, n: number, h: number, m = 0) { this.tube([[cx, cy, cz - w / 2], [cx, cy, cz + w / 2]], [r, r], n, h, m); }

  /** After `done`: whoever still knows this shape does not hold on to its numbers. */
  let() { this.pos = f32(0); this.nrm = i8(0); this.col = u8(0); this.idx = u32(0); }
  done(): ShapeGeo { return { pos: this.pos.done() as Float32Array, nrm: this.nrm.done() as Int8Array, col: this.col.done() as Uint8Array, idx: packIndex(this.idx.done() as Uint32Array, this.v) }; }
}
