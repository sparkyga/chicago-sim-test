/** A place to sit: its middle, the ground below it, and which way one looks who sits there. `half` its length, and `places` in metres to the right of
 *  its middle, the best first, if they are not those of a bench of the map. */
export interface Bench { x: number; z: number; y: number; yaw: number; half?: number; places?: readonly number[] }

/** The seat over the ground of a bench. */
export const SEAT = 0.48;

/** The benches that modules have standing right now. */
export const brought: Bench[] = [];

/** People can sit on this from now on. Returns what takes it away again. Modules with a `Place` say `p.seat(…)`. */
export function seat(b: Bench) { brought.push(b); return () => { const i = brought.indexOf(b); if (i >= 0) brought.splice(i, 1); }; }
