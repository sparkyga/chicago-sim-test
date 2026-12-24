import type { Game } from '../../game/game';
import { clear, clearWall, group, quarter } from '../exteriors/kit';
import { josaphat, josaphatSchool } from './gooseisland-josaphat';
import { loft1315, ogdenYard, powerYard, wrigleyLantern, yard32 } from './gooseisland-river';
import { cloverPark, facets, fullerton1237, halstedStore, horween, liars, ludlow, southportLofts, webster1515, websterCinema, websterPlace } from './gooseisland-shops';
import { theatre } from './gooseisland-theatre';

/** Goose Island, the river and the Clybourn corridor: what is added by hand to schools, churches, parks and houses, see world/book/gooseisland.ts for the walls themselves. */
export function gooseisland(g: Game) {
  // The Theatre School is drawn whole, because its upper floors reach out over the lower ones.
  g.world.clearing([[-748, -569], [-746, -486], [-710, -487], [-712, -573]], { trees: false, furniture: false, cars: false, buildings: true });
  clear(g, -718, -580, 7, { furniture: false, cars: false });
  group(g, 'theatreschool', -729, -530, 'chunk', theatre);
  // Walls of the parish that are drawn anew: the rules leave them bare.
  const bare = { trees: false, furniture: false, cars: false, bare: true };
  g.world.clearing([[-1093, -422], [-1093, -388], [-1041, -388], [-1041, -393], [-1086, -393], [-1086, -418], [-1047, -418.6], [-1047, -422]], bare); g.world.clearing([[-1092, -371], [-1092, -350], [-1086, -350], [-1086, -371]], bare);
  clear(g, -1093.5, -404.5, 9, { trees: true }); clearWall(g, -1089.48, -370.56, -1088.67, -350.89, 3);
  quarter(g, 'josaphatparish', -1080, -390, [['josaphat', -1080, -405, 700, josaphat], ['josaphatschool', -1086, -352, 260, josaphatSchool]]);
  group(g, 'wrigleylantern', -586, 1241, 500, wrigleyLantern);
  group(g, 'loft1315', -536, 1603, 200, loft1315);
  // The survey took the belts and piles of the yard for a tower, and a wall of blocks for a shed. The river shows neither (photo of 2024).
  for (const [x, z, r] of [[82, 2492.5, 12], [-87.7, 2374, 9]]) { clear(g, x, z, r, { trees: false, furniture: false, buildings: true }); g.world.lowerFar([[x - r * 2, z - r * 2], [x - r * 2, z + r * 2], [x + r * 2, z + r * 2], [x + r * 2, z - r * 2]], 0.5, 6); }
  clear(g, 80, 2470, 34); clear(g, 30, 2460, 26); group(g, 'yard32', 60, 2460, 420, yard32);
  clear(g, -70, 2362, 30); clear(g, -40, 2400, 22); group(g, 'ogdenyard', -80, 2355, 350, ogdenYard);
  g.world.clearing([[-1419, -142], [-1361, -57], [-1337, -73], [-1332, -66], [-1316, -76.5], [-1373.5, -161], [-1398.5, -144.5], [-1404, -152]], { trees: false, furniture: false, cars: false, buildings: true });
  group(g, 'webster1515', -1368, -109, 'chunk', webster1515);
  const paint = (r: [number, number][]) => g.world.clearing(r, bare);
  paint([[-1378.6, -566], [-1362.8, -566], [-1362.8, -563], [-1378.6, -563]]); paint([[181, 2166], [198.6, 2166], [198.6, 2171], [181, 2171]]);
  clearWall(g, -1363.3, -564.8, -1378.1, -564.4, 4);
  quarter(g, 'fullertonwest', -1500, -560, [['facets', -1370, -566, 200, facets], ['liars', -1713, -558, 160, liars]]); group(g, 'halstedstore', 190, 2170, 450, halstedStore);
  clear(g, 189, 2180, 11); clear(g, -1713, -561, 5, { furniture: false }); clear(g, -537, 1603, 7, { furniture: false }); clear(g, -1405, -95, 7, { furniture: false });
  clearWall(g, -1119.5, -92.9, -1162.6, -134.9, 5, { furniture: false }); clear(g, -1116, -88, 7, { furniture: false }); paint([[-1165, -90], [-1117.5, -91], [-1160, -137], [-1163, -133.5], [-1122.5, -94.5], [-1165, -93.5]]);
  quarter(g, 'websterplace', -1190, -120, [['websterplace', -1150, -108, 420, websterPlace], ['webstercinema', -1270, -169, 200, websterCinema]]);
  g.world.clearing([[-1131, -254.5], [-1108.5, -254.5], [-1108.5, -241], [-1131, -241]], { cars: false }); g.world.clearing([[-1142, -230], [-1122, -230], [-1122, -220], [-1142, -220]], { cars: false }); clear(g, -1136.5, -240.5, 3.6); clear(g, -1108.2, -240, 2);
  group(g, 'cloverpark', -1125, -237, 180, cloverPark);
  paint([[-918, 141], [-913.5, 164.5], [-845.3, 231], [-814.5, 199.8], [-896.9, 119.5]]); clearWall(g, -816.3, 199.8, -896.9, 121.3, 2.5, { furniture: false, trees: false });
  group(g, 'ludlow', -864, 176, 320, ludlow);
  paint([[-1082, -3], [-1080.4, 67.8], [-1064.6, 83], [-1053.2, 72], [-1053.4, 55.3], [-1039, 55.4], [-1039.3, 27], [-1059.5, -3.5]]);
  clear(g, -1476, 183, 8, { furniture: false }); clear(g, -1070, 82, 9, { furniture: false });
  group(g, 'southportlofts', -1066, 40, 300, southportLofts); group(g, 'horween', -1470, 178, 160, horween);
  // Drawn whole: its glass stands back behind a free frame.
  g.world.clearing([[-891, -573.5], [-890, -538], [-753, -541], [-753.5, -576.5]], { trees: false, furniture: false, cars: false, buildings: true });
  group(g, 'fullerton1237', -822, -560, 'chunk', fullerton1237);
  g.world.clearing([[-165, 2110], [-211, 2175], [-324, 2146], [-423, 2107], [-462, 2064], [-373, 2018], [-318, 2092], [-184, 2104]], { furniture: false, cars: false });
  group(g, 'poweryard', -300, 2115, 380, powerYard);
}
