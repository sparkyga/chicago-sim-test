import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { clear, clearWall, group, quarter } from '../exteriors/kit';
import { repave } from '../ground';
import { Standins } from '../exteriors/standins';
import * as Z from './ukrainian-cortez';
import * as D from './ukrainian-damen';
import { clemente, clementeBridge, clementeSign } from './ukrainian-clemente';
import { dairy, haddon, tavern, tower } from './ukrainian-corners';
import { ginsburg, ginsburgYard } from './ukrainian-ginsburg';
import { helen, helenFar } from './ukrainian-helen';
import { chimney, healthCenter, hospital, hospitalFar, lowBrick } from './ukrainian-hospital';
import { andersen, cone, lasalleYard, mosaic } from './ukrainian-lasalle';
import { nicholasFar } from './ukrainian-nicholas';
import { temple, templeFar } from './ukrainian-temple';
import { stephen, stephenFar, tiedHouse } from './ukrainian-tiedhouse';
import * as T from './ukrainian-thomas';
import * as R from './ukrainian-western';
import * as Q from './ukrainian-division';
import { volodymyr, volodymyrFar } from './ukrainian-volodymyr';
import * as W from './ukrainian-winchester';
import * as V from './ukrainian-winchester2';
import * as O from './ukrainian-wolcott';
import * as P from './ukrainian-wolcott2';

/** Ukrainian Village and East Village: what is added by hand to schools, churches, parks and houses, see world/book/ukrainian.ts for the walls themselves. */
export function ukrainian(g: Game) {
  // Saint Volodymyr is drawn whole, near and far.
  g.world.clearing([[-2855, 2135.5], [-2831, 2135.5], [-2831, 2173], [-2855, 2173]], { buildings: true, doors: true, cars: false }); g.world.clearing([[-2849, 2172], [-2831, 2172], [-2831, 2181], [-2849, 2181]], { furniture: false, cars: false });
  const S = new Shape(); nicholasFar(S); const N: [number, number][] = [[-2839, 2542.5], [-2783, 2542.5], [-2783, 2571], [-2839, 2571]]; g.world.clearing(N, { buildings: true, doors: true, trees: false, furniture: false, cars: false }); g.world.lowerFar(N, 1, 9);
  const far = new Standins(g, S); far.add('uv-volodymyr', -2842.5, 2156, [-2842.7, 2154.2, 19, 2, 9], volodymyrFar, volodymyr);
  // So is the temple at Augusta and Hoyne.
  g.world.clearing([[-2490.6, 2251], [-2466.3, 2251], [-2466.3, 2270], [-2490.6, 2270]], { buildings: true, doors: true, cars: false }); far.add('uv-temple', -2478, 2258.6, [-2478.3, 2258.7, 11.4, 2, 8.6], templeFar, temple);
  // Saint Helen, on the far side of Augusta.
  g.world.clearing([[-2927, 2296.5], [-2871, 2296.5], [-2871, 2342.5], [-2927, 2342.5]], { buildings: true, doors: true, cars: false, trees: false, furniture: false }); clear(g, -2880, 2300, 7, { furniture: false }); far.add('uv-helen', -2895, 2315, [-2899, 2319, 27, 2, 9], helenFar, helen);
  // The hospital. From far away the mapped building is cut down to the floors at its foot, and the tower stands on them.
  g.world.clearing([[-2842, 1900], [-2683, 1900], [-2683, 1990], [-2692, 2023], [-2752, 2023], [-2752, 1990], [-2842, 1982]], { buildings: true, doors: true, cars: false, trees: false, furniture: false });
  far.add('uv-hospital', -2779, 1931, [-2779.3, 1931.3, 30, 9.2], hospitalFar, hospital);
  // Saint Stephen of Hungary, on the far side of Augusta too.
  g.world.clearing([[-2329, 2281], [-2300, 2281], [-2300, 2320], [-2329, 2320]], { buildings: true, doors: true, cars: false }); far.add('uv-stephen', -2315, 2300, [-2315, 2303, 17, 2, 8], stephenFar, stephen);
  const m = far.mesh(); m.name = 'spires:ukrainian'; g.stage.scene.add(m);
  // Clemente High School stands on columns, which no mapped box does.
  g.world.clearing([[-3036, 1905.8], [-2960, 1905.8], [-2960, 1955.2], [-3036, 1955.2]], { buildings: true, doors: true, cars: false }); g.world.clearing([[-3049, 1926], [-3056, 1926], [-3056, 1951], [-3049, 1951]], { cars: false });
  group(g, 'uv-clemente', -2998, 1930.6, 'chunk', clemente); quarter(g, 'uv-clem', -3030, 1920, [['uv-clementesign', -3052, 1938, 260, clementeSign], ['uv-clementebridge', -3012.6, 1888, 330, clementeBridge]]);
  // Ginsburg School. Its track is a path of concrete round a field of turf.
  g.world.clearing([[-2639.5, 2229.8], [-2569.8, 2229.8], [-2569.8, 2269.8], [-2639.5, 2269.8]], { buildings: true, doors: true, cars: false, trees: false, furniture: false }); g.world.clearing([[-2570, 2234.5], [-2551, 2234.5], [-2551, 2258], [-2570, 2258]], { cars: false });
  clear(g, -2556.5, 2265.2, 4.5, { furniture: false }); repave(g, [[-2568, 2232], [-2551, 2232], [-2551, 2258], [-2568, 2258]], { [C.PLAYGROUND]: C.PAVED });
  const turf = Array.from({ length: 28 }, (_, i): [number, number] => { const a = (i / 28) * Math.PI * 2, e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.6; return [-2536.9 + e(Math.cos(a)) * 12.4, 2247.5 + e(Math.sin(a)) * 13.4]; });
  repave(g, [[-2553, 2230.5], [-2521, 2230.5], [-2521, 2264.5], [-2553, 2264.5]], { [C.TRACK]: C.SIDEWALK }); repave(g, turf, { [C.SIDEWALK]: C.LAWN, [C.TRACK]: C.LAWN, [C.PAVED]: C.LAWN });
  group(g, 'uv-ginsburg', -2612, 2252, 'chunk', ginsburg); group(g, 'uv-ginsburgyard', -2575, 2255, 260, ginsburgYard);
  // LaSalle II: the page keeps the long wing, the old school at the corner is drawn over its stump.
  repave(g, [[-2005, 1875.6], [-1965.6, 1875], [-1966, 1888], [-2005, 1888.6]], { [C.PLAZA]: C.LAWN, [C.PAVED]: C.LAWN }); g.world.clearing([[-2005, 1875], [-1979, 1875], [-1979, 1888], [-2005, 1888]], { cars: false }); clearWall(g, -2019.5, 1891.05, -2044.8, 1891.7, 5); clearWall(g, -1976.85, 1962, -1976.85, 1957.3, 6);
  quarter(g, 'uv-lasalle', -2005, 1905, [['uv-andersen', -2032, 1906, 420, andersen], ['uv-mosaic', -1992, 1886, 300, mosaic, cone], ['uv-lasalleyard', -1980, 1915, 260, lasalleYard]]);
  // Four corners that people know. The first three are drawn whole, the tavern hangs on its mapped walls.
  g.world.clearing([[-1501, 1864], [-1466.4, 1864], [-1466.4, 1898.6], [-1501, 1898.6]], { buildings: true, doors: true, cars: false, trees: false }); g.world.clearing([[-2202, 2224.5], [-2169.8, 2224.5], [-2169.8, 2259], [-2202, 2259]], { buildings: true, doors: true, cars: false }); g.world.clearing([[-2289.4, 1979.4], [-2271, 1979.4], [-2271, 1990], [-2289.4, 1990]], { buildings: true, doors: true, cars: false });
  clearWall(g, -2044.33, 2074.3, -2044.2, 2082.5, 4); clearWall(g, -2030.3, 2074.08, -2044.33, 2074.3, 3);
  group(g, 'uv-division1611', -1482, 1882, 'chunk', tower); group(g, 'uv-dairy', -2186, 2242, 'chunk', dairy); group(g, 'uv-haddon', -2281, 1985, 'chunk', haddon); group(g, 'uv-tavern', -2038, 2078, 240, tavern);
  clearWall(g, -3052.8, 2159, -3052.3, 2176.6, 2); clearWall(g, -3050.7, 2177.65, -3027, 2177.6, 1.5);
  clearWall(g, -2976.8, 2300.5, -3009, 2300.8, 5); group(g, 'uv-helenschool', -2992, 2303, 320, R.helenSchool); clearWall(g, -2946.7, 2297.55, -2967.2, 2298, 4); group(g, 'uv-helenhall', -2957, 2299, 300, R.helenHall);
  g.world.clearing([[-1875.4, 1871.5], [-1864.6, 1871.5], [-1864.6, 1898.6], [-1875.4, 1898.6]], { buildings: true, doors: true, cars: false }); group(g, 'uv-tiedhouse', -1871, 1885, 'chunk', tiedHouse);
  g.world.clearing([[-2858, 1993], [-2829, 1993], [-2826.8, 2017], [-2800, 2041], [-2800, 2073], [-2858, 2073]], { buildings: true, doors: true, cars: false, trees: false, furniture: false }); group(g, 'uv-center', -2829, 2033, 'chunk', healthCenter); group(g, 'uv-chimney', -2808.6, 1996.2, 700, chimney); group(g, 'uv-lowbrick', -2725, 2000, 'chunk', lowBrick);
  // Winchester Avenue, house by house.
  g.world.clearing([[-2191, 1998.6], [-2168, 1998.6], [-2168, 2006.9], [-2191, 2006.9]], { buildings: true, doors: true, cars: false, trees: false });
  W.winchesterGround(g); quarter(g, 'uv-winchester', -2158, 1970, [
    ['uv-win1114', -2170, 2002, 240, W.w1114, W.w1120, W.w1122, W.w1124], ['uv-win1118', -2175, 2002, 'chunk', W.w1118],
    ['uv-win1128', -2170, 1952, 240, W.w1128, W.w1130, W.w1132, W.w1136, W.w1138, W.w1140],
    ['uv-win1141', -2145, 1956, 240, W.e1141, W.e1135, W.e1133, W.e1131, W.e1129, W.e1125],
    ['uv-win1121', -2145, 2020, 240, W.e1121, W.e1115, W.e1109, W.e1107, W.e1103], ['uv-wingardens', -2158, 1980, 110, W.westGardens, W.eastGardens],
  ]);
  V.winchester2Ground(g); quarter(g, 'uv-winchester2', -2152, 2175, [
    ['uv-win1014', -2165, 2198, 240, V.w1014, V.w1016, V.w1018, V.w1020, V.w1022, V.w1026], ['uv-win1030', -2166, 2149, 240, V.w1030, V.w1032, V.w1036, V.w1038, V.w1040],
    ['uv-win1009', -2138, 2210, 240, V.e1023, V.e1009], ['uv-win1037', -2138, 2137, 240, V.e1037], ['uv-wingardens2', -2162, 2175, 110, V.gardens2],
  ]);
  // Damen Avenue between Thomas and Division.
  D.damenGround(g); quarter(g, 'uv-damen', -2259, 1990, [
    ['uv-dam1143', -2248, 1945, 250, D.e1143, D.e1141, D.e1135, D.e1133, D.e1131], ['uv-dam1129', -2247, 1982, 250, D.e1129, D.e1125, D.e1123, D.e1121], ['uv-dam1115', -2242, 2013, 320, D.e1115], ['uv-dam1109', -2244, 2040, 230, D.e1109],
    ['uv-dam1100', -2271, 2050, 250, D.w1100, D.w1102], ['uv-dam1108', -2271, 2014, 250, D.w1108, D.w1112, D.w1114, D.w1116, D.w1118], ['uv-damgardens', -2259, 1990, 120, D.damenGardens],
  ]);
  // Wolcott Avenue, across from the school.
  O.wolcottGround(g); quarter(g, 'uv-wolcott', -2069, 1990, [
    ['uv-wol1140', -2070, 1950, 240, O.w1140, O.w1138, O.w1134, O.w1128, O.w1124], ['uv-wol1122', -2070, 2000, 240, O.w1122, O.w1120, O.w1118, O.w1114, O.w1112, O.w1110], ['uv-wol1108', -2069, 2040, 240, O.w1108, O.w1106, O.w1102, O.w1100],
    ['uv-wolgardens', -2066, 1990, 110, O.wolcottGardens],
  ]);
  quarter(g, 'uv-wolcott2', -2052, 2150, [
    ['uv-wol1057', -2042, 2095, 240, P.e1057, P.e1055, P.e1049], ['uv-wol1043', -2041, 2134, 240, P.e1043], ['uv-wol1020', -2064, 2196, 240, P.w1020, P.w1018], ['uv-wol1007', -2041, 2228, 240, P.e1007, P.e1005], ['uv-wolgardens2', -2052, 2150, 110, P.wolcott2Gardens],
  ]);
  // Around Saint Volodymyr: rectory and community house, houses on Cortez, Oakley and Leavitt.
  repave(g, [[-2822.5, 2160.2], [-2810, 2160], [-2810, 2171.8], [-2822.5, 2172]], { [C.LAWN]: C.PAVED }); clear(g, -2799.8, 2166, 6, { furniture: false }); clear(g, -2788, 2171.5, 3.6, { furniture: false }); quarter(g, 'uv-cortez', -2800, 2180, [
    ['uv-rectory', -2788, 2165, 280, Z.rectory], ['uv-community', -2811, 2155, 420, Z.community], ['uv-cortez2241', -2787, 2196, 240, Z.c2241, Z.c2235], ['uv-cortez2234', -2770, 2168, 240, Z.c2234],
    ['uv-oakley1036', -2876, 2190, 240, Z.o1036], ['uv-cortezgardens', -2800, 2180, 150, Z.cortezGardens],
  ]); group(g, 'uv-oakley1110', -2879, 2027, 240, Z.o1110); group(g, 'uv-leavitt1107', -2651, 2044, 240, Z.l1107); group(g, 'uv-sylva', -2881, 2268, 300, Z.sylva);
  // Thomas Street west of Leavitt.
  quarter(g, 'uv-thomas', -2765, 2095, [
    ['uv-tho2247', -2805, 2096, 230, T.t2247, T.t2239], ['uv-tho2235', -2765, 2095, 230, T.t2235, T.t2229], ['uv-tho2223', -2727, 2094, 230, T.t2223, T.t2217], ['uv-thogardens', -2765, 2091, 110, T.thomasGardens],
  ]); quarter(g, 'uv-thomas2', -2970, 2090, [['uv-tho2325', -2939, 2099, 230, T.t2325], ['uv-tho2346', -3013, 2072, 230, T.t2346], ['uv-thogardens2', -2940, 2096, 110, T.thomasGardens2]]);
  // Western Avenue.
  clearWall(g, -3082.8, 2155.4, -3083.5, 2097.9, 1.5); clearWall(g, -3080.4, 2272.1, -3080.6, 2257.2, 1); clearWall(g, -3080.9, 2234, -3081.6, 2198, 1); clearWall(g, -3053.7, 2061.4, -3053.2, 2076.3, 1);
  group(g, 'uv-substation', -3098, 2126, 700, R.substation); group(g, 'uv-thomascorner', -3043, 2070, 300, R.thomasCorner); group(g, 'uv-musicbar', -3041, 2168, 280, R.musicBar); group(g, 'uv-western1011', -3050, 2249, 230, R.n1011);
  quarter(g, 'uv-western', -3081, 2240, [['uv-western1022', -3081, 2216, 250, R.w1022], ['uv-western1000', -3081, 2268, 250, R.w1000]]);
  // Corners of Division Street.
  clearWall(g, -2271.2, 1882, -2285.1, 1882.1, 1.2); clearWall(g, -2142.5, 1879.4, -2150.3, 1879.6, 1.2); clearWall(g, -2170.4, 1879.6, -2191.5, 1879.7, 1.2);
  group(g, 'uv-division2001', -2275, 1890, 420, Q.damen); quarter(g, 'uv-division', -2165, 1882, [['uv-division1925', -2148, 1886, 380, Q.winchester], ['uv-division1935', -2181, 1880, 260, Q.row1935]]);
}
