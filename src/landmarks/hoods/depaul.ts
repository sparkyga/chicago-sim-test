import type { Game } from '../../game/game';
import { clear, group } from '../exteriors/kit';
import * as H from './depaul-church';

/** Sheffield and DePaul: what is added by hand to schools, churches, parks and houses, see world/book/depaul.ts for the walls themselves. */
export function depaul(g: Game) {
  const gone = { trees: false, furniture: false, buildings: true, doors: true };
  // Church and Byrne Hall are drawn whole. The mapped houses go: `clear` finds a house by the average of its corners.
  for (const [x, z] of [[-323.6, -246.3], [-356.6, -253.4]]) clear(g, x, z, 5, gone);
  group(g, 'stvincent', -323.65, -245, 'chunk', H.church); group(g, 'byrne', -366, -245, 'chunk', H.hall);
}
