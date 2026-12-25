import type { Game } from '../../game/game';
import { blocks } from './diversey-blocks';
import { lakewood } from './diversey-lakewood';
import { lincoln } from './diversey-lincoln';
import { more } from './diversey-more';
import { places } from './diversey-places';
import { rows } from './diversey-rows';
import { wellington } from './diversey-wellington';
import { wrightwood } from './diversey-wrightwood';

/** Diversey, Wrightwood, Barry, Wellington, Fullerton and Lincoln Avenue between Western and Halsted: what is built by hand there. The pages are in world/book/diversey.ts. */
export function diversey(g: Game) {
  wrightwood(g); wellington(g); lakewood(g); lincoln(g); places(g); blocks(g); more(g); rows(g);
}
