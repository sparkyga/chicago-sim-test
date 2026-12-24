import type { Game } from '../game/game';
import { ballhawk } from './hawk/hawk';
import { schoolyard } from './strikeout/strikeout';

/** Two games beside baseball: catching home runs in the streets around Wrigley Field, and pitching to a box painted on a school wall. */
export function hawk(g: Game) { Object.assign(g, { hawk: ballhawk(g), strikeout: schoolyard(g) }); } // for tests and the console
