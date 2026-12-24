import type { Game } from '../../game/game';
import { benedict } from './northcenter-benedict';

/** North Center: what is added by hand to schools, churches, parks and houses, see world/book/northcenter.ts for the walls themselves. */
export function northcenter(g: Game) {
  benedict(g);
}
