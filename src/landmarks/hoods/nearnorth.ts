import type { Game } from '../../game/game';
import { corners } from './nearnorth-corners';
import { clear, clearWall, group, quarter, scenery, type Kit } from '../exteriors/kit';
import { C as C2 } from '../../world/classes';
import { repave } from '../ground';
import { board } from './nearnorth-kit';
import { ironFence } from './parts';
import * as Y from './nearnorth-clybourn';
import * as C from './nearnorth-churches';
import * as H from './nearnorth-homes';
import * as L from './nearnorth-lasalle';
import * as N from './nearnorth-new';
import * as O from './nearnorth-orleans';
import * as P from './nearnorth-parks';
import * as S from './nearnorth-schools';
import * as T from './nearnorth-stores';
import * as W from './nearnorth-towers';
import * as V from './nearnorth-wells';
import * as Wk from './nearnorth-works';
import { nearnorthShops } from './nearnorth-shops';
import { nearnorthRest } from './nearnorth-rest';

/** Near North Side: what is added by hand to schools, churches, parks and houses, see world/book/nearnorth.ts for the walls themselves. */
export function nearnorth(g: Game) {
  // These are drawn whole: the mapped house goes. A point well inside each of them.
  const gone = (...at: [number, number][]) => { for (const [x, z] of at) g.world.cut(x, z); };
  gone([1240, 2020], [1155, 2017], [380, 1635], [100, 1370], [534, 1866], [1388, 1893], [1460, 2091], [1085, 1969], [982, 1925], [466, 1568], [492, 1527], [762, 1990], [772, 1837], [732.5, 1705.7],
    [850, 1840], [880, 1870], [690, 1836], [585, 1860], [588, 1970], [595, 2120], [478, 1750], [283, 1285], [1505, 1811], [1457, 1897], [586, 1780], [-239, 1252], [1338, 2048], [760, 1785], [20, 1315], [57, 1104], [-81, 1307], [591, 2026]);
  for (const o of H.ROWS) { const [a, b, c] = o.ring; g.world.cut(b[0] + (a[0] - b[0]) * 0.4 + (c[0] - b[0]) * 0.1, b[1] + (a[1] - b[1]) * 0.4 + (c[1] - b[1]) * 0.1); }
  // New since 2023, see nearnorth-new.ts, and what was torn down: the school at 1450 N Larrabee (2023), 1400 N Clybourn (2025), the works at 1413 and 1415 N Dayton (2026).
  gone([709, 1941], [687, 1943], [595, 1908], [-57, 1151], [692, 2034], [668, 1988], [667, 2006], [716.6, 1984.5], [716, 2004], [677, 1942], [80, 1495], [76, 1470], [1276, 2291], [629, 1613], [572, 1541], [1318, 1933], [1317, 1846], [937, 1774], [1396, 1833], [1387, 1833], [1378, 1833], [1397, 1846], [1387, 1847], [1378, 1847], [1397, 2038], [1397, 2043], [1025, 2122], [1236, 2193], [414, 1838]);
  repave(g, [[674.9, 1960], [711, 1959], [709.3, 2023], [674.9, 2024]], { [C2.LAWN]: C2.PARKING, [C2.GRASS]: C2.PARKING, [C2.SERVICE]: C2.PARKING, [C2.PAVED]: C2.PARKING, [C2.DIRT]: C2.PARKING, [C2.PATH]: C2.PARKING });
  clearWall(g, 724.4, 1933, 693.2, 1933.5, 9); clearWall(g, 1058.48, 2003.01, 1059.29, 2052.03, 5);
  // Lots as in the photos from the air of 2025: no trees on the field where the school stood, weeds and gravel instead of bare earth on the others.
  g.world.clearing([[392, 1326], [464, 1394], [537, 1465], [534, 1389], [531, 1220], [447, 1221]], { cars: false }); g.world.clearing([[571, 1716], [572, 1758], [601, 1758], [601, 1767], [618.5, 1767], [618.5, 1794], [665, 1794], [664, 1735]], { cars: false });
  for (const r of [[[566.2, 1500.2], [626.4, 1557.8], [647.7, 1536.4], [645.4, 1442.1], [564.4, 1443.6]], [[569, 1708], [569, 1795], [667, 1795], [667, 1734]]] as [number, number][][]) repave(g, r, { [C2.DIRT]: C2.MEADOW, [C2.PITCH]: C2.MEADOW, [C2.LAWN]: C2.MEADOW });
  for (const r of [[[563.6, 1384.2], [564.4, 1443.6], [645.4, 1442.1], [644.8, 1403.7], [602.7, 1404.1], [602.9, 1383.8]], [[600, 1570], [585, 1600], [610, 1625], [645, 1600]], [[660, 1730], [660, 1794], [722, 1794], [722, 1735]], [[215, 2010], [215, 2060], [310, 2165], [370, 2140], [285, 2010]], [[620, 1590], [660, 1560], [645, 1530], [622, 1555]]] as [number, number][][]) repave(g, r, { [C2.DIRT]: C2.BALLAST }, true);
  g.world.clearing([[232, 1862], [262, 1838], [300, 1838], [318, 1868], [318, 1912], [232, 1912]], { cars: false });
  // The lot west of 104 W Oak is no building site (the permit of 2026 is for a shop inside the house) but a garden run wild.
  repave(g, [[1487.8, 2118.8], [1487.8, 2149], [1512.6, 2149], [1512.4, 2118.6]], { [C2.DIRT]: C2.MEADOW, [C2.PAVED]: C2.MEADOW, [C2.LAWN]: C2.MEADOW, [C2.GRASS]: C2.MEADOW, [C2.PARKING]: C2.MEADOW, [C2.CITY]: C2.MEADOW, [C2.PLAZA]: C2.MEADOW });
  // Trees and lamps that the map has inside walls, canopies and doorways.
  clearWall(g, 392, 1644.7, 403, 1644.5, 9); clearWall(g, 548.6, 1905, 548.5, 1830, 4.5); clearWall(g, 1276.2, 2052.4, 1274.6, 2029, 4);

  clearWall(g, 1401.4, 1900.7, 1401.4, 1886, 5); clearWall(g, 1446.2, 2083.5, 1446.6, 2100.1, 7); clearWall(g, 1061.4, 1958, 1061.9, 1980, 6);
  clearWall(g, 139.9, 1380.3, 139.4, 1358.5, 6);
  clearWall(g, 989.3, 1917.05, 974.35, 1917.2, 11); clearWall(g, 974.65, 1933.7, 989.65, 1933.6, 4); clearWall(g, 453.9, 1539, 455, 1597.8, 4);
  g.world.clearing([[908.5, 1879.5], [928.9, 1897.8], [948, 1897], [908.5, 1862]], { cars: false }); g.world.clearing([[570, 1698], [571.5, 1755], [632, 1755], [632, 1713]], { cars: false });
  clearWall(g, 889.2, 1838.4, 873.2, 1824.6, 5); clearWall(g, 499.2, 1517.1, 483, 1517.3, 4); g.world.clearing([[1012, 1823], [1021, 1823], [1021, 1835], [1012, 1835]], { cars: false }); g.world.clearing([[898.5, 1825], [903.5, 1825], [903.5, 1830], [898.5, 1830]], { cars: false });
  clearWall(g, 505, 1796.6, 548.9, 1796.3, 5); clearWall(g, 548.9, 1796.3, 547.8, 1766, 5); g.world.clearing([[206, 1259], [228, 1259], [226, 1283], [206, 1283]], { cars: false });
  clearWall(g, 1436.2, 1885.5, 1436.4, 1907.7, 4); g.world.clearing([[1436, 1908.3], [1436, 1920], [1453, 1920], [1453, 1908.3]], { cars: false, doors: true }); repave(g, [[1436.8, 1908], [1436.8, 1919], [1452.8, 1919], [1452.8, 1908]], { [C2.PAVED]: C2.LAWN, [C2.PLAZA]: C2.LAWN, [C2.SIDEWALK]: C2.LAWN, [C2.SERVICE]: C2.LAWN, [C2.GRASS]: C2.LAWN });
  g.world.clearing([[-240, 1196], [-233.5, 1204], [-231, 1202], [-240, 1181], [-262, 1181], [-299, 1207], [-293, 1214], [-256, 1191]], { cars: false });
  clearWall(g, 1331.4, 2061.9, 1346.8, 2061.7, 4); clearWall(g, -171.75, 1260.15, -148.04, 1297.79, 2.5);
  for (const [x, z, r] of [[383, 1588.5, 7], [379, 1558.5, 7], [393.3, 1558.3, 7]]) clear(g, x, z, r); g.world.clearing([[411, 1604], [411, 1617], [429, 1617], [429, 1604]], { cars: false });
  clearWall(g, 815.3, 1791, 821.2, 1774.9, 14);
  clearWall(g, 744.9, 1935.8, 745.4, 1961.8, 6); clearWall(g, 60.2, 1382, 139.9, 1380.3, 2);
  clearWall(g, 53.4, 1112, 58, 1116.4, 4);
  // Paving where people walk up to a door and the map has grass.
  for (const q of [[[548.2, 1848], [548.2, 1884.5], [556, 1884.5], [556, 1848]], [[974.4, 1906.5], [974.4, 1917], [989.3, 1917], [989.3, 1906.5]], [[976, 1933.7], [976, 1941.5], [988, 1941.5], [988, 1933.7]], [[1438, 2087.5], [1438, 2096.5], [1446.5, 2096.5], [1446.5, 2087.5]], [[874, 1823], [890, 1837], [895, 1832], [879, 1818]], [[810, 1775], [810, 1792], [826, 1792], [829, 1775]]] as [number, number][][]) repave(g, q, { [C2.GRASS]: C2.PLAZA, [C2.LAWN]: C2.PLAZA, [C2.MEADOW]: C2.PLAZA });
  clearWall(g, 1319.4, 2020, 1319.6, 2062, 13.5); clearWall(g, 1302.9, 1890.7, 1300.4, 1803, 2.5);
  // Hardly a tree stands before the shops of Clybourn Avenue.
  for (const [a, b, c, d] of [[757.7, 1685.4, 779, 1703.5], [733.8, 1661.5, 757.3, 1684.5], [738, 1664.6, 750.5, 1651.9], [709, 1637.6, 721.4, 1650], [680.7, 1610.8, 704.6, 1633.4], [643.2, 1603.9, 637.9, 1598.9], [611.3, 1571.8, 589.7, 1552.3], [588.5, 1552.3, 566, 1529.7], [167.8, 1117.7, 185.6, 1134]]) clearWall(g, a, b, c, d, 6);
  // The annex stands in the open, on the field and on Hill Street.
  g.world.clearing([[1128, 2030], [1128, 2046], [1192, 2046], [1192, 2030]], { cars: false, furniture: false });

  quarter(g, 'nnpayton', 1210, 2030, [
    ['nnpayton', 1235, 2035, 'chunk', S.payton], ['nnannex', 1163, 2017, 'chunk', S.paytonAnnex], ['nnfield', 1154, 2095, 260, S.paytonField],
  ]);
  group(g, 'nnsalazar', 1338, 2050, 'chunk', S.salazar); group(g, 'nnio', -160, 1278, 240, T.io);
  group(g, 'nnskinner', 420, 1640, 'chunk', S.skinner);
  group(g, 'nnbritish', 100, 1370, 'chunk', S.british);
  group(g, 'nnlasalle', 1395, 1893, 'chunk', C.lasalle);
  group(g, 'nnannun', 1458, 2091, 'chunk', C.annunciation);
  group(g, 'nnjoseph', 1085, 1969, 'chunk', C.joseph);
  quarter(g, 'nnasc', 1450, 1905, [['nnascension', 1455, 1900, 'chunk', C.ascension], ['nngarden', 1444, 1913, 160, C.garden]]);
  group(g, 'nnengine', 586, 1780, 'chunk', T.engine4);
  quarter(g, 'nnseward', 950, 1905, [
    ['nnseward', 982, 1925, 'chunk', P.seward], ['nnplay', 925, 1885, 240, P.sewardPlay], ['nngate', 906, 1910, 200, P.sewardGate],
    ['nnclock', 901, 1827.5, 'chunk', P.sewardClock], ['nnfount', 1016, 1829, 240, P.sewardFountain], ['nnorleans', 1032, 1865, 220, P.sewardFence],
  ]);
  quarter(g, 'nnstanton', 470, 1590, [
    ['nnstanton', 466, 1568, 'chunk', P.natatorium], ['nnstsign', 505, 1620, 160, P.stantonGate], ['nnstplay', 395, 1580, 230, P.stantonPlay],
  ]);
  for (const [i, x, z, a] of [[1, 911.4, 1948.1, -2.4], [2, 842, 2028.5, 0.764], [3, 347, 1525.6, -2.36], [4, 279, 1643.5, 0.784]]) { group(g, `nnball${i}`, x, z, 220, P.diamond(x, z, a)); clear(g, x - Math.cos(a) * 3, z + Math.sin(a) * 3, 5); clear(g, x + Math.cos(a) * 14, z - Math.sin(a) * 14, 15); }
  group(g, 'nnfarm', 618, 1748, 300, P.farm);
  group(g, 'nnstranger', 492, 1527, 'chunk', C.strangers);
  group(g, 'nnjenner', 760, 1985, 'chunk', S.jenner);
  group(g, 'nnterrace', 772, 1837, 'chunk', H.terrace); group(g, 'nnclybourn', 790, 1770, 'chunk', H.clybourn); group(g, 'nnseng', -81, 1306, 'chunk', H.seng); group(g, 'nnpost', 20, 1316, 'chunk', H.post); group(g, 'nnschiff', 732, 1706, 'chunk', H.schiff);
  for (const [n, x, z] of [['hudson', 860, 1856], ['cambridge', 686, 1837], ['larrabee', 605, 1850], ['elm551', 588, 1970], ['oak', 612, 2130]] as const) group(g, `nn${n}`, x, z, 'chunk', (k) => H.midrise(k, n));
  H.ROWS.forEach((o, i) => { const n = o.ring.length, x = o.ring.reduce((s, q) => s + q[0], 0) / n, z = o.ring.reduce((s, q) => s + q[1], 0) / n; group(g, `nnrow${i}`, x, z, 'chunk', (k) => H.row(k, o)); });
  group(g, 'nnwhole', -240, 1235, 'chunk', T.wholefoods); group(g, 'nntarget', 478, 1747, 'chunk', T.target); group(g, 'nntwain', 1505, 1811, 'chunk', T.twain);
  quarter(g, 'nncity', 260, 1300, [['nncity', 270, 1310, 'chunk', T.newcity], ['nnrocks', 217, 1270, 240, T.boulders]]);
  scenery(group(g, 'nnmile', -160, 1470, 260, P.wildmile)); group(g, 'nnweeds', 57, 1104, 'chunk', T.weeds);
  group(g, 'nntank', -131.6, 1399.6, 420, T.tank); group(g, 'nnmanor', 1061, 1927.5, 320, T.manor);
  group(g, 'nnholy', 591, 2030, 'chunk', C.holyfamily); clear(g, 582, 2044.5, 4);
  quarter(g, 'nnnew', 690, 1990, [['nnhobbie', 692, 2032, 'chunk', N.hobbie], ['nnwayman', 709, 1941, 'chunk', N.wayman], ['nnelm515', 677, 1942, 'chunk', N.elm515],
    ...N.FLATS.map((o, i): [string, number, number, 'chunk', (k: Kit) => void] => [`nnflats${i}`, (o.ring[0][0] + o.ring[2][0]) / 2, (o.ring[0][1] + o.ring[2][1]) / 2, 'chunk', (k) => N.flats(k, o)])]);
  group(g, 'nnfremont', -57, 1151, 'chunk', N.fremont);
  group(g, 'nnwells920', 1276, 2291, 'chunk', W.wells920); group(g, 'nnfoundry', -108, 1338, 'chunk', W.foundry); group(g, 'nnteen', 1060, 2022, 'chunk', W.teen);
  quarter(g, 'nnlots', 340, 1830, [['nnlotdayton', 80, 1482, 280, (k) => W.lot(k, [[60.6, 1457.4], [60.9, 1504], [98.6, 1503.3], [98.2, 1457]], 4.85, [60.7, 1478], { ground: true })],
    ['nnlotdivision', 414, 1838, 240, (k) => W.lot(k, [[411.4, 1822.6], [411.2, 1853.9], [417.4, 1853.9], [417.5, 1822.6]], 5.2, [414.4, 1822.6], { ground: true, heaps: 2, seed: 5, office: false })],
    ['nnlotlarrabee', 604, 2212, 260, (k) => W.lot(k, [[584.6, 2185], [585.5, 2236], [622, 2235], [621, 2184]], 4.95, [584.9, 2208], { heaps: 5, seed: 3 })]]);
  quarter(g, 'nnclyb', 690, 1620, [['nncleast', 725, 1650, 'chunk', Y.east], ['nncl1290', 629, 1613, 'chunk', Y.office], ['nncl1320', 574, 1546, 'chunk', Y.corner],
    ['nnclhall', 670, 1592, 200, (k) => Y.hedge(k, [[[679.3, 1607.6], [672.6, 1601]], [[670.6, 1598], [669, 1589], [666.5, 1580], [664.8, 1571]]], { piers: true })]]);
  quarter(g, 'nnrowsclyb', 270, 1200, [['nnhedge1', 245, 1190, 200, (k) => Y.hedge(k, [[[219, 1164], [238, 1182]], [[240.5, 1184.5], [262, 1205]]])], ['nnhedge2', 318, 1262, 200, (k) => Y.hedge(k, [[[275, 1217.6], [277.9, 1220.4]], [[279.1, 1221.6], [296, 1238]], [[298.5, 1240.5], [301.7, 1243.6]], [[302.9, 1244.8], [318, 1259.5]], [[321, 1262.5], [327.8, 1269.2]], [[329.05, 1270.4], [345, 1286]]] /* open before the three front doors */)], ['nn1565', 180, 1126, 200, Y.parking]]);
  // Old works with a new use, west of Halsted Street and on Wendell.
  clearWall(g, -357, 1009, -457, 1011.3, 2.4); quarter(g, 'nnworks', -100, 1100, [['nnwk1030', -407, 1010, 300, Wk.storage1030], ['nnwk940', -174, 1121, 230, Wk.bar940], ['nnwk1535', 55, 1185, 260, Wk.club1535]]);
  group(g, 'nnwk1160', 148, 1846, 230, Wk.empty1160); group(g, 'nnwk360', 992, 2068, 230, Wk.power360);
  quarter(g, 'nnwells', 1312, 1930, [['nnw1111', 1318, 1933, 'chunk', V.office], ['nnw1129', 1317, 1846, 'chunk', V.stores], ['nnwyard', 1312, 2042, 260, V.yard]]);
  group(g, 'nnsquare', 937, 1774, 'chunk', V.square); group(g, 'nnhedge3', 890, 1786, 200, (k) => Y.hedge(k, [[[866, 1786.6], [888, 1786.2]], [[892, 1786.1], [914, 1785.7]]], { h: 1.3 }));
  group(g, 'nnyard', 270, 1880, 260, P.switchyard); group(g, 'nnelmplay', 627, 1899, 240, P.elmPlay);
  group(g, 'nncourt', 1392, 1840, 'chunk', L.court); group(g, 'nnpair', 1399, 2040, 'chunk', L.pair); clearWall(g, 1401, 1850, 1401, 1829, 3);
  group(g, 'nnsolheim', 1236, 2200, 'chunk', O.solheim);
  quarter(g, 'nnorl', 1035, 2100, [['nnfirehouse', 1030, 2010, 300, O.firehouse], ['nnch1000', 1025, 2120, 'chunk', O.church1000], ['nnch940', 1040, 2203, 300, O.church940]]); clearWall(g, 1037.6, 2017.6, 1037.3, 2002.4, 7); clearWall(g, 1040.2, 2210.6, 1040.1, 2196.5, 7);
  group(g, 'nnclocktower', 170, 1629, 420, H.clockTower); clearWall(g, 168.2, 1618, 169.2, 1641, 12);
  group(g, 'nnoaklot', 1500, 2149, 200, (k) => ironFence(k, [[1488.2, 2149.2], [1512.6, 2148.8]], { h: 1.6, gates: [[1500, 2149]] }));
  group(g, 'nnogden', 743.4, 1966, 160, (k) => board(k.at(743.4, 1966, 0), 0, 0, Math.PI, ['OGDEN INTERNATIONAL SCHOOL', 'JENNER CAMPUS'], { w: 3.4, h: 1.1, bg: '#23405f' })); clear(g, 743.4, 1966, 3);
  group(g, 'nnpolice', 535, 1870, 'chunk', S.police);
  nearnorthShops(g);
  nearnorthRest(g);
  corners(g);
}
