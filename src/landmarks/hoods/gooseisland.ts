import { CLYBOURN } from './clybourn-fronts';
import { CLYBOURN_NORTH } from './clybourn-north';
import { fronts } from './photo-kit';
import type { Game } from '../../game/game';
import { clear, clearWall, group, quarter } from '../exteriors/kit';
import { bank2163, center, commons, cornerStore, dining, foundry, furniture, furniture2111, midtown, rugCorner, stripes, wedge } from './gooseisland-clybourn';
import { CONCORD, concord } from './gooseisland-concord';
import { josaphat, josaphatSchool } from './gooseisland-josaphat';
import { lot2240 } from './gooseisland-pointe';
import { loft1315, ogdenYard, powerYard, wrigleyLantern, yard32 } from './gooseisland-river';
import { cloverPark, facets, fullerton1237, halstedStore, horween, liars, ludlow, southportLofts, webster1515, websterCinema, websterPlace } from './gooseisland-shops';
import { pit, pointe, pointeFence, pointeYard } from './gooseisland-pointe';
import { bankCorner, beldenCorner, shutters, westSide, wing } from './gooseisland-southport';
import { halls } from './halls';
import { ISLAND } from './halls-island';
import { ROWS } from './halls-rows';
import { MARKETS } from './halls-stores';
import { clybournRow } from './gooseisland-row';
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
  // The lots of the works, of the scrap yard and of the city's trucks were wooded in 2017. The aerial photo of 2025 shows bare ground; trees are left only along the river.
  for (const r of [[[-885, 392], [-853, 377], [-797, 389], [-749, 341], [-664, 422], [-704, 460], [-594, 638], [-626, 655], [-640, 636], [-672, 590], [-742, 510], [-800, 455], [-870, 402]], [[-1145, 342], [-905, 337], [-905, 368], [-960, 376], [-1045, 424], [-1090, 449], [-1135, 437]],
    [[-1062, 530], [-1036, 522], [-984, 497], [-944, 472], [-880, 506], [-798, 566], [-722, 660], [-722, 690], [-712, 703], [-736, 717], [-748, 728], [-872, 795], [-953, 650], [-988, 662], [-1030, 586], [-1043, 592], [-1062, 550]]] as [number, number][][]) g.world.clearing(r, { furniture: false, cars: false });
  // The yard beside the works at the point. The works itself stands, with holes in its roof (survey of 2022, aerial photo of 2025).
  g.world.clearing([[-58, 2238], [-36, 2203], [98, 2283], [80, 2335], [46, 2328], [36, 2317], [-4, 2283], [-40, 2253]], { furniture: false, cars: false });
  // A metal finisher at Greenview, torn down in 2025 for a new house.
  g.world.clearing([[-1347.5, -261], [-1333, -253.5], [-1310, -277.5], [-1321.5, -288.5]], { cars: false, buildings: true, plants: true }); g.world.lowerFar([[-1352, -262], [-1333, -248], [-1305, -277], [-1321, -293]], 0.5, 6); group(g, 'lot2240', -1328.5, -270.5, 180, lot2240);
  // Clybourn on foot, from Webster to Cortland: no trees right before the signs, nothing on the walls but what is made here.
  for (const [ax, az, bx, bz, d] of [[-1082.88, -101.78, -1083.86, -87, 4], [-1081.44, -85.14, -1075.6, -79.45, 4], [-1046.82, -23.8, -1080.25, -55.62, 3], [-1102.57, -67.46, -1139.24, -66.95, 9], [-1102.4, -55.44, -1102.57, -67.46, 6], [-1127.27, -129.88, -1104.22, -129.72, 5], [-1075.6, -79.45, -1054.01, -58.61, 4], [-1054.01, -58.61, -1033.12, -79.94, 3], [-1016.8, -23.42, -981.26, 11.01, 3], [-969.61, 21.62, -934.53, 56.19, 3], [-946.47, 101.97, -1024.22, 26.97, 3], [-1010.07, 12.15, -1025.2, -2.45, 3], [-775.96, 180.89, -791.17, 196.48, 5], [-791.17, 196.48, -761.65, 225.42, 3], [-775.57, 297.87, -834.36, 241.49, 3], [-1029.12, -6.91, -1045.92, -22.88, 3], [-1081.63, -55.17, -1080.33, -7.16, 3], [-934.53, 56.19, -930.38, 52.1, 2], [-911.26, 62.16, -889.94, 82.75, 3], [-886.39, 78.36, -821.97, 140.75, 3], [-825.96, 144.83, -804.79, 165.27, 3], [-1024.22, 26.97, -1010.07, 12.15, 3], [-834.36, 241.49, -849.52, 257.27, 3], [-1104.22, -129.72, -1104.15, -138.86, 3], [-1080.25, -55.62, -1081.63, -55.17, 7]]) { clearWall(g, ax, az, bx, bz, d, { furniture: false }); const l = Math.hypot(bx - ax, bz - az), nx = (-(bz - az) / l) * 1.2, nz = ((bx - ax) / l) * 1.2; paint([[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]]); }
  clear(g, -1100, -114, 14, { furniture: false });
  quarter(g, 'clybournwest', -1075, -70, [['rugcorner', -1078, -90, 260, rugCorner], ['wedge', -1065, -35, 240, wedge], ['midtownauto', -1118, -66, 240, midtown], ['cornerstore', -1112, -128, 220, cornerStore], ['bank2163', -1058, -72, 220, bank2163]]);
  quarter(g, 'clybourneast', -960, 40, [['stripes', -1000, -8, 220, stripes], ['furniture2111', -952, 38, 220, furniture2111], ['foundry', -985, 58, 240, foundry], ['dining', -1038, -14, 200, dining]]);
  quarter(g, 'clybournsouth', -830, 170, [['clybourncenter', -855, 105, 240, center], ['furniture', -775, 205, 220, furniture], ['clybourncommons', -812, 268, 220, commons]]);
  // Clybourn north of Webster: the row with the pizza house, and the flats of 2022.
  for (const [ax, az, bx, bz] of [[-1255.77, -252.85, -1250.78, -247.94], [-1245.04, -242.26, -1239.44, -237.04], [-1238.38, -236.2, -1228.54, -226.7], [-1228.45, -226.5, -1223.55, -221.9], [-1222.96, -221.65, -1218.27, -216.74], [-1217.97, -215.98, -1212.22, -210.14]]) { const l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l; clearWall(g, ax, az, bx, bz, 3, { furniture: false }); paint([[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]]); }
  fronts(g, [...CLYBOURN, ...CLYBOURN_NORTH]);
  group(g, 'clybournrow', -1225, -225, 260, clybournRow);
  // Southport up to Belden: fronts that carry something of their own.
  for (const [ax, az, bx, bz] of [[-1088.42, -311.87, -1088.62, -305.32], [-1088.67, -351, -1088.81, -320.26], [-1109.51, -362.34, -1109.6, -370.27], [-1112.67, -347.58, -1112.77, -354.44], [-1112.42, -340.27, -1112.52, -346.96], [-1108.19, -317.67, -1108.28, -324.53], [-1112.36, -309.63, -1112.77, -316.34]]) paint([[ax - 1.2, az], [ax + 1.2, az], [bx + 1.2, bz], [bx - 1.2, bz]]);
  quarter(g, 'gi-southport', -1100, -330, [['shutters2239', -1088, -308, 160, shutters], ['josaphatwing', -1088, -332, 220, wing], ['beldencorner', -1110, -366, 220, beldenCorner], ['southportwest', -1110, -332, 180, westSide]]);
  for (const [ax, az, bx, bz] of [[-1116.56, -590.3, -1116.92, -618.28], [-1130.4, -590.14, -1116.56, -590.3], [-1130.93, -607.66, -1130.4, -590.14]]) { const l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l; paint([[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]]); }
  group(g, 'bankfullerton', -1122, -604, 240, bankCorner);
  // The only house of Lincoln Yards, drawn whole: balconies and a glass box reach out over its ground floor.
  g.world.clearing([[-790, 776], [-770, 815], [-687, 768], [-698, 748], [-687, 742], [-697, 725]], { trees: false, furniture: false, cars: false, buildings: true });
  clear(g, -690, 748, 13, { furniture: false }); clearWall(g, -771.09, 809.22, -693.38, 765.45, 6, { furniture: false }); clearWall(g, -700.97, 730.2, -784.93, 775.81, 3, { furniture: false });
  // The first tower on the point of the island, being built: no trees where the ground is open, and only its own fence.
  g.world.clearing([[186, 2230], [189, 2360], [262, 2352], [290, 2240], [296, 2227]], { cars: false }); g.world.clearing([[179, 2222], [186, 2424], [366, 2442], [385, 2416], [304, 2218]], { trees: false, furniture: false, cars: false, plants: true }); g.world.lower([188.5, 2234.5, 288, 2341], pit);
  group(g, 'pointe', 207, 2262, 900, pointe); quarter(g, 'pointeyards', 230, 2300, [['pointeyard', 255, 2300, 260, pointeYard], ['pointefence', 200, 2290, 260, pointeFence]]);
  group(g, 'concord1229', CENTER[0], CENTER[1], 'chunk', concord);
  halls(g, [...ISLAND, ...MARKETS, ...ROWS]);
}
const CENTER = [CONCORD.reduce((s, q) => s + q[0], 0) / CONCORD.length, 770];
