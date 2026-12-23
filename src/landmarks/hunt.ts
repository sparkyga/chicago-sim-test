import type { Game } from '../game/game';
import { beach } from './hunt/beach';
import { door } from './hunt/door';
import { hamlin } from './hunt/hamlin';
import { tidy } from './hunt/keys';
import { walsh } from './hunt/walsh';

/** Three old keys and one small door. Nothing on the map gives them away. */
export function hunt(g: Game) {
  tidy(g);
  beach(g);
  hamlin(g);
  walsh(g);
  door(g);
}
