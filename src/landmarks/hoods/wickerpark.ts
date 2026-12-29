import type { Game } from '../../game/game';
import { clear, clearWall, group, quarter, type Kit } from '../exteriors/kit';
import { AVENUE, SEEN } from './wickerpark-avenue';
import { flynn, n1537, names, quimby, school1530 } from './wickerpark-crossing';
import { n1726, n1932, tables } from './wickerpark-division';
import { bethlehem, damenChurch, lutheran, stPaul } from './wickerpark-churches';
import { burr, josephinum, pritzker, sabin } from './wickerpark-modern';
import { catonTowers, corner, corners, hoyne1555, pierce2129 } from './wickerpark-porches';
import { dean, dogs, park529, walshTower } from './wickerpark-parks';
import { deDiego } from './wickerpark-schools';
import { aloysius, baths, bigStar, blueBay, damen1889, greenTurret, homeBank, kling, library, noel, phyllis, solarPatio, tiperith } from './wickerpark-streets';
import { arneson, brownstone, castle, cohn, cottage, gabled, gehrke, greenhouse, greystone, grusendorf, kirkeby, lookout, mustard, nelson, quales, rapp, runge, sandstone, thorp, towerHouse, weinhardt } from './wickerpark-villas';
import { comptometer, DOORS, doors, elizabeth, hall, hotel, linden, lockers, lowes, lucky, manor, n1355, n1509, n1523, n1628, n1667, n1741, n1940, n2154, n2351, nursery, twins, wood1759 } from './wickerpark-new';

/** Wicker Park: what is added by hand to schools, churches, parks and houses, see world/book/wickerpark.ts for the walls themselves. */
export function wickerpark(g: Game) {
  const whole = { trees: false, furniture: false, cars: false, buildings: true, doors: true };
  clear(g, -2501.5, 1284.5, 8, whole); clearWall(g, -2490, 1297.4, -2490, 1277.8, 4); clearWall(g, -2519, 1296.3, -2496, 1296.3, 3, { furniture: false }); group(g, 'wp:wplutheran', -2503, 1286, 'chunk', lutheran);
  clear(g, -2740, 1092.6, 6, whole); clearWall(g, -2731.8, 1077.5, -2752.2, 1078, 4, { furniture: false }); group(g, 'wp:stpaulnorth', -2742, 1090, 'chunk', stPaul);
  clear(g, -2954, 1576, 12, whole); clearWall(g, -2968.6, 1487, -2966, 1610, 4.5, { furniture: false }); group(g, 'wp:dediego', -2956, 1560, 'chunk', deDiego);
  clearWall(g, -2866.8, 1231.8, -2866.4, 1245.7, 5); clear(g, -2871, 1258.6, 2.5); group(g, 'wp:josephinum', -2852, 1246, 'chunk', josephinum);
  clearWall(g, -2316, 1444.2, -2374, 1445.6, 3); clearWall(g, -2374, 1465, -2316, 1463.8, 3); group(g, 'wp:pritzker', -2345, 1455, 'chunk', pritzker);
  clearWall(g, -1523.4, 849.5, -1538.1, 849.8, 4); group(g, 'wp:burr', -1530, 851, 'chunk', burr);
  clearWall(g, -2752.7, 1432.2, -2700.6, 1430.8, 9); group(g, 'wp:sabin', -2727, 1434, 'chunk', sabin);
  clear(g, -1646, 1236, 6, whole); clearWall(g, -1637.7, 1221.9, -1655.9, 1222.3, 5); clear(g, -1659.5, 1232, 2.5); group(g, 'wp:bethlehem', -1646, 1238, 'chunk', bethlehem);
  clear(g, -2295.8, 1533.8, 4, whole); clearWall(g, -2281.4, 1542, -2281.6, 1525.3, 6); group(g, 'wp:damenchurch', -2295, 1534, 'chunk', damenChurch);
  // The mansions. Each takes the place of the mapped house, whose outline is about the same.
  for (const [id, x, z, r, f] of [['rapp', -2443, 1401, 8, rapp], ['thorp', -2662, 881, 5, thorp], ['gehrke', -2632.5, 881, 5, gehrke], ['nelson', -2618, 880, 5, nelson], ['kirkeby', -2602.5, 881, 5, (k) => kirkeby(k, -2602.2, 886)], ['runge', -2604, 1155, 7, runge], ['weinhardt', -2599.4, 1214, 6, weinhardt], ['brownstone', -2363.8, 1151, 5, brownstone], ['mustard', -2503, 1121.4, 6, mustard], ['lookout', -2565, 1156, 5, lookout], ['grusendorf', -2502, 1239.5, 5, grusendorf], ['greenhouse', -2453.5, 1120.3, 5, greenhouse], ['cottage', -2447.2, 1622.8, 4, cottage], ['greystone', -2548, 1156, 5, greystone], ['arneson', -2450.3, 1338.9, 5, arneson], ['tower', -2522.5, 1583.5, 5, towerHouse], ['sandstone', -2630.5, 1164.5, 5, sandstone], ['castle', -2498.5, 1540.2, 5, castle], ['gabled', -2441, 1371, 6, gabled]] as [string, number, number, number, (k: Kit) => void][]) {
    clear(g, x, z, r, whole); clear(g, x, z, 13.5, { furniture: false, doors: true, trees: false }); group(g, `wp:villa:${id}`, x, z, 'chunk', f);
  }
  clearWall(g, -2188.6, 1441.4, -2199, 1442.6, 4, { furniture: false, doors: true }); group(g, 'wp:villa:cohn', -2193, 1441, 'chunk', cohn); clear(g, -2219, 1446.5, 2.6, { furniture: false }); group(g, 'wp:villa:quales', -2219, 1447, 'chunk', quales);
  clear(g, -1551.3, 688, 5); group(g, 'wp:walshtower', -1551.3, 688, 160, walshTower);
  clear(g, -1717.4, 1465.6, 9); clear(g, -1744.6, 1429.6, 2.5); group(g, 'wp:dean', -1722, 1450, 150, dean); clear(g, -2672.5, 853.5, 2, { furniture: false }); g.world.clearing([[-2107.8, 1411.75], [-2077.5, 1411.45], [-2077.4, 1407.4], [-2104.3, 1384.6], [-2107.2, 1390.5]], { trees: false, furniture: true, cars: false, plants: true }); group(g, 'wp:dogs', -2093, 1402, 150, dogs); group(g, 'wp:park529', -2672.5, 853.5, 120, park529);
  clearWall(g, -2569.9, 1206, -2579.1, 1206, 5, { trees: false }); group(g, 'wp:pierce2129', -2574, 1205, 170, pierce2129); clearWall(g, -2461.3, 1130, -2461.2, 1136.6, 4, { trees: false }); group(g, 'wp:hoyne1555', -2461, 1133, 170, hoyne1555);
  group(g, 'wp:catontowers', -2618, 905, 'chunk', catonTowers); for (const [id, x, z, o] of corners) group(g, `wp:corner:${id}`, x, z, 260, corner(x, z, o));
  // Milwaukee Avenue.
  for (const [ax, az, bx, bz] of SEEN) clearWall(g, ax, az, bx, bz, 8, { furniture: false, doors: false }); quarter(g, 'wp:avenue', -1932, 1350, AVENUE);
  // The map made a house and a garage out of the permit for a trailer that stood on the parking lot of the drug store in 2022.
  clear(g, -1883.5, 1439.7, 3, { trees: false, buildings: true, doors: true }); clear(g, -1894.7, 1452.9, 3, { trees: false, buildings: true, doors: true });
  // Division Street.
  for (const [ax, az, bx, bz] of [[-1768, 1841.4, -1745, 1840.6], [-2183, 1849.5, -2168.3, 1849.1], [-2142, 1848.6, -2131.8, 1848.4]] as const) clearWall(g, ax, az, bx, bz, 6, { furniture: false, doors: false });
  group(g, 'wp:division1726', -1756, 1841, 220, n1726); quarter(g, 'wp:division1900', -2158, 1849, [['wp:division1932', -2176, 1849, 200, n1932], ['wp:division1920', -2137, 1849, 90, tables(-2141.82, 1848.59, -2131.76, 1848.36, 0xc97a9a)]]);
  // Banks and others on the main streets.
  clear(g, -2261.5, 1039.5, 4, whole); clearWall(g, -2269.9, 1042.9, -2232.4, 1044.7, 3, { furniture: false }); clear(g, -2269.5, 1045, 5, { furniture: false }); group(g, 'wp:flynn', -2252, 1035, 'chunk', flynn);
  clear(g, -2299, 1017, 8, whole); clearWall(g, -2327, 1013.1, -2294, 1041, 3, { furniture: false }); group(g, 'wp:noel', -2300, 1020, 'chunk', noel);
  clear(g, -1489, 1817, 8, whole); clearWall(g, -1471, 1833.8, -1470.9, 1806.4, 3, { furniture: false }); group(g, 'wp:homebank', -1488, 1820, 'chunk', homeBank);
  clearWall(g, -2123.5, 1848.1, -2108.9, 1847.8, 3, { furniture: false }); group(g, 'wp:baths', -2116, 1846, 'chunk', baths); clearWall(g, -1875.1, 1843.3, -1867.9, 1843.2, 2, { furniture: false, trees: false }); group(g, 'wp:phyllis', -1871, 1843, 150, phyllis);
  clearWall(g, -2961.7, 1238, -2961.5, 1260.5, 11); group(g, 'wp:aloysius', -2932, 1246, 'chunk', aloysius);
  clearWall(g, -2890, 809.9, -2870, 809.4, 4); group(g, 'wp:kling', -2880, 806, 'chunk', kling); group(g, 'wp:damen1889', -2289, 1086, 200, damen1889); group(g, 'wp:bluebay', -2000, 1321, 160, blueBay);
  clear(g, -2537, 823, 5); group(g, 'wp:wplibrary', -2530, 826, 'chunk', library);
  clearWall(g, -2288, 1203, -2288, 1191, 4, { furniture: false }); group(g, 'wp:montessori', -2289, 1197, 200, school1530); clearWall(g, -2267.3, 1160.1, -2266.5, 1181.6, 7, { furniture: false, doors: false }); group(g, 'wp:damen1537', -2267, 1171, 230, n1537); clearWall(g, -2319.4, 1066.6, -2335.3, 1066.4, 7, { furniture: false, doors: false }); group(g, 'wp:northnames', -2323, 1066, 150, names); clearWall(g, -2062.5, 1041.8, -2052, 1041.7, 7, { furniture: false, doors: false }); group(g, 'wp:quimby', -2056, 1042, 120, quimby); group(g, 'wp:bigstar', -2258, 1203, 160, bigStar); g.world.clearing([[-2266.4, 1181.9], [-2252.4, 1181.9], [-2252.4, 1193.4], [-2266.4, 1193.4]], { cars: false }); group(g, 'wp:solarpatio', -2259, 1188, 220, solarPatio);
  clearWall(g, -2050.4, 1703.8, -2050.6, 1718.1, 3, { furniture: false }); group(g, 'wp:tiperith', -2044, 1711, 'chunk', tiperith); clear(g, -1860.3, 1206.1, 2.5, { furniture: false }); group(g, 'wp:greenturret', -1860, 1206, 220, greenTurret);
  // The large new blocks, and large old ones with a new use.
  for (const [id, x, z, part, ...w] of [['twins', -3063, 1591, twins, -3063.6, 1563.4, -3062.3, 1619.2], ['western1355', -3064, 1504, n1355, -3064.6, 1498.3, -3064.5, 1510.4], ['western1523', -3070, 1198, n1523, -3070.6, 1187.4, -3070, 1209.2], ['western1509', -3069, 1238, n1509, -3069.9, 1228.5, -3069.5, 1248.5],
    ['western1667', -3070, 845, n1667, -3078.4, 833.9, -3077.2, 871.1], ['western1741', -3079, 743, n1741, -3079.2, 733.3, -3078.6, 753.7], ['lowes', -1545, 1500, lowes, -1520, 1523, -1480, 1522.4], ['lockers', -1530, 1615, lockers, -1525, 1612.4, -1533, 1605.5], ['hall1742', -2650, 760, hall, -2629.5, 778, -2670.2, 742.5],
    ['winston', -2648, 1200, manor, -2640, 1199, -2655, 1199.4], ['linden', -2922, 1289, linden, -2915, 1289, -2929, 1289.3], ['elizabeth', -2963, 1340, elizabeth, -2963.9, 1332, -2963.7, 1342], ['comptometer', -1625, 760, comptometer, -1665.9, 754, -1665.8, 762], ['damen1628', -2290, 963, n1628, -2290.3, 970, -2290.6, 956.5],
    ['division2154', -2652, 1850, n2154, -2657.5, 1860.1, -2641.5, 1859.7], ['north1940', -2217, 1044, n1940, -2224.5, 1043.9, -2209.6, 1043.7], ['north2351', -3058, 1084, n2351, -3052.8, 1083.5, -3064.6, 1083.6], ['hotel', -1450, 1055, hotel, -1452.5, 1051, -1452.1, 1082], ['wood1759', -1848, 1901, wood1759, -1847.7, 1899, -1847.6, 1903],
    ['lucky', -1969, 838, lucky, -1968.9, 837.3, -1965, 837.2], ['nursery', -2588, 1074, nursery, -2576, 1073.7, -2601, 1074.4]] as [string, number, number, (k: Kit) => void, number, number, number, number][]) { clearWall(g, ...w, 2.2, { furniture: false }); group(g, `wp:${id}`, x, z, 260, part); }
  for (const [id, d] of Object.entries(DOORS)) { const [ax, az, bx, bz] = d; clearWall(g, ax, az, bx, bz, 1.6, { furniture: false, trees: false }); group(g, `wp:door:${id}`, (ax + bx) / 2, (az + bz) / 2, 170, doors(d)); }
}
