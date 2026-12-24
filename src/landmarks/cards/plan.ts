import { Builder } from '../../game/builder';

/** The corner house at Halsted and Willow (`w210315814`), 28 by 9.2 m and 14 m high as mapped. Its north-west corner is the origin: local +x runs along Willow Street
 *  to Halsted, +z to the sidewalk of Willow, y is the floor of the room, a step above the sidewalk. */
export const HOUSE = { x: 97.44, y: 5.36, z: 666.75, a: 0.0096, long: 28.01, deep: 9.18, top: 13.86 };
export const builder = () => new Builder(HOUSE.x, HOUSE.y, HOUSE.z, HOUSE.a);
/** The room, inside of its walls. `x0` is the wall that cards are thrown at. */
export const ROOM = { x0: 15.4, x1: 27.66, z0: 0.36, z1: 8.84, top: 3.12 };
/** The corner on the street is cut off for a door that nobody uses any more: so many metres along each street. */
export const CUT = 1.5;
/** The side door on Willow Street: its middle and width. */
export const DOOR = { x: 21.5, w: 1.05, h: 2.15 };
/** Tables: middle, half width. The first one is Leopold's. All are 74 cm high. */
export const TOP = 0.74;
export const TABLES: readonly { x: number; z: number; r: number }[] = [
  { x: 18.35, z: 3.9, r: 0.5 }, { x: 19.0, z: 1.25, r: 0.4 }, { x: 21.7, z: 3.75, r: 0.4 }, { x: 24.0, z: 4.0, r: 0.4 }, { x: 26.4, z: 3.5, r: 0.4 },
  { x: 23.0, z: 6.15, r: 0.4 }, { x: 25.4, z: 6.0, r: 0.4 }, { x: 24.2, z: 8.05, r: 0.4 }, { x: 18.2, z: 8.05, r: 0.4 },
];
/** Tables where somebody eats. */
export const TAKEN = [3, 6, 7];
/** Where Leopold stands when he deals, and where he waits. He looks along +x. */
export const POST = { x: TABLES[0].x - 0.74, z: TABLES[0].z };
/** Whoever throws stands here and looks at the wall. */
export const MARK = { x: ROOM.x0 + 3.0, z: 6.15 };
/** The old card on the brick: along Willow Street, above the floor. The second one hangs beside it. */
export const OLD = { x: DOOR.x + 0.32, y: 3.92 }, YOURS = { x: DOOR.x - 0.16, y: 3.98 };
/** A card of a poker deck. */
export const W = 0.0635, H = 0.0889;
/** Distance of the cards on the table from middle to middle. */
export const PITCH = { col: 0.0735, row: 0.1005 };
/** The middle of the four rows, from that of the table: nearer to him, who has to reach them. */
export const ROWS = -0.05;
/** Where the card with this number lies, 0 to 27, in rows of seven as in a book, seen from the chair. */
export const slot = (i: number): [number, number] => [TABLES[0].x + ROWS + (Math.floor(i / 7) - 1.5) * PITCH.row, TABLES[0].z - ((i % 7) - 3) * PITCH.col];
/** Where the card stays on the wall. */
export const SPOT_ = { x: ROOM.x0 + 0.004, y: 1.74, z: TABLES[0].z + 0.98 };
