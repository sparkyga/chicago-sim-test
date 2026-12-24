/** Letters five floors high, each stroke one half of a window. */
const F: Record<string, string> = {
  A: '111 101 111 101 101', B: '110 101 110 101 110', C: '111 100 100 100 111', D: '110 101 101 101 110', E: '111 100 111 100 111', F: '111 100 110 100 100', G: '1111 1000 1011 1001 1111', H: '101 101 111 101 101', I: '1 1 1 1 1',
  J: '001 001 001 101 010', K: '101 101 110 101 101', L: '100 100 100 100 111', M: '10001 11011 10101 10001 10001', N: '1001 1101 1011 1001 1001', O: '111 101 101 101 111', P: '111 101 111 100 100', R: '111 101 110 101 101', S: '111 100 111 001 111',
  T: '111 010 010 010 010', U: '101 101 101 101 111', V: '101 101 101 101 010', W: '10001 10001 10101 11011 10001', Y: '101 101 111 010 010', Z: '111 001 010 100 111',
  0: '111 101 101 101 111', 1: '01 11 01 01 01', 2: '111 001 111 100 111', 3: '111 001 111 001 111', 4: '101 101 111 001 001', 5: '111 100 111 001 111', 6: '111 100 111 101 111', 7: '111 001 001 001 001', 8: '111 101 111 101 111', 9: '111 101 111 001 111',
  '?': '111 001 011 000 010', '!': '1 1 1 0 1', '.': '0 0 0 0 1', ',': '0 0 0 1 1', "'": '1 1 0 0 0', ' ': '0 0 0 0 0', '-': '00 00 11 00 00', ':': '0 1 0 1 0',
};
const glyph = (c: string) => (F[c] ?? F['?']).split(' ');
/** How many half windows a line takes. */
export const width = (s: string) => [...s].reduce((n, c) => n + glyph(c)[0].length + 1, -1);
/** Six floors for a line, with the dark one below it. */
export const LINE = 6;

/** The half windows that are lit for some lines of text, in the middle of a wall `wide` by `high`: [column, row], rows from below. `big` makes everything twice as large. */
export function write(lines: string[], wide: number, high: number, big = 1): [number, number][] {
  const out: [number, number][] = [], tall = (lines.length * LINE - 1) * big, top = Math.round((high + tall) / 2) + 1;
  lines.forEach((l, i) => {
    let x = Math.floor((wide - width(l) * big) / 2);
    for (const c of l) { const G = glyph(c); G.forEach((r, k) => [...r].forEach((b, j) => { if (b === '1') for (let a = 0; a < big; a++) for (let q = 0; q < big; q++) out.push([x + j * big + a, top - 1 - (i * LINE + k) * big - q]); })); x += (G[0].length + 1) * big; }
  });
  return out;
}
