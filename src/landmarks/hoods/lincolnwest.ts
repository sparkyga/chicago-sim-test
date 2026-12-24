import type { Game } from '../../game/game';
import { clear, group } from '../exteriors/kit';
import * as C from './lincolnwest-corners';
import { churches } from './lincolnwest-church';
import { parks } from './lincolnwest-park';

/** Lincoln Park south of Fullerton Avenue, west of Halsted Street: what is added by hand to schools, churches, parks and houses, see world/book/lincolnwest.ts for the walls themselves. */
export function lincolnwest(g: Game) {
  churches(g); parks(g);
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
}
