import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { group, quarter } from '../exteriors/kit';
import { Standins } from '../exteriors/standins';
import { clemente, clementeBridge, clementeSign } from './ukrainian-clemente';
import { temple, templeFar } from './ukrainian-temple';
import { volodymyr, volodymyrFar } from './ukrainian-volodymyr';

/** Ukrainian Village and East Village: what is added by hand to schools, churches, parks and houses, see world/book/ukrainian.ts for the walls themselves. */
export function ukrainian(g: Game) {
  // Saint Volodymyr is drawn whole, near and far.
  g.world.clearing([[-2855, 2135.5], [-2831, 2135.5], [-2831, 2173], [-2855, 2173]], { buildings: true, doors: true, cars: false }); g.world.clearing([[-2849, 2172], [-2831, 2172], [-2831, 2181], [-2849, 2181]], { furniture: false, cars: false });
  const far = new Standins(g, new Shape()); far.add('volodymyr', -2842.5, 2156, [-2842.7, 2154.2, 19, 2, 9], volodymyrFar, volodymyr);
  // So is the temple at Augusta and Hoyne.
  g.world.clearing([[-2490.6, 2251], [-2466.3, 2251], [-2466.3, 2270], [-2490.6, 2270]], { buildings: true, doors: true, cars: false }); far.add('temple', -2478, 2258.6, [-2478.3, 2258.7, 11.4, 2, 8.6], templeFar, temple);
  const m = far.mesh(); m.name = 'spires:ukrainian'; g.stage.scene.add(m);
  // Clemente High School stands on columns, which no mapped box does.
  g.world.clearing([[-3036, 1905.8], [-2960, 1905.8], [-2960, 1955.2], [-3036, 1955.2]], { buildings: true, doors: true, cars: false }); g.world.clearing([[-3049, 1926], [-3056, 1926], [-3056, 1951], [-3049, 1951]], { cars: false });
  group(g, 'clemente', -2998, 1930.6, 'chunk', clemente); quarter(g, 'clem', -3030, 1920, [['clementesign', -3052, 1938, 260, clementeSign], ['clementebridge', -3012.6, 1888, 330, clementeBridge]]);
}
