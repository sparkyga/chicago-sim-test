import type { Game } from '../../game/game';
import { parks } from './southport-parks';
import { schools } from './southport-schools';

/** Southport Corridor and Roscoe Village: what is added by hand to schools, churches, parks and houses, see world/book/southport.ts for the walls themselves. */
export function southport(g: Game) {
  schools(g); parks(g);
}
