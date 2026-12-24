import type { Game } from '../../game/game';
import { vacate } from '../exteriors/house';
import { group } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import * as S from './westtown-schools';
import { PULASKI, pulaskiHouse } from './westtown-pulaski';

/** West Town: what is added by hand to schools, churches, parks and houses, see world/book/westtown.ts for the walls themselves. */
export function westtown(g: Game) {
  /** Take a mapped building away that is drawn whole here. */
  const gone = (ring: XZ[]) => vacate(g, ring, [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length]);
  gone(PULASKI); group(g, 'pulaskihouse', -1105, 1474, 'chunk', pulaskiHouse);
  gone(S.TRINITY); group(g, 'trinityhigh', -1182, 1880, 'chunk', S.trinityHigh);
  gone(S.PEABODY); group(g, 'peabody', -1190, 2217, 'chunk', S.peabody);
  gone(S.MONTESSORI); gone(S.GYM); group(g, 'montessori', -1190, 1808, 'chunk', S.montessori, S.montessoriGym);
  gone(S.ROWE); group(g, 'rowemiddle', -1127, 2220, 'chunk', S.roweMiddle);
  gone(S.KOSTKA); group(g, 'kostkaschool', -1005, 1650, 'chunk', S.kostkaSchool);
}
