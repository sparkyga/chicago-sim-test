import * as THREE from 'three';
import { M } from '../../game/art';
import { facadeMaterial } from '../../render/materials';
import type { Kit } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';

let paint: THREE.Material | undefined;
/** A tower of which the survey knows only the foot: walls in the material of the mapped houses, so that windows, lamps at night and the far view are the same, a flat roof
 *  and a house for the machines on it. `r`: its corners as seen from above, from the north-west one round by the north-east one. Heights over the lake. */
function tower(k: Kit, r: XZ[], y0: number, y1: number, floors: number, color: number, seed: number, top: XZ[], y2: number) {
  const pos: number[] = [], nrm: number[] = [], col: number[] = [], uv: number[] = [], inf: number[] = [], look: number[] = [], idx: number[] = [], rgb = [16, 8, 0].map((s) => ((color >> s) & 255) / 255), H = y1 - y0;
  for (let i = 0; i < r.length; i++) {
    const a = r[(i + 1) % r.length], b = r[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = pos.length / 3; // left to right as one sees it from outside
    for (const [p, y] of [[a, y0], [b, y0], [b, y1], [a, y1]] as const) { pos.push(p[0] - k.x, y - k.y, p[1] - k.z); uv.push(p === a ? 0 : l * 100, (y - y0) * 100, l * 100, H * 100); nrm.push(-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l); col.push(...rgb); inf.push(11, 2, floors, seed); look.push(0, 128, 0, 0); }
    idx.push(w, w + 1, w + 2, w, w + 2, w + 3);
  }
  const g = new THREE.BufferGeometry(), put = (n: string, v: number[], s: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, s));
  put('position', pos, 3); put('normal', nrm, 3); put('color', col, 3); put('wuv', uv, 4); put('inf', inf, 4); put('lk', look, 4); g.setIndex(idx);
  const m = new THREE.Mesh(g, (paint ??= facadeMaterial(true))); m.castShadow = true; m.name = 'tower'; k.extra.push(m);
  const p = k.at(r[0][0], r[0][1], 0, y0), q = (l: XZ[]): XZ[] => l.map(([x, z]) => [x - r[0][0], z - r[0][1]]), R = q(r), T = q(top), S = p.draw, h = y2 - y0;
  flat(S, R, H, 0xa9a69e, M.CONCRETE); flat(S, T, h, 0xb4b1a8, M.CONCRETE);
  T.forEach((b, i) => { const a = T[(i + 1) % T.length]; S.quad([a[0], H, a[1]], [b[0], H, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], 0xe2dfd6, M.CONCRETE, true); });
  p.block(R, -0.5, H); p.block(T, H, h);
}
/** Newberry Plaza, 1030 North State Street, by Gordon and Levin, 1973, 169 m with the house on its roof. Outline and height were worked out from an aerial photo; it stands on the north
 *  half of its foot of shops. */
export const NEWBERRY: XZ[] = [[1730.2, 2026.6], [1767.8, 2025.7], [1768.6, 2057.6], [1731.0, 2058.5]];
export function newberry(k: Kit) { tower(k, NEWBERRY, 19.2, 160.5, 49, 0xe4e0d6, 63, [[1738, 2033], [1759, 2032.6], [1759.5, 2051], [1738.5, 2051.4]], 174); }
