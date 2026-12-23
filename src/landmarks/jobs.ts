import type { Game } from '../game/game';
import { buoys } from './jobs/buoys';
import { dibs } from './jobs/dibs';
import { rings } from './jobs/rings';
import { shelve } from './jobs/run';
import { sprint } from './jobs/sprint';
import { trail } from './jobs/trail';

/** Quests that need nobody else: five small jobs around the city, each with a sign where it starts. */
export function jobs(g: Game) {
  trail(g);
  dibs(g);
  buoys(g);
  rings(g);
  sprint(g);
  for (const id of ['trail606', 'buoys', 'rings', 'sprint']) shelve(g, id);
}
