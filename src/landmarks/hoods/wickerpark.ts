import type { Game } from '../../game/game';
import { clear, clearWall, group, type Kit } from '../exteriors/kit';
import { bethlehem, damenChurch, lutheran, stPaul } from './wickerpark-churches';
import { burr, clemente, josephinum, pritzker, sabin } from './wickerpark-modern';
import { dean, park529, walshTower } from './wickerpark-parks';
import { deDiego } from './wickerpark-schools';
import { aloysius, baths, bigStar, blueBay, damen1889, engine35, greenTurret, homeBank, kling, library, milwaukeeGables, montessori, nazareth, niederman, noel, phyllis, tiperith } from './wickerpark-streets';
import { arneson, brownstone, castle, cottage, gabled, gehrke, greenhouse, greystone, grusendorf, kirkeby, lookout, mustard, nelson, rapp, runge, sandstone, thorp, towerHouse, weinhardt } from './wickerpark-villas';

/** Wicker Park: what is added by hand to schools, churches, parks and houses, see world/book/wickerpark.ts for the walls themselves. */
export function wickerpark(g: Game) {
  const whole = { trees: false, furniture: false, cars: false, buildings: true, doors: true };
  clear(g, -2501.5, 1284.5, 8, whole); clearWall(g, -2490, 1297.4, -2490, 1277.8, 4); clearWall(g, -2519, 1296.3, -2496, 1296.3, 3, { furniture: false }); group(g, 'wplutheran', -2503, 1286, 'chunk', lutheran);
  clear(g, -2740, 1092.6, 6, whole); clearWall(g, -2731.8, 1077.5, -2752.2, 1078, 4, { furniture: false }); group(g, 'stpaulnorth', -2742, 1090, 'chunk', stPaul);
  clear(g, -2954, 1576, 12, whole); clearWall(g, -2968.6, 1487, -2966, 1610, 4.5, { furniture: false }); group(g, 'dediego', -2956, 1560, 'chunk', deDiego);
  g.world.clearing([[-3028, 1912], [-3028, 1948], [-2968, 1948], [-2968, 1912]], whole); g.world.clearing([[-3036, 1905], [-3036, 1956], [-2959, 1956], [-2959, 1905]], { cars: false }); group(g, 'clemente', -2998, 1928, 'chunk', clemente);
  clearWall(g, -2866.8, 1231.8, -2866.4, 1245.7, 5); clear(g, -2871, 1258.6, 2.5); group(g, 'josephinum', -2852, 1246, 'chunk', josephinum);
  clearWall(g, -2316, 1444.2, -2374, 1445.6, 3); clearWall(g, -2374, 1465, -2316, 1463.8, 3); group(g, 'pritzker', -2345, 1455, 'chunk', pritzker);
  clearWall(g, -1523.4, 849.5, -1538.1, 849.8, 4); group(g, 'burr', -1530, 851, 'chunk', burr);
  clearWall(g, -2752.7, 1432.2, -2700.6, 1430.8, 9); group(g, 'sabin', -2727, 1434, 'chunk', sabin);
  clear(g, -1646, 1236, 6, whole); clearWall(g, -1637.7, 1221.9, -1655.9, 1222.3, 5); clear(g, -1659.5, 1232, 2.5); group(g, 'bethlehem', -1646, 1238, 'chunk', bethlehem);
  clear(g, -2295.8, 1533.8, 4, whole); clearWall(g, -2281.4, 1542, -2281.6, 1525.3, 6); group(g, 'damenchurch', -2295, 1534, 'chunk', damenChurch);
  // The mansions. Each takes the place of the mapped house, whose outline is about the same.
  for (const [id, x, z, r, f] of [['rapp', -2443, 1401, 8, rapp], ['thorp', -2662, 881, 5, thorp], ['gehrke', -2632.5, 881, 5, gehrke], ['nelson', -2618, 880, 5, nelson], ['kirkeby', -2602.5, 881, 5, (k) => kirkeby(k, -2602.2, 886)], ['runge', -2604, 1155, 7, runge], ['weinhardt', -2599.4, 1214, 6, weinhardt], ['brownstone', -2363.8, 1151, 5, brownstone], ['mustard', -2503, 1121.4, 6, mustard], ['lookout', -2565, 1156, 5, lookout], ['grusendorf', -2502, 1239.5, 5, grusendorf], ['greenhouse', -2453.5, 1120.3, 5, greenhouse], ['cottage', -2447.2, 1622.8, 4, cottage], ['greystone', -2548, 1156, 5, greystone], ['arneson', -2450.3, 1338.9, 5, arneson], ['tower', -2522.5, 1583.5, 5, towerHouse], ['sandstone', -2630.5, 1164.5, 5, sandstone], ['castle', -2498.5, 1540.2, 5, castle], ['gabled', -2441, 1371, 6, gabled]] as [string, number, number, number, (k: Kit) => void][]) {
    clear(g, x, z, r, whole); clear(g, x, z, 13.5, { furniture: false, doors: true, trees: false }); group(g, `villa:${id}`, x, z, 'chunk', f);
  }
  clear(g, -1544.6, 658.5, 4); group(g, 'walshtower', -1544.6, 660, 160, walshTower);
  clear(g, -1717.4, 1465.6, 9); clear(g, -1744.6, 1429.6, 2.5); group(g, 'dean', -1722, 1450, 150, dean); clear(g, -2674.6, 851.6, 2.5); group(g, 'park529', -2674.6, 851.6, 120, park529);
  // Banks and others on the main streets.
  clear(g, -2299, 1017, 8, whole); clearWall(g, -2327, 1013.1, -2294, 1041, 3, { furniture: false }); group(g, 'noel', -2300, 1020, 'chunk', noel);
  clear(g, -1489, 1817, 8, whole); clearWall(g, -1471, 1833.8, -1470.9, 1806.4, 3, { furniture: false }); group(g, 'homebank', -1488, 1820, 'chunk', homeBank);
  clearWall(g, -2123.5, 1848.1, -2108.9, 1847.8, 3, { furniture: false }); group(g, 'baths', -2116, 1846, 'chunk', baths); clearWall(g, -1875.1, 1843.3, -1867.9, 1843.2, 2, { furniture: false, trees: false }); group(g, 'phyllis', -1871, 1843, 150, phyllis);
  clearWall(g, -2961.7, 1238, -2961.5, 1260.5, 11); group(g, 'aloysius', -2932, 1246, 'chunk', aloysius);
  clearWall(g, -2890, 809.9, -2870, 809.4, 4); group(g, 'kling', -2880, 806, 'chunk', kling); group(g, 'damen1889', -2289, 1086, 200, damen1889); group(g, 'bluebay', -2000, 1321, 160, blueBay);
  group(g, 'nazareth', -2779.6, 1931, 3000, nazareth); clear(g, -2537, 823, 5); group(g, 'wplibrary', -2530, 826, 'chunk', library);
  clearWall(g, -2288, 1203, -2288, 1191, 4, { furniture: false }); group(g, 'montessori', -2304, 1197, 'chunk', montessori); group(g, 'niederman', -2016, 1280, 160, niederman); group(g, 'bigstar', -2258, 1203, 160, bigStar);
  clearWall(g, -2050.4, 1703.8, -2050.6, 1718.1, 3, { furniture: false }); group(g, 'tiperith', -2048, 1711, 'chunk', tiperith); clear(g, -1860.3, 1206.1, 2.5, { furniture: false }); group(g, 'greenturret', -1860, 1206, 220, greenTurret); group(g, 'engine35', -2267, 972, 160, engine35);
  group(g, 'milwaukee1425', -1940, 1345, 200, milwaukeeGables);
}
