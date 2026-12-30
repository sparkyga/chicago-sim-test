import { later } from './lakeviewwest-new';
import { blocks } from './lakeviewwest-blocks';
import { corner } from './lakeviewwest-covenant';
import type { Game } from '../../game/game';
import { clear, clearWall, group } from '../exteriors/kit';
import { academy } from './lakeviewwest-alphonsus';
import { andrew } from './lakeviewwest-andrew';
import { burley } from './lakeviewwest-burley';
import { hamilton } from './lakeviewwest-hamilton';
import { bank, bindery, diner, library, market } from './lakeviewwest-lincoln';
import { luke } from './lakeviewwest-luke';
import { klein, merryman, wang, wieboldt } from './lakeviewwest-parks';
import { arches, artis, belmont, deco, dinkels, drum, lincoln, target, tower, wholefoods, ymca } from './lakeviewwest-stages';
import * as P from './parts';
import { lakeviewwestRest } from './lakeviewwest-rest';

/** Lake View west of Southport Avenue: what is added by hand to schools, churches, parks and houses, see world/book/lakeviewwest.ts for the walls themselves. */
export function lakeviewwest(g: Game) {
  // Two buildings that are drawn whole: Burley School with its shelter, and the Church of St. Luke with its old school.
  clear(g, -1645, -2014, 6, { trees: false, furniture: false, buildings: true }); clear(g, -1644, -2070, 6, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-1682, -1993.5], [-1604, -1993.5], [-1604, -2018], [-1682, -2018]], { cars: false }); group(g, 'burley', -1643, -2012, 'chunk', burley);
  clear(g, -1396, -2225, 6, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-1424, -2196], [-1359, -2196], [-1359, -2262], [-1424, -2212]], { cars: false }); group(g, 'stluke', -1390, -2222, 'chunk', luke);
  g.world.clearing([[-2025.2, -1564.2], [-2023.6, -1564.2], [-2023.6, -1562.8], [-2025.2, -1562.8]], { trees: false, cars: false }); // a stop sign before the steps of a corner house, where the street has no walk
  // Smaller ones along the main streets, drawn whole as well.
  for (const [x, z] of [[-1671.6, -2466.2], [-1929.5, -2152], [-1698, -3787], [-1835, -2815], [-1723, -2258]]) clear(g, x, z, 5.5, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-1692, -2476], [-1671, -2436], [-1662, -2422], [-1659, -2424], [-1660, -2483], [-1664, -2483], [-1667, -2437], [-1686, -2476]], { cars: false }); group(g, 'uffendell', -1672, -2456, 'chunk', bank);
  g.world.clearing([[-1941, -2171], [-1918, -2171], [-1918, -2181], [-1941, -2181]], { cars: false }); group(g, 'bindery', -1929, -2160, 'chunk', bindery);
  g.world.clearing([[-1706, -3791], [-1688, -3791], [-1688, -3801], [-1706, -3801]], { furniture: false, cars: false }); group(g, 'dinergrill', -1698, -3787, 'chunk', diner);
  g.world.clearing([[-1862, -2816], [-1854, -2816], [-1846, -2800], [-1846, -2794], [-1862, -2794]], { furniture: false, cars: false }); group(g, 'paulinamarket', -1840, -2812, 'chunk', market);
  g.world.clearing([[-1743, -2274], [-1696, -2274], [-1696, -2284], [-1743, -2284]], { cars: false }); group(g, 'lincolnbelmont', -1720, -2262, 'chunk', library);
  // Parks and school yards. Trees go only where something stands now.
  for (const [x, z, r] of [[-1949.3, -2912, 9], [-1954.5, -2941.5, 3.5], [-1710.6, -3331.6, 6], [-1690.9, -3331.4, 4], [-1899.6, -1839.3, 8], [-1899, -1467.2, 9], [-1890.5, -1470.5, 2.5], [-1904, -1462.5, 2]]) clear(g, x, z, r);
  for (const [x, z] of [[-1950.4, -2949], [-1683, -3329.8], [-1902, -1865.6], [-1869.4, -1479.5]]) clear(g, x, z, 3);
  group(g, 'kleinpark', -1949, -2920, 200, klein); group(g, 'merrymanpark', -1701, -3331, 200, merryman); group(g, 'wieboldtpark', -1901, -1846, 200, wieboldt); group(g, 'wangpark', -1892, -1470, 220, wang);
  hamilton(g); andrew(g); academy(g); later(g); blocks(g);
  // Theaters, the tower and the corner of glass around Lincoln, Ashland and Belmont.
  clearWall(g, -1644, -2176, -1686.6, -2175.1, 6); group(g, 'belmonttheatre', -1665, -2176, 'chunk', belmont); clearWall(g, -1531.9, -2147, -1530.2, -2086, 5); group(g, 'lincolntheatre', -1526, -2125, 'chunk', lincoln);
  g.world.lowerFar([[-1639, -2383], [-1639, -2347], [-1565, -2347], [-1565, -2383]], 37.4); clearWall(g, -1621.6, -2349.2, -1566.7, -2350, 4, { doors: false }); group(g, 'lofttower', -1590, -2354, 1500, tower); clearWall(g, -1534, -2228, -1524.1, -2199, 5); group(g, 'wholefoods', -1524, -2210, 'chunk', wholefoods); clearWall(g, -1645.4, -2527, -1644.1, -2464, 4); group(g, 'lakeviewy', -1640, -2495, 260, ymca); group(g, 'targetsign', -1622, -2402, 220, target);
  group(g, 'belmont1600', -1579, -2205, 260, deco); group(g, 'dinkels', -1694, -2490, 220, dinkels);
  clearWall(g, -1177.4, -1816.1, -1215.5, -1852.6, 5, { doors: false }); group(g, 'lincolnarches', -1198, -1832, 300, arches);
  clear(g, -1536, -2507, 10, { doors: true }); group(g, 'ashlanddrum', -1534.6, -2508, 300, drum);
  clearWall(g, -1545.4, -2876.7, -1545.6, -2861.9, 4, { doors: false }); group(g, 'artis', -1542, -2868, 260, artis);
  group(g, 'zentemple', -1804, -2802, 180, (k) => { const p = k.wall(-1810.32, -2801.65, -1798.28, -2801.86); P.portal(p, { trim: P.CREAM, arch: 'flat', steps: 0.4, name: 'ZEN BUDDHIST TEMPLE' }); });
  corner(g);
  clear(g, -1769.6, -2783.6, 2); group(g, 'corneliabaptist', -1770, -2784, 160, (k) => P.parishSign(k.at(-1769.8, -2783.6, 0.8), { name: 'CORNELIA AVENUE', lines: ['BAPTIST CHURCH', '1709 W CORNELIA'] }));
  lakeviewwestRest(g);
}
