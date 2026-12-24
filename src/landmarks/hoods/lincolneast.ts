import type { Game } from '../../game/game';
import { clear, clearWall, group, quarter } from '../exteriors/kit';
import { burlingPlace, palace } from './lincolneast-burling';
import { belden609, beldenCentre, cleveland2348, cobden } from './lincolneast-cobden';
import { bellinger, canopy, orchard, southTower } from './lincolneast-common';
import { stPauls } from './lincolneast-church';
import { greenhouse } from './lincolneast-greenhouse';
import { lots } from './lincolneast-lots';
import { education } from './lincolneast-depaul';
import { ground, playground, signs } from './lincolneast-park';
import { brighton, shakespeare } from './lincolneast-parkside';
import { reebie, reebieGround } from './lincolneast-reebie';
import { waller } from './lincolneast-school';
import { belden, lincoln, parker } from './lincolneast-schools';

/** Lincoln Park south of Fullerton Avenue, from Halsted Street to the park: what is added by hand to schools, churches, parks and houses, see world/book/lincolneast.ts for the walls themselves. */
export function lincolneast(g: Game) {
  g.world.cut(340, 160); clear(g, 330, 143, 9);
  group(g, 'waller', 340, 142, 'chunk', waller);
  g.world.cut(335, -531); clear(g, 316, -543, 7); clear(g, 313, -531, 6);
  group(g, 'stpauls', 335, -531, 'chunk', stPauls);
  reebieGround(g); group(g, 'reebie', 852, -510, 200, reebie);
  clear(g, 1007, -290, 9.5); clear(g, 422, -503, 6); clear(g, 405, -503.8, 2.2); clear(g, 440.9, -503.6, 1); clearWall(g, 363.37, -369.68, 385.09, -348.56, 5);
  group(g, 'parker', 1006, -290, 200, parker); group(g, 'lincolnschool', 422, -500, 200, lincoln); group(g, 'belden440', 770, -440, 170, belden);
  group(g, 'greenhouse', 374, -359, 200, greenhouse);
  // Lincoln Common: the tower and The Orchard show from afar, as the other towers do.
  g.world.cut(271, -480); g.world.cut(284, -557); group(g, 'commontower', 258, -490, 2400, southTower); group(g, 'orchardhouse', 284, -557, 1200, orchard);
  clear(g, 240, -522, 9); clear(g, 235.6, -517.3, 8); clear(g, 244.4, -526.7, 8); group(g, 'steeltrees', 240, -522, 260, canopy);
  g.world.cut(848, -90.7); clear(g, 836, -91.5, 5.5); group(g, 'bellinger', 846, -91, 'chunk', bellinger);
  g.world.cut(199.6, 327); clear(g, 216, 323, 8); group(g, 'burlingpalace', 200, 327, 'chunk', palace); group(g, 'burlingplace', 253, 703, 200, burlingPlace);
  g.world.cut(844.4, -431); clear(g, 868, -427, 5); clear(g, 844, -423.5, 5); group(g, 'cobden', 848, -435, 'chunk', cobden); group(g, 'beldencentre', 911, -455, 260, beldenCentre); group(g, 'belden609', 499, -400, 170, belden609); group(g, 'cleveland2348', 697, -607, 170, cleveland2348);
  g.world.cut(138.6, -371.4); clear(g, 122, -391, 6); group(g, 'education', 138, -371, 'chunk', education);
  group(g, 'shakespearehouse', 1088, -369, 260, shakespeare); clear(g, 1099.6, -513.6, 3.2); group(g, 'brighton', 1099, -513, 140, brighton);
  lots(g);
  // Oz Park: room for the castle, the swings and the signs.
  ground(g); clear(g, 369.5, -176.5, 10); clear(g, 374, -173, 9); clear(g, 350, -180.5, 6.5); for (const [x, z] of [[481, -196.6], [405, -190.6], [508.4, -70], [316, -193.6], [376.2, -189.8]]) clear(g, x, z, 2.4);
  quarter(g, 'ozpark', 420, -150, [['ozplay', 366, -177, 180, playground], ['ozsigns', 440, -140, 200, signs]]);
}
