import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { clear, clearWall, group, quarter } from '../exteriors/kit';
import { repave } from '../ground';
import { Standins } from '../exteriors/standins';
import { clemente, clementeBridge, clementeSign } from './ukrainian-clemente';
import { dairy, haddon, musicBar, tavern, tower } from './ukrainian-corners';
import { ginsburg, ginsburgYard } from './ukrainian-ginsburg';
import { helen, helenFar, helenSchool } from './ukrainian-helen';
import { chimney, healthCenter, hospital, hospitalFar, lowBrick } from './ukrainian-hospital';
import { andersen, cone, lasalleYard, mosaic } from './ukrainian-lasalle';
import { nicholasFar } from './ukrainian-nicholas';
import { temple, templeFar } from './ukrainian-temple';
import { stephen, stephenFar, tiedHouse } from './ukrainian-tiedhouse';
import { volodymyr, volodymyrFar } from './ukrainian-volodymyr';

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
  clearWall(g, -3052.8, 2159, -3052.3, 2176.6, 2); group(g, 'uv-musicbar', -3052, 2170, 240, musicBar);
  clearWall(g, -2976.8, 2300.5, -3009, 2300.8, 5); group(g, 'uv-helenschool', -2992, 2303, 300, helenSchool);
  g.world.clearing([[-1875.4, 1871.5], [-1864.6, 1871.5], [-1864.6, 1898.6], [-1875.4, 1898.6]], { buildings: true, doors: true, cars: false }); group(g, 'uv-tiedhouse', -1871, 1885, 'chunk', tiedHouse);
  g.world.clearing([[-2858, 1993], [-2829, 1993], [-2826.8, 2017], [-2800, 2041], [-2800, 2073], [-2858, 2073]], { buildings: true, doors: true, cars: false, trees: false, furniture: false }); group(g, 'uv-center', -2829, 2033, 'chunk', healthCenter); group(g, 'uv-chimney', -2808.6, 1996.2, 700, chimney); group(g, 'uv-lowbrick', -2725, 2000, 'chunk', lowBrick);
}
