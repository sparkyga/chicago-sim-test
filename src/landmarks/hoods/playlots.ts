import type { Game } from '../../game/game';
import { group } from '../exteriors/kit';
import * as P from './parts';

/** Playgrounds the map only knows as a patch of rubber: schools, courtyards and small lots nobody has built by hand. What stands in them is not known, so each gets a
 *  tower with a slide, swings and spring animals of the size that fits, in colours of its own. Middle, turn, size as in `playground`, and width and depth if smaller. The
 *  spots were looked for inside the mapped outlines, where neither a trunk nor a wall is in the way. */
export const LOTS: [x: number, z: number, turn: number, size: 1 | 2 | 3, w?: number, d?: number][] = [
  [-2915.6, 1701.2, 0.28, 3], [-2908.8, -267.1, 0.13, 3], [-2756.9, 1450.4, 1.59, 2], [-2750.5, 127.5, -1.55, 2], [-2715, 136.5, -1.54, 1],
  [-2702.2, -1581.5, 1.63, 1], [-2384.8, 1488.1, -1.55, 2], [-2230.3, 1295.1, 2.23, 3], [-2067, 479.4, 1.6, 2], [-2020.4, 1949.7, 0.02, 3], [-2017.3, -2656.5, 1.6, 1],
  [-1971.4, 1989.2, 1.6, 1], [-1852, -79.3, -0.77, 1], [-1783.5, -3037.9, 1.59, 1], [-1668.1, -2078.4, 0.01, 2, 16.5, 11], [-1617.3, -2075.3, -1.55, 2],
  [-1496.9, 869, 1.58, 2], [-1462.4, -229.5, -0.79, 1], [-1453.3, -218.5, 0.78, 2, 16.5, 11], [-1180.6, 1320.9, 0.02, 1], [-745.4, -902, 2.33, 1, 9, 6.5],
  [-732.7, -881.1, 0.71, 1], [-94.1, -3120.3, 0.01, 3], [95.5, 439.8, 0.03, 2], [138.9, -87.4, 1.56, 3], [142.3, -132.2, 1.58, 3], [238, -2598.3, 1.57, 2],
  [383.8, 1571.2, 2.88, 2], [391.4, -497.8, 0.03, 2], [419.3, 1611, -3.12, 2], [533.2, -2663.3, 0.02, 2], [758.6, -966.9, 0.41, 1, 10, 7.5], [806.6, 2017.3, 0.21, 2],
  [899.1, 1297.8, 1.59, 2, 16.5, 11], [903.1, 1391.1, -1.54, 2, 16.5, 11], [991.3, -321.3, 1.6, 3], [1041.1, -303.8, 0.02, 2], [1920.8, 1602, 0.05, 3],
];
export function playlots(g: Game) {
  LOTS.forEach(([x, z, a, size, w, d], i) => group(g, `playlot${i}`, x, z, 200, (k) => { k.cast = 60; P.playground(k.at(x, z, a), { size, w, d, seed: i * 2 + (i % 3), ground: false }); }));
}
