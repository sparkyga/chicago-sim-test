import type { Game } from '../game/game';
import { stand } from '../game/race/stand';
import { WATER } from './races/water';

/** Boat races, each with the place where it is entered. */
export function races(g: Game) {
  g.races.add(...WATER);
  stand(g, 'oval', { x: 2318, z: 789, a: -Math.PI / 2, jetty: 9.5 });
}
