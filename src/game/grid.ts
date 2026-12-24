/** Chicago's address grid. Everything counts from State and Madison, 800 to a mile, 100 to a block: "2436 N, 912 W" is 2436 north and
 *  912 west of that corner, and also what is written on the doors there. North is up to Irving Park Road (4000 N), west to Western Avenue (2400 W). */
export interface Address {
  /** Whole numbers as on a door, and their sides. */
  ns: number; side: 'N' | 'S'; ew: number; dir: 'W' | 'E';
  /** "2436 N, 912 W" */
  text: string;
}

// The straight part: address units from metres. Then how many units each hundred really lies off it. From pipeline/build_grid.py, which
// reads them off 37,000 mapped house numbers. Half of those are less than 6 m from where this puts them, four in five less than 20 m.
const W = [857.83, -0.495962, 0.0112703], N = [2100.12, -0.0101554, -0.494749], DET = W[1] * N[2] - W[2] * N[1];
const OFF_W = { from: -1, d: [-11, -4, 7, 42, 33, 0, 3, 0, 4, 2, 3, 0, 1, 2, 1, 1, 2, -1, -2, 6, 1, -1, 0, 0, 1, 1, 1, 6] };
const OFF_N = { from: 8, d: [-1, 5, -1, 0, 1, 2, 2, 2, -1, 1, 0, -6, -3, 1, 1, -1, -2, 2, -2, 0, -1, -1, -1, 1, -3, 0, 1, 1, 3, 1, 4, 2, 3, 3, 4, 1] };
/** A block runs from 0 to about 62, and the next hundred begins at the next street. Share of the block, number. */
const RUN: [number, number][] = [[0, 0], [0.285, 15], [0.507, 30], [0.721, 45], [0.906, 59], [0.945, 62], [1, 100]];

const start = (t: typeof OFF_W, k: number) => k * 100 + t.d[Math.max(0, Math.min(t.d.length - 1, k - t.from))];
const run = (v: number, a: 0 | 1) => { let i = 1; while (i < RUN.length - 1 && RUN[i][a] < v) i++; const p = RUN[i - 1], q = RUN[i], b = a ? 0 : 1; return p[b] + ((v - p[a]) / (q[a] - p[a])) * (q[b] - p[b]); };

/** From the straight formula to numbers as on the doors, and back. Both run through zero and count away from it on either side. */
function door(t: typeof OFF_W, u: number) {
  let k = Math.floor(u / 100);
  if (u < start(t, k)) k--; else if (u >= start(t, k + 1)) k++;
  const a = start(t, k), f = (u - a) / (start(t, k + 1) - a);
  return k >= 0 ? k * 100 + run(f, 0) : (k + 1) * 100 - run(1 - f, 0);
}
function line(t: typeof OFF_W, v: number) {
  const s = v < 0 ? -1 : 1, k = Math.floor(Math.abs(v) / 100), a = start(t, k * s), b = start(t, (k + 1) * s);
  return a + (b - a) * run(Math.abs(v) - k * 100, 1);
}

/** Exact numbers at a point: west (negative means east) and north (negative means south). */
export const numbers = (x: number, z: number) => ({ w: door(OFF_W, W[0] + W[1] * x + W[2] * z), n: door(OFF_N, N[0] + N[1] * x + N[2] * z) });
/** The point with these exact numbers. */
export function point(w: number, n: number): [number, number] {
  const a = line(OFF_W, w) - W[0], b = line(OFF_N, n) - N[0];
  return [(a * N[2] - b * W[2]) / DET, (W[1] * b - N[1] * a) / DET];
}

/** Between the last door and the next street one stands at that street's corner: 2480 is 2500. */
const say = (v: number) => { const a = Math.round(Math.abs(v)), r = a % 100; return r > 66 ? a + 100 - r : a; };

/** Address of any point, on a street or not. */
export function gridAt(x: number, z: number): Address {
  const { w, n } = numbers(x, z), ns = say(n), ew = say(w), side = n < 0 ? 'S' : 'N', dir = w < 0 ? 'E' : 'W';
  return { ns, side, ew, dir, text: `${ns} ${side}, ${ew} ${dir}` };
}
/** The point of an address: `fromGrid(3600, 'N', 1060, 'W')` is the corner of Clark and Addison. */
export const fromGrid = (ns: number, side: string, ew: number, dir: string): [number, number] => point(/^e/i.test(dir) ? -ew : ew, /^s/i.test(side) ? -ns : ns);

/** Short code of a spot, for a link: "2436N-912W". Exact, so it may use the numbers above 66 that no door has. */
export const code = (x: number, z: number) => { const { w, n } = numbers(x, z), a = Math.round(n), b = Math.round(w); return `${Math.abs(a)}${a < 0 ? 'S' : 'N'}-${Math.abs(b)}${b < 0 ? 'E' : 'W'}`; };
/** A pair of numbers as people write it: "2436N-912W", "2400 N 800 W", "800 w, 2400 n". Null if it is something else. */
export function pair(t: string): [number, number] | null {
  const m = /^#?\s*(\d{1,4})\s*([nsew])[a-z]*[\s,/-]*(?:(?:and|at|&)\s+)?(\d{1,4})\s*([nsew])[a-z]*\s*$/i.exec(t.trim());
  if (!m) return null;
  const up = /[ns]/i.test(m[2]), other = /[ns]/i.test(m[4]);
  if (up === other) return null;
  return up ? fromGrid(+m[1], m[2], +m[3], m[4]) : fromGrid(+m[3], m[4], +m[1], m[2]);
}
