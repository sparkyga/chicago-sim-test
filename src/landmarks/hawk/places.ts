import { HOME } from '../wrigley/plan';

/** Where one can wait for home runs. World metres: x east, z south; yaw 0 looks north. Only numbers in here. */
type Box = readonly [x0: number, x1: number, z0: number, z1: number];
/** What the radio says about who comes up, and where such a ball tends to go: that is worth listening to. */
export type Tip = 'west' | 'east' | 'deep' | 'short';

export interface Place {
  id: string; name: string;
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
  /** Names the four corners of the zone go by, and where they begin. */
  parts: { west: number; east: number; deep: number; short: number };
}

export const WAVELAND: Place = {
  id: 'waveland', name: 'Waveland and Kenmore',
  chair: [-456.3, -3231.2, 2.6], start: [-463, -3236, Math.PI],
  zone: [-505, -438, -3262, -3221],
  field: [[-511.5, -432.5, -3236.4, -3220.6], [-475.2, -450.9, -3274, -3230]],
  bars: [[-513, -3228.4, -513, -3221], [-431, -3228.6, -431, -3221.4], [-468.9, -3275.6, -459.6, -3275.6]],
  shut: [-545, -415, -3292, -3219.4],
  bat: [HOME.x + 0.5, 6.85, HOME.z - 0.6],
  mph: [104, 118], up: [24, 36], air: [5.2, 6.7],
  rail: [[-497.4, 12.95, -3220.6], [-487.6, 12.95, -3220.7], [-478.2, 12.95, -3220.6], [-468.9, 12.95, -3220.7], [-459.8, 12.95, -3220.6], [-450.6, 12.95, -3220.7]],
  mates: [[-472.4, -3229.6], [-464.2, -3250.5]],
  parts: { west: -476, east: -458, deep: -3243, short: -3229 },
};
export const PLACES: readonly Place[] = [WAVELAND];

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
