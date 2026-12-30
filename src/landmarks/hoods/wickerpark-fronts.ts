import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { cornice, win } from '../exteriors/facade';
import { awning, clearWall, group, quarter, SANS, type Kit, type Place } from '../exteriors/kit';
import { arc, oculus, strip } from '../exteriors/masonry';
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

export function face(k: Kit, f: Front) {
  const p = k.wall(...f.w), D = p.draw, w = Math.hypot(f.w[2] - f.w[0], f.w[3] - f.w[1]), { h, wall, code = B, trim = 0xc9bda3, frame = 0x2a2c2e, from = 4.1, head = 'flat', cap = trim } = f, Z = (u: number) => w / 2 - u * w;
  slab(D, -w / 2, w / 2, from, h, 0.08, wall, code);
  for (const [y, t, d = 0.14, c = trim] of f.bands ?? []) D.box(0.04 + d / 2, y + t / 2, 0, d, t, w + (d > 0.2 ? 0.08 : 0), c, c === wall ? code : CUT, 'k');
  for (const [u, b, y0, y1, d = 0.2, c = wall] of f.piers ?? []) slab(D, Math.max(-w / 2, Z(u) - b / 2), Math.min(w / 2, Z(u) + b / 2), y0, y1, d, c, c === wall ? code : CUT);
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
  { id: 'n1217', w: [-1410.03, 1797.88, -1420.78, 1788.64], h: 8, wall: 0xc4beb0, code: CUT, trim: 0xb3ac9c, frame: 0xe4e2da, from: 3, head: 'none', rows: [[4.7, 1.9, 'g g g g']], piers: [[0.02, 0.5, 3, 8.2, 0.16, 0xb3ac9c], [0.98, 0.5, 3, 8.2, 0.16, 0xb3ac9c]], bands: [[7.75, 0.35, 0.2]],
    cloth: [[0.13, 3, 5.7, 0.95, 0x1f5a44], [0.38, 3, 5.7, 0.95, 0x1f5a44], [0.63, 3, 5.7, 0.95, 0x1f5a44], [0.88, 3, 5.7, 0.95, 0x1f5a44]], signs: [['WIGS & PLUS', 0.25, 6, 3.2, 0.9, '#f0c63a', '#26282b'], ['GREEN ARCH FOOD', 0.74, 6.4, 3.2, 0.9, '#e8433a', '#e9e5da']] },
  { id: 'n1221', w: [-1421.54, 1788.48, -1432.14, 1779.26], h: 8.4, wall: 0xbdb4a1, code: CUT, trim: 0xa89f8c, frame: 0x26282a, from: 3.3, head: 'none', rows: [[5.2, 1.6, 'c c c .*0.55'], [5.3, 1.5, '. . . o*0.55', { trim: 0x8f8775 }]], bands: [[4.5, 0.12, 0.1], [7.3, 0.12, 0.1], [8.15, 0.3, 0.18]], signs: [['MUSIC STUDIO', 0.35, 3.4, 3.35, 0.75, '#2a4a5c', '#e8e6df']] },
  { id: 'n1227', w: [-1432.28, 1778.94, -1434.41, 1776.95], h: 8.7, wall: 0xb3a78f, code: CUT, trim: 0xa09680, frame: 0xe8e6df, from: 4.2, rows: [[4.9, 2.1, '2']], piers: [[0.06, 0.4, 4.2, 8.7, 0.16, 0xc2b8a2], [0.94, 0.4, 4.2, 8.7, 0.16, 0xc2b8a2]], crown: [[0, 0.1], [0.3, 0.1], [0.3, 0.6], [0.7, 0.6], [0.7, 0.1], [1, 0.1]] },
  // Shingles over a white wall, where a chicken shop has its big sign.
  { id: 'n1361', w: [-1775.45, 1485.13, -1780.74, 1480.66], h: 5.3, wall: 0xdedbd2, code: 0, trim: 0x8d8a80, from: 3.1, r: 160, more: (_, D, w) => { D.quad([0.75, 4.5, w / 2], [0.75, 4.5, -w / 2], [0.12, 6.3, -w / 2], [0.12, 6.3, w / 2], 0x6e6a62, M.SHINGLE); for (const s of [1, -1]) D.tri([0.05, 4.5, (s * w) / 2], [0.75, 4.5, (s * w) / 2], [0.12, 6.3, (s * w) / 2], 0x6e6a62, M.SHINGLE); D.box(0.4, 4.45, 0, 0.72, 0.1, w, 0x4c4a45); }, cloth: [[0.5, 5.6, 2.75, 1.1, 0x7c2530]], blades: [['FRIED|CHICKEN'.replace('|', '\n'), 0.95, 3.6, 1.9, 2.4, '#b3262b', '#f1ede2']] },
  // The corner at Honore: white boards, a front that pretends to be higher and ends in a curve on brackets.
  { id: 'n1501', w: [-2059.89, 1243.44, -2065.49, 1238.66], h: 9.6, wall: 0xe3e4e0, code: M.BOARDS, trim: 0xf0f0ec, frame: 0x26282a, from: 3.9, head: 'sur', rows: [[5.15, 2.3, 'r r r']], bands: [[3.9, 0.3, 0.3, 0x2a2c2e]], cap: 0xf0f0ec, crown: [[0, 0.25], [0.24, 0.25], ...arcOf(0.24, 0.76, 0.5, 1.5), [0.76, 0.25], [1, 0.25]], more: (_, D, w) => { win(D, 0.09, 8.55, 0, 0.7, 1.15, { trim: 0xf0f0ec, frame: 0x26282a, cols: 1, rows: 2, arch: true, surround: 0.14 }); for (const s of [1, 0.55, -0.55, -1]) D.box(0.28, 9.45, s * (w / 2 - 0.25), 0.42, 0.5, 0.2, 0xf0f0ec, 0, 'k'); } },
  { id: 'n1501b', w: [-2035.99, 1215.43, -2059.89, 1243.44], h: 9.4, wall: 0xe3e4e0, code: M.BOARDS, trim: 0xf0f0ec, frame: 0x26282a, from: 3.9, head: 'sur', rows: [[5.15, 2.1, '1 1 1 1 . 1 1 1 1']], bands: [[9.2, 0.24, 0.3, 0xf0f0ec], [3.9, 0.3, 0.12, 0x2a2c2e]] },
  { id: 'n1505', w: [-2066.09, 1237.89, -2071.38, 1233.28], h: 15, wall: 0x5d6064, trim: 0xe2e2de, frame: 0x1f2224, from: 4.1, head: 'none', rows: [], bands: [[4.1, 0.3, 0.2, 0x24262a]], more: (_, D, w) => {
    const pic = (z: number, y: number, a: number, b: number, c: number, lean: number) => { for (const s of [1, -1]) { D.box(0.24, y + b / 2 + (s * b) / 2, z, 0.36, 0.14, a + 0.14, c, 0, 'k'); D.box(0.2 + (s * lean > 0 ? 0.12 : 0), y + b / 2, z + (s * a) / 2, 0.36, b, 0.14, c, 0, 'k'); } win(D, 0.09, y + 0.05, z, a - 0.16, b - 0.1, { frame: 0x1f2224, cols: 2, rows: 1, sill: false, bar: 0.08 }); };
    pic(w * 0.2, 5, 2.7, 2.6, 0xe2e2de, 1); pic(-w * 0.28, 5.3, 1.5, 2.2, 0xe2e2de, -1); pic(w * 0.2, 8.5, 2.7, 2.5, 0xe2e2de, -1); pic(-w * 0.28, 8.8, 1.5, 2.1, 0xe2e2de, 1); pic(w * 0.2, 11.9, 2.7, 2.3, 0xd4532f, 1); pic(-w * 0.28, 12.1, 1.5, 1.9, 0xe2e2de, -1); } },
  // Ground floor and one above in tan brick, dark metal between them, and a stone crown with a globe.
  { id: 'n1629', w: [-2349.15, 994.85, -2354.29, 990.23], h: 7.8, wall: 0x9a785a, trim: 0xb9ab8d, frame: 0x26282a, from: 4, head: 'none', rows: [[4.6, 2.3, '1 1 1', { at: [0.1, 0.9] }]], piers: [[0.12, 0.3, 4.3, 7.2, 0.24, 0x33302c], [0.37, 0.3, 4.3, 7.2, 0.24, 0x33302c], [0.63, 0.3, 4.3, 7.2, 0.24, 0x33302c], [0.88, 0.3, 4.3, 7.2, 0.24, 0x33302c]], bands: [[4.1, 0.3, 0.26, 0x33302c], [7.1, 0.35, 0.34, 0x33302c]], cap: 0xb9ab8d, crown: [[0, 0.35], [0.25, 0.35], [0.32, 1], [0.68, 1], [0.75, 0.35], [1, 0.35]], cloth: [[0.42, 3.4, 2.7, 1.1, 0xa3293a]],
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
  { id: 'hotelN', w: [-1452.53, 1049.85, -1419.93, 1049.39], ...HOTEL, r: 420, rows: [north(5, 5, 1.7, 'g', [0, 0.86]), ...[8, 11, 14, 17].map((y) => north(7, y - 0.1, 1.9, '2', [0, 0.86])), ...[19.9, 22.9].map((y) => north(5, y, 2, '3', [0, 0.86]))], more: (_, D, w) => shaft(D, w, 0.87, 1.012, 4.6, 28.6, 3) },
  { id: 'hotelW', w: [-1452.06, 1083.46, -1452.53, 1049.85], ...HOTEL, r: 420, rows: [north(5, 5, 1.7, 'g', [0.14, 1]), ...[8, 11, 14, 17].map((y) => north(7, y - 0.1, 1.9, '2', [0.14, 1])), ...[19.9, 22.9].map((y) => north(5, y, 2, '3', [0.14, 1]))], more: (_, D, w) => shaft(D, w, -0.012, 0.13, 4.6, 28.6, 3) },
  { id: 'hotelS', w: [-1419.44, 1083, -1452.06, 1083.46], ...HOTEL, from: 4.6, r: 420, rows: [...[5.2, 8, 11, 14, 17].map((y) => north(7, y - 0.1, 1.8, '2', [0, 1])), ...[19.9, 22.9].map((y) => north(6, y, 1.9, '2', [0, 1]))] },
  // The grill at the corner: EAT between the windows, a red name on a black board, a foot of pebbles.
  { id: 'grill', w: [-1492.78, 1050.89, -1484.09, 1050.66], h: 7.6, wall: 0xd3c9ae, code: 0, trim: 0x8c8472, frame: 0x24262a, from: 3.2, head: 'none', rows: [[4.5, 1.7, '2 .*1.35 2 .*0.2 1*0.7']], bands: [[7.3, 0.35, 0.3, 0x9c9176], [2.95, 0.95, 0.5, 0x26282b]], more: (p, D, w) => {
      p.board(2.3, 1.2, words('EAT', '#33363a', '#d3c9ae', { font: SANS }), 0.1, 5.4, w / 2 - w * 0.40, { px: 48 }); p.board(5.4, 0.7, words('HOLLYWOOD GRILL', '#ff4b3e', '#26282b', { font: SANS }), 0.56, 3.45, 0.3, { px: 56 }); D.box(0.1, 0.45, 0.4, 0.2, 0.9, w - 1.6, 0x77736a, M.ROCK, 'k'); } },
  // Two floors of workshops, green steel windows over grey doors.
  { id: 'n1613', w: [-1529.82, 1051.52, -1512.75, 1051.19], h: 8.8, wall: 0x843f31, trim: 0x6a3227, frame: 0x9fae9f, from: 0, rows: [[5, 2.3, '3 3 3', { head: 'none' }]], bands: [[7.8, 0.18, 0.12, 0x6a3227], [8.6, 0.24, 0.16, 0x6a3227], [4.3, 0.2, 0.1, 0x6a3227]], more: (_, D, w) => {
      for (const [u, b, t] of [[0.12, 1.5, 1], [0.3, 3, 2], [0.47, 1.1, 0], [0.62, 3.2, 2], [0.8, 1.1, 0], [0.92, 1.4, 1]]) { const z = w / 2 - u * w; if (t === 1) win(D, 0.09, 1.3, z, b, 1.2, { frame: 0x5a5d5e, trim: 0x6a3227, cols: 2, rows: 1 }); else { D.box(0.12, 1.25, z, 0.1, 2.5, b, 0x6b6e70, 0, 'kb'); if (t === 2) for (let i = 1; i < 5; i++) strip(D, 0.18, z - b / 2, z + b / 2, i * 0.5 - 0.02, i * 0.5 + 0.02, 0x54575a); } } } },
  { id: 'n1619', w: [-1537.45, 1051.9, -1529.97, 1051.82], h: 12.6, wall: 0x7a3a30, trim: 0x5f2c25, frame: 0x26282a, from: 4, head: 'seg', rows: [[4.9, 2, 'r r r', { head: 'none' }], [8.6, 2, 'r r r', { head: 'none' }]], bands: [[12.2, 0.35, 0.22, 0x5f2c25]], more: (p, D) => { for (const y of [4.45, 8.15]) { D.box(0.62, y, 0, 1.0, 0.07, 3.4, 0x17181a); p.bump(0.1, 1.1, -1.7, 1.7, y - 0.05, y + 0.04); for (const s of [1, -1]) D.box(0.62, y + 0.95, s * 1.7, 1, 0.05, 0.05, 0x17181a); for (const h of [0.5, 0.95]) D.box(1.1, y + h, 0, 0.05, 0.05, 3.4, 0x17181a); for (let i = 0; i <= 8; i++) D.box(1.1, y + 0.48, -1.7 + i * 0.425, 0.03, 0.96, 0.03, 0x17181a); } D.beam([0.75, 4.5, 1.3], [0.75, 8.15, -1.1], 0.09, 0x17181a); D.beam([1, 4.5, 1.3], [1, 8.15, -1.1], 0.09, 0x17181a); } },
  // Ivy from the roof to the shop, a small stone gable over it.
  { id: 'n1315', w: [-917.02, 1040.74, -910.4, 1040.59], h: 8.6, wall: 0x4f6b38, code: M.FOLIAGE, trim: 0x9c968a, frame: 0x26282a, from: 3, rows: [[4.9, 1.6, '1 1', { head: 'none' }]], bands: [[8.1, 0.6, 0.3, 0x9c968a]], gables: [[0.5, 2.2, 0.9, 0x9c968a]], more: (_, D, w) => { strip(D, 0.05, -w / 2, w / 2, 0, 3, 0x2c2d2e); D.box(0.1, 1.15, -w * 0.36, 0.1, 2.3, 1.05, 0x3a3432, 0, 'kb'); } },
  // Red brick under a gable of dark metal: a window in it, three hoods on every floor.
  { id: 'n1713', w: [-1723.57, 1056.98, -1716.71, 1056.88], h: 11.4, wall: 0x843c32, trim: 0xe0dccf, frame: 0x2a2c2e, from: 1.4, head: 'hood', rows: [[2.6, 2.1, '1 1 .'], [6.4, 2.1, '1 1 1']], cap: 0x3a2c28, gables: [[0.5, 6.9, 2.6]], bands: [[5.6, 0.14, 0.1], [9.6, 0.14, 0.1]], more: (_, D) => win(D, 0.13, 10.2, 0, 0.8, 1.6, { trim: 0xe0dccf, frame: 0x2a2c2e, cols: 1, rows: 2, arch: true, surround: 0.16 }) },
  // The clinic: piers and bands of cream stone make a grid over brown brick.
  { id: 'n1641', w: [-1609.15, 1053.11, -1596.06, 1052.81], h: 13.4, wall: 0x8a5540, trim: 0xd6cbb0, frame: 0xe6e4dc, from: 4, head: 'none', rows: [5, 8.1, 11.1].map((y): Row => [y, 1.7, '3 3 3', { rows: 3 }]), piers: [0.01, 0.335, 0.665, 0.99].map((u): [number, number, number, number, number, number] => [u, 0.55, 4, 13.6, 0.2, 0xd6cbb0]), bands: [[4.1, 0.4, 0.16], [7.3, 0.3, 0.16], [10.4, 0.3, 0.16], [13.2, 0.35, 0.22]], signs: [['WICKER PARK SPINE', 0.5, 7, 3.2, 0.75, '#f0eee6', '#232528']] },
  { id: 'n1643', w: [-1616.47, 1053.39, -1609.79, 1053.5], h: 13.4, wall: 0x8a5540, trim: 0xd6cbb0, frame: 0xe6e4dc, from: 4, head: 'none', rows: [5, 8.1, 11.1].map((y): Row => [y, 1.7, '3 3', { rows: 3 }]), piers: [0.02, 0.5, 0.98].map((u): [number, number, number, number, number, number] => [u, 0.5, 4, 13.6, 0.2, 0xd6cbb0]), bands: [[4.1, 0.4, 0.16], [7.3, 0.3, 0.16], [10.4, 0.3, 0.16], [13.2, 0.35, 0.22]] },
];

export function wickerfronts(g: Game) { fronts(g, 'wf', [...MILWAUKEE, ...NORTH]); }
