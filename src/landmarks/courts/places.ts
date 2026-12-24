import type { Group } from './data';
import { reach } from './grounds/plan';
import { HOSTS } from './hosts';
import type { Place } from './tennis';

/** Places with something of their own, by a point inside them. */
const PLACES: [x: number, z: number, place: Place][] = [
  [1410.7, -1563.1, { floor: 'clay' }],
  [1558.2, 1092.5, { windy: true }],
];
/** What is special about a group of courts. Fences and edges are those of the court where the regular waits; `at` has them for every other one. */
export const placeOf = (g: Group): Place => {
  const own = PLACES.find(([x, z]) => Math.hypot(g.x - x, g.z - z) < 20)?.[2] ?? {}, main = g.courts.find((c) => HOSTS.some((h) => Math.hypot(c.x - h.x, c.z - h.z) < 12)) ?? g.courts[0], r = main ? reach(main) : {};
  return r.fence ? { ...own, ...r, at: reach } : own;
};
