import * as THREE from 'three';
import type { Game } from '../../game/game';
import { groundMaterial } from '../../render/materials';
import { C, CURB_H } from '../../world/classes';
import { Floors } from '../../world/walk';
import type { Net } from './net';

/** The terrain has holes next to a few bridges, where the laser saw the river bank or an underpass instead of the road.
 *  A plate of pavement with walls below its edges closes each of them, for cars and for people. */
export function pave(g: Game, net: Net) {
  let mat: THREE.Material | null = null;
  net.plates.forEach((p, k) => {
    const n = p.y.length, mx = (p.x[0] + p.x[n * 2 - 1]) / 2, mz = (p.z[0] + p.z[n * 2 - 1]) / 2;
    if (g.world.paved(mx, mz)) return; // a bridge with an approach of its own
    g.sites.add({ id: `plate${k}`, x: mx, z: mz, r: 'chunk', build: () => {
      const pos: number[] = [], cls: number[] = [], nrm: number[] = [], F = new Floors(), road = p.fast ? C.HIGHWAY : C.STREET, side = p.fast ? 0.6 : 3, low = 9;
      const quad = (a: number[], b: number[], c: number[], d: number[], k: number) => {
        const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], w = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], v = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(v[0], v[1], v[2]) || 1;
        for (const q of [a, b, c, a, c, d]) { pos.push(q[0] - mx, q[1], q[2] - mz); nrm.push(v[0] / l, v[1] / l, v[2] / l); cls.push(k); }
      };
      for (let i = 0; i + 1 < n; i++) {
        const row = (j: number) => { // from the outer left edge to the outer right one
          const lx = p.x[j * 2], lz = p.z[j * 2], rx = p.x[j * 2 + 1], rz = p.z[j * 2 + 1], w = Math.hypot(rx - lx, rz - lz), ux = (rx - lx) / w, uz = (rz - lz) / w, y = p.y[j] + 0.02;
          const sl = p.left ? side : 0, sr = p.right ? side : 0, hl = p.left === 1 ? CURB_H : 0, hr = p.right === 1 ? CURB_H : 0;
          return [[lx - ux * sl, y + hl, lz - uz * sl], [lx, y + hl, lz], [lx, y, lz], [rx, y, rz], [rx, y + hr, rz], [rx + ux * sr, y + hr, rz + uz * sr]];
        }, a = row(i), b = row(i + 1), walk = p.fast ? C.CURB : C.SIDEWALK;
        if (p.left === 1) quad(a[1], a[2], b[2], b[1], C.CURB);
        if (p.left) { const k = p.left === 1 ? walk : road; quad(a[0], a[1], b[1], b[0], k); F.quad(a[0], a[1], b[1], b[0], 0.4, k === road ? road : C.SIDEWALK); }
        quad(a[2], a[3], b[3], b[2], road);
        if (p.right === 1) quad(a[3], a[4], b[4], b[3], C.CURB);
        if (p.right) { const k = p.right === 1 ? walk : road; quad(a[4], a[5], b[5], b[4], k); F.quad(a[4], a[5], b[5], b[4], 0.4, k === road ? road : C.SIDEWALK); }
        const down = (q: number[]) => [q[0], q[1] - low, q[2]];
        quad(down(a[0]), a[0], b[0], down(b[0]), C.WALL); quad(a[5], down(a[5]), down(b[5]), b[5], C.WALL);
        F.quad(a[2], a[3], b[3], b[2], 0.4, road);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); geo.setAttribute('cls', new THREE.Float32BufferAttribute(cls, 1));
      const m = new THREE.Mesh(geo, (mat ??= groundMaterial()));
      m.position.set(mx, 0, mz);
      m.receiveShadow = m.castShadow = true;
      return { root: m, floors: F };
    } });
  });
}
