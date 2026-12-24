/** A piece of street that is closed for a while, for a game or a party: x0, x1, z0, z1 in world metres, or null. Whoever drives or strolls in it is gone the moment it closes, so close it
 *  behind a cut of the camera; nobody turns into it until it is opened again. Set it and forget it: traffic looks at it in every frame. */
export type Shut = readonly [x0: number, x1: number, z0: number, z1: number];
export const CLOSED: { box: Shut | null } = { box: null };
export const shutIn = (b: Shut | null, x: number, z: number) => !!b && x > b[0] && x < b[1] && z > b[2] && z < b[3];
/** Spots cars have to stop at for now, such as a gate that is down: x, y, z and how wide. Whoever puts them there fills the list anew in every frame. */
export const BARS: [x: number, y: number, z: number, r: number][] = [];
/** The same for longer: whoever puts one there takes it out again. */
export const HALTS: [x: number, y: number, z: number, r: number][] = [];
/** Benches that passers-by leave free, because somebody is expected there: x and z. */
export const KEPT: [x: number, z: number][] = [];
