import type { Game } from '../game/game';
import { acts } from './exteriors/acts';
import { altaLamps, altaVista, clearRow } from './exteriors/altavista';
import * as H from './exteriors/churches';
import * as R from './exteriors/clarkstreet';
import { clockTower, hamlinHouse } from './exteriors/fieldhouses';
import { centerOnHalsted, townHall } from './exteriors/halsted';
import { BELMONT, boats, DIVERSEY } from './exteriors/harbors';
import { honeycomb } from './exteriors/honeycomb';
import { clear, clearWall, group, shell } from './exteriors/kit';
import * as L from './exteriors/lakeview';
import * as A from './exteriors/lincolnpark';
import * as N from './exteriors/monuments';
import * as O from './exteriors/northside';
import * as T from './exteriors/oldtown';
import * as P from './exteriors/parks';
import * as S from './exteriors/statues';
import { endWalls, UNDER } from './exteriors/trail';
import * as W from './exteriors/west';
import { corner, sheffield, waveland } from './exteriors/rooftops';
import { school } from './exteriors/nettelhorst';
import { southport } from './exteriors/southport';
import { clarkAddison, clarkNorth } from './exteriors/taverns';
import { lowerFar, offices, plazaSigns, sportsbook, zachary } from './exteriors/wrigleyville';

/** Signs, statues and small structures that make the places on the map recognisable from the street.
 *  Each group is one site of 150 to 250 m with two draw calls, plus one or two where something moves. */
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
  g.world.cut(-742, -3311, 24.4); g.world.cut(-525, -2945, 17); // to the cornices the fronts below stop at
  group(g, 'metro', -730, -3317, 210, R.metro);
  clear(g, -333, -3208, 10, { trees: false, furniture: false, buildings: true });
  // Around the ballpark. The survey is from 2017, when these were building sites, so its heights are those of cranes.
  for (const [x, z] of [[-601, -3082], [-590, -3200], [-385, -3050]]) g.world.cut(x, z);
  lowerFar(g.world, [[-652, -3114], [-606, -3036], [-564, -3030], [-564, -3044], [-619, -3133]], 36); lowerFar(g.world, [[-438.5, -3041], [-438.5, -3036.5], [-376.5, -3036.5], [-376.5, -3064]], 17.4);
  group(g, 'zachary', -600, -3080, 'chunk', zachary);
  group(g, 'offices', -590, -3190, 'chunk', offices);
  group(g, 'sportsbook', -400, -3045, 'chunk', sportsbook);
  group(g, 'gallagherway', -580, -3125, 200, plazaSigns);
  group(g, 'murphys', -340, -3211, 'chunk', R.murphys);
  // Bars: the corner across from the marquee and the row north of the hotel, without the trees that hide them.
  for (const [x, z] of [[-551, -2993], [-572, -2990], [-508, -3005], [-480, -3005], [-440, -2990], [-338, -3047], [-661, -3165], [-665, -3176], [-668, -3184], [-674, -3188], [-672, -3199], [-704, -3335]]) g.world.cut(x, z);
  for (const r of [[[-572, -3015], [-540, -3014], [-530, -2997], [-536, -2990], [-546, -3008], [-572, -3007.5]], [[-655, -3212], [-645, -3190], [-652, -3184], [-663, -3205], [-684, -3207], [-684, -3213]], [[-524, -3016], [-512, -2994], [-520, -2994], [-527, -3010]], [[-357, -3058], [-347, -3058], [-347, -3036], [-330, -3036], [-330, -3030], [-357, -3030]], [[-723, -3343], [-713, -3324], [-705, -3329], [-712, -3347]], [[-731, -3337], [-737, -3333], [-748, -3351], [-742, -3355]]] as [number, number][][]) g.world.clearing(r, { furniture: false, cars: false });
  group(g, 'clarkaddison', -505, -3000, 'chunk', clarkAddison);
  group(g, 'clarknorth', -680, -3215, 'chunk', clarkNorth);
  // The houses with stands on their roofs, the firehouse and the caretaker's house. Trees stay out of the empty lot and from under the stands.
  for (const [x, z] of [[-549, -3197], [-541, -3250], [-531, -3253], [-524, -3253], [-516.5, -3254], [-505, -3248], [-493.5, -3255], [-485.5, -3243], [-478.5, -3243], [-395, -3243], [-339, -3066], [-332, -3085], [-332, -3095], [-335, -3109], [-330, -3150], [-330, -3160], [-333, -3172], [-333, -3186]]) g.world.cut(x, z);
  g.world.clearing([[-347.5, -3117.4], [-347.5, -3145.4], [-313, -3145.8], [-313, -3117.2]], { trees: true, furniture: true, cars: true });
  for (const r of [[-548, -3238, -537, -3226], [-522, -3236, -487, -3224], [-357, -3180, -347, -3143], [-357, -3098, -347, -3062]]) g.world.clearing([[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], { furniture: false, cars: false });
  group(g, 'waveland', -510, -3245, 'chunk', waveland);
  group(g, 'waveland-east', -395, -3245, 'chunk', corner);
  group(g, 'sheffield', -336, -3125, 'chunk', sheffield);
  group(g, 'sluggers', -513, -2956, 200, R.sluggers);
  // Southport Avenue on both sides of the Music Box, which has a file of its own.
  for (const [x, z] of [[-1145, -3325], [-1140, -3338], [-1140, -3360], [-1148, -3380], [-1148, -3387], [-1148, -3395], [-1145, -3242], [-1140, -3253]]) g.world.cut(x, z);
  g.world.clearing([[-1167, -3399], [-1157, -3399], [-1155.5, -3322], [-1166, -3322]], { furniture: false, cars: false }); g.world.clearing([[-1165, -3260], [-1155, -3260], [-1155, -3239], [-1165, -3239]], { furniture: false, cars: false });
  group(g, 'southport', -1150, -3340, 'chunk', southport);
  group(g, 'vic', -330, -2168, 180, L.vic);
  group(g, 'briar', 74, -2099, 190, L.briar);
  group(g, 'schubas', -1120, -2184, 180, L.schubas);
  group(g, 'athenaeum', -1155, -1720, 200, L.athenaeum);
  for (const [x, z] of O.PYLONS) { clear(g, x, z, 2.2, { cars: true }); clear(g, x, z, 5.4, { furniture: false }); } // no crown in front of the rainbow
  clearWall(g, 25.8, -3212, 25.6, -3222.4); clearWall(g, 27, -3047.8, 26.8, -3063.4, 5); clear(g, 446.5, -2365, 3); clear(g, 845, -3221, 6); clear(g, 789.4, -2803.5, 4); clear(g, -960, -3746, 9);
  group(g, 'halsted1', 38, -3270, 210, O.pylons(-3420, -3150));
  clear(g, 3.4, -3160, 9, { trees: false, furniture: false, buildings: true }); clear(g, 4.5, -3053, 6, { trees: false, furniture: false, buildings: true });
  clearWall(g, 27.1, -3150.4, 26.6, -3176, 7); clearWall(g, 26, -3207, 25.7, -3222, 8); clearWall(g, 27, -3049, 26.8, -3062, 7);
  group(g, 'center', 5, -3174, 'chunk', centerOnHalsted);
  group(g, 'townhall', 12, -3055, 'chunk', townHall);
  group(g, 'halsted2', 42, -3000, 210, O.pylons(-3150, -2850));
  group(g, 'halsted3', 52, -2620, 220, O.pylons(-2850, -2450));
  group(g, 'halsted4', 60, -2250, 220, O.pylons(-2450, -2050));
  for (const [x, z] of [[436, -2397], [385, -2400]]) g.world.cut(x, z);
  g.world.clearing([[416, -2380], [458, -2380], [458, -2351], [416, -2351]], { furniture: true, cars: false }); g.world.clearing([[449.5, -2412], [459, -2412], [459, -2378], [449.5, -2378]], { furniture: false, cars: false });
  group(g, 'nettelhorst', 432, -2385, 'chunk', school);
  clearRow(g);
  group(g, 'altavista1', -540, -3500, 'chunk', altaVista(0, 10));
  group(g, 'altavista2', -541, -3575, 'chunk', altaVista(10, 20));
  group(g, 'altavista', -540, -3540, 190, altaLamps);
  for (let i = 0; i < 5; i++) group(g, `wunders${i + 1}`, -950 + i * 82, i > 2 ? -3710 : -3762, 150, O.wunders(-991 + i * 82, -909 + i * 82));
  group(g, 'wundersgate', -960, -3746, 170, O.wundersGate);
  group(g, 'birds', 845, -3222, 160, O.birds);
  group(g, 'dogbeach', 793, -2805, 150, O.dogBeach);
  group(g, 'hamlin', -2358, -1783, 130, O.hamlinSign);
  clear(g, 949.5, -963.5, 3);
  group(g, 'northpond', 949, -963, 130, O.northPond);
  group(g, 'lathrop', -2405, -1164, 170, O.lathrop);
  group(g, 'belmontharbor', 1005, -2715, 330, boats(BELMONT, 0.5));
  group(g, 'diverseyharbor', 1340, -1120, 340, boats(DIVERSEY, 0.5));

  // Lincoln Park: theatres, taverns, mansions and the buildings in the park.
  for (const w of [[-2, -719, 10, -707.5], [29.3, -661.1, 18.9, -671.1], [83.1, -956.7, 82.8, -971.2], [128.1, 834, 127.4, 806], [-111.1, 216.7, -126, 217.1], [-1206.2, -204.9, -1200.9, -200], [-1175.7, -226.5, -1180.7, -231.4], [701, -1164.2, 691.2, -1160], [689.9, -1438.5, 704.4, -1439], [1639.6, -766.6, 1595.1, -827.9], [1319.9, 83.5, 1314.7, 104.2], [1211.3, -694.2, 1258.8, -700.6]]) clearWall(g, w[0], w[1], w[2], w[3], 6);
  clear(g, 1337, 98, 8, { trees: false, furniture: false, buildings: true });
  clear(g, -83.5, -500, 4); clear(g, 1385.7, -471.5, 7); clear(g, 1009.6, -107, 4);
  group(g, 'lincolnave', 12, -690, 190, A.biograph, A.lincolnHall);
  group(g, 'kingston', 83, -964, 170, A.kingston);
  group(g, 'steppenwolf', 128, 820, 200, A.steppenwolf);
  group(g, 'armitage', -118, 217, 170, A.oldTownSchool);
  group(g, 'pequods', -1200, -205, 170, A.pequods);
  group(g, 'dewes', 698, -1160, 200, A.dewes);
  group(g, 'brewster', 700, -1445, 190, A.brewster);
  group(g, 'depaul', -83, -500, 150, A.depaul);
  group(g, 'massacre', 1010, -107, 150, A.massacre);
  group(g, 'terracotta', -500, -1726, 'chunk', A.terracotta);
  group(g, 'notebaert', 1235, -697, 200, A.notebaert);
  group(g, 'theateronthelake', 1605, -788, 'chunk', A.onTheLake);
  group(g, 'brauer', 1332, 97, 'chunk', A.brauer);
  group(g, 'lilygate', 1386, -471, 150, A.lilyGate);
  clear(g, 736, -3541, 9, { trees: false, furniture: false, buildings: true });
  group(g, 'clocktower', 730, -3547, 'chunk', clockTower);
  clear(g, -2487, -1918, 14, { trees: false, furniture: false, buildings: true });
  group(g, 'hamlinhouse', -2487, -1918, 'chunk', hamlinHouse);

  // Old Town and the Gold Coast.
  for (const w of [[1253.4, 936, 1253.2, 915], [1257.6, 1054.7, 1257.5, 1047.7], [1573.9, 902.1, 1563.4, 879.5], [1744.8, 1443.4, 1744.4, 1418.9], [1948.4, 1085.5, 1948.6, 1067.4], [1779.5, 1541, 1779.7, 1557], [1974.7, 2121.5, 2011.2, 2121.1]]) clearWall(g, w[0], w[1], w[2], w[3], 6);
  clear(g, 1957.5, 1076.4, 4);
  for (const [x, z, r] of [[1795.1, 1012.1, 7], [1863.5, 1370, 5], [1438, 893, 14]]) clear(g, x, z, r, { trees: false, furniture: false, buildings: true });
  group(g, 'wells', 1255, 990, 210, T.secondCity, T.zanies);
  group(g, 'history', 1534, 890, 220, T.history);
  group(g, 'playboy', 1744, 1431, 170, T.playboy);
  group(g, 'archbishop', 1794, 1012, 'chunk', T.archbishop);
  group(g, 'surgical', 1949, 1076, 190, T.surgical);
  group(g, 'charnley', 1864, 1370, 'chunk', T.charnley);
  group(g, 'ambassador', 1780, 1549, 180, T.ambassador);
  group(g, 'esquire', 1993, 2121, 210, T.esquire);
  group(g, 'oakbeach', 2250, 1885, 220, T.oakBeach);
  group(g, 'moody', 1440, 896, 'chunk', H.moody);

  // Wicker Park, Bucktown and the river.
  for (const w of [[-2220.6, 1131.2, -2232.4, 1121.5], [-2351.3, 1047.1, -2323, 1046.2], [-2270.7, 1912, -2270.9, 1903], [-1388.5, 1863.3, -1402.8, 1863.6], [-800.3, 1442.1, -800.2, 1458.1]]) clearWall(g, w[0], w[1], w[2], w[3], 6);
  clear(g, -1046, 679, 5, { trees: false, furniture: false, buildings: true });
  for (const [x, z, r] of [[-1037, 695, 5], [-797.4, 1476.5, 3], [-2264.5, 1066.5, 4], [-1172.1, 320.2, 2], [-1564.5, 719, 3], [-2937.2, -84.8, 3]]) clear(g, x, z, r);
  group(g, 'sixcorners', -2265, 1090, 220, W.flatIron, W.robey, W.myopic);
  group(g, 'rainbo', -2271, 1908, 170, W.rainbo);
  group(g, 'chopin', -1396, 1863, 180, W.chopin);
  group(g, 'saltshed', -766, 1476, 'chunk', W.saltShed);
  group(g, 'hideout', -1046, 679, 'chunk', W.hideout);
  group(g, 'cortland', -1185, 337, 'chunk', W.cortland);
  // Nothing parks or grows in these, and the benches up on the trail do not belong on the road below.
  UNDER.forEach(([x, z, drive], i) => { const h = drive !== undefined ? 9 : i === 5 ? 14 : 5; g.world.clearing([[x - 15, z - h], [x - 15, z + h], [x + 15, z + h], [x + 15, z - h]]); });
  group(g, 'trail606', -2235, 652, 220, W.trail606, endWalls(5), endWalls(6));
  group(g, 'trail1', -3096, 675, 160, endWalls(0));
  group(g, 'trail2', -2790, 665, 220, endWalls(1), endWalls(2), endWalls(3));
  group(g, 'trail3', -2488, 637, 160, endWalls(4));
  group(g, 'trail4', -2033, 649, 210, endWalls(7), endWalls(8));
  group(g, 'trail5', -1830, 645, 210, endWalls(9), endWalls(10));
  group(g, 'trail6', -1628, 639, 210, endWalls(11), endWalls(12));
  group(g, 'drive1', 1554, -680, 220, endWalls(13));
  group(g, 'drive2', 966, -2275, 220, endWalls(14));
  group(g, 'drive3', 1962, 781, 220, endWalls(15));
  group(g, 'walsh', -1564, 719, 130, W.walshSign);
  group(g, 'holstein', -2938, -84, 130, W.holsteinSign);

  // Churches: the map has them as stepped blocks, so near the player they are built from scratch.
  clear(g, 770, 846.7, 13, { trees: false, furniture: false, buildings: true }); // its corners average in the next chunk
  for (const [x, z] of [[-1176.1, -1762.9], [-991.2, 1559.6], [-1080.7, 1962.6], [-2637.7, 1996.4], [-1839.2, 469.5], [-485, -1726.1], [-506.2, -1726.1]]) clear(g, x, z, 7, { trees: false, furniture: false, buildings: true });
  for (const [x, z, r] of [[781, 812, 9], [765, 800, 8], [-1152, -1763, 12], [-1042, 1560, 12], [-1050, 1963, 14], [-2658, 1997, 9], [-1792, 472, 14], [730, -3547, 7]]) clear(g, x, z, r, { doors: true });
  // The laser survey took the edges and pinnacles of these buildings for tall trees. Nothing grows this close to their walls.
  const box = (x0: number, x1: number, z0: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ring = (...v: number[]) => Array.from({ length: v.length / 2 }, (_, i): [number, number] => [v[i * 2], v[i * 2 + 1]]);
  for (const r of [
    box(747.9, 789, 801, 890), box(-1229, -1153.5, -1778.5, -1745.8), box(-1040, -981, 1544.9, 1575.2), box(-1114.6, -1054, 1944, 1984), box(-2655, -2622, 1988, 2004), box(-1869, -1796.5, 452, 497), box(1856.6, 1871, 1357.5, 1379), box(1776, 1811, 994.5, 1024),
    ring(1410.9, 843, 1424, 841.5, 1442, 833.5, 1466.5, 885, 1466.5, 897, 1479.5, 912, 1479.5, 925, 1462, 943.6, 1410.9, 943.6), ring(1312, 105, 1318, 80, 1340, 69, 1352, 63.5, 1360.5, 79, 1350.5, 93, 1346, 111, 1348.5, 128, 1334, 137), ring(1488.6, 873, 1492.4, 871, 1519.4, 929.4, 1515.6, 931.2),
  ]) g.world.clearing(r, { furniture: false, cars: false });
  for (const [x, z] of [[-781.5, 1441.5], [-800.5, 1458.5], [-1165.5, 336.5], [-1200.5, 346.5]]) clear(g, x, z, 1.5, { furniture: false }); // the last two grew through the bridge
  for (const [x, z] of [[-1049.5, 1962.8], [-1789.5, 472.3]]) clear(g, x, z, 5, { furniture: false, cars: true }); // no trees or parked cars on the way to the church doors
  group(g, 'stmichael', 765, 842, 'chunk', H.stMichael);
  group(g, 'alphonsus', -1192, -1763, 'chunk', H.alphonsus);
  group(g, 'kostka', -1009, 1559, 'chunk', H.kostka);
  group(g, 'trinity', -1084, 1964, 'chunk', H.trinity);
  group(g, 'orthodox', -2638, 1996, 'chunk', H.orthodox);
  group(g, 'angels', -1832, 472, 'chunk', H.angels);
  // Spires and domes show from much further away than that.
  const s = shell(H.steeples());
  s.castShadow = false; s.name = 'steeples';
  g.stage.scene.add(s);
  acts(g);
}
