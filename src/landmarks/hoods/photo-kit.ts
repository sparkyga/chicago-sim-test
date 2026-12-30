import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { glaze, goods, volume, win } from '../exteriors/facade';
import { awning, box, column, group, write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { strip } from './bucktown-walls';

/** Fronts drawn after a street photo, one wall at a time. `u` runs in metres from the reader's left end of the wall, heights from its foot. */
export const CUT = M.CONCRETE, B = M.BRICK, G = M.GLOSS, W = M.BOARDS, DARK = 0x222528, STONE = 0xcfc6b2;
const css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
export type Edge = readonly [ax: number, az: number, bx: number, bz: number];
export interface Pane { bar?: number; lit?: number; door?: number; rows?: number; x?: number; glass?: number; sill?: number }

export class Front {
  p: Place; D: Shape; l: number; private F: [number, number, number, number, number][] = [];
  constructor(public k: Kit, e: Edge) { this.p = k.wall(...e); this.D = this.p.draw; this.l = Math.hypot(e[2] - e[0], e[3] - e[1]); }
  z(u: number) { return this.l / 2 - u; }
  /** A flat field on the wall. */
  sheet(u0: number, u1: number, y0: number, y1: number, c: number, code = 0, x = 0.04) { this.F.push([u0, u1, y0, y1, c]); const a = this.z(u0), b = this.z(u1); this.D.quad([x, y0, a], [x, y0, b], [x, y1, b], [x, y1, a], c, code); return this; }
  /** A field with a slanted top: the height at each point of `top` ([u, y] from left to right). */
  shape(top: [number, number][], y0: number, c: number, code = 0, x = 0.045) { for (let i = 0; i + 1 < top.length; i++) { const [a, ya] = top[i], [b, yb] = top[i + 1]; if (b - a > 0.01) this.D.quad([x, y0, this.z(a)], [x, y0, this.z(b)], [x, yb, this.z(b)], [x, ya, this.z(a)], c, code); } return this; }
  /** A band, a sill, a pier: stands `d` out of the wall. */
  bar(u0: number, u1: number, y0: number, y1: number, d: number, c: number, code = 0) { this.F.push([u0, u1, y0, y1, c]); this.D.box(d / 2 - 0.02, (y0 + y1) / 2, this.z((u0 + u1) / 2), d + 0.04, y1 - y0, u1 - u0, c, code, y0 <= 0 ? 'kb' : 'k'); return this; }
  /** What rises over the edge of the roof, seen from both sides. */
  crest(u0: number, u1: number, y0: number, y1: number, c: number, code: number = B, cap = STONE) { this.F.push([u0, u1, y0, y1, c]); const z = this.z((u0 + u1) / 2); this.D.box(-0.12, (y0 + y1) / 2, z, 0.34, y1 - y0, u1 - u0, c, code, 'b'); this.D.box(-0.12, y1 + 0.06, z, 0.48, 0.14, u1 - u0 + 0.12, cap, CUT); return this; }
  /** A row of windows with their sills at y; a pair counts as two columns. */
  wins(us: number[], y: number, w: number, h: number, o: { cols?: number; rows?: number; frame?: number; trim?: number; head?: number; arch?: boolean; sill?: boolean; surround?: number; lit?: number } = {}) { const { lit = 0.35, ...q } = o; us.forEach((u, i) => win(this.D, 0.05, y, this.z(u), w, h, { cols: 1, rows: 2, frame: DARK, trim: STONE, ...q, lit: this.dice(i + y * 3 + u) < lit })); return this; }
  /** Large panes between u0 and u1, with a door at `door`. */
  glass(u0: number, u1: number, y0: number, y1: number, n: number, o: Pane = {}) {
    const { bar = DARK, lit = 0.8, rows = 1, x = 0.06, glass = 0x4d5a60, door } = o, D = this.D; glaze(D, x, y0, y1, this.z(u1), this.z(u0), n, rows, { glass, bar, lit, seed: Math.round(u0 * 7 + y0), wide: 0.1 });
    if (rows === 1 && lit >= 0.6 && y0 < 1.3 && y1 - y0 >= 1.9 && u1 - u0 >= 2.5 && x > 0) goods(this.z((u0 + u1) / 2), y0, u1 - u0, y1 - y0, (a, b, c, d, e, color, code) => D.quad([x + e - 0.015, c, b], [x + e - 0.015, c, a], [x + e - 0.015, d, a], [x + e - 0.015, d, b], color, code));
    if (door !== undefined) { const z = this.z(door); D.box(x + 0.04, 1.3, z, 0.12, 2.6, 1.14, bar, 0, 'kb'); D.quad([x + 0.11, 0.25, z + 0.42], [x + 0.11, 0.25, z - 0.42], [x + 0.11, 2.4, z - 0.42], [x + 0.11, 2.4, z + 0.42], 0x5d6b70, M.WINDOW); D.box(x + 0.14, 1.15, z + 0.3, 0.05, 0.5, 0.05, 0xc9c5b8, G); }
    return this;
  }
  /** A sash under a heavy hood on two brackets, as on wooden houses of the 1880s. */
  hooded(u: number, y: number, w: number, h: number, c: number) { this.wins([u], y, w, h, { trim: c, frame: c }); this.bar(u - w / 2 - 0.22, u + w / 2 + 0.22, y + h + 0.08, y + h + 0.26, 0.3, c); this.bar(u - w / 2 - 0.12, u + w / 2 + 0.12, y + h + 0.26, y + h + 0.38, 0.18, c); for (const s of [1, -1]) this.bar(u + s * (w / 2 + 0.1) - 0.06, u + s * (w / 2 + 0.1) + 0.06, y - 0.05, y + h + 0.1, 0.1, c); return this; }
  /** A closed door with a frame. */
  way(u: number, w: number, h: number, c: number, frame = DARK) { const z = this.z(u); this.D.box(0.08, h / 2, z, 0.12, h + 0.12, w + 0.24, frame, 0, 'kb'); this.D.box(0.13, h / 2 - 0.05, z, 0.06, h - 0.1, w, c, 0, 'kb'); this.D.box(0.18, 1.05, z - w * 0.36, 0.05, 0.12, 0.05, 0xc9c5b8, G); return this; }
  /** Letters on the wall, on a patch of its colour so that they stay sharp from afar, or on a board when `bg` is given. */
  sign(u: number, y: number, w: number, h: number, t: string, ink: number, bg?: number, o: { font?: string; x?: number; weight?: number; lit?: boolean } = {}) {
    const { font, weight = 700, lit = true } = o; let x = o.x ?? 0.08; if (bg !== undefined) { this.D.box(x, y, this.z(u), 0.16, h, w, bg, 0, 'k'); x += 0.1; } const L = t.split('\n'), on = bg ?? this.F.findLast(([a, b, c, d]) => u - w / 2 > a - 0.1 && u + w / 2 < b + 0.1 && y > c && y < d)?.[4];
    this.p.board(w - 0.06, h - 0.06, (c, a, b) => { if (on === undefined) c.clearRect(0, 0, a, b); else box(c, 0, 0, a, b, css(on)); L.forEach((s, i) => write(c, s, a / 2, (b * (i + 0.5)) / L.length, a * (bg === undefined ? 0.98 : 0.9), (b / L.length) * (bg === undefined ? 0.9 : 0.66), css(ink), { font, weight, lit })); }, x, y, this.z(u), { px: Math.min(80, Math.max(26, Math.round(500 / w))), cut: on === undefined, on: lit, key: `${t}${w}` }); return this;
  }
  /** A board that hangs out over the sidewalk, painted on both sides; with `tall` the letters stand one under the other. */
  hang(u: number, y: number, w: number, h: number, t: string, ink: number, bg: number, o: { font?: string; tall?: boolean; gap?: number } = {}) {
    const { gap = 0.3, tall, font } = o, z = this.z(u), x = gap + w / 2; this.D.box(x, y, z, w, h, 0.2, bg); for (const s of [0.32, -0.32]) this.D.box(gap / 2, y + h * s, z, gap, 0.07, 0.07, DARK, 0, 'k');
    for (const s of [1, -1]) this.p.board(w - 0.08, h - 0.08, (c, a, b) => { box(c, 0, 0, a, b, css(bg)); const L = t.split('\n'); if (tall) column(c, t, a / 2, b * 0.03, a * 0.72, b * 0.94, css(ink), { lit: true, font }); else L.forEach((q, i) => write(c, q, a / 2, (b * (i + 0.5)) / L.length, a * 0.88, (b / L.length) * 0.6, css(ink), { lit: true, font, weight: 700 })); }, x, y, z + s * 0.12, { a: (-s * Math.PI) / 2, on: true, px: 60, key: `h${t}` });
    this.p.block([[gap, z - 0.1], [gap + w, z - 0.1], [gap + w, z + 0.1], [gap, z + 0.1]], y - h / 2, y + h / 2); return this;
  }
  awn(u: number, w: number, y: number, d: number, c: number, c2 = c) { awning(this.p, this.z(u), w, y, d, c, c2); return this; }
  /** A slanted oriel: `rows` are sills and heights of its windows; a pointed roof of `spire` metres. */
  oriel(u: number, w: number, y0: number, y1: number, c: number, rows: [number, number][], o: { d?: number; trim?: number; frame?: number; spire?: number; roof?: number; code?: number; square?: boolean; cols?: number; foot?: number } = {}) {
    const { d = 0.95, trim = c, frame = DARK, spire = 0, roof = 0x4a4c50, code = W, square = false, cols = 1, foot = 0.6 } = o, D = this.D, z = this.z(u), s = square ? 0.02 : Math.min(d * 0.8, w * 0.28), P: XZ[] = [[0.02, z + w / 2], [d, z + w / 2 - s], [d, z - w / 2 + s], [0.02, z - w / 2]];
    for (let i = 0; i < 3; i++) { const a = P[i], b = P[i + 1], n = i === 1 ? [1, 0] : square ? [0, i ? -1 : 1] : [s / Math.hypot(d, s), (i ? -d : d) / Math.hypot(d, s)], q = (t: number, y: number, e = 0): [number, number, number] => [a[0] + (b[0] - a[0]) * t + n[0] * e, y, a[1] + (b[1] - a[1]) * t + n[1] * e], f = (t0: number, t1: number, ya: number, yb: number, col: number, m: number, e: number) => D.quad(q(t0, ya, e), q(t1, ya, e), q(t1, yb, e), q(t0, yb, e), col, m);
      f(0, 1, y0, y1, c, code, 0); const m = i === 1 ? cols : 1; for (const [y, h] of rows) for (let j = 0; j < m; j++) { const g = i === 1 ? 0.12 : 0.2, t0 = (j + g) / m, t1 = (j + 1 - g) / m; f(t0 - 0.06, t1 + 0.06, y - 0.1, y + h + 0.1, frame, 0, 0.03); f(t0, t1, y, y + h, 0x3a474e, this.dice(i + j + y + u) < 0.35 ? M.WINDOW : G, 0.05); f(t0, t1, y + h / 2 - 0.03, y + h / 2 + 0.03, frame, 0, 0.06); }
      for (const [y, h] of [[y0, 0.22], [y1 - 0.24, 0.26], ...rows.slice(1).map(([y]) => [y - 0.7, 0.14])]) f(-0.02, 1.02, y, y + h, trim, 0, 0.09); D.quad(q(0, y0), q(1, y0), [0.02, y0 - foot, z - w * 0.2], [0.02, y0 - foot, z + w * 0.2], trim, 0, true); }
    D.quad([0, y1, P[3][1]], [d, y1, P[2][1]], [d, y1, P[1][1]], [0, y1, P[0][1]], roof, CUT); if (spire) { const t: [number, number, number] = [d * 0.42, y1 + spire, z], R = [...P, [-d * 0.5, z - w * 0.3] as XZ, [-d * 0.5, z + w * 0.3] as XZ]; R.forEach((a, i) => { const b = R[(i + 1) % R.length]; D.tri([a[0] * 1.1, y1, a[1]], [b[0] * 1.1, y1, b[1]], t, roof, M.SHINGLE); }); }
    this.p.block(P, y0, y1); return this;
  }
  /** A roof edge that hangs out, with brackets under it. */
  cornice(u0: number, u1: number, y: number, h: number, d: number, c: number, step = 0) { const m = this.z((u0 + u1) / 2), w = u1 - u0; this.D.box(d / 2, y + h * 0.8, m, d, h * 0.4, w + 0.14, c, 0); this.D.box(d * 0.25, y + h * 0.3, m, d * 0.5, h * 0.6, w + 0.04, c, 0, 'k'); if (step) for (let u = u0 + step / 2; u < u1; u += step) this.D.box(d * 0.36, y + h * 0.25, this.z(u), d * 0.72, h * 0.6, 0.14, c, 0, 'k'); return this; }
  /** A part of the house the map does not have: from u0 to u1, `deep` metres back. */
  mass(u0: number, u1: number, y0: number, y1: number, deep: number, c: number, code: number = B, o: { roof?: number; parapet?: number; out?: number } = {}) { const a = this.z(u0), b = this.z(u1), x = o.out ?? 0.03; volume(this.p, [[x, a], [x, b], [-deep, b], [-deep, a]], y0, y1, c, code, o); return this; }
  /** Iron balconies of a fire escape at these heights. */
  escape(u: number, w: number, ys: number[], c = DARK) { const D = this.D, z = this.z(u); ys.forEach((y, i) => { D.box(0.5, y, z, 1, 0.08, w, c); for (const h of [0.5, 1]) D.box(0.98, y + h, z, 0.05, 0.05, w, c); for (let q = 0; q <= 6; q++) D.box(0.98, y + 0.5, z - w / 2 + (w * q) / 6, 0.04, 1, 0.04, c); for (const s of [1, -1]) D.box(0.5, y + 1, z + (s * w) / 2, 1, 0.05, 0.05, c); if (i) for (const o of [0, 0.5]) D.beam([0.3 + o, ys[i - 1], z + w * 0.36], [0.3 + o, y, z - w * 0.3], 0.06, c); this.p.block([[0, z - w / 2], [1, z - w / 2], [1, z + w / 2], [0, z + w / 2]], y - 0.06, y + 0.06); }); return this; }
  lamps(us: number[], y: number, c = DARK) { for (const u of us) { const z = this.z(u); this.D.beam([0, y + 0.35, z], [0.6, y + 0.4, z], 0.05, c); this.D.cyl(0.62, z, y, y + 0.35, 0.2, 0.05, 8, c); this.D.box(0.62, y - 0.02, z, 0.16, 0.05, 0.16, 0xffe2a0, M.LAMP); } return this; }
  dice(n: number) { const s = Math.sin(n * 12.9898 + this.l * 3.7) * 43758.5453; return s - Math.floor(s); }
}
export type Drawn = [id: string, r: number, walls: Edge[], draw: (k: Kit) => void, at?: Edge];
/** Puts them up: the rules leave their walls alone, trees keep off the signs. */
export function fronts(g: Game, list: Drawn[]) { for (const [id, r, walls, draw, at] of list) { for (const [a, b, c, d] of walls) { const l = Math.hypot(c - a, d - b), x = (d - b) / l, z = -(c - a) / l; strip(g, [[a, b], [c, d], [c + x * 0.8, d + z * 0.8], [a + x * 0.8, b + z * 0.8]]); } const [a, b, c, d] = walls[0] ?? at ?? [0, 0, 0, 0]; group(g, id, (a + c) / 2, (b + d) / 2, r, draw); } }
