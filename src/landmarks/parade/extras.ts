import * as THREE from 'three';
import { DISPLAY, M, paint, solid } from '../../game/art';
import type { World } from '../../world/world';
import { decalMaterial } from '../../render/materials';
import { Shape } from '../../world/build/shape';

/** The hat of the drum major: tall, white, with a gold shield and a plume. In the frame of the head. */
export function majorHat(S: Shape) {
  const W = 0xf7f4ea, G = 0xe2ab3c;
  S.tube([[0.006, 0.115, 0], [0.004, 0.14, 0], [-0.004, 0.24, 0], [-0.012, 0.37, 0], [-0.016, 0.42, 0], [-0.018, 0.44, 0]], [[0.112, 0.122], [0.118, 0.127], [0.124, 0.124], [0.122, 0.118], [0.1, 0.096], [0.04, 0.04]], 16, W, M.FABRIC);
  S.tube([[0.006, 0.113, 0], [0.005, 0.142, 0]], [[0.12, 0.13], [0.1205, 0.1295]], 16, G, M.METAL, false);
  S.quad([0.106, 0.125, -0.09], [0.182, 0.095, -0.05], [0.182, 0.095, 0.05], [0.106, 0.125, 0.09], 0x1d1c1f, M.GLOSS, true);
  for (const k of [1, -1]) S.quad([0.106, 0.125, 0.09 * k], [0.182, 0.095, 0.05 * k], [0.132, 0.113, 0.085 * k], [0.106, 0.125, 0.09 * k], 0x1d1c1f, M.GLOSS, true);
  S.quad([0.128, 0.2, -0.042], [0.128, 0.2, 0.042], [0.126, 0.285, 0.05], [0.126, 0.285, -0.05], G, M.METAL, true); S.tri([0.128, 0.2, 0.042], [0.128, 0.2, -0.042], [0.128, 0.165, 0], G, M.METAL); S.ball(0.13, 0.24, 0, 0.012, 0.022, 0.022, 7, 0xb3202c, M.GLOSS);
  // A plume that falls over a little in front: it nods with every step because the head does.
  S.tube([[0.09, 0.33, 0], [0.092, 0.42, 0], [0.09, 0.52, 0], [0.098, 0.61, 0], [0.122, 0.665, 0], [0.155, 0.672, 0], [0.178, 0.65, 0]], [0.012, 0.026, 0.036, 0.04, 0.036, 0.028, 0.008], 8, 0xc4262f, M.FABRIC); S.tube([[0.09, 0.32, 0], [0.09, 0.36, 0]], [0.02, 0.016], 7, G, M.METAL);
  for (const k of [1, -1]) S.beam([0.066, 0.12, 0.112 * k], [0.1, -0.012, 0.045 * k], 0.01, G, M.METAL);
}

/** What is left at the corner: a short post by the curb with a brass plate. */
export function plate(W: World, x: number, z: number): THREE.Group {
  const y = W.surface(x, z).y, S = new Shape(), G = new THREE.Group(); S.cyl(0, 0, -0.1, 0.92, 0.05, 0.05, 10, 0x3a4046, M.GLOSS); S.ball(0, 0.92, 0, 0.056, 0.03, 0.056, 10, 0x3a4046, M.GLOSS); S.box(-0.058, 0.76, 0, 0.012, 0.13, 0.27, 0xd9a640, M.METAL); G.add(solid(S));
  const t = paint(256, 118, (c, w, h) => { c.fillStyle = '#d6a23c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a4a12'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#4a3208'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 40px ${DISPLAY}`; c.fillText('WAITED HERE', w / 2, h / 2 + 2); });
  const m = decalMaterial(t, 0); m.userData.own = true; const q = new THREE.Mesh(new THREE.PlaneGeometry(0.255, 0.117), m); q.rotation.y = -Math.PI / 2; q.position.set(-0.0655, 0.76, 0); G.add(q); G.position.set(x, y, z); return G;
}
