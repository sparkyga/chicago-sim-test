import * as THREE from 'three';
import type { Shape } from '../../../world/build/shape';

/** Things one sees from half a metre away: smooth surfaces with a colour at every corner, put together with what `Shape` draws. */
export type P3 = [number, number, number];
export class Model {
  private pos: number[] = []; private nrm: number[] = []; private col: number[] = []; private idx: number[] = [];
  get n() { return this.pos.length / 3; }
  /** Number of corners in the index so far, for `setDrawRange`. */
  get ends() { return this.idx.length; }

  /** A sheet of nu by nv cells: `at` and `color` get two numbers from 0 to 1. Seen from outside, v runs to the left of u; `turn` it if not. */
  sheet(nu: number, nv: number, at: (u: number, v: number) => P3, color: number | ((u: number, v: number) => number), code = 0, turn = false) {
    const k = this.n, w = nv + 1, P: P3[] = [], e = 1e-3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv, p = at(u, v), a = at(Math.min(1, u + e), v), b = at(Math.max(0, u - e), v), c = at(u, Math.min(1, v + e)), d = at(u, Math.max(0, v - e));
      const x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]], n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], q = Math.hypot(n[0], n[1], n[2]), l = (q || 1) * (turn ? -1 : 1), h = typeof color === 'number' ? color : color(u, v);
      P.push(p); this.pos.push(p[0], p[1], p[2]); this.nrm.push(n[0] / l, q ? n[1] / l : 1, n[2] / l); this.col.push((h >> 16) & 255, (h >> 8) & 255, h & 255, code);
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = k + i * w + j, b = a + w, c = b + 1, d = a + 1; if (turn) this.idx.push(a, c, b, a, d, c); else this.idx.push(a, b, c, a, c, d); }
    return this;
  }
  /** Take over what a Shape has drawn. */
  shape(S: Shape) {
    const g = S.done(), k = this.n;
    for (let i = 0; i < g.pos.length / 3; i++) { this.pos.push(g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]); this.nrm.push(g.nrm[i * 4] / 127, g.nrm[i * 4 + 1] / 127, g.nrm[i * 4 + 2] / 127); this.col.push(g.col[i * 4], g.col[i * 4 + 1], g.col[i * 4 + 2], g.col[i * 4 + 3]); }
    for (const i of g.idx) this.idx.push(k + i);
    return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry(), n = this.n, N = new Int8Array(n * 4);
    for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) N[i * 4 + e] = Math.round(Math.max(-1, Math.min(1, this.nrm[i * 3 + e])) * 127);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('pcol', new THREE.BufferAttribute(new Uint8Array(this.col), 4, true));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1));
    return g;
  }
}
/** Between two colours. */
export const mixed = (a: number, b: number, k: number) => { k = Math.min(1, Math.max(0, k)); return [16, 8, 0].reduce((o, s) => o | (Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k) << s), 0); };
/** A smooth line through points, `u` from 0 to 1. */
export const curve = (p: readonly (readonly number[])[]) => (u: number) => {
  const n = p.length - 1, t = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(t), f = t - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)];
  return b.map((q, e) => 0.5 * (2 * q + (c[e] - a[e]) * f + (2 * a[e] - 5 * q + 4 * c[e] - d[e]) * f * f + (3 * q - a[e] - 3 * c[e] + d[e]) * f * f * f));
};
