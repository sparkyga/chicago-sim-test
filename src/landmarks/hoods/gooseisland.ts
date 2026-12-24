import type { Game } from '../../game/game';
import { clear, group } from '../exteriors/kit';
import { josaphat } from './gooseisland-josaphat';
import { theatre } from './gooseisland-theatre';

/** Goose Island, the river and the Clybourn corridor: what is added by hand to schools, churches, parks and houses, see world/book/gooseisland.ts for the walls themselves. */
export function gooseisland(g: Game) {
  clear(g, -1093.5, -404.5, 9, { trees: true });
  // The Theatre School is drawn whole, because its upper floors reach out over the lower ones.
  g.world.clearing([[-735, -540], [-720, -540], [-720, -520], [-735, -520]], { trees: false, furniture: false, cars: false, buildings: true });
  group(g, 'theatreschool', -729, -530, 'chunk', theatre);
  group(g, 'josaphat', -1080, -405, 700, josaphat);
}
