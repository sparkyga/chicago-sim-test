import * as THREE from 'three';
import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { SWEPT } from '../lawn/kit';
import { body } from '../fishing/body';

/** The right one of a pair of brown work boots, size 11, never been in a lake: toe at +x, top of the shaft at 0.25. The left one is in fishing/body.ts. */
export function right(): THREE.Object3D {
  const S = new Shape();
  S.tube([[-0.05, 0.05, 0], [-0.055, 0.14, 0], [-0.06, 0.25, 0]], [[0.045, 0.062], [0.046, 0.058], [0.052, 0.066]], 12, 0xa87848, M.FABRIC, false); S.tube([[-0.06, 0.247, 0], [-0.058, 0.2, 0]], [[0.045, 0.058], [0.04, 0.05]], 12, 0x3d2a1c);
  S.ball(0.03, 0.035, -0.004, 0.135, 0.062, 0.052, 12, 0xa87848, M.FABRIC, -0.6, 1); S.ball(0.115, 0.03, -0.01, 0.055, 0.045, 0.05, 10, 0x8a5c32, 0, -0.6, 1); S.box(0.02, -0.012, 0, 0.29, 0.03, 0.1, 0x43372b); S.box(-0.085, -0.035, 0, 0.08, 0.03, 0.095, 0x43372b);
  for (let i = 0; i < 5; i++) S.beam([-0.005 - i * 0.004, 0.1 + i * 0.03, -0.028], [-0.005 - i * 0.004, 0.105 + i * 0.03, 0.028], 0.008, 0xe6d3a8);
  return rim(solid(S));
}
/** The left one, with some of the lake still on it. */
export const left = () => rim(body(null, { id: 'boot' } as never), 1.45);
/** Held by the back of its rim: that is the origin then. */
function rim(m: THREE.Mesh, lighter = 0) { m.material = SWEPT; { const c = m.geometry.getAttribute('pcol'); if (c && lighter) for (let i = 0; i < c.count; i++) c.setXYZ(i, Math.min(1, c.getX(i) * lighter), Math.min(1, c.getY(i) * lighter), Math.min(1, c.getZ(i) * lighter)); } m.geometry.translate(0.075, -0.235, 0); return m; }
