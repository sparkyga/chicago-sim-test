import type { Game } from '../../game/game';
import { belharbour, belmonttower, blackbay, cottage, greystones, paintedwall, roundbay, wedge, wellingtoncorner } from './broadway-late';
import { clear, clearWall, group, quarter } from '../exteriors/kit';
import { chesterfield } from './broadway-homes';
import { apfel, armour, bennett, mayer, meeker, quigley, starck } from './broadway-meekerville';
import { h538, h546, h552, h560, h567, h568, h574, h577, h585, hill } from './broadway-houses';
import { barryTables, flatsEast } from './lincolnnorth-flats';
import { belair, delano, delanotower, everbrook, grocery, pinegables, pinegrovecorner, sheridansurf } from './broadway-more';
import { century, cityday, evergreen, lakeshore, majestic, market, names, pinegrove, point, surfgates, surfshore, versey, willows } from './broadway-places';
import { barry, briar, doorways, martin, oakdale, roscoe, surf610, wellington649 } from './broadway-streets';
import { bayrow, medallion, no508, redcorner, shops3000, shops3042, shops3139, shops3155, shops555, tavern, twinarches, veranda544, veranda545 } from './broadway-avenue';
import { brick503, courthouses, granite445, twingables, villa536 } from './broadway-barry';
import { columns462, gardenhomes, lions509, square449 } from './broadway-briar';
import { arch509, balconies445, brown437, round501 } from './broadway-corners';
import { blue551, brown513, dormers441, granites, moderns, square530, squares } from './broadway-wellington';
import { green3241, parsonage, round3201, shops3218, shops3301, wave3212 } from './broadway-north';
import { castle430, gable638, glassrow, loggia425 } from './broadway-ends';
import { cottages, gables549, longstore, oakdalepair, piers622, surfcorner, surfrow, whiterow } from './broadway-fronts';
import { anshe, peter, temple, wellington } from './broadway-worship';
import { broadwayRest } from './broadway-rest';

/** Lakeview East: Broadway, Sheridan Road and the towers on the lake: what is added by hand to schools, churches, parks and houses, see world/book/broadway.ts for the walls themselves. */
export function broadway(g: Game) {
  // Mapped trees that stand in a sign, in the court of the Pine Grove Apartments or in the clock tower's view.
  for (const [x, z, r] of [[470, -2202.6, 5], [373, -1496, 5.5], [698, -1511, 7], [944.5, -1745, 4.5], [589, -1430.5, 5], [594.5, -1432.5, 5], [595.5, -1440, 4], [586, -2694, 4], [358, -2196, 6.5], [424, -1829, 7], [470, -1658.5, 5], [472, -1669, 4]]) clear(g, x, z, r, { furniture: false });
  clearWall(g, 601.98, -2690.88, 582.55, -2686.41, 15, { furniture: false, doors: false }); // the lawn before the day school is open
  clear(g, 608.34, -1876.44, 1.6, { trees: false, furniture: false, buildings: true, doors: true }); clearWall(g, 590.7, -1858.8, 628.9, -1860, 8, { trees: false, furniture: false, plants: true }); // the map has the Delano house and its tower as one block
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
  group(g, 'delano', 612, -1865, 'chunk', delano, delanotower); group(g, 'everbrook', 575, -1440, 'chunk', everbrook); group(g, 'pinegrovecorner', 737, -1448, 'chunk', pinegrovecorner); group(g, 'belair', 799, -1450, 'chunk', belair); group(g, 'bwgrocery', 285, -2975, 'chunk', grocery); group(g, 'sheridansurf', 798, -1580, 'chunk', sheridansurf);
  group(g, 'bwmarket', 460, -1915, 'chunk', market);
  // Oakdale Avenue and Surf Street, house by house: no mapped shrubs and doors where the stairs are.
  for (const [ax, az, bx, bz] of [[668.5, -1713.1, 622.8, -1712.4], [382, -1635.4, 347, -1633.4], [351.5, -1665.5, 365.3, -1666.7], [589, -1742.4, 607, -1742.8], [524, -1714.9, 512, -1714.6], [395.6, -1660.7, 408.9, -1660.9]]) clearWall(g, ax, az, bx, bz, 5, { trees: false, furniture: false, plants: false });
  group(g, 'bw:whiterow', 645, -1715, 'chunk', whiterow); quarter(g, 'bw:surfwest', 400, -1645, [['bw:surfrow', 365, -1636, 'chunk', surfrow, cottages, piers622], ['bw:surfcorner', 462, -1668, 'chunk', surfcorner], ['bw:longstore', 465, -1590, 'chunk', longstore]]);
  group(g, 'bw:oakdalewest', 560, -1735, 'chunk', oakdalepair, gables549);
  // Broadway from Surf Street to Belmont Avenue.
  for (const [ax, az, bx, bz] of [[428.8, -1720.2, 386.9, -1719.3], [344.7, -1742.3, 351.6, -1742.6], [423.7, -1742.8, 435.8, -1743.4], [515.5, -2217, 523.4, -2217], [515.7, -1854.4, 530.5, -1854.4]]) clearWall(g, ax, az, bx, bz, 5, { trees: false, furniture: false, plants: false });
  g.world.clearing([[417.6, -1662.9], [424.6, -1662.9], [424.6, -1660.2], [417.6, -1660]], { cars: false, trees: false, furniture: false, doors: true }); // the bay of 614 W Surf hangs over the stairs by rule, its own are beside it
  for (const [ax, az, bx, bz] of [[518, -1856, 528, -1856], [728, -2333.6, 719, -2333.6], [325.5, -1815.2, 314.2, -1814.8]]) clearWall(g, ax, az, bx, bz, 5, { trees: false, furniture: false, doors: true }); // these have stairs of their own
  for (const [x, z, r] of [[470, -1738, 6], [474, -1748, 4], [474, -2012, 5], [474, -2028, 5], [671, -1431, 6]]) clear(g, x, z, r, { furniture: false });
  quarter(g, 'bw:oakdalecorner', 440, -1732, [['bw:bayrow', 408, -1725, 'chunk', bayrow, twinarches], ['bw:redcorner', 462, -1745, 'chunk', redcorner]]);
  group(g, 'bw:tavern', 484, -1909, 'chunk', tavern); group(g, 'bw:belmont545', 520, -2212, 'chunk', veranda545); group(g, 'bw:wellington544', 523, -1858, 'chunk', veranda544); group(g, 'bw:shops3000', 460, -1855, 'chunk', shops3000); group(g, 'bw:medallion', 478, -2020, 'chunk', medallion); group(g, 'bw:no508', 671, -1440, 700, no508);
  quarter(g, 'bw:barrycorner', 470, -1955, [['bw:shops3042', 455, -1970, 'chunk', shops3042], ['bw:shops555', 485, -1938, 'chunk', shops555]]);
  group(g, 'bw:shops3139', 478, -2106, 'chunk', shops3139, shops3155);
  // Barry Avenue.
  for (const [ax, az, bx, bz] of [[645.8, -1944.5, 635, -1944.1], [657, -1946.4, 646.8, -1946.3], [542, -1980, 553, -1980.4], [576.8, -1977.5, 613.4, -1978.1]]) clearWall(g, ax, az, bx, bz, 5, { trees: false, furniture: false, plants: false });
  quarter(g, 'bw:barry', 610, -1960, [['bw:barrywest', 570, -1985, 'chunk', villa536, courthouses], ['bw:barryeast', 648, -1948, 'chunk', twingables, brick503], ['bw:barry445', 704, -1955, 'chunk', granite445]]);
  // Briar Place.
  for (const [ax, az, bx, bz] of [[715.4, -2067.5, 705.2, -2067.1], [632, -2064.6, 623.5, -2064.4], [658.6, -2092.5, 665.6, -2092.6], [809.5, -2070.5, 787.5, -2069.9]]) clearWall(g, ax, az, bx, bz, 5, { trees: false, furniture: false, plants: false });
  quarter(g, 'bw:briar', 700, -2075, [['bw:briarwest', 645, -2076, 'chunk', lions509, columns462], ['bw:briarmid', 710, -2070, 'chunk', square449], ['bw:briareast', 798, -2072, 'chunk', gardenhomes]]);
  // Melrose and Roscoe Streets.
  for (const [ax, az, bx, bz] of [[729.4, -2336.5, 716.2, -2336.3], [668.1, -2578.4, 649.7, -2577.5], [633.8, -2577, 619.2, -2577]]) clearWall(g, ax, az, bx, bz, 5, { trees: false, furniture: false, plants: false });
  group(g, 'bw:melrose445', 727, -2335, 'chunk', balconies445); quarter(g, 'bw:roscoe', 645, -2580, [['bw:roscoeeast', 660, -2580, 'chunk', round501, brown437], ['bw:roscoe509', 627, -2580, 'chunk', arch509]]);
  // Wellington Avenue at Pine Grove, Stratford Place, the east end of Hawthorne Place.
  for (const [ax, az, bx, bz] of [[790.8, -1856.8, 821.2, -1857.1], [779.2, -1855.5, 789.1, -1855.7], [518.1, -2815.7, 508.7, -2811.4], [610.7, -2754.1, 621.2, -2756.7], [750.5, -1576.6, 740.4, -1576.4]]) clearWall(g, ax, az, bx, bz, 5, { trees: false, furniture: false, plants: false });
  group(g, 'bw:moderns', 800, -1853, 'chunk', moderns); group(g, 'bw:stratford551', 512, -2817, 'chunk', blue551); group(g, 'bw:surf441', 745, -1580, 'chunk', dormers441); group(g, 'bw:hawthorne530', 617, -2750, 'chunk', square530);
  for (const [ax, az, bx, bz] of [[665.7, -1821.9, 636.3, -1821.2], [634.6, -1821, 605.4, -1818.8]]) clearWall(g, ax, az, bx, bz, 5, { trees: false, furniture: false, plants: false });
  quarter(g, 'bw:wellington', 635, -1825, [['bw:granites', 613, -1822, 'chunk', granites], ['bw:squares', 645, -1823, 'chunk', brown513, squares]]);
  // Broadway north of Belmont Avenue.
  clearWall(g, 421, -2570.8, 418.3, -2576.8, 5, { trees: false, furniture: false, plants: false }); for (const [x, z, r] of [[466.5, -2354, 5], [457, -2266, 5], [424.5, -2574, 5]]) clear(g, x, z, r, { furniture: false });
  quarter(g, 'bw:belmontcorner', 465, -2290, [['bw:round3201', 485, -2262, 'chunk', round3201], ['bw:wave3212', 455, -2270, 'chunk', wave3212], ['bw:shops3218', 455, -2310, 'chunk', shops3218]]);
  group(g, 'bw:green3241', 470, -2380, 'chunk', green3241); group(g, 'bw:shops3301', 465, -2504, 'chunk', shops3301); group(g, 'bw:parsonage', 422, -2574, 'chunk', parsonage);
  // The ends of Barry, Oakdale and Surf at Sheridan Road.
  for (const [ax, az, bx, bz] of [[757.9, -1985.6, 769, -1985.9], [795.6, -1714.7, 788.2, -1714.4], [826.5, -1608, 863.2, -1608.9]]) clearWall(g, ax, az, bx, bz, 5, { trees: false, furniture: false, plants: false });
  group(g, 'bw:barry430', 763, -1982, 'chunk', castle430); group(g, 'bw:oakdale638', 348, -1739, 'chunk', gable638); group(g, 'bw:oakdale425', 792, -1717, 'chunk', loggia425); group(g, 'bw:surf402', 845, -1605, 'chunk', glassrow);
  group(g, 'evergreenpark', 358, -2196, 200, evergreen); group(g, 'bwschools', 660, -1465, 220, names);
  // The map has a shed on the sidewalk of Barry Avenue, where tables stand behind a rail in the picture from the air of 2025.
  clear(g, 451.4, -1994.2, 3.6, { trees: false, buildings: true, doors: true }); group(g, 'bw:barrytables', 451, -1995, 120, barryTables);
  flatsEast(g);
  broadwayRest(g);
}
