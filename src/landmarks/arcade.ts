import type { Game } from '../game/game';
import { fourteen } from './arcade/fourteen';
import { rope } from './arcade/rope';

/** Two small games: trains on the windows of a tower, and a jump rope that knows the street numbers. */
export function arcade(g: Game) { fourteen(g); rope(g); }
