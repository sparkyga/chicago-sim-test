import type { Game } from '../../game/game';
import { clear, group } from '../exteriors/kit';
import { burley } from './lakeviewwest-burley';
import { luke } from './lakeviewwest-luke';

/** Lake View west of Southport Avenue: what is added by hand to schools, churches, parks and houses, see world/book/lakeviewwest.ts for the walls themselves. */
export function lakeviewwest(g: Game) {
  // Two buildings that are drawn whole: Burley School with its shelter, and the Church of St. Luke with its old school.
  clear(g, -1645, -2014, 6, { trees: false, furniture: false, buildings: true }); clear(g, -1644, -2070, 6, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-1682, -1993.5], [-1604, -1993.5], [-1604, -2018], [-1682, -2018]], { cars: false }); group(g, 'burley', -1643, -2012, 'chunk', burley);
  clear(g, -1396, -2225, 6, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-1424, -2196], [-1359, -2196], [-1359, -2262], [-1424, -2212]], { cars: false }); group(g, 'stluke', -1390, -2222, 'chunk', luke);
}
