import * as THREE from 'three';
import { M, paint, solid } from '../../../game/art';
import { Builder } from '../../../game/builder';
import { decalMaterial } from '../../../render/materials';
import { Shape } from '../../../world/build/shape';
import { SWEPT } from '../../lawn/kit';
import { words } from '../../shows/kit';
import { FENCE, BOARD, fieldY } from '../plan';

/** A folding chair in center field, the wrong way round, with a blanket and a thermos. +x is where it looks: at the scoreboard. */
export const CHAIR = (() => { const x = -417, z = -3170; return { x, z, y: fieldY(x, z), yaw: Math.atan2(-(BOARD.x - x), -(BOARD.z - z)) }; })();
const A = CHAIR.yaw + Math.PI / 2, WOOD = 0xc99a5e, IRON = 0x39434a;
/** Where it leans when somebody plays: straight ahead, at the foot of the wall. */
export const WALL = (() => {
  const dx = -Math.sin(CHAIR.yaw), dz = -Math.cos(CHAIR.yaw); let best = 1e9;
  for (let i = 0; i + 1 < FENCE.length; i++) { const [ax, az] = FENCE[i], [bx, bz] = FENCE[i + 1], ex = bx - ax, ez = bz - az, d = dx * ez - dz * ex; if (Math.abs(d) < 1e-6) continue; const t = ((ax - CHAIR.x) * ez - (az - CHAIR.z) * ex) / d, u = ((ax - CHAIR.x) * dz - (az - CHAIR.z) * dx) / d; if (t > 0 && u >= 0 && u <= 1) best = Math.min(best, t); }
  const t = best - 0.42; return { x: CHAIR.x + dx * t, z: CHAIR.z + dz * t };
})();

const PLAID = [0xa8322d, 0xa8322d, 0x23345c, 0xa8322d, 0xe8dcc0, 0xa8322d, 0x23345c];
/** Woven squares along a line of points in x and y, `w` wide in z; the edges hang by `sag`. */
export function woven(S: Shape, path: readonly (readonly [number, number])[], w: number, sag: number, nz = 14) {
  const p = (i: number, j: number) => { const [x, y] = path[i], k = (j / nz) * 2 - 1, d = Math.abs(k) ** 4; return [x, y - sag * d + 0.006 * Math.sin(i * 1.9 + j * 2.3), (w / 2) * k * (1 - 0.10 * d)]; };
  for (let i = 0; i + 1 < path.length; i++) for (let j = 0; j < nz; j++) { const u = PLAID[i % PLAID.length], q = PLAID[(j + 3) % PLAID.length], c = u === q ? u : [16, 8, 0].reduce((o, s) => o | (((((u >> s) & 255) + ((q >> s) & 255)) >> 1) << s), 0); S.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), c, M.FABRIC, true); }
}
/** Points along a smooth line, evenly. */
const along = (pts: [number, number][], n: number): [number, number][] => { const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal'); return c.getSpacedPoints(n).map((q) => [q.x, q.y]); };

function frame(S: Shape) {
  // Two frames that cross under the seat, four slats to sit on, two to lean on.
  for (const z of [-0.215, 0.215]) { S.beam([-0.27, 0.86, z], [0.20, 0.0, z], 0.026, IRON, M.GLOSS); S.beam([0.21, 0.44, z * 0.9], [-0.22, 0.0, z * 0.9], 0.026, IRON, M.GLOSS); }
  for (const [x, y] of [[0.17, 0.05], [-0.18, 0.05]]) S.beam([x, y, -0.2], [x, y, 0.2], 0.018, IRON, M.GLOSS);
  for (let i = 0; i < 5; i++) S.box(-0.17 + i * 0.092, 0.445, 0, 0.08, 0.018, 0.42, i % 2 ? WOOD : 0xc1915a, M.BOARDS);
  for (const y of [0.68, 0.79]) { const x = -0.27 + ((0.86 - y) / 0.86) * 0.47; S.box(x + 0.012, y, 0, 0.018, 0.085, 0.42, WOOD, M.BOARDS); }
}
export interface Props { blanket: THREE.Mesh; tag: THREE.Mesh; lap: THREE.Mesh; bib: THREE.Mesh }
/** The chair on the grass. */
export function standing(y: number) {
  const B = new Builder(CHAIR.x, y, CHAIR.z, A), S = B.draw; frame(S); B.block([[-0.27, -0.23], [0.22, -0.23], [0.22, 0.23], [-0.27, 0.23]], -0.2, 0.5);
  // The thermos, with its cup beside it.
  S.cyl(0.02, 0.42, 0, 0.25, 0.043, 0.043, 12, 0x2f5a8a, M.GLOSS); S.cyl(0.02, 0.42, 0.25, 0.27, 0.043, 0.032, 12, 0xc9ced0, M.GLOSS); S.cyl(0.02, 0.42, 0.27, 0.325, 0.034, 0.032, 12, 0xb8443a, M.GLOSS); S.cyl(0.02, 0.42, 0.08, 0.10, 0.0445, 0.0445, 12, 0xe8dcc0); S.cyl(0.15, 0.50, 0, 0.055, 0.028, 0.034, 10, 0xc9ced0, M.GLOSS);
  const F = new Shape(), L = new Shape(), C = new Shape();
  woven(F, along([[-0.36, 0.40], [-0.325, 0.62], [-0.292, 0.875], [-0.262, 0.888], [-0.215, 0.70], [-0.165, 0.50]], 12), 0.40, 0.0, 10);
  woven(L, along([[0.10, 0.70], [0.22, 0.675], [0.44, 0.655], [0.545, 0.60], [0.585, 0.44], [0.575, 0.20]], 13), 0.66, 0.13);
  woven(C, along([[0, 0], [0.012, 0.12], [0.0, 0.25], [-0.03, 0.36]], 6), 0.46, 0.03, 12);
  const props: Props = { blanket: solid(F), lap: solid(L), bib: solid(C), tag: tag() };
  props.lap.material = props.bib.material = SWEPT; // no snow on somebody's knees
  props.bib.position.set(0.16, 0.69, 0); props.lap.visible = props.bib.visible = false;
  return { built: B.built({ extra: [props.blanket, props.lap, props.bib, props.tag] }), props };
}
/** The chair folded, against the wall. */
export function leaning(y: number) {
  const B = new Builder(WALL.x, y, WALL.z, A), S = B.draw, q = (h: number) => 0.06 + h * 0.36;
  for (const z of [-0.215, 0.215]) { S.beam([q(0), 0, z], [q(0.98), 0.98, z], 0.026, IRON, M.GLOSS); S.beam([q(0.04) - 0.03, 0.04, z * 0.9], [q(0.66) - 0.03, 0.66, z * 0.9], 0.026, IRON, M.GLOSS); }
  const slat = (h: number, o: number) => { const p = (dy: number, z: number) => [q(h + dy) - o, h + dy, z]; S.quad(p(-0.04, 0.21), p(-0.04, -0.21), p(0.04, -0.21), p(0.04, 0.21), WOOD, M.BOARDS, true); };
  for (let i = 0; i < 5; i++) slat(0.22 + i * 0.09, 0.055); for (const h of [0.80, 0.91]) slat(h, 0.02);
  const F = new Shape(); woven(F, along([[q(1.0) + 0.05, 0.80], [q(1.0) + 0.02, 0.985], [q(1.0) - 0.04, 0.99], [q(0.62) - 0.075, 0.62]], 8), 0.40, 0, 10);
  S.cyl(0.12, 0.42, 0, 0.25, 0.043, 0.043, 12, 0x2f5a8a, M.GLOSS); S.cyl(0.12, 0.42, 0.25, 0.325, 0.036, 0.032, 12, 0xb8443a, M.GLOSS);
  return B.built({ extra: [solid(F)] });
}
/** A luggage tag on a string, tied to the back of the chair, so that it can be read from behind and from the front. */
function tag(): THREE.Mesh {
  const t = paint(256, 160, (c, w, h) => { c.fillStyle = '#e9d6a8'; c.beginPath(); c.moveTo(0, 34); c.lineTo(34, 0); c.lineTo(w, 0); c.lineTo(w, h); c.lineTo(34, h); c.lineTo(0, h - 34); c.fill(); c.strokeStyle = '#8a6a3a'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#6b4a26'; c.beginPath(); c.arc(26, h / 2, 10, 0, 7); c.fill(); words(c, 'AFTER', w * 0.57, h * 0.32, w * 0.66, h * 0.42, '#2a2320', 800); words(c, 'DARK', w * 0.57, h * 0.72, w * 0.66, h * 0.42, '#2a2320', 800); });
  const m = decalMaterial(t, 0, false); m.userData.own = true; const g = new THREE.BufferGeometry(), w = 0.24, h = 0.15;
  // Front and back, each with its lettering the right way round.
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, w / 2, 0, 0, -w / 2, 0, h, -w / 2, 0, h, w / 2, -0.004, 0, -w / 2, -0.004, 0, w / 2, -0.004, h, w / 2, -0.004, h, -w / 2], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const q = new THREE.Mesh(g, m); q.position.set(-0.375, 0.60, 0.02); q.rotation.z = 0.1; return q;
}
