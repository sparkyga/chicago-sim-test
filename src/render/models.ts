import * as THREE from 'three';
import { Shape, type ShapeGeo } from '../world/build/shape';

export function geometry(s: ShapeGeo) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(s.nrm, 4, true));
  g.setAttribute('pcol', new THREE.BufferAttribute(s.col, 4, true));
  g.setIndex(new THREE.BufferAttribute(s.idx, 1));
  return g;
}

/** A tree in unit size: crown radius 1, height 1. */
export function treeGeometry(detail: 0 | 1) {
  const pos: number[] = [], nrm: number[] = [], crown: number[] = [], hub: number[] = [];
  const blob = (cx: number, cy: number, cz: number, r: number, ry: number, d: number, seed: number) => {
    const g = new THREE.IcosahedronGeometry(1, d), p = g.getAttribute('position'), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const k = 1 + 0.13 * Math.sin(v.x * 5.1 + seed) * Math.sin(v.y * 4.3 + seed * 2) + 0.09 * Math.sin(v.z * 7.7 + seed * 3);
      pos.push(cx + v.x * r * k, cy + v.y * ry * k, cz + v.z * r * k);
      nrm.push(v.x, v.y * 0.8 + 0.25, v.z);
      crown.push(1);
      hub.push(cx, cy, cz);
    }
  };
  const trunk = (n: number) => {
    const at = (a: number, y: number, r: number) => { pos.push(Math.cos(a) * r, y, Math.sin(a) * r); nrm.push(Math.cos(a), 0, Math.sin(a)); crown.push(0); hub.push(0, 0, 0); };
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
      at(a, -0.03, 0.062); at(b, 0.5, 0.038); at(b, -0.03, 0.062);
      at(a, -0.03, 0.062); at(a, 0.5, 0.038); at(b, 0.5, 0.038);
    }
  };
  trunk(detail ? 6 : 4);
  if (detail) { blob(0, 0.66, 0, 0.8, 0.33, 1, 1); blob(0.38, 0.52, 0.22, 0.56, 0.2, 1, 4); blob(-0.4, 0.56, 0.1, 0.55, 0.21, 1, 7); blob(0.02, 0.5, -0.45, 0.55, 0.19, 1, 9); } else blob(0, 0.63, 0, 0.98, 0.36, 0, 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('crown', new THREE.Float32BufferAttribute(crown, 1));
  g.setAttribute('hub', new THREE.Float32BufferAttribute(hub, 3));
  return g;
}

/** Trunk and branches only, for winter. Same unit size as the leafy tree. Detail 1 is close, 0 in the middle, 2 far away. */
export function bareTreeGeometry(detail: 0 | 1 | 2) {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pos: number[] = [], nrm: number[] = [];
  const limb = (a: number[], b: number[], r0: number, r1: number, n: number) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, u = d.map((q) => q / l);
    let s = Math.abs(u[1]) > 0.95 ? [1, 0, 0] : [u[2], 0, -u[0]];
    const m = Math.hypot(s[0], s[1], s[2]); s = s.map((q) => q / m);
    const t = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]];
    const at = (p: number[], r: number, k: number) => { const c = Math.cos((k / n) * 6.2832), e = Math.sin((k / n) * 6.2832), N = [0, 1, 2].map((i) => s[i] * c + t[i] * e); return [p.map((q, i) => q + N[i] * r * (i === 1 ? 0.4 : 1)), N]; };
    for (let k = 0; k < n; k++) for (const [p, r, j] of [[a, r0, k], [b, r1, k + 1], [a, r0, k + 1], [a, r0, k], [b, r1, k], [b, r1, k + 1]] as [number[], number, number][]) { const [q, N] = at(p, r, j); pos.push(...q); nrm.push(...N); }
  };
  /** A twig is one thin triangle, drawn from both sides. */
  const twig = (p: number[], a: number, l: number, up: number, w: number) => {
    const e = [p[0] + Math.cos(a) * l, Math.min(1.03, p[1] + up), p[2] + Math.sin(a) * l], sx = -Math.sin(a) * w, sz = Math.cos(a) * w, A = [p[0] + sx, p[1], p[2] + sz], B = [p[0] - sx, p[1] - w * 0.3, p[2] - sz];
    pos.push(...A, ...B, ...e, ...B, ...A, ...e);
    for (let i = 0; i < 6; i++) nrm.push(Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5);
  };
  const spray = (p: number[], a: number, n: number, l: number, w: number) => { for (let i = 0; i < n; i++) twig(p, a + (i / Math.max(1, n - 1) - 0.5) * 2.6 + (rnd() - 0.5) * 0.4, l * (0.7 + 0.6 * rnd()), 0.03 + 0.09 * rnd(), w); };
  const done = () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('crown', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1));
    g.setAttribute('hub', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3));
    return g;
  };
  if (detail === 2) {
    // A few broad strokes: thin ones would only flicker at that distance.
    limb([0, -0.03, 0], [0, 0.66, 0], 0.062, 0.03, 3);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + rnd() * 0.4, h = 0.3 + i * 0.055, r = 0.5 + 0.3 * rnd(); twig([0, h, 0], a, r, 0.34, 0.034); twig([Math.cos(a) * r * 0.45, h + 0.15, Math.sin(a) * r * 0.45], a + 0.8, 0.42, 0.24, 0.03); twig([Math.cos(a) * r * 0.45, h + 0.15, Math.sin(a) * r * 0.45], a - 0.8, 0.42, 0.2, 0.03); }
    return done();
  }
  limb([0, -0.03, 0], [0.02, 0.36, 0.01], 0.062, 0.045, detail ? 6 : 4);
  limb([0.02, 0.36, 0.01], [-0.03, 0.7, 0.03], 0.045, 0.022, detail ? 4 : 3);
  const main = detail ? 8 : 6;
  for (let i = 0; i < main; i++) {
    const a = (i / main) * 6.2832 + rnd() * 0.5, h0 = 0.28 + 0.36 * (i / main), R = 0.5 + 0.28 * rnd(), h1 = Math.min(0.94, h0 + 0.2 + 0.14 * rnd()), o = [0, h0, 0], m = [Math.cos(a) * R * 0.55, h0 + (h1 - h0) * 0.42, Math.sin(a) * R * 0.55], e = [Math.cos(a) * R, h1, Math.sin(a) * R];
    limb(o, m, 0.03, 0.02, 3); limb(m, e, 0.02, 0.007, 3);
    for (let k = 0; k < (detail ? 4 : 2); k++) {
      const f = k % 2 ? e : m, b = a + (k % 2 ? 1 : -1) * (0.4 + rnd() * 0.6), r = (k % 2 ? 0.28 : 0.42) + 0.12 * rnd(), q = [f[0] + Math.cos(b) * r, Math.min(0.99, f[1] + 0.09 + 0.12 * rnd()), f[2] + Math.sin(b) * r];
      limb(f, q, 0.012, 0.003, 3);
      spray([(f[0] + q[0]) / 2, (f[1] + q[1]) / 2, (f[2] + q[2]) / 2], b, detail ? 5 : 3, 0.24, detail ? 0.005 : 0.008); spray(q, b, detail ? 5 : 3, 0.2, detail ? 0.004 : 0.007);
      if (detail) for (const s of [-0.7, 0.7]) { const g = [f[0] * 0.45 + q[0] * 0.55, f[1] * 0.45 + q[1] * 0.55, f[2] * 0.45 + q[2] * 0.55]; limb(g, [g[0] + Math.cos(b + s) * 0.2, g[1] + 0.07 + 0.05 * rnd(), g[2] + Math.sin(b + s) * 0.2], 0.006, 0.002, 3); }
    }
  }
  spray([-0.03, 0.7, 0.03], 0, detail ? 7 : 5, 0.3, detail ? 0.006 : 0.009);
  return done();
}

/** Trees beyond the detailed chunks. Ten triangles: two offset squares and a cap. After them in the index six more, FAR_TREE.simple: a tent with a
 *  short ridge, for where a crown is only a few pixels wide. */
export const FAR_TREE = { full: [0, 30], simple: [30, 18] } as const;
export function farTreeGeometry() {
  const g = new THREE.BufferGeometry(), pos: number[] = [], nrm: number[] = [], h = Math.SQRT1_2;
  for (const [x, z] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { pos.push(x * 1.02, 0.36, z * 1.02); nrm.push(x * 0.95, 0.1, z * 0.95); }
  for (const [x, z] of [[h, h], [-h, h], [-h, -h], [h, -h]]) { pos.push(x * 0.78, 0.92, z * 0.78); nrm.push(x * 0.55, 0.83, z * 0.55); }
  for (const [x, z] of [[0.8, 0.8], [-0.8, 0.8], [-0.8, -0.8], [0.8, -0.8]]) { pos.push(x, 0.34, z); nrm.push(x * 0.85, 0.25, z * 0.85); }
  for (const x of [0.42, -0.42]) { pos.push(x, 0.95, 0); nrm.push(x * 0.4, 0.96, 0); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  const idx: number[] = [4, 6, 5, 4, 7, 6];
  for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; idx.push(i, 4 + i, n, 4 + i, 4 + n, n); }
  idx.push(8, 12, 13, 8, 13, 9, 10, 13, 12, 10, 12, 11, 11, 12, 8, 9, 13, 10);
  g.setIndex(idx);
  return g;
}

const GLASS = 0x1c2429, TYRE = 0x1b1b1c, HUB = 0x9a9c9e;
/** Parked car bodies. Vertices with full alpha take the paint colour. */
export function carGeometry(type: number, detail: boolean) {
  const S = new Shape(), W = type === 2 ? 1.94 : 1.82, hw = W / 2, P = 0xffffff, m = 255;
  // Side outline from tail to nose, as (x, sill, belt).
  const len = type === 2 ? 5 : type === 1 ? 4.65 : 4.6, roof = [1.43, 1.72, 2.05][type], belt = [0.92, 1.05, 1.15][type];
  const x0 = -len / 2, x1 = len / 2, cab = [[x0 + 0.75, x0 + 1.35, x1 - 1.95, x1 - 1.2], [x0 + 0.1, x0 + 0.45, x1 - 1.85, x1 - 1.15], [x0 + 0.03, x0 + 0.12, x1 - 1.35, x1 - 0.7]][type];
  const prof = [[x0, 0.42, belt * 0.92], [cab[0], 0.3, belt], [cab[3], 0.3, belt], [x1 - 0.12, 0.34, belt * 0.8], [x1, 0.42, belt * 0.66]];
  for (let i = 0; i + 1 < prof.length; i++) {
    const [a, al, ah] = prof[i], [b, bl, bh] = prof[i + 1];
    S.quad([a, al, hw], [b, bl, hw], [b, bh, hw], [a, ah, hw], P, m); S.quad([b, bl, -hw], [a, al, -hw], [a, ah, -hw], [b, bh, -hw], P, m);
    S.quad([a, ah, hw], [b, bh, hw], [b, bh, -hw], [a, ah, -hw], P, m);
  }
  S.quad([x0, 0.42, -hw], [x0, 0.42, hw], [x0, belt * 0.92, hw], [x0, belt * 0.92, -hw], P, m);
  S.quad([x1, 0.42, hw], [x1, 0.42, -hw], [x1, belt * 0.66, -hw], [x1, belt * 0.66, hw], P, m);
  const iw = hw - 0.17, [a, b, c, d] = cab, t = roof;
  S.quad([a, belt, -hw + 0.04], [a, belt, hw - 0.04], [b, t, iw], [b, t, -iw], GLASS); S.quad([d, belt, hw - 0.04], [d, belt, -hw + 0.04], [c, t, -iw], [c, t, iw], GLASS);
  S.quad([b, t, iw], [c, t, iw], [c, t, -iw], [b, t, -iw], P, m);
  S.quad([a, belt, hw - 0.04], [d, belt, hw - 0.04], [c, t, iw], [b, t, iw], GLASS); S.quad([d, belt, -hw + 0.04], [a, belt, -hw + 0.04], [b, t, -iw], [c, t, -iw], GLASS);
  if (detail) {
    for (const [x, z] of [[x0 + 0.85, hw - 0.1], [x0 + 0.85, -hw + 0.1], [x1 - 0.85, hw - 0.1], [x1 - 0.85, -hw + 0.1]]) S.wheel(x, 0.33, z, 0.34, 0.24, 10, TYRE, HUB);
    const px = (b + c) / 2 + 0.05;
    for (const s of [1, -1]) {
      S.box(px, (belt + t) / 2, s * (hw - 0.1), 0.09, t - belt, 0.06, P, m, 'tbfk'); // pillar
      S.box(d - 0.15, belt + 0.06, s * (hw + 0.08), 0.12, 0.13, 0.2, P, m);
      S.box(x1 - 0.04, belt * 0.62, s * (hw - 0.3), 0.1, 0.14, 0.36, 0xf4f3ea, 0, 'k'); S.box(x0 + 0.03, belt * 0.78, s * (hw - 0.28), 0.1, 0.15, 0.34, 0xa51d1d, 0, 'f');
    }
    S.box(x1 + 0.02, 0.45, 0, 0.12, 0.2, W - 0.1, 0x3a3d40); S.box(x0 - 0.02, 0.45, 0, 0.12, 0.2, W - 0.1, 0x3a3d40);
  } else for (const x of [x0 + 0.85, x1 - 0.85]) S.box(x, 0.33, 0, 0.62, 0.62, W - 0.06, TYRE, 0, 'tb');
  return geometry(S.done());
}
