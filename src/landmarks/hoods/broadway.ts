import type { Game } from '../../game/game';
import { clear, group, quarter } from '../exteriors/kit';
import { h538, h546, h552, h560, h567, h568, h574, h577, h585, hill } from './broadway-houses';
import { century, cityday, lakeshore, majestic, pinegrove, point, surfgates, surfshore, versey, willows } from './broadway-places';
import { anshe, peter, temple } from './broadway-worship';

/** Lakeview East: Broadway, Sheridan Road and the towers on the lake: what is added by hand to schools, churches, parks and houses, see world/book/broadway.ts for the walls themselves. */
export function broadway(g: Game) {
  // Mapped trees that stand in a sign, in the court of the Pine Grove Apartments or in the clock tower's view.
  for (const [x, z, r] of [[470, -2202.6, 5], [373, -1496, 5.5], [698, -1511, 7], [586, -2694, 4]]) clear(g, x, z, r, { furniture: false });
  group(g, 'templesholom', 613, -2920, 'chunk', temple);
  quarter(g, 'bwworship', 480, -2290, [['anshesholom', 548, -2370, 'chunk', anshe], ['stpeters', 397, -2205, 'chunk', peter]]);
  quarter(g, 'hawthorne', 520, -2715, [['hawthorne1', 475, -2705, 'chunk', h574, h585, h577, h568], ['hawthorne2', 520, -2710, 'chunk', h552, h560, h567], ['hawthorne3', 568, -2750, 'chunk', h538, h546]]);
  group(g, 'hillhouse', 714, -1994, 'chunk', hill);
  group(g, 'cityday', 575, -2690, 'chunk', cityday);
  quarter(g, 'surfstreet', 600, -1560, [['pinegrove', 697, -1511, 'chunk', pinegrove], ['willows', 532, -1572, 'chunk', willows], ['surfgates', 511, -1583, 'chunk', surfgates], ['surfshore', 784, -1601, 'chunk', surfshore]]);
  quarter(g, 'clarkbroadway', 400, -1470, [['versey', 403, -1433, 'chunk', versey], ['clarkpoint', 415, -1465, 'chunk', point], ['century', 366, -1497, 'chunk', century]]);
  group(g, 'majestic', 486, -3047, 'chunk', majestic); group(g, 'lakeshoretheatre', 475, -2193, 'chunk', lakeshore);
}
