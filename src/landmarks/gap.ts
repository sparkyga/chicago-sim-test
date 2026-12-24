import type { Game } from '../game/game';
import { Drive } from './gap/drive';
import { span } from './gap/span';

/** The bridge at Cortland Street opens again, and an old cab stands on the wrong side of it. */
export function gap(g: Game) {
  const S = span(g); let D: Drive | null = null;
  Object.assign(g, { gap: { get drive() { return (D ??= new Drive(g, S)); } } });
}
