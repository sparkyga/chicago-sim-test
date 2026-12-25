// Pictures in memory: triangles with light and depth, lines, letters, and a PNG of it. For sketch.mjs and strip.mjs.
import * as THREE from 'three';
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

export const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

/** Write rgb pixels as a PNG. */
export function png(file, w, h, px) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(px.buffer, px.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (b) => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; }, hd = Buffer.alloc(13);
  hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 2;
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]));
}

/** Places and normals of a mesh's corners in its own frame. A skin is bent here the way its shader does it (`userData.bent`). */
export function corners(o) {
  if (o.userData.bent) return o.userData.bent();
  const g = o.geometry, p = g.attributes.position, nr = g.attributes.normal, n = p.count, P = new Float32Array(n * 3), N = nr ? new Float32Array(n * 3) : null, v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; if (N) { v.fromBufferAttribute(nr, i); N[i * 3] = v.x; N[i * 3 + 1] = v.y; N[i * 3 + 2] = v.z; } }
  return { P, N };
}

const HEAD = 200, NAMES = ['cSkin', 'cTop', 'cLow', 'cHair', 'cAcc', 'cSkin', 'cLow'], srgb = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
/** Everybody in a mesh of render/people.ts, in the world, dressed and bent as the shader does it. Calls `put` with three corners, their normals and a colour. */
export function crowd(o, put) {
  const g = o.geometry, A = g.attributes, I = g.index, K = A.pcol, R = A.rig;
  for (let q = 0; q < g.instanceCount; q++) {
    const { P, N } = o.userData.instance(q), a = A.at.getW(q) % 100 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), k = A.doing.getY(q), on = Math.round(A.doing.getZ(q)), X = A.at.getX(q), Y = A.at.getY(q), Z = A.at.getZ(q);
    for (let t = 0; t < I.count; t += 3) {
      const v = [I.getX(t), I.getX(t + 1), I.getX(t + 2)], z = R.getW(v[0]);
      if (z && !((on >> (z - 1)) & 1)) continue;
      const m = Math.round(K.getW(v[0]) * 255), n = m < HEAD ? null : m === 205 && on & 8 ? 'cTop' : m === 206 && on & 1280 ? 'cSkin' : m === 207 ? (on & 2048 ? 'cSkin' : null) : NAMES[m - HEAD];
      put(v.flatMap((i) => [(P[i * 3] * c + P[i * 3 + 2] * s) * k + X, P[i * 3 + 1] * k + Y, (P[i * 3 + 2] * c - P[i * 3] * s) * k + Z]), v.flatMap((i) => [N[i * 3] * c + N[i * 3 + 2] * s, N[i * 3 + 1], N[i * 3 + 2] * c - N[i * 3] * s]), n ? [A[n].getX(q), A[n].getY(q), A[n].getZ(q)].map(srgb) : [K.getX(v[0]) * 255, K.getY(v[0]) * 255, K.getZ(v[0]) * 255]);
    }
  }
}

/** All visible triangles of an object, in the frame `from` (a matrix that takes world places there): places, normals and colours per corner. */
export function triangles(root, from = new THREE.Matrix4(), out = { V: [], N: [], C: [], both: [] }) {
  root.updateMatrixWorld(true);
  const M = new THREE.Matrix4(), Q = new THREE.Matrix3(), v = new THREE.Vector3();
  root.traverseVisible((o) => {
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (o.userData.instance) { M.multiplyMatrices(from, o.matrixWorld); Q.getNormalMatrix(M); crowd(o, (p, n, c) => { for (let e = 0; e < 9; e += 3) { v.set(p[e], p[e + 1], p[e + 2]).applyMatrix4(M); out.V.push(v.x, v.y, v.z); v.set(n[e], n[e + 1], n[e + 2]).applyMatrix3(Q).normalize(); out.N.push(v.x, v.y, v.z); out.C.push(...c); } out.both.push(0); }); return; }
    if (!o.isMesh || !o.geometry?.attributes.position || mat.colorWrite === false || mat.type === 'ShaderMaterial' || mat.opacity < 0.5 || mat.map) return;
    const g = o.geometry, { P, N } = corners(o), I = g.index, n = I ? I.count : g.attributes.position.count, start = g.drawRange.start, end = Math.min(n, start + g.drawRange.count), pc = g.attributes.pcol, base = mat.color ? hex(mat.color.getHex(THREE.SRGBColorSpace)) : [200, 200, 200], dbl = mat.side === THREE.DoubleSide;
    // Many small things of one shape, such as bags: each at its own place, in its own colour.
    for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
    M.multiplyMatrices(from, o.matrixWorld); if (o.isInstancedMesh) { const own = new THREE.Matrix4(); o.getMatrixAt(k, own); if (Math.abs(own.determinant()) < 1e-9) continue; M.multiply(own); }
    const which = g.attributes.which?.getX(k), part = g.attributes.part; // things of several kinds in one mesh, see src/render/held.ts
    Q.getNormalMatrix(M);
    const tint = o.userData.tints?.[k] ?? null;
    for (let t = start; t < end; t += 3) {
      const id = [0, 1, 2].map((k) => (I ? I.getX(t + k) : t + k));
      if (Number.isNaN(P[id[0] * 3]) || (part && part.getX(id[0]) !== which)) continue; // a hidden part
      let f = null;
      if (!N) { const [a, b, c] = id.map((i) => new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); f = b.sub(a).cross(c.sub(a)); }
      for (const i of id) {
        v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(M); out.V.push(v.x, v.y, v.z);
        if (f) v.copy(f); else v.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]);
        v.applyMatrix3(Q).normalize(); out.N.push(v.x, v.y, v.z);
        if (tint) out.C.push(...tint); else if (pc) out.C.push(pc.getX(i) * 255, pc.getY(i) * 255, pc.getZ(i) * 255); else out.C.push(...base);
      }
      out.both.push(dbl ? 1 : 0);
    }
    }
  });
  return out;
}

/** Everything of a scene that is within `r` metres of the origin of `from`, added to `out`: what somebody holds, sits on or leans against. */
export function nearby(scene, from, r, skip, out) {
  scene.updateMatrixWorld(true);
  const M = new THREE.Matrix4(), s = new THREE.Sphere();
  scene.traverseVisible((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.instance || !o.geometry?.attributes.position) return;
    for (let p = o; p; p = p.parent) if (skip.includes(p)) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    M.multiplyMatrices(from, o.matrixWorld); s.copy(o.geometry.boundingSphere).applyMatrix4(M);
    if (s.center.length() - s.radius > r + 2) return;
    const kids = o.children; o.children = []; const T = triangles(o, from); o.children = kids;
    for (let t = 0; t < T.V.length; t += 9) {
      let x = 1e9, X = -1e9, z = 1e9, Z = -1e9, y = 1e9, Y = -1e9;
      for (let e = t; e < t + 9; e += 3) { x = Math.min(x, T.V[e]); X = Math.max(X, T.V[e]); y = Math.min(y, T.V[e + 1]); Y = Math.max(Y, T.V[e + 1]); z = Math.min(z, T.V[e + 2]); Z = Math.max(Z, T.V[e + 2]); }
      if (x > r || X < -r || z > r || Z < -r || y > 2.8 || Y < -0.5 || X - x > 6 || Z - z > 6) continue;
      for (let e = t; e < t + 9; e++) { out.V.push(T.V[e]); out.N.push(T.N[e]); out.C.push(T.C[e]); }
      out.both.push(T.both[t / 9]);
    }
  });
  return out;
}

const FONT = '0000000000 00005f0000 0007000700 147f147f14 242a7f2a12 2313086462 3649562050 0008070300 001c224100 0041221c00 2a1c7f1c2a 08083e0808 0080703000 0808080808 0000606000 2010080402 3e5149453e 00427f4000 7249494946 2141494d33 1814127f10 2745454539 3c4a494931 4121110907 3649494936 464949291e 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3e415d594e 7c1211127c 7f49494936 3e41414122 7f4141413e 7f49494941 7f09090901 3e41415173 7f0808087f 00417f4100 2040413f01 7f08142241 7f40404040 7f021c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 2649494932 03017f0103 3f4040403f 1f2040201f 3f4038403f 6314081463 0304780403 6159494d43 007f414141 0204081020 004141417f 0402010204 4040404040 0003070800 2054547840 7f28444438 3844444428 384444287f 3854545418 00087e0902 18a4a49c78 7f08040478 00447d4000 2040403d00 7f10284400 00417f4000 7c04780478 7c08040478 3844444438 fc18242418 18242418fc 7c08040408 4854545424 04043f4424 3c4040207c 1c2040201c 3c4030403c 4428102844 4c9090907c 4464544c44 0008364100 0000770000 0041360800 0201020402'.split(' ').map((g) => g.match(/../g).map((b) => parseInt(b, 16)));

/** A picture made of cells. Drawn twice as large and halved at the end, so edges are smooth. */
export class Canvas {
  constructor(w, h, paper = [250, 249, 245]) { this.w = w * 2; this.h = h * 2; this.px = new Uint8Array(this.w * this.h * 3); for (let i = 0; i < this.px.length; i += 3) this.px.set(paper, i); this.z = new Float32Array(this.w * this.h).fill(-1e9); }
  dot(x, y, c, a = 1) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const o = (y * this.w + x) * 3; for (let k = 0; k < 3; k++) this.px[o + k] += (c[k] - this.px[o + k]) * a; }
  /** Lines and boxes are given in the pixels of the finished picture. */
  line(x0, y0, x1, y1, c, a = 1, wide = 1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) || 1, r = Math.max(1, Math.round(wide * 2)); for (let i = 0; i <= n; i++) { const x = Math.round((x0 + ((x1 - x0) * i) / n) * 2 - r / 2), y = Math.round((y0 + ((y1 - y0) * i) / n) * 2 - r / 2); for (let u = 0; u < r; u++) for (let v = 0; v < r; v++) this.dot(x + u, y + v, c, a); } }
  box(x, y, w, h, c, a = 1) { for (let v = Math.round(y * 2); v < Math.round((y + h) * 2); v++) for (let u = Math.round(x * 2); u < Math.round((x + w) * 2); u++) this.dot(u, v, c, a); }
  text(x, y, s, c = [60, 60, 60], size = 1) { let u = x; for (const ch of String(s)) { const g = FONT[ch.charCodeAt(0) - 32] ?? FONT[31]; g.forEach((b, i) => { for (let r = 0; r < 8; r++) if ((b >> r) & 1) this.box(u + i * size, y + r * size, size, size, c); }); u += 6 * size; } return u; }
  /** Triangles seen from far away without perspective. `at(x, y, z)` gives [right, up, toward the eye] in metres; the cell's origin and scale are in finished pixels. */
  mesh(T, at, cell, { alpha = 1, under = true, tint = null } = {}) {
    const { x0, y0, w, h, ox, oy, k } = cell, W = this.w, S = k * 2, bx0 = x0 * 2, bx1 = (x0 + w) * 2 - 1, by0 = y0 * 2, by1 = (y0 + h) * 2 - 1, L = [0.38, 0.74, 0.55], n = T.V.length / 9;
    if (alpha < 1) { // fainter figures behind: into a layer of their own first
      const old = this.px.slice(), oz = this.z.slice();
      this.mesh(T, at, cell, { under, tint });
      for (let i = 0; i < this.px.length; i++) this.px[i] = old[i] + (this.px[i] - old[i]) * alpha;
      this.z = oz; return;
    }
    for (let t = 0; t < n; t++) {
      const o = t * 9, p = [0, 3, 6].map((q) => at(T.V[o + q], T.V[o + q + 1], T.V[o + q + 2])), q = p.map((a) => [(ox + a[0] * k) * 2, (oy - a[1] * k) * 2, a[2]]), m = [0, 3, 6].map((e) => at(T.N[o + e], T.N[o + e + 1], T.N[o + e + 2], true));
      const [a, b, c] = q, area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (!(Math.abs(area) > 1e-6) || (area > 0 && !T.both[t])) continue; // seen from behind
      const s = area > 0 ? -1 : 1, X0 = Math.max(bx0, Math.floor(Math.min(a[0], b[0], c[0]))), X1 = Math.min(bx1, Math.ceil(Math.max(a[0], b[0], c[0]))), Y0 = Math.max(by0, Math.floor(Math.min(a[1], b[1], c[1]))), Y1 = Math.min(by1, Math.ceil(Math.max(a[1], b[1], c[1])));
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const u = x + 0.5, v = y + 0.5, w0 = ((b[0] - u) * (c[1] - v) - (c[0] - u) * (b[1] - v)) / area, w1 = ((c[0] - u) * (a[1] - v) - (a[0] - u) * (c[1] - v)) / area, w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const d = w0 * a[2] + w1 * b[2] + w2 * c[2], e = y * W + x;
        if (d <= this.z[e]) continue;
        this.z[e] = d;
        const N = [0, 1, 2].map((i) => s * (w0 * m[0][i] + w1 * m[1][i] + w2 * m[2][i])), l = Math.hypot(...N) || 1, day = Math.max(0, (N[0] * L[0] + N[1] * L[1] + N[2] * L[2]) / l), light = 0.5 + 0.12 * (N[1] / l) + 0.5 * day;
        const deep = under && w0 * T.V[o + 1] + w1 * T.V[o + 4] + w2 * T.V[o + 7] < -0.012;
        for (let i = 0; i < 3; i++) { const g = tint ? tint[i] : w0 * T.C[o + i] + w1 * T.C[o + 3 + i] + w2 * T.C[o + 6 + i]; this.px[e * 3 + i] = deep ? [255, 0, 200][i] : Math.min(255, g * light); }
      }
    }
  }
  /** Forget what is in front, before the next cell is drawn over the same place. */
  clear() { this.z.fill(-1e9); }
  save(file) {
    const w = this.w / 2, h = this.h / 2, out = new Uint8Array(w * h * 3), P = this.px, W = this.w;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) { const o = (y * 2 * W + x * 2) * 3 + k; out[(y * w + x) * 3 + k] = (P[o] + P[o + 3] + P[o + W * 3] + P[o + W * 3 + 3]) / 4; }
    png(file, w, h, out);
  }
}

/** Where to look from: turn around the figure (0 from its right side, a quarter turn from the front) and height, both in radians. */
export const SIDES = { side: [0, 0.03], quarter: [0.85, 0.16], front: [Math.PI / 2, 0.03], left: [Math.PI, 0.03], back: [-Math.PI / 2, 0.03], behind: [-Math.PI / 2, 0.3], rear: [-0.8, 0.16], top: [0, Math.PI / 2] };
/** The same through a camera: `C` takes places into its frame, `k` is the scale of the cell and `h` its height. What is behind it is thrown away. */
export function through(C, fov, k, h) {
  const e = C.elements, s = h / 2 / Math.tan((fov * Math.PI) / 360) / k;
  return (x, y, z, dir) => {
    const X = e[0] * x + e[4] * y + e[8] * z, Y = e[1] * x + e[5] * y + e[9] * z, Z = e[2] * x + e[6] * y + e[10] * z;
    if (dir) return [X, Y, Z];
    const d = -(Z + e[14]);
    return d < 0.1 ? [NaN, NaN, NaN] : [((X + e[12]) / d) * s, ((Y + e[13]) / d) * s, -d];
  };
}
/** Gives the function that turns places into right, up and toward the eye. */
export function seen([a, e]) {
  const c = Math.cos(a), s = Math.sin(a), C = Math.cos(e), S = Math.sin(e);
  return (x, y, z) => { const r = x * c - z * s, d = x * s + z * c; return [r, y * C - d * S, y * S + d * C]; };
}
