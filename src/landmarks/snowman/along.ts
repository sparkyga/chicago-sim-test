import * as THREE from 'three';
import type { Vehicle } from '../../game/vehicles';
import { FLOOR, type Pose } from '../trains/line';
import { SEATS } from '../trains/car';
import { Fleet, matrix, sway } from '../trains/fleet';
import type { Trip } from '../trains/ride';

/** Where it sits on whatever the player drives: ahead, up and to the right in the frame of the vehicle, turned to the left, and how large it is. */
const SLOT: Record<string, [x: number, y: number, z: number, turn: number, k: number]> = {
  bike: [-0.56, 0.80, 0, 0, 0.62], scooter: [-0.30, 0.20, 0, 0.3, 0.62], moped: [-0.72, 0.86, 0, 0, 0.66], cab: [0.04, 0.40, 0.40, 0, 0.74], jetski: [-0.92, 0.72, 0, 0, 0.70], boat: [2.25, 0.86, 0, 0, 0.84], swan: [-0.36, 0.60, 0.30, 0, 0.72],
  hotdog: [-1.35, 1.98, 0, 0, 0.72], bus: [0.9, 0.95, 0.72, 0, 0.92], hover: [0.02, 0.74, 0.48, 0, 0.82], heli: [0.62, 0.80, 0.58, 0, 0.56], lcar: [2.0, 1.20, -1.04, -1.35, 0.86], goat: [-0.42, 0.98, 0, 0, 0.58], plane: [-0.42, 1.50, 0, 0, 0.62],
};
const M = new THREE.Matrix4(), L = new THREE.Matrix4(), E = new THREE.Euler(), Q: Pose = { x: 0, y: 0, z: 0, a: 0, p: 0 };
export const fits = (v: Vehicle) => !!SLOT[v.def.id];
const local = (s: readonly number[]) => L.makeRotationFromEuler(E.set(0, s[3], 0)).scale(new THREE.Vector3(s[4], s[4], s[4])).setPosition(s[0], s[1], s[2]);
/** Its frame on a vehicle, in the world. */
export function onto(v: Vehicle, o: THREE.Matrix4) { v.model.root.updateMatrixWorld(); return o.multiplyMatrices(v.model.root.matrixWorld, local(SLOT[v.def.id])); }

/** The seat across the aisle from one, or, for somebody who stands, one that is `free`. */
export const across = (seat: number) => (seat % 16 < 10 ? (seat % 16) | 1 : seat % 16) + (seat < 16 ? 16 : 0);
/** Its frame on a seat of the player's car. It looks at whoever sits across, a little. */
export function aboard(t: Trip, seat: number, clock: number, o: THREE.Matrix4) {
  const [x, z, f] = SEATS[seat], s = Math.sign(z); t.tr.line.car(Fleet.carAt(t.tr, t.car), Q); matrix(M.elements, 0, Q, sway(t.tr, t.car, clock));
  return o.multiplyMatrices(M, local([x + (f ? 0 : 0.02), FLOOR + 0.42, z, f ? f : 0.75 * s, 0.78]));
}
