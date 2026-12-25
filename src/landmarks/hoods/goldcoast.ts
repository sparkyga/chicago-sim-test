import type { Game } from '../../game/game';
import { clear, group, quarter } from '../exteriors/kit';
import * as A from './goldcoast-astor';
import * as E from './goldcoast-astor2';
import * as S from './goldcoast-state';
import * as T from './goldcoast-state2';
import * as D from './goldcoast-dearborn';
import * as W from './goldcoast-dearborn2';
import * as R from './goldcoast-rows';
import { astor1210 } from './goldcoast-astor1210';
import * as Q from './goldcoast-places';
import * as X from './goldcoast-astor3';
import * as Y from './goldcoast-dearborn3';
import { drive1100, newberry } from './goldcoast-high';
import { drive } from './goldcoast-drive';
import { towers } from './goldcoast-towers';
import * as K from './goldcoast-block1';
import * as V from './goldcoast-block2';
import * as O from './goldcoast-south';
import { shops } from './goldcoast-shops';

/** Gold Coast: what is added by hand to schools, churches, parks and houses, see world/book/goldcoast.ts for the walls themselves. */
export function goldcoast(g: Game) {
  clear(g, 1882.5, 1197.4, 4.5, { trees: false, furniture: false, buildings: true }); // 1449 Astor: its porch is one storey, on the map it goes up to the roof
  clear(g, 1828.5, 1132, 6, { trees: false, furniture: false, buildings: true }); // 1500 Astor, the same with its porch
  quarter(g, 'gc-astor', 1865, 1450, [
    ['gc-astor1240', 1880, 1628, 230, A.astor1240, A.astor1242, A.astor1244, A.astor1246, A.astor1250],
    ['gc-astor1345', 1869, 1406, 230, A.astor1349, A.astor1347, A.astor1345, A.astorCourt],
    ['gc-astor1404', 1847, 1322, 230, A.astor1404, A.astor1406, A.astor1412],
    ['gc-astor1432', 1844, 1232, 230, A.astor1432, A.astor1434, A.astor1436, A.astor1442, A.astor1444],
    ['gc-astor1400', 1836, 1343, 230, E.astor1400],
    ['gc-astor1421', 1874, 1270, 230, E.astor1421, E.astor1425, E.astor1427, E.astor1429, E.astor1431],
    ['gc-astor1435', 1873, 1218, 230, E.astor1435, E.astor1443, E.astor1447, E.astor1449],
    ['gc-astor1316', 1857, 1500, 230, T.astor1316, T.astor1318, T.astor1320, T.astor1322, T.banks25],
    ['gc-astor1500', 1834, 1140, 230, T.patterson],
    ['gc-astor1455', 1874, 1184, 230, E.astor1455],
  ]);
  quarter(g, 'gc-state', 1758, 1250, [
    ['gc-state1441', 1775, 1240, 230, S.state1441, S.state1439, S.state1435, S.state1433],
    ['gc-state1431', 1775, 1270, 230, S.state1431, S.state1427, S.state1425, S.state1421],
    ['gc-state1422', 1741, 1264, 230, S.state1422, S.state1424, S.state1426, S.state1428, S.state1432],
    ['gc-state1525', 1771, 1097, 230, T.state1525, T.state1521, T.state1519, T.state1515],
    ['gc-state1520', 1738, 1110, 230, T.state1520, T.state1508],
    ['gc-madlener', 1734, 1150, 230, T.madlener],
    ['gc-state1356', 1744, 1386, 230, T.state1356, T.state1364, T.state1350],
  ]);
  clear(g, 1620.3, 1236.7, 2, { trees: false, furniture: false, buildings: true }); // 1438 Dearborn, the same with its porch
  for (const [x, z] of [[1742.9, 1271.7], [1740.5, 1259.5], [1744.5, 1389.5], [1660.8, 1092.4], [1660.5, 1118.5], [1669.7, 1466.7], [1669.7, 1483.7], [1627.8, 1101.8], [1640.5, 1691.5], [1846.5, 1583.5], [1868.5, 1670.5], [1864.5, 1532.5]]) clear(g, x, z, 0.8, { furniture: false }); // trees that stood in front steps
  g.world.clearing([[1671, 1649], [1678, 1649], [1678, 1671], [1671, 1671]], { furniture: false, cars: false }); // a fir that hid the row of three
  quarter(g, 'gc-dearborn', 1652, 1300, [
    ['gc-dearborn1527', 1662, 1100, 230, D.dearborn1527, D.dearborn1525, D.dearborn1523, D.dearborn1519, D.dearborn1517, D.dearborn1515],
    ['gc-dearborn1511', 1663, 1140, 230, D.dearborn1511, D.dearborn1507, D.dearborn1505, D.burton20],
    ['gc-dearborn1443', 1664, 1220, 230, D.burton15, D.dearborn1443, D.houghton],
    ['gc-dearborn1409', 1668, 1336, 230, D.dearborn1409, D.dearborn1407, D.dearborn1405, D.mcconnell],
    ['gc-dearborn1365', 1672, 1388, 230, D.racquet, D.dearborn1355],
    ['gc-dearborn1337', 1670, 1476, 230, W.dearborn1337, W.dearborn1335, W.dearborn1331, W.dearborn1329, W.dearborn1327, W.mantonya],
    ['gc-dearborn1245', 1676, 1652, 230, W.gormully, W.dearborn1239],
    ['gc-dearborn1524', 1626, 1112, 230, W.dearborn1524, W.dearborn1522, W.dearborn1518, W.dearborn1510, W.dearborn1504],
    ['gc-dearborn1442', 1631, 1240, 230, W.dearborn1442, W.dearborn1440, W.dearborn1438, W.dearborn1434, W.dearborn1430],
    ['gc-dearborn1312', 1636, 1522, 230, Y.dearborn1312],
    ['gc-dearborn1320', 1636, 1502, 230, Y.dearborn1320],
    ['gc-dearborn1358', 1635, 1404, 230, W.dearborn1350, W.dearborn1358],
    ['gc-threearts', 1632, 1554, 230, W.threeArts],
    ['gc-dearborn1240', 1640, 1682, 230, W.dearborn1240, W.dearborn1236, W.dearborn1234, W.dearborn1230, W.dearborn1224, W.dearborn1216],
  ]);
  quarter(g, 'gc-rows', 1880, 1600, [
    ['gc-schiller', 1898, 1341, 230, R.schiller36, R.schiller38, R.schiller40, R.schiller42, R.schiller46, R.schiller48, R.schiller50],
    ['gc-goethe', 1839, 1587, 230, R.goethe23, R.goethe21, R.goethe17],
    ['gc-scott', 1875, 1667, 230, R.scott32, R.astor1236],
  ]);
  quarter(g, 'gc-rows2', 1910, 1985, [
    ['gc-bellevue', 1896, 2028, 230, R.bellevue24, R.bellevue28, R.bellevue32, R.bellevue34],
    ['gc-fortnightly', 2068, 2025, 230, R.fortnightly],
    ['gc-state1448', 1738, 1198, 230, Y.state1448],
    ['gc-dearborn1117', 1676, 1946, 260, Y.dearborn1117],
    ['gc-bellevue33', 1912, 2058, 260, Y.bellevue33],
    ['gc-goethe20', 1832, 1565, 240, Y.goethe20],
    ['gc-waller', 1650, 2106, 230, Y.waller],
    ['gc-cedar', 1945, 1940, 230, R.cedar30, R.cedar42],
  ]);
  group(g, 'gc-astor1210', 1904, 1758, 260, astor1210);
  drive(g);
  towers(g);
  group(g, 'gc-newberry', 1749, 2042, 2400, newberry);
  group(g, 'gc-drive1100', 2065, 1931, 2400, drive1100);
  Q.places(g);
  quarter(g, 'gc-places', 1760, 1650, [
    ['gc-chrysostom', 1630, 1285, 240, Q.chrysostom],
    ['gc-goudy', 1921, 1602, 190, Q.goudy],
    ['gc-slit', 1696, 1187, 260, Q.slit],
    ['gc-head2', 1801, 1281, 260, Q.heads[0]],
    ['gc-head3', 1857, 1619, 260, Q.heads[1]],
    ['gc-head4', 2069, 2005, 260, Q.heads[2]],
    ['gc-head5', 1921, 2080, 260, Q.heads[3]],
    ['gc-well1', 1797, 1653, 260, Q.wells[0]],
    ['gc-well2', 1970, 2080, 260, ...Q.wells.slice(1)],
    ['gc-mariano', 1811, 2022, 190, Q.mariano],
  ]);
  clear(g, 1930.6, 1703.9, 2, { trees: false, furniture: false, buildings: true }); // 1221 Astor: lower in the survey than it is
  quarter(g, 'gc-more', 1860, 1450, [
    ['gc-astor1308', 1862, 1532, 230, X.astor1308],
    ['gc-astor1416', 1847, 1303, 230, X.astor1416, X.astor1415],
    ['gc-astor1518', 1842, 1094, 230, X.astor1518, X.astor1511],
    ['gc-astor1223', 1919, 1698, 230, X.astor1223],
    ['gc-scott52', 1912, 1655, 230, X.scott52],
    ['gc-schiller10', 1778, 1332, 230, X.schiller10],
    ['gc-fisher', 1778, 1746, 200, X.fisher],
  ]);
  quarter(g, 'gc-block1', 1790, 1680, [
    ['gc-state1234', 1752, 1640, 230, K.state1234],
    ['gc-state1243', 1778, 1632, 230, K.state1243, K.state1247],
    ['gc-state1201', 1782, 1771, 230, K.state1201],
    ['gc-scott17', 1836, 1691, 230, K.scott17],
    ['gc-scott23', 1857, 1690, 230, K.scott23],
    ['gc-scott24', 1847, 1670, 230, K.scott24],
    ['gc-astor1201', 1935, 1762, 230, K.astor1201],
    ['gc-astor1214', 1894, 1708, 230, K.astor1214],
  ]);
  quarter(g, 'gc-block2', 1880, 1500, [
    ['gc-ritchie', 1932, 1548, 230, V.ritchie],
    ['gc-lsd1250', 2037, 1601, 300, V.drive1250],
    ['gc-state1328', 1746, 1467, 230, V.state1328],
    ['gc-state1347', 1775, 1407, 230, V.state1347],
    ['gc-state1415', 1777, 1298, 230, V.state1415],
    ['gc-astor1525', 1869, 1074, 230, V.astor1525],
  ]);
  quarter(g, 'gc-block3', 1645, 1240, [
    ['gc-dearborn1247', 1675, 1630, 230, V.dearborn1247],
    ['gc-dearborn1500', 1624, 1161, 230, V.dearborn1500],
    ['gc-dearborn1450', 1632, 1200, 260, V.dearborn1450],
    ['gc-dearborn1421', 1665, 1265, 230, V.dearborn1421],
    ['gc-schiller50w', 1616, 1342, 230, V.schiller50w],
  ]);
  quarter(g, 'gc-south1', 1990, 2015, [
    ['gc-bellevue43', 1962, 2059, 230, ...O.bellevue],
    ['gc-bellevue67', 2034, 2059, 230, ...O.bellevueEast],
    ['gc-bellevue52', 1975, 2027, 230, ...O.bellevueNorth],
    ['gc-cedar19', 2000, 1968, 240, ...O.cedar],
    ['gc-cedar60', 2000, 1938, 230, ...O.cedarNorth],
  ]);
  quarter(g, 'gc-south2', 1950, 1862, [
    ['gc-elm21', 1882, 1878, 230, ...O.elmWest],
    ['gc-elm51', 1985, 1877, 240, ...O.elmEast],
    ['gc-elm38', 1950, 1850, 250, ...O.elmNorth],
  ]);
  shops(g);
}
