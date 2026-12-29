import type { Game } from '../../game/game';
import { clear, group, type Kit } from '../exteriors/kit';
import * as A from './lincolnwest-attics';
import * as C from './lincolnwest-corners';
import { churches } from './lincolnwest-church';
import { parks } from './lincolnwest-park';
import { stores } from './lincolnwest-stores';

/** Lincoln Park south of Fullerton Avenue, west of Halsted Street: what is added by hand to schools, churches, parks and houses, see world/book/lincolnwest.ts for the walls themselves. */
export function lincolnwest(g: Game) {
  churches(g); parks(g); stores(g);
  // No street tree right in front of the turrets.
  for (const [x, z] of [[-370, 205], [-673, 210], [-170, 214], [-150, 214], [-591, 208], [28, 211], [-188, 201], [-168, 201], [-72, 199], [-180, -203], [108, -8], [-133, 214], [80, 197], [117, 152], [-107, 212], [-386, 219], [-588, -382], [-272, 0], [-262, 214], [-184, 213], [-575, 210], [-290, 203], [-317, 206], [-489, 209], [-453, 219], [-85, 211], [-149, 716], [-206, 211], [-157, 706], [-149, 709]]) clear(g, x, z, 6.5, { furniture: false });
  clear(g, -153, 710.5, 5, { plants: true });
  group(g, 'lw:racine', -666, 206, 320, C.n1170); group(g, 'lw:clifton', -598, 190, 300, C.n2000); group(g, 'lw:belden', -582, -362, 300, C.n1125); group(g, 'lw:seminary', -456, 392, 280, C.n1920);
  group(g, 'lw:kenmore', -369, 198, 320, C.n1024); group(g, 'lw:sheffield', -262, 220, 260, C.pediments); group(g, 'lw:bissell', -200, 197, 320, C.bissell); group(g, 'lw:lindau', -150, 218, 320, C.lindau); group(g, 'lw:aldine', -112, 217, 300, C.aldine);
  group(g, 'lw:fremont', -48, 194, 300, C.fremont); group(g, 'lw:dayton', 57, 204, 300, C.dayton); group(g, 'lw:halsted', 108, 158, 300, C.halsted); group(g, 'lw:bank', 105, 220, 300, C.bank); group(g, 'lw:dickens', 104, -12, 300, C.dickens);
  group(g, 'lw:row', -273, -6, 240, C.rowhouse); group(g, 'lw:flame', -261, -208, 240, C.flame); group(g, 'lw:webster', -172, -207, 280, C.n922);
  group(g, 'lw:bissellrow', -202, -34, 220, C.bissellRow); group(g, 'lw:bissellrow2', -203, -102, 220, C.bissellRow2); group(g, 'lw:signal', -230, 164, 320, C.signal); group(g, 'lw:clifton2', -564, 204, 300, C.n1134); group(g, 'lw:bissell2', -194, 224, 300, C.n935);
  group(g, 'lw:seminary2', -476, 214, 320, C.seminary); group(g, 'lw:n901', -91, 216, 300, C.n901); group(g, 'lw:cottage', -62, 358, 220, C.cottage); g.world.clearing([[-66.5, 353.5], [-60.2, 353.5], [-60.2, 363], [-66.5, 363]], { cars: false, doors: true });
  group(g, 'lw:row2149', -478, -160, 220, C.row2149); g.world.clearing([[-485, -181], [-479.5, -181], [-479, -139], [-485, -139]], { cars: false, trees: false, doors: true }); group(g, 'lw:tapas', 111, 113, 220, C.tapas); group(g, 'lw:veranda', 63, 193, 220, C.veranda); g.world.clearing([[55, 190.8], [70.5, 190.8], [70.5, 196.2], [55, 196.2]], { cars: false, doors: true, plants: true }); group(g, 'lw:horseshoes', -4, -290, 220, C.horseshoes); clear(g, 1, -290, 4, { furniture: false, doors: true }); group(g, 'lw:n939', -206, 217, 300, C.n939); group(g, 'lw:willow', -160, 717, 280, C.willow); group(g, 'lw:clybourn2', -408, 594, 400, C.clybourn); group(g, 'lw:crown', -546, 206, 240, C.crown); group(g, 'lw:sheffield2', -304, 196, 300, C.sheffield); g.world.clearing([[-54.5, 960], [2, 960], [2, 1004], [-54.5, 1004]], { trees: false, furniture: false, cars: false, buildings: true, doors: true }); group(g, 'lw:store', -30, 984, 'chunk', C.store);
  g.world.clearing([[-202.4, -2], [-198.2, -2], [-198.2, -132.5], [-204.6, -132.5]], { cars: false, doors: true });
  for (const [x, z, a] of [[37.1, 247.6, -1], [-168.5, 58, -1], [-502, -123.4, 1], [-502, -114.7, 1], [-77.8, -273.7, -1], [30.2, -72.5, -1], [-74, -69.9, -1], [1.6, -72.9, 1]]) g.world.clearing([[x - 1.5 * a, z - 3.2], [x + 3.4 * a, z - 3.2], [x + 3.4 * a, z + 3.2], [x - 1.5 * a, z + 3.2]], { cars: false, doors: true });
  // The wire fence of the works on Marcey stood a hand's breadth before its own walls and doors, and out on the walk at the corner.
  g.world.clearing([[-668.6, 472.6], [-634.6, 447], [-541.7, 561.6], [-543.4, 596.2], [-514, 598.6], [-513.5, 613], [-563.6, 641.4], [-590.2, 598.6], [-586, 589.4], [-605.2, 574.6]], { cars: false, trees: false, furniture: false, plants: true });
  // Two lots that are empty on the map have been built on: 1907 and 1910 N Dayton.
  g.world.clearing([[40, 412.3], [61, 412.3], [61, 420], [40, 420]], { cars: false }); g.world.clearing([[-4, 397.7], [17, 397.7], [17, 405.2], [-4, 405.2]], { cars: false });
  g.world.clearing([[-72.4, -58.2], [-57, -58.2], [-57, -51.8], [-72.4, -51.8]], { cars: false }); // 2117 N Fremont was a foot of three metres when the laser came by
  group(g, 'lw:gardens', -185, 382, 160, A.gardens);
  g.world.clearing([[-115, 247.3], [-90, 247.3], [-90, 271.4], [-115, 271.4]], { cars: false, buildings: true, doors: true }); // the houses of 1954 to 1962 N Fremont are gone
  group(g, 'lw:rounds', 38, 350, 240, A.rounds);
  group(g, 'lw:c2112', -600, -35, 200, A.clifton2112); group(g, 'lw:c2150', -602, -176, 300, A.clifton2150); clear(g, -598, -180, 6, { furniture: false });
  group(g, 'lw:s2032', -497, 107, 200, A.seminary2032); group(g, 'lw:sites', -488, -94, 200, A.sites); group(g, 'lw:s2045', -474, 57, 220, A.seminary2045); for (const z of [39.6, 47.1, 54.5, 62, 76.4]) g.world.clearing([[-475.6, z - 1], [-471.4, z - 1], [-471.4, z + 1], [-475.6, z + 1]], { cars: false, plants: true }); for (const [x0, x1, z0, z1] of [[-474, -451, -59.2, -51.4], [-523, -503.4, -136.2, -128.7]]) g.world.clearing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { cars: false, buildings: true, doors: true, plants: true });
  for (const [x0, x1, z0, z1] of [[-371, -349, 119.5, 126.1], [-372.6, -351, 42.6, 50.2]]) g.world.clearing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { cars: false, buildings: true, doors: true, plants: true }); // 2025 and 2051 N Kenmore
  group(g, 'lw:c1800', -350, 700, 400, A.clybourn1800); g.world.clearing([[-296, 699.5], [-314.5, 681.5], [-320.5, 688], [-319.5, 704], [-308.5, 712.5]], { cars: false, trees: false, buildings: true, doors: true });
  // Third storeys of slate and metal on the houses built since about 2005.
  for (const [id, x, z, f] of [['fremont18', -70, 570, A.fremont18], ['fremont19', -86, 383, A.fremont19], ['fremont20', -95, 84, A.fremont20], ['clifton', -597, 136, A.clifton], ['clifton21', -575, -106, A.clifton21], ['bissell18', -158, 611, A.bissell18], ['bissell20', -167, 58, A.bissell20],
    ['dayton19', 28, 315, A.dayton19], ['dayton17', 25, 782, A.dayton17], ['kenmore21', -400, -34, A.kenmore21], ['seminary21', -502, -123, A.seminary21], ['dayton19b', 28, 393, A.dayton19b], ['dayton21', 30, -72, A.dayton21], ['fremont21', -72, -82, A.fremont21], ['kenmore21b', -400, -87, A.kenmore21b], ['clifton2', -585, 5, A.clifton2], ['fremont20b', -69, 25, A.fremont20b], ['dayton19c', 39, 383, A.dayton19c], ['seminary21b', -501, -70, A.seminary21b], ['kenmore21c', -401, -99, A.kenmore21c], ['kenmore21d', -374, -102, A.kenmore21d], ['fremont19b', -58, 410, A.fremont19b], ['fremont21b', -70, -64, A.fremont21b]] as [string, number, number, (k: Kit) => void][]) group(g, `lw:attic-${id}`, x, z, 260, f);
  for (const [id, x, z, f] of A.flats) group(g, `lw:front-${id}`, x, z, 200, f);
}
