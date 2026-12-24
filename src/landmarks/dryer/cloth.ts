/** Cloth, thread and buttons on a canvas: all that the film in dryer No. 7 is made of. Sizes are in units of a picture of 512 by 512, however large the canvas is. */
export type C = CanvasRenderingContext2D;
/** A corner of an outline: x, y, and 1 if it stays sharp. */
export type Q = readonly number[];
export type Cloth = string | CanvasPattern | CanvasGradient;
export const SIZE = 512, MID = SIZE / 2;
const { sin, cos, abs, min, max, floor, round, hypot, atan2, sqrt, exp, PI } = Math;

/** Ink of all outlines, and the colours that come back. */
export const INK = '#1d1733', SOCK = '#fdf4e1', RED = '#dc2f2b', THREAD = '#fffaf0', SHADE = 'rgba(52,44,110,0.17)';

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const seg = (t: number, a: number, b: number) => min(1, max(0, (t - a) / (b - a)));
export const soft = (t: number, a: number, b: number) => { const k = seg(t, a, b); return k * k * (3 - 2 * k); };
/** Ways to get from one pose to the next: evenly eased; quick, a little too far and back; first a bit the other way, then too far; faster and faster; slower and slower; at one speed. */
export const EASE = {
  soft: (k: number) => k * k * (3 - 2 * k),
  snap: (k: number) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2,
  leap: (k: number) => (k < 0.5 ? (2 * k) ** 2 * (3.4 * 2 * k - 2.4) / 2 : ((2 * k - 2) ** 2 * (3.4 * (2 * k - 2) + 2.4) + 2) / 2),
  fall: (k: number) => k * k,
  rise: (k: number) => 1 - (1 - k) ** 2,
  even: (k: number) => k,
};
export type Ease = keyof typeof EASE;
export const snap = (t: number, a: number, b: number) => { const k = seg(t, a, b); return k ? EASE.snap(k) : 0; };
export const leap = (t: number, a: number, b: number) => EASE.leap(seg(t, a, b));

/** From one held pose to the next: at beat `at` it leaves for the new numbers and is there `dur` beats later. A change of side takes one picture in the middle of that, see `faced`. */
export type Key<T> = [at: number, to: Partial<T>, dur?: number, how?: Ease];
export function act<T extends object>(b: number, first: T, keys: Key<T>[]): T {
  const o = { ...first } as Record<string, number>;
  for (const [at, to, dur = 0.4, how = 'leap'] of keys) {
    if (b <= at) break;
    const k = EASE[how](min(1, (b - at) / dur));
    for (const n in to) o[n] = lerp(o[n] ?? 0, (to as Record<string, number>)[n], n === 'dir' ? seg(b, at + dur / 2 - 0.08, at + dur / 2 + 0.08) : k);
  }
  return o as T;
}
/** What is left of a shove: swings `hz` times a beat and dies away. */
export const sway = (b: number, at: number, amp: number, hz = 1.5, fade = 1.6) => (b < at ? 0 : amp * exp(-(b - at) * fade) * sin((b - at) * hz * 2 * PI));

/** The same number for the same question, 0 to 1. */
export const rnd = (i: number) => { let x = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

/** One repeat of a pattern: its size, and how it is painted. */
type Tile = [w: number, h: number, draw: (c: C) => void];
const over = (c: C, w: number, h: number, color: string) => { c.fillStyle = color; c.fillRect(0, 0, w, h); };
/** Threads over and under one another. */
const weave = (c: C, w: number, h: number, k = 1, g = 4) => { for (let y = 0; y < h; y += g) for (let x = 0; x < w; x += g) { const up = ((x + y) / g) % 2 < 1; c.fillStyle = up ? `rgba(255,255,255,${0.15 * k})` : `rgba(20,10,50,${0.09 * k})`; c.fillRect(x, y, g, g); c.fillStyle = `rgba(20,10,50,${0.09 * k})`; if (up) c.fillRect(x, y + g - 1, g, 1); else c.fillRect(x + g - 1, y, 1, g); } };
/** Rows of small Vs, as wool is knitted. */
const purl = (c: C, w: number, h: number, dark: string, light = 'rgba(255,255,255,0.22)', gx = 8, gy = 6) => { c.lineCap = 'round'; for (let y = -gy; y < h + gy; y += gy) for (let x = 0; x < w; x += gx) { for (const [color, d, l] of [[dark, 0, 2.6], [light, -1.4, 1]] as const) { c.strokeStyle = color; c.lineWidth = l; c.beginPath(); c.moveTo(x + 0.7, y + d); c.lineTo(x + gx / 2, y + gy * 0.72 + d); c.lineTo(x + gx - 0.7, y + d); c.stroke(); } } };
const plain = (color: string, k = 1): Tile => [32, 32, (c) => { over(c, 32, 32, color); weave(c, 32, 32, k); }];
const wool = (color: string, dark: string): Tile => [32, 24, (c) => { over(c, 32, 24, color); purl(c, 32, 24, dark); }];
const stripes = (a: string, b: string, gap: number, wide: number, k = 1): Tile => [gap, 32, (c) => { over(c, gap, 32, a); c.fillStyle = b; c.fillRect((gap - wide) / 2, 0, wide, 32); weave(c, gap, 32, k); }];
const rings = (a: string, b: string, gap: number, wide: number): Tile => [32, gap, (c) => { over(c, 32, gap, a); c.fillStyle = b; c.fillRect(0, (gap - wide) / 2, 32, wide); weave(c, 32, gap); }];
const check = (a: string, b: string, n: number): Tile => [n * 2, n * 2, (c) => { over(c, n * 2, n * 2, a); c.fillStyle = b; c.globalAlpha = 0.55; c.fillRect(0, 0, n, n * 2); c.fillRect(0, 0, n * 2, n); c.globalAlpha = 1; weave(c, n * 2, n * 2); }];
const dots = (a: string, b: string, n: number, r: number): Tile => [n, n, (c) => { over(c, n, n, a); c.fillStyle = b; for (const [x, y] of [[0, 0], [n, 0], [0, n], [n, n], [n / 2, n / 2]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } weave(c, n, n); }];
const argyle = (a: string, b: string, l: string): Tile => [32, 48, (c) => { over(c, 32, 48, a); c.fillStyle = b; c.beginPath(); c.moveTo(16, 0); c.lineTo(32, 24); c.lineTo(16, 48); c.lineTo(0, 24); c.fill(); c.strokeStyle = l; c.lineWidth = 1.6; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(0, 0); c.lineTo(32, 48); c.moveTo(32, 0); c.lineTo(0, 48); c.stroke(); c.setLineDash([]); weave(c, 32, 48); }];
/** Warm underwear: small square hollows. */
const waffle = (color: string, dark: string, light: string, n = 14): Tile => [n, n, (c) => { over(c, n, n, color); c.fillStyle = dark; c.fillRect(3, 3, n - 4, n - 4); c.fillStyle = color; c.fillRect(5, 5, n - 6, n - 6); c.fillStyle = light; c.fillRect(0, 0, n, 1.4); c.fillRect(0, 0, 1.4, n); }];
const twill = (color: string, light: string): Tile => [24, 24, (c) => { over(c, 24, 24, color); c.strokeStyle = light; c.lineWidth = 1.3; for (let i = -24; i < 48; i += 6) { c.beginPath(); c.moveTo(i, 24); c.lineTo(i + 24, 0); c.stroke(); } for (let i = 0; i < 26; i++) { c.fillStyle = i % 3 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,20,0.16)'; c.fillRect(rnd(i) * 24, rnd(i + 40) * 24, 2.4, 1.2); } }];
/** Tweed: teeth of two browns, and a thin red line now and then. */
const tweed: Tile = [40, 40, (c) => { over(c, 40, 40, '#a87a48'); c.strokeStyle = '#6d4a29'; c.lineWidth = 2.2; for (let k = 0; k < 4; k++) for (let y = -10; y < 50; y += 5) { c.beginPath(); c.moveTo(k * 10, y + (k % 2 ? 0 : 5)); c.lineTo(k * 10 + 10, y + (k % 2 ? 5 : 0)); c.stroke(); } c.fillStyle = 'rgba(214,72,40,0.85)'; c.fillRect(0, 18, 40, 2.4); c.fillRect(18, 0, 2.4, 40); c.fillStyle = 'rgba(255,236,190,0.28)'; for (let i = 0; i < 26; i++) c.fillRect(rnd(i) * 40, rnd(i + 90) * 40, 2, 1.4); }];

/** Everything in the wardrobe. */
const TILES = {
  sock: wool(SOCK, 'rgba(70,56,120,0.13)'), red: wool(RED, 'rgba(80,0,40,0.28)'),
  sky: dots('#8ad2ea', '#c4ebf6', 56, 6), sheet: plain('#ffe7b0'), cream: plain('#fff3d6'), white: plain('#ffffff', 0.6), snow: plain('#f1f6fd', 0.55),
  shirt: plain('#2f78cf'), pin: stripes('#4a92e0', '#cfe6fb', 18, 4), plaid: check('#6aa9ea', '#1f58ab', 16), far: plain('#2360b0'), shirt2: plain('#2a4f9e'), pin2: stripes('#3a62b4', '#8fa9e2', 18, 4), far2: plain('#223f86'), cuff: plain('#fbfdff', 0.8),
  tweed, lining: stripes('#e9a13a', '#f7c866', 14, 5), hanky: check('#fffdf6', '#2fae86', 30),
  black: plain('#2a2542', 0.8), black2: plain('#373054', 0.8), storm: plain('#5d62ab'), dusk: plain('#4d5a98'),
  navy: twill('#27356f', 'rgba(150,175,240,0.24)'),
  deep: plain('#0f6f80'), deep2: plain('#0a5469'), deep3: plain('#1a8f96'),
  whale: waffle('#ffe2a6', '#ecc27a', '#fff4d2'), cave: waffle('#8a3f3c', '#6b2b33', '#a9524a', 18), dark: plain('#2b1730', 0.7),
  yellow: wool('#f8c02f', 'rgba(140,60,0,0.24)'), green: wool('#3aa469', 'rgba(0,40,30,0.24)'), pink: wool('#f48fa5', 'rgba(130,0,60,0.2)'), orange: wool('#f0792d', 'rgba(130,20,0,0.24)'), violet: wool('#8d62c4', 'rgba(30,0,70,0.24)'), gray: wool('#a7a3a0', 'rgba(40,30,60,0.22)'), blue: wool('#3d7fd6', 'rgba(0,10,80,0.24)'),
  mint: rings('#bdf0d8', '#2f9d7b', 24, 11), bee: rings('#ffd23f', '#2a2542', 26, 12), berry: dots('#e2557f', '#ffe3ea', 26, 4.6), sea: dots('#2c6fbb', '#ffe9a8', 28, 4.6), lemon: check('#fff0a8', '#f0a21e', 11), moss: check('#d8f0c0', '#3f8f4f', 11), argyle: argyle('#39508f', '#e46a4e', '#fff0c8'), plum: argyle('#7b3f86', '#f3b63f', '#fff0c8'), rose: rings('#ffd5dc', '#d9476a', 18, 7), night: dots('#2d2a55', '#f7d774', 24, 3.2),
} satisfies Record<string, Tile>;
export type Fabric = keyof typeof TILES;

/** A picture to draw on, with cloth to draw with. */
export class Pen {
  readonly canvas: HTMLCanvasElement;
  readonly c: C;
  /** Goes up with every second picture, and with it the hand that drew the outlines. */
  two = 0;
  private n = 0;
  private cut = new Map<string, CanvasPattern>();

  constructor(readonly px: number) { this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = px; this.c = this.canvas.getContext('2d')!; }

  /** A new picture. */
  begin(f: number) { const { c } = this, k = this.px / SIZE; c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.lineJoin = c.lineCap = 'round'; this.two = floor(f / 2); this.n = 0; }

  /** A pattern by name. It moves along with whatever is turned and shifted. */
  of(name: Fabric): CanvasPattern {
    let p = this.cut.get(name);
    if (!p) {
      const [w, h, draw] = TILES[name], k = this.px / SIZE, e = document.createElement('canvas'), W = max(1, round(w * k)), H = max(1, round(h * k)), c = (e.width = W, e.height = H, e.getContext('2d')!);
      c.scale(W / w, H / h); draw(c);
      p = this.c.createPattern(e, 'repeat')!; p.setTransform?.(new DOMMatrix([w / W, 0, 0, h / H, 0, 0]));
      this.cut.set(name, p);
    }
    return p;
  }

  /** Something that does not change, drawn once: a sheet with folds, a face at the fire. */
  still(w: number, h: number, draw: (p: Pen) => void): HTMLCanvasElement {
    const k = this.px / SIZE, q = Object.create(Pen.prototype) as Pen, e = document.createElement('canvas');
    e.width = round(w * k); e.height = round(h * k);
    Object.assign(q, { px: this.px, canvas: e, c: e.getContext('2d')!, two: 0, n: 0, cut: this.cut, had: this.had });
    q.begin(0); draw(q);
    return e;
  }
  private had = new Map<string, HTMLCanvasElement>();
  /** The same, kept by name. It covers the whole picture unless it says otherwise. */
  kept(name: string, draw: (p: Pen) => void, w = SIZE, h = SIZE) { let e = this.had.get(name); if (!e) this.had.set(name, (e = this.still(w, h, draw))); return e; }
  /** Something that is too much work for every picture: drawn three times by the hand that trembles, then only laid down, now this one, now that. Its frame begins at x0, y0. */
  stamp(name: string, x0: number, y0: number, w: number, h: number, draw: (p: Pen) => void, v = this.two % 3) { this.put(this.kept(name + v, (q) => { q.two = v * 17 + 3; q.c.translate(-x0, -y0); draw(q); }, w, h), x0, y0); }
  /** The same pen over a canvas of one dot: whatever is drawn with it is cut and sewn in advance, and nobody sees it. */
  shadow(): Pen { const q = Object.create(Pen.prototype) as Pen, e = document.createElement('canvas'); e.width = e.height = 1; Object.assign(q, { px: this.px, canvas: e, c: e.getContext('2d')!, two: 0, n: 0, cut: this.cut, had: this.had }); return q; }
  /** Lay a finished drawing down with its corner at x, y. */
  put(e: HTMLCanvasElement, x = 0, y = 0) { const k = SIZE / this.px; this.c.drawImage(e, x, y, e.width * k, e.height * k); }

  /** Smooth outline that leans on its corners, by a hand that trembles by `amp`. */
  path(o: readonly Q[], closed = true, amp = 1.2): Path2D {
    const p = new Path2D(), n = o.length, s = this.two * 7919 + this.n++ * 211, X = (i: number) => o[i][0] + (rnd(s + i * 2) - 0.5) * 2 * amp, Y = (i: number) => o[i][1] + (rnd(s + i * 2 + 1) - 0.5) * 2 * amp;
    const x: number[] = [], y: number[] = [];
    for (let i = 0; i < n; i++) { x.push(X(i)); y.push(Y(i)); }
    if (closed) {
      const l = n - 1;
      p.moveTo((x[l] + x[0]) / 2, (y[l] + y[0]) / 2);
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, mx = (x[i] + x[j]) / 2, my = (y[i] + y[j]) / 2; if (o[i][2]) { p.lineTo(x[i], y[i]); p.lineTo(mx, my); } else p.quadraticCurveTo(x[i], y[i], mx, my); }
      p.closePath();
    } else {
      p.moveTo(x[0], y[0]);
      for (let i = 1; i < n - 1; i++) { const e = i === n - 2, mx = e ? x[i + 1] : (x[i] + x[i + 1]) / 2, my = e ? y[i + 1] : (y[i] + y[i + 1]) / 2; if (o[i][2]) { p.lineTo(x[i], y[i]); p.lineTo(mx, my); } else p.quadraticCurveTo(x[i], y[i], mx, my); }
      if (n === 2) p.lineTo(x[1], y[1]);
    }
    return p;
  }

  /** A cut-out piece of cloth: filled, hemmed with a row of stitches, inked. */
  piece(o: readonly Q[], fill: Cloth, line = 6.5, hem = '', ink = INK, amp = 1.2): Path2D { const p = this.path(o, true, amp); this.sewn(p, fill, line, hem, ink, hem ? o : undefined); return p; }
  sewn(p: Path2D, fill: Cloth, line = 6.5, hem = '', ink = INK, o?: readonly Q[]) {
    const { c } = this;
    c.fillStyle = fill; c.fill(p);
    // The hem is the outline once more, a little smaller.
    if (hem && o) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of o) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } const g = line * 0.5 + 8, sx = max(0.5, 1 - (2 * g) / (x1 - x0 || 1)), sy = max(0.5, 1 - (2 * g) / (y1 - y0 || 1)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; c.save(); c.translate(mx * (1 - sx), my * (1 - sy)); c.scale(sx, sy); c.strokeStyle = hem; c.lineCap = 'butt'; c.lineWidth = 2.8; c.setLineDash([9, 6]); c.stroke(p); c.restore(); }
    if (line) { c.strokeStyle = ink; c.lineWidth = line; c.stroke(p); }
  }
  /** A line of ink, or of anything else. */
  line(o: readonly Q[], w: number, color: string = INK, amp = 0.8) { const { c } = this; c.strokeStyle = color; c.lineWidth = w; c.stroke(this.path(o, false, amp)); }
  /** Two lines in one: ink on the outside, colour within. A cord, a sleeve far away, a stick. */
  cord(o: readonly Q[], w: number, color: Cloth, ink = 4.5, amp = 0.8) { const { c } = this, p = this.path(o, false, amp); c.strokeStyle = INK; c.lineWidth = w + ink * 2; c.stroke(p); c.strokeStyle = color; c.lineWidth = w; c.stroke(p); }
  /** Speed, as somebody with a needle would draw it: a row of stitches. */
  rush(o: readonly Q[], w = 4, color = THREAD, dash = 13, gap = 10, at = 0) { const { c } = this; c.save(); c.setLineDash([dash, gap]); c.lineDashOffset = -at; this.line(o, w, color, 0.4); c.restore(); }
  oval(x: number, y: number, a: number, b: number, turn = 0) { const { c } = this; c.beginPath(); c.ellipse(x, y, max(0.1, a), max(0.1, b), turn, 0, PI * 2); }
  /** Draw in a frame of its own. */
  at(x: number, y: number, turn: number, sx: number, sy: number, draw: () => void) { const { c } = this; c.save(); c.translate(x, y); if (turn) c.rotate(turn); if (sx !== 1 || sy !== 1) c.scale(sx, sy); draw(); c.restore(); }
  /** Darken or tint the whole picture. */
  veil(color: string, how: GlobalCompositeOperation = 'source-over') { const { c } = this; c.save(); c.globalCompositeOperation = how; c.fillStyle = color; c.fillRect(-60, -60, SIZE + 120, SIZE + 120); c.restore(); }
}

/** Soft folds in a cloth that hangs or lies: long blades of shade, each with a crease. */
export function folds(p: Pen, o: readonly (readonly [x0: number, y0: number, x1: number, y1: number, bend: number, wide: number])[], shade = 'rgba(29,23,51,0.10)', crease = 'rgba(29,23,51,0.22)', light = 'rgba(255,255,255,0.16)') {
  const { c } = p;
  for (const [x0, y0, x1, y1, bend, wide] of o) {
    const l = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend, blade = (a: number, b: number, color: string) => { c.fillStyle = color; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * a, my + ny * a, x1, y1); c.quadraticCurveTo(mx + nx * b, my + ny * b, x0, y0); c.fill(); };
    blade(0, wide, shade); blade(-wide * 0.55, 0, light); blade(-1.6, 1.6, crease);
  }
}

/** A button with four holes and the thread that holds it. */
export function button(p: Pen, x: number, y: number, r: number, color: string, turn = 0, o: { thread?: string; ink?: number; flat?: number; holes?: 2 | 4 } = {}) {
  // It rains hundreds of them. The small ones come from the box.
  if (r <= 16 && o.flat === undefined) { const e = p.kept(`button ${color} ${o.holes ?? 4} ${o.thread ?? ''}`, (q) => button(q, 22, 22, 17, color, 0, { ...o, ink: 3.7 }), 44, 44); p.at(x, y, turn, r / 17, r / 17, () => p.put(e, -22, -22)); return; }
  const { c } = p, ink = o.ink ?? min(5, max(1.6, r * 0.2)), h = r * 0.27, hole = r * 0.13;
  p.at(x, y, turn, 1, o.flat ?? 1, () => {
    p.oval(0, 0, r, r); c.fillStyle = color; c.fill(); c.strokeStyle = INK; c.lineWidth = ink; c.stroke();
    p.oval(0, 0, r * 0.7, r * 0.7); c.strokeStyle = 'rgba(29,23,51,0.35)'; c.lineWidth = r * 0.09; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = r * 0.12; c.beginPath(); c.arc(0, 0, r * 0.82, -2.6 - turn, -1.5 - turn); c.stroke();
    c.fillStyle = INK; const H = o.holes === 2 ? [[-h, 0], [h, 0]] : [[-h, -h], [h, -h], [h, h], [-h, h]]; for (const [a, b] of H) { c.beginPath(); c.arc(a, b, hole, 0, 7); c.fill(); }
    if (o.thread) { c.strokeStyle = o.thread; c.lineWidth = r * 0.14; c.beginPath(); if (o.holes === 2) { c.moveTo(-h, 0); c.lineTo(h, 0); } else { c.moveTo(-h, -h); c.lineTo(h, h); c.moveTo(h, -h); c.lineTo(-h, h); } c.stroke(); }
  });
}

/** A wooden clothes peg, its jaws at x, y. `open` 0 to 1. */
export function peg(p: Pen, x: number, y: number, turn = 0, open = 0, s = 1) {
  const { c } = p;
  p.at(x, y, turn, s, s, () => {
    for (const d of [1, -1]) p.at(0, -17, d * (0.05 + open * 0.36), 1, 1, () => { p.piece([[d * 0.5, 24, 1], [d * 9.5, 22, 1], [d * 9, -4], [d * 8, -31, 1], [d * 1, -29, 1], [d * 2, -4]], d > 0 ? '#e0a95c' : '#f2c57c', 4, '', INK, 0.5); });
    c.strokeStyle = '#8b93a8'; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, -18); c.lineTo(10, -14); c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-11, -20.5); c.lineTo(11, -16.5); c.moveTo(-11, -15.5); c.lineTo(11, -11.5); c.stroke();
  });
}

/** Letters as one thread would write them, on a field 1 wide and 1 high, top at 0. */
const LETTERS: Record<string, Q[][]> = {
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]], H: [[[0.04, 0], [0.04, 1]], [[0.04, 0.5], [0.96, 0.5]], [[0.96, 0], [0.96, 1]]], E: [[[0.9, 0], [0.08, 0], [0.08, 1], [0.92, 1]], [[0.08, 0.49], [0.74, 0.49]]],
  O: [[[0.5, 0], [0.18, 0.1], [0, 0.36], [0, 0.64], [0.18, 0.9], [0.5, 1], [0.82, 0.9], [1, 0.64], [1, 0.36], [0.82, 0.1], [0.5, 0]]],
  R: [[[0.06, 1], [0.06, 0], [0.62, 0], [0.9, 0.14], [0.9, 0.4], [0.62, 0.54], [0.06, 0.54]], [[0.5, 0.54], [0.96, 1]]],
  S: [[[0.92, 0.16], [0.7, 0.02], [0.32, 0], [0.08, 0.14], [0.08, 0.36], [0.3, 0.48], [0.7, 0.53], [0.94, 0.66], [0.92, 0.88], [0.68, 1], [0.3, 0.99], [0.05, 0.84]]],
  C: [[[0.94, 0.2], [0.72, 0.02], [0.4, 0], [0.1, 0.18], [0, 0.5], [0.1, 0.82], [0.4, 1], [0.72, 0.98], [0.94, 0.8]]], K: [[[0.06, 0], [0.06, 1]], [[0.9, 0], [0.06, 0.6]], [[0.36, 0.4], [0.96, 1]]],
  N: [[[0.04, 1], [0.04, 0], [0.96, 1], [0.96, 0]]], D: [[[0.06, 0], [0.06, 1], [0.5, 1], [0.86, 0.82], [0.98, 0.5], [0.86, 0.18], [0.5, 0], [0.06, 0]]],
};
/** Stitches of a seam in the order they are sewn, each a pair of ends. */
export interface Seam { at: number[][]; long: number }
/** Words as a seam, on a line or, with `r`, around a circle whose middle is x, y. `a` is the turn of the middle of the word from the top. */
export function letters(s: string, x: number, y: number, w: number, h: number, gap: number, r = 0, a = 0, step = 10.5): Seam {
  const at: number[][] = [], n = [...s], wide = n.map((q) => (q === ' ' ? w * 0.62 : q === 'O' || q === 'N' ? w * 1.06 : w)), all = wide.reduce((o, q) => o + q, 0) + gap * (n.length - 1);
  let u = -all / 2;
  const place = (px: number, py: number): Q => { if (!r) return [x + px, y + py]; const q = a + px / (r + h / 2), R = r + h - py; return [x + sin(q) * R, y - cos(q) * R]; };
  n.forEach((q, i) => {
    for (const l of LETTERS[q] ?? []) {
      // Even stitches along the stroke, the last one ending where the stroke ends.
      const o = l.map(([a0, b0]) => place(u + a0 * wide[i], b0 * h)), cum = [0];
      for (let k = 1; k < o.length; k++) cum.push(cum[k - 1] + hypot(o[k][0] - o[k - 1][0], o[k][1] - o[k - 1][1]));
      const L = cum[cum.length - 1], m = max(1, round(L / step)), on = (d: number) => { let k = 1; while (k < o.length - 1 && cum[k] < d) k++; const f = (d - cum[k - 1]) / (cum[k] - cum[k - 1] || 1); return [lerp(o[k - 1][0], o[k][0], f), lerp(o[k - 1][1], o[k][1], f)]; };
      for (let k = 0; k < m; k++) { const p0 = on((L * (k + 0.09)) / m), p1 = on((L * (k + 0.91)) / m); at.push([p0[0], p0[1], p1[0], p1[1]]); }
    }
    u += wide[i] + gap;
  });
  return { at, long: at.length };
}
/** Sew a seam as far as `k` of it. Gives the place of the needle's point. `flat` leaves out its light and shadow. */
export function sew(p: Pen, s: Seam, k: number, w = 6.4, color = THREAD, flat = false): [number, number] {
  const { c } = p, d = max(0, min(1, k)) * s.long, n = floor(d), f = d - n;
  const go = (dx: number, dy: number, color: string, w: number) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); for (let i = 0; i < min(s.long, n + 1); i++) { const q = s.at[i], e = i < n ? 1 : f; if (e <= 0.02) continue; c.moveTo(q[0] + dx, q[1] + dy); c.lineTo(lerp(q[0], q[2], e) + dx, lerp(q[1], q[3], e) + dy); } c.stroke(); };
  if (!flat) go(1.6, 2.6, 'rgba(8,6,36,0.5)', w + 1); go(0, 0, color, w); if (!flat) go(-0.6, -1, 'rgba(255,255,255,0.7)', w * 0.25);
  const q = s.at[min(s.long - 1, n)], e = n < s.long ? f : 1;
  return [lerp(q[0], q[2], e), lerp(q[1], q[3], e)];
}

/** The needle: its point at x, y, `turn` 0 lies to the right of it. Gives the place of its eye. */
export function needle(p: Pen, x: number, y: number, turn: number, long = 118): [number, number] {
  const { c } = p;
  p.at(x, y, turn, 1, 1, () => {
    const o = new Path2D(); o.moveTo(0, 0); o.quadraticCurveTo(long * 0.4, -4.6, long * 0.86, -5.6); o.quadraticCurveTo(long, -5.6, long, 0); o.quadraticCurveTo(long, 5.6, long * 0.86, 5.6); o.quadraticCurveTo(long * 0.4, 4.6, 0, 0);
    c.strokeStyle = INK; c.lineWidth = 6; c.stroke(o); c.fillStyle = '#c9d3e6'; c.fill(o);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(long * 0.14, -0.8); c.lineTo(long * 0.74, -2.4); c.stroke();
    p.oval(long * 0.88, 0, 8.5, 2.1); c.fillStyle = INK; c.fill();
  });
  return [x + cos(turn) * long * 0.88, y + sin(turn) * long * 0.88];
}

/** Points on a round, for outlines. */
export const round8 = (x: number, y: number, a: number, b: number, n = 10, turn = 0): Q[] => Array.from({ length: n }, (_, i) => { const q = (i / n) * PI * 2, u = cos(q) * a, v = sin(q) * b; return [x + u * cos(turn) - v * sin(turn), y + u * sin(turn) + v * cos(turn)]; });
export { abs, atan2, cos, exp, floor, hypot, max, min, PI, round, sin, sqrt };
