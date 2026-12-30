import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { cornice, win } from '../exteriors/facade';
import { awning, clearWall, group, quarter, SANS, type Kit, type Place } from '../exteriors/kit';
import { arc, oculus, strip } from '../exteriors/masonry';
import { cornerTurret, mural, paintedWall } from './parts';
import { crown, gable, oriel, slab, slant, square, words, type Bay } from './streets-kit';

/** Fronts of Wicker Park, Ukrainian Village and West Town written down line by line after street photos of 2018 to 2023, laid over the walls that their pages give. Frame of a front: +x out of the wall,
 *  y from the sidewalk; places along it run from 0 at the reader's left to 1. */
const B = M.BRICK, CUT = M.CONCRETE;
export type Corners = [number, number, number, number];
/** What closes a window above: a stone lintel, an arch of bricks, a hood of pressed metal, stone all round, or nothing. */
type Head = 'flat' | 'seg' | 'hood' | 'sur' | 'none';
/** Foot and height of a row of windows, and one mark for each share of the front from the reader's left: 1 2 3 sashes side by side, r one with a round head, R a wide one, c a wide pane between narrow ones, g glass from side to side,
 *  b glass blocks, o a round window, x bricked up, . bare wall. `*2` after a mark: twice as wide a share. */
export type Row = [y: number, h: number, cells: string, o?: { head?: Head; trim?: number; frame?: number; rows?: number; at?: [number, number] }];
export interface Front {
  id: string; w: Corners; /** Where the wall ends, over the sidewalk. */ h: number; wall: number; code?: number; trim?: number; frame?: number; /** Where the drawn wall begins; the shops below are those of the rules. */ from?: number;
  rows?: Row[]; head?: Head; /** Bands from end to end: foot, height, how far out, colour. */ bands?: [number, number, number?, number?][]; /** Piers: place, width, foot, top, how far out, colour. */ piers?: [number, number, number, number, number?, number?][];
  /** A cornice of metal or stone at the top: height, how far out, colour, brackets every … m. */ cornice?: [number, number, number, number?]; /** Parapet as [place, height over the wall] from the reader's left, and its coping. */ crown?: [number, number][]; cap?: number;
  /** Gables on the edge: middle, width, height, colour. */ gables?: [number, number, number, number?][]; /** Bays: middle, width, depth, foot, top, shape. */ bays?: [number, number, number, number, number, 'slant' | 'square', Omit<Bay, 'rows'> & { rows: [number, number][] }][];
  /** Awnings: middle, width, height of the edge, depth, colour, second colour. */ cloth?: [number, number, number, number, number, number?][]; /** Boards: words, middle, width, foot, height, ink, ground, how far out. */ signs?: [string, number, number, number, number, string, string, number?][];
  /** Signs that stand out from the wall: words, place, foot, height, depth, ink, ground. */ blades?: [string, number, number, number, number, string, string][]; more?: (p: Place, D: Shape, w: number, k: Kit) => void; r?: number;
}
const lit = (a: number, b: number) => { const v = Math.sin(a * 12.99 + b * 78.23) * 43758.55; return v - Math.floor(v) > 0.62; };
const shade = (c: number, k: number) => [16, 8, 0].reduce((s, b) => (s << 8) | Math.min(255, Math.round(((c >> b) & 255) * k)), 0);

/** Points of a round gable between two places along a front. */
const arcOf = (a: number, b: number, lo: number, hi: number, n = 8): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const f = (i / n) * 2 - 1; return [a + ((b - a) * i) / n, lo + (hi - lo) * Math.sqrt(1 - f * f)]; });

/** Bricks in daylight are duller than in a list of colours. */
const dull = (c: number) => { const v = [16, 8, 0].map((s) => (c >> s) & 255), g = v[0] * 0.36 + v[1] * 0.5 + v[2] * 0.14; return v.reduce((s, q) => (s << 8) | Math.round(g + (q - g) * 0.76), 0); };
export function face(k: Kit, f: Front) {
  const p = k.wall(...f.w), D = p.draw, w = Math.hypot(f.w[2] - f.w[0], f.w[3] - f.w[1]), { h, code = B, trim = 0xc9bda3, frame = 0x2a2c2e, from = 4.1, head = 'flat', cap = trim } = f, wall = code === B ? dull(f.wall) : f.wall, Z = (u: number) => w / 2 - u * w;
  slab(D, -w / 2, w / 2, from, h, 0.08, wall, code);
  for (const [y, t, d = 0.14, c = trim] of f.bands ?? []) D.box(0.04 + d / 2, y + t / 2, 0, d, t, w + (d > 0.2 ? 0.08 : 0), c, c === wall ? code : CUT, 'k');
  for (const [u, b, y0, y1, d = 0.2, c0] of f.piers ?? []) { const c = c0 === undefined || c0 === f.wall ? wall : c0; slab(D, Math.max(-w / 2, Z(u) - b / 2), Math.min(w / 2, Z(u) + b / 2), y0, y1, d, c, c === wall ? code : CUT); }
  for (const [y, t, cells, o = {}] of f.rows ?? []) {
    const C = cells.trim().split(/\s+/).map((c) => { const [m, s] = c.split('*'); return [m, Number(s ?? 1)] as const; }), sum = C.reduce((s, c) => s + c[1], 0), [a, b] = o.at ?? [0, 1]; let at = 0;
    const T = o.trim ?? trim, F = o.frame ?? frame, H = o.head ?? head, R = o.rows ?? (t > 1.2 ? 2 : 1);
    for (const [m, s] of C) {
      const z = Z(a + ((b - a) * (at + s / 2)) / sum), room = (w * (b - a) * s) / sum; at += s; if (m === '.') continue;
      if (m === 'o') { oculus(D, 0.08, y + t / 2, z, t / 2, T); continue; }
      const u = m === '1' || m === 'r' ? Math.min(1, room - 0.3) : m === '2' ? Math.min(1.95, room - 0.3) : m === '3' ? Math.min(2.9, room - 0.3) : m === 'R' ? Math.min(2.2, room - 0.3) : m === 'c' ? Math.min(3.5, room - 0.35) : room - 0.3; if (u < 0.35) continue;
      const x = 0.085, L = lit(y + room, z);
      if (m === 'x') { strip(D, x, z - u / 2, z + u / 2, y, y + t, shade(wall, 0.86), B); }
      else if (m === 'b') { strip(D, x, z - u / 2, z + u / 2, y, y + t, 0x93a39f, M.GLOSS); for (let i = 1; i < u / 0.3; i++) strip(D, x + 0.012, z - u / 2 + i * 0.3 - 0.012, z - u / 2 + i * 0.3 + 0.012, y, y + t, 0x70807d); for (let i = 1; i < t / 0.3; i++) strip(D, x + 0.012, z - u / 2, z + u / 2, y + i * 0.3 - 0.012, y + i * 0.3 + 0.012, 0x70807d); }
      else if (m === 'r' || m === 'R') win(D, x, y, z, u, t, { trim: T, frame: F, cols: m === 'R' ? 3 : 1, rows: 2, arch: true, surround: H === 'none' ? 0 : 0.2, lit: L });
      else if (m === 'c') { win(D, x, y, z, u, t, { trim: T, frame: F, cols: 1, rows: 1, lit: L, sill: H !== 'none' }); for (const e of [1, -1]) { const q = z + e * u * 0.27; strip(D, x + 0.05, q - 0.05, q + 0.05, y, y + t, F); strip(D, x + 0.052, e > 0 ? q : z - u / 2, e > 0 ? z + u / 2 : q, y + t * 0.52, y + t * 0.52 + 0.08, F); } }
      else win(D, x, y, z, u, t, { trim: T, frame: F, cols: m === 'g' ? Math.max(1, Math.round(u / 1.3)) : Number(m), rows: m === 'g' ? 1 : R, lit: L, sill: H !== 'none', bar: 0.09, surround: H === 'sur' ? 0.2 : 0 });
      if (m === 'x' || m === 'b' || m === 'r' || m === 'R') continue;
      if (H === 'flat') D.box(0.13, y + t + 0.14, z, 0.12, 0.28, u + 0.35, T, CUT, 'k');
      else if (H === 'seg') { const n = Number(m) >= 1 ? Number(m) : 1, q = u / n; for (let i = 0; i < n; i++) { const c = z - u / 2 + q * (i + 0.5), g = q * 0.72; arc(D, 0.08, y + t + 0.06 - g * 0.69, c, g, g + 0.28, 0.07, T === trim && T === cap ? shade(wall, 0.84) : T, 0, 0.77, Math.PI - 0.77, 5); } }
      else if (H === 'hood') { D.box(0.15, y + t + 0.12, z, 0.14, 0.26, u + 0.3, T, 0, 'k'); D.box(0.2, y + t + 0.32, z, 0.26, 0.13, u + 0.55, T, 0, 'k'); for (const e of [1, -1]) D.box(0.16, y + t - 0.02, z + e * (u / 2 + 0.17), 0.16, 0.42, 0.14, T, 0, 'k'); }
    }
  }
  for (const [u, b, d, y0, y1, s, o] of f.bays ?? []) oriel(p, (s === 'slant' ? slant : square)(Z(u), b, d), y0, y1, o);
  if (f.cornice) { const [t, d, c, step = 0.6] = f.cornice; cornice(D, 0.08, h - t * 0.75, 0, w, d, t, c, { step, ends: 0.03 }); }
  if (f.crown) crown(D, -0.3, 0.09, h - 0.05, f.crown.map(([u, y]): [number, number] => [Z(u), h + y]).reverse(), wall, code, cap);
  for (const [u, b, t, c = wall] of f.gables ?? []) gable(D, Z(u), b, h - 0.05, t, -0.3, 0.12, c, c === wall ? code : 0, cap);
  for (const [u, b, y, d, a, c] of f.cloth ?? []) awning(p, Z(u), b, y, d, a, c ?? a);
  for (const [t, u, b, y, H, ink, bg, x = 0.16] of f.signs ?? []) { D.box(x / 2, y + H / 2, Z(u), x, H + 0.08, b + 0.08, Number(`0x${bg.slice(1)}`), 0, 'k'); p.board(b, H, words(t, ink, bg, { font: SANS }), x + 0.012, y + H / 2, Z(u), { px: 48 }); }
  for (const [t, u, y, H, d, ink, bg] of f.blades ?? []) {
    D.box(0.25 + d / 2, y + H / 2, Z(u), d, H, 0.2, Number(`0x${bg.slice(1)}`)); D.box(0.12, y + H * 0.8, Z(u), 0.26, 0.06, 0.06, 0x25282a); D.box(0.12, y + H * 0.2, Z(u), 0.26, 0.06, 0.06, 0x25282a);
    const T = H > d * 1.8 ? [...t].join('\n') : t, draw: Parameters<Place['board']>[2] = (c, W, Y) => { const L = T.split('\n'); c.fillStyle = bg; c.fillRect(0, 0, W, Y); L.forEach((s, i) => { c.save(); c.translate(0, (Y * (i + 0.04)) / L.length); words(s, ink, bg, { font: SANS, pad: 0.08 })(c, W, (Y * 0.92) / L.length); c.restore(); }); };
    for (const e of [1, -1]) p.board(d, H, draw, 0.25 + d / 2, y + H / 2, Z(u) + e * 0.115, { a: e * -Math.PI / 2, px: 48 });
  }
  f.more?.(p, D, w, k);
}
/** Put a list of fronts into the city: those within 90 m of each other share a site. */
export function fronts(g: Game, prefix: string, list: Front[]) {
  const left = [...list], mid = (f: Front) => [(f.w[0] + f.w[2]) / 2, (f.w[1] + f.w[3]) / 2]; let n = 0;
  while (left.length) {
    const [x, z] = mid(left[0]), near = left.filter((f) => { const m = mid(f); return Math.hypot(m[0] - x, m[1] - z) < 60; }).slice(0, 8); for (const f of near) left.splice(left.indexOf(f), 1);
    for (const f of near) clearWall(g, ...f.w, f.bays ? 1.6 : 1, { trees: false, furniture: false, doors: false });
    if (near.length === 1) group(g, `${prefix}:${near[0].id}`, x, z, near[0].r ?? 220, (k) => face(k, near[0]));
    else quarter(g, `${prefix}:q${n++}`, x, z, near.map((f) => [`${prefix}:${f.id}`, ...(mid(f) as [number, number]), f.r ?? 220, (k: Kit) => face(k, f)]));
  }
}

/** Milwaukee Avenue, houses that had no drawing of their own. */
const MILWAUKEE: Front[] = [
  { id: 'n1217', w: [-1420.78, 1788.64, -1410.03, 1797.88], h: 8, wall: 0xc4beb0, code: CUT, trim: 0xb3ac9c, frame: 0xe4e2da, from: 3, head: 'none', rows: [[4.7, 1.9, 'g g g g']], piers: [[0.02, 0.5, 3, 8.2, 0.16, 0xb3ac9c], [0.98, 0.5, 3, 8.2, 0.16, 0xb3ac9c]], bands: [[7.75, 0.35, 0.2]],
    cloth: [[0.13, 3, 5.7, 0.95, 0x1f5a44], [0.38, 3, 5.7, 0.95, 0x1f5a44], [0.63, 3, 5.7, 0.95, 0x1f5a44], [0.88, 3, 5.7, 0.95, 0x1f5a44]] },
  { id: 'n1221', w: [-1432.14, 1779.26, -1421.54, 1788.48], h: 8.4, wall: 0xbdb4a1, code: CUT, trim: 0xa89f8c, frame: 0x26282a, from: 3.3, head: 'none', rows: [[5.2, 1.6, 'c c c .*0.55'], [5.3, 1.5, '. . . o*0.55', { trim: 0x8f8775 }]], bands: [[4.5, 0.12, 0.1], [7.3, 0.12, 0.1], [8.15, 0.3, 0.18]] },
  { id: 'n1227', w: [-1434.41, 1776.95, -1432.28, 1778.94], h: 8.7, wall: 0xb3a78f, code: CUT, trim: 0xa09680, frame: 0xe8e6df, from: 4.2, rows: [[4.9, 2.1, '2']], piers: [[0.06, 0.4, 4.2, 8.7, 0.16, 0xc2b8a2], [0.94, 0.4, 4.2, 8.7, 0.16, 0xc2b8a2]], crown: [[0, 0.1], [0.3, 0.1], [0.3, 0.6], [0.7, 0.6], [0.7, 0.1], [1, 0.1]] },
  // Shingles over a white wall, where a chicken shop has its big sign.
  { id: 'n1361', w: [-1780.74, 1480.66, -1775.45, 1485.13], h: 5.3, wall: 0xdedbd2, code: 0, trim: 0x8d8a80, from: 3.1, r: 160, more: (_, D, w) => { D.quad([0.75, 4.5, w / 2], [0.75, 4.5, -w / 2], [0.12, 6.3, -w / 2], [0.12, 6.3, w / 2], 0x6e6a62, M.SHINGLE); for (const s of [1, -1]) D.tri([0.05, 4.5, (s * w) / 2], [0.75, 4.5, (s * w) / 2], [0.12, 6.3, (s * w) / 2], 0x6e6a62, M.SHINGLE); D.box(0.4, 4.45, 0, 0.72, 0.1, w, 0x4c4a45); }, cloth: [[0.5, 5.6, 2.75, 1.1, 0x7c2530]], blades: [['FRIED|CHICKEN'.replace('|', '\n'), 0.95, 3.6, 1.9, 2.4, '#b3262b', '#f1ede2']] },
  // The corner at Honore: white boards, a front that pretends to be higher and ends in a curve on brackets.
  { id: 'n1501', w: [-2065.49, 1238.66, -2059.89, 1243.44], h: 9.6, wall: 0xe3e4e0, code: M.BOARDS, trim: 0xf0f0ec, frame: 0x26282a, from: 3.9, head: 'sur', rows: [[5.15, 2.3, 'r r r']], bands: [[3.9, 0.3, 0.3, 0x2a2c2e]], cap: 0xf0f0ec, crown: [[0, 0.25], [0.24, 0.25], ...arcOf(0.24, 0.76, 0.5, 1.5), [0.76, 0.25], [1, 0.25]], more: (_, D, w) => { win(D, 0.09, 8.55, 0, 0.7, 1.15, { trim: 0xf0f0ec, frame: 0x26282a, cols: 1, rows: 2, arch: true, surround: 0.14 }); for (const s of [1, 0.55, -0.55, -1]) D.box(0.28, 9.45, s * (w / 2 - 0.25), 0.42, 0.5, 0.2, 0xf0f0ec, 0, 'k'); } },
  { id: 'n1501b', w: [-2059.89, 1243.44, -2035.99, 1215.43], h: 9.4, wall: 0xe3e4e0, code: M.BOARDS, trim: 0xf0f0ec, frame: 0x26282a, from: 3.9, head: 'sur', rows: [[5.15, 2.1, '1 1 1 1 . 1 1 1 1']], bands: [[9.2, 0.24, 0.3, 0xf0f0ec], [3.9, 0.3, 0.12, 0x2a2c2e]] },
  { id: 'n1505', w: [-2071.38, 1233.28, -2066.09, 1237.89], h: 15, wall: 0x5d6064, trim: 0xe2e2de, frame: 0x1f2224, from: 4.1, head: 'none', rows: [], bands: [[4.1, 0.3, 0.2, 0x24262a]], more: (_, D, w) => {
    const pic = (z: number, y: number, a: number, b: number, c: number, lean: number) => { for (const s of [1, -1]) { D.box(0.24, y + b / 2 + (s * b) / 2, z, 0.36, 0.14, a + 0.14, c, 0, 'k'); D.box(0.2 + (s * lean > 0 ? 0.12 : 0), y + b / 2, z + (s * a) / 2, 0.36, b, 0.14, c, 0, 'k'); } win(D, 0.09, y + 0.05, z, a - 0.16, b - 0.1, { frame: 0x1f2224, cols: 2, rows: 1, sill: false, bar: 0.08 }); };
    pic(w * 0.2, 5, 2.7, 2.6, 0xe2e2de, 1); pic(-w * 0.28, 5.3, 1.5, 2.2, 0xe2e2de, -1); pic(w * 0.2, 8.5, 2.7, 2.5, 0xe2e2de, -1); pic(-w * 0.28, 8.8, 1.5, 2.1, 0xe2e2de, 1); pic(w * 0.2, 11.9, 2.7, 2.3, 0xd4532f, 1); pic(-w * 0.28, 12.1, 1.5, 1.9, 0xe2e2de, -1); } },
  // Ground floor and one above in tan brick, dark metal between them, and a stone crown with a globe.
  { id: 'n1629', w: [-2354.29, 990.23, -2349.15, 994.85], h: 7.8, wall: 0x9a785a, trim: 0xb9ab8d, frame: 0x26282a, from: 4, head: 'none', rows: [[4.6, 2.3, '1 1 1', { at: [0.1, 0.9] }]], piers: [[0.12, 0.3, 4.3, 7.2, 0.24, 0x33302c], [0.37, 0.3, 4.3, 7.2, 0.24, 0x33302c], [0.63, 0.3, 4.3, 7.2, 0.24, 0x33302c], [0.88, 0.3, 4.3, 7.2, 0.24, 0x33302c]], bands: [[4.1, 0.3, 0.26, 0x33302c], [7.1, 0.35, 0.34, 0x33302c]], cap: 0xb9ab8d, crown: [[0, 0.35], [0.25, 0.35], [0.32, 1], [0.68, 1], [0.75, 0.35], [1, 0.35]], cloth: [[0.42, 3.4, 2.7, 1.1, 0xa3293a]],
    more: (_, D) => { D.box(-0.05, 9.05, 0, 0.6, 0.5, 0.8, 0xb9ab8d, CUT, 'b'); D.ball(-0.05, 9.85, 0, 0.55, 0.55, 0.55, 10, 0xc6b99d, 0); D.tri([0.14, 8, 1], [0.14, 8, -1], [0.14, 8.75, 0], 0xcabd9f, CUT); } },
];

/** A shaft of blue glass from y0 to y1 on a front, from place a to place b. */
function shaft(D: Shape, w: number, a: number, b: number, y0: number, y1: number, floor: number, x = 0.4) {
  const z0 = w / 2 - b * w, z1 = w / 2 - a * w; D.box(x / 2, (y0 + y1) / 2, (z0 + z1) / 2, x, y1 - y0, z1 - z0, 0x2f5d70, M.GLOSS, 'k'); strip(D, x + 0.012, z0, z1, y0, y1, 0x3f7488, M.GLASS);
  const n = Math.max(2, Math.round((z1 - z0) / 1.3)); for (let i = 0; i <= n; i++) { const z = z0 + ((z1 - z0) * i) / n; strip(D, x + 0.03, z - 0.04, z + 0.04, y0, y1, 0x24404c); } for (let y = y0; y < y1; y += floor / 2) strip(D, x + 0.032, z0, z1, y - 0.035, y + 0.035, 0x24404c);
}
const HOTEL = { h: 25.7, wall: 0xb06a55, trim: 0xb9b6ad, frame: 0x22262a, from: 4.2, head: 'none' as Head, bands: [[4.2, 0.5, 0.12, 0x6f3b30], [19.2, 6.4, 0.05, 0xb5b2aa], [25.5, 0.3, 0.2, 0x8f8d86], ...[7.35, 10.35, 13.35, 16.35].map((y): [number, number, number, number] => [y, 0.5, 0.05, 0xb5b2aa])] as Front['bands'] };
const north = (n: number, y: number, h: number, a: string, at: [number, number]): Row => [y, h, Array(n).fill(a).join(' '), { at }];
/** North Avenue after the ride of July 2023. */
const NORTH: Front[] = [
  { id: 'hotelN', w: [-1419.93, 1049.39, -1452.53, 1049.85], ...HOTEL, r: 420, rows: [north(5, 5, 1.7, 'g', [0, 0.86]), ...[8, 11, 14, 17].map((y) => north(7, y - 0.1, 1.9, '2', [0, 0.86])), ...[19.9, 22.9].map((y) => north(5, y, 2, '3', [0, 0.86]))], more: (_, D, w) => shaft(D, w, 0.87, 1.012, 4.6, 28.6, 3) },
  { id: 'hotelW', w: [-1452.53, 1049.85, -1452.06, 1083.46], ...HOTEL, r: 420, rows: [north(5, 5, 1.7, 'g', [0.14, 1]), ...[8, 11, 14, 17].map((y) => north(7, y - 0.1, 1.9, '2', [0.14, 1])), ...[19.9, 22.9].map((y) => north(5, y, 2, '3', [0.14, 1]))], more: (_, D, w) => shaft(D, w, -0.012, 0.13, 4.6, 28.6, 3) },
  { id: 'hotelS', w: [-1452.06, 1083.46, -1419.44, 1083], ...HOTEL, from: 4.6, r: 420, rows: [...[5.2, 8, 11, 14, 17].map((y) => north(7, y - 0.1, 1.8, '2', [0, 1])), ...[19.9, 22.9].map((y) => north(6, y, 1.9, '2', [0, 1]))] },
  // The grill at the corner: EAT between the windows, a red name on a black board, a foot of pebbles.
  { id: 'grill', w: [-1484.09, 1050.66, -1492.78, 1050.89], h: 7.6, wall: 0xd3c9ae, code: 0, trim: 0x8c8472, frame: 0x24262a, from: 3.2, head: 'none', rows: [[4.5, 1.7, '2 .*1.35 2 .*0.2 1*0.7']], bands: [[7.3, 0.35, 0.3, 0x9c9176], [2.95, 0.95, 0.5, 0x26282b]], more: (p, D, w) => {
      p.board(2.3, 1.2, words('EAT', '#33363a', '#d3c9ae', { font: SANS }), 0.1, 5.4, w / 2 - w * 0.40, { px: 48 }); p.board(5.4, 0.7, words('HOLLYWOOD GRILL', '#ff4b3e', '#26282b', { font: SANS }), 0.56, 3.45, 0.3, { px: 56 }); D.box(0.1, 0.45, 0.4, 0.2, 0.9, w - 1.6, 0x77736a, M.ROCK, 'k'); } },
  // Two floors of workshops, green steel windows over grey doors.
  { id: 'n1613', w: [-1512.75, 1051.19, -1529.82, 1051.52], h: 8.8, wall: 0x843f31, trim: 0x6a3227, frame: 0x9fae9f, from: 0, rows: [[5, 2.3, '3 3 3', { head: 'none' }]], bands: [[7.8, 0.18, 0.12, 0x6a3227], [8.6, 0.24, 0.16, 0x6a3227], [4.3, 0.2, 0.1, 0x6a3227]], more: (_, D, w) => {
      for (const [u, b, t] of [[0.12, 1.5, 1], [0.3, 3, 2], [0.47, 1.1, 0], [0.62, 3.2, 2], [0.8, 1.1, 0], [0.92, 1.4, 1]]) { const z = w / 2 - u * w; if (t === 1) win(D, 0.09, 1.3, z, b, 1.2, { frame: 0x5a5d5e, trim: 0x6a3227, cols: 2, rows: 1 }); else { D.box(0.12, 1.25, z, 0.1, 2.5, b, 0x6b6e70, 0, 'kb'); if (t === 2) for (let i = 1; i < 5; i++) strip(D, 0.18, z - b / 2, z + b / 2, i * 0.5 - 0.02, i * 0.5 + 0.02, 0x54575a); } } } },
  { id: 'n1619', w: [-1529.97, 1051.82, -1537.45, 1051.9], h: 12.6, wall: 0x7a3a30, trim: 0x5f2c25, frame: 0x26282a, from: 4, head: 'seg', rows: [[4.9, 2, 'r r r', { head: 'none' }], [8.6, 2, 'r r r', { head: 'none' }]], bands: [[12.2, 0.35, 0.22, 0x5f2c25]], more: (p, D) => { for (const y of [4.45, 8.15]) { D.box(0.62, y, 0, 1.0, 0.07, 3.4, 0x17181a); p.bump(0.1, 1.1, -1.7, 1.7, y - 0.05, y + 0.04); for (const s of [1, -1]) D.box(0.62, y + 0.95, s * 1.7, 1, 0.05, 0.05, 0x17181a); for (const h of [0.5, 0.95]) D.box(1.1, y + h, 0, 0.05, 0.05, 3.4, 0x17181a); for (let i = 0; i <= 8; i++) D.box(1.1, y + 0.48, -1.7 + i * 0.425, 0.03, 0.96, 0.03, 0x17181a); } D.beam([0.75, 4.5, 1.3], [0.75, 8.15, -1.1], 0.09, 0x17181a); D.beam([1, 4.5, 1.3], [1, 8.15, -1.1], 0.09, 0x17181a); } },
  // Ivy from the roof to the shop, a small stone gable over it.
  { id: 'n1315', w: [-910.4, 1040.59, -917.02, 1040.74], h: 8.6, wall: 0x4f6b38, code: M.FOLIAGE, trim: 0x9c968a, frame: 0x26282a, from: 3, rows: [[4.9, 1.6, '1 1', { head: 'none' }]], bands: [[8.1, 0.6, 0.3, 0x9c968a]], gables: [[0.5, 2.2, 0.9, 0x9c968a]], more: (_, D, w) => { strip(D, 0.05, -w / 2, w / 2, 0, 3, 0x2c2d2e); D.box(0.1, 1.15, -w * 0.36, 0.1, 2.3, 1.05, 0x3a3432, 0, 'kb'); } },
  // Red brick under a gable of dark metal: a window in it, three hoods on every floor.
  { id: 'n1713', w: [-1716.71, 1056.88, -1723.57, 1056.98], h: 11.4, wall: 0x843c32, trim: 0xe0dccf, frame: 0x2a2c2e, from: 1.4, head: 'hood', rows: [[2.6, 2.1, '1 1 .'], [6.4, 2.1, '1 1 1']], cap: 0x3a2c28, gables: [[0.5, 6.9, 2.6]], bands: [[5.6, 0.14, 0.1], [9.6, 0.14, 0.1]], more: (_, D) => win(D, 0.13, 10.2, 0, 0.8, 1.6, { trim: 0xe0dccf, frame: 0x2a2c2e, cols: 1, rows: 2, arch: true, surround: 0.16 }) },
  // The clinic: piers and bands of cream stone make a grid over brown brick.
  { id: 'n1641', w: [-1596.06, 1052.81, -1609.15, 1053.11], h: 13.4, wall: 0x8a5540, trim: 0xd6cbb0, frame: 0xe6e4dc, from: 4, head: 'none', rows: [5, 8.1, 11.1].map((y): Row => [y, 1.7, '3 3 3', { rows: 3 }]), piers: [0.01, 0.335, 0.665, 0.99].map((u): [number, number, number, number, number, number] => [u, 0.55, 4, 13.6, 0.2, 0xd6cbb0]), bands: [[4.1, 0.4, 0.16], [7.3, 0.3, 0.16], [10.4, 0.3, 0.16], [13.2, 0.35, 0.22]], signs: [['WICKER PARK SPINE', 0.5, 7, 3.2, 0.75, '#f0eee6', '#232528']] },
  { id: 'n1643', w: [-1609.79, 1053.5, -1616.47, 1053.39], h: 13.4, wall: 0x8a5540, trim: 0xd6cbb0, frame: 0xe6e4dc, from: 4, head: 'none', rows: [5, 8.1, 11.1].map((y): Row => [y, 1.7, '3 3', { rows: 3 }]), piers: [0.02, 0.5, 0.98].map((u): [number, number, number, number, number, number] => [u, 0.5, 4, 13.6, 0.2, 0xd6cbb0]), bands: [[4.1, 0.4, 0.16], [7.3, 0.3, 0.16], [10.4, 0.3, 0.16], [13.2, 0.35, 0.22]] },
];

const ORIEL = (body: number, trim: number, rows: [number, number][], o: Partial<Bay> = {}) => ({ body, trim, rows, ...o });
const NORTH2: Front[] = [
  // White steel makes a frame of large and narrow panes, with dark brick behind.
  { id: 'n1747', w: [-1820.81, 1057.27, -1828.27, 1057.37], h: 14.4, wall: 0x4b4d50, trim: 0xd3d5d2, frame: 0x55606a, from: 3.6, head: 'none', rows: [4.2, 7.7, 11.2].map((y): Row => [y, 2.6, '.*0.12 g*0.85 .*0.08 3*1.7 .*0.12', { rows: 3 }]), piers: [[0.06, 0.55, 0, 14.8, 0.35, 0xd3d5d2], [0.4, 0.4, 0, 14.8, 0.35, 0xd3d5d2], [0.94, 0.55, 0, 14.8, 0.35, 0xd3d5d2]], bands: [[3.55, 0.4, 0.3, 0xd3d5d2], [7, 0.4, 0.3, 0xd3d5d2], [10.5, 0.4, 0.3, 0xd3d5d2], [14.1, 0.6, 0.3, 0xd3d5d2]] },
  // Panels of white between orange brick; balconies set in at the alley.
  { id: 'n1755', w: [-1833.77, 1057.62, -1861.96, 1058.01], h: 15, wall: 0xa3603f, trim: 0xd3cfc4, frame: 0x24282a, from: 3.9, head: 'none', rows: [5, 8.2, 11.4].map((y): Row => [y, 1.9, '. 2 2 . 2 2 .', { at: [0.02, 1] }]), piers: [0.33, 0.62, 0.9].flatMap((u): [number, number, number, number, number, number][] => [[u, 4.2, 3.9, 14.9, 0.092, 0xd3cfc4]]), bands: [[3.8, 0.25, 0.12, 0x8a8a86], [14.8, 0.25, 0.14, 0xb9b6ae]], more: (p, D, w) => { for (const u of [0.08, 0.48]) for (const y of [4.3, 7.5, 10.7]) { const z = w / 2 - u * w; strip(D, 0.13, z - 1.9, z + 1.9, y, y + 2.7, 0x1d1f21); win(D, 0.14, y + 0.1, z + 0.4, 1.8, 2.2, { frame: 0x3a3d3f, cols: 2, rows: 1, sill: false }); D.box(0.2, y + 0.5, z, 0.14, 1, 3.8, 0xa3603f, B, 'k'); p.bump(0, 0.27, z - 1.9, z + 1.9, y, y + 1); } } },
  { id: 'n1807', w: [-1898.85, 1058.94, -1904.94, 1059.04], h: 7.4, wall: 0x7a5548, trim: 0xd8d4c8, frame: 0xf0eee6, from: 3.1, rows: [[4.4, 1.9, '. . 1*0.8', { head: 'none' }]], bays: [[0.36, 3.3, 0.8, 3.7, 7.2, 'slant', ORIEL(0xc3bcae, 0xb1a998, [[4.4, 2]], { frame: 0xf0eee6, teeth: false, tail: 0.5 })]], bands: [[7.1, 0.3, 0.2, 0x5c4a40]] },
  // A stepped parapet, and on the wall to the parking lot what is left of a painted advertisement.
  { id: 'n1809', w: [-1905.56, 1059.19, -1911.96, 1059.29], h: 7.6, wall: 0x7a4a38, trim: 0xa38f78, frame: 0xe8e6de, from: 3.4, rows: [[4.4, 1.6, '1 3*1.8', { head: 'none' }]], crown: [[0, 0.1], [0.25, 0.1], [0.25, 0.5], [0.4, 0.8], [0.6, 0.8], [0.75, 0.5], [0.75, 0.1], [1, 0.1]], signs: [['ROSE', 0.72, 1.9, 3.3, 0.7, '#a3293a', '#ece7dc']] },
  { id: 'n1809w', w: [-1911.96, 1059.29, -1911.59, 1088.86], h: 7.4, wall: 0x8a6a58, from: 7.2, more: (p) => paintedWall(p, { seed: 5, text: ['RATS? MICE?', 'LAKE STREET', 'PEST CONTROL'], w: 9, h: 5.6, y: 4.2, z: 9 }) },
  // The long side to the parking lot is one painting, the front has a bay of green metal.
  { id: 'n1821e', w: [-1941.73, 1084.96, -1942.14, 1059.81], h: 14, wall: 0x7a5244, from: 13.8, r: 300, more: (p, _, w) => mural(p, { seed: 8, w: w - 1.5, h: 11.8, y: 6.8, x: 0.12 }) },
  { id: 'n1823', w: [-1949.45, 1060.06, -1956.32, 1060.15], h: 8.4, wall: 0x843f34, trim: 0xd3c8b0, frame: 0xe8e6de, from: 3.8, rows: [[4.6, 2.3, '1 1']], cornice: [0.8, 0.6, 0x6f8f80, 0.5], piers: [[0.03, 0.4, 0, 8, 0.2], [0.97, 0.4, 0, 8, 0.2]] },
  // The corner at Honore: bands of stone, hoods, a slate roof over brackets and a green cloth around the shop.
  { id: 'n1825', w: [-1956.62, 1061.06, -1963.94, 1061.16], h: 11.2, wall: 0x7d3a30, trim: 0xd6cbb2, frame: 0x26282a, from: 3.6, head: 'sur', rows: [[4.9, 2, '1 1 1'], [8.2, 2, '1 1 1']], bands: [[4.5, 0.22], [6.4, 0.2], [7.8, 0.22], [9.7, 0.2]], cornice: [0.8, 0.75, 0x54524c, 0.45], cloth: [[0.5, 7.2, 2.7, 1.2, 0x1f6a48]], more: (_, D, w) => { D.quad([0.1, 11.2, w / 2], [0.1, 11.2, -w / 2], [-1, 14, -w / 2], [-1, 14, w / 2], 0x6a726e, M.SHINGLE); for (const s of [1, -1]) { D.box(-0.15, 12.4, s * w * 0.22, 0.9, 1.7, 1.3, 0x54524c, 0, 'b'); win(D, 0.31, 11.8, s * w * 0.22, 0.85, 1.2, { frame: 0x26282a, cols: 1, rows: 2, sill: false }); D.tri([0.34, 13.25, s * w * 0.22 + 0.8], [0.34, 13.25, s * w * 0.22 - 0.8], [0.34, 13.85, s * w * 0.22], 0x54524c); } },
    signs: [["LUCIA'S", 0.5, 3, 3.0, 0.55, '#f2efe4', '#1f6a48', 0.9]] },
  { id: 'n1825w', w: [-1963.94, 1061.16, -1963.55, 1087.99], h: 11.2, wall: 0x7d3a30, trim: 0xd6cbb2, frame: 0x26282a, from: 3.6, head: 'flat', rows: [[4.9, 2, '1 1 1 . 1 1 . 1 1'], [8.2, 2, '1 1 1 . 1 1 . 1 1']], bands: [[4.5, 0.22], [7.8, 0.22]], cornice: [0.8, 0.75, 0x54524c, 0.45], cloth: [[0.08, 4.2, 2.7, 1.2, 0x1f6a48]] },
  // Three arches of brick on each floor over a green shop with orange columns; colours along the side street.
  { id: 'n1835', w: [-1984.21, 1060.39, -1991.68, 1060.63], h: 11.6, wall: 0x6f352c, trim: 0x8c4438, frame: 0xe8e6de, from: 3.7, rows: [[4.6, 2.2, '1 1 1', { head: 'seg' }], [8, 2.2, '1 1 1', { head: 'seg' }]], bands: [[7.4, 0.2, 0.12, 0x5a2a22], [11, 0.6, 0.25, 0x5a2a22], [3.3, 0.4, 0.3, 0x1f7a5c]], piers: [0.04, 0.38, 0.62, 0.96].map((u): [number, number, number, number, number, number] => [u, 0.26, 0, 3.3, 0.26, 0xc9713a]), more: (_, D, w) => { for (const [a, b] of [[0.06, 0.36], [0.64, 0.94]]) D.box(0.12, 0.35, w / 2 - ((a + b) / 2) * w, 0.2, 0.7, (b - a) * w, 0x1f7a5c, 0, 'kb'); } },
  { id: 'n1835e', w: [-1983.75, 1079.3, -1984.21, 1060.39], h: 11.6, wall: 0x7d4a3c, from: 11.4, r: 260, more: (p, _, w) => mural(p, { seed: 11, w: w - 1, h: 3.3, y: 2, x: 0.1 }) },
  // Offices of 1997: bands of white panes behind grey rails under a thin roof, brick only at the end.
  { id: 'n1849', w: [-2030.85, 1060.62, -2066.29, 1061.12], h: 14.9, wall: 0x9aa0a4, code: 0, trim: 0xb9bec0, frame: 0xe8eae8, from: 3.7, r: 300, head: 'none', rows: [4.5, 8, 11.5].map((y): Row => [y, 2.6, 'g g g g g g g', { at: [0.09, 1], frame: 0xe8eae8 }]), piers: [[0.045, 3.2, 3.7, 14.9, 0.09, 0x5e463c]], bands: [[7.35, 0.35, 0.4], [10.85, 0.35, 0.4], [3.7, 0.45, 0.4]], more: (p, D, w) => { D.box(0.2, 15.25, 0, 3, 0.22, w + 1.4, 0x6f7a76); p.bump(-1.3, 1.7, -w / 2 - 0.7, w / 2 + 0.7, 15.1, 15.4); for (const y of [4.3, 7.8, 11.3]) { D.box(0.7, y, w * 0.455, 1.3, 0.1, 3, 0x8a8f91); for (const h of [0.45, 0.95]) D.box(1.32, y + h, w * 0.455, 0.05, 0.05, 3, 0xb9bec0); } } },
];

/** Division Street after pictures of 2018 and 2019. */
const DIVISION: Front[] = [
  // White boards under a gable, a green cloth along the shop.
  { id: 'n1649', w: [-1606.13, 1868.09, -1614.97, 1868.33], h: 5.6, wall: 0xdfddd5, code: M.BOARDS, trim: 0xe9e7df, frame: 0x26282a, from: 2.9, rows: [[3.7, 1.5, '1 1', { at: [0.2, 0.8] }]], cap: 0xe9e7df, gables: [[0.5, 8.8, 2.4]], cloth: [[0.5, 7.8, 2.6, 1.1, 0x1c4a34]], signs: [['LIQUORS  COCKTAIL LOUNGE', 0.5, 6.4, 2.38, 0.3, '#e6c84a', '#1c4a34', 1.16]] },
  // The corner of Paulina: a round bay over a black wooden shop front.
  { id: 'n1657', w: [-1637.98, 1868.9, -1645.61, 1869.14], h: 11.6, wall: 0x843f33, trim: 0xb9ab90, frame: 0x26282a, from: 3.8, r: 260, rows: [[4.9, 2, '1 1', { at: [0, 0.55] }], [8.3, 2, '1 1', { at: [0, 0.55] }]], bands: [[3.8, 0.4, 0.3, 0x5f2e26], [7.6, 0.18], [11.3, 0.4, 0.3, 0x5f2e26]], more: (p, _, w) => void cornerTurret(p, { x: -0.75, z: -w / 2 + 0.75, r: 1.95, y0: 4, y1: 11.9, floors: 2, top: 'flat', rise: 0.2, wall: 0x843f33, trim: 0xb9ab90 }),
    signs: [['HOLIDAY JONES', 0.38, 4, 3.25, 0.55, '#f1ede2', '#1b1c1e', 0.36]] },
  { id: 'n1657w', w: [-1645.61, 1869.14, -1644.64, 1900.09], h: 11.6, wall: 0x843f33, trim: 0xb9ab90, frame: 0xe4e1d6, from: 3.8, rows: [[4.9, 1.9, '. 1 1 1 1 1 1 1 1'], [8.3, 1.9, '. 1 1 1 1 1 1 1 1']], bands: [[11.3, 0.4, 0.2, 0x5f2e26]], piers: [[0.14, 0.7, 4, 11.4, 0.18]] },
];

/** A gable of dark timber and pale plaster with its eaves, before the roof of a wall. */
function timber(D: Shape, w: number, u: number, b: number, y: number, h: number) {
  const z = w / 2 - u * w, T = 0x3f2f29; D.tri([0.28, y, z + b / 2], [0.28, y, z - b / 2], [0.28, y + h, z], 0xd8cfb9, 0); D.tri([-0.4, y, z - b / 2], [-0.4, y, z + b / 2], [-0.4, y + h, z], 0x8a7a68, 0);
  for (const s of [1, -1]) { D.beam([0.45, y - 0.25, z + s * (b / 2 + 0.35)], [0.45, y + h + 0.1, z], 0.26, T); D.quad([0.6, y - 0.25, z + s * (b / 2 + 0.45)], [-1.5, y - 0.25, z + s * (b / 2 + 0.45)], [-1.5, y + h + 0.2, z], [0.6, y + h + 0.2, z], 0x6a4a3c, M.SHINGLE, true); }
  D.box(0.33, y + 0.1, z, 0.1, 0.22, b, T, 0, 'k'); for (let i = -3; i <= 3; i++) { const t = h * (1 - Math.abs(i) / 4) - 0.1; if (t > 0.3) D.box(0.32, y + t / 2, z + (i * b) / 8, 0.08, t, 0.14, T, 0, 'k'); }
}
const COURT = { h: 10.6, wall: 0x5b423b, trim: 0xcfc6b2, frame: 0xe9e6dc, from: 1.6, bands: [[1.6, 0.25, 0.14], [10.35, 0.25, 0.2, 0x3f2f29]] as Front['bands'], rows: [2.4, 5.4, 8.3].map((y): Row => [y, 1.6, '1 3*1.4 3*1.4 1', { head: 'none' }]) };
const NORTH3: Front[] = [
  // The Cloisters, 1909: gables of timber on both wings of the court.
  { id: 'court1', w: [-2567.56, 1053.44, -2548.66, 1052.98], ...COURT, r: 260, more: (_, D, w) => { timber(D, w, 0.17, 5.4, 10.6, 2.6); timber(D, w, 0.83, 5.4, 10.6, 2.6); } },
  { id: 'court2', w: [-2527.01, 1052.39, -2507.8, 1051.93], ...COURT, r: 260, more: (_, D, w) => { timber(D, w, 0.17, 5.4, 10.6, 2.6); timber(D, w, 0.83, 5.4, 10.6, 2.6); } },
  // A pale wall of 2004 that leans back in a curve like a sail, round windows up its edge.
  { id: 'n2052', w: [-2460.85, 1050.65, -2447.13, 1050.33], h: 14.6, wall: 0xb9b5ab, code: 0, trim: 0xa39f95, frame: 0x26282a, from: 3.6, r: 300, head: 'none', rows: [[4.6, 1.3, '1 1 1', { at: [0.02, 0.5] }], [7.8, 1.3, '1 1 1', { at: [0.02, 0.5] }], [11, 1.3, '1 1 1', { at: [0.02, 0.5] }]], bands: [[3.6, 0.3, 0.15, 0x8f8b82]], more: (_, D, w) => {
      const N = 10, z = (y: number) => -w / 2 + 0.2 + 3.4 * Math.pow(y / 15.6, 2.2); for (let i = 0; i < N; i++) { const a = (15.6 * i) / N, b = (15.6 * (i + 1)) / N; D.quad([1.9, a, z(a)], [0.08, a, z(a)], [0.08, b, z(b)], [1.9 * (1 - (i + 1) / N) + 0.3, b, z(b)], 0xa7a49b, 0, true); D.quad([0.3, a, z(a) + 1.9], [0.3, a, z(a)], [0.3, b, z(b)], [0.3, b, z(b) + 1.9], 0xc3c0b6, 0); D.quad([0.08, a, z(a) + 1.9], [0.3, a, z(a) + 1.9], [0.3, b, z(b) + 1.9], [0.08, b, z(b) + 1.9], 0xc3c0b6, 0, true); }
      for (const y of [5, 7.4, 9.8, 12.2]) oculus(D, 0.31, y, z(y) + 0.95, 0.42, 0x8f8b82); } },
];

/** Corners in the side streets that people know. */
const TILE = { h: 8.3, wall: 0x86858c, code: 0, trim: 0xa3a2a8, frame: 0xe6e5e0, from: 3.6, head: 'none' as Head };
const spires = (n: number) => (_: Place, D: Shape, w: number) => { for (let i = 0; i <= n; i++) { const z = w / 2 - 0.2 - ((w - 0.4) * i) / n; D.box(0.17, 6, z, 0.18, 4.9, 0.34, 0x9b9aa1, 0, 'k'); D.box(0.12, 8.65, z, 0.4, 0.7, 0.42, 0xa9a8ae, 0, 'b'); D.box(0.12, 9.1, z, 0.24, 0.3, 0.24, 0xa9a8ae, 0, 'b'); } for (let i = 0; i < n * 5; i++) D.disc(0.2, 7.85, w / 2 - ((i + 0.5) * w) / (n * 5), 0.16, 8, 0xb8a765, 0); };
const CORNERS: Front[] = [
  // Grey glazed tiles of the twenties with little spires over every pier, screens before the glass.
  { id: 'thomas1431', w: [-1143.34, 2054.31, -1159.58, 2054.76], ...TILE, rows: [[4.6, 2, '3 3 2 3']], bands: [[3.6, 0.3, 0.2, 0x9b9aa1], [7.5, 0.7, 0.1, 0x7a7980], [8.2, 0.3, 0.25, 0xa3a2a8]], more: spires(4) },
  { id: 'thomas1431b', w: [-1159.21, 2073.21, -1142.8, 2054.72], ...TILE, rows: [[4.6, 2, '3 2 3 2 3 2']], bands: [[3.6, 0.3, 0.2, 0x9b9aa1], [7.5, 0.7, 0.1, 0x7a7980], [8.2, 0.3, 0.25, 0xa3a2a8]], more: spires(6) },
  // Western and Augusta: red brick set with blocks of cream clay, thickest at the cut corner.
  ...([[[-3080.39, 2277.62, -3080.47, 2272.08], '2 2'], [[-3082.54, 2279.13, -3080.39, 2277.62], '1'], [[-3113.03, 2279.65, -3082.54, 2279.13], '1 2 . 1 1 . 2 1 . 1 2']] as [Corners, string][]).map(([w, s], i): Front => ({ id: `augusta${i}`, w, h: 10.4, wall: i === 1 ? 0xcfc2a2 : 0x7e4438, code: i === 1 ? CUT : B, trim: 0xd6cbae, frame: 0xeeece4, from: 3.6, r: 260, head: i === 1 ? 'none' : 'sur', rows: [[4.5, 1.9, s], [7.7, 1.9, s]], bands: [[3.6, 0.4, 0.2], [6.95, 0.22, 0.12], [9.95, 0.5, 0.2]], piers: i === 2 ? [[0.985, 0.8, 3.6, 10.4, 0.14, 0xd6cbae]] : i ? [] : [[0.06, 0.7, 3.6, 10.4, 0.14, 0xd6cbae], [0.94, 0.7, 3.6, 10.4, 0.14, 0xd6cbae]], more: (_, D, w2) => { const n = Math.max(1, Math.round(w2 / 1.6)); for (let j = 0; j < n; j++) D.box(-0.05, 10.75, w2 / 2 - (w2 * (j + 0.5)) / n, 0.4, 0.6, 0.75, j % 2 ? 0x8a4c3e : 0xd6cbae, j % 2 ? B : CUT, 'b'); } })),
];

/** Ashland Avenue after pictures of 2019. */
const ASHLAND: Front[] = [
  // A hall of the twenties between two dark wings: orange brick that climbs in steps to a tall middle, ribbed with piers.
  { id: 'a1056', w: [-1462.94, 2066.34, -1463.35, 2040.9], h: 14.4, wall: 0x45484c, trim: 0x3a3d41, frame: 0x9aa0a2, from: 0.4, r: 320, head: 'none', rows: [1.2, 4.9, 8.3, 11.5].map((y): Row => [y, 2.2, '3 . . . 3', { at: [0, 1], rows: 3 }]), more: (_, D, w) => {
      const O = 0x9c5f45, L = 0xb77a5c, m = w * 0.27; for (const [a, h] of [[m, 11.4], [m * 0.72, 12.6], [m * 0.52, 14], [m * 0.36, 15.6]]) D.box(0.12, h / 2, 0, 0.24, h, a * 2, O, B, 'k'); D.box(-0.3, 15, 0, 0.8, 2.2, m * 0.72, O, B, 'b');
      for (const [z, h] of [[0, 16.6], [1, 16.4], [-1, 16.4], [2.1, 15.7], [-2.1, 15.7], [3.4, 13.8], [-3.4, 13.8], [5, 12], [-5, 12]]) D.box(0.32, (h + 6) / 2, z, 0.18, h - 6, 0.34, L, B, 'k');
      for (const [y, h] of [[5, 1.7], [8.3, 1.7]]) for (const [z, n] of [[4.6, 2], [0, 3], [-4.6, 2]] as [number, number][]) win(D, 0.25, y, z, n * 0.95, h, { cols: n, rows: 2, frame: 0x26282a, trim: 0xc9bda3 }); for (const z of [1.2, 0, -1.2]) win(D, 0.25, 11.6, z, 0.65, 1.3, { cols: 1, rows: 2, frame: 0x26282a, sill: false }); for (const z of [4.6, -4.6]) win(D, 0.25, 1.1, z, 2.4, 2, { cols: 2, rows: 2, frame: 0x26282a, trim: 0xc9bda3 });
      D.box(0.3, 1.35, 0, 0.2, 2.7, 2.2, 0xc9bda3, CUT, 'kb'); win(D, 0.41, 0.05, 0, 1.7, 2.4, { cols: 2, rows: 1, frame: 0x26282a, sill: false, lit: true }); } },
  // The yellow taqueria and, beside it, the grey house whose long wall is all painted signs.
  { id: 'a1140', w: [-1465.44, 1922.4, -1465.54, 1917.07], h: 4.1, wall: 0xcf9f2e, code: 0, trim: 0x8a2f2c, from: 2.9, cloth: [[0.5, 4.8, 2.5, 0.9, 0xd9a72c]], more: (p, D) => { D.box(-0.5, 5.3, 0, 0.35, 1.9, 4.2, 0xd9a72c); for (const s of [1, -1]) D.beam([-0.5, 3.9, s * 1.6], [-0.5, 4.5, s * 1.6], 0.1, 0x25282a); p.board(4, 1.7, words('TAQUERIA', '#8a2320', '#e2b13a', { font: SANS }), -0.31, 5.3, 0, { px: 48 }); } },
  { id: 'a1140s', w: [-1498.51, 1923.2, -1465.44, 1922.4], h: 4, wall: 0xcf9f2e, code: 0, from: 0.6 },
  { id: 'a1142', w: [-1465.55, 1915.61, -1465.73, 1909.28], h: 7.7, wall: 0x8a8578, code: M.STONE, trim: 0xd9d6cc, frame: 0xe8e6de, from: 3.4, bays: [[0.42, 3.2, 0.75, 4, 7.3, 'slant', ORIEL(0xcdcac0, 0xdedbd2, [[4.6, 1.8]], { frame: 0x9a978e, teeth: false, tail: 0.5 })]] },
  // Two piers that rise over the parapet as pinnacles, black and white rays around the shop.
  { id: 'a1629', w: [-1454.57, 940.25, -1454.47, 947.71], h: 8, wall: 0xa0805f, trim: 0xc3b598, frame: 0x26282a, from: 0.2, head: 'flat', rows: [[4.8, 1.9, '2 2']], bands: [[4, 0.25, 0.14]], piers: [[0.07, 0.6, 0, 9.8, 0.3], [0.93, 0.6, 0, 9.8, 0.3]], crown: [[0, 0.3], [0.35, 0.3], [0.35, 0.8], [0.65, 0.8], [0.65, 0.3], [1, 0.3]], more: (p, D, w) => {
      p.board(w - 1.6, 3.4, (c, W, H) => { c.fillStyle = '#e9e7df'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f2022'; for (let i = 0; i < 18; i++) { const a = (i * Math.PI) / 9, b = a + Math.PI / 18; c.beginPath(); c.moveTo(W / 2, H * 0.6); c.lineTo(W / 2 + Math.cos(a) * W, H * 0.6 + Math.sin(a) * W); c.lineTo(W / 2 + Math.cos(b) * W, H * 0.6 + Math.sin(b) * W); c.fill(); } }, 0.1, 2.1, 0, { px: 32 }); D.box(0.15, 1.15, -w * 0.28, 0.12, 2.3, 1.1, 0x26282a, 0, 'kb'); win(D, 0.12, 1, w * 0.16, 2, 1.6, { cols: 2, rows: 1, frame: 0x26282a, trim: 0x1f2022 }); for (const s of [1, -1]) { D.box(0.15, 10, s * w * 0.43, 0.5, 0.3, 0.8, 0xc3b598, CUT); D.box(0.15, 10.4, s * w * 0.43, 0.24, 0.6, 0.3, 0xc3b598, CUT, 'b'); } } },
];

/** Western Avenue after pictures of 2018. */
const WESTERN: Front[] = [
  // An old bank of grey clay: tall dark panes between thin pilasters, an arch in the middle, a gable with a wreath over it.
  { id: 'w1402', w: [-3095.94, 1462.6, -3096.03, 1447.71], h: 6.1, wall: 0xb9b5a8, code: 0, trim: 0xcbc4b0, frame: 0x26282a, from: -0.4, r: 260, bands: [[5, 0.25, 0.2], [5.8, 0.35, 0.4]], piers: [0.02, 0.2, 0.385, 0.615, 0.8, 0.98].map((u): [number, number, number, number, number, number] => [u, 0.5, 0, 5.1, 0.24, 0xcbc4b0]), crown: [[0, 0.7], [0.18, 0.7], [0.5, 2.9], [0.82, 0.7], [1, 0.7]], cap: 0xcbc4b0, more: (p, D, w) => {
      for (const u of [0.11, 0.29, 0.71, 0.89]) win(D, 0.09, 0.5, w / 2 - u * w, 1.95, 4.2, { cols: 2, rows: 2, frame: 0x26282a, trim: 0x8f8b80 }); win(D, 0.09, 0.05, 0, 1.9, 4, { cols: 2, rows: 3, frame: 0x26282a, trim: 0xcbc4b0, arch: true, surround: 0.35, sill: false, lit: true });
      for (const s of [1, -1]) D.beam([0.3, 6.35, s * w * 0.34], [0.3, 8.75, 0], 0.26, 0xcbc4b0, CUT); D.box(0.25, 6.3, 0, 0.35, 0.22, w * 0.7, 0xcbc4b0, CUT, 'k'); oculus(D, 0.1, 7.25, 0, 0.45, 0x8f9a8f); p.bump(0, 0.3, -w / 2, w / 2, 0, 0.4); } },
];

export function wickerfronts(g: Game) { fronts(g, 'wf', [...MILWAUKEE, ...NORTH, ...NORTH2, ...DIVISION, ...NORTH3, ...CORNERS, ...ASHLAND, ...WESTERN]); }
