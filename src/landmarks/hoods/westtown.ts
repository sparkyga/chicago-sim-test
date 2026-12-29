import type { Game } from '../../game/game';
import { vacate } from '../exteriors/house';
import { clearWall, group } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import * as V from './westtown-avenue';
import * as Z from './westtown-bosworth';
import * as C from './westtown-corners';
import { BATH, grounds, SHELTER } from './westtown-grounds';
import * as H from './westtown-houses';
import * as R from './westtown-row';
import * as S from './westtown-schools';
import * as T from './westtown-triangle';
import * as N from './westtown-north';
import * as W from './westtown-new';
import * as X from './westtown-more';
import { halls } from './halls';
import { ELSTON } from './halls-elston';
import { STORES } from './halls-stores';
import { PULASKI, pulaskiHouse } from './westtown-pulaski';
import { fishHouse } from './westtown-today';

/** West Town: what is added by hand to schools, churches, parks and houses, see world/book/westtown.ts for the walls themselves. */
export function westtown(g: Game) {
  /** Take a mapped building away that is drawn whole here. */
  const gone = (ring: XZ[], at?: XZ) => vacate(g, ring, at ?? [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length]);
  gone(PULASKI); group(g, 'pulaskihouse', -1105, 1474, 'chunk', pulaskiHouse);
  gone(S.TRINITY); group(g, 'trinityhigh', -1182, 1880, 'chunk', S.trinityHigh);
  gone(S.GRADE); group(g, 'gradeschool', -1117, 1927, 'chunk', S.gradeSchool);
  gone(S.PEABODY); group(g, 'peabody', -1190, 2217, 'chunk', S.peabody);
  gone(S.MONTESSORI); gone(S.GYM); group(g, 'montessori', -1190, 1808, 'chunk', S.montessori, S.montessoriGym);
  gone(S.ROWE); group(g, 'rowemiddle', -1127, 2220, 'chunk', S.roweMiddle);
  gone(S.KOSTKA); group(g, 'kostkaschool', -1005, 1650, 'chunk', S.kostkaSchool);
  gone(H.SETTLEMENT); group(g, 'settlement', -1068, 2215, 'chunk', H.settlement);
  gone(H.PLACE); gone(H.RED); gone(H.LEWIS); group(g, 'lewistowers', -1330, 1916, 'chunk', H.wickerPlace, H.redHouse, H.lewis, R.moonWall);
  gone(H.HADDON); group(g, 'haddon1521', -1341, 1977, 'chunk', H.haddon);
  gone(S.ROWE_OLD); group(g, 'roweold', -1212, 1356, 'chunk', S.roweOld);
  gone(H.ENGINE); group(g, 'engine30', -1422, 1964, 'chunk', H.engine30);
  // In the photographs nothing stands before these doors.
  for (const [a, b, c, d, deep] of [[-1201.4, 1391, -1202, 1320, 14], [-1434, 1961, -1433.9, 1968, 5], [-1110, 1449.6, -1128, 1450, 7], [-1068, 2228.1, -1053, 2227.7, 13], [-1169, 1859.3, -1197, 1859.8, 6], [-1203, 2234.6, -1176, 2233.8, 7], [-1196, 1827.2, -1159, 1826.6, 5]]) clearWall(g, a, b, c, d, deep, { furniture: false });
  gone(T.CORNER); group(g, 'whitecorner', -1373, 1874, 'chunk', T.whiteCorner); gone(T.GLAZED); group(g, 'glazedbank', -1363, 1817, 'chunk', T.glazed, T.bankFront);
  for (const r of [T.BROWNONE, T.GABLED, T.STRIPED]) gone(r); group(g, 'divisionrow', -1419, 1876, 'chunk', T.divisionRow); group(g, 'noblesquare', -1284, 1872, 'chunk', T.squareEnds);
  gone(N.LOFT); group(g, 'paintedloft', -1447, 707, 'chunk', N.paintedLoft); gone(N.SLATS); group(g, 'slats', -1325, 1065, 'chunk', N.slats); gone(N.SILVER, [-1351.5, 991.6]); group(g, 'silver', -1350, 970, 'chunk', N.silver);
  gone(H.PRIORY); group(g, 'kostkapriory', -964, 1558, 'chunk', H.priory);
  gone(R.HALL); gone(R.RECTORY); group(g, 'trinityparish', -1063, 2007, 'chunk', R.parishHall, R.rectory); gone(R.ALLIANCE); group(g, 'alliance', -1317, 1814, 'chunk', R.alliance); gone(R.TAVERN); gone(R.TWIN); group(g, 'greenviewcorner', -1265, 1820, 'chunk', R.tavern);
  gone(R.CLAY); gone(C.LIME); group(g, 'clayfront', -1197, 2020, 'chunk', R.clayFront, C.limeFront); gone(R.ANGLE); group(g, 'augustacorner', -1415, 2232, 'chunk', R.augustaCorner); gone(R.DECO); group(g, 'decofront', -1373, 1806, 'chunk', R.deco);
  gone(C.POINT); group(g, 'noblepoint', -1024, 2163, 'chunk', C.noblePoint); gone(C.POTOMAC); group(g, 'potomac', -1174, 1654, 'chunk', C.potomac); gone(C.GABLE); group(g, 'gablehouse', -1169, 1462, 'chunk', C.gableHouse); gone(W.DRIVEIN); group(g, 'drivein', -970, 1056, 'chunk', W.driveIn);
  gone(C.STAND); group(g, 'hamburger', -1431, 1911, 'chunk', C.stand); gone(C.CHECKS); group(g, 'checks', -1451, 856, 'chunk', C.checks);
  // Built since 2017.
  gone(W.ASH1235, [-1424, 1725.1]); gone(W.ASH1235, [-1421.2, 1717.6]); group(g, 'ash1235', -1437, 1721, 'chunk', W.ashSouth); gone(W.ASH1257, [-1428.6, 1658.8]); group(g, 'ash1257', -1438, 1650, 'chunk', W.ashNorth);
  for (const r of [W.BOS1238, W.BOS1232, W.BOS1228, W.BOS1220]) gone(r); group(g, 'bosworthnew', -1357, 1741, 'chunk', W.bosworthNew); gone(W.ALLY, [-740, 769.7]); group(g, 'ally', -738, 770, 'chunk', W.ally); group(g, 'wt-toilet', -1431.4, 1813.4, 160, W.toilet);
  gone(Z.PIXEL); group(g, 'wt-pixel', -935, 1131, 'chunk', Z.pixel); gone(Z.RED1308); group(g, 'wt-bosworth1308', -1360, 1618, 'chunk', Z.bosworthWest); gone(Z.ROSY1233); group(g, 'wt-bosworth1233', -1329, 1728, 'chunk', Z.bosworthSouth);
  for (const r of [Z.WAVE, Z.PALE1321, Z.DECK1335]) gone(r); group(g, 'wt-bosworth1301', -1331, 1590, 'chunk', Z.bosworthEast); gone(Z.TAN1450); gone(Z.BLUE1420); group(g, 'wt-bosworth1420', -1374, 1325, 'chunk', Z.bosworthNorth);
  gone(Z.SLAB1512); gone(Z.BUFF1525, [-1345.3, 1157.5]); gone(Z.BUFF1525, [-1344.2, 1149.8]); group(g, 'wt-bosworth1512', -1365, 1172, 'chunk', Z.bosworthFar); gone(Z.FRAME1235, [-1225.4, 1726.6]); gone(Z.SAND1302); group(g, 'wt-greenview', -1250, 1680, 'chunk', Z.greenviewNew);
  gone(X.BLUETOP); group(g, 'wt-noble1213', -1030, 1790, 'chunk', X.nobleNew); group(g, 'wt-noble1420', -1080, 1353, 'chunk', X.nobleFlats); gone(X.CEDAR); group(g, 'wt-cleaver1229', -1137, 1738, 'chunk', X.cleaverSouth); gone(X.GREY1316); gone(X.WHITE1308); group(g, 'wt-cleaver1316', -1168, 1600, 'chunk', X.cleaverPark);
  for (const r of [X.DUSK1545, X.GREY1538, X.DARK1518, X.CAGE1522]) gone(r); group(g, 'wt-thomas', -1350, 2045, 'chunk', X.thomasNew);
  gone(V.ACE); group(g, 'wt-ace', -1427, 2191, 'chunk', V.ashlandNew); group(g, 'wt-ashland1435', -1445, 1328, 'chunk', V.ashlandSteps); gone(V.MIL1138); gone(V.MIL1140); group(g, 'wt-milwaukee1138', -1258, 1956, 'chunk', V.milwaukeeNew); gone(V.CREAM1300); group(g, 'wt-cleaver1300', -1166, 1635, 'chunk', V.cleaverCorner);
  gone(V.SLATE1410, [-1277.5, 1399]); group(g, 'wt-greenview1410', -1273, 1398, 'chunk', V.greenviewSlate); gone(V.BOARDS1414, [-1104.3, 1814.6]); group(g, 'wt-division1414', -1105, 1825, 'chunk', V.divisionBoards);
  gone(V.MOON1340); group(g, 'wt-greenview1340', -1268, 1521, 'chunk', V.greenviewMoon); group(g, 'wt-greenview1362', -1270, 1454, 'chunk', V.greenviewCorner); group(g, 'wt-greenview1434', -1272, 1324, 'chunk', V.greenviewCurls);
  group(g, 'wt-hardware', -756, 908, 'chunk', V.northStore);
  group(g, 'wt-fishhouse', -1428, 2139, 'chunk', fishHouse);
  halls(g, [...ELSTON, ...STORES]);
  gone(BATH); gone(SHELTER); grounds(g);
}
