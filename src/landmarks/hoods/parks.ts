import type { Game } from '../../game/game';
import { art } from './parks-art';
import { diamonds } from './parks-diamonds';
import { playingFields } from './parks-fields';
import { trebes } from './parks-trebes';
import { greens } from './parks-greens';
import { houses } from './parks-houses';
import { nature } from './parks-nature';
import { paths } from './parks-paths';
import { playgrounds } from './parks-play';
import { rings } from './parks-rings';
import { statues } from './parks-statues';
import { trail } from './parks-trail';
import { yards } from './parks-yards';
import { YARDS2 } from './parks-yards2';

/** The big park, the zoo and the lakefront: what is added by hand to schools, churches, parks and houses, see world/book/parks.ts for the walls themselves. */
export function parks(g: Game) {
  rings(g); playingFields(g); diamonds(g); greens(g); statues(g); playgrounds(g); trail(g); art(g); houses(g); paths(g); nature(g); yards(g); yards(g, YARDS2); trebes(g);
}
