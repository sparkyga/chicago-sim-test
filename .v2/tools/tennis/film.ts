// Looks at the moves of strokes.ts: --with this file "body:X.play('forehand', b, t, F)"
import * as THREE from 'three';
import { Shape } from '../../../src/world/build/shape';
import { solid } from '../../../src/game/art';
import { paddle, racket as draw } from '../../../src/landmarks/courts/look';
import { bend, LONG, MOVES, PADDLE, racket, row, type Stroked } from '../../../src/landmarks/courts/strokes';
import { fingers } from '../../../src/anim/solve';
import type { Body } from '../../../src/anim/rig';
export { MOVES };
const S = new Shape(), S2 = new Shape(); draw(S, 0xc8432f); paddle(S2, 0x2f6f9c);
const SHORT = ['chop', 'backchop', 'under'], strung = solid(S), wood = solid(S2), hold = racket(), R = row(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshLambertMaterial({ color: 0xc8dc3a }));
export let last = { hold, R, t: 0, short: false };
export const put = (o: THREE.Object3D, h = hold) => { const y = new THREE.Vector3(...h.r).normalize(), x = new THREE.Vector3(...h.n); x.addScaledVector(y, -x.dot(y)).normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y))); o.position.set(...h.g).addScaledVector(y, -0.06); };
export function play(n: Stroked, b: Body, t: number, F?: any) { const M = MOVES[n]; last.short = SHORT.includes(n); last.t = M.from + t; M.at(last.t, R); bend(b, R, hold); if (F) { fingers(F.bend, 0, 0.92); fingers(F.bend, 1, R[39] > 0.5 ? 0.8 : R[41] > 0.5 ? 0.45 : 0.3); } }
export function things() { const bat = last.short ? wood : strung; put(bat); const o: THREE.Object3D[] = [bat]; if (Math.abs(last.t) < 0.02) { ball.position.set(...hold.g).addScaledVector(new THREE.Vector3(...hold.r), last.short ? PADDLE : LONG); o.push(ball); } return o; }
