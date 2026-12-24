import type { Game } from '../../game/game';
import { vacate } from '../exteriors/house';
import { group, quarter } from '../exteriors/kit';
import { HEDWIG, hedwig } from './bucktown-hedwig';
import { ANNEX, annex, CICS, churchyard, cics, DRUMMOND, drummond, hedwigSchool, PULASKI, pulaski, RECTORY, rectory, SCHOOL } from './bucktown-schools';
import { strip } from './bucktown-walls';

/** Bucktown: what is added by hand to schools, churches, parks and houses, see world/book/bucktown.ts for the walls themselves. */
export function bucktown(g: Game) {
  vacate(g, HEDWIG, [-2543, -199], 12); g.world.lowerFar([[-2562, -230], [-2525, -230], [-2525, -168], [-2562, -168]], 25, 25); group(g, 'hedwig', -2543, -197, 'chunk', hedwig);
  for (const r of [PULASKI, ANNEX, DRUMMOND, SCHOOL, CICS, RECTORY]) strip(g, r);
  group(g, 'pulaski', -2790, 140, 'chunk', pulaski, annex); group(g, 'drummond', -2032, 473, 'chunk', drummond);
  quarter(g, 'hedwigs', -2550, -260, [['hedwigschool', -2540, -280, 'chunk', hedwigSchool], ['cics', -2578, -280, 'chunk', cics], ['rectory', -2544, -250, 'chunk', rectory], ['churchyard', -2535, -200, 'chunk', churchyard]]);
}
