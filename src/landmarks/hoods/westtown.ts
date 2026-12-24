import type { Game } from '../../game/game';
import { vacate } from '../exteriors/house';
import { group } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { PULASKI, pulaskiHouse } from './westtown-pulaski';

/** West Town: what is added by hand to schools, churches, parks and houses, see world/book/westtown.ts for the walls themselves. */
export function westtown(g: Game) {
  /** Take a mapped building away that is drawn whole here. */
  const gone = (ring: XZ[]) => vacate(g, ring, [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length]);
  gone(PULASKI); group(g, 'pulaskihouse', -1105, 1474, 'chunk', pulaskiHouse);
}
