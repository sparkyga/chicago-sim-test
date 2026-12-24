import { Builder } from '../../game/builder';

/** Where Ruth's booth stands: beside the gate of the hen yard, its front to the path from the entrance. +x of its frame looks at the visitor, whose right hand is -z. */
export const BOOTH = { x: 1339, z: 308.6, a: Math.atan2(0.835, 0.55) };
/** Half the width, front and back of the case; floor and ceiling of Ruth's room above the ground. */
export const CASE = { w: 0.93, front: 0.4, back: -0.42, floor: 1.04, top: 1.76 };
/** The nine lamps in the glass: middle of the last column, which is beside the window, the way from one to the next, height of the lowest, and how large they are. `u` counts to the visitor's right. */
export const LAMPS = { u: -0.27, step: 0.185, low: CASE.floor + 0.165, size: 0.155 };
/** Middle and half size of the opening at the back of her window, with wire in it. */
export const HATCH = { u: 0.33, w: 0.37, y0: CASE.floor + 0.2, y1: CASE.top - 0.06 };
/** Where whoever plays stands, and the pin. */
export const STAND = 1.45;

export const frame = (y = 0) => new Builder(BOOTH.x, y, BOOTH.z, BOOTH.a);
/** Middle of a lamp, 0 to 8 from the top left: how far to the right, and height above the ground. */
export const lampAt = (i: number): [u: number, y: number] => [LAMPS.u - (2 - (i % 3)) * LAMPS.step, LAMPS.low + (2 - Math.floor(i / 3)) * LAMPS.step];

/** The cow behind the booth. Seen from in front her head is in the hatch: `d` metres behind the glass, `u` to the right. */
export const COW = { d: 5.4, u: 0.80, turn: BOOTH.a - 2.05 };
export function cowAt(): [number, number] { const p = frame().world(-COW.d, 0, -COW.u); return [p[0] - Math.cos(COW.turn) * 1.2, p[2] + Math.sin(COW.turn) * 1.2]; }
