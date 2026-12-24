/** Winnie's pencil: an alphabet of our own. Every letter is one to three strokes through points, printed the way somebody of nine and three quarters
 *  prints, and no two of them come out alike. Units: 100 is the height of a capital, y runs up from the line. */
export type C = CanvasRenderingContext2D;
const { sin, cos, max, min, hypot, PI, round } = Math;
/** Repeatable random numbers. */
export const dice = (seed: number) => { let s = (seed * 7919 + 13) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

/** Advance, then the strokes: points x,y along the way of the pencil, ^ after a point is a corner. A list of these is several ways to write the same letter. */
type Glyph = [number, ...string[]];
const G: Record<string, Glyph | Glyph[]> = {
  a: [[54, '41,46 26,55 9,47 4,26 11,5 24,1 36,12 42,30', '43,54 42,24 44,6 52,0'], [53, '40,48 24,54 8,45 5,24 13,4 26,0 38,14 42,38', '42,53 43,20 50,1']],
  b: [52, '8,103 7,50 8,3^ 10,32 23,51 39,46 45,25 34,4 18,0 8,11'],
  c: [47, '43,41 32,54 15,49 5,28 12,6 28,-1 44,9'],
  d: [54, '42,42 28,54 11,46 5,25 14,4 29,2 42,20', '44,104 43,50 45,1'],
  e: [[50, '6,27 43,31^ 42,45 27,55 9,47 4,25 14,3 32,-1 46,9'], [49, '7,28 41,27^ 41,44 25,55 8,46 4,24 15,2 31,-1 45,7']],
  f: [36, '40,93 30,103 20,95 18,60 18,-1', '3,55 34,57'],
  g: [54, '42,43 28,55 10,47 5,26 14,6 30,6 42,23', '44,54 43,12 42,-19 30,-37 13,-36 5,-25'],
  h: [48, '8,103 7,0', '8,34 21,53 35,50 40,35 40,0'],
  i: [19, '8,53 9,0', '8,74 10,76'],
  j: [28, '19,53 19,-16 10,-35 -2,-30', '19,74 21,76'],
  k: [46, '8,103 7,0', '39,55 10,24^ 42,0'],
  l: [[19, '8,103 8,0'], [22, '8,102 8,8 15,0']],
  m: [62, '6,54 6,0', '6,37 17,53 27,48 30,30 30,0', '30,35 41,53 51,48 54,30 54,0'],
  n: [48, '6,54 7,0', '7,34 19,53 33,50 39,33 39,0'],
  o: [[52, '27,54 11,48 4,28 11,5 27,0 43,9 48,28 42,47 26,55 19,52'], [51, '30,53 12,50 4,30 9,7 26,-1 42,6 47,26 43,45 27,55']],
  p: [50, '7,55 7,-37', '7,40 21,54 38,48 44,27 36,6 21,0 8,10'],
  q: [57, '42,44 28,55 10,46 5,26 14,4 30,2 42,18', '44,55 44,-34 54,-28'],
  r: [38, '7,54 7,0', '7,32 16,49 28,55 38,49'],
  s: [[43, '38,46 26,54 12,50 8,38 21,28 34,19 37,7 25,-1 10,2 3,10'], [42, '36,48 23,55 9,48 10,35 24,27 35,17 32,4 18,-1 4,7']],
  t: [[38, '18,90 18,10 26,0 36,5', '3,57 34,58'], [35, '18,88 17,0', '3,58 33,55']],
  u: [50, '6,54 6,17 16,0 30,3 40,18', '42,54 42,0'],
  v: [46, '4,54 22,0^ 42,55'],
  w: [58, '4,54 16,0^ 28,40^ 40,0^ 55,54'],
  x: [46, '4,54 40,0', '41,54 4,0'],
  y: [[46, '4,54 22,8', '42,55 22,8 8,-37'], [47, '5,54 8,24 20,8 34,12 42,30', '43,54 42,0 36,-28 20,-37 6,-29']],
  z: [46, '5,52 40,53^ 5,1^ 42,1'],
  A: [62, '4,0 30,101^ 56,0', '14,34 48,36'],
  B: [58, '8,100 8,0', '8,100 34,99 44,79 34,57 10,53', '10,54 40,51 50,28 38,4 8,0'],
  C: [62, '56,82 40,100 18,92 6,60 8,26 24,2 44,2 58,17'],
  D: [64, '8,100 8,0', '8,100 36,95 56,66 54,30 34,5 8,0'],
  E: [55, '50,98 8,99^ 8,0^ 52,2', '8,52 42,53'],
  F: [51, '50,98 8,99^ 8,0', '8,52 40,53'],
  G: [66, '56,84 40,100 18,92 6,60 8,26 24,2 44,4 56,24 57,44^ 36,44'],
  H: [62, '8,101 8,0', '52,100 52,0', '8,50 52,52'],
  I: [34, '16,98 16,2', '4,98 28,99', '3,1 29,1'],
  J: [48, '40,100 40,20 26,0 10,8 5,24'],
  K: [58, '8,101 8,0', '52,99 10,45^ 54,0'],
  L: [54, '8,101 8,0^ 50,2'],
  M: [74, '6,0 10,100^ 36,32^ 62,100^ 66,0'],
  N: [62, '8,0 8,100^ 52,0^ 54,101'],
  O: [70, '36,100 14,90 4,56 10,18 32,0 56,12 65,48 57,85 36,101 26,97'],
  P: [54, '8,100 8,0', '8,100 36,99 48,77 38,53 8,48'],
  Q: [72, '36,100 14,90 4,56 10,18 32,0 56,12 65,48 57,85 36,101', '42,26 68,-7'],
  R: [60, '8,100 8,0', '8,100 36,99 47,78 38,55 9,50', '24,50 53,0'],
  S: [57, '52,86 36,101 14,93 10,71 28,54 48,40 52,18 36,0 14,2 4,17'],
  T: [62, '4,98 60,100', '32,99 31,0'],
  U: [64, '8,101 8,27 22,1 42,2 54,27 56,101'],
  V: [60, '4,101 30,0^ 56,101'],
  W: [76, '4,100 18,0^ 36,68^ 54,0^ 71,100'],
  X: [58, '6,100 52,0', '52,101 6,0'],
  Y: [58, '4,100 28,52', '54,101 28,51 26,0'],
  Z: [60, '6,98 52,99^ 6,1^ 55,2'],
  0: [56, '29,97 11,85 5,48 11,11 28,0 46,12 51,48 45,84 28,98'],
  1: [30, '8,80 20,97^ 20,0'],
  2: [54, '6,76 17,96 38,94 46,73 34,44 6,2^ 50,3'],
  3: [54, '8,87 27,98 42,84 38,63 22,53^ 42,45 49,22 35,2 14,0 4,12'],
  4: [54, '10,97 7,44^ 48,45', '40,97 39,0'],
  5: [54, '44,95 13,96^ 10,57^ 28,63 46,46 46,20 28,0 6,10'],
  6: [52, '42,91 22,80 8,48 8,18 24,0 42,10 46,31 34,47 14,42 8,28'],
  7: [50, '4,95 48,95^ 20,0'],
  8: [54, '27,53 10,66 12,88 28,98 44,86 42,68 26,53 8,37 6,14 26,0 46,12 47,34 27,53'],
  9: [50, '44,72 36,56 18,54 6,70 12,92 32,97 44,84 46,40 41,0'],
  '.': [18, '6,2 8,4'], ',': [18, '9,7 7,2 5,-14'], '!': [22, '10,99 9,30', '9,2 11,4'], '?': [48, '5,79 16,97 36,95 45,77 33,55 22,42 22,27', '22,2 24,4'],
  "'": [15, '8,101 6,80'], ':': [18, '7,45 9,47', '7,3 9,5'], '-': [36, '5,40 30,42'], '&': [58, '52,14 26,2 8,14 12,34 38,64 36,88 22,90 16,76 28,46 52,0'],
};
const SPACE = 34, GAP = 9;

interface Stroke { p: [number, number][]; sharp: boolean[] }
const read = (g: Glyph) => g.slice(1).map((s): Stroke => { const q = (s as string).split(' '); return { p: q.map((e) => e.replace('^', '').split(',').map(Number) as [number, number]), sharp: q.map((e) => e.endsWith('^')) }; });
const BOOK = new Map<string, { w: number; strokes: Stroke[] }[]>(Object.entries(G).map(([k, g]) => [k, (Array.isArray(g[0]) ? (g as Glyph[]) : [g as Glyph]).map((e) => ({ w: e[0], strokes: read(e) }))]));
/** Can it be written? */
export const known = (s: string) => [...s].every((c) => c === ' ' || BOOK.has(c));
/** Width of a line in units of `size` / 100, before it wobbles. */
export const span = (s: string) => [...s].reduce((n, c) => n + (c === ' ' ? SPACE : (BOOK.get(c)?.[0].w ?? 40) + GAP), -GAP);

/** Points along a smooth line through some points, about `step` apart. Corners stay corners. */
export function smooth(p: [number, number][], sharp: boolean[] | null, step: number): [number, number][] {
  const out: [number, number][] = [p[0]];
  for (let i = 0; i + 1 < p.length; i++) {
    const a = sharp?.[i] || !i ? p[i] : p[i - 1], b = p[i], c = p[i + 1], d = sharp?.[i + 1] || i + 2 >= p.length ? c : p[i + 2], n = max(2, Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 1; k <= n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); out.push([f(0), f(1)]); }
  }
  return out;
}

/** One line of the pencil: thick where it is pressed, thin where it is lifted, with the tremor of a hand that hurries. */
export function pull(c: C, q: [number, number][], w: number, r: () => number, o: { shake?: number; tip?: number } = {}) {
  const n = q.length, L: number[] = [0], a = r() * 6.28, b = r() * 6.28, k = 0.75 + r() * 0.5, tip = o.tip ?? 0.62, shake = (o.shake ?? 1) * w;
  for (let i = 1; i < n; i++) L.push(L[i - 1] + hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const all = L[n - 1] || 1, left: [number, number][] = [], right: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const u = q[max(0, i - 1)], v = q[min(n - 1, i + 1)], d = hypot(v[0] - u[0], v[1] - u[1]) || 1, nx = -(v[1] - u[1]) / d, ny = (v[0] - u[0]) / d, s = L[i], e = s / all;
    const off = shake * (0.16 * sin((s / w) * 0.30 * k + a) + 0.035 * sin((s / w) * 1.05 + b)), h = (w / 2) * (0.95 + 0.07 * sin((s / w) * 0.22 + b * 2)) * min(1, 0.82 + e * 3) * (e > 0.82 ? 1 - (1 - tip) * ((e - 0.82) / 0.18) : 1);
    left.push([q[i][0] + nx * (off + h), q[i][1] + ny * (off + h)]); right.push([q[i][0] + nx * (off - h), q[i][1] + ny * (off - h)]);
  }
  const cap = (p: [number, number], f: [number, number], back: boolean) => { const m = [(p[0] + f[0]) / 2, (p[1] + f[1]) / 2], R = hypot(p[0] - f[0], p[1] - f[1]) / 2, t = Math.atan2(p[1] - m[1], p[0] - m[0]); for (let i = 1; i < 6; i++) { const g = t + (back ? 1 : -1) * (PI * i) / 6; c.lineTo(m[0] + cos(g) * R, m[1] + sin(g) * R); } };
  c.beginPath(); c.moveTo(...left[0]); for (const p of left) c.lineTo(...p); cap(left[n - 1], right[n - 1], false); for (let i = n - 1; i >= 0; i--) c.lineTo(...right[i]); cap(right[0], left[0], false); c.closePath(); c.fill();
}

export interface Hand {
  /** Height of a capital, and thickness of the line. */
  size: number; width: number;
  r: () => number;
  /** 1 is Winnie, 0 a grown-up. */
  wild?: number;
  slant?: number;
}
/** Write a line of text with its left end at `x` on the line `y` (which runs down, as on a canvas). `squeeze` narrows it: the paper ends before the sentence does. Gives the x where it stops.
 *  `each` hears about every letter: its left and right end. */
export function write(c: C, s: string, x: number, y: number, h: Hand, squeeze = 1, each?: (ch: string, x0: number, x1: number) => void) {
  const { r } = h, k = h.size / 100, wild = h.wild ?? 1, drift = r() * 6.28, tilt = (r() - 0.45) * 0.012 * wild, x0 = x;
  for (const ch of s) {
    if (ch === ' ') { x += SPACE * k * squeeze * (0.86 + r() * 0.34); continue; }
    const forms = BOOK.get(ch);
    if (!forms) continue;
    const g = forms.length > 1 ? forms[r() < 0.62 ? 0 : 1] : forms[0], sx = k * squeeze * (1 + (r() - 0.5) * 0.15 * wild), sy = k * (1 + (r() - 0.5) * 0.13 * wild), turn = (r() - 0.5) * 0.11 * wild + (h.slant ?? 0), up = k * ((r() - 0.5) * 7 * wild + 3.4 * wild * sin((x - x0) / (h.size * 3.1) + drift)) - (x - x0) * tilt;
    const co = cos(turn), si = sin(turn), jit = 2.3 * wild;
    for (const { p, sharp } of g.strokes) {
      const lone = p.length === 2 && hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) < 6; // a dot
      const pts = p.map(([u, v]): [number, number] => { const a = (u + (lone ? 0 : (r() - 0.5) * 2 * jit)) * sx, b = (v + (lone ? 0 : (r() - 0.5) * 2 * jit)) * sy; return [x + a * co + b * si, y - up - (b * co - a * si)]; });
      const q = smooth(pts, sharp, max(1, h.width * 0.45));
      pull(c, q, h.width * (lone ? 1.35 : 0.9 + r() * 0.22), r, { shake: lone ? 0 : 0.8 + 0.4 * wild });
    }
    each?.(ch, x, x + g.w * k * squeeze);
    x += (g.w + GAP * (0.7 + r() * 0.6)) * k * squeeze;
  }
  return x;
}

// ------------------------------------------------------------------ the tooth of the paper --
const noise = (w: number, h: number, r: () => number) => Float32Array.from({ length: w * h }, r);
/** Smooth noise that repeats after `n` pixels. */
function cloud(n: number, cell: number, r: () => number) {
  const m = round(n / cell), g = noise(m, m, r), out = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / cell, v = y / cell, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), q = (p: number, o: number) => g[((o % m) * m) + (p % m)]; out[y * n + x] = (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; }
  return out;
}
const TOOTH = 256, teeth = new Map<string, HTMLCanvasElement>();
/** What a stroke leaves out: the little valleys of the paper. Pencil misses the deepest ones, wax most of them. `hold` is how much gets through anyway. */
export function tooth(kind: 'pencil' | 'wax') {
  let e = teeth.get(kind);
  if (e) return e;
  e = document.createElement('canvas'); e.width = e.height = TOOTH;
  const q = e.getContext('2d')!, im = q.createImageData(TOOTH, TOOTH), r = dice(kind === 'wax' ? 5 : 3), n = TOOTH, speck = noise(n, n, r), fine = cloud(n, 2, r), mid = cloud(n, 4, r), big = cloud(n, 32, r), wax = kind === 'wax';
  for (let i = 0; i < n * n; i++) {
    const v = wax ? mid[i] * 0.34 + fine[i] * 0.44 + speck[i] * 0.22 : speck[i] * 0.6 + fine[i] * 0.4, low = wax ? 0.47 : 0.36, a = max(0, min(1, (v - low) / (wax ? 0.16 : 0.5)));
    im.data[i * 4 + 3] = 255 * (wax ? a * 0.9 : a * 0.58 + max(0, big[i] - 0.4) * 0.3);
  }
  q.putImageData(im, 0, 0);
  teeth.set(kind, e);
  return e;
}
/** Draw on a sheet of its own, let the paper take its share, and lay it down. `draw` gets the same units as `c`. */
export function lay(c: C, kind: 'pencil' | 'wax', draw: (c: C) => void, o: { alpha?: number; grain?: number; shift?: number } = {}) {
  const e = document.createElement('canvas');
  e.width = c.canvas.width; e.height = c.canvas.height;
  const q = e.getContext('2d')!, m = (c.getTransform() as DOMMatrix | undefined) ?? { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }; // without a browser there is none
  q.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
  draw(q);
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.globalCompositeOperation = 'destination-out';
  const g = max(0.6, (o.grain ?? 1) * hypot(m.a, m.b)), p = q.createPattern(tooth(kind), 'repeat')!, s = o.shift ?? 0;
  q.setTransform(g, 0, 0, g, s, s * 0.7);
  q.fillStyle = p; q.fillRect(-s / g - 2, -s / g - 2, e.width / g + 4 + Math.abs(s) / g, e.height / g + 4 + Math.abs(s) / g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.globalAlpha *= o.alpha ?? 1; c.drawImage(e, 0, 0); c.restore();
}
