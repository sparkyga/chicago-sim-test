import type { Look } from '../../../core/save';
import { O, type Rules, X } from './rules';

/** What a finger writes on a fogged pane. Everything is in metres on the glass as the one who sits inside sees it: x to the right, y up, 0 at the lower left corner. */
export interface Stroke { p: number[]; /** Width of the finger, metres. */ w?: number }
export const PANE = { w: 1.34, h: 0.9 };
const { sin, cos, PI, min, max, hypot, floor } = Math;

/** Repeatable, so that the same thing is on the glass when it comes back. */
const dice = (seed: number) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** A smooth way through some points, as one draws it without lifting the finger. */
export function smooth(p: number[], n = 6, closed = false): number[] {
  const m = p.length / 2, o: number[] = [], at = (i: number, e: number) => p[(closed ? (i + m) % m : max(0, min(m - 1, i))) * 2 + e];
  for (let i = 0; i < (closed ? m : m - 1); i++) for (let k = 0; k < n; k++) { const f = k / n, g = f * f, h = g * f; for (const e of [0, 1]) o.push(at(i - 1, e) * (-0.5 * h + g - 0.5 * f) + at(i, e) * (1.5 * h - 2.5 * g + 1) + at(i + 1, e) * (-1.5 * h + 2 * g + 0.5 * f) + at(i + 2, e) * (0.5 * h - 0.5 * g)); }
  o.push(closed ? p[0] : p[(m - 1) * 2], closed ? p[1] : p[(m - 1) * 2 + 1]);
  return o;
}

/** Capitals for a finger: strokes on a grid 4 wide and 6 high, `~` in front of one that bends. A number at the end is the width. */
const LETTERS: Record<string, [string, number]> = {
  A: ['00 26 40|12 32', 4], B: ['00 06|~06 26 35 24 03|~03 33 41.5 30 00', 4], C: ['~45 26 04 02 20 41', 4], D: ['00 06|~06 35 43 31 00', 4], E: ['46 06 00 40|03 33', 4], F: ['46 06 00|03 33', 4], G: ['~45 26 04 02 20 41 43|43 23', 4],
  H: ['06 00|46 40|03 43', 4], I: ['06 00', 0.4], K: ['06 00|46 03 40', 4], L: ['06 00 40', 3.6], M: ['00 06 22 46 40', 4], N: ['00 06 40 46', 4], O: ['~26 05 01 20 41 45 26', 4], R: ['00 06|~06 36 34 03|23 40', 4],
  S: ['~45 26 04 23 42 20 01', 4], T: ['06 46|26 20', 4], U: ['~06 02 10 30 42 46', 4], W: ['06 10 24 30 46', 4], Y: ['06 23 46|23 20', 4], '?': ['~05 26 45 33 22|20.5 20.2', 4], '.': ['00.2 0.30', 0.6], ' ': ['', 2.4],
};
const num = (s: string) => s.match(/\d(?:\.\d)?/g)!.map(Number);
/** Words in finger capitals, `size` metres high, centred at x, y (the foot of the letters). They run a little up and down. */
export function words(text: string, x: number, y: number, size: number, seed = 1): Stroke[] {
  const u = size / 6, gap = 1.5, r = dice(seed), out: Stroke[] = [], wide = [...text].reduce((w, c) => w + (LETTERS[c]?.[1] ?? 2) + gap, -gap);
  let at = x - (wide * u) / 2;
  for (const c of text) {
    const [d, w] = LETTERS[c] ?? LETTERS[' '], up = (r() - 0.5) * size * 0.12, tip = (r() - 0.5) * 0.12;
    for (const s of d.split('|')) { if (!s) continue; const q = num(s), p: number[] = []; for (let i = 0; i < q.length; i += 2) { const a = q[i] * u * (0.96 + r() * 0.08), b = q[i + 1] * u; p.push(at + a + b * tip, y + up + b + a * 0.04); } out.push({ p: s[0] === '~' ? smooth(p) : p, w: max(0.0075, size * 0.12) }); }
    at += (w + gap) * u;
  }
  return out;
}

/** Side of a square on the glass. */
export const CELL = 0.148;
/** Where the field is: the middle of the square of column `c`, row `r` from the top. Kept on the pane, however large it gets. `cx` is where the first one has its middle. */
export function place(R: { w: number; h: number; left: number; top: number }, cx: number, c: number, r: number): [number, number] {
  const e = side(R), w = R.w * e, h = R.h * e, x0 = max(0.045, min(PANE.w - 0.045 - w, cx - 1.5 * e - R.left * e)), y1 = min(PANE.h - 0.06, max(0.07 + h, 0.76 + R.top * e));
  return [x0 + (c + 0.5) * e, y1 - (r + 0.5) * e];
}
export const side = (R: { h: number }) => min(CELL, (PANE.h - 0.12) / R.h);
/** The square at a point, also one step beyond the edge, or null. */
export function square(R: { w: number; h: number; left: number; top: number }, cx: number, x: number, y: number): [number, number] | null {
  const e = side(R), [x0, y0] = place(R, cx, 0, 0), c = floor((x - x0) / e + 0.5), r = floor((y0 - y) / e + 0.5);
  return c < -1 || r < -1 || c > R.w || r > R.h ? null : [c, r];
}

const cross = (x: number, y: number, e: number, seed: number): Stroke[] => { const r = dice(seed), k = e * 0.29, j = () => (r() - 0.5) * e * 0.12; return [{ p: smooth([x - k + j(), y + k + j(), x + j() * 0.6, y + j() * 0.6, x + k + j(), y - k + j()], 4) }, { p: smooth([x + k + j(), y + k + j(), x + j() * 0.6, y + j() * 0.6, x - k + j(), y - k + j()], 4) }]; };
/** A ring as a finger makes it: it begins at the top, and its end does not quite meet the beginning. */
export function ring(x: number, y: number, e: number, seed: number): Stroke {
  const r = dice(seed), a0 = PI / 2 + 0.3 + r() * 0.3, k = e * 0.29, wide = 0.9 + r() * 0.2, p: number[] = [], n = 26, over = 0.25 + r() * 0.3;
  for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + t * (2 * PI + over), q = k * (1 + 0.10 * (t - 0.4)); p.push(x + cos(a) * q * wide, y + sin(a) * q); }
  return { p };
}
/** The four lines of a field, or as many as it has. */
function lines(R: Rules, cx: number, seed: number): Stroke[] {
  const e = side(R), r = dice(seed), out: Stroke[] = [], [x0, y0] = place(R, cx, 0, 0), l = x0 - e / 2, t = y0 + e / 2, w = R.w * e, h = R.h * e, j = () => (r() - 0.5) * e * 0.09;
  for (let i = 1; i < R.w; i++) out.push({ p: smooth([l + i * e + j(), t - 0.008 + j() * 0.4, l + i * e + j(), t - h / 2, l + i * e + j(), t - h + j() * 0.4], 5) });
  for (let i = 1; i < R.h; i++) out.push({ p: smooth([l + j() * 0.4, t - i * e + j(), l + w / 2, t - i * e + j(), l + w + j() * 0.4, t - i * e + j()], 5) });
  return out;
}
/** A line through squares in the order of a walk that is not too long: over the end squares a little. */
export function through(R: { w: number; h: number; left: number; top: number }, cx: number, at: number[]): Stroke | null {
  if (at.length < 2) return null;
  const e = side(R), q = at.map((i) => place(R, cx, i % R.w, floor(i / R.w)));
  // From the leftmost one always to the nearest that is left.
  q.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const way = [q.shift()!]; while (q.length) { const a = way[way.length - 1]; let k = 0; q.forEach((b, i) => { if (hypot(b[0] - a[0], b[1] - a[1]) < hypot(q[k][0] - a[0], q[k][1] - a[1])) k = i; }); way.push(q.splice(k, 1)[0]); }
  const end = (a: number[], b: number[]) => { const d = hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + ((a[0] - b[0]) / d) * e * 0.42, a[1] + ((a[1] - b[1]) / d) * e * 0.42]; };
  const n = way.length, p = [end(way[0], way[1]), ...way, end(way[n - 1], way[n - 2])];
  return { p: smooth(p.flat(), 8), w: 0.011 };
}

/** Small things in squares nobody needs. */
const house = (x: number, y: number, e: number): Stroke[] => { const k = e * 0.3; return [{ p: [x - k, y - k, x - k, y + k * 0.2, x, y + k, x + k, y + k * 0.2, x + k, y - k, x - k, y - k], w: 0.009 }, { p: [x - k * 0.25, y - k, x - k * 0.25, y - k * 0.3, x + k * 0.25, y - k * 0.3, x + k * 0.25, y - k], w: 0.008 }, { p: smooth([x + k * 0.6, y + k * 0.75, x + k * 0.75, y + k * 1.15, x + k * 0.5, y + k * 1.4, x + k * 0.8, y + k * 1.7], 4), w: 0.007 }]; };
const fish = (x: number, y: number, e: number): Stroke[] => { const k = e * 0.32; return [{ p: smooth([x + k, y + k * 0.45, x + k * 0.3, y - k * 0.1, x - k * 0.5, y - k * 0.45, x - k, y, x - k * 0.5, y + k * 0.45, x + k * 0.3, y + k * 0.1, x + k, y - k * 0.45], 5), w: 0.009 }, { p: [x - k * 0.6, y + k * 0.1, x - k * 0.58, y + k * 0.12], w: 0.009 }]; };

/** Straight mouth, no hard feelings. */
const face = (x: number, y: number, r: number): Stroke[] => [ring(x, y, r / 0.29, 5), { p: [x - r * 0.36, y + r * 0.28, x - r * 0.35, y + r * 0.2] }, { p: [x + r * 0.34, y + r * 0.3, x + r * 0.35, y + r * 0.21] }, { p: [x - r * 0.42, y - r * 0.32, x + r * 0.44, y - r * 0.3] }];

/** Everything that is on the glass at this stage. `cx` is the middle of the first field. `own` are rings the player has made by hand, by their square, in parts of it around its middle: those stay as they were. */
export function sheet(R: Rules, cx: number, look: Look, o: { own?: Map<string, Stroke>; seed?: number; /** The platform will be on the other side of the car. */ other?: boolean } = {}): Stroke[] {
  const p = R.part, seed = (o.seed ?? 1) * 97, out: Stroke[] = [];
  if (p === 'free' || p === 'gone') return out;
  if (p === 'umbrella') return [...words('IT IS GOING', PANE.w / 2, 0.53, 0.115, 3), ...words('TO RAIN.', PANE.w / 2, 0.33, 0.115, 4)];
  if (p === 'bye') return [...words('GETTING OFF', PANE.w / 2, 0.68, 0.105, 5), ...words('AT BELMONT.', PANE.w / 2, 0.51, 0.105, 6), ...words('THANK YOU.', PANE.w / 2, 0.31, 0.09, 7), ...(o.other ? words('OTHER WINDOW.', PANE.w / 2, 0.11, 0.062, 14) : [])];
  if (p === 'portrait') return [...portrait(look, max(0.3, min(PANE.w - 0.3, cx)), 0.50, 0.36), ...words(look.hat === 'none' ? 'COLD EARS?' : 'NICE HAT.', max(0.36, min(PANE.w - 0.36, cx)), 0.075, 0.08, 8)];
  if (p === 'draw') return [...words('CALL IT', PANE.w / 2 - 0.12, 0.60, 0.12, 10), ...words('A DRAW.', PANE.w / 2 - 0.08, 0.40, 0.12, 12), ...house(PANE.w / 2 + 0.38, 0.27, 0.36).map((s) => ({ ...s, w: 0.012 })), ...fish(0.30, 0.20, 0.24).map((s) => ({ ...s, w: 0.011 }))];
  const e = side(R), b = R.field;
  out.push(...lines(R, cx, seed + R.w * 7 + R.h));
  b.forEach((v, i) => {
    const c = i % R.w, r = floor(i / R.w), [x, y] = place(R, cx, c, r), k = `${c - R.left},${r - R.top}`;
    if (v === X) out.push(...cross(x, y, e, seed + 13 * (c - R.left) + 31 * (r - R.top) + 700)); else if (v === O) out.push(own(o.own?.get(k), x, y, e) ?? ring(x, y, e, seed + 17 * (c - R.left) + 37 * (r - R.top) + 900));
  });
  if (p === 'more') { // one square is a small house, and there is a fish
    const inner = b.flatMap((v, i) => { const c = i % R.w, r = floor(i / R.w); return v || (c && r && c < R.w - 1 && r < R.h - 1) ? [] : [i]; }), pick = (n: number) => inner[(n * 7 + seed) % max(1, inner.length)];
    if (inner.length) { const h = pick(1), f = inner.length > 1 ? inner[(inner.indexOf(h) + (inner.length >> 1)) % inner.length] : -1; out.push(...house(...place(R, cx, h % R.w, floor(h / R.w)), e)); if (f >= 0) out.push(...fish(...place(R, cx, f % R.w, floor(f / R.w)), e)); }
  }
  for (const l of R.lines) { const t = through(R, cx, l); if (t) out.push(t); }
  // Below the field, or beside it where there is more room.
  const under = place(R, cx, (R.w - 1) / 2, R.h - 1)[1] - e / 2, mid = place(R, cx, (R.w - 1) / 2, 0)[0], was = R.before, small = 0.062;
  if (p === 'rule') out.push(...words('NEW RULE.', mid, under - 0.15, 0.09, 9));
  if (was) {
    const right = cx < PANE.w / 2, x0 = right ? min(PANE.w - 0.2, mid + 0.47) : max(0.2, mid - 0.47), y0 = 0.67, at = (i: number): [number, number] => [x0 + ((i % 3) - 1) * small, y0 - (floor(i / 3) - 1) * small];
    for (const k of [-0.5, 0.5]) out.push({ p: [x0 + k * small, y0 + 1.5 * small, x0 + k * small, y0 - 1.5 * small], w: 0.007 }, { p: [x0 - 1.5 * small, y0 + k * small, x0 + 1.5 * small, y0 + k * small], w: 0.007 });
    was.forEach((v, i) => { if (v === X) out.push(...cross(...at(i), small, i + 3).map((s) => ({ ...s, w: 0.007 }))); else if (v === O) out.push({ ...ring(...at(i), small, i + 3), w: 0.007 }); });
    const w = LINE3.find((q) => q.every((i) => was[i] === O));
    if (w) { const a = at(w[0]), z = at(w[2]); out.push({ p: [a[0] - (z[0] - a[0]) * 0.2, a[1] - (z[1] - a[1]) * 0.2, z[0] + (z[0] - a[0]) * 0.2, z[1] + (z[1] - a[1]) * 0.2], w: 0.008 }); }
    if (p === 'second') out.push(...words('AGAIN?', x0, 0.42, 0.075, 11)); else out.push(...face(x0, 0.43, 0.075));
  }
  return out;
}
/** A ring somebody has made, kept in parts of a square around its middle. */
const own = (s: Stroke | undefined, x: number, y: number, e: number): Stroke | null => s ? { p: s.p.map((v, i) => (i % 2 ? y : x) + v * e), w: s.w } : null;
const LINE3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
/** Somebody as seen from the next car: a head and shoulders in about seven strokes. `s` is the height of the whole. */
export function portrait(look: Look, x: number, y: number, s: number): Stroke[] {
  const out: Stroke[] = [], at = (...q: number[]) => q.map((v, i) => (i % 2 ? y + v * s : x + v * s)), put = (q: number[], w = 0.012, bend = true, closed = false) => out.push({ p: bend ? smooth(at(...q), 6, closed) : at(...q), w });
  const h = look.hat, hair = look.hair, hatted = h !== 'none';
  // The face from ear to ear, and shoulders.
  put([-0.30, 0.30, -0.31, 0.05, -0.20, -0.20, 0, -0.29, 0.20, -0.20, 0.31, 0.05, 0.30, 0.30]);
  put([-0.62, -0.62, -0.50, -0.44, -0.14, -0.40, 0, -0.44, 0.14, -0.40, 0.50, -0.44, 0.62, -0.62]);
  if (look.glasses === 'none') { put([-0.12, 0.14, -0.118, 0.10], 0.014, false); put([0.12, 0.14, 0.121, 0.10], 0.014, false); } else {
    const dark = look.glasses === 'shades';
    for (const k of [-1, 1]) { const c = k * 0.135, p: number[] = []; for (let i = 0; i <= 14; i++) { const a = PI / 2 + (i / 14) * 2 * PI; p.push(c + cos(a) * 0.098, 0.11 + sin(a) * (dark ? 0.075 : 0.098)); } put(p, 0.008, false); if (dark) for (const q of [-0.03, 0.005, 0.038]) put([c - 0.075, 0.11 + q, c + 0.075, 0.11 + q], 0.011, false); }
    put([-0.037, 0.12, 0, 0.135, 0.037, 0.12], 0.008); if (!dark) { put([-0.13, 0.12, -0.129, 0.10], 0.011, false); put([0.14, 0.12, 0.141, 0.10], 0.011, false); }
  }
  put([-0.10, -0.11, 0, -0.15, 0.11, -0.10], 0.011);
  // What of the hair shows, with or without a hat.
  if (hair === 'long') { put([-0.31, 0.32, -0.42, 0.10, -0.37, -0.18, -0.42, -0.34]); put([0.31, 0.32, 0.42, 0.10, 0.37, -0.18, 0.42, -0.34]); } else if (hair === 'curly') for (const k of [-1, 1]) put([0.29 * k, 0.33, 0.40 * k, 0.27, 0.34 * k, 0.20, 0.43 * k, 0.13, 0.35 * k, 0.05, 0.40 * k, -0.02], 0.011);
  if (!hatted) {
    if (hair === 'bald') put([-0.30, 0.30, -0.20, 0.47, 0, 0.53, 0.20, 0.47, 0.30, 0.30]);
    else if (hair === 'curly') { const p: number[] = []; for (let i = 0; i <= 12; i++) { const a = PI - (i / 12) * PI, r = i % 2 ? 0.40 : 0.31; p.push(cos(a) * r * 1.05, 0.29 + sin(a) * r * 0.85); } put(p, 0.012); }
    else { put([-0.30, 0.30, -0.27, 0.46, -0.05, 0.57, 0.20, 0.50, 0.31, 0.30]); put(hair === 'long' ? [0.02, 0.55, -0.10, 0.38, -0.27, 0.28] : hair === 'buzz' ? [-0.28, 0.33, 0, 0.37, 0.28, 0.33] : [-0.28, 0.32, -0.10, 0.40, 0.02, 0.33, 0.16, 0.41, 0.28, 0.32], 0.011); if (hair === 'bun') put([-0.02, 0.57, -0.10, 0.65, 0, 0.74, 0.10, 0.65, 0.02, 0.57], 0.012); }
    return out;
  }
  const dome = (top: number, w = 0.31, foot = 0.29) => put([-w, foot, -w * 0.94, foot + (top - foot) * 0.62, -w * 0.5, top * 0.98, 0, top, w * 0.5, top * 0.98, w * 0.94, foot + (top - foot) * 0.62, w, foot]);
  const brim = (w: number, dy = 0.03, base = 0.29) => put([-w, base - dy, -w * 0.5, base + dy * 0.2, 0, base + dy * 0.5, w * 0.5, base + dy * 0.2, w, base - dy]);
  switch (h) {
    case 'cap': case 'golfcap': case 'turtle': dome(0.60); put([-0.31, 0.30, 0, 0.36, 0.31, 0.30]); put([-0.22, 0.32, -0.12, 0.22, 0.16, 0.21, 0.28, 0.31], 0.013); break;
    case 'cabbie': dome(0.56, 0.38, 0.36); put([-0.31, 0.29, 0, 0.35, 0.31, 0.29]); put([-0.24, 0.30, 0, 0.21, 0.24, 0.30]); break;
    case 'fedora': put([-0.27, 0.32, -0.25, 0.58, -0.10, 0.66, 0, 0.60, 0.10, 0.66, 0.25, 0.58, 0.27, 0.32]); brim(0.50, 0.03, 0.31); put([-0.27, 0.39, 0, 0.43, 0.27, 0.39], 0.011); break;
    case 'bucket': put([-0.24, 0.40, -0.21, 0.63, 0, 0.66, 0.21, 0.63, 0.24, 0.40]); put([-0.24, 0.40, -0.41, 0.24, 0, 0.21, 0.41, 0.24, 0.24, 0.40]); break;
    case 'hotdog': put([-0.46, 0.44, -0.40, 0.34, 0, 0.30, 0.40, 0.34, 0.46, 0.44, 0.38, 0.52, 0, 0.55, -0.38, 0.52], 0.012, true, true); put([-0.36, 0.44, -0.24, 0.49, -0.12, 0.40, 0, 0.49, 0.12, 0.40, 0.24, 0.49, 0.36, 0.44], 0.009); break;
    case 'sweatband': put([-0.31, 0.26, 0, 0.31, 0.31, 0.26]); put([-0.31, 0.36, 0, 0.41, 0.31, 0.36]); put([-0.30, 0.38, -0.20, 0.52, 0, 0.57, 0.20, 0.52, 0.30, 0.38]); break;
    case 'paper': put([-0.33, 0.30, 0, 0.60, 0.33, 0.30, -0.33, 0.30], 0.012, false); break;
    case 'dented': put([-0.25, 0.32, -0.26, 0.62, -0.08, 0.70, 0.04, 0.60, 0.20, 0.68, 0.27, 0.32]); brim(0.44, 0.02, 0.31); break;
    default: dome(0.60); put([-0.33, 0.29, 0, 0.35, 0.33, 0.29]); put([-0.32, 0.37, 0, 0.43, 0.32, 0.37], 0.011); { const p: number[] = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * 2 * PI + 4.7; p.push(cos(a) * 0.075, 0.67 + sin(a) * 0.075); } put(p, 0.012, false); }
  }
  return out;
}
