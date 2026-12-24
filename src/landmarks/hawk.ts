import type { Game } from '../game/game';
import { ballhawk } from './hawk/hawk';

/** Catching home runs in the streets around Wrigley Field. */
export function hawk(g: Game) { Object.assign(g, { hawk: ballhawk(g) }); } // for tests and the console
