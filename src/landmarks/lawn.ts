import type { Game } from '../game/game';
import { bags } from './lawn/bags';
import { minigolf } from './lawn/golf';
import { Kit } from './lawn/kit';
import { range } from './lawn/range';
import { stones } from './lawn/stones';

/** Bags, mini golf, a driving range and stones to skip. */
export function lawn(g: Game) {
  const kit = new Kit(g);
  bags(g, kit);
  minigolf(g, kit);
  range(g, kit);
  stones(g, kit);
}
