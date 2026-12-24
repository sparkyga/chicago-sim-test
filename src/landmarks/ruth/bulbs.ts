/** Letters made of bulbs, five by seven, one number a row. */
const FONT: Record<string, number[]> = {
  B: [30, 17, 17, 30, 17, 17, 30], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14],
  N: [17, 25, 25, 21, 19, 19, 17], O: [14, 17, 17, 17, 17, 17, 14], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 27, 17], Y: [17, 17, 10, 4, 4, 4, 4],
};
export const COLS = 97, ROWS = 7;
/** Which bulbs belong to a line of text in the middle of the strip. */
export function lit(text: string): boolean[] {
  const on = Array<boolean>(COLS * ROWS).fill(false), x0 = Math.round((COLS - (text.length * 6 - 1)) / 2);
  [...text].forEach((c, i) => FONT[c]?.forEach((r, y) => { for (let b = 0; b < 5; b++) if (r & (16 >> b)) on[y * COLS + x0 + i * 6 + b] = true; }));
  return on;
}
/** Half of what THE VISITOR WINS needs has never been used. These do not work, always the same ones. */
export const DEAD = (() => { const d = Array<boolean>(COLS * ROWS).fill(false), a = lit('BIRD WINS'), b = lit('NOBODY WINS'), c = lit('THE VISITOR WINS'); let h = 11; for (let i = 0; i < d.length; i++) { h = (h * 16807) % 2147483647; d[i] = c[i] && !a[i] && !b[i] && h % 100 < 62; } return d; })();
