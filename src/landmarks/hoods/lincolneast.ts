import type { Game } from '../../game/game';
import { clear, group } from '../exteriors/kit';
import { stPauls } from './lincolneast-church';
import { reebie, reebieGround } from './lincolneast-reebie';
import { waller } from './lincolneast-school';

/** Lincoln Park south of Fullerton Avenue, from Halsted Street to the park: what is added by hand to schools, churches, parks and houses, see world/book/lincolneast.ts for the walls themselves. */
export function lincolneast(g: Game) {
  g.world.cut(340, 160); clear(g, 330, 143, 9);
  group(g, 'waller', 340, 142, 'chunk', waller);
  g.world.cut(335, -531); clear(g, 316, -543, 7); clear(g, 313, -531, 6);
  group(g, 'stpauls', 335, -531, 'chunk', stPauls);
  reebieGround(g); group(g, 'reebie', 852, -510, 200, reebie);
}
