import type { Game } from '../../game/game';
import { clear, clearWall, group, quarter } from '../exteriors/kit';
import { josaphat, josaphatSchool } from './gooseisland-josaphat';
import { loft1315, ogdenYard, wrigleyLantern, yard32 } from './gooseisland-river';
import { facets, halstedStore, liars, webster1515 } from './gooseisland-shops';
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
  g.world.clearing([[-1419, -142], [-1361, -57], [-1337, -73], [-1332, -66], [-1316, -76.5], [-1373.5, -161], [-1398.5, -144.5], [-1404, -152]], { trees: false, furniture: false, cars: false, buildings: true });
  group(g, 'webster1515', -1368, -109, 'chunk', webster1515);
  const paint = (r: [number, number][]) => g.world.clearing(r, bare);
  paint([[-1378.6, -566], [-1362.8, -566], [-1362.8, -563], [-1378.6, -563]]); paint([[181, 2166], [198.6, 2166], [198.6, 2171], [181, 2171]]);
  clearWall(g, -1363.3, -564.8, -1378.1, -564.4, 4);
  quarter(g, 'fullertonwest', -1500, -560, [['facets', -1370, -566, 200, facets], ['liars', -1713, -558, 160, liars]]); group(g, 'halstedstore', 190, 2170, 450, halstedStore);
  clear(g, 189, 2180, 11); clear(g, -1713, -561, 5, { furniture: false }); clear(g, -537, 1603, 7, { furniture: false }); clear(g, -1405, -95, 7, { furniture: false });
}
