import type { World } from '../../world/world';

/** The way somebody has walked, as points about 40 cm apart. */
export interface Point {
  x: number; y: number; z: number;
  /** Metres since the beginning. */
  s: number;
  /** How far to the right and to the left somebody can walk beside it, up to WIDE. */
  r: number; l: number;
  /** Nobody who only walks gets from the one before to this one: a wall, a ladder, a leap. */
  gap: boolean;
  /** The crossing with lights that it lies on (`Net.walks`), or -1. */
  cross: number;
}
export interface Spot { x: number; y: number; z: number; /** Ahead. */ tx: number; tz: number; r: number; l: number; i: number }

export const WIDE = 0.9, EVERY = 0.4, DEEP = 1.25;
const { hypot, abs, min, max } = Math;

/** Is there room for a body? */
export function free(W: World, x: number, z: number, y: number, r = 0.24): boolean {
  const K = W.collision, y0 = y + 0.5, y1 = y + 1.75;
  if (K.tight(x, z, y0, y1, r)) return false;
  for (const p of K.columns(x, z, r)) if (p.y0 < y1 && p.y1 > y0 && hypot(p.x - x, p.z - z) < r + p.r) return false;
  for (const s of K.fences(x, z, r)) { if (s.y0 >= y1 || s.y1 <= y0) continue; const ex = s.bx - s.ax, ez = s.bz - s.az, t = max(0, min(1, ((x - s.ax) * ex + (z - s.az) * ez) / (ex * ex + ez * ez || 1))); if (hypot(x - s.ax - ex * t, z - s.az - ez * t) < r) return false; }
  return true;
}
/** Height at which somebody walks there who comes from about `y`: on the ground, or in water up to the chest. */
export function under(W: World, x: number, z: number, y: number): number {
  const f = W.floor(x, z, y + 0.6); if (f.kind !== 'water') return f.y;
  return max(f.y, W.surface(x, z).y - DEEP);
}

export class Trail {
  readonly p: Point[] = [];
  /** Metres before and after a place that count for the way ahead there. */
  wide = 0.95;
  constructor(private W: World, /** Says which crossing with lights a point lies on, for somebody who goes that way. */ private crossing: (x: number, z: number, tx: number, tz: number) => number = () => -1) {}
  get end() { return this.p.length ? this.p[this.p.length - 1].s : 0; }
  get start() { return this.p.length ? this.p[0].s : 0; }

  /** The next place. `leap` says that they got there by other means than walking. */
  add(x: number, y: number, z: number, leap = false) {
    const p = this.p, a = p[p.length - 1], d = a ? hypot(x - a.x, z - a.z) : 0;
    if (a && d < 0.02 && !leap) return;
    const tx = a && d > 0.01 ? (x - a.x) / d : 0, tz = a && d > 0.01 ? (z - a.z) / d : 0, q: Point = { x, y, z, s: a ? a.s + max(d, 0.05) : 0, r: 0, l: 0, gap: !!a && (leap || d > 2.5 || abs(y - a.y) > 0.62), cross: a ? this.crossing(x, z, tx, tz) : -1 };
    if (a) { q.r = this.room(x, y, z, -tz, tx); q.l = this.room(x, y, z, tz, -tx); if (p.length === 1) { a.r = q.r; a.l = q.l; } }
    p.push(q);
  }
  /** How far one gets sideways. */
  private room(x: number, y: number, z: number, nx: number, nz: number) {
    let got = 0;
    for (const d of [0.3, 0.6, 0.9]) { const X = x + nx * d, Z = z + nz * d; if (abs(under(this.W, X, Z, y) - y) > 0.42 || !free(this.W, X, Z, y, 0.32)) break; got = d; }
    return got;
  }
  /** Forget what lies before s. */
  drop(s: number) { let n = 0; while (n < this.p.length - 2 && this.p[n + 1].s < s) n++; if (n > 40) this.p.splice(0, n); }
  /** Forget what lies after s. */
  cut(s: number) { const p = this.p, o = this.at(s, EMPTY); while (p.length > 1 && p[p.length - 1].s > s) p.pop(); const a = p[p.length - 1]; if (a && s - a.s > 0.05) p.push({ x: o.x, y: o.y, z: o.z, s, r: o.r, l: o.l, gap: false, cross: a.cross }); }

  /** Index of the last point at or before s. */
  find(s: number, near = 0): number {
    const p = this.p; let i = min(max(0, near), p.length - 1);
    if (!p.length) return 0;
    if (abs(p[i].s - s) > 30) { let a = 0, b = p.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (p[m].s <= s) a = m; else b = m - 1; } return a; }
    while (i > 0 && p[i].s > s) i--; while (i < p.length - 1 && p[i + 1].s <= s) i++;
    return i;
  }
  /** The place s metres along, and the way ahead there, taken over a pace so that corners come out round. */
  at(s: number, o: Spot): Spot {
    const p = this.p, i = this.find(s, o.i); o.i = i; if (!p.length) return o;
    const a = p[i], b = p[min(p.length - 1, i + 1)], k = b.s > a.s ? max(0, min(1, (s - a.s) / (b.s - a.s))) : 0;
    o.x = a.x + (b.x - a.x) * k; o.y = b.gap ? a.y : a.y + (b.y - a.y) * k; o.z = a.z + (b.z - a.z) * k; o.r = a.r + (b.r - a.r) * k; o.l = a.l + (b.l - a.l) * k;
    const u = this.point(s - this.wide, A, i), v = this.point(s + this.wide, C, i), dx = v[0] - u[0], dz = v[1] - u[1], d = hypot(dx, dz);
    if (d > 0.35) { o.tx = dx / d; o.tz = dz / d; } // where somebody has turned about, it stays as it was
    return o;
  }
  private point(s: number, o: [number, number], near: number) { const p = this.p, i = this.find(s, near), a = p[i], b = p[min(p.length - 1, i + 1)], k = b.s > a.s ? max(0, min(1, (s - a.s) / (b.s - a.s))) : 0; o[0] = a.x + (b.x - a.x) * k; o[1] = a.z + (b.z - a.z) * k; return o; }
  /** Least room beside the way around s: `side` 1 is the right. */
  narrow(s: number, side: number, near: number) { const p = this.p; let m = WIDE; for (let i = this.find(s - 1.2, near); i < p.length && p[i].s < s + 2.4; i++) m = min(m, side > 0 ? p[i].r : p[i].l); return m; }
  /** The next place beyond s at which nobody who walks gets on, or infinity. */
  gapAfter(s: number, near: number) { const p = this.p; for (let i = this.find(s, near) + 1; i < p.length; i++) if (p[i].gap) return p[i - 1].s; return Infinity; }
  /** The nearest point to a place between two distances: how far off it is, and where. */
  nearest(x: number, z: number, from: number, to: number): { d: number; s: number } { const p = this.p; let d = Infinity, s = from; for (let i = this.find(from); i < p.length && p[i].s <= to; i++) { const q = hypot(p[i].x - x, p[i].z - z); if (q < d) { d = q; s = p[i].s; } } return { d, s }; }
}
const A: [number, number] = [0, 0], C: [number, number] = [0, 0], EMPTY: Spot = { x: 0, y: 0, z: 0, tx: 1, tz: 0, r: 0, l: 0, i: 0 };
export const spot = (): Spot => ({ x: 0, y: 0, z: 0, tx: 1, tz: 0, r: 0, l: 0, i: 0 });

/** Can somebody simply walk from one place to another, in a straight line? Gives the places on the way, or null. */
export function straight(W: World, x: number, y: number, z: number, X: number, Y: number, Z: number): [number, number, number][] | null {
  const d = hypot(X - x, Z - z), n = max(1, Math.ceil(d / EVERY)), out: [number, number, number][] = []; let h = y;
  for (let i = 1; i <= n; i++) { const u = x + ((X - x) * i) / n, v = z + ((Z - z) * i) / n, q = under(W, u, v, h); if (abs(q - h) > 0.42 || !free(W, u, v, q, 0.3)) return null; h = q; out.push([u, h, v]); }
  return abs(h - Y) < 0.8 ? out : null;
}

/** Along a rough way that somebody else has found, around what stands in it: a pace at a time, by the free step that brings one closest. Null if that leads nowhere. */
export function thread(W: World, x: number, y: number, z: number, line: readonly (readonly [number, number])[], end = 1): [number, number, number][] | null {
  const out: [number, number, number][] = []; let last = 0;
  for (let i = 0; i < line.length; i++) {
    const [X, Z] = line[i], near = i === line.length - 1 ? end : 2.2; let n = 0, best = 1e9, late = 0;
    while (hypot(X - x, Z - z) > near) {
      const to = Math.atan2(Z - z, X - x); let got: [number, number, number, number, number] | null = null;
      for (const a of TURNS) { const u = x + Math.cos(to + a) * EVERY, v = z + Math.sin(to + a) * EVERY, h = under(W, u, v, y); if (abs(h - y) > 0.42 || !free(W, u, v, h, 0.32)) continue; const cost = abs(a) + 0.35 * abs(a - last); if (!got || cost < got[3]) got = [u, h, v, cost, a]; }
      if (!got || ++n > 700) return null; [x, y, z] = got; last = got[4]; out.push([x, y, z]);
      const d = hypot(X - x, Z - z); if (d < best - 0.05) { best = d; late = 0; } else if (++late > 60) return null; // round and round
    }
  }
  return out;
}
const TURNS = [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.1, -2.1];
