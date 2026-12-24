import type { Game } from '../../game/game';
import { clear, clearWall, group, quarter } from '../exteriors/kit';
import { josaphat, josaphatSchool } from './gooseisland-josaphat';
import { loft1315, ogdenYard, wrigleyLantern, yard32 } from './gooseisland-river';
import { theatre } from './gooseisland-theatre';

/** Goose Island, the river and the Clybourn corridor: what is added by hand to schools, churches, parks and houses, see world/book/gooseisland.ts for the walls themselves. */
export function gooseisland(g: Game) {
  // The Theatre School is drawn whole, because its upper floors reach out over the lower ones.
  g.world.clearing([[-748, -569], [-746, -486], [-710, -487], [-712, -573]], { trees: false, furniture: false, cars: false, buildings: true });
  group(g, 'theatreschool', -729, -530, 'chunk', theatre);
  // Walls of the parish that are drawn anew: the rules leave them bare.
  const bare = { trees: false, furniture: false, cars: false, bare: true };
  g.world.clearing([[-1093, -422], [-1093, -388], [-1041, -388], [-1041, -393], [-1086, -393], [-1086, -418], [-1047, -418.6], [-1047, -422]], bare); g.world.clearing([[-1092, -371], [-1092, -350], [-1086, -350], [-1086, -371]], bare);
  clear(g, -1093.5, -404.5, 9, { trees: true }); clearWall(g, -1089.48, -370.56, -1088.67, -350.89, 3);
  quarter(g, 'josaphatparish', -1080, -390, [['josaphat', -1080, -405, 700, josaphat], ['josaphatschool', -1086, -352, 260, josaphatSchool]]);
  group(g, 'wrigleylantern', -586, 1241, 500, wrigleyLantern);
  group(g, 'loft1315', -536, 1603, 200, loft1315);
  clear(g, 80, 2470, 34); clear(g, 30, 2460, 26); group(g, 'yard32', 60, 2460, 420, yard32);
  clear(g, -70, 2362, 30); clear(g, -40, 2400, 22); group(g, 'ogdenyard', -80, 2355, 350, ogdenYard);
}
