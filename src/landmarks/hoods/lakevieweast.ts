import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { vacate } from '../exteriors/house';
import { clearWall, group } from '../exteriors/kit';
import { repave } from '../ground';
import { RINGS, ansheEmet, resurrection, swedishBaptist, unitarian } from './lakevieweast-churches';
import { vautravers } from './lakevieweast-landmarks';
import { TUBMAN, greeley, hawthorne, interAmerican, letters, tubman, tubmanWalls } from './lakevieweast-schools';

/** Lake View between Southport Avenue and Broadway: what is added by hand to schools, churches, parks and houses, see world/book/lakevieweast.ts for the walls themselves. */
export function lakevieweast(g: Game) {
  // The survey took trees near walls for poplars that grow out of them.
  for (const [a, b, c, d, deep] of [[-88.72, -3204.03, -141.89, -3202.91, 9], [-140.4, -3202, -139.43, -3142, 4], [-89.7, -3142, -89.7, -3193, 3], [-637.55, -2419.04, -622.11, -2419.36, 5], [-638.1, -2533, -637.55, -2419.04, 1.2], [-612, -2431.7, -616.9, -2533, 3.4], [-513.24, -1556.08, -513.02, -1545.56, 5], [-513.2, -1586, -513, -1517, 1], [-90.84, -3652.07, -39.47, -3653.03, 3], [-535.01, -2437.9, -534.53, -2422.21, 5], [283.57, -2002.3, 297.3, -2003.05, 6], [186.42, -3472.88, 176.51, -3495.58, 5], [-609.96, -1993.66, -627.55, -1993.01, 2], [-627.8, -1994, -627.8, -1978, 2]] as const) clearWall(g, a, b, c, d, deep);
  for (const r of [TUBMAN, ...Object.values(RINGS)]) vacate(g, r, [r.reduce((a, q) => a + q[0], 0) / r.length, r.reduce((a, q) => a + q[1], 0) / r.length], 3);
  repave(g, [[-150, -3201], [-121, -3201.5], [-121, -3208.5], [-110.5, -3208.5], [-110.5, -3201.5], [-83.5, -3201], [-83.8, -3218.6], [-110.5, -3218.2], [-110.5, -3209], [-121, -3209], [-121, -3218], [-150, -3217.2]], { [C.PAVED]: C.LAWN });
  repave(g, [[-149.6, -3201], [-140, -3201], [-140, -3174.5], [-149, -3174.5]], { [C.PAVED]: C.LAWN }); repave(g, [[-148.9, -3166.5], [-139.6, -3166.5], [-139.4, -3141], [-148.3, -3141]], { [C.PAVED]: C.LAWN });
  repave(g, [[-602.3, -2426.5], [-562.4, -2427.3], [-564, -2496.3], [-603.7, -2495.5]], { [C.PLAZA]: C.PITCH, [C.PAVED]: C.PITCH }); repave(g, [[-616.5, -2449.5], [-608.4, -2449.5], [-609, -2473.5], [-616.5, -2473.5]], { [C.PAVED]: C.LAWN }); repave(g, [[-618, -2487.6], [-608.6, -2487.6], [-609.4, -2532], [-618, -2532]], { [C.PAVED]: C.LAWN });

  group(g, 'interamerican', -116, -3190, 330, interAmerican);
  group(g, 'hawthorne', -622, -2435, 330, hawthorne, letters);
  group(g, 'tubman', -485, -1551, 'chunk', tubmanWalls, tubman);
  group(g, 'greeley', -66, -3665, 300, greeley);
  group(g, 'resurrection', -520, -2431, 'chunk', resurrection);
  group(g, 'unitarian', 290, -2012, 'chunk', unitarian);
  group(g, 'ansheemet', 170, -3480, 330, ansheEmet);
  group(g, 'swedishbaptist', -619, -1986, 'chunk', swedishBaptist);
  group(g, 'vautravers', -316, -2700, 280, vautravers);
}
