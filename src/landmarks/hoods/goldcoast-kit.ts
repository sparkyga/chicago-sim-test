import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { mine } from '../exteriors/facade';
import { type Kit, type Place } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';

/** Fronts of single houses, laid as a thin skin over the mapped walls. A front follows the corners of the map from the reader's left to the right, so bays that are in the outline
 *  come by themselves; every stretch between two corners is a panel, measured in metres from its left end. */
const CUT = M.CONCRETE, G = M.GLASS;
/** How far the skin stands before the wall, and how far back the panes are from its face. */
const OUT = 0.24; /** How far the glass stands behind the wall. */ export const DEEP = 0.15;
export const C = { lime: 0xcbc1aa, white: 0xdad4c6, grey: 0xa9a59a, dark: 0x25282a, iron: 0x1f2325, red: 0x8f4636, deep: 0x6e3429, tan: 0xb99b6e, brown: 0x74503f, slate: 0x565c64, green: 0x5d8a78, cream: 0xd8cba8, wood: 0x6a3a22 };

export interface W {
  /** Shape of its top: level, half round or a flat arch. */ arch?: 'round' | 'seg'; frame?: number; cols?: number; /** Heights of cross bars, as shares. */ rows?: number[]; on?: boolean; glass?: number;
  /** A sill, a lintel `head` metres high, a frame of stone `ring` metres wide, a keystone, a small roof on brackets. */ sill?: boolean; head?: number; ring?: number; key?: boolean; hood?: boolean; trim?: number;
  /** An iron rail before it, plants in a box, a fan of bars in the round part. */ iron?: boolean; box?: boolean; fan?: boolean; /** Filled as a door in this colour. */ door?: number; leaves?: number; /** Drawn on the face instead of in a hole. */ on_?: boolean;
}
interface Hole { a: number; b: number; y0: number; y1: number; w: W }
type Zone = [y0: number, y1: number, color: number, code: number];

/** One flat stretch of a front. u runs from its left end, y from the street. */
export class Panel {
  holes: Hole[] = [];
  /** The wall is drawn: what comes now goes on its face at once. */
  private laid = false;
  /** Its own wall, if that differs from the rest of the front. */
  own?: Zone[];
  paint(...z: ([number, number] | [number, number, number])[]) { this.own = zoned(z, this.f.y0); return this; }
  constructor(readonly f: Front, readonly l: number, private x: number, private z: number, private t: number) {}
  /** Draw in the frame of this panel: +x out, z to the reader's left from its middle, x = 0 on its face. */
  go(u = this.l / 2, x = 0, y = 0) { const s = this.l / 2 - u, c = Math.cos(this.t), e = Math.sin(this.t); this.f.p.frame(this.x + c * x + e * s, y, this.z - e * x + c * s, this.t); return this.f.p.draw; }
  /** The middle `u`, the foot, width and height. */
  win(u: number, y: number, w: number, h: number, o: W = {}) { const q = { a: u - w / 2, b: u + w / 2, y0: y, y1: y + h, w: o }; if (this.laid) { this.holes = [{ ...q, w: { ...o, on_: true } }]; this.lay([[-0.6, -0.6, 0, 0]]); } else this.holes.push(q); return this; }
  door(u: number, y: number, w: number, h: number, color: number, o: W = {}) { return this.win(u, y, w, h, { sill: false, ...o, door: color }); }
  /** The same window `n` times, spread evenly from u0 to u1. */
  wins(u0: number, u1: number, n: number, y: number, w: number, h: number, o: W = {}) { for (let i = 0; i < n; i++) this.win(u0 + ((u1 - u0) * (i + 0.5)) / n, y, w, h, { ...o, on: o.on ?? (i * 7 + Math.round(y * 3)) % 5 === 1 }); return this; }
  /** Windows over one another: the middles across, then foot and height of every storey. */
  grid(us: number[], rows: [number, number][], w: number, o: W = {}) { for (const [j, [y, h]] of rows.entries()) for (const [i, u] of us.entries()) this.win(u, y, w, h, { ...o, on: o.on ?? (i * 5 + j * 3 + us.length) % 6 === 1 }); return this; }
  box(u: number, y: number, w: number, h: number, d: number, color: number, code: number = CUT, x = 0) { color = mute(color); this.go().box(x + d / 2, y + h / 2, this.l / 2 - u, d, h, w, color, code, x ? '' : 'k'); return this; }
  /** Upright strip with foot and head: a pilaster. */
  pilaster(u: number, y0: number, y1: number, w: number, color: number, d = 0.14) { this.box(u, y0, w, y1 - y0, d, color); this.box(u, y0, w + 0.14, 0.25, d + 0.06, color); this.box(u, y1 - 0.3, w + 0.16, 0.3, d + 0.09, color); return this; }
  /** A free column with its load on top left to others. */
  column(u: number, x: number, y0: number, y1: number, r: number, color: number) { color = mute(color); const S = this.go(u, x); S.cyl(0, 0, y0, y1, r, r * 0.86, 10, color, CUT); S.box(0, y0 + 0.08, 0, r * 2.7, 0.16, r * 2.7, color, CUT); S.box(0, y1 - 0.09, 0, r * 2.8, 0.18, r * 2.8, color, CUT); if (y0 < 2.5) this.f.p.bump(-r, r, -r, r, y0, y1); return this; }
  /** Pitched top of a wall: a triangle on the face, coping, and a roof that runs back. */
  gable(u0: number, u1: number, y0: number, y1: number, color: number, code: number, o: { roof?: number; back?: number; trim?: number; over?: number; tip?: boolean } = {}) {
    color = mute(color); const { roof = C.slate, back = 6, trim = C.lime, over = 0.16, tip = false } = o, S = this.go(), a = this.l / 2 - u0, b = this.l / 2 - u1, m = (a + b) / 2, x = 0.01; S.tri([x, y0, a], [x, y0, b], [x, y1, m], color, code);
    for (const [p, s] of [[a, 1], [b, -1]] as const) { const q = [[over, y0 - 0.05, p + s * 0.12], [over, y1 + 0.12, m], [-0.3, y1 + 0.12, m], [-0.3, y0 - 0.05, p + s * 0.12]]; if (s > 0) S.quad(q[0], q[1], q[2], q[3], trim, CUT); else S.quad(q[3], q[2], q[1], q[0], trim, CUT); const e = 0.24; if (s > 0) S.quad([over, y0 - 0.05 - e, p + 0.12], [over, y1 + 0.12 - e, m], [over, y1 + 0.12, m], [over, y0 - 0.05, p + 0.12], trim, CUT); else S.quad([over, y1 + 0.12 - e, m], [over, y0 - 0.05 - e, p - 0.12], [over, y0 - 0.05, p - 0.12], [over, y1 + 0.12, m], trim, CUT); 
      if (s > 0) S.quad([-0.05, y0, p], [-0.05, y1, m], [-back, y1, m], [-back, y0, p], roof, M.SHINGLE); else S.quad([-0.05, y1, m], [-0.05, y0, p], [-back, y0, p], [-back, y1, m], roof, M.SHINGLE); }
    S.tri([-back, y0, b], [-back, y0, a], [-back, y1, m], color, code); if (tip) { S.box(0, y1 + 0.35, m, 0.2, 0.6, 0.2, trim, CUT); S.ball(0, y1 + 0.8, m, 0.13, 0.22, 0.13, 6, trim); }
    const p = this.f.p, [cx, cz] = this.spot(u0, -back), [dx, dz] = this.spot(u1, -back), [ex, ez] = this.spot(u1, 0), [fx, fz] = this.spot(u0, 0); p.block([[fx, fz], [ex, ez], [dx, dz], [cx, cz]], y0 - 1, y0 + (y1 - y0) * 0.45); return this;
  }
  /** Steep roof behind the edge from u0 to u1: `run` back to the ridge, then level for `back` metres. */
  mansard(u0: number, u1: number, y0: number, y1: number, run: number, color: number, o: { back?: number; code?: number; edge?: number; x?: number } = {}) {
    const { back = 5, code = M.SHINGLE, edge = color, x = -0.1 } = o, S = this.go(), a = this.l / 2 - u0, b = this.l / 2 - u1, r = x - run, k = r - back;
    S.quad([x, y0, a], [x, y0, b], [r, y1, b], [r, y1, a], color, code); S.quad([k, y1, a], [r, y1, a], [r, y1, b], [k, y1, b], 0x6d6a64, CUT); for (const [z, s] of [[a, 1], [b, -1]] as const) { const q = [[k, y0, z], [x, y0, z], [r, y1, z], [k, y1, z]]; if (s < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], color, code); }
    S.quad([k, y0, b], [k, y0, a], [k, y1, a], [k, y1, b], color, code); S.box(r + 0.02, y1 + 0.03, (a + b) / 2, 0.2, 0.14, a - b, edge); this.f.p.block([this.spot(u0, x - run / 2), this.spot(u1, x - run / 2), this.spot(u1, k), this.spot(u0, k)], y0 - 1, y1); return this;
  }
  /** A window in the roof with a little gable, a round or a level top of its own. */
  dormer(u: number, y: number, w: number, h: number, o: { x?: number; back?: number; wall?: number; trim?: number; roof?: number; top?: 'gable' | 'round' | 'flat' | 'steep'; frame?: number; on?: boolean; n?: number; code?: number } = {}) {
    const { x = -0.2, back = 2.2, wall = C.dark, trim = wall, roof = C.slate, top = 'gable', frame = C.dark, on = false, n = 1, code = 0 } = o, S = this.go(u), r = w / 2 + 0.2, t = y + h + 0.18; S.box(x - back / 2, (y - 0.3 + t) / 2, 0, back, t - y + 0.3, r * 2, wall, code, 'kb');
    for (let i = 0; i < n; i++) pane(S, x + 0.02, ((i + 0.5) / n - 0.5) * -w, y, (w / n) * 0.9, h, { frame, on: on || false });
    if (top === 'flat') S.box(x - back / 2 + 0.1, t + 0.06, 0, back + 0.2, 0.14, r * 2 + 0.24, trim);
    else if (top === 'round') { const N = 6, P = (i: number, X: number, k = 0): number[] => { const a = (Math.PI * i) / N; return [X, t + Math.sin(a) * (r * 0.62 + k), Math.cos(a) * (r + k)]; }; for (let i = 0; i < N; i++) { S.tri([x + 0.02, t, 0], P(i, x + 0.02), P(i + 1, x + 0.02), wall, code); S.quad(P(i, x + 0.14, 0.12), P(i + 1, x + 0.14, 0.12), P(i + 1, x - back, 0.12), P(i, x - back, 0.12), roof, CUT, true); S.quad(P(i, x + 0.14), P(i, x + 0.14, 0.12), P(i + 1, x + 0.14, 0.12), P(i + 1, x + 0.14), trim, CUT); } }
    else { const p = t + (top === 'steep' ? r * 2.4 : r * 0.95), e = r + 0.14; S.tri([x + 0.02, t, r], [x + 0.02, t, -r], [x + 0.02, p, 0], wall, code); S.quad([x + 0.16, t - 0.06, e], [x + 0.16, p + 0.05, 0], [x - back, p + 0.05, 0], [x - back, t - 0.06, e], roof, M.SHINGLE, true); S.quad([x + 0.16, p + 0.05, 0], [x + 0.16, t - 0.06, -e], [x - back, t - 0.06, -e], [x - back, p + 0.05, 0], roof, M.SHINGLE, true); for (const s of [1, -1]) S.beam([x + 0.14, t - 0.05, s * e], [x + 0.14, p + 0.03, 0], 0.11, trim); }
    return this;
  }
  /** Slab with an iron rail in front of windows. */
  balcony(u0: number, u1: number, y: number, d: number, color: number, o: { iron?: number; stone?: boolean; h?: number } = {}) {
    const S = this.go(), a = this.l / 2 - u0, b = this.l / 2 - u1, m = (a + b) / 2, h = o.h ?? 0.85, c = o.iron ?? C.iron; S.box(d / 2, y - 0.1, m, d, 0.2, a - b, color, CUT); if (o.stone) { S.box(d - 0.12, y + h, m, 0.26, 0.14, a - b, color, CUT); const n = Math.round((a - b) / 0.3); for (let i = 0; i < n; i++) S.box(d - 0.12, y + h / 2, b + ((a - b) * (i + 0.5)) / n, 0.13, h, 0.13, color, 0, 'tb'); for (const z of [a - 0.12, b + 0.12]) S.box(d / 2, y + h / 2, z, d, h + 0.1, 0.24, color, CUT); } else { bars(S, d - 0.05, a - 0.04, b + 0.04, y, h, c); for (const z of [a - 0.04, b + 0.04]) for (const e of [0.1, h]) S.box(d / 2, y + e, z, d, 0.04, 0.04, c); }
    for (const z of [a - 0.35, b + 0.35]) S.box(d * 0.36, y - 0.38, z, d * 0.72, 0.36, 0.2, color, CUT, 't'); return this;
  }
  /** Stone steps down to the street from a landing at `y`. `x` is how deep the landing is. */
  stoop(u: number, w: number, y: number, o: { x?: number; color?: number; iron?: boolean; walls?: boolean; run?: number } = {}) {
    const { iron = true, walls = false } = o, color = mute(o.color ?? C.lime), p = this.f.p; let x = o.x ?? 1, run = o.run ?? Math.max(0.5, Math.round(y / 0.17) * 0.27);
    // Steps end before the sidewalk: steeper first, then with less of a landing.
    const paved = () => [-w / 2, 0, w / 2].some((s) => { const [a, b] = this.spot(u + s, x + run + 0.1), [X, , Z] = p.world(a, 0, b); if (!p.kit.g.world.chunkAt(X, Z)) return false; const c = p.kit.g.world.surface(X, Z).cls; return c >= 1 && c <= 6; }), least = Math.round(y / 0.17) * 0.2; while (run > Math.max(0.4, least) && paved()) run -= 0.05; while (x > 0.55 && !o.x && paved()) x -= 0.05; if (y < 0.12) return this; const [px, pz] = this.spot(u, 0), c = Math.cos(this.t), e = Math.sin(this.t), q = (a: number, s: number): XZ => [px + c * a + e * s, pz - e * a + c * s];
    // Floors are given in the frame of the place, so the steps are set out by corners.
    p.frame(); const n = Math.max(1, Math.round(y / 0.17)), S = this.go(u); S.box(x / 2, y / 2 - 0.3, 0, x, y + 0.6, w, color, CUT, 'kb'); for (let i = 1; i < n; i++) { const h = y - (y * i) / n; S.box(x + (run * (i - 0.5)) / (n - 1), h / 2 - 0.3, 0, run / (n - 1), h + 0.6, w, color, CUT, 'kb'); }
    const W3 = (a: number, h: number, s: number) => { const [X, Z] = q(a, s); return p.world(X, h, Z); }; p.floors.quad(W3(0, y, w / 2), W3(x, y, w / 2), W3(x, y, -w / 2), W3(0, y, -w / 2), 0.2, 6); { const [A, B, D] = W3(x, y, 0), [E, F, H] = W3(x + run, 0, 0); p.floors.ramp(A, B, D, E, F, H, w, 0.3, 6, n); }
    for (const s of [1, -1]) { const z = s * (w / 2 - 0.05); if (walls) { S.box((x + run * 0.75) / 2, (y + 0.35) / 2 - 0.3, z + s * 0.16, x + run * 0.75, y + 0.95, 0.34, color, CUT, 'kb'); } if (iron) { S.beam([0, y + 0.9, z], [x, y + 0.9, z], 0.045, C.iron); S.beam([x, y + 0.9, z], [x + run, 0.95, z], 0.045, C.iron); for (const [a, h] of [[x, y], [x + run, 0]]) S.box(a, h + 0.47, z, 0.05, 0.95, 0.05, C.iron); for (let i = 1; i < 6; i++) S.box(x + (run * i) / 6, y - (y * i) / 6 + 0.45, z, 0.02, 0.9, 0.02, C.iron, 0, 'tbk'); } }
    p.frame(); return this;
  }
  /** Small temple front over a door: two columns, a beam, a pointed or level top. */
  portico(u: number, w: number, d: number, y0: number, y1: number, color: number, o: { top?: 'point' | 'flat' | 'rail'; r?: number; roof?: number } = {}) {
    const { top = 'point', r = 0.15, roof = color } = o; for (const s of [1, -1]) this.column(u + s * (w / 2 - r), d - r - 0.06, y0, y1, r, color); const S = this.go(u); S.box(d / 2, y1 + 0.17, 0, d, 0.34, w + 0.1, color, CUT); S.box(d / 2 + 0.05, y1 + 0.38, 0, d + 0.16, 0.1, w + 0.34, color, CUT); const y = y1 + 0.43, e = w / 2 + 0.2;
    if (top === 'point') { const h = w * 0.27; S.tri([d + 0.08, y, e], [d + 0.08, y, -e], [d + 0.08, y + h, 0], color, CUT); S.quad([d + 0.16, y, e + 0.05], [d + 0.16, y + h + 0.06, 0], [0, y + h + 0.06, 0], [0, y, e + 0.05], roof, CUT, true); S.quad([d + 0.16, y + h + 0.06, 0], [d + 0.16, y, -e - 0.05], [0, y, -e - 0.05], [0, y + h + 0.06, 0], roof, CUT, true); for (const s of [1, -1]) S.beam([d + 0.14, y, s * e], [d + 0.14, y + h, 0], 0.12, color, CUT); } else if (top === 'rail') bars(S, d, w / 2, -w / 2, y, 0.75, C.iron);
    return this;
  }
  /** Bay that begins above the ground: its own front on `n` flat sides, closed below and above, with a foot that tapers. */
  oriel(u0: number, u1: number, y0: number, y1: number, d: number, color: number, code: number, each: (q: Panel, i: number) => void, o: { round?: boolean; n?: number; foot?: number; cap?: number; capColor?: number; roof?: number; cone?: number; slant?: number } = {}) {
    color = mute(color); const { foot = 0.8, cone = 0, roof = C.slate } = o, capColor = mute(o.capColor ?? color), m = (u0 + u1) / 2, r = (u1 - u0) / 2, n = o.n ?? 6, sl = o.slant ?? d * 0.8, L: [number, number][] = o.round ? Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = (Math.PI * i) / n; return [m - Math.cos(a) * r, Math.sin(a) * d]; }) : [[u0, 0], [u0 + sl, d], [u1 - sl, d], [u1, 0]];
    const pts = L.map(([u, x]) => this.spot(u, x)), g = new Front(this.f.p, pts, y0, y1, [[y0, y1, color, code]], 0); g.panels.forEach(each); g.done(false); this.f.p.frame(); const S = this.f.p.draw, w = this.f.p, top = (y: number, k: number, u: number, x: number): number[] => { const [X, Z] = this.spot(m + (u - m) * k, x * k); return [X, y, Z]; };
    for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; if (foot) S.quad(top(y0 - foot, 0.25, a[0], a[1]), top(y0 - foot, 0.25, b[0], b[1]), top(y0, 1, b[0], b[1]), top(y0, 1, a[0], a[1]), capColor, CUT); if (cone) S.tri(top(y1, 1.1, a[0], a[1]), top(y1, 1.1, b[0], b[1]), top(y1 + cone, 0, m, 0), roof, M.SHINGLE); } 
    flat(S, pts, y1 + 0.02, capColor); flat(S, [...pts].reverse(), y0, capColor); g.course(y1 - 0.12, y1 + 0.12, 0.12, capColor); g.course(y0, y0 + 0.18, 0.08, capColor); w.block(pts, y0, y1); return g;
  }
  /** A point of the panel, `x` metres out, in the frame of the place. */
  spot(u: number, x: number): XZ { const s = this.l / 2 - u, c = Math.cos(this.t), e = Math.sin(this.t); return [this.x + c * x + e * s, this.z - e * x + c * s]; }

  /** Lay the wall round the holes and fill them. */
  lay(zones: Zone[]) {
    this.laid = true;
    const S = this.go(), h = this.l / 2, z = (u: number) => h - u, deep = this.holes.filter((q) => !q.w.on_), us = [...new Set([0, this.l, ...deep.flatMap((q) => [q.a, q.b])])].filter((u) => u >= 0 && u <= this.l + 1e-6).sort((a, b) => a - b);
    for (const [y0, y1, c, code] of zones) { let from = 0, was = ''; const put = (a: number, b: number, v: number[]) => { for (let i = 0; i < v.length; i += 2) if (v[i + 1] - v[i] > 1e-3) S.quad([0, v[i], z(a)], [0, v[i], z(b)], [0, v[i + 1], z(b)], [0, v[i + 1], z(a)], c, code); }; let v: number[] = [];
      for (let i = 0; i + 1 < us.length; i++) { const m = (us[i] + us[i + 1]) / 2, w = [y0]; for (const q of deep.filter((q) => q.a < m && q.b > m && q.y1 > y0 && q.y0 < y1).sort((a, b) => a.y0 - b.y0)) w.push(Math.max(q.y0, y0), Math.min(q.y1, y1)); w.push(y1); const k = w.join(); if (k !== was) { if (was) put(from, us[i], v); from = us[i]; was = k; v = w; } } put(from, this.l, v); }
    const at = (y: number) => zones.find((q) => y >= q[0] && y < q[1]) ?? zones[zones.length - 1];
    for (const q of this.holes) {
      const { a, b, y0, y1, w } = q, m = z((a + b) / 2), r = (b - a) / 2, X = w.on_ ? 0.02 : -DEEP, [, , c, code] = at(y1 - 0.05), rise = w.arch === 'round' ? r : w.arch === 'seg' ? r * 0.34 : 0, ys = y1 - rise, N = w.arch === 'round' ? (r < 0.62 ? 6 : 8) : 4, T = mute(w.trim ?? C.lime), P = (i: number, e = 0, x = 0): number[] => { const t = (Math.PI * i) / N; return [x, ys + Math.sin(t) * (rise + e), m + Math.cos(t) * (r + e)]; };
      if (!w.on_) { S.quad([X, y0, m + r], [0, y0, m + r], [0, ys, m + r], [X, ys, m + r].slice() as number[], c, code, true); S.quad([0, y0, m - r], [X, y0, m - r], [X, ys, m - r], [0, ys, m - r], c, code, true); S.quad([X, y0, m + r], [0, y0, m + r], [0, y0, m - r], [X, y0, m - r], T, CUT, true); if (!rise) S.quad([X, y1, m - r], [0, y1, m - r], [0, y1, m + r], [X, y1, m + r], c, code, true); }
      if (rise && !w.on_) for (let i = 0; i < N; i++) { const p = P(i), s = P(i + 1); S.quad([0, y1, p[2]], p, s, [0, y1, s[2]], c, code, true); S.quad(P(i, 0, X), P(i), P(i + 1), P(i + 1, 0, X), c, code, true); }
      pane(S, X, m, y0, r * 2, y1 - y0, { ...w, on: w.on, rise });
      const R = w.ring ?? 0; if (R) { for (const s of [1, -1]) S.box(0.04, (y0 + ys) / 2, m + s * (r + R / 2), 0.08, ys - y0, R, T, CUT, 'ktb'); if (rise) for (let i = 0; i < N; i++) { S.quad(P(i, 0, 0.08), P(i, R, 0.08), P(i + 1, R, 0.08), P(i + 1, 0, 0.08), T, CUT); S.quad(P(i, R, 0.08), P(i, R, 0), P(i + 1, R, 0), P(i + 1, R, 0.08), T, CUT); } else S.box(0.04, y1 + R / 2, m, 0.08, R, r * 2 + R * 2, T, CUT, 'k'); }
      if (w.head) S.box(0.04, y1 + w.head / 2, m, 0.08, w.head, r * 2 + 0.3, T, CUT, 'k'); if (w.key) S.box(0.07, y1 + (R || w.head || 0.3) / 2 - 0.02, m, 0.14, (R || w.head || 0.3) + 0.12, 0.24, T, CUT, 'k');
      if (w.hood) { const y = y1 + (w.head ?? 0) + R; S.box(0.14, y + 0.07, m, 0.28, 0.14, r * 2 + 0.56, T, CUT, 'k'); for (const s of [1, -1]) S.box(0.09, y - 0.13, m + s * (r + 0.14), 0.18, 0.26, 0.13, T, CUT, 'kt'); }
      if (w.sill !== false && w.door === undefined) S.box(0.06, y0 - 0.07, m, 0.12, 0.14, r * 2 + 0.24 + R * 2, T, CUT, 'k');
      if (w.iron) { bars(S, 0.2, m + r + 0.08, m - r - 0.08, y0, Math.min(0.85, (y1 - y0) * 0.4), C.iron); } if (w.box) { S.box(0.2, y0 - 0.02, m, 0.26, 0.24, r * 2, C.dark); const n = Math.max(3, Math.round(r * 5)); for (let i = 0; i < n; i++) S.ball(0.2, y0 + 0.16, m - r + (r * 2 * (i + 0.5)) / n, 0.14, 0.15, (r / n) * 1.2, 5, i % 2 ? 0x55803f : 0x46703a, M.FOLIAGE); }
    }
  }
}

/** Upright iron bars between two rails. */
export function bars(S: Shape, x: number, a: number, b: number, y: number, h: number, c = C.iron, step = 0.16) {
  const l = a - b, m = (a + b) / 2, n = Math.max(2, Math.round(l / step)); for (const e of [0.05, h]) S.box(x, y + e, m, 0.05, 0.045, l, c); for (let i = 0; i <= n; i++) S.quad([x, y + 0.05, b + (l * i) / n + 0.012], [x, y + 0.05, b + (l * i) / n - 0.012], [x, y + h, b + (l * i) / n - 0.012], [x, y + h, b + (l * i) / n + 0.012], c);
}
/** Glass, frame and bars of a window, or the leaves of a door, in the plane x. `m` is the middle, `w` the width. */
function pane(S: Shape, x: number, m: number, y: number, w: number, h: number, o: W & { rise?: number }) {
  const { frame = C.dark, cols = 1, rows = o.arch ? [] : [0.52], rise = 0, on = false, glass = 0x2c3842, fan = false } = o, r = w / 2, ys = y + h - rise, N = o.arch === 'round' ? (r < 0.62 ? 6 : 8) : 4, code = on ? M.WINDOW : G, P = (i: number, k: number, e: number): number[] => { const t = (Math.PI * i) / N; return [x + e, ys + Math.sin(t) * (rise - k), m + Math.cos(t) * (r - k)]; }, sheet = (z0: number, z1: number, a: number, b: number, e: number, c: number, q = 0) => S.quad([x + e, a, z1], [x + e, a, z0], [x + e, b, z0], [x + e, b, z1], c, q), t = 0.075;
  sheet(m - r, m + r, y, ys, 0, glass, code); if (rise) for (let i = 0; i < N; i++) { S.tri([x, ys, m], P(i, 0, 0), P(i + 1, 0, 0), glass, code); S.quad(P(i, t, 0.03), P(i, 0, 0.03), P(i + 1, 0, 0.03), P(i + 1, t, 0.03), frame); }
  // Somebody lives there: a shade part of the way down, or curtains at both sides, as behind the windows the rules draw. Two triangles or four, on every second window.
  if (o.door === undefined && glass === 0x2c3842 && h > 1.1 && w < 3.4) {
    const n = (Math.abs(Math.round(m * 37) * 31 + Math.round(y * 13) * 17 + Math.round(w * 29)) * 7919) % 97, c = [0x7f7a6e, 0x8a8372, 0x6f7070][n % 3];
    if (n < 34 && !rise) sheet(m - r, m + r, ys - (ys - y) * [0.28, 0.42, 0.56][n % 3], ys, 0.016, c); else if (n < 58) for (const q of [m - r, m + r - w * 0.2]) sheet(q, q + w * 0.2, y, ys, 0.016, c);
  }
  for (const s of [1, -1]) sheet(m + s * r - (s > 0 ? t : 0), m + s * r + (s > 0 ? 0 : t), y, ys, 0.03, frame); sheet(m - r, m + r, y, y + t, 0.03, frame); if (!rise) sheet(m - r, m + r, y + h - t, y + h, 0.03, frame); else if (fan || o.door !== undefined) sheet(m - r, m + r, ys - 0.04, ys + 0.04, 0.03, frame);
  if (fan) for (const a of [0.25, 0.5, 0.75]) S.beam([x + 0.03, ys, m], [x + 0.03, ys + Math.sin(a * Math.PI) * rise, m + Math.cos(a * Math.PI) * r], 0.035, frame);
  if (o.door !== undefined) {
    const n = o.leaves ?? (w > 1.45 ? 2 : 1), top = rise ? ys : y + h * 0.8, d = o.door; if (!rise) sheet(m - r, m + r, top, top + 0.09, 0.035, frame); for (let i = 0; i < n; i++) { const a = m - r + t + ((w - t * 2) * i) / n + 0.015, b = m - r + t + ((w - t * 2) * (i + 1)) / n - 0.015, q = (b - a) * 0.2; sheet(a, b, y + 0.03, top - 0.02, 0.03, d); sheet(a + q, b - q, y + 0.95, top - 0.24, 0.045, 0x2a3238, M.WINDOW); sheet(a + q, b - q, y + 0.2, y + 0.75, 0.042, shade(d, 0.82)); S.box(x + 0.07, y + 1.02, i ? a + 0.09 : b - 0.09, 0.06, 0.16, 0.04, 0xc9a552, M.GLOSS); } return;
  }
  for (let i = 1; i < cols; i++) { const z = m - r + (w * i) / cols, k = rise ? Math.sqrt(Math.max(0, 1 - ((z - m) / r) ** 2)) * rise : 0; sheet(z - 0.032, z + 0.032, y, ys + (fan ? 0 : k), 0.028, frame); } for (const q of rows) sheet(m - r, m + r, y + (ys - y + (rise ? 0 : 0)) * q - 0.03, y + (ys - y) * q + 0.03, 0.032, frame);
}
/** Brick in the light of the game comes out stronger than on a photo: a little of its colour is taken back. */
export const mute = (c: number) => { const v = [(c >> 16) & 255, (c >> 8) & 255, c & 255], sat = 1 - Math.min(...v) / Math.max(...v, 1), k = sat > 0.4 ? 0.68 : sat > 0.28 ? 0.84 : 1, g = v[0] * 0.36 + v[1] * 0.5 + v[2] * 0.14; return v.reduce((s, q) => (s << 8) | Math.round(g + (q - g) * k), 0); };
export const shade = (c: number, k: number) => (Math.min(255, Math.round(((c >> 16) & 255) * k)) << 16) | (Math.min(255, Math.round(((c >> 8) & 255) * k)) << 8) | Math.min(255, Math.round((c & 255) * k));

export class Front {
  readonly panels: Panel[] = [];
  /** The line of its face, in the frame of the place. */
  readonly line: XZ[];
  /** `pts` in the frame of the place, from the reader's left to the right. */
  constructor(readonly p: Place, pts: XZ[], readonly y0: number, readonly y1: number, readonly zones: Zone[], out = OUT) {
    this.line = off(pts, out);
    for (let i = 0; i + 1 < pts.length; i++) { const a = this.line[i], b = this.line[i + 1]; this.panels.push(new Panel(this, Math.hypot(b[0] - a[0], b[1] - a[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])))); }
  }
  /** A band along the whole front from y0 to y1 that stands `d` out, closed above and below. `from` and `to` are panels, if it does not run through. */
  course(y0: number, y1: number, d: number, color: number, from = 0, to = this.panels.length, d0 = d) {
    color = mute(color); this.p.frame(); const S = this.p.draw, L = this.line.slice(from, to + 1), O = off(L, d), I = off(L, d0), n = L.length - 1, v = (q: XZ, y: number) => [q[0], y, q[1]];
    for (let i = 0; i < n; i++) {
      // A low band stops at a door or a porch that it would run across.
      const q = this.panels[from + i], cuts = y1 > 3.4 ? [] : q.holes.filter((h) => h.w.sill === false && h.y0 < y1 - 0.02 && h.y1 > y0 && !h.w.on_).map((h) => [Math.max(0, h.a / q.l), Math.min(1, h.b / q.l)]).sort((a, b) => a[0] - b[0]), runs: number[][] = []; let t = 0; for (const [a, b] of cuts) { if (a - t > 0.01) runs.push([t, a]); t = Math.max(t, b); } if (1 - t > 0.01) runs.push([t, 1]);
      const at = (a: XZ, b: XZ, f: number): XZ => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      for (const [a, b] of runs) { const La = at(L[i], L[i + 1], a), Lb = at(L[i], L[i + 1], b), Oa = at(O[i], O[i + 1], a), Ob = at(O[i], O[i + 1], b), Ia = at(I[i], I[i + 1], a), Ib = at(I[i], I[i + 1], b); S.quad(v(Ia, y0), v(Ib, y0), v(Ob, y1), v(Oa, y1), color, CUT); S.quad(v(La, y1), v(Oa, y1), v(Ob, y1), v(Lb, y1), color, CUT); if (y0 > 2) S.quad(v(Lb, y0), v(Ib, y0), v(Ia, y0), v(La, y0), color, CUT); if (a > 0) S.quad(v(La, y0), v(Ia, y0), v(Oa, y1), v(La, y1), color, CUT, true); if (b < 1) S.quad(v(Ib, y0), v(Lb, y0), v(Lb, y1), v(Ob, y1), color, CUT, true); }
    }
    S.quad(v(L[0], y0), v(I[0], y0), v(O[0], y1), v(L[0], y1), color, CUT, true); S.quad(v(I[n], y0), v(L[n], y0), v(L[n], y1), v(O[n], y1), color, CUT, true); return this;
  }
  /** Cornice: a bed, brackets or teeth `step` metres apart, a slab `d` out. */
  cornice(y: number, h: number, d: number, color: number, step = 0, from = 0, to = this.panels.length) {
    color = mute(color); this.course(y, y + h * 0.5, d * 0.25, color, from, to); this.course(y + h * 0.62, y + h, d, color, from, to, d * 0.8); if (step) for (const q of this.panels.slice(from, to)) { const n = Math.max(1, Math.round(q.l / step)), S = q.go(); for (let i = 0; i < n; i++) S.box(d * 0.4, y + h * 0.42, q.l / 2 - (q.l * (i + 0.5)) / n, d * 0.8, h * 0.42, Math.min(0.2, step * 0.45), color, 0, 'kt'); } return this;
  }
  /** Walls and windows, and what closes the skin at its ends and on top. */
  done(ends = true) {
    for (const q of this.panels) q.lay(q.own ?? this.zones); this.p.frame(); const S = this.p.draw, { line: L, y1 } = this;
    if (ends) { const B = off(L, -0.45), n = L.length - 1, v = (q: XZ, y: number) => [q[0], y, q[1]]; for (const [a, b, c, code] of this.zones) { S.quad(v(B[0], a), v(L[0], a), v(L[0], b), v(B[0], b), c, code); S.quad(v(L[n], a), v(B[n], a), v(B[n], b), v(L[n], b), c, code); } for (let i = 0; i < n; i++) { S.quad(v(B[i], y1), v(L[i], y1), v(L[i + 1], y1), v(B[i + 1], y1), this.zones[this.zones.length - 1][2], CUT); S.quad(v(B[i + 1], y1 - 1.6), v(B[i], y1 - 1.6), v(B[i], y1), v(B[i + 1], y1), this.zones[this.zones.length - 1][2], this.zones[this.zones.length - 1][3]); } }
    return this;
  }
  /** Cone or pyramid on the bay of the panels from `from` to `to`. */
  cone(from: number, to: number, y0: number, y1: number, color: number, o: { over?: number; code?: number; in_?: number } = {}) {
    const L = off(this.line.slice(from, to + 1), o.over ?? 0.2), n = L.length - 1, cx = (L[0][0] + L[n][0]) / 2, cz = (L[0][1] + L[n][1]) / 2, mx = L.reduce((s, q) => s + q[0], 0) / (n + 1), mz = L.reduce((s, q) => s + q[1], 0) / (n + 1), k = o.in_ ?? 0.5, t = [cx + (mx - cx) * k, y1, cz + (mz - cz) * k], S = this.p.frame().draw, v = (q: XZ) => [q[0], y0, q[1]];
    for (let i = 0; i < n; i++) S.tri(v(L[i]), v(L[i + 1]), t, color, o.code ?? M.SHINGLE); const back = [t[0] * 2 - mx + (cx - mx) * 0.4, y0, t[2] * 2 - mz + (cz - mz) * 0.4]; S.tri(v(L[n]), back, t, color, o.code ?? M.SHINGLE); S.tri(back, v(L[0]), t, color, o.code ?? M.SHINGLE); S.ball(t[0], y1 + 0.1, t[2], 0.09, 0.3, 0.09, 6, C.dark); return this;
  }
}
/** Move a line of corners out by `d`, mitred, its ends square. The outside is on the reader's side. */
export function off(L: XZ[], d: number): XZ[] {
  const n = L.length - 1, N = Array.from({ length: n }, (_, i): XZ => { const [ax, az] = L[i], [bx, bz] = L[i + 1], l = Math.hypot(bx - ax, bz - az) || 1; return [-(bz - az) / l, (bx - ax) / l]; });
  return L.map((q, i) => { const a = N[Math.max(0, i - 1)], b = N[Math.min(n - 1, i)], k = d / Math.max(0.45, 1 + a[0] * b[0] + a[1] * b[1]); return [q[0] + (a[0] + b[0]) * k, q[1] + (a[1] + b[1]) * k]; });
}

const zoned = (z: ([number, number] | [number, number, number])[], y = -0.6): Zone[] => z.map(([top, c, code = M.BRICK]) => { const q: Zone = [y, top, mute(c), code]; y = top; return q; });
/** A front on the corners `pts` of the map. The place has its origin at the street before the middle, +x out of the house. */
export function front(k: Kit, pts: XZ[], y1: number, zones: ([number, number] | [number, number, number])[], ground?: number) {
  const a = pts[0], b = pts[pts.length - 1], p = k.wall(a[0], a[1], b[0], b[1], ground); return new Front(p, mine(p, pts), -0.6, y1, zones.length ? zoned(zones) : [[-0.6, -0.6, 0, 0]]);
}

/** A round bay through three corners of the map, in `n` flat sides. */
export function bow(a: XZ, b: XZ, c: XZ, n = 6): XZ[] {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), q = (v: XZ) => v[0] * v[0] + v[1] * v[1], x = (q(a) * (b[1] - c[1]) + q(b) * (c[1] - a[1]) + q(c) * (a[1] - b[1])) / d, z = (q(a) * (c[0] - b[0]) + q(b) * (a[0] - c[0]) + q(c) * (b[0] - a[0])) / d;
  const t = (v: XZ) => Math.atan2(v[1] - z, v[0] - x), r = Math.hypot(a[0] - x, a[1] - z), A = t(a), turn = (e: number) => { let w = e - A; while (w > Math.PI) w -= Math.PI * 2; while (w < -Math.PI) w += Math.PI * 2; return w; }, w = turn(t(c));
  return Array.from({ length: n + 1 }, (_, i): XZ => { const e = A + (w * i) / n; return [x + Math.cos(e) * r, z + Math.sin(e) * r]; });
}
/** Corners at the given shares of the way from a to b: a straight front in several panels. */
export const parts = (a: XZ, b: XZ, ...t: number[]): XZ[] => [0, ...t, 1].map((f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
