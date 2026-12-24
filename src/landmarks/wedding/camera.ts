import * as THREE from 'three';
import { COIN, GIFT, HARP, SHOE, T } from './plot';
import { at, ease, lerp } from './walk';

/** Where the lens is and what it looks at, in metres up the aisle, to the side and above the ground, and how much has to fit into the picture there, across. `cut` jumps, otherwise it glides on from the last one. */
interface Shot { t: number; from: [number, number, number]; to: [number, number, number]; w: number; cut?: boolean }
const shot = (t: number, from: Shot['from'], to: Shot['to'], w: number, cut = false): Shot => ({ t, from, to, w, cut });
export const SHOTS: Shot[] = [
  shot(2.6, [-0.42, 0.40, 0.15], [1.25, 0.02, 0.09], 0.75), shot(8.6, [-0.30, 0.36, 0.14], [0.85, 0, 0.075], 0.62),
  shot(11, [-0.22, 0.32, 0.13], [0.75, 0, 0.06], 0.6), shot(15.8, [-0.20, 0.36, 0.13], [0.42, 0, 0.05], 0.5),
  shot(16.2, [0.40, 1.16, 0.115], [HARP.s + 0.13, HARP.q, 0.085], 0.46, true), shot(29.6, [0.62, 1.10, 0.105], [HARP.s + 0.14, HARP.q - 0.04, 0.085], 0.42),
  shot(30.2, [-0.50, 0.34, 0.26], [0.10, 0, 0.055], 0.42, true), shot(33.6, [-0.42, 0.40, 0.34], [0.02, 0.0, 0.03], 0.36), shot(36.8, [-0.40, 0.40, 0.33], [0.01, 0.0, 0.03], 0.34), shot(38.0, [-0.42, 0.42, 0.18], [0.06, 0, 0.08], 0.36), shot(39.5, [-0.44, 0.40, 0.17], [0.14, 0, 0.08], 0.4), shot(41.2, [-0.50, 0.40, 0.21], [0.30, 0, 0.07], 0.55),
  shot(41.7, [-0.12, 0.30, 0.10], [1.5, 0.02, 0.09], 0.5, true), shot(49.2, [-0.16, 0.36, 0.115], [0.7, 0.03, 0.085], 0.46),
  shot(49.5, [0.34, 0.62, 0.115], [0.94, 0.02, 0.045], 0.42, true), shot(52.0, [0.18, 0.66, 0.12], [0.62, 0.05, 0.045], 0.42), shot(55.4, [0.10, 0.62, 0.12], [0.42, 0.08, 0.055], 0.42),
  shot(55.6, [0.34, 0.34, 0.125], [-0.17, -0.03, 0.095], 0.30, true), shot(60.2, [0.26, 0.31, 0.12], [-0.17, -0.03, 0.10], 0.26),
  shot(60.5, [0.22, 0.60, 0.115], [0.62, -0.10, 0.08], 0.44, true), shot(63.4, [0.42, 0.60, 0.115], [0.80, -0.10, 0.08], 0.44),
  shot(63.7, [-0.44, 0.46, 0.15], [0.05, -0.02, 0.09], 0.5, true), shot(67.6, [-0.40, 0.50, 0.15], [0.14, 0.0, 0.085], 0.5),
  shot(68.0, [-0.06, 0.34, 0.085], [0.95, 0.0, 0.06], 0.42, true), shot(72.4, [-0.12, 0.44, 0.10], [0.32, 0.0, 0.07], 0.36), shot(76.8, [-0.02, 0.52, 0.11], [0.30, 0.0, 0.075], 0.34),
  shot(78.5, [-0.06, 0.52, 0.10], [COIN.s, 0, 0.095], 0.30), shot(85, [0.24, 0.62, 0.105], [COIN.s, 0, 0.095], 0.28), shot(91.5, [0.46, 0.56, 0.11], [COIN.s, 0, 0.09], 0.28), shot(T.eyes - 0.4, [0.44, 0.55, 0.11], [COIN.s, 0, 0.09], 0.28),
  shot(T.eyes + 0.25, [-0.02, 0.17, 0.12], [2.0, -0.03, 0.14], 0.5, true), shot(T.cat + 1, [-0.06, 0.18, 0.12], [1.8, -0.03, 0.14], 0.5), shot(T.gift - 1.2, [-0.12, 0.24, 0.085], [0.80, -0.01, 0.17], 0.42), shot(T.gift + 1.6, [-0.10, 0.30, 0.10], [GIFT.s + 0.05, 0.0, 0.13], 0.42), shot(T.nod + 1.2, [-0.13, 0.27, 0.10], [0.62, 0.02, 0.16], 0.45), shot(T.gone - 0.4, [-0.14, 0.28, 0.11], [0.46, 0.0, 0.075], 0.42),
  shot(T.open + 0.6, [0.06, 0.36, 0.13], [0.46, 0.0, 0.065], 0.32), shot(T.open + 3, [0.04, 0.38, 0.13], [0.44, 0.0, 0.08], 0.34),
  shot(T.rice, [-0.26, 0.42, 0.16], [0.42, 0.0, 0.11], 0.55), shot(T.leave + 0.6, [-0.30, 0.42, 0.17], [0.6, 0.0, 0.10], 0.55), shot(T.shoe - 0.6, [-0.24, 0.40, 0.17], [1.6, 0.0, 0.10], 0.6),
  shot(T.shoe - 0.4, [SHOE.s - 0.42, SHOE.q - 0.56, 0.10], [SHOE.s + 0.16, SHOE.q - 0.12, 0.055], 0.40, true), shot(T.end, [SHOE.s - 0.36, SHOE.q - 0.52, 0.085], [SHOE.s + 0.08, SHOE.q - 0.06, 0.05], 0.32),
];
const A = new THREE.Vector3(), B = new THREE.Vector3(), Q = [0, 0, 0, 0, 0, 0, 0];
/** The angle of the lens: upright phones take a wider one, or they would have to stand on the other side of the street. */
export const lens = (aspect: number) => (aspect >= 1.3 ? 34 : aspect >= 1 ? 40 : 52);
/** Puts the camera in its place for a second of the show. `g0` is the place of the print in the world, `level` the ground on the plan. `k` 0 is still the view of whoever sits. */
export function film(cam: THREE.PerspectiveCamera, t: number, o: readonly number[], level: (x: number, z: number) => number, k: number, sway: number) {
  let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].t <= t) i++;
  const a = SHOTS[i], b = SHOTS[Math.min(SHOTS.length - 1, i + 1)], e = b.cut || b === a ? 0 : ease(t, a.t, b.t); for (let n = 0; n < 3; n++) { Q[n] = lerp(a.from[n], b.from[n], e); Q[n + 3] = lerp(a.to[n], b.to[n], e); } Q[6] = lerp(a.w, b.w, e);
  const [x, z] = at(Q[0], Q[1]), [u, v] = at(Q[3], Q[4]); A.set(x, Q[2], z); B.set(u, Q[5], v);
  // What must fit in decides how far back it goes.
  const f = (lens(cam.aspect) * Math.PI) / 360, d = A.distanceTo(B), wide = 2 * d * Math.tan(f) * cam.aspect, far = Math.min(1.9, Math.max(1, Q[6] / wide)); A.sub(B).multiplyScalar(far).add(B);
  A.x += 0.0025 * Math.sin(sway * 0.7); A.y += 0.0018 * Math.sin(sway * 0.9 + 1); A.y += (far - 1) * 0.05; // held by somebody who breathes
  const y = Math.max(A.y, 0.03) + level(A.x, A.z); A.set(o[0] + A.x, o[1] + y, o[2] + A.z); B.set(o[0] + B.x, o[1] + B.y + level(B.x, B.z), o[2] + B.z);
  if (k >= 1) { cam.position.copy(A); cam.lookAt(B); } else { const q = cam.quaternion.clone(), p = cam.position.clone(); cam.position.copy(A); cam.lookAt(B); cam.quaternion.slerpQuaternions(q, cam.quaternion, k); cam.position.lerpVectors(p, A, k); }
}
