import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { SANS, awning, clear, clearWall, label, quarter, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { repave } from '../ground';
import { BARS, BLACK, BR, CUT, door, rail, win, type Win } from './northcenter-homes';
import { dull } from './northcenter-oakley';
import { course, lot, mass, sheet } from './northcenter-parts';
import { inside, type Inside } from './northcenter-shops';

/** Blocks of flats, lofts and stores drawn whole from the outline of the survey: a row of letters says what stands in a front from the reader's left to the right, once for the
 *  upper floors and once for the ground floor. The letters stretch to the length of the wall. A star before them repeats the row as often as it fits.
 *  Upper: 1 2 3 windows of so many sashes, l a wide loft window, f glass doors behind a rail, b a balcony that hangs out, o one that is let into the wall, B a square bay, S a slanted bay,
 *  # a strip of another material with a window, | a pilaster, . bare wall. Ground: the windows, s a shop, G a wall of glass, D the door of a shop, d the door of the house, g a garage, v a grille, m a panel of bare wall between piers, E the entrance of a large store. */
export interface Block {
  /** Outline; for each of its walls whether it looks at a street (f), with its long side at another street (r), a yard (p), an alley or a gap (a) or a neighbor (n); a point on the roof and how far it is to the edge. */
  r: XZ[]; e: string; o: [number, number, number];
  /** Top of the walls, floors, height of the ground floor. */
  h: number; n: number; g?: number;
  wall: number; side?: number; stone?: number; frame?: number; /** Bays, strips, balconies. */ acc?: number; code?: number; acode?: number;
  up: string; low: string; /** The same on the shorter fronts. */ up2?: string; low2?: string; /** What stands in the sides of a bay that are wide enough, instead of one narrow window. */ bit?: string;
  /** Two sashes over each other. */ sash?: boolean;
  top?: 'stone' | 'metal' | 'tile' | 'step' | 'cope'; /** Floors with a course of stone under them, counted from the first one up. */ belt?: number[]; /** Foot of stone, metres. */ base?: number;
  /** The ground floor of another material than the rest: its color, stone unless `cladding` says something else. */ clad?: number; cladding?: number;
  porch?: boolean; roof?: 'deck' | 'green'; /** The last floor stands back by so many metres on the street. */ milk?: boolean;
  /** Signs over the shops from the left, text, letters, ground; what stands behind the glass; cloth. */ signs?: [string, string, string][]; /** Letters as large as on a row of stores with a parking lot. */ big?: boolean; goods?: Inside[]; cloth?: number;
}
const WIDE: Record<string, number> = { 1: 1.9, 2: 2.8, 3: 3.8, l: 5, f: 2.7, b: 4, o: 4, B: 4.4, S: 4.2, '#': 2.6, '|': 0.6, '.': 1, s: 4.2, G: 4, D: 1.7, d: 2.8, g: 4, v: 2.4, E: 9, m: 4.4 }, WOOD = 0x8f8676;
const shade = (c: number, k: number) => [16, 8, 0].reduce((s, b) => (s << 8) | Math.min(255, Math.round(((c >> b) & 255) * k)), 0);
/** Letters laid out along a wall: which one, its middle, its width. */
export function lay(row: string, l: number): [string, number, number][] {
  const many = row[0] === '*'; let T = [...row.replace('*', '')]; const sum = () => T.reduce((s, t) => s + (WIDE[t] ?? 1), 0), one = T;
  if (many) for (let i = 1, n = Math.round(l / sum()); i < n; i++) T = [...T, ...one]; while (T.length > 1 && sum() * 0.8 > l) T = T.slice(0, -1); if (sum() * 0.8 > l && l < 1.3) return [];
  const k = l / sum(); let z = l / 2; return T.map((t) => { const w = (WIDE[t] ?? 1) * k; z -= w; return [t, z + w / 2, w]; });
}
/** What stands in a long side at another street: the windows of the front, now and then a narrow one, from 12 m on a door of its own in the middle, and on old houses of three floors from 18 m on two bays. */
export function flankRows(b: Block, l: number): { up: string; low: string; acc?: number } {
  if (l < 3.4) { const t = l < 2 ? '.' : '1'; return { up: t, low: t }; }
  const old = b.top !== undefined && b.top !== 'cope', wide = /3/.test(b.up) ? '3' : /[2lS]/.test(b.up) ? '2' : '1', n = Math.max(2, Math.round(l / (wide === '1' ? 2.7 : wide === '2' ? 3.4 : 4.3))), door = l > 12 ? n >> 1 : -1, bays = old && b.n > 2 && l > 18 ? [1, n - 2] : [];
  const T = Array.from({ length: n }, (_, i) => (i % 3 === 2 ? '1' : wide)); const own = bays.length && !/[SB]/.test(b.up) ? { acc: undefined } : {}; // bays of the brick of the wall
  return { ...own, up: T.map((t, i) => (bays.includes(i) ? 'S' : i === door ? '1' : t)).join(''), low: T.map((t, i) => (i === door ? 'd' : bays.includes(i) ? '2' : t)).join('') };
}
/** Glass in a wall that stands aslant, from a to b as the reader sees them. */
export function pane(S: Shape, a: XZ, b: XZ, y: number, h: number, f: number, seed: number, sash = true) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, q = (t: number, d: number, Y: number) => [a[0] + (b[0] - a[0]) * t + nx * d, Y, a[1] + (b[1] - a[1]) * t + nz * d], face = (t0: number, t1: number, y0: number, y1: number, d: number, c: number, m = 0) => S.quad(q(t0, d, y0), q(t1, d, y0), q(t1, d, y1), q(t0, d, y1), c, m);
  const e = 0.12, i = 0.06 / l, g = lot(seed) < 0.4 ? M.WINDOW : M.GLASS; face(e, 1 - e, y, y + h, 0.02, f); if (sash) { face(e + i, 1 - e - i, y + 0.06, y + h * 0.48, 0.035, 0x34424b, g); face(e + i, 1 - e - i, y + h * 0.52, y + h - 0.06, 0.035, 0x3d4c55, g); } else face(e + i, 1 - e - i, y + 0.06, y + h - 0.06, 0.035, 0x3a4850, g);
}
const net = (p: Place, a: number[], b: number[], c: number, h = 1) => { p.thin.quad(a, b, [b[0], b[1] + h, b[2]], [a[0], a[1] + h, a[2]], c, BARS); p.draw.beam([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.06, c); };
/** The grey wooden stairs behind the flats: a deck for every floor on four posts, rails, and a flight from each to the next. */
export function backstairs(p: Place, z: number, w: number, ys: number[], d = 1.9, c = WOOD) {
  const S = p.draw, a = z + w / 2, b = z - w / 2, top = ys[ys.length - 1]; for (const s of [a - 0.1, b + 0.1, z]) S.box(d - 0.1, top / 2 + 0.5, s, 0.16, top + 1.2, 0.16, c, 0, 'b');
  ys.forEach((y, i) => { S.box(d / 2, y - 0.1, z, d, 0.18, w, shade(c, 0.9), M.BOARDS); S.box(d, y - 0.12, z, 0.06, 0.3, w, c, M.BOARDS, 'k'); for (const [q, r] of [[[d, y, a], [d, y, b]], [[0, y, a], [d, y, a]], [[d, y, b], [0, y, b]]]) net(p, q, r, c); const lo = i ? ys[i - 1] : 0.1, s = i % 2 ? 1 : -1, m = z + (s * w) / 4; for (const x of [d * 0.45, d * 0.85]) S.beam([x, lo, m + (s * w) / 5], [x, y, m - (s * w) / 5], 0.16, c); for (let j = 1; j < 6; j++) S.box(d * 0.65, lo + ((y - lo) * j) / 6, m + ((s * w) / 5) * (1 - j / 3), d * 0.4, 0.05, 0.26, c, 0, 'b'); });
}
/** Front of a shop between z0 and z1: a low wall, panes with goods behind them, a field for its name, cloth. */
function shop(k: Place, z: number, w: number, g: number, i: number, b: Block, x = 0) {
  const S = k.draw, f = b.frame ?? BLACK, dark = b.acode === M.METAL ? shade(b.acc ?? 0x3a3d42, 0.7) : 0x2b2e31, a = z + w / 2 - 0.16, c = z - w / 2 + 0.16, top = Math.min(3.05, g - 0.75), s = b.signs?.[i]?.[0] ? b.signs[i] : undefined; sheet(S, x + 0.03, 0, g - 0.35, c, a, dark); S.box(x + 0.07, 0.25, z, 0.08, 0.5, w - 0.36, shade(b.stone ?? 0xc9c1b0, 0.8), CUT, 'k');
  const what = b.goods?.[i % (b.goods.length || 1)] ?? (['shelves', 'clothes', 'cafe'] as Inside[])[i % 3]; if (what === 'blinds') { sheet(S, x + 0.05, 0.52, top, c + 0.08, a - 0.08, 0x46555c, i % 2 ? M.WINDOW : M.GLASS); S.box(x + 0.06, 1.35, z, 0.02, 0.5, w - 0.6, 0x8c979c, M.GLASS, 'k'); } else inside(k, what, x + 0.05, 0.52, top, a - 0.08, c + 0.08, i); const n = Math.max(1, Math.round(w / 1.7)); for (let j = 1; j < n; j++) S.box(x + 0.07, (0.5 + top) / 2, a + ((c - a) * j) / n, 0.06, top - 0.5, 0.07, f, 0, 'tbk');
  if (s && b.big) k.board(Math.min(w - 0.4, 0.5 * s[0].length + 0.9), 0.8, label(s[0], s[1], s[2], { font: SANS, weight: 800 }), x + 0.1, Math.min(g - 0.1, top + 0.75), z, { on: true, px: 44, key: `lwB:${s[0]}` }); else if (s) k.board(Math.min(w - 0.5, 0.34 * s[0].length + 0.8), 0.52, label(s[0], s[1], s[2], { font: SANS, weight: 800 }), x + 0.1, top + 0.34, z, { on: true, px: 60, key: `lwb:${s[0]}` }); if (b.cloth !== undefined && i % 2 === 0) awning(k, z, w - 0.5, top - 0.32, 0.95, b.cloth);
}
/** A walk of concrete from a door over the lawn to the sidewalk, if there is lawn. */
function path(p: Place, z: number, w: number) {
  const S = p.draw, w0 = p.kit.g.world, at = (x: number, u: number) => p.spot(x, u), green = (x: number) => { const [X, Z] = at(x, z), c = w0.surface(X, Z).cls; return c === C.LAWN || c === C.GRASS || c === C.MEADOW || c === C.FLOWERS; }; let n = 0; while (n < 18 && (green(0.4 + n * 0.5) || !n && green(0.9))) n++; if (!n || n > 17) return;
  const l = 0.4 + n * 0.5, y = (x: number, u: number) => { const [X, Z] = at(x, u); return w0.surface(X, Z).y - p.y + 0.045; }, a = z + w / 2, b = z - w / 2; for (let i = 0; i < n; i++) { const x0 = i ? 0.4 + i * 0.5 : 0, x1 = i === n - 1 ? l : 0.9 + i * 0.5; S.quad([x1, y(x1, a), a], [x1, y(x1, b), b], [x0, y(x0, b), b], [x0, y(x0, a), a], 0xc4bfb3, CUT); }
}
/** One street front: its ground floor, its floors, its courses and the edge of its roof. */
function front(p: Place, b: Block, l: number, i: number, main: boolean, count: { shop: number }) {
  const S = p.draw, { h, n, wall, stone = 0xcdc5b3, frame = 0x2a2d31, acc = 0x4a4e54, acode = 0, sash = false } = b, old = b.top !== undefined && b.top !== 'cope', par = old ? 1.05 : 0.75, g = b.g ?? (h - par) / n, s = n > 1 ? (h - par - g) / (n - 1) : g, W: Win = old ? { c: 0, f: frame, sill: false } : { c: 0, f: frame, sill: false, one: !sash }, wh = Math.min(old ? 1.75 : 1.85, s - 1.05), lintel = (y: number, z: number, w: number, H: number, x = 0) => { if (!old) { S.box(x + 0.05, y - 0.06, z, 0.1, 0.11, w + 0.14, stone, CUT, 'k'); sheet(S, x + 0.02, y + H, y + H + 0.22, z - w / 2 - 0.1, z + w / 2 + 0.1, x || b.code ? stone : shade(wall, 0.8), x ? CUT : 0); return; } sheet(S, x + 0.03, y + H, y + H + 0.2, z - w / 2 - 0.12, z + w / 2 + 0.12, stone, CUT); S.box(x + 0.06, y - 0.07, z, 0.12, 0.13, w + 0.24, stone, CUT, 'k'); };
  const sashes = (t: string, y: number, z: number, x = 0) => { const N = Number(t), w = [0, 1.0, 1.85, 2.75][N]; win(S, y, z, w, wh, { ...W, n: N }, x); lintel(y, z, w, wh, x); };
  if (b.clad !== undefined) { sheet(S, 0.012, -0.7, g - 0.25, -l / 2, l / 2, b.clad, b.cladding ?? M.STONE); if (n > 1) course(S, g - 0.2, l, 0.2, 0.09, b.clad); }
  if (b.base) S.box(0.06, b.base / 2 - 0.4, 0, 0.12, b.base + 0.8, l + 0.24, shade(stone, 0.9), old ? M.STONE : CUT, 'kb'); for (const f of b.belt ?? []) course(S, g + (f - 1) * s - (f === 1 ? 0.12 : -0.35), l, 0.26, 0.1, stone);
  const bit = l < 3.4 ? (b.bit && l > 2.3 ? b.bit : '1') : '*2', few = !main && l < 8; if (n > 1) for (const [t, z, w] of lay(few ? bit : main ? b.up : b.up2 ?? b.up, l)) {
    if (t === '.') continue; if (t === '|') { S.box(0.09, (g + h) / 2 - 0.4, z, 0.18, h - g - 0.8, Math.min(0.55, w), wall, b.code ?? BR, 'kb'); continue; }
    const seed = z * 7.3 + i * 3.1, bw = Math.min(3.5, w - 0.35); if (t === 'B') S.box(0.4, (g + h) / 2 - 0.5, z, 0.8, h - g - 0.7, bw, acc, acode, 'k'); if (t === '#') sheet(S, 0.04, g, h - 0.35, z - Math.min(2.4, w) / 2, z + Math.min(2.4, w) / 2, acc, acode);
    if (t === 'S') { const e = bw / 2, m = e * 0.5, d = 0.85, c = b.acc ?? wall, cc = b.acc ? acode : b.code ?? BR, y0 = g - 0.35, y1 = h - (old ? 0.9 : 0.4), P: XZ[] = [[0, z + e], [d, z + m], [d, z - m], [0, z - e]]; for (let j = 0; j < 3; j++) { const [q, r] = [P[j], P[j + 1]]; S.quad([q[0], y0, q[1]], [r[0], y0, r[1]], [r[0], y1, r[1]], [q[0], y1, q[1]], c, cc); for (let f = 1; f < n; f++) pane(S, q, r, g + (f - 1) * s + 0.75, wh, frame, seed + f + j * 0.7); } for (const Y of [y0, y1]) { const f = (o: XZ) => [o[0], Y, o[1]]; if (Y === y1) S.quad(f(P[0]), f(P[1]), f(P[2]), f(P[3]), c); else S.quad(f(P[3]), f(P[2]), f(P[1]), f(P[0]), c); S.box(d / 2, Y, z, d + 0.16, 0.2, m * 2 + 0.3, old ? stone : acc, 0); } continue; }
    for (let f = 1; f < n; f++) {
      const y = g + (f - 1) * s, sill = y + 0.75, H = s - 0.75;
      if (t === '1' || t === '2' || t === '3') sashes(t, sill, z); else if (t === 'B') sashes(bw > 3 ? '3' : '2', sill, z, 0.8); else if (t === '#') win(S, sill - 0.25, z, Math.min(1.7, w - 0.6), wh + 0.25, { ...W, n: 2 }, 0.05); else if (t === 'l') { win(S, sill - 0.05, z, w - 0.9, wh + 0.2, { ...W, one: true, n: 3, bars: [2, 3] }); lintel(sill - 0.05, z, w - 0.9, wh + 0.2); }
      else if (t === 'f') { win(S, y + 0.1, z, 1.7, H, { ...W, one: true, n: 2 }); net(p, [0.14, y + 0.08, z + 1], [0.14, y + 0.08, z - 1], frame); } else if (t === 'b') { const d = 1.35, a = z + bw / 2, c = z - bw / 2; win(S, y + 0.1, z, Math.min(2.7, bw - 0.5), H, { ...W, one: true, n: 3 }); S.box(d / 2, y - 0.1, z, d, 0.2, bw, acc, acode); if (b.milk) { for (const [q, r] of [[[d, a], [d, c]], [[0, a], [d, a]], [[d, c], [0, c]]]) S.quad([q[0], y, q[1]], [r[0], y, r[1]], [r[0], y + 1, r[1]], [q[0], y + 1, q[1]], 0xb9c6cc, 0, true); } else for (const [q, r] of [[[d, y, a], [d, y, c]], [[0, y, a], [d, y, a]], [[d, y, c], [0, y, c]]]) net(p, q, r, frame); }
      else if (t === 'o') { sheet(S, 0.02, y, y + s - 0.3, z - bw / 2, z + bw / 2, shade(wall, 0.45), b.code ?? BR); win(S, y + 0.08, z - bw * 0.1, bw * 0.7, H - 0.1, { ...W, one: true, n: 3 }, 0.02); for (const e of [1, -1]) S.box(0.12, y + s / 2, z + e * (bw / 2 + 0.1), 0.24, s + 0.02, 0.24, wall, b.code ?? BR, 'kbt'); S.box(0.2, y - 0.12, z, 0.4, 0.26, bw + 0.42, stone, CUT, 'k'); net(p, [0.36, y, z + bw / 2], [0.36, y, z - bw / 2], frame); }
    }
  }
  for (const [t, z, w] of lay(few && !b.low2 ? bit : main ? b.low : b.low2 ?? b.low, l)) {
    if (t === '1' || t === '2' || t === '3') sashes(t, Math.max(0.85, (b.base ?? 0) + 0.15), z); else if (t === 'l') win(S, 0.95, z, w - 0.9, Math.min(2.4, g - 1.4), { ...W, one: true, n: 3, bars: [2, 3] }); else if (t === 's') shop(p, z, w, g, count.shop++, b);
    else if (t === 'G') { sheet(S, 0.03, 0.05, g - 0.6, z - w / 2 + 0.12, z + w / 2 - 0.12, frame); for (let j = 0; j < 2; j++) { const u = (w - 0.36) / 2, a = z - w / 2 + 0.18 + u * j; sheet(S, 0.05, 0.3, g - 1.25, a + 0.05, a + u - 0.05, 0x46555c, lot(z + j) < 0.5 ? M.WINDOW : M.GLASS); sheet(S, 0.05, g - 1.15, g - 0.7, a + 0.05, a + u - 0.05, 0x46555c, M.GLASS); } }
    else if (t === 'm') { sheet(S, 0.03, 0.6, h - 1.3, z - w / 2 + 0.45, z + w / 2 - 0.45, shade(wall, 0.88), b.code ?? BR); S.box(0.08, (h - 0.9) / 2, z + w / 2, 0.16, h - 0.9, 0.5, wall, b.code ?? BR, 'kb'); }
    else if (t === 'E') { const W0 = Math.min(8, w - 0.6), H = h + 1.1, q = b.signs?.[count.shop++]; S.box(0.35, H / 2, z, 0.9, H, W0, acc, acode, 'b'); S.box(0.4, H, z, 1.1, 0.2, W0 + 0.3, stone, CUT); sheet(S, 0.82, 0.05, 3.0, z - W0 * 0.34, z + W0 * 0.34, frame); for (let j = 0; j < 4; j++) { const u = (W0 * 0.68) / 4, a = z - W0 * 0.34 + u * j; sheet(S, 0.84, 0.12, 2.2, a + 0.05, a + u - 0.05, 0x46555c, M.WINDOW); sheet(S, 0.84, 2.3, 2.92, a + 0.05, a + u - 0.05, 0x46555c, M.WINDOW); } S.box(1.3, 3.2, z, 1.8, 0.18, W0 * 0.8, shade(acc, 0.7), 0); if (q?.[0]) p.board(Math.min(W0 - 0.6, 0.62 * q[0].length + 0.6), 1.05, label(q[0], q[1], q[2], { font: SANS, weight: 800 }), 0.84, (3.3 + H) / 2 + 0.1, z, { on: true, px: 44, key: `lwE:${q[0]}` }); }
    else if (t === 'D') { path(p, z, 1.4); door(S, 0.08, z, 0.95, 0x2b2e31, { c: 0, g: 'full', over: Math.min(0.75, g - 2.9) }, 0.03); }
    else if (t === 'd') { path(p, z, 1.5); const H = Math.min(3.1, g - 0.35); if (old) { S.box(0.14, H / 2, z, 0.28, H, 2.3, stone, CUT, 'k'); S.box(0.2, H + 0.1, z, 0.4, 0.22, 2.6, stone, CUT, 'k'); door(S, 0.1, z, 1.05, shade(acc, 0.8), { c: 0, g: 'half', side: 0.22, over: Math.max(0.2, H - 2.55) }, 0.28); } else { sheet(S, 0.03, 0, H, z - 1.2, z + 1.2, shade(acc, 0.7), acode); door(S, 0.08, z, 1.05, 0x2b2e31, { c: 0, g: 'full', side: 0.5, over: 0.45 }, 0.04); S.box(0.65, H - 0.1, z, 1.3, 0.16, 2.7, shade(acc, 0.7), 0); } for (const e of [1, -1]) S.box(old ? 0.34 : 0.1, 2.0, z + e * (old ? 0.98 : 1.32), 0.14, 0.34, 0.14, 0xffe2a8, M.LAMP); }
    else if (t === 'g') { const W0 = Math.min(3.4, w - 0.4); S.box(0.03, 1.25, z, 0.06, 2.5, W0, 0xb7b4ac, 0, 'k'); for (let j = 1; j < 5; j++) sheet(S, 0.07, j * 0.5, j * 0.5 + 0.03, z - W0 / 2, z + W0 / 2, 0x85837d); S.box(0.08, 2.6, z, 0.16, 0.22, W0 + 0.3, stone, CUT, 'k'); } else if (t === 'v') { sheet(S, 0.03, 0.9, g - 0.9, z - w / 2 + 0.3, z + w / 2 - 0.3, 0x4a4e52, M.LOUVER); }
  }
  if (b.top === 'stone') { S.box(0.2, h - 0.2, 0, 0.4, 0.4, l + 0.5, stone, CUT, 'k'); S.box(0.07, h - 0.95, 0, 0.14, 0.24, l + 0.1, stone, CUT, 'k'); } else if (b.top === 'metal') { S.box(0.32, h - 0.25, 0, 0.64, 0.34, l + 0.9, acc, 0, 'k'); S.box(0.2, h - 0.5, 0, 0.4, 0.2, l + 0.5, shade(acc, 0.88), 0, 'k'); S.box(0.06, h - 1.0, 0, 0.12, 0.5, l + 0.1, shade(acc, 0.94), 0, 'k'); for (let z = -l / 2 + 0.4; z < l / 2; z += 1.15) S.box(0.24, h - 0.75, z, 0.3, 0.42, 0.18, acc, 0, 'k'); }
  else if (b.top === 'tile') { const c = b.acode === M.SHINGLE ? acc : 0x5b6b52; S.quad([0.7, h - 0.95, l / 2 + 0.3], [0.7, h - 0.95, -l / 2 - 0.3], [0.02, h + 0.05, -l / 2], [0.02, h + 0.05, l / 2], c, M.SHINGLE); S.quad([0, h - 0.96, l / 2], [0, h - 0.96, -l / 2], [0.7, h - 0.96, -l / 2 - 0.3], [0.7, h - 0.96, l / 2 + 0.3], 0x4a4036); }
  else if (b.top === 'step') { S.box(0.07, h - 0.08, 0, 0.14, 0.2, l + 0.14, stone, CUT, 'k'); if (l > 7) for (const z of l > 24 ? [-l / 3, 0, l / 3] : [0]) { const w = Math.min(4.6, l * 0.36); S.box(-0.14, h + 0.4, z, 0.3, 0.8, w, wall, b.code ?? BR, 'b'); S.box(-0.12, h + 0.86, z, 0.42, 0.16, w + 0.16, stone, CUT); S.box(0.04, h - 0.6, z, 0.08, 0.6, 0.6, stone, CUT, 'k'); } sheet(S, 0.03, h - 1.05, h - 0.95, -l / 2, l / 2, stone, CUT); }
  else { S.box(0.03, h - 0.06, 0, 0.12, 0.16, l + 0.1, stone, 0); if (l > 4) { sheet(S, 0.025, h - 0.78, h - 0.62, -l / 2, l / 2, shade(wall, 0.78)); for (const [t, z, w] of lay(main ? b.up : b.up2 ?? b.up, l)) if (t === 'B' || t === '#') { const q = Math.min(3.5, w - 0.35), d = t === 'B' ? 0.8 : 0.06; S.box(d / 2 - 0.1, h + 0.16, z, d + 0.2, 0.75, q, acc, acode, 'b'); S.box(d / 2 - 0.1, h + 0.56, z, d + 0.36, 0.1, q + 0.14, stone, 0); } } }
}
/** The whole block: fronts on its streets, plain windows and grey stairs at the back, brick without openings against the neighbors, and what stands on the roof. */
export function flats(k: Kit, B: Block) {
  const b: Block = B.code === undefined ? { ...B, wall: dull(B.wall), side: B.side && dull(B.side) } : B;
  const L = b.r.map((q, i) => { const w = b.r[(i + 1) % b.r.length]; return Math.hypot(w[0] - q[0], w[1] - q[1]); }), F = L.map((l, i) => (b.e[i] === 'f' ? l : 0)), main = F.indexOf(Math.max(...F)), count = { shop: 0 }, [mx, mz] = [0, 1].map((j) => (b.r[main][j] + b.r[(main + 1) % b.r.length][j]) / 2), y = k.ground(mx, mz), g = b.g ?? (b.h - 0.9) / b.n, s = (b.h - 0.9 - g) / Math.max(1, b.n - 1), side = b.side ?? 0xa58e76;
  const back = L.map((l, i) => (b.e[i] === 'p' ? l : 0)), rear = b.porch && b.n > 1 ? back.indexOf(Math.max(...back)) : -1;
  const { p } = mass(k, b.r, y, b.h, b.wall, (S, l, i, q) => {
    const e = b.e[i]; if (e === 'f') { front(q, b, l, i, i === main || L[i] > L[main] * 0.8, count); return; } if (e === 'r') { front(q, { ...b, ...flankRows(b, l) }, l, i, true, count); return; } if (b.side !== undefined || b.top && b.top !== 'cope') sheet(S, 0.015, -0.6, b.h - 0.02, -l / 2, l / 2, side, BR); if (e === 'n' || l < 3) return;
    const stair = i === rear && l > 5 ? Math.min(7, l * 0.6) : 0; if (stair) { backstairs(q, 0, stair, Array.from({ length: b.n - 1 }, (_, f) => g + f * s)); for (let f = 0; f < b.n; f++) { const Y = f ? g + (f - 1) * s : 0.1; for (const e2 of [1, -1]) { door(S, Y + 0.02, e2 * stair * 0.12, 0.9, 0x5f6a63, { c: 0xd9d4c6, g: 'half' }, 0.02); win(S, Y + 0.95, e2 * stair * 0.33, 1.1, 1.3, { c: 0, f: 0xd9d6cc, sill: false }, 0.02); } } }
    for (let f = 0; f < b.n; f++) { const Y = f ? g + (f - 1) * s + 0.9 : 1.2, n = Math.max(1, Math.round(l / 4.4)); for (let j = 0; j < n; j++) { const z = l / 2 - (l * (j + 0.5)) / n; if (Math.abs(z) < stair / 2 + 0.6 || lot(j * 3.7 + i) < 0.18) continue; win(S, Y, z, lot(j + i * 2.3) < 0.4 ? 0.8 : 1.5, 1.45, { c: 0, f: 0xc9c6bc, sill: false, n: lot(j + i * 2.3) < 0.4 ? 1 : 2 }, 0.02); } }
  }, { low: 0.6, roof: b.roof === 'green' ? 0x7d8a5c : 0xc9c7c0, code: b.code });
  const [u, , v] = p.local(b.o[0], y, b.o[1]), t = b.h - 0.6, a = Math.min(b.o[2], 8), S = p.draw; S.box(u, t + 1.25, v, Math.min(5, a * 0.7), 2.5, Math.min(3.4, a * 0.55), side, BR, 'b'); for (let j = 0; j < Math.min(8, b.n * 2); j++) { const z = v + (j % 4) * 1.5 - a * 0.35, x = u + (j < 4 ? 1 : -1) * a * 0.62; S.box(x, t + 0.45, z, 0.85, 0.8, 0.85, 0xb9bcbc, M.LOUVER, 'b'); }
  if (b.roof === 'deck') { const d = Math.min(6, a * 0.8), z = v - a * 0.1 - 2.4, q = [[u - d / 2, z], [u + d / 2, z], [u + d / 2, z - 3.2], [u - d / 2, z - 3.2]]; S.box(u, t + 0.2, z - 1.6, d, 0.2, 3.2, 0x9a7b58, M.BOARDS, 'b'); q.forEach((c, j) => { const e = q[(j + 1) % 4]; net(p, [c[0], t + 0.3, c[1]], [e[0], t + 0.3, e[1]], BLACK); }); }
  return p;
}
/** Puts blocks on their outlines in place of the mapped houses and clears what stands before their fronts and doors. `id` begins with `lw-block`, so that the suite `houses` knows them (one lot each, neighbors keep their other walls). */
export function settle(g: Game, B: Block[], id: string, draw: (k: Kit, b: Block) => void = flats) {
  for (const b of B) {
    const [x, z] = b.o, L = b.r.map((q, i) => { const w = b.r[(i + 1) % b.r.length]; return Math.hypot(w[0] - q[0], w[1] - q[1]); }), most = Math.max(...L.filter((_, i) => b.e[i] === 'f')), m = b.r.map(([u, v]): XZ => { const l = Math.hypot(u - x, v - z); return [u + ((u - x) / l) * 0.5, v + ((v - z) / l) * 0.5]; }); g.world.clearing(m, { buildings: true, doors: true, cars: false, trees: false, furniture: false });
    b.r.forEach((q, i) => { if (b.e[i] !== 'f' && b.e[i] !== 'r') return; const w = b.r[(i + 1) % b.r.length], l = L[i], nx = -(w[1] - q[1]) / l, nz = (w[0] - q[0]) / l, R = b.e[i] === 'r' ? { ...b, ...flankRows(b, l), low2: undefined } : b; if (l < 4) return; clearWall(g, q[0], q[1], w[0], w[1], 1.6, { doors: false, furniture: false, cars: false }); const big = l > most * 0.8; if (l > 8 || big) for (const [t, u] of lay(big ? R.low : R.low2 ?? R.low, l)) if (/[dDEg]/.test(t)) { const s = l / 2 - u, X = q[0] + ((w[0] - q[0]) * s) / l + nx * 1.6, Z = q[1] + ((w[1] - q[1]) * s) / l + nz * 1.6; clear(g, X, Z, t === 'E' ? 3 : 1.5, { doors: false, cars: false }); } const o = (d: number): XZ[] => [q, w].map(([u, v]) => [u + nx * d, v + nz * d]); const [p1, p2] = o(-0.4), [p3, p4] = o(1.7); if (/[sGD]/.test(R.low)) repave(g, [p1, p2, p4, p3], { [C.LAWN]: C.SIDEWALK, [C.GRASS]: C.SIDEWALK, [C.MEADOW]: C.SIDEWALK }); });
  }
  // What stands within 45 m is one group and one call, groups within 200 m share one sheet of signs.
  const left = new Set(B), heaps: Block[][] = [], off = (a: Block, b: Block) => Math.hypot(b.o[0] - a.o[0], b.o[1] - a.o[1]); let n = 0; while (left.size) { const [a] = left, near = [...left].filter((b) => off(a, b) < 45); for (const b of near) left.delete(b); heaps.push(near); }
  const wait = new Set(heaps); while (wait.size) { const [[a]] = wait, near = [...wait].filter(([b]) => off(a, b) < 100); for (const h of near) wait.delete(h); quarter(g, `${id}s${++n}`, a.o[0], a.o[1], near.map((h, i) => [`${id}${n}-${i}`, h[0].o[0], h[0].o[1], 'chunk', ...h.map((b) => (k: Kit) => draw(k, b))])); }
}
export { rail };
