import type { Game } from '../../game/game';
import { lakewood } from './diversey-lakewood';
import { lincoln } from './diversey-lincoln';
import { places } from './diversey-places';
import { wellington } from './diversey-wellington';
import { wrightwood } from './diversey-wrightwood';

/** Diversey, Wrightwood, Barry, Wellington, Fullerton and Lincoln Avenue between Western and Halsted: what is built by hand there. The pages are in world/book/diversey.ts. */
export function diversey(g: Game) {
  wrightwood(g); wellington(g); lakewood(g); lincoln(g); places(g);
}
