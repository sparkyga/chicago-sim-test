import type { Game } from '../../game/game';
import { U } from '../../render/materials';

/** Until `g.hold` is there: only the clock of the shaders stands. */
let on = false, at = 0;
export const stop = (_g: Game) => { on = true; at = U.uTime.value; return true; };
export const go = (_g: Game) => { on = false; };
export const stands = (_g: Game) => on;
export const always = <T extends (dt: number) => void>(f: T) => f;
export const tock = () => { if (on) U.uTime.value = at; };
