/** The empty lot at Byron Street and Western Avenue, where one of the city's first film studios shot across the street from its own door.
 *
 *  The frame of the stage: +x away from the camera (east), +y up from the boards, +z to the right of the picture (south). The actor's mark is at 0, 0. The lot in the
 *  world and the little world in which the film is drawn use the same numbers. */
export const LOT = { x: -3156, y: 5.2, z: -3557 };
/** The camera on its tripod. */
export const TRIPOD = { x: -9.5, y: 1.5, z: 0 };
/** The three house fronts: how far behind the mark they stand, and the middle one, which falls. `attic` is its open window: middle, half its width, bottom and top. */
export const FRONTS = 4.6, MIDDLE = { w: 5.2, h: 6.9, attic: { z: 0.9, half: 0.6, lo: 3.9, hi: 5.3 } };
/** The two crosses on the boards. Only one of them is under the window. */
export const CROSSES = [-1.1, MIDDLE.attic.z] as const;
/** As far as one may be from the middle of the window. */
export const ROOM = 0.4;
/** Boards of the stage: from, to. */
export const BOARDS = { x0: -3.2, x1: 6.4, z0: -7.6, z1: 7.6 };

/** One step of everything that happens in front of the camera. A take is nothing but the keys that were down in each of them, so that it can be played again. */
export const STEP = 1 / 60;
/** Pictures a second. */
export const FPS = 16;
export interface Keys { left: boolean; right: boolean; duck: boolean; jump: boolean }
export const NONE: Keys = { left: false, right: false, duck: false, jump: false };
export const bits = (k: Keys) => (k.left ? 1 : 0) | (k.right ? 2 : 0) | (k.duck ? 4 : 0) | (k.jump ? 8 : 0);
export const keysOf = (b: number): Keys => ({ left: !!(b & 1), right: !!(b & 2), duck: !!(b & 4), jump: !!(b & 8) });
