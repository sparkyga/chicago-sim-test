import type { Game } from '../game/game';
import { ballhawk } from './hawk/hawk';
import { smallball } from './hawk/tee';
import { schoolyard } from './strikeout/strikeout';

/** Two games beside baseball: catching home runs in the streets around Wrigley Field, and pitching to a box painted on a school wall. And a small secret at home plate. */
export function hawk(g: Game) { Object.assign(g, { hawk: ballhawk(g), strikeout: schoolyard(g) }); /* for tests and the console */ smallball(g); }
