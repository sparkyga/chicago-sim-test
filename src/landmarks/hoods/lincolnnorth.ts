import type { Game } from '../../game/game';
import { clear, group } from '../exteriors/kit';
import { bonaventure, cabrini, presbyterian, saviour, second } from './lincolnnorth-churches';
import { clement } from './lincolnnorth-clement';
import { wrightwood } from './lincolnnorth-parks';
import { alcott, bonaventureSchool, clementSchool, prescott, theurer } from './lincolnnorth-schools';

/** Lincoln Park north of Fullerton Avenue: what is added by hand to schools, churches, parks and houses, see world/book/lincolnnorth.ts for the walls themselves. */
export function lincolnnorth(g: Game) {
  // St. Clement is drawn whole. From far away its mapped box ends at the eaves.
  clear(g, 320.5, -918, 9, { trees: false, furniture: false, buildings: true, doors: true }); g.world.clearing([[310, -896], [331, -897], [332, -881.5], [310, -881.5]], { cars: false, doors: true }); g.world.clearing([[306, -941], [336, -941], [336, -894], [306, -894]], { cars: false }); g.world.lowerFar([[307, -940], [340, -940], [340, -894], [307, -894]], 17, 20);
  group(g, 'clement', 321, -915, 'chunk', clement);
  // So are the shrine of Mother Cabrini, the Presbyterians on Fullerton Parkway and Second Church.
  const whole = { trees: false, furniture: false, buildings: true, doors: true };
  clear(g, 843, -988, 7, whole); g.world.lowerFar([[823, -1006], [863, -1006], [863, -974], [823, -974]], 13, 16); group(g, 'cabrini', 842, -990, 'chunk', cabrini);
  clear(g, 478, -656, 9, whole); g.world.clearing([[463, -676], [496, -676], [496, -627], [463, -627]], { cars: false, doors: true }); group(g, 'lppresbyterian', 480, -650, 'chunk', presbyterian);
  clear(g, 765, -1242, 9, whole); g.world.clearing([[757, -1221], [779, -1230], [784, -1219], [762, -1210]], { cars: false, doors: true }); g.world.lowerFar([[733, -1277], [784, -1277], [784, -1216], [733, -1216]], 11, 13); group(g, 'secondchurch', 762, -1245, 'chunk', second);
  clear(g, 607, -662, 9, whole); g.world.clearing([[594, -681], [620, -681], [620, -627], [597, -627]], { cars: false, doors: true }); g.world.lowerFar([[594, -681], [620, -681], [620, -635], [594, -635]], 11, 13); group(g, 'oursaviour', 607, -655, 'chunk', saviour);
  clear(g, -1600, -1345, 9, whole); g.world.clearing([[-1621, -1371], [-1594, -1371], [-1594, -1326], [-1621, -1326]], { cars: false, doors: true }); g.world.lowerFar([[-1617, -1368], [-1577, -1368], [-1577, -1327], [-1617, -1327]], 11.4, 12); group(g, 'bonaventure', -1600, -1347, 'chunk', bonaventure);
  clear(g, -1389.4, -912, 6, whole); clear(g, -1389.4, -912, 13, { cars: false }); group(g, 'wrightwood', -1389, -912, 'chunk', wrightwood);
  // Schools, and the house of the Wrigleys.
  clear(g, -1586, -1010, 9, whole); g.world.clearing([[-1609, -986], [-1572, -986], [-1572, -979.5], [-1609, -979.5]], { cars: false, doors: true, trees: false }); group(g, 'prescott', -1590, -1010, 'chunk', prescott);
  clear(g, 333, -1062, 9, whole); group(g, 'alcott', 325, -1080, 'chunk', alcott); clear(g, 307, -1130, 6);
  clear(g, 272, -935, 9, whole); group(g, 'clementschool', 270, -940, 'chunk', clementSchool); clear(g, 285.5, -936, 3);
  group(g, 'bonaventureschool', -1699, -1343, 160, bonaventureSchool); clear(g, -1699, -1343, 7, { doors: true });
  clear(g, 874, -841, 4, whole); g.world.clearing([[861, -831], [866, -824], [888, -834], [882, -853], [876, -853]], { cars: false, doors: true }); group(g, 'theurer', 872, -841, 'chunk', theurer);
}
