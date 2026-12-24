import type { Game } from '../game/game';
import { stand } from '../game/race/stand';
import { AIR } from './races/air';
import GHOSTS from './races/airghosts.json';
import { WATER } from './races/water';

/** Races on the water and in the air, each with the place where it is entered. */
export function races(g: Game) {
  g.races.add(...WATER, ...AIR);
  Object.assign(g.races.gold, GHOSTS);
  stand(g, 'oval', { x: 2318, z: 789, a: -Math.PI / 2, jetty: 9.5 });
}
