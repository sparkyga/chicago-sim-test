import { HOME } from '../wrigley/plan';

/** Where one can wait for home runs. World metres: x east, z south; yaw 0 looks north. Only numbers in here. */
type Box = readonly [x0: number, x1: number, z0: number, z1: number];
/** What the radio says about who comes up, and where such a ball tends to go: that is worth listening to. */
export type Tip = 'west' | 'east' | 'north' | 'south' | 'deep' | 'short';

export interface Place {
  id: string; name: string;
  /** What `g.claims` calls it, if somebody else plays there too. Left out, it is the id. */
  claim?: string;
  /** The folding chair with radio and glove, and the way it faces. */
  chair: readonly [x: number, z: number, yaw: number];
  /** Where a round begins, and the way one looks there: at the wall over which they come. */
  start: readonly [x: number, z: number, yaw: number];
  /** Balls come down in here. */
  zone: Box;
  /** One runs in any of these. Walls, trees and cars inside are those of the map. */
  field: readonly Box[];
  /** Sawhorses across the street: from, to. */
  bars: readonly (readonly [x0: number, z0: number, x1: number, z1: number])[];
  /** No car drives and nobody strolls in here while a round is on. */
  shut: Box;
  /** Where the bat meets the ball: x, height above the lake, z. */
  bat: readonly [number, number, number];
  /** Speed off the bat in mph, degrees up, and seconds in the air: least and most. */
  mph: readonly [number, number]; up: readonly [number, number]; air: readonly [number, number];
  /** People at the rail over the street who turn round and point. */
  rail: readonly (readonly [x: number, y: number, z: number])[];
  /** Two regulars and where they wait. */
  mates: readonly (readonly [x: number, z: number])[];
  /** Which part of the zone a point is in: the first of these it lies beyond. `x`, `z`, or metres `ahead` as one looks from the start, the line, and on which side of it: 1 is where the number is larger. */
  parts: readonly (readonly [tip: Tip, axis: 'x' | 'z' | 'ahead', line: number, side: 1 | -1])[];
  /** A field in a park instead of a ballpark with a street behind it: the big soft ball, bare hands, somebody at bat whom one can see, and a runner on third instead of the visitors.
   *  `turn` is the compass heading from home over second base, in degrees. */
  park?: { turn: number };
  /** Cars of the neighbours, at the curbs for as long as the street is closed: x, z, and the body (render/bodies.ts). With traffic there is no room for them. */
  parked?: readonly (readonly [x: number, z: number, body: number])[];
  /** Trees that would hide the whole sky from where one waits. */
  felled?: readonly (readonly [x: number, z: number])[];
  /** Stop signs that are taken down: they are drawn only, so no camera can know that it looks at the back of one. */
  signs?: readonly (readonly [x: number, z: number])[];
}

export const WAVELAND: Place = {
  id: 'waveland', name: 'Waveland and Kenmore',
  chair: [-456.3, -3231.2, 2.6], start: [-463, -3236, Math.PI],
  zone: [-505, -438, -3262, -3221],
  field: [[-511.5, -432.5, -3236.4, -3220.6], [-475.2, -450.9, -3274, -3230]],
  bars: [[-513, -3228.4, -513, -3221], [-431, -3228.6, -431, -3221.4], [-468.9, -3275.6, -459.6, -3275.6]],
  shut: [-545, -415, -3292, -3219.4],
  bat: [HOME.x + 0.5, 6.85, HOME.z - 0.6],
  signs: [[-469.1, -3238.1]],
  mph: [104, 118], up: [24, 36], air: [5.2, 6.7],
  rail: [[-497.4, 12.95, -3220.6], [-487.6, 12.95, -3220.7], [-478.2, 12.95, -3220.6], [-468.9, 12.95, -3220.7], [-459.8, 12.95, -3220.6], [-450.6, 12.95, -3220.7]],
  mates: [[-472.4, -3229.6], [-464.2, -3250.5]],
  parts: [['deep', 'z', -3243, -1], ['west', 'x', -476, -1], ['east', 'x', -458, 1], ['short', 'z', -3229, 1]],
};
/** A long street beside right field: lefties, trees, and less to see before it comes. */
export const SHEFFIELD: Place = {
  id: 'sheffield', name: 'Sheffield Avenue',
  chair: [-351.3, -3139.6, 1.9], start: [-352.4, -3143.5, Math.PI / 2],
  zone: [-367, -346, -3180, -3105],
  field: [[-366.2, -346.4, -3192, -3094]],
  bars: [[-366.2, -3196.5, -356.6, -3196.5], [-366, -3090.5, -355.4, -3090.5]],
  shut: [-370, -343, -3214, -3072],
  bat: [HOME.x + 0.5, 6.85, HOME.z - 0.6],
  mph: [104, 118], up: [24, 36], air: [5.2, 6.7],
  rail: [[-365.5, 12.95, -3169.5], [-365.45, 12.95, -3158.5], [-365.35, 12.95, -3147.5], [-364.9, 12.95, -3136.5], [-364.8, 12.95, -3126], [-364.7, 12.95, -3116]],
  mates: [[-350.8, -3158.5], [-358.2, -3129]],
  parts: [['deep', 'x', -352, 1], ['north', 'z', -3156, -1], ['south', 'z', -3128, 1], ['short', 'x', -361, -1]],
  felled: [[-353.5, -3149.5]],
  parked: [[-358.6, -3189.8, 0], [-357.7, -3150.5, 1], [-357.2, -3138.9, 0], [-356.2, -3107.4, 1], [-356.2, -3101.2, 0], [-364.3, -3191.2, 1], [-363.8, -3165.5, 0], [-363.1, -3147.2, 1], [-362.8, -3114, 2], [-362.4, -3094.7, 0]],
};
/** Center field of the first diamond in Lincoln Park, where nobody has ever worn a glove. The field itself is in ../fields/. */
export const LINCOLN: Place = {
  id: 'lincoln', name: 'Lincoln Park', claim: 'field:clock',
  chair: [601.6, -3464.2, 2.3], start: [586, -3465, 2.607],
  zone: [562, 610, -3489, -3441],
  field: [[548, 626, -3504, -3430]],
  bars: [], shut: [536, 640, -3516, -3404],
  bat: [560.85, 4.5, -3422.5],
  mph: [54, 88], up: [40, 54], air: [3, 4.1],
  rail: [],
  mates: [[572.5, -3476], [600.5, -3452]],
  parts: [['deep', 'ahead', -3292, -1], ['short', 'ahead', -3268, 1], ['west', 'x', 576, -1], ['east', 'x', 597, 1]],
  park: { turn: 31 },
};
export const PLACES: readonly Place[] = [WAVELAND, SHEFFIELD, LINCOLN];

/** The way one looks at the ballpark from there, ahead and to the right; how far ahead the zone ends, a few metres before the wall; and its middle, to the right. */
export interface Facing { fx: number; fz: number; rx: number; rz: number; end: number; mid: number }
export function facing(p: Pick<Place, 'start' | 'zone'>): Facing {
  const a = p.start[2], fx = -Math.sin(a), fz = -Math.cos(a), rx = Math.cos(a), rz = -Math.sin(a), [x0, x1, z0, z1] = p.zone;
  return { fx, fz, rx, rz, end: Math.max(x0 * fx, x1 * fx) + Math.max(z0 * fz, z1 * fz), mid: ((x0 + x1) * rx + (z0 + z1) * rz) / 2 };
}
/** So far ahead and so far to the right, in the world. */
export const spotAt = (f: Facing, ahead: number, right: number): [number, number] => [f.fx * ahead + f.rx * right, f.fz * ahead + f.rz * right];

export const within = (b: Box, x: number, z: number, more = 0) => x > b[0] - more && x < b[1] + more && z > b[2] - more && z < b[3] + more;
/** The nearest point where one may be. */
export function kept(p: Pick<Place, 'field'>, x: number, z: number): [number, number] {
  let best = 1e9, bx = x, bz = z;
  for (const b of p.field) {
    const u = Math.min(b[1], Math.max(b[0], x)), v = Math.min(b[3], Math.max(b[2], z)), d = Math.hypot(u - x, v - z);
    if (d < best) { best = d; bx = u; bz = v; }
  }
  return [bx, bz];
}
