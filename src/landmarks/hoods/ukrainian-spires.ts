import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { clear } from '../exteriors/kit';
import { Standins } from '../exteriors/standins';
import { helen, helenFar } from './ukrainian-helen';
import { hospital, hospitalFar } from './ukrainian-hospital';
import { nicholasFar } from './ukrainian-nicholas';
import { temple, templeFar } from './ukrainian-temple';
import { stephen, stephenFar } from './ukrainian-tiedhouse';
import { volodymyr, volodymyrFar } from './ukrainian-volodymyr';

/** What stands out over Ukrainian Village and is seen from far away: four churches, a cathedral's domes and the hospital. The rest of the part is in ukrainian.ts. */
export function spires(g: Game) {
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
}
