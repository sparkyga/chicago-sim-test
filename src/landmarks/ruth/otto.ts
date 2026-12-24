import type { Game } from '../../game/game';

/** After so many lost games Otto does not wait to be asked twice. */
export const LOSSES = 10;
/** The one thing he knows about her. */
export function cow(g: Game) { const n = g.store.data.counts; if (!n['ruth:hint']) { n['ruth:hint'] = 1; g.store.touch(); } return g.quests.has('ruth') ? 'I should not have told you about the cow.' : 'She only ever looks up for the cow.'; }
