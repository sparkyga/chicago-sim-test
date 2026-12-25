import type { Game } from '../game/game';
import { festive } from './street/festive';
import { StreetLife } from './street/life';

/** Moving traffic and a few people on the sidewalks. */
export function street(g: Game) {
  const life = new StreetLife(g);
  g.each.push((dt) => life.update(dt));
  festive(g);
  Object.assign(g, { street: life }); // for tests and the console
}
