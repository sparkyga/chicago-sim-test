/** Tic-tac-toe as Ruth plays it: no mistakes, ever, unless a cow has something to say. A board is nine letters, from the top left: '.' free, 'X' hers, 'O' the visitor's. */
export type Board = string;
export const EMPTY: Board = '.........';
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]] as const;
/** The lamp beside her window. When she looks at the cow she pecks this one, and nothing else is in reach. */
export const BLIND = 2;
/** Her first lamp, a different one every game. The two that can always be beaten, 1 and 5, come early enough to be met twice by whoever has begun to wonder. */
export const OPENINGS = [4, 0, 1, 8, 6, 5, 2, 3, 7] as const;

export const put = (b: Board, i: number, c: 'X' | 'O'): Board => b.slice(0, i) + c + b.slice(i + 1);
export const free = (b: Board) => [...b].flatMap((c, i) => (c === '.' ? [i] : []));
/** The three lamps of a finished line, or null. */
export const line = (b: Board) => LINES.find(([a, c, d]) => b[a] !== '.' && b[a] === b[c] && b[a] === b[d]) ?? null;
export const winner = (b: Board): 'X' | 'O' | null => { const l = line(b); return l ? (b[l[0]] as 'X' | 'O') : null; };
export const over = (b: Board) => !!line(b) || !b.includes('.');

const known = new Map<string, number>();
/** What it comes to if nobody makes a mistake: 1 for Ruth, 0 a draw, -1 for the visitor. */
export function value(b: Board, hers: boolean): number {
  const k = b + (hers ? 1 : 0), was = known.get(k);
  if (was !== undefined) return was;
  const w = winner(b), v = w ? (w === 'X' ? 1 : -1) : !b.includes('.') ? 0 : hers ? Math.max(...free(b).map((i) => value(put(b, i, 'X'), false))) : Math.min(...free(b).map((i) => value(put(b, i, 'O'), true)));
  known.set(k, v);
  return v;
}

/** What somebody thinks of who only sees the next move: win, else block, else anything. */
export function simple(b: Board): number[] {
  for (const c of ['O', 'X'] as const) { const w = free(b).filter((i) => winner(put(b, i, c)) === c); if (w.length) return w; }
  return free(b);
}
/** All lamps that are as good as any, for her. A line at once if there is one: she does not play with her food. */
export function best(b: Board): number[] {
  const f = free(b), now = f.filter((i) => winner(put(b, i, 'X')) === 'X');
  if (now.length) return now;
  const v = f.map((i) => value(put(b, i, 'X'), false)), top = Math.max(...v);
  return f.filter((_, i) => v[i] === top);
}
/** What she pecks when she looks: any of the good ones. Whoever only blocks loses three games out of four to that. */
export const peck = (b: Board, rnd: () => number = Math.random): number => { const l = best(b); return l[Math.floor(rnd() * l.length)]; };
/** Would pecking the lamp beside the window lose the game? */
export const trapped = (b: Board) => b[BLIND] === '.' && value(put(b, BLIND, 'X'), false) < 0;
