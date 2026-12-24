/** The march is played with the feet: every note is a place on the harmonica, and he has to be there in time. Beats, step of the scale (0 is the C he starts on), beats long. */
export interface Note { t: number; step: number; long: number; /** A half tone beside it. */ wrong?: boolean; jump?: boolean }
export const BEAT = 60 / 72;
const M: [number, number, number, string?][] = [[0, 0, 1], [1, 1, 0.5], [1.5, 2, 0.5], [2, 4, 1], [3, 2, 0.75], [4, 3, 1], [5, 2, 0.5], [5.5, 1, 0.5], [6, 4, 1.4], [8, 4, 1], [9, 5, 0.5], [9.5, 6, 0.5], [10, 7, 1, 'j'], [11, 5, 0.75], [12, 10, 0.55, 'x'], [13.25, 9, 0.75, 'j'], [14, 6, 0.5], [14.5, 4, 0.5], [15, 0, 1.3]];
/** Once with the mistake, and once more for the bride, when he gets it right. */
export const MARCH: Note[] = M.map(([b, step, l, k]) => ({ t: b * BEAT, step, long: l * BEAT, wrong: k === 'x', jump: k === 'j' || k === 'x' }));
export const AGAIN: Note[] = M.filter((m) => m[3] !== 'x').map(([b, step, l, k]) => ({ t: (b === 13.25 ? 12 : b) * BEAT, step, long: (b === 13.25 ? 1.6 : l) * BEAT, jump: k === 'j' }));
export const LONG = 16 * BEAT;
const SCALE = [0, 2, 4, 5, 7, 9, 11];
export const hertz = (step: number, from = 60, half = 0) => 440 * 2 ** ((from + 12 * Math.floor(step / 7) + SCALE[((step % 7) + 7) % 7] + half - 69) / 12);

/** The dance: a music box that slows down with the coin. Beats of three, steps above C5, the lower voice a third below. */
const W = '4 . 2 | 4 . 2 | 5 4 3 | 2 . . | 3 . 1 | 3 . 1 | 4 3 2 | 1 . . | 4 . 2 | 4 . 7 | 9 8 7 | 5 . . | 6 5 3 | 4 2 1 | 0 . 2 | 0 . .';
export const DANCE = 16;
/** How fast the coin still turns, from 1 to 0, and how many beats are over by then. */
const rate = (u: number) => (u < 7.5 ? 1 : Math.max(0, 1 - ((u - 7.5) / 8.2) ** 1.35));
const BEATS = 2.95, sums = (() => { const o = [0]; for (let i = 1; i <= DANCE * 60; i++) o.push(o[i - 1] + (rate((i - 0.5) / 60) * BEATS) / 60); return o; })();
/** Beats since the dance began. The coin turns once in six. */
export const beats = (u: number) => { const x = Math.min(DANCE * 60, Math.max(0, u * 60)), i = Math.floor(x); return sums[i] + ((sums[Math.min(sums.length - 1, i + 1)] ?? sums[i]) - sums[i]) * (x - i); };
export const pace = (u: number) => (u < 0 || u > DANCE ? 0 : rate(u));
export const WALTZ: Note[] = (() => { const o: Note[] = []; W.replace(/\|/g, ' ').trim().split(/\s+/).forEach((w, b) => { if (w === '.') return; let i = sums.findIndex((s) => s >= b); if (i < 0) return; o.push({ t: i / 60, step: Number(w), long: 1 }); }); return o; })();
