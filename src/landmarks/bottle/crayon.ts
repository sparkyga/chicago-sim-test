import { type C, dice, lay, pull, smooth } from './pencil';

/** Eight crayons, and a gray one from somebody else's box. */
export const RED = '#d9352c', ORANGE = '#f0812a', YELLOW = '#f6cc2b', GREEN = '#3f9c4c', BLUE = '#2d63b8', VIOLET = '#7a4b9e', BROWN = '#80502e', BLACK = '#2c2b30', GRAY = '#8f9399', SKY = '#74b8e2', PINK = '#ec8fa6', PEACH = '#f2b48c';
type P = [number, number];
/** Points as text: "10,20 30,40". ^ after one is a corner. */
export const pts = (s: string): { p: P[]; sharp: boolean[] } => { const q = s.trim().split(/\s+/); return { p: q.map((e) => e.replace('^', '').split(',').map(Number) as P), sharp: q.map((e) => e.endsWith('^')) }; };
const { sin, cos, max, min, hypot, PI } = Math;

/** Wax on paper. Everything is a little beside where it should be, and nothing is ever quite filled in. */
export class Crayon {
  readonly r: () => number;
  constructor(readonly c: C, seed: number) { this.r = dice(seed); }

  /** A line, smooth between corners. `loose` is how far the hand strays. */
  line(s: string | P[], color: string, w = 12, loose = 3) {
    const { p, sharp } = typeof s === 'string' ? pts(s) : { p: s, sharp: s.map(() => false) }, { c, r } = this;
    const q = smooth(p.map(([x, y]): P => [x + (r() - 0.5) * 2 * loose, y + (r() - 0.5) * 2 * loose]), sharp, 5);
    c.fillStyle = color;
    // The point is worn flat: a few streaks side by side, each with its own edge.
    for (let i = 0; i < 3; i++) { c.globalAlpha = 0.62; const d = (i - 1) * w * 0.24, a = r() * 6.28; pull(c, q.map(([x, y], j): P => [x + d * 0.8 + sin(j * 0.21 + a) * w * 0.05, y + d * 0.6 + cos(j * 0.17 + a) * w * 0.05]), w * (0.62 + r() * 0.2), r, { shake: 0.55, tip: 0.85 }); }
    c.globalAlpha = 1;
    return this;
  }
  /** Round something, drawn in one go that does not quite meet its beginning. */
  ring(x: number, y: number, rx: number, ry: number, color: string, w = 12, turn = -2.0) {
    const o: P[] = []; for (let i = 0; i <= 14; i++) { const a = turn + (i / 14) * 2 * PI * 1.04, k = 1 + (i / 14 - 0.5) * 0.07; o.push([x + cos(a) * rx * k, y + sin(a) * ry * k]); }
    return this.line(o, color, w, min(rx, ry) * 0.05);
  }
  dot(x: number, y: number, w: number, color: string) { return this.line([[x - w * 0.14, y], [x + w * 0.16, y + w * 0.1], [x, y - w * 0.1]], color, w, w * 0.06); }

  /** Colored in: back and forth, out over the edge here and there. `a` is the way the hand goes, `gap` how patient it is. */
  fill(s: string | P[], color: string, o: { a?: number; gap?: number; w?: number; spill?: number } = {}) {
    const poly = typeof s === 'string' ? pts(s).p : s, { c, r } = this, a = o.a ?? -0.7, w = o.w ?? 15, gap = o.gap ?? 14, spill = o.spill ?? 5, ca = cos(a), sa = sin(a);
    const R = poly.map(([x, y]): P => [x * ca + y * sa, -x * sa + y * ca]), V = R.map((q) => q[1]), back = (u: number, v: number): P => [u * ca - v * sa, u * sa + v * ca];
    c.fillStyle = color;
    let way: P[] = [], side = 0, last: P | null = null;
    // Pressed unevenly: every stroke is a few streaks, and some of them hardly touch the paper.
    const put = () => { if (way.length > 1) { const q = smooth(way, null, 6), b = r() * 6.28; for (let i = 0; i < 3; i++) { const d = (i - 1) * w * 0.31, u = sa * d, v = ca * d; c.globalAlpha = [0.72, 0.5, 0.62][(i + (r() < 0.5 ? 1 : 0)) % 3] * (0.75 + r() * 0.35); pull(c, q.map(([x, y], j): P => [x - u + sin(j * 0.13 + b) * w * 0.05, y + v]), w * (0.36 + r() * 0.1), r, { shake: 0.6, tip: 0.9 }); } } way = []; };
    for (let v = min(...V) + gap * 0.4, n = 0; v < max(...V); v += gap * (0.72 + r() * 0.56), n++) {
      const X: number[] = [];
      for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length]; if (p[1] <= v !== q[1] <= v) X.push(p[0] + ((v - p[1]) / (q[1] - p[1])) * (q[0] - p[0])); }
      X.sort((p, q) => p - q);
      for (let i = 0; i + 1 < X.length; i += 2) {
        const e = (k: number) => (r() < 0.16 ? k * spill * 2.2 : k * spill * (r() - 0.65)), u0 = X[i] - e(1), u1 = X[i + 1] + e(1), ends = [back(u0, v), back(u1, v + gap * 0.3)], [f, g] = side ? [ends[1], ends[0]] : ends;
        if (last && (hypot(f[0] - last[0], f[1] - last[1]) > gap * 3.4 || r() < 0.05)) put();
        way.push(f, g); last = g; side = 1 - side;
        if (way.length > 26) { put(); last = null; }
      }
    }
    put();
    c.globalAlpha = 1;
    return this;
  }
  /** Leave a place white, before something else is colored there: yellow on red would be orange. */
  bare(s: P[]) { const { c } = this; c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.94; c.beginPath(); s.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.restore(); return this; }
  box(x: number, y: number, w: number, h: number, color: string, o: { fill?: string; line?: number; a?: number; gap?: number } = {}) {
    const q: P[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    if (o.fill) this.fill(q, o.fill, { a: o.a, gap: o.gap });
    return this.line(`${x},${y}^ ${x + w},${y + 2}^ ${x + w - 1},${y + h}^ ${x},${y + h - 1}^ ${x + 1},${y - 3}`, color, o.line ?? 11);
  }
}

/** A drawing in wax on top of whatever is there: first what is colored in, then the lines, each with its own grain. It comes in steps, see `Side`. */
export function* crayons(c: C, seed: number, fills: (k: Crayon) => void, lines: (k: Crayon) => void) {
  lay(c, 'wax', (q) => fills(new Crayon(q, seed)), { grain: 1.05 });
  yield;
  lay(c, 'wax', (q) => lines(new Crayon(q, seed + 1)), { grain: 1.0, shift: 97 });
  yield;
}
