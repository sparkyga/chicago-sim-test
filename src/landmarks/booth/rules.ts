import type { Look } from '../../core/save';

/** What is said in the booth, and what a strip remembers. Plain numbers and text, nothing here draws. */

/** Strips of the story so far: 0 before the first one, END when he has said what there was to say. */
export const END = 7;
/** What there is for the player to hold up before the fourth flash. Nothing in the first two strips, and nothing afterwards. */
export function cardsAt(at: number, year = new Date().getFullYear()): string[] {
  switch (at) {
    case 2: return ['A CUSTOMER', 'WHO ARE YOU', 'WHAT YEAR IS IT'];
    case 3: return [String(year), 'LATER'];
    case 4: return ['YES', 'NOT YET', '2016'];
    case 5: return ['2016'];
    case 6: return ['SORRY', 'THEY DO WIN'];
    default: return [];
  }
}
/** Whom the fourth picture shows after that: a face of studio.ts and what is on his cardboard, and how far things are then. */
export function reply(at: number, card: number): { him: string; at: number } {
  switch (at) {
    case 0: return { him: 'oh', at: 1 };
    case 1: return { him: 'who', at: 2 };
    case 2: return { him: `year${card}`, at: 3 };
    case 3: return { him: 'cubs', at: 4 };
    case 4: return card === 2 ? { him: 'lap', at: 6 } : { him: card ? 'then' : 'when', at: 5 };
    case 5: return { him: 'lap', at: 6 };
    case 6: return { him: 'rush', at: END };
    default: return { him: '', at };
  }
}
const SAYS: Record<string, string> = { who: 'WHO\nARE YOU', year0: 'SAME HERE.\nIT IS 1936.\nAND THERE', year1: 'ASKED FIRST.\nIT IS 1936.\nAND THERE', year2: 'IT IS 1936.\nWHAT IS IT\nTHERE', cubs: 'DO\nTHE CUBS\nWIN', when: 'WHEN', then: 'WHEN\nTHEN', rush: 'OK.\nNO RUSH.' };
export const saysOf = (him: string): string | null => SAYS[him] ?? null;
/** The face that goes with it. */
export const faceOf = (him: string) => him.replace(/\d$/, '');

/** One strip. The fourth picture is him, if he is in it; what the player did or held up then is kept all the same: somebody has that picture. */
export interface Strip { n: number; look: Look; acts: string[]; card: string; him: string }
const KEYS: (keyof Look)[] = ['skin', 'hair', 'hairColor', 'top', 'bottom', 'hat', 'glasses'];
export const pack = (s: Strip) => [s.n, KEYS.map((k) => s.look[k]).join(','), s.acts.join(','), s.card, s.him].join(';');
export function unpack(t: string): Strip | null {
  const q = String(t).split(';'), l = q[1]?.split(','), acts = q[2]?.split(',');
  if (q.length !== 5 || !(Number(q[0]) > 0) || l.length !== KEYS.length || acts.length !== 4) return null;
  return { n: Number(q[0]), look: Object.assign({ walk: 'plain' }, ...KEYS.map((k, i) => ({ [k]: l[i] }))) as Look, acts, card: q[3], him: q[4] };
}
/** The strips that are kept: all with him, and the last few of the others. */
export function keep(list: string[], more: Strip): string[] {
  const l = [...list, pack(more)], plain = l.filter((t) => !unpack(t)?.him), drop = new Set(plain.slice(0, Math.max(0, plain.length - 6)));
  return l.filter((t) => !drop.has(t));
}
/** Once in twelve strips, long after, he happens to be there. */
export const visits = (since: number) => since > 0 && since % 12 === 0;
