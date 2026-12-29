import { part } from '../core/part';
import type { Game } from '../game/game';
import { enter, type Parts } from './near';
import { acts } from './exteriors/acts';
import { angelsFar } from './exteriors/angelsfar';
import { steeples } from './exteriors/steeples';
import * as X from './exteriors/ahead';
import { vacate } from './exteriors/house';
import { Standins } from './exteriors/standins';
import { FRONTS } from './exteriors/fronts';
import { clear, clearWall, group, later, quarter } from './exteriors/kit';
import { kostkaFar } from './exteriors/kostkafar';
import { orthodoxFar } from './exteriors/orthodoxfar';
import { robeyFar } from './exteriors/robeyfar';
import { trinityFar } from './exteriors/trinityfar';
import { endWalls, UNDER } from './exteriors/trail';
import { crossings, riverMarks } from './exteriors/river';
import { C } from '../world/classes';
import { repave } from './ground';

// Drawings that come when somebody is near. What is needed for the whole map, or while this module registers, is imported above.
const { offices, plazaSigns, sportsbook, zachary } = later(() => import('./exteriors/wrigleyville'));
const LA = later(() => import('./exteriors/lathrop')), { arcades, play, works: lathropWorks } = LA;
const { lilyPool } = later(() => import('./exteriors/lilypool'));
const { history } = later(() => import('./exteriors/parkhouses'));
const { grant } = later(() => import('./exteriors/grant'));
const { passerelle } = later(() => import('./exteriors/passerelle'));
const WS = later(() => import('./exteriors/westside'));
const U = later(() => import('./exteriors/subway'));
const O = later(() => import('./exteriors/northside'));
const K = later(() => import('./exteriors/germania'));
const GC = later(() => import('./exteriors/goldcoast'));
const AV = later(() => import('./exteriors/altavista')), { altaLamps } = AV;
const HB = later(() => import('./exteriors/harbors'));
const H = later(() => import('./exteriors/churches'));
const { angels, angelsFront, angelsTop } = later(() => import('./exteriors/angels'));
const { kostka, kostkaFront, kostkaTop } = later(() => import('./exteriors/kostka'));
const { orthodox, orthodoxTop } = later(() => import('./exteriors/orthodox'));
const { robey } = later(() => import('./exteriors/robey'));
const { trinity, trinityFront, trinityTop } = later(() => import('./exteriors/trinity'));
const { bates } = later(() => import('./conservatory/fountain'));
const { brauer } = later(() => import('./exteriors/brauer'));
const R = later(() => import('./exteriors/clarkstreet'));
const { clockTower, hamlinHouse } = later(() => import('./exteriors/fieldhouses'));
const { centerOnHalsted, townHall } = later(() => import('./exteriors/halsted'));
const E = later(() => import('./exteriors/depaul'));
const { oldTownSchool } = later(() => import('./exteriors/aldine'));
const { archbishop } = later(() => import('./exteriors/archbishop'));
const { biograph } = later(() => import('./exteriors/biograph'));
const { charnley } = later(() => import('./exteriors/charnley'));
const J = later(() => import('./exteriors/dearborn'));
const { esquire } = later(() => import('./exteriors/esquire'));
const Z = later(() => import('./exteriors/bronzes'));
const { dewes } = later(() => import('./exteriors/dewes'));
const { garden } = later(() => import('./exteriors/garden'));
const { honeycomb } = later(() => import('./exteriors/honeycomb'));
const Y = later(() => import('./exteriors/latin'));
const D = later(() => import('./exteriors/houses'));
const { birds, club, dogBeach, station } = later(() => import('./exteriors/lakeside'));
const A = later(() => import('./exteriors/lincolnpark'));
const I = later(() => import('./exteriors/lincolnmonuments'));
const { chopin } = later(() => import('./exteriors/chopin'));
const { flatIron } = later(() => import('./exteriors/flatiron'));
const { moody } = later(() => import('./exteriors/moody'));
const { farmGate, southGate, westGate } = later(() => import('./exteriors/zoogates'));
const F = later(() => import('./exteriors/facades'));
const P = later(() => import('./exteriors/parks'));
const { secondCity } = later(() => import('./exteriors/secondcity'));
const G = later(() => import('./exteriors/stages'));
const { notebaert, prairie } = later(() => import('./exteriors/notebaert'));
const { row } = later(() => import('./exteriors/row'));
const { oglesby, restaurant } = later(() => import('./exteriors/northpond'));
const Q = later(() => import('./exteriors/shore'));
const { schubas, tiedHouse } = later(() => import('./exteriors/schubas'));
const S = later(() => import('./exteriors/statues'));
const { onTheLake } = later(() => import('./exteriors/totl'));
const WF = later(() => import('./exteriors/fountains'));
const { hideout, saltShed } = later(() => import('./exteriors/elston'));
const V = later(() => import('./exteriors/wells'));
const W = later(() => import('./exteriors/west'));
const { corner, sheffield, waveland } = later(() => import('./exteriors/rooftops'));
const { school } = later(() => import('./exteriors/nettelhorst'));
const { southport } = later(() => import('./exteriors/southport'));
const { clarkAddison, clarkNorth } = later(() => import('./exteriors/taverns'));

/** What registers here when somebody is near, see near.ts: the works and the banks along the river, the lake, the zoo and its gardens, the trail on the old railroad. */
export const OUTSIDE: Parts = {
  afloat: part(() => import('./exteriors/harbors'), (m) => m.afloat),
  zooHouses: part(() => import('./exteriors/zoohouses'), (m) => m.zooHouses),
  homestead: part(() => import('./zoo/homestead'), (m) => m.homestead),
  lakefront: part(() => import('./exteriors/lakefront'), (m) => m.lakefront),
  hook: part(() => import('./exteriors/hook'), (m) => m.hook),
  oakStreet: part(() => import('./exteriors/oakbeach'), (m) => m.oakStreet),
  southPond: part(() => import('./exteriors/southpond'), (m) => m.southPond),
  zooGrounds: part(() => import('./exteriors/zoogrounds'), (m) => m.zooGrounds),
  laflin: part(() => import('./exteriors/laflin'), (m) => m.laflin),
  visitorCourt: part(() => import('./exteriors/visitor'), (m) => m.visitorCourt),
  bloomingdale: part(() => import('./exteriors/bloomingdale'), (m) => m.bloomingdale),
  mends: part(() => import('./exteriors/mends'), (m) => m.mends),
  passages: part(() => import('./exteriors/passages'), (m) => m.passages),
  underpasses: part(() => import('./exteriors/underpasses'), (m) => m.underpasses),
  banks: part(() => import('./exteriors/banks'), (m) => m.banks),
  works: part(() => import('./exteriors/works'), (m) => m.works),
};

/** Signs, statues and small structures that make the places on the map recognisable from the street.
 *  Each group is one site of 150 to 250 m with two draw calls, plus one or two where something moves. */
export function exteriors(g: Game) {
  // Whoever jumps to a place looks at its front. The map parks its cars by rule, so one could stand right before their eyes.
  for (const [x, z, u, v] of Object.values(FRONTS)) {
    const l = Math.hypot(u - x, v - z), a = (u - x) / l, b = (v - z) / l, at = (f: number, s: number): [number, number] => [x + a * f - b * s, z + b * f + a * s], d = Math.min(l, 6);
    g.world.clearing([at(-0.5, -2.7), at(d, -2.7), at(d, 2.7), at(-0.5, 2.7)], { trees: false, furniture: false });
  }
  clear(g, 1463, 240, 13);
  group(g, 'honeycomb', 1463, 240, 'chunk', honeycomb);

  // Lincoln Park, north to south.
  for (const [x, z, r] of [[1448.9, -1806.4, 5], [1542.4, -1465.3, 6], [944.1, -1399.9, 9], [959.1, -1301, 6], [627.2, -3218.9, 6], [1312.5, -2115.5, 9], [1226.5, -306.9, 9], [1707.1, 870.3, 4], [1638, 818.5, 12]]) clear(g, x, z, r);
  // These the map only knows as boxes, so they are drawn here instead.
  for (const [x, z, r] of [[1586, 273, 6], [2074.5, 964.5, 4], [1541.2, 785.4, 4]]) clear(g, x, z, r, { trees: false, furniture: false, buildings: true });
  for (const [x, z, r] of [[1588, 272, 16], [2074.5, 964.5, 15], [1541.2, 785.4, 7]]) clear(g, x, z, r);
  // Under the terrace the footpath from the pond runs through to the drive.
  for (const [x, z, h, r] of X.THORNS) g.world.plant(x, z, h, r);
  g.world.regrade(X.PASSAGE.path, -99); for (const q of X.PASSAGE.stairs) g.world.regrade(q, -99); for (const q of X.PASSAGE.flanks) repave(g, q, { [C.STEPS]: C.GRASS }); repave(g, X.PASSAGE.ring, { [C.GRASS]: C.PATH, [C.LAWN]: C.PATH, [C.MEADOW]: C.PATH });
  group(g, 'grant', 1588, 272, 'chunk', grant);
  group(g, 'chess', 2074, 964, 'chunk', I.chess);
  group(g, 'couch', 1541, 785, 'chunk', I.couch);
  group(g, 'kwanusila', 627, -3219, 220, S.totem);
  g.world.clearing([[1261, -2124], [1279, -2124], [1291, -2084], [1261, -2084]], { cars: false }); clear(g, 1248, -2101, 5);
  group(g, 'haring', 1296, -2110, 240, garden);
  group(g, 'alarm', 1449, -1806, 200, Z.alarm);
  group(g, 'signal', 1542, -1465, 200, Z.signal);
  g.world.clearing([[939, -1412], [954, -1393], [934, -1367], [914, -1384]], { furniture: false, cars: false }); clear(g, 1542.4, -1465.3, 8, { furniture: false }); g.world.clearing([[1536, -1470], [1550, -1461], [1569, -1488], [1555, -1498]], { furniture: false, cars: false }); // the views everyone comes for
  group(g, 'goethe', 944, -1400, 220, Z.goethe);
  group(g, 'hamilton', 959, -1301, 220, Z.hamilton);
  group(g, 'storks', 1226, -307, 180, bates);
  group(g, 'lincoln', 1665, 840, 200, I.lincoln, S.fountainGirl);
  for (const [x, z, r] of [[489.6, -193.1, 4], [466.4, -160.3, 4], [505.7, -21.9, 4], [306.2, -189.3, 4], [-2251.4, 1330.8, 3.5], [-2217.6, 1366.2, 8], [-1425.2, 1824.5, 5], [-2043.6, 2252.7, 2.5], [-2229, -2590.4, 2]]) clear(g, x, z, r);
  group(g, 'oz', 440, -140, 230, P.tinMan, P.scarecrow, P.cowardlyLion, P.dorothy);
  group(g, 'wickerpark', -2235, 1348, 180, P.wicker, WF.gurgoyle, WS.wickerHouse);
  group(g, 'triangle', -1425, 1824, 170, WS.triangle, WF.algren, WS.by((m) => m.subway(-1437.7, 1821.8, -1)), WS.by((m) => m.subway(-1468.2, 1790.5, 1)));
  // Park lamps throw a small round light: at the fountain in Wicker Park, on the Triangle, at Holstein's door, on the ways up to The 606.
  for (const [x, z] of [...[0.985, 2.556, 4.127, 5.698].map((a) => [-2217.6 + Math.cos(a) * 9.6, 1366.2 + Math.sin(a) * 9.6]), [-1438.6, 1804.2], [-1438.4, 1832.6], [-1429.2, 1826.9], [-1420.9, 1821.4], [-1399.4, 1835.6], [-2914.6, -175.1], [-2907.4, -175.1], [-2729.8, 641.6], [-2726.4, 647.6], [-2720.4, 652.2], [-2709.2, 646.8], [-2725.4, 631.2], [-2305, 629.6], [-2322, 630.2], [-2339, 630.7], [-2265.6, 604], [-2265.3, 621], [-2265.4, 635.9], [-2250, 646.4]]) g.world.lamp(x, z, 15, 130);
  clear(g, -1421.8, 1834.7, 1.5, { trees: false, furniture: false, buildings: true }); // a bus shelter that the map takes for a house
  for (const [x, z] of [[-1437.7, 1821.8], [-1468.2, 1790.5]]) { clear(g, x, z, 1.5, { trees: false, furniture: false, buildings: true }); clear(g, x, z, 4.5); }
  group(g, 'coil', -2043, 2252, 120, WF.coil);
  group(g, 'rat', -2229, -2590, 110, P.rat);

  // Lake View: theatres and taverns.
  for (const w of [[-724.2, -3308, -735.8, -3326.6], [-507.3, -2946.7, -519.2, -2965.9], [-1157.6, -3366, -1157.3, -3354], [-330.1, -2181.2, -329.2, -2154.6], [73.4, -2110.3, 73.9, -2087.4], [111.2, -2111.2, 73.4, -2110.3], [-1095.6, -2186.6, -1132.2, -2185.9], [-1134.6, -2187.6, -1133, -2178.4], [-1153.4, -1701, -1154, -1737], [-340, -3215, -351.9, -3214.9], [-351.9, -3214.9, -351.8, -3206.4]]) clearWall(g, w[0], w[1], w[2], w[3]);
  g.world.cut(-742, -3311, 24.4); g.world.cut(-525, -2945, 17); // to the cornices the fronts below stop at
  clear(g, -333, -3208, 10, { trees: false, furniture: false, buildings: true });
  // Around the ballpark. The survey is from 2017, when these were building sites, so its heights are those of cranes.
  for (const [x, z] of [[-601, -3082], [-590, -3200], [-385, -3050]]) g.world.cut(x, z);
  X.lowerFar(g.world, [[-652, -3114], [-606, -3036], [-564, -3030], [-564, -3044], [-619, -3133]], 36); X.lowerFar(g.world, [[-438.5, -3041], [-438.5, -3036.5], [-376.5, -3036.5], [-376.5, -3064]], 17.4);
  // Bars: the corner across from the marquee and the row north of the hotel, without the trees that hide them.
  for (const [x, z] of [[-551, -2993], [-572, -2990], [-508, -3005], [-480, -3005], [-440, -2990], [-338, -3047], [-661, -3165], [-665, -3176], [-668, -3184], [-674, -3188], [-672, -3199], [-704, -3335]]) g.world.cut(x, z);
  for (const r of [[[-572, -3015], [-540, -3014], [-530, -2997], [-536, -2990], [-546, -3008], [-572, -3007.5]], [[-655, -3212], [-645, -3190], [-652, -3184], [-663, -3205], [-684, -3207], [-684, -3213]], [[-524, -3016], [-512, -2994], [-520, -2994], [-527, -3010]], [[-357, -3058], [-347, -3058], [-347, -3036], [-330, -3036], [-330, -3030], [-357, -3030]], [[-723, -3343], [-713, -3324], [-705, -3329], [-712, -3347]], [[-731, -3337], [-737, -3333], [-748, -3351], [-742, -3355]]] as [number, number][][]) g.world.clearing(r, { furniture: false, cars: false });
  // The houses with stands on their roofs, the firehouse and the caretaker's house. Trees stay out of the empty lot and from under the stands.
  for (const [x, z] of [[-549, -3197], [-541, -3250], [-531, -3253], [-524, -3253], [-516.5, -3254], [-505, -3248], [-493.5, -3255], [-485.5, -3243], [-478.5, -3243], [-395, -3243], [-339, -3066], [-332, -3085], [-332, -3095], [-335, -3109], [-330, -3150], [-330, -3160], [-333, -3172], [-333, -3186]]) g.world.cut(x, z);
  g.world.clearing([[-347.5, -3117.4], [-347.5, -3145.4], [-313, -3145.8], [-313, -3117.2]], { trees: true, furniture: true, cars: true });
  for (const r of [[-548, -3238, -537, -3226], [-522, -3236, -487, -3224], [-357, -3180, -347, -3143], [-357, -3098, -347, -3062]]) g.world.clearing([[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], { furniture: false, cars: false });
  quarter(g, 'clark', -610, -3165, [['zachary', -600, -3080, 'chunk', zachary], ['offices', -620, -3195, 'chunk', offices, clarkNorth], ['gallagherway', -580, -3125, 200, plazaSigns], ['metro', -730, -3317, 210, R.metro]]);
  quarter(g, 'waveland', -420, -3215, [['waveland', -510, -3245, 'chunk', waveland], ['murphys', -360, -3225, 'chunk', R.murphys, corner], ['sheffield', -336, -3125, 'chunk', sheffield]]);
  quarter(g, 'addison', -470, -3010, [['clarkaddison', -480, -3010, 'chunk', clarkAddison, sportsbook], ['sluggers', -513, -2956, 150, R.sluggers]]);
  // Southport Avenue on both sides of the Music Box, which has a file of its own.
  for (const [x, z] of [[-1145, -3325], [-1140, -3338], [-1140, -3360], [-1148, -3380], [-1148, -3387], [-1148, -3395], [-1145, -3242], [-1140, -3253]]) g.world.cut(x, z);
  g.world.clearing([[-1167, -3399], [-1157, -3399], [-1155.5, -3322], [-1166, -3322]], { furniture: false, cars: false }); g.world.clearing([[-1165, -3260], [-1155, -3260], [-1155, -3239], [-1165, -3239]], { furniture: false, cars: false });
  group(g, 'southport', -1150, -3340, 'chunk', southport);
  group(g, 'vic', -330, -2168, 180, F.vic);
  for (const [x, z] of [[92, -2099], [80, -2106], [106, -2093]]) g.world.cut(x, z);
  group(g, 'briar', 92, -2099, 'chunk', F.briar);
  for (const [x, z] of [[-1125, -2183], [-1118, -2181], [-1105, -2182], [-1107, -2175], [-1124, -2179.4], [-1117.6, -2184], [-1120, -2168], [-1106, -2169]]) g.world.cut(x, z);
  clear(g, -1151, -2183, 5, { furniture: false });
  group(g, 'schubas', -1118, -2182, 'chunk', schubas); clearWall(g, -1133, -2178.4, -1132.8, -2164.6, 5);
  group(g, 'tiedhouse', -1118, -2170, 'chunk', tiedHouse);
  for (const [x, z] of [[-1165, -1719], [-1165, -1705], [-1165, -1734], [-1200, -1719], [-1188, -1719], [-1210, -1728], [-1210, -1718], [-1154.6, -1719], [-1189, -1733.4], [-1214, -1706]]) g.world.cut(x, z);
  g.world.clearing([[-1157, -1741], [-1157, -1697], [-1147, -1697], [-1147, -1741]], { cars: false });
  group(g, 'athenaeum', -1170, -1719, 'chunk', F.athenaeum);
  for (const [x, z] of X.PYLONS) { clear(g, x, z, 2.2, { cars: true }); clear(g, x, z, 5.4, { furniture: false }); } // no crown in front of the rainbow
  clearWall(g, 25.8, -3212, 25.6, -3222.4); clearWall(g, 27, -3047.8, 26.8, -3063.4, 5); clear(g, 446.5, -2365, 3); clear(g, 845, -3221, 6); clear(g, 789.4, -2803.5, 4); clear(g, -960, -3746, 9);
  group(g, 'halsted1', 38, -3270, 210, O.by((m) => m.pylons(-3420, -3150)));
  clear(g, 3.4, -3160, 9, { trees: false, furniture: false, buildings: true }); clear(g, 4.5, -3053, 6, { trees: false, furniture: false, buildings: true });
  clearWall(g, 27.1, -3150.4, 26.6, -3176, 7); clearWall(g, 26, -3207, 25.7, -3222, 8); clearWall(g, 27, -3049, 26.8, -3062, 7);
  group(g, 'center', 5, -3174, 'chunk', centerOnHalsted);
  group(g, 'townhall', 12, -3055, 'chunk', townHall);
  group(g, 'halsted2', 42, -3000, 210, O.by((m) => m.pylons(-3150, -2850)));
  group(g, 'halsted3', 52, -2620, 220, O.by((m) => m.pylons(-2850, -2450)));
  group(g, 'halsted4', 60, -2250, 220, O.by((m) => m.pylons(-2450, -2050)));
  for (const [x, z] of [[436, -2397], [385, -2400]]) g.world.cut(x, z);
  g.world.clearing([[416, -2380], [458, -2380], [458, -2351], [416, -2351]], { furniture: true, cars: false }); g.world.clearing([[449.5, -2412], [459, -2412], [459, -2378], [449.5, -2378]], { furniture: false, cars: false });
  group(g, 'nettelhorst', 432, -2385, 'chunk', school);
  X.clearRow(g);
  for (let i = 0; i < 4; i++) group(g, `altavista${i + 1}`, -540, -3483 - i * 37, 'chunk', AV.by((m) => m.altaVista(i * 5, i * 5 + 5)));
  group(g, 'altavista', -540, -3540, 190, altaLamps);
  for (let i = 0; i < 5; i++) group(g, `wunders${i + 1}`, -950 + i * 82, i > 2 ? -3710 : -3762, 150, O.by((m) => m.wunders(-991 + i * 82, -909 + i * 82)));
  group(g, 'wundersgate', -960, -3746, 170, O.wundersGate);
  g.world.clearing([[861, -3218], [858, -3211], [846, -3216], [849, -3226]]); group(g, 'birds', 845, -3222, 160, birds); // free sight from the path to the platform
  clear(g, 796, -2811.5, 5, { furniture: false }); clear(g, 789.6, -2807.6, 3.5, { furniture: false }); group(g, 'dogbeach', 793, -2805, 170, dogBeach);
  g.world.cut(1226, -2292); g.world.cut(1227, -2258); group(g, 'yachtclub', 1226.9, -2275, 'chunk', station);
  group(g, 'hamlin', -2358, -1783, 130, O.hamlinSign);
  clear(g, 949.5, -963.5, 3);
  group(g, 'northpond', 949, -980, 170, Q.northPond, Q.shelter);
  g.world.clearing([[-2540, -1356], [-2350, -1356], [-2350, -970], [-2540, -970]], { trees: false, furniture: false, cars: false, earth: true }); // the map has the years when it was repaired
  group(g, 'lathrop', -2412, -1164, 'chunk', LA.by((m) => m.lathrop(-1235, -1095)), arcades);
  group(g, 'lathropplay', -2455, -1122, 170, play);
  group(g, 'lathropworks', -2450, -1260, 200, lathropWorks); repave(g, [[-2489, -1302], [-2462, -1302], [-2462, -1262], [-2470, -1252], [-2489, -1252]], { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED }); clear(g, -2399.4, -1204, 2);
  group(g, 'lathropnorth', -2430, -1262, 'chunk', LA.by((m) => m.lathrop(-1290, -1235)));
  group(g, 'lathropfar', -2430, -1320, 'chunk', LA.by((m) => m.lathrop(-1360, -1290)));
  group(g, 'lathropsouth', -2410, -1050, 'chunk', LA.by((m) => m.lathrop(-1095, -960)));
  g.world.clearing([[-2425, -1375], [-2560, -1376], [-2645, -1392], [-2745, -1480], [-2745, -1690], [-2690, -1740], [-2370, -1430]], { trees: false, furniture: false, cars: false, doors: true });
  group(g, 'lathropeast', -2480, -1450, 'chunk', LA.by((m) => m.lathropNorth('east'))); group(g, 'lathropwest', -2640, -1610, 'chunk', LA.by((m) => m.lathropNorth('west'))); group(g, 'lathropleavitt', -2625, -1455, 'chunk', LA.by((m) => m.lathropNorth('leavitt')));
  g.world.cut(950.8, -1006.3); g.world.cut(1042, -1095); clear(g, 950.8, -1006.3, 6);
  g.world.clearing([[1005.7, -1072.6], [1033.9, -1053.6], [1056.2, -1086.9], [1034.6, -1101.3], [1025.7, -1095.3]], { cars: false }); g.world.clearing([[1046.3, -1100.8], [1055.4, -1094.6], [1080.5, -1128.4], [1068.9, -1136.2]], { furniture: false, cars: false }); // the front on the water, and the governor above it
  group(g, 'warminghouse', 1042, -1095, 'chunk', restaurant);
  group(g, 'oglesby', 1071.5, -1127.3, 260, oglesby);
  group(g, 'harborhouses', 1080, -2782, 260, Q.belmontClub);
  group(g, 'comfort', 876, -2599, 180, Q.comfort);
  g.world.cut(1310, -917); g.world.clearing([[1311.4, -936.6], [1321.2, -938.6], [1328.7, -903.4], [1318.9, -901.3]], { furniture: false, cars: false }); group(g, 'diverseyclub', 1310, -917, 'chunk', club);
  group(g, 'belmontharbor', 1005, -2715, 330, HB.by((m) => m.docks(m.BELMONT)), HB.by((m) => m.boats(m.BELMONT, 0.5)));
  group(g, 'diverseyharbor', 1340, -1120, 340, HB.by((m) => m.docks(m.DIVERSEY)), HB.by((m) => m.boats(m.DIVERSEY, 0.5)));

  // Lincoln Park: theatres, taverns, mansions and the buildings in the park.
  for (const w of [[128.1, 834, 127.4, 806], [701, -1164.2, 691.2, -1160], [689.9, -1438.5, 704.4, -1439], [1639.6, -766.6, 1595.1, -827.9], [1319.9, 83.5, 1314.7, 104.2], [1211.3, -694.2, 1258.8, -700.6]]) clearWall(g, w[0], w[1], w[2], w[3], 6);
  // Fronts that cover the whole mapped wall, which is stripped bare for them.
  for (const w of [[-12.6, -729.1, 20.9, -697], [20.9, -697, 31.3, -707.7], [29.3, -661.1, 18.9, -671.1], [83.06, -956.66, 82.73, -977.23], [-111.1, 216.7, -126, 217.1], [-1206.2, -204.9, -1200.9, -200], [-1175.7, -226.5, -1180.7, -231.4]]) clearWall(g, w[0], w[1], w[2], w[3], 6, { bare: true });
  g.world.cut(10, -720, 14.5); for (const z of [-960, -967.5, -974]) g.world.cut(65, z, 14.55); g.world.cut(15, -657, 12.4); g.world.cut(-1190, -215, 12.6); // to the top of their parapets as measured from photos
  // Trees that are not there in the photos and hid the fronts, and the curb before two entrances, where nobody parks.
  for (const [x, z] of [[20.8, -694.9], [84.5, -955.5], [84.5, -977.5], [2011.5, 2122.5], [1255.5, 946.5], [1255.9, 928.7], [1276.6, 928.7], [1276.6, 935.7], [776.5, 798.5], [746.6, 808.8], [1797.5, 989.5], [1816.5, 991.5], [1806.5, 980.5], [1856.2, 1371], [1857.3, 1362.3], [1841.6, 1364.8], [1965.5, 1084.5], [1981.2, 1068.8], [-118.3, 214.2], [104.5, 1024.5]]) clear(g, x, z, 1, { furniture: false }); for (const [x, z, r] of [[13.4, -698.4, 4], [1756.6, 1431.6, 2], [1264, 1051.3, 2], [1261.2, 935, 5], [1854, 1372, 4.5], [1967.1, 1080, 5], [1979.5, 1074.4, 2], [1016.8, -106, 5], [-114, 207, 7]]) clear(g, x, z, r, { trees: false, furniture: false, cars: true });
  clear(g, 1337, 98, 8, { trees: false, furniture: false, buildings: true });
  clear(g, 104.4, 832.7, 7, { trees: false, furniture: false, buildings: true }); clear(g, -83.5, -500, 4); clear(g, 1385.7, -471.5, 7); clear(g, 1009.6, -107, 4);
  group(g, 'lincolnave', 12, -690, 190, biograph, G.lincolnHall);
  group(g, 'kingston', 83, -964, 170, G.kingston);
  group(g, 'steppenwolf', 128, 820, 'chunk', G.steppenwolf);
  group(g, 'armitage', -118, 217, 170, oldTownSchool);
  group(g, 'pequods', -1200, -205, 170, G.pequods);
  group(g, 'depaul', -83, -500, 150, E.depaul);
  clear(g, -108.6, -501.2, 6, { trees: false, furniture: false, buildings: true }); g.world.clearing([[-119, -530.5], [-98.5, -530.5], [-98.5, -470.5], [-119, -470.5]], { furniture: false, cars: false });
  group(g, 'commons', -108, -500, 'chunk', E.commons);
  for (const w of [[-383.7, -368.3, -382.2, -321.5], [-382.2, -321.5, -308.1, -323.6], [-308.1, -323.6, -308.1, -326.4], [-308.1, -326.4, -303.8, -326.4], [-303.8, -326.4, -305.3, -366.9], [-305.3, -366.9, -308.8, -374], [-308.8, -374, -314.5, -376.1], [-314.5, -376.1, -315.9, -383.2], [-315.9, -383.2, -373.7, -381.7]]) clearWall(g, w[0], w[1], w[2], w[3], 3, { bare: true, furniture: false }); // one of the benches at the statue stands close to the wall
  g.world.cut(-340, -350, 20.3); clear(g, -306, -379, 9);
  group(g, 'studentcenter', -318, -362, 210, E.studentCenter);
  // The Red Line runs under ground here; what shows is a station house and four stairs.
  clear(g, 84.2, 1026.3, 7, { trees: false, furniture: false, buildings: true }); clear(g, 99.5, 1030, 7, { doors: true }); clear(g, 84, 1028, 14, { furniture: false });
  group(g, 'northclybourn', 86, 1028, 'chunk', U.northClybourn);
  for (const [x, z] of X.HOLES) clear(g, x, z, 4);
  group(g, 'clarkdivision', 1539, 1787, 180, U.clarkDivision);
  g.world.clearing([[1002.8, -123.9], [1018.1, -89.8], [986.0, -75.3], [971.1, -108.5], [981.0, -113.0], [985.0, -104.0], [1000.3, -110.9], [995.8, -120.7]], { trees: false, furniture: false, cars: false, doors: true }); // the lawn and the parking lot behind it: by the rules for yards they would get fences and a shed
  group(g, 'massacre', 1005, -100, 'chunk', E.massacre);
  for (const [x, z, r] of [[697, -1462, 7], [702, -1153, 6]]) clear(g, x, z, r, { trees: false, furniture: false, buildings: true, doors: true }); // drawn in houses.ts
  for (const [x, z] of [[1235, -710], [1220, -760], [1262, -710], [1225, -704], [1200, -795], [1250, -730]]) g.world.cut(x, z);
  clear(g, 704, -1172, 5, { furniture: false }); // The museum's ravine, terrace, birdwalk and forecourt, and the trees whose crowns the laser put on its roofs.
  for (const q of [[[1236, -738], [1199, -716], [1197, -703], [1216, -690], [1254, -684], [1276, -688], [1285, -712], [1262, -722]], [[1246, -757], [1262, -724], [1290, -728], [1290, -746], [1268, -757]], [[1181, -809], [1198, -816], [1250, -746], [1236, -730], [1212, -722]]] as [number, number][][]) g.world.clearing(q, { furniture: false, cars: false }); clear(g, 1180.5, -783.6, 5, { furniture: false }); g.world.clearing([[1200.2, -722.1], [1213.3, -703.0], [1220.7, -708.1], [1207.7, -727.1]], { decks: true, trees: false, furniture: false, cars: false }); // the map's own footbridge hangs lower than the one drawn here
  for (const [x, z] of [[-486, -1727], [-486.4, -1721], [-509, -1726], [-504, -1731], [-505, -1684], [-505, -1670], [-506, -1688], [-515, -1675]]) g.world.cut(x, z);
  clear(g, -477.5, -1724, 7, { furniture: false }); g.world.clearing([[-520.5, -1719.5], [-520.5, -1711.2], [-473, -1711.2], [-473, -1719.5]], { cars: false }); g.world.clearing([[-522, -1693], [-522, -1684], [-500.5, -1684], [-500.5, -1693]], { cars: false });
  // The street trees right in front of them, so that the fronts can be seen; the ones between stay.
  for (const [a, b, c, d] of [[-494, -478.5, -1712, -1705], [-516.5, -502.5, -1712, -1705], [-521.5, -501, -1698.5, -1690]]) g.world.clearing([[a, c], [b, c], [b, d], [a, d]], { furniture: false, cars: false });
  // What the laser survey took for tall trees along these walls were their edges.
  for (const w of [[706.9, -1439, 706.7, -1486], [689.9, -1438.5, 704.4, -1439], [688.9, -1485.5, 689.5, -1445.5], [1181.8, -806.5, 1214.9, -721.5], [1211.3, -694.2, 1258.8, -700.6]]) clearWall(g, w[0], w[1], w[2], w[3], 5, { furniture: false });
  clearWall(g, 488.6, -1128.3, 517.2, -1137.9, 3, { furniture: false }); clearWall(g, 517.2, -1137.9, 515.2, -1143.7, 3, { furniture: false });
  group(g, 'pawnshop', 505, -1135, 190, F.pawnshop);
  for (const q of [[[686, -1162], [702, -1169], [697, -1181], [682, -1174]], [[707, -1167], [716, -1144], [724, -1147], [714, -1171]]] as [number, number][][]) g.world.clearing(q, { furniture: false, cars: false }); // trees right in front of the porch and the tower
  group(g, 'dewes', 702, -1153, 'chunk', dewes);
  group(g, 'brewster', 698, -1462, 'chunk', D.brewster);
  group(g, 'terracotta', -500, -1706, 'chunk', row);
  group(g, 'notebaert', 1235, -725, 'chunk', notebaert);
  group(g, 'prairie', 1232, -700, 170, prairie);
  g.world.cut(1605, -788); g.world.cut(1584, -773); g.world.clearing([[1610, -748], [1632, -732], [1652, -750], [1645, -770], [1600, -832], [1590, -826]], { furniture: false }); // the laser took edges of the roof for trees
  group(g, 'theateronthelake', 1605, -788, 'chunk', onTheLake);
  // The paths of the park lead through under both arms of the house; shrubs instead of two small trees on its terrace.
  repave(g, [[1326.2, 111.6], [1328.8, 112.2], [1336.8, 114.4], [1338.2, 119.3], [1330.9, 123.6], [1328.6, 125], [1325.4, 122.6], [1325.2, 116]], { [C.GRASS]: C.PLAZA }); repave(g, [[1333.6, 81.6], [1336, 82.9], [1344.2, 84.8], [1347.2, 80.2], [1343.3, 74.2], [1341.3, 71.5], [1338.2, 73.6], [1334.6, 78.6]], { [C.GRASS]: C.PLAZA });
  clear(g, 1347.5, 117.5, 2, { furniture: false }); clear(g, 1355.5, 88.5, 2, { furniture: false });
  group(g, 'brauer', 1332, 97, 'chunk', brauer);
  group(g, 'lilygate', 1386, -471, 150, A.lilyGate);
  clear(g, 736, -3541, 9, { trees: false, furniture: false, buildings: true });
  group(g, 'clocktower', 730, -3547, 'chunk', clockTower);
  clear(g, -2487, -1918, 14, { trees: false, furniture: false, buildings: true });
  group(g, 'hamlinhouse', -2487, -1918, 'chunk', hamlinHouse);

  X.clearPasserelle(g);
  group(g, 'passerelle', X.PASSERELLE.x, X.PASSERELLE.z, 'chunk', passerelle);
  // One surface of paving between the Chess Pavilion and the new edge at the water, where the map has slivers of lawn and gravel. Lawn around the Couch Tomb, up to its fence and inside.
  repave(g, [[2078.4, 948], [2081.8, 948], [2083.2, 975], [2083.2, 996], [2078.4, 996]], { [C.PATH]: C.PAVED });
  repave(g, [[2081.2, 964.2], [2085.5, 963.2], [2092.8, 956.2], [2096.2, 958.4], [2090.6, 965], [2088.5, 978.5], [2081.2, 978.5]], { [C.GRASS]: C.PAVED, [C.PATH]: C.PAVED, [C.ROCK]: C.PAVED });
  // The Lakefront Trail goes around the seats of the pavilion on the side of the lake.
  repave(g, [[2080.6, 965], [2083.8, 965], [2083.8, 952], [2081.9, 941], [2080.6, 941]], { [C.GRASS]: C.PAVED, [C.PATH]: C.PAVED, [C.ROCK]: C.PAVED });
  repave(g, [[2088, 958.4], [2094, 951], [2103, 940], [2107, 948], [2104, 958.4]], { [C.PLAZA]: C.PAVED }); repave(g, [[2086.4, 957.8], [2096.6, 945.4], [2099.8, 945.4], [2090.4, 957.8]], { [C.ROCK]: C.GRASS });
  repave(g, Array.from({ length: 16 }, (_, i): [number, number] => [1541.2 + Math.cos(i * 0.3927) * 9.6, 785.4 + Math.sin(i * 0.3927) * 9.6]), { [C.PLAZA]: C.GRASS, [C.PATH]: C.GRASS });
  clear(g, X.PAVILION[0], X.PAVILION[1], 7); clear(g, X.COUNCIL[0], X.COUNCIL[1], 5.5); clear(g, 1306, -601, 3);
  group(g, 'lilypool', 1326, -548, 190, lilyPool);

  // Old Town and the Gold Coast.
  for (const w of [[1253.6, 948.2, 1253.1, 910], [1255.4, 967.9, 1255, 948.2], [1225, 968.5, 1255.4, 967.9], [1257.6, 1054.8, 1257.5, 1047.7], [1257.5, 1047, 1257.4, 1038.9], [1254.5, 1062.8, 1254.4, 1055.6], [1278.5, 928.9, 1278.7, 936.6]]) clearWall(g, w[0], w[1], w[2], w[3], 6, { bare: true });
  g.world.cut(1245, 1051, 12.2); g.world.cut(1247, 1059, 12.6); g.world.cut(1248, 1043, 13.9); g.world.cut(1290, 932, 18.8);
  for (const w of [[1573.9, 902.1, 1563.4, 879.5], [1949.6, 1063.1, 1948.9, 1049.9], [1948.4, 1085.5, 1948.6, 1067.4]]) clearWall(g, w[0], w[1], w[2], w[3], 6);
  for (const w of [[1948.2, 1101.7, 1948.4, 1085.5], [1779.3, 1532.8, 1779.9, 1565.7], [1779.9, 1565.7, 1819.1, 1565], [1794.4, 1532.6, 1779.3, 1532.8], [1819.1, 1565, 1818.8, 1546.8]]) clearWall(g, w[0], w[1], w[2], w[3], 5, { bare: true });
  clearWall(g, 1974.7, 2121.5, 2011.2, 2121.1, 6, { bare: true });
  clear(g, 1956.8, 1087.6, 4); clear(g, 1959.8, 1080.6, 3); clear(g, 1260.6, 1006.5, 4.5);
  for (const [x, z, r] of [[1795.1, 1012.1, 7], [1863.5, 1370, 5], [1438, 893, 14]]) clear(g, x, z, r, { trees: false, furniture: false, buildings: true });
  group(g, 'secondcity', 1252, 940, 210, secondCity, V.corcorans);
  group(g, 'wells', 1258, 1030, 190, V.zanies, V.oldTownGate);
  vacate(g, X.MUSEUM, [1543.5, 901.2], 14);
  // Trees that would hide the glass corner, the name and the entrance.
  for (const [x, z, r] of [[1520, 943, 3], [1530.5, 942.5, 2.5], [1514.3, 930.6, 2], [1502.2, 902.4, 2.5]]) clear(g, x, z, r, { furniture: false });
  group(g, 'history', 1534, 890, 'chunk', history);
  g.world.cut(1730, 1431, 18); // the mapped height is that of its roof, which is drawn here
  for (const w of [[1744.8, 1443.4, 1744.4, 1418.9], [1729.2, 1443.5, 1744.8, 1443.4], [1744.4, 1418.9, 1726.4, 1419.3]]) clearWall(g, w[0], w[1], w[2], w[3], 6, { bare: true });
  group(g, 'playboy', 1744, 1431, 170, GC.playboy);
  group(g, 'archbishop', 1794, 1012, 'chunk', archbishop);
  group(g, 'surgical', 1949, 1076, 190, GC.surgical);
  clear(g, 1853, 1371, 5, { furniture: false }); // in front of the loggia
  group(g, 'charnley', 1864, 1370, 'chunk', charnley);
  g.world.cut(1799, 1549, 48.8); // to the shoulders; the block above them is drawn, near and far
  group(g, 'ambassador', 1780, 1549, 180, GC.ambassador);
  g.world.cut(1992, 2105); // drawn whole: the upper floors stand back since the cinema was gutted in 2011
  group(g, 'esquire', 1993, 2121, 'chunk', esquire);
  // The Latin School between Clark Street and Dearborn. The survey took the edges of its roofs and the lamp posts at the crossing for tall trees.
  for (const [x, z] of [[1556.7, 1026.9], [1608.2, 1010.9]]) clear(g, x, z, 4, { trees: false, furniture: false, buildings: true });
  for (const [x, z] of [[1574.8, 1000.1], [1563.8, 991.7], [1534.1, 1038.8], [1534.1, 1032.8], [1607.8, 984.2], [1533.6, 1002.7], [1533.6, 996.7], [1531.5, 985.5], [1529.5, 988.5], [1537.8, 973.7], [1526.5, 965.5]]) clear(g, x, z, 1, { furniture: false });
  group(g, 'latin', 1554, 1026, 'chunk', Y.upperSchool, Y.boulevard);
  group(g, 'latinmiddle', 1606, 1011, 'chunk', Y.middleSchool);
  for (const [x, z] of [[1682.9, 1060.5], [1674, 1027.9], [1678.5, 1079.4], [1604.3, 1038.4], [1608.6, 1046.1], [1613.4, 1052.3], [1612.4, 1070.3]]) clear(g, x, z, 2, { trees: false, furniture: false, buildings: true });
  for (const [x, z] of [[1660.2, 1029.8], [1659.2, 1085.8], [1677.7, 1044.1], [1685.5, 1043.5], [1673.7, 1022.1], [1651.5, 1021.5], [1651.5, 1015.5], [1627.3, 1078.6], [1624.5, 1048.5], [1611.8, 1048.3], [1612.5, 1058.5], [1625.5, 1054.5]]) clear(g, x, z, 1, { furniture: false });
  group(g, 'latinlower', 1675, 1062, 'chunk', J.lowerSchool, J.annex);
  group(g, 'dearborn', 1678, 1031, 'chunk', J.mansion);
  group(g, 'rowhouses', 1620, 1046, 'chunk', J.goldenHouse, J.brownHouse, J.redHouse, J.parkside);
  for (const [x, z] of [[1486.9, 1042.3], [1486, 1014.9], [1504.1, 996.5], [1474.7, 999.75]]) clear(g, x, z, 2, { trees: false, furniture: false, buildings: true });
  for (const [x, z] of [[1511.2, 1016.7], [1511.5, 1029.5], [1511.5, 1040.5], [1511.5, 1048.5], [1511.5, 1056.5], [1500.5, 1058.5], [1465.5, 1059.5], [1476.5, 1059.5], [1461.7, 1046.8], [1510.5, 1006.5], [1511.5, 993.5], [1507.7, 988.7]]) clear(g, x, z, 1, { furniture: false });
  group(g, 'germania', 1487, 1042, 'chunk', K.germania);
  group(g, 'fifteenfifty', 1486, 1010, 'chunk', K.fifteenFifty); // on ground the map still knows as three low buildings
  // Light under the lamps of Café Brauer, Grant and the lily pool.
  g.world.lamps([[1351.6, 118.9], [1352.9, 100.6], [1356.6, 88.9], [1349.6, 131.2], [1316.3, 83.9], [1311.7, 102.1], [1601.3, 275.6], [1597.5, 263.4], [1588.0, 283.2], [1582.2, 264.9], [1574.2, 282.3], [1571.2, 273.8]], 0.8); g.world.lamps([[1322.3, -541.6], [1322.4, -535.3], [1348.6, -556]], 0.45);
  g.world.lamps([[1252, -194], [1322.6, 264.3]], 0.6);
  group(g, 'zoowest', 1250.6, -189.7, 220, westGate); group(g, 'zoosouth', 1364.4, 51.4, 200, southGate); group(g, 'farmgate', 1322.6, 264.3, 170, farmGate); 
  group(g, 'moody', 1440, 896, 'chunk', moody);

  // Wicker Park, Bucktown and the river.
  for (const w of [[-2220.6, 1131.2, -2232.4, 1121.5], [-2351.3, 1047.1, -2323, 1046.2], [-2270.7, 1912, -2270.9, 1903], [-1388.5, 1863.3, -1402.8, 1863.6], [-800.3, 1442.1, -800.2, 1458.1]]) clearWall(g, w[0], w[1], w[2], w[3], 6);
  clear(g, -1046, 679, 5, { trees: false, furniture: false, buildings: true });
  for (const [x, z, r] of [[-1037, 695, 5], [-797.4, 1476.5, 3], [-2264.5, 1066.5, 4], [-1172.1, 320.2, 2], [-1564.5, 719, 3], [-2937.2, -84.8, 3]]) clear(g, x, z, r);
  clear(g, -2223.4, 1078.7, 5, { trees: false, furniture: false, buildings: true }); clear(g, -2337.7, 1041.4, 4, { trees: false, furniture: false, buildings: true });
  group(g, 'flatiron', -2234, 1083, 'chunk', flatIron);
  group(g, 'myopic', -2226, 1126, 200, W.myopic);
  group(g, 'rainbo', -2271, 1908, 170, W.rainbo);
  group(g, 'chopin', -1395, 1870, 'chunk', chopin); clear(g, -1395, 1888, 6, { trees: false, furniture: false, buildings: true });
  // The big shed and the stage behind it are drawn whole.
  clear(g, -752, 1550, 12, { trees: false, furniture: false, buildings: true }); clear(g, -725.5, 1578, 6, { buildings: true }); clear(g, -727.9, 1535.6, 3, { buildings: true });
  group(g, 'saltshed', -766, 1520, 'chunk', saltShed);
  group(g, 'hideout', -1046, 679, 'chunk', hideout);
  g.world.lamp(-1036.5, 693.5, 22, 120); g.world.lamp(-1031, 689, 22, 100); for (let i = 0; i < 8; i++) g.world.lamp(-785.5 + i * 1.45, 1520 + i * 10.8, 22, 90); // its strings of lamps, and those under the eaves of the shed
  // Nothing parks or grows in these, and the benches up on the trail do not belong on the road below.
  UNDER.forEach(([x, z, drive], i) => { const h = drive !== undefined ? 9 : i === 5 ? 14 : 5; g.world.clearing([[x - 15, z - h], [x - 15, z + h], [x + 15, z + h], [x + 15, z - h]]); });
  group(g, 'drive1', 1554, -680, 220, endWalls(13));
  group(g, 'drive2', 966, -2275, 220, endWalls(14));
  group(g, 'drive3', 1962, 781, 220, endWalls(15));
  group(g, 'walsh', -1564, 719, 130, W.walshSign); group(g, 'dogrun', -1503, 662, 150, WS.dogRun);
  clear(g, -2911, -171.5, 6.5, { furniture: false, cars: false }); // trees before the door
  group(g, 'holstein', -2920, -140, 190, W.holsteinSign, WS.holsteinHouse, WS.holsteinWalk); group(g, 'holsteinpool', -2912, -218, 170, WS.holsteinPool);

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
  clear(g, 762, 791, 9, { furniture: false }); // the square in front, where the doors are seen from
  group(g, 'stmichael', 765, 842, 'chunk', H.stMichael);
  g.world.clearing([[-1147, -1781], [-1140, -1781], [-1140, -1746], [-1147, -1746]], { furniture: false, cars: false }); // two street trees stood right before the doors
  group(g, 'alphonsus', -1192, -1763, 'chunk', H.alphonsus);
  group(g, 'kostka', -1009, 1559, 'chunk', kostka);
  group(g, 'trinity', -1084, 1964, 'chunk', trinity);
  clear(g, -2631, 2012, 6, { trees: false, furniture: false, buildings: true }); // the rectory
  group(g, 'orthodox', -2638, 1996, 'chunk', orthodox);
  group(g, 'angels', -1832, 472, 'chunk', angels);
  // The river: its bridges and banks, and the works beside it.
  crossings(g); enter(g, OUTSIDE);
  // Spires and domes show from much further away than that.
  const S0 = steeples(); X.hotelTop(S0); X.parkFar(S0); riverMarks(S0);
  const far = new Standins(g, S0);
  far.add('angelsfront', -1804, 472, [-1832, 472, 38, 29.7], angelsFar, angelsFront, angelsTop);
  far.add('kostkafront', -1036, 1559, [-1008, 1559, 32, 27.6], kostkaFar, kostkaFront, kostkaTop);
  far.add('trinityfront', -1057, 1963, [-1083, 1963, 31, 25.2], trinityFar, trinityFront, trinityTop);
  far.add('orthodoxtower', -2650, 1997, [-2638, 1996.5, 17, 15.7], orthodoxFar, orthodoxTop);
  far.add('robey', -2338, 1040, [-2337, 1037.7, 15.5, 6.5, 40], robeyFar, robey);
  g.stage.scene.add(far.mesh());
  acts(g);
}
