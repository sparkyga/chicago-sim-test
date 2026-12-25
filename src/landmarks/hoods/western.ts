import type { Game } from '../../game/game';
import { avenue } from './western-avenue';
import { irving } from './western-irving';

/** Western Avenue, Irving Park Road, Elston Avenue and the west end of Addison and Belmont: what is built by hand on their houses, see world/book/western.ts for the walls themselves. */
export function western(g: Game) { irving(g); avenue(g); }
