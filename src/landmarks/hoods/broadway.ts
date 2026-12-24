import type { Game } from '../../game/game';
import { group, quarter } from '../exteriors/kit';
import { h538, h546, h552, h560, h567, h568, h574, h577, h585, hill } from './broadway-houses';
import { anshe, peter, temple } from './broadway-worship';

/** Lakeview East: Broadway, Sheridan Road and the towers on the lake: what is added by hand to schools, churches, parks and houses, see world/book/broadway.ts for the walls themselves. */
export function broadway(g: Game) {
  group(g, 'templesholom', 613, -2920, 'chunk', temple);
  quarter(g, 'bwworship', 480, -2290, [['anshesholom', 548, -2370, 'chunk', anshe], ['stpeters', 397, -2205, 'chunk', peter]]);
  quarter(g, 'hawthorne', 520, -2715, [['hawthorne1', 475, -2705, 'chunk', h574, h585, h577, h568], ['hawthorne2', 520, -2710, 'chunk', h552, h560, h567], ['hawthorne3', 568, -2750, 'chunk', h538, h546]]);
  group(g, 'hillhouse', 714, -1994, 'chunk', hill);
}
