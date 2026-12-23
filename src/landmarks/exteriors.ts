import type { Game } from '../game/game';
import { honeycomb } from './exteriors/honeycomb';
import { clear, group } from './exteriors/kit';
import * as N from './exteriors/monuments';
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
}
