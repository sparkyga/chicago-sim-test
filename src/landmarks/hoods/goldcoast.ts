import type { Game } from '../../game/game';
import { quarter } from '../exteriors/kit';
import * as A from './goldcoast-astor';

/** Gold Coast: what is added by hand to schools, churches, parks and houses, see world/book/goldcoast.ts for the walls themselves. */
export function goldcoast(g: Game) {
  quarter(g, 'gc-astor', 1865, 1450, [
    ['gc-astor1240', 1880, 1628, 230, A.astor1240, A.astor1242, A.astor1244, A.astor1246, A.astor1250],
  ]);
}
