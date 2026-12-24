import type { Game } from '../../game/game';
import { clear, clearWall, group } from '../exteriors/kit';
import { lutheran, stPaul } from './wickerpark-churches';
import { deDiego } from './wickerpark-schools';

/** Wicker Park: what is added by hand to schools, churches, parks and houses, see world/book/wickerpark.ts for the walls themselves. */
export function wickerpark(g: Game) {
  const whole = { trees: false, furniture: false, cars: false, buildings: true, doors: true };
  clear(g, -2501.5, 1284.5, 8, whole); clearWall(g, -2490, 1297.4, -2490, 1277.8, 4); clearWall(g, -2519, 1296.3, -2496, 1296.3, 3, { furniture: false }); group(g, 'wplutheran', -2503, 1286, 'chunk', lutheran);
  clear(g, -2740, 1092.6, 6, whole); clearWall(g, -2731.8, 1077.5, -2752.2, 1078, 4, { furniture: false }); group(g, 'stpaulnorth', -2742, 1090, 'chunk', stPaul);
  clear(g, -2954, 1576, 12, whole); clearWall(g, -2968.6, 1487, -2966, 1610, 4.5, { furniture: false }); group(g, 'dediego', -2956, 1560, 'chunk', deDiego);
}
