import type { Game } from '../../game/game';
import { group } from '../exteriors/kit';
import { crilly } from './oldtown-crilly';
import { corner172, goldgarden, studio309 } from './oldtown-triangle';
import { temple } from './oldtown-temple';
import { burton, glunz } from './oldtown-south';

/** Old Town: what is added by hand to schools, churches, parks and houses, see world/book/oldtown.ts for the walls themselves. */
export function oldtown(g: Game) {
  group(g, 'crilly', 1172, 752, 210, crilly);
  group(g, 'eugenie', 1240, 790, 210, corner172);
  group(g, 'eugeniewest', 1065, 807, 170, studio309);
  group(g, 'wellsyards', 1248, 668, 170, goldgarden);
  group(g, 'mbtemple', 837, 612, 260, temple);
  group(g, 'burton', 1352, 1214, 180, burton);
  group(g, 'glunz', 1275, 1768, 170, glunz);
}
