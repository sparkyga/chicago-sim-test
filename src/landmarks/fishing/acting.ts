import * as THREE from 'three';
import type { Body } from '../../anim/rig';
import { reach, type Reach } from '../../anim/solve';
import { AT, type Row } from './keys';
import { inHand } from './moves';
import type { RodModel } from './tackle';

const P = new THREE.Vector3(), Q = new THREE.Quaternion(), K = new THREE.Vector3(), Z = new THREE.Vector3(), E = new Float64Array(3), LEFT: Reach = { at: [0, 0, 0] };
/** The left hand takes the handle of the reel (`a` of the row) or the butt (`b`). The right one has to be solved before. `crank` is the angle of the handle. */
export function arms(b: Body, r: Row, rod: RodModel, crank: number) {
  const a = r[AT.a], u = r[AT.b];
  if (a < 0.01 && u < 0.01) return;
  inHand(b, r, P, Q, AT.tool);
  E[0] = r[AT.eL]; E[1] = r[AT.eL + 1]; E[2] = r[AT.eL + 2];
  const take = (x: number, y: number, z: number, along: 'x' | 'z', k: number, grip: number) => {
    K.set(x, y, z).applyQuaternion(Q).add(P); Z.set(along === 'x' ? 1 : 0, 0, along === 'z' ? 1 : 0).applyQuaternion(Q);
    LEFT.at = [K.x, K.y, K.z]; LEFT.bar = [Z.x, Z.y, Z.z]; LEFT.bend = E; LEFT.grip = grip; LEFT.k = Math.min(1, k);
    reach(b, 1, LEFT);
  };
  if (u > 0.01) take(-Math.min(0.19, rod.butt - 0.05), 0, 0, 'x', u, 0.9);
  if (a > 0.01) take(rod.axle[0] + Math.cos(crank) * rod.crank, rod.axle[1] + Math.sin(crank) * rod.crank, -0.05, 'z', a, 0.8);
  b.solve();
}
