import { Builder } from '../../game/builder';

/** Where the photo booth stands: on the sidewalk of Damen Avenue, its back to the pier between the boards of the club and the shop next door.
 *  +x out to the street, +z along the wall to the south. The middle of its back wall is the origin. */
export const SPOT = { x: -2270.42, z: 1912.95, a: 0 };
export const BOX = { deep: 0.86, half: 0.95, high: 2.02, foot: 0.09, /** The wall between the stool and the machine. */ wall: -0.22 };
/** The stool, and the middle of whoever sits on it. */
export const STOOL = { x: 0.42, z: 0.46 };
/** Seen from the street: the frame with old pictures, and the slot below it. */
export const FRAME = { y: 1.42, z: -0.585, w: 0.62, h: 0.78 }, SLOT = { y: 0.8, z: -0.76 };
export const builder = (y = 0) => new Builder(SPOT.x, y, SPOT.z, SPOT.a);
