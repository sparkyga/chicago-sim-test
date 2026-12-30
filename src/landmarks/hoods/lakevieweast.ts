import { large } from './lakevieweast-large';
import { south } from './lakevieweast-south';
import { crosswalks } from './lakevieweast-crosswalks';
import { oriels } from './lakevieweast-oriels';
import { decks } from './lakevieweast-decks';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { vacate } from '../exteriors/house';
import { clear, clearWall, group, type Kit } from '../exteriors/kit';
import { repave } from '../ground';
import { RINGS, ansheEmet, baptistHall, resurrection, swedishBaptist, trinity, unitarian } from './lakevieweast-churches';
import { OUTPATIENT, PANCAKES, deck808, graceHall, medicalOffices, outpatient, pancakes, panorama, sheffields, zell } from './lakevieweast-streets';
import { netterstrom, parishHouse, seminary2801, vautravers } from './lakevieweast-landmarks';
import { ADDITION, CARE, HOSPITAL, hospitalBase, hospitalTower } from './lakevieweast-hospital';
import { HALSTED, h3322, halsted } from './lakevieweast-halsted';
import { BELMONT, BELMONT_AT, belmont } from './lakevieweast-belmont';
import { CLARK, CLARK_AT, clark } from './lakevieweast-clark';
import { EASTSIDE, eastside } from './lakevieweast-halsted2';
import * as N from './lakevieweast-new';
import * as P from './lakevieweast-parks';
import { TUBMAN, greeley, hawthorne, interAmerican, letters, tubman, tubmanWalls } from './lakevieweast-schools';
import { tattoo, wit } from './lakevieweast-wit';

/** Lake View between Southport Avenue and Broadway: what is added by hand to schools, churches, parks and houses, see world/book/lakevieweast.ts for the walls themselves. */
export function lakevieweast(g: Game) {
  crosswalks(g); large(g); south(g); oriels(g); decks(g);
  // The survey took trees near walls for poplars that grow out of them.
  for (const [a, b, c, d, deep] of [[-88.72, -3204.03, -141.89, -3202.91, 9], [-140.4, -3202, -139.43, -3142, 4], [-89.7, -3142, -89.7, -3193, 3], [-637.55, -2419.04, -622.11, -2419.36, 5], [-638.1, -2533, -637.55, -2419.04, 1.2], [-612, -2431.7, -616.9, -2533, 3.4], [-513.24, -1556.08, -513.02, -1545.56, 5], [-513.2, -1586, -513, -1517, 1], [-90.84, -3652.07, -39.47, -3653.03, 3], [-535.01, -2437.9, -534.53, -2422.21, 5], [283.57, -2002.3, 297.3, -2003.05, 6], [186.42, -3472.88, 176.51, -3495.58, 5], [-609.96, -1993.66, -627.55, -1993.01, 2], [-627.8, -1994, -627.8, -1978, 2], [-525.4, -2037.3, -525.1, -2015, 2], [-527, -2014.6, -500.5, -2018.3, 2], [59.19, -1849.76, 57.76, -1895.35, 2], [-355.09, -2396.9, -355.16, -2404.5, 2], [120.94, -3435.93, 96.69, -3424.57, 2], [98.51, -3401.83, 106.41, -3383.02, 2], [-51.27, -2402.65, -59.04, -2402.56, 6]] as const) clearWall(g, a, b, c, d, deep);
  for (const r of [TUBMAN, OUTPATIENT, PANCAKES, N.LANDING, ...Object.values(RINGS)]) vacate(g, r, [r.reduce((a, q) => a + q[0], 0) / r.length, r.reduce((a, q) => a + q[1], 0) / r.length], 3);
  repave(g, [[-150, -3201], [-121, -3201.5], [-121, -3208.5], [-110.5, -3208.5], [-110.5, -3201.5], [-83.5, -3201], [-83.8, -3218.6], [-110.5, -3218.2], [-110.5, -3209], [-121, -3209], [-121, -3218], [-150, -3217.2]], { [C.PAVED]: C.LAWN });
  repave(g, [[-149.6, -3201], [-140, -3201], [-140, -3174.5], [-149, -3174.5]], { [C.PAVED]: C.LAWN }); repave(g, [[-148.9, -3166.5], [-139.6, -3166.5], [-139.4, -3141], [-148.3, -3141]], { [C.PAVED]: C.LAWN });
  repave(g, [[-602.3, -2426.5], [-562.4, -2427.3], [-564, -2496.3], [-603.7, -2495.5]], { [C.PLAZA]: C.PITCH, [C.PAVED]: C.PITCH }); repave(g, [[-616.5, -2449.5], [-608.4, -2449.5], [-609, -2473.5], [-616.5, -2473.5]], { [C.PAVED]: C.LAWN }); repave(g, [[-618, -2487.6], [-608.6, -2487.6], [-609.4, -2532], [-618, -2532]], { [C.PAVED]: C.LAWN });

  for (const [x, z, r] of [[-14.5, -3596.8, 5.5], [-3.5, -3614, 7], [-990.5, -1518, 10], [-858, -2434.4, 7], [-153, -1688.6, 8], [-163.2, -1674.4, 3], [-583, -2513, 11], [-506.6, -1519.6, 5], [-115.6, -3667, 8], [-221.6, -2130.6, 5], [-411, -2145, 9], [-524.3, -2018, 6], [-527, -2026, 4.5], [-526.5, -2035, 3], [-510, -2016.5, 2.5]]) clear(g, x, z, r, { furniture: true });

  // The Center for Advanced Care and its addition are drawn whole.
  for (const at of [CARE, ADDITION]) vacate(g, HOSPITAL, at, 6);

  group(g, 'hospital', -205, -1960, 'chunk', hospitalBase, hospitalTower);
  repave(g, [[-268, -1999], [-268, -1912], [-172, -1912], [-172, -1999]], { [C.DIRT]: C.LAWN, [C.GRASS]: C.LAWN });
  // Halsted Street, west side, Aldine to Roscoe: sixteen houses whole (3350 and 3352 are one building on the map).
  for (const [i, at] of ([[33.2, -2435.1], [35.8, -2446.6], [31.3, -2454.7], [32.7, -2461.0], [21.0, -2469.9], [34.1, -2477.9], [23.4, -2485.7], [35.2, -2491.2], [26.5, -2506.9], [34.7, -2537.9], [24.4, -2555.8], [27.5, -2563.4], [29.9, -2576.9], [32.2, -2501.8], [23.8, -2590.5], [23.8, -2590.5]] as [number, number][]).entries()) vacate(g, HALSTED[i], at, 2.4);
  // And the east side: six houses whole, Aldine to Roscoe.
  for (const [i, at] of ([[80.7, -2477.2], [69.6, -2506.1], [75.4, -2546.3], [82.4, -2560.6], [80.0, -2586.4], [79.1, -2612.3], [66.6, -2579.3]] as [number, number][]).entries()) vacate(g, EASTSIDE[i] ?? EASTSIDE[4], at, 2.4);
  group(g, 'halsted3300', 53, -2475, 'chunk', ...halsted.slice(0, 8), h3322, ...eastside.slice(0, 2)); group(g, 'halsted3345', 53, -2565, 'chunk', ...halsted.slice(8, 13), ...halsted.slice(14), ...eastside.slice(2));
  // Clark Street, west side, from the old cinema to the rosettes at School Street.
  CLARK_AT.forEach((at, i) => vacate(g, CLARK[i], at, 2.4)); group(g, 'clark3230', -118, -2300, 'chunk', N.clark3217, N.clark3226, ...clark.slice(0, 5)); group(g, 'clark3250', -160, -2365, 'chunk', ...clark.slice(5));
  // Belmont Avenue at the trains: seven fronts nobody could mistake.
  BELMONT_AT.forEach((at, i) => vacate(g, BELMONT[i], at, 2.4)); group(g, 'belmont806', 15, -2232, 'chunk', ...belmont.slice(0, 2)); group(g, 'belmont855', -137, -2200, 'chunk', ...belmont.slice(2, 5)); group(g, 'belmont929', -230, -2200, 'chunk', ...belmont.slice(5));
  group(g, 'landing', -88, -3005, 'chunk', N.landing);
  // Belmont Avenue: a theatre and two tattoo shops, fronts before the walls of the rules.
  group(g, 'lve-wit', -850, -2192, 'chunk', wit); group(g, 'lve-tattoo1017', -397.5, -2201, 'chunk', tattoo([-393.8, -2201.18], [-401.3, -2200.88])); group(g, 'lve-tattoo2009', -2389, -2162, 'chunk', tattoo([-2385.7, -2161.98], [-2392.4, -2161.68], 0x2a2c30));
  // Tents for guests that stood on the street in the survey of 2022, gone from the picture of 2025.
  for (const [x, z] of [[12.4, -3240.2], [3.6, -3240.5], [80.5, -2832.9]]) g.world.cut(x, z);
  // New since the first survey, each drawn whole; the glass works on Sheffield are a building site.
  for (const [id, r, f, at] of [['clark3217', N.CLARK3217, N.clark3217, [-46.3, -2273.7]], ['clark3226', N.CLARK3226, N.clark3226, [-125.3, -2281.8]], ['clark2941', N.CLARK2941, N.clark2941], ['belmont1039', N.BELMONT1039, N.belmont1039], ['belmont1138', N.BELMONT1138, N.belmont1138], ['racine3202', N.RACINE3202, N.racine3202], ['school913', N.SCHOOL913, N.school913, [-226.7, -2388.6]], ['sheffield3035', N.SHEFFIELD3035, N.sheffield3035, [-311.3, -1923.3]]] as [string, [number, number][], (k: Kit) => void, [number, number]?][]) {
    const c = at ?? [r.reduce((a, q) => a + q[0], 0) / r.length, r.reduce((a, q) => a + q[1], 0) / r.length] as [number, number]; vacate(g, r, c, 3); if (id !== 'clark3217' && id !== 'clark3226') group(g, id, c[0], c[1], 'chunk', f); // those two stand with the row on Clark Street
  }
  for (const at of [[-314.5, -2333.6], [-315.4, -2374.7]] as [number, number][]) vacate(g, N.GLASSWORKS, at, 5); repave(g, N.GLASSWORKS, { [C.PLAZA]: C.DIRT, [C.PAVED]: C.DIRT, [C.PARKING]: C.DIRT, [C.BUILDING]: C.DIRT }); group(g, 'glassworks', -315, -2355, 'chunk', N.glassworks);
  group(g, 'interamerican', -116, -3190, 330, interAmerican, P.yardInterAmerican);
  group(g, 'hawthorne', -622, -2435, 330, hawthorne, letters, P.yardHawthorne);
  group(g, 'tubman', -485, -1551, 'chunk', tubmanWalls, tubman, P.yardTubman);
  group(g, 'greeley', -66, -3665, 300, greeley, P.yardGreeley);
  group(g, 'resurrection', -520, -2431, 'chunk', resurrection);
  group(g, 'unitarian', 290, -2012, 'chunk', unitarian);
  group(g, 'ansheemet', 170, -3480, 330, ansheEmet);
  group(g, 'swedishbaptist', -619, -1986, 'chunk', swedishBaptist, baptistHall);
  group(g, 'vautravers', -316, -2700, 280, vautravers);
  group(g, 'trinitylakeview', -515, -2027, 'chunk', trinity);
  group(g, 'gillpark', -35, -3590, 300, P.gillPark);
  group(g, 'southlakeviewpark', -972, -1520, 280, P.southLakeview);
  group(g, 'donahuepark', -850, -2433, 280, P.donahue);
  group(g, 'weismanpark', -153, -1683, 280, P.weisman);
  group(g, 'kenmorepark', -412, -2146, 240, P.kenmorePark);
  group(g, 'martinpark', -222, -2134, 240, P.martinPark);
  group(g, 'spacepark', -9, -2594, 220, P.spacePark);
  group(g, 'medicaloffices', 40, -1860, 400, medicalOffices);
  group(g, 'outpatient', -303, -1857, 'chunk', outpatient);
  group(g, 'panorama', -225, -2445, 380, panorama);
  group(g, 'sheffields', -360, -2402, 260, sheffields);
  group(g, 'zell', 90, -3415, 330, zell);
  group(g, 'gracehall', -47, -3452, 260, graceHall);
  group(g, 'netterstrom', -55, -2404, 240, netterstrom);
  group(g, 'parishhouse', -457, -2022, 260, parishHouse);
  group(g, 'seminary2801', -511, -1420, 240, seminary2801);
  group(g, 'pancakes', 4.7, -3449, 'chunk', pancakes);
  group(g, 'deck808', -28, -3048, 260, deck808);
}
