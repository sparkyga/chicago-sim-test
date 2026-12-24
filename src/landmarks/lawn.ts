import type { Game } from '../game/game';
import { bags } from './lawn/bags';
import { deckgolf } from './lawn/deckgolf';
import { flatiron } from './lawn/flatiron';
import { minigolf } from './lawn/golf';
import { Kit } from './lawn/kit';
import { ninth } from './lawn/ninth';
import { range } from './lawn/range';
import { stones } from './lawn/stones';
import { upperdeck } from './lawn/upperdeck';

/** Bags, mini golf, a driving range and stones to skip. */
export function lawn(g: Game) {
  const kit = new Kit(g);
  bags(g, kit);
  minigolf(g, kit);
  flatiron(g, kit);
  deckgolf(g, kit);
  range(g, kit);
  upperdeck(g, kit);
  ninth(g, kit);
  stones(g, kit);
}
