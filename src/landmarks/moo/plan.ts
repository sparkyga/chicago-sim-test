import { DAIRY, MILKING } from '../zoo/barns';

/** Places in the nave of the dairy barn, in its own frame: x to the east, z to the south, where the door is. */
export { DAIRY };
export const FLOOR = MILKING.floor;
export const DOOR = { z: 7.84, w: 3.2, h: 3.1, leaf: 1.75, open: 2.62 };
/** The bale one sits on at night, how high it is, and the one with Ruth on it. */
export const SEAT = { x: -1.45, z: 2.3, h: 0.44 }, PERCH = { x: -2.55, z: -1.15, h: 0.44 };
/** A crate for a table. */
export const CRATE = { x: -1.42, z: -1.25, w: 0.82, d: 0.56, h: 0.40 };
/** Turns in that frame: toward the visitor, and away. */
export const SOUTH = -Math.PI / 2, NORTH = Math.PI / 2;
export const at = (x: number, y: number, z: number) => { const p = DAIRY.world(x, 0, z); return [p[0], FLOOR + y, p[2]] as [number, number, number]; };
export const local = (x: number, z: number) => { const p = DAIRY.local(x, 0, z); return [p[0], p[2]] as [number, number]; };
