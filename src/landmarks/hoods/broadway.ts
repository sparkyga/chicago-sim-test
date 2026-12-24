import type { Game } from '../../game/game';
import { belharbour, belmonttower, blackbay, cottage, greystones, paintedwall, roundbay, wedge, wellingtoncorner } from './broadway-late';
import { clear, clearWall, group, quarter } from '../exteriors/kit';
import { chesterfield } from './broadway-homes';
import { apfel, armour, bennett, mayer, meeker, quigley, starck } from './broadway-meekerville';
import { h538, h546, h552, h560, h567, h568, h574, h577, h585, hill } from './broadway-houses';
import { belair, delano, everbrook, grocery, pinegables, pinegrovecorner, sheridansurf } from './broadway-more';
import { century, cityday, evergreen, lakeshore, majestic, market, names, pinegrove, point, surfgates, surfshore, versey, willows } from './broadway-places';
import { barry, briar, doorways, martin, oakdale, roscoe, surf610, wellington649 } from './broadway-streets';
import { anshe, peter, temple, wellington } from './broadway-worship';

/** Lakeview East: Broadway, Sheridan Road and the towers on the lake: what is added by hand to schools, churches, parks and houses, see world/book/broadway.ts for the walls themselves. */
export function broadway(g: Game) {
  // Mapped trees that stand in a sign, in the court of the Pine Grove Apartments or in the clock tower's view.
  for (const [x, z, r] of [[470, -2202.6, 5], [373, -1496, 5.5], [698, -1511, 7], [944.5, -1745, 4.5], [589, -1430.5, 5], [594.5, -1432.5, 5], [595.5, -1440, 4], [586, -2694, 4], [358, -2196, 6.5], [424, -1829, 7]]) clear(g, x, z, r, { furniture: false });
  clearWall(g, 601.98, -2690.88, 582.55, -2686.41, 15, { furniture: false, doors: false }); // the lawn before the day school is open
  clearWall(g, 636.41, -1852.49, 664.16, -1853.49, 9, { trees: false, furniture: false, plants: true }); // its own steps and shrubs before the Delano house
  group(g, 'templesholom', 613, -2920, 'chunk', temple);
  quarter(g, 'bwworship', 480, -2290, [['anshesholom', 548, -2370, 'chunk', anshe], ['stpeters', 397, -2205, 'chunk', peter]]);
  quarter(g, 'hawthorne', 520, -2715, [['hawthorne1', 475, -2705, 'chunk', h574, h585, h577, h568], ['hawthorne2', 520, -2710, 'chunk', h552, h560, h567], ['hawthorne3', 568, -2750, 'chunk', h538, h546]]);
  group(g, 'hillhouse', 714, -1994, 'chunk', hill);
  group(g, 'cityday', 575, -2690, 'chunk', cityday);
  quarter(g, 'surfstreet', 600, -1560, [['pinegrove', 697, -1511, 'chunk', pinegrove, pinegables], ['willows', 532, -1572, 'chunk', willows], ['surfgates', 511, -1583, 'chunk', surfgates, doorways], ['surfshore', 784, -1601, 'chunk', surfshore]]);
  quarter(g, 'clarkbroadway', 400, -1470, [['versey', 403, -1433, 'chunk', versey], ['clarkpoint', 415, -1465, 'chunk', point], ['century', 366, -1497, 'chunk', century]]);
  group(g, 'majestic', 486, -3047, 'chunk', majestic); group(g, 'lakeshoretheatre', 475, -2193, 'chunk', lakeshore);
  clearWall(g, 433.8, -1820.9, 415.3, -1820.4, 6, { trees: false, furniture: false }); group(g, 'wellingtonchurch', 424, -1810, 'chunk', wellington);
  group(g, 'belharbour', 794, -2250, 'chunk', belharbour); group(g, 'belmonttower', 601, -2243, 'chunk', belmonttower); group(g, 'clarkwedge', 323, -1568, 'chunk', wedge); group(g, 'broadwaycottage', 480, -2133, 'chunk', cottage); group(g, 'surf614', 420, -1660, 'chunk', blackbay); group(g, 'oakdale434', 759, -1742, 'chunk', roundbay); group(g, 'wellingtoncorner', 484, -1805, 'chunk', wellingtoncorner); group(g, 'greystones', 733, -1498, 'chunk', greystones); group(g, 'surfwall', 302, -1656, 'chunk', paintedwall);
  group(g, 'chesterfield', 495, -1700, 'chunk', chesterfield);
  quarter(g, 'meekerville', 965, -1840, [['meekerville1', 935, -1840, 'chunk', apfel, bennett], ['meekerville2', 985, -1840, 'chunk', armour, mayer, starck], ['meekerville3', 1018, -1956, 'chunk', meeker], ['meekerville4', 950, -1750, 'chunk', quigley]]);
  group(g, 'briarsheridan', 850, -2080, 'chunk', briar); group(g, 'martin', 445, -2163, 'chunk', martin); group(g, 'barry500', 650, -1981, 'chunk', barry); group(g, 'surf610', 431, -1660, 'chunk', surf610); group(g, 'oakdale506', 648, -1742, 'chunk', oakdale); group(g, 'roscoe537', 530, -2581, 'chunk', roscoe); group(g, 'wellington649', 320, -1815, 'chunk', wellington649);
  group(g, 'delano', 650, -1853, 'chunk', delano); group(g, 'everbrook', 575, -1440, 'chunk', everbrook); group(g, 'pinegrovecorner', 737, -1448, 'chunk', pinegrovecorner); group(g, 'belair', 799, -1450, 'chunk', belair); group(g, 'bwgrocery', 285, -2975, 'chunk', grocery); group(g, 'sheridansurf', 798, -1580, 'chunk', sheridansurf);
  group(g, 'bwmarket', 460, -1915, 'chunk', market);
  group(g, 'evergreenpark', 358, -2196, 200, evergreen); group(g, 'bwschools', 660, -1465, 220, names);
}
