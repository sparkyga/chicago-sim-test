import type { Game } from '../../game/game';
import { vacate } from '../exteriors/house';
import { clearWall, group } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import * as C from './westtown-corners';
import { BATH, grounds, SHELTER } from './westtown-grounds';
import * as H from './westtown-houses';
import * as R from './westtown-row';
import * as S from './westtown-schools';
import * as T from './westtown-triangle';
import * as N from './westtown-north';
import { PULASKI, pulaskiHouse } from './westtown-pulaski';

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
  for (const r of [T.BROWNONE, T.GABLED, T.GLASSED, T.STRIPED]) gone(r); group(g, 'divisionrow', -1419, 1876, 'chunk', T.divisionRow); group(g, 'noblesquare', -1284, 1872, 'chunk', T.squareEnds);
  gone(N.LOFT); group(g, 'paintedloft', -1447, 707, 'chunk', N.paintedLoft); gone(N.SLATS); group(g, 'slats', -1325, 1065, 'chunk', N.slats); gone(N.SILVER, [-1351.5, 991.6]); group(g, 'silver', -1350, 970, 'chunk', N.silver);
  gone(H.PRIORY); group(g, 'kostkapriory', -964, 1558, 'chunk', H.priory);
  gone(R.HALL); gone(R.RECTORY); group(g, 'trinityparish', -1063, 2007, 'chunk', R.parishHall, R.rectory); gone(R.ALLIANCE); group(g, 'alliance', -1317, 1814, 'chunk', R.alliance); gone(R.TAVERN); gone(R.TWIN); group(g, 'greenviewcorner', -1265, 1820, 'chunk', R.tavern);
  gone(R.CLAY); gone(C.LIME); group(g, 'clayfront', -1197, 2020, 'chunk', R.clayFront, C.limeFront); gone(R.ANGLE); group(g, 'augustacorner', -1415, 2232, 'chunk', R.augustaCorner); gone(R.DECO); group(g, 'decofront', -1373, 1806, 'chunk', R.deco);
  gone(C.POINT); group(g, 'noblepoint', -1024, 2163, 'chunk', C.noblePoint); gone(C.POTOMAC); group(g, 'potomac', -1174, 1654, 'chunk', C.potomac); gone(C.GABLE); group(g, 'gablehouse', -1169, 1462, 'chunk', C.gableHouse); gone(C.DRIVEIN); group(g, 'drivein', -970, 1056, 'chunk', C.driveIn);
  gone(C.STAND); group(g, 'hamburger', -1431, 1911, 'chunk', C.stand); gone(C.CHECKS); group(g, 'checks', -1451, 856, 'chunk', C.checks);
  gone(BATH); gone(SHELTER); grounds(g);
}
