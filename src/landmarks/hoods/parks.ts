import type { Game } from '../../game/game';
import { art } from './parks-art';
import { playingFields } from './parks-fields';
import { houses } from './parks-houses';
import { nature } from './parks-nature';
import { paths } from './parks-paths';
import { playgrounds } from './parks-play';
import { statues } from './parks-statues';
import { trail } from './parks-trail';

/** The big park, the zoo and the lakefront: what is added by hand to schools, churches, parks and houses, see world/book/parks.ts for the walls themselves. */
export function parks(g: Game) {
  playingFields(g); statues(g); playgrounds(g); trail(g); art(g); houses(g); paths(g); nature(g);
}
