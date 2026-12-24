import { Builder } from '../../game/builder';

/** The shop row on Broadway between Cornelia and Stratford, one storey, 61 by 15 m as mapped. Its north corner on the street is the origin: local +x runs into the building,
 *  +z south along the street, y is the floor of the laundry, a step above the sidewalk. */
export const ROW = { x: 332.52, y: 4.87, z: -2826.93, a: 0.42432, deep: 15.1, long: 60.75, top: 4.6 };
export const builder = () => new Builder(ROW.x, ROW.y, ROW.z, ROW.a);
/** Shop fronts from north to south: from and to along the street. The laundry is the fourth. */
export const SHOPS: readonly (readonly [number, number])[] = [[0.45, 11.2], [11.75, 21.6], [22.15, 31.45], [32.0, 41.0], [41.55, 50.6], [51.15, 60.3]];
export const [Z0, Z1] = SHOPS[3];
/** The room of the laundry: inside of the glass, face of the dryers, ceiling, and the door on the street. */
export const ROOM = { x0: 0.3, x1: 13.35, top: 3.0 }, DOOR = { z: 36.58, w: 1.1 }, MIDDLE = 36.5;
/** Dryers stand in five columns of two and are numbered down, then to the right: 7 is above 8. */
export const PITCH = 0.86, UP = 1.44, DOWN = 0.56, GLASS = 0.285;
export const column = (n: number) => Math.floor((n - 1) / 2);
export const dryerAt = (n: number) => ({ y: n % 2 ? UP : DOWN, z: MIDDLE + (column(n) - 2) * PITCH });
export const SEVEN = dryerAt(7);
/** Five chairs on one rail. The fourth stands in front of number 7. */
export const CHAIR = { x: 11.1, gap: 0.62 }, CHAIRS = [0, 1, 2, 3, 4].map((i) => SEVEN.z + (i - 3) * CHAIR.gap);
/** Washers along both side walls. */
export const WASH = { x: 5.0, gap: 0.72, n: 6 };
/** Notice board on the south wall, near the door: its middle, and how it is seen. */
export const BOARD = { x: 2.55, y: 1.52, w: 1.25, h: 0.92 };
/** Where the warm air of the dryers comes out on the street. */
export const VENT = { z: 40.2, y: 0.12 };
