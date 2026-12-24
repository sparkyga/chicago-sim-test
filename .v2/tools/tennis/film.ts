// Looks at the moves of strokes.ts: --with this file "body:X.play('forehand', b, t, F)"
import * as THREE from 'three';
import { Shape } from '../../../src/world/build/shape';
import { solid } from '../../../src/game/art';
import { racket as draw } from '../../../src/landmarks/courts/look';
import { bend, LONG, MOVES, racket, row, type Stroked } from '../../../src/landmarks/courts/strokes';
import { fingers } from '../../../src/anim/solve';
import type { Body } from '../../../src/anim/rig';
export { MOVES };
const S = new Shape(); draw(S, 0xc8432f);
const bat = solid(S), hold = racket(), R = row(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshLambertMaterial({ color: 0xc8dc3a }));
export let last = { hold, R, t: 0 };
export const put = (o: THREE.Object3D, h = hold) => { const y = new THREE.Vector3(...h.r).normalize(), x = new THREE.Vector3(...h.n); x.addScaledVector(y, -x.dot(y)).normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y))); o.position.set(...h.g).addScaledVector(y, -0.06); };
export function play(n: Stroked, b: Body, t: number, F?: any) { const M = MOVES[n]; last.t = M.from + t; M.at(last.t, R); bend(b, R, hold); if (F) { fingers(F.bend, 0, 0.92); fingers(F.bend, 1, R[39] > 0.5 ? 0.8 : R[41] > 0.5 ? 0.45 : 0.3); } }
export function things() { put(bat); const o: THREE.Object3D[] = [bat]; if (Math.abs(last.t) < 0.02) { ball.position.set(...hold.g).addScaledVector(new THREE.Vector3(...hold.r), LONG); o.push(ball); } return o; }
