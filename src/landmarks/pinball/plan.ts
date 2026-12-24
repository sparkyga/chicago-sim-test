import { Builder } from '../../game/builder';

/** The empty shop on Division Street across from the Polish Triangle, two storeys, 7.3 by 37.6 m as mapped (w209847837). Its corner on the left, seen from the street, is the origin:
 *  local +x runs into the building (south), +z along the street to the right (west), y is the floor inside. */
export const SHOP = { x: -1418.94, y: 5.33, z: 1864.4, a: -1.5483, deep: 37.55, wide: 7.32, top: 7.35 };
export const builder = () => new Builder(SHOP.x, SHOP.y, SHOP.z, SHOP.a);
/** Outline of what is mapped, a little larger. */
export const OUTLINE: [number, number][] = [[-1426.6, 1864.1], [-1418.6, 1864.1], [-1417.9, 1902.2], [-1425.6, 1902.5]];
/** The door on the street, the window beside it, and the pole between them. */
export const DOOR = { z: 1.32, w: 0.98, h: 2.12 }, WINDOW = { z0: 2.55, z1: 6.85, v0: 0.62, v1: 2.5 }, POLE = { z: 2.17, y: 1.62 };
/** Inner faces of the walls: the front, both sides, the partition with the curtain, the end of the back room; and both ceilings. */
export const IN = { x0: 0.36, z0: 0.24, z1: 7.08, part: 8.2, back: 8.34, x1: 16.7, top: 3.15 };
export const CURTAIN = { z: 1.75, w: 1.5, h: 2.2 };
/** Three chairs along the mirror. */
export const CHAIRS = [2.2, 4.25, 6.3].map((x) => ({ x, z: 5.35 }));
/** The machine: the floor below the middle of its front edge. One plays from in front of it. */
export const RIG = { x: 14.75, z: 3.66 }, STAND = { x: 14.3, z: 3.66 };
/** Four milk crates and who sits on them: place, and what they look at is the table. */
export const CRATES: { x: number; z: number }[] = [{ x: 15.32, z: 2.62 }, { x: 14.42, z: 2.32 }, { x: 15.32, z: 4.7 }, { x: 14.42, z: 5.0 }];
export const CRATE = 0.34;
/** Where Sal stands: behind the door, beside the curtain, on his post in the back room, and by day behind the second chair. */
export const SAL = { door: [1.15, 2.7], shop: [6.6, 2.1], through: [9.0, 1.75], post: [12.2, 1.05], day: [4.2, 4.3] } as const;
/** Hubert, outside, under the street lamp next door. */
export const HUBERT = { x: -1.35, z: -2.6 };
