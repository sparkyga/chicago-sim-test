import type { Game } from '../game/game';
import { BELMONT, boats, DIVERSEY } from './exteriors/harbors';
import { honeycomb } from './exteriors/honeycomb';
import { clear, clearWall, group } from './exteriors/kit';
import * as L from './exteriors/lakeview';
import * as N from './exteriors/monuments';
import * as O from './exteriors/northside';
import * as P from './exteriors/parks';
import * as S from './exteriors/statues';

/** Signs, statues and small structures that make the places on the map recognisable from the street.
 *  Each group is one site of 150 to 250 m with at most three draw calls. */
export function exteriors(g: Game) {
  clear(g, 1463, 240, 13);
  group(g, 'honeycomb', 1463, 240, 'chunk', honeycomb);

  // Lincoln Park, north to south.
  for (const [x, z, r] of [[1448.9, -1806.4, 5], [1542.4, -1465.3, 6], [944.1, -1399.9, 9], [959.1, -1301, 6], [627.2, -3218.9, 6], [1314.4, -2115.5, 7], [1226.5, -306.9, 9], [1707.1, 870.3, 4], [1638, 818.5, 12]]) clear(g, x, z, r);
  // These the map only knows as boxes, so they are drawn here instead.
  for (const [x, z, r] of [[1586, 273, 6], [2074.5, 964.5, 4], [1541.2, 785.4, 4]]) clear(g, x, z, r, { trees: false, furniture: false, buildings: true });
  for (const [x, z, r] of [[1588, 272, 16], [2074.5, 964.5, 15], [1541.2, 785.4, 7]]) clear(g, x, z, r);
  group(g, 'grant', 1588, 272, 'chunk', N.grant);
  group(g, 'chess', 2074, 964, 'chunk', N.chess);
  group(g, 'couch', 1541, 785, 'chunk', N.couch);
  group(g, 'kwanusila', 627, -3219, 220, S.totem);
  group(g, 'haring', 1314, -2115, 240, S.haring);
  group(g, 'alarm', 1449, -1806, 200, S.alarm);
  group(g, 'signal', 1542, -1465, 200, S.signal);
  group(g, 'goethe', 950, -1350, 220, S.goethe, S.hamilton);
  group(g, 'storks', 1226, -307, 180, S.storks);
  group(g, 'lincoln', 1665, 840, 200, S.lincoln, S.fountainGirl);
  for (const [x, z, r] of [[489.6, -193.1, 4], [466.4, -160.3, 4], [505.7, -21.9, 4], [306.2, -189.3, 4], [-2251.4, 1330.8, 3.5], [-2217.6, 1366.2, 8], [-1425.2, 1824.5, 5], [-2043.6, 2252.7, 2.5], [-2229, -2590.4, 2]]) clear(g, x, z, r);
  group(g, 'oz', 440, -140, 230, P.tinMan, P.scarecrow, P.cowardlyLion, P.dorothy);
  group(g, 'wickerpark', -2235, 1348, 180, P.wicker, P.gurgoyle);
  group(g, 'triangle', -1425, 1824, 170, P.algren);
  group(g, 'coil', -2043, 2252, 120, P.coil);
  group(g, 'rat', -2229, -2590, 110, P.rat);

  // Lake View: theatres and taverns.
  for (const w of [[-724.2, -3308, -735.8, -3326.6], [-507.3, -2946.7, -519.2, -2965.9], [-1157.6, -3366, -1157.3, -3354], [-330, -2176, -329.4, -2160], [73.4, -2110.3, 73.9, -2087.4], [-1118, -2186.2, -1132.2, -2185.9], [-1153.6, -1714.4, -1153.8, -1724.1], [-340, -3215, -351.9, -3214.9], [-351.9, -3214.9, -351.8, -3206.4]]) clearWall(g, w[0], w[1], w[2], w[3]);
  group(g, 'metro', -730, -3317, 190, L.metro);
  group(g, 'murphys', -340, -3211, 190, L.murphys);
  group(g, 'sluggers', -513, -2956, 180, L.sluggers);
  group(g, 'southport', -1157, -3360, 180, L.mercury);
  group(g, 'vic', -330, -2168, 180, L.vic);
  group(g, 'briar', 74, -2099, 190, L.briar);
  group(g, 'schubas', -1120, -2184, 180, L.schubas);
  group(g, 'athenaeum', -1155, -1720, 200, L.athenaeum);
  for (const [x, z] of O.PYLONS) clear(g, x, z, 2.2);
  clearWall(g, 25.8, -3212, 25.6, -3222.4); clearWall(g, 27, -3047.8, 26.8, -3063.4, 5); clear(g, 446.5, -2365, 3); clear(g, 845, -3221, 6); clear(g, 789.4, -2803.5, 4); clear(g, -966, -3757, 8);
  group(g, 'halsted1', 38, -3270, 210, O.pylons(-3420, -3150), O.centerOnHalsted);
  group(g, 'halsted2', 42, -3000, 210, O.pylons(-3150, -2850), O.townHall);
  group(g, 'halsted3', 52, -2620, 220, O.pylons(-2850, -2450));
  group(g, 'halsted4', 60, -2250, 220, O.pylons(-2450, -2050));
  group(g, 'nettelhorst', 440, -2362, 150, O.fabric);
  group(g, 'altavista', -540, -3540, 190, O.altaVista);
  group(g, 'wunders', -690, -3700, 200, O.wunders);
  group(g, 'wundersgate', -966, -3757, 160, O.wundersGate);
  group(g, 'birds', 845, -3222, 160, O.birds);
  group(g, 'dogbeach', 793, -2805, 150, O.dogBeach);
  group(g, 'hamlin', -2356, -1772, 130, O.hamlinSign);
  group(g, 'lathrop', -2404, -1162, 170, O.lathrop);
  group(g, 'belmontharbor', 1005, -2715, 330, boats(BELMONT, 0.5));
  group(g, 'diverseyharbor', 1340, -1120, 340, boats(DIVERSEY, 0.5));
}
