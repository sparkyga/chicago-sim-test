import type { Game } from '../../game/game';

/** The world stops for one of two reasons here, the winder or a minute of one's own, and both ask this way. */
export const stop = (g: Game) => g.hold(true);
export const go = (g: Game) => { g.hold(false); };
export const stands = (g: Game) => g.holding;
