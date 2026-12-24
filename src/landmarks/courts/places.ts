import type { Group } from './data';
import type { Place } from './tennis';

/** Places with something of their own, by a point inside them. */
const PLACES: [x: number, z: number, place: Place][] = [
  [1410.7, -1563.1, { floor: 'clay' }],
  [1558.2, 1092.5, { windy: true, edge: [12.2, 10.9, 49.8, 6.1] }],
];
export const placeOf = (g: Group): Place => PLACES.find(([x, z]) => Math.hypot(g.x - x, g.z - z) < 20)?.[2] ?? {};
