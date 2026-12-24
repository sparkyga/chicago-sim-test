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

/** Ten triangles, for trees beyond the detailed chunks: two offset squares and a cap. */
export function farTreeGeometry() {
  const g = new THREE.BufferGeometry(), pos: number[] = [], nrm: number[] = [], h = Math.SQRT1_2;
  for (const [x, z] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { pos.push(x * 1.02, 0.36, z * 1.02); nrm.push(x * 0.95, 0.1, z * 0.95); }
  for (const [x, z] of [[h, h], [-h, h], [-h, -h], [h, -h]]) { pos.push(x * 0.78, 0.92, z * 0.78); nrm.push(x * 0.55, 0.83, z * 0.55); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  const idx: number[] = [4, 6, 5, 4, 7, 6];
  for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; idx.push(i, 4 + i, n, 4 + i, 4 + n, n); }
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
