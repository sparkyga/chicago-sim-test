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
/** Where a jump from the map should end, x and z, and what one looks at from there: beside the net, face to face with the regular. A jump ends on the ground, so for the two roofs it is
 *  the foot of the stair, and for the hall its door on Damen Avenue. In Hamlin Park it keeps away from the basket, which belongs to the treasure hunt. For the pins of quests and games. */
export const ARRIVE = {
  irene: [602.2, -3380.6, [599.7, -3382.5]], dana: [-2509.2, -1809, [-2506.8, -1807.9]], oskar: [1410.2, -1571.7, [1408.3, -1569.2]],
  dev: [-2332.9, -724.1, [-2334.9, -723.9]], etta: [1550.6, 1127, [1557.2, 1126.4]], ballpark: [-669, -3128.2, [-677, -3129]],
} satisfies Record<string, [number, number, [number, number]]>;
