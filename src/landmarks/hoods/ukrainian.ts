import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { Standins } from '../exteriors/standins';
import { volodymyr, volodymyrFar } from './ukrainian-volodymyr';

/** Ukrainian Village and East Village: what is added by hand to schools, churches, parks and houses, see world/book/ukrainian.ts for the walls themselves. */
export function ukrainian(g: Game) {
  // Saint Volodymyr is drawn whole, near and far.
  g.world.clearing([[-2855, 2135.5], [-2831, 2135.5], [-2831, 2173], [-2855, 2173]], { buildings: true, doors: true, cars: false }); g.world.clearing([[-2849, 2172], [-2831, 2172], [-2831, 2181], [-2849, 2181]], { furniture: false, cars: false });
  const far = new Standins(g, new Shape()); far.add('volodymyr', -2842.5, 2156, [-2842.7, 2154.2, 19, 2, 9], volodymyrFar, volodymyr); const m = far.mesh(); m.name = 'spires:ukrainian'; g.stage.scene.add(m);
}
