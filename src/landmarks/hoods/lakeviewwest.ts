import type { Game } from '../../game/game';
import { clear, group } from '../exteriors/kit';
import { burley } from './lakeviewwest-burley';
import { bank, bindery, diner, library, market } from './lakeviewwest-lincoln';
import { luke } from './lakeviewwest-luke';

/** Lake View west of Southport Avenue: what is added by hand to schools, churches, parks and houses, see world/book/lakeviewwest.ts for the walls themselves. */
export function lakeviewwest(g: Game) {
  // Two buildings that are drawn whole: Burley School with its shelter, and the Church of St. Luke with its old school.
  clear(g, -1645, -2014, 6, { trees: false, furniture: false, buildings: true }); clear(g, -1644, -2070, 6, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-1682, -1993.5], [-1604, -1993.5], [-1604, -2018], [-1682, -2018]], { cars: false }); group(g, 'burley', -1643, -2012, 'chunk', burley);
  clear(g, -1396, -2225, 6, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-1424, -2196], [-1359, -2196], [-1359, -2262], [-1424, -2212]], { cars: false }); group(g, 'stluke', -1390, -2222, 'chunk', luke);
  // Smaller ones along the main streets, drawn whole as well.
  for (const [x, z] of [[-1671.6, -2466.2], [-1929.5, -2152], [-1698, -3787], [-1835, -2815], [-1723, -2258]]) clear(g, x, z, 5.5, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-1692, -2476], [-1671, -2436], [-1662, -2422], [-1659, -2424], [-1660, -2483], [-1664, -2483], [-1667, -2437], [-1686, -2476]], { cars: false }); group(g, 'uffendell', -1672, -2456, 'chunk', bank);
  g.world.clearing([[-1941, -2171], [-1918, -2171], [-1918, -2181], [-1941, -2181]], { cars: false }); group(g, 'bindery', -1929, -2160, 'chunk', bindery);
  g.world.clearing([[-1706, -3791], [-1688, -3791], [-1688, -3801], [-1706, -3801]], { furniture: false, cars: false }); group(g, 'dinergrill', -1698, -3787, 'chunk', diner);
  g.world.clearing([[-1862, -2816], [-1854, -2816], [-1846, -2800], [-1846, -2794], [-1862, -2794]], { furniture: false, cars: false }); group(g, 'paulinamarket', -1840, -2812, 'chunk', market);
  g.world.clearing([[-1743, -2274], [-1696, -2274], [-1696, -2284], [-1743, -2284]], { cars: false }); group(g, 'lincolnbelmont', -1720, -2262, 'chunk', library);
}
