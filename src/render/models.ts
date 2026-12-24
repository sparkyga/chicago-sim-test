import * as THREE from 'three';
import type { ShapeGeo } from '../world/build/shape';

export function geometry(s: ShapeGeo) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(s.nrm, 4, true));
  g.setAttribute('pcol', new THREE.BufferAttribute(s.col, 4, true));
  g.setIndex(new THREE.BufferAttribute(s.idx, 1));
  return g;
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

