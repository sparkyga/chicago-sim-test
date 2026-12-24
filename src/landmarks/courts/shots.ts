import { TOP, window as timing, type Ball, type Hoop } from './ball';
import type { Court } from './data';
import type { Move } from './moves';

/** Every way to throw the ball. The first four are the player's to choose; the others come by themselves, or because a game of Goat asks for them. */
export type Kind = 'jump' | 'under' | 'hook' | 'back' | 'catch' | 'glass' | 'layup' | 'dunk';
export interface How {
  /** On the button, and in a sentence. */
  name: string; say: string;
  move: Move;
  /** Seconds from pressing to the best moment, how large the gold is, how high the arc. */
  rise: number; size: number; steep: number;
}
export const HOW: Record<Kind, How> = {
  jump: { name: 'Jump shot', say: 'jump shot', move: 'jump', rise: TOP, size: 1, steep: 1 },
  under: { name: 'Underhand', say: 'underhand', move: 'under', rise: 0.95, size: 1.25, steep: 1.12 },
  hook: { name: 'Hook', say: 'hook', move: 'hook', rise: 0.5, size: 0.8, steep: 1.05 },
  back: { name: 'Backwards', say: 'backwards', move: 'back', rise: 0.8, size: 0.6, steep: 1.1 },
  catch: { name: 'Catch and shoot', say: 'on the catch', move: 'jump', rise: 0.52, size: 0.85, steep: 1 },
  glass: { name: 'Off the glass', say: 'off the glass', move: 'jump', rise: TOP, size: 1, steep: 1 },
  layup: { name: 'Layup', say: 'layup', move: 'layup', rise: 0.8, size: 1, steep: 1 },
  dunk: { name: 'Dunk', say: 'dunk', move: 'dunk', rise: 0.8, size: 1, steep: 1 },
};
export const STYLES: Kind[] = ['jump', 'under', 'hook', 'back'];
/** Half of the gold in seconds, before a run or a train makes it smaller. */
export function golden(k: Kind, far: number, feet = 0) {
  if (k === 'layup') return 0.11;
  if (k === 'dunk') return 0.14;
  return timing(far, feet) * HOW[k].size * ((k === 'under' || k === 'hook') && far > 5 ? Math.max(0.45, 1 - 0.2 * (far - 5)) : 1);
}

/** A shot that has left the hands. */
export interface Shot {
  ball: Ball; hoop: Hoop; court: Court; kind: Kind;
  /** Metres from the ring, over the ground. */
  far: number;
  /** Seconds after the best moment, and the same in halves of the gold: beyond 1 or below -1 it was outside. */
  late: number; off: number;
  /** Radians to the side. */
  aside: number;
  /** Seconds since. */
  t: number;
  /** Touched the board, touched the ring. */
  glass: boolean; iron: boolean;
  /** It is known what came of it, and what. And the ball has been on the ground since. */
  done: boolean; made: boolean; down: boolean;
  /** Who threw it, if it was not the player: hears of it first. */
  by: { x: number; z: number; wants: [number, number] | null; over(s: Shot): void } | null;
}
