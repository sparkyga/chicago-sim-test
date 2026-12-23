import type { Game } from '../game/game';
import { StreetLife } from './street/life';

/** Moving traffic and a few people on the sidewalks. */
export function street(g: Game) {
  const life = new StreetLife(g);
  g.each.push((dt) => life.update(dt));
  Object.assign(g, { street: life }); // for tests and the console
}
