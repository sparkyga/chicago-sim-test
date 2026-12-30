import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { arcade, win, type Win } from '../exteriors/facade';
import { SERIF, write, type Kit, type Place } from '../exteriors/kit';
import { lancet } from '../exteriors/masonry';
import { flat, type XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';

/** Schools of West Town, drawn whole on their mapped outlines after photographs. In all of them +x points out of a wall and z runs to the reader's left. */
const B = M.BRICK, CUT = M.CONCRETE, ALL: XZ[] = [[0, 1], [0, -1], [1, 0], [-1, 0]];
/** Wall of one edge from y0 to y1, and a band of stone along it. */
const wall = (S: Shape, l: number, y0: number, y1: number, c: number, code: number = B, x = 0, z = 0) => S.quad([x, y0, z + l / 2], [x, y0, z - l / 2], [x, y1, z - l / 2], [x, y1, z + l / 2], c, code);
const band = (S: Shape, l: number, y: number, h: number, d: number, c: number, code: number = CUT, z = 0) => S.box(d / 2, y + h / 2, z, d, h, l + d * 2, c, code, 'k');
/** `n` windows side by side as one group with a sill and a lintel of stone: one sheet of glass, posts between them, a rail across, and shades that are pulled
 *  down more or less, as in every school. `mull` is the colour of what stands between two of them. */
function group(S: Shape, z: number, y: number, n: number, w: number, h: number, o: Win & { gap?: number; x?: number; seed?: number; mull?: number; /** On a side toward yards: flat stone, no depth. */ flat?: boolean } = {}) {
  const { gap = 0.22, x = 0, seed = z + y, trim = 0xcdbf9f, frame = 0x2a2a2c, glass = 0x2c353b, mull = frame, rows = 2 } = o, step = w + gap, all = n * step - gap, a = z - all / 2, sheet = (z0: number, z1: number, y0: number, y1: number, e: number, c: number, m = 0) => S.quad([x + e, y0, z1], [x + e, y0, z0], [x + e, y1, z0], [x + e, y1, z1], c, m);
  sheet(a, a + all, y, y + h, 0.02, glass, rnd(seed * 3) > 0.45 ? M.WINDOW : M.GLASS);
  for (let i = 0; i < n; i++) { const v = rnd(seed * 5 + i * 3); if (v < 0.42) continue; const lo = y + h * (v > 0.8 ? 0.3 : 0.55); sheet(a + i * step, a + i * step + w, lo, y + h, 0.03, v > 0.6 ? 0xd9d3bd : 0xc3c2b6); }
  for (let i = 1; i < n; i++) sheet(a + i * step - gap, a + i * step, y, y + h, 0.06, mull, mull === frame ? 0 : B); for (const e of [a, a + all]) sheet(e - 0.05, e + 0.05, y, y + h, 0.055, frame); for (let i = 1; i < rows; i++) sheet(a, a + all, y + (h * i) / rows - 0.035, y + (h * i) / rows + 0.035, 0.05, frame);
  if (o.flat) { sheet(a - 0.15, a + all + 0.15, y - 0.22, y, 0.04, trim, CUT); sheet(a - 0.15, a + all + 0.15, y + h, y + h + 0.3, 0.04, trim, CUT); return; }
  S.box(x + 0.07, y - 0.11, z, 0.16, 0.22, all + 0.3, trim, CUT, 'klr'); S.box(x + 0.05, y + h + 0.15, z, 0.12, 0.3, all + 0.3, trim, CUT, 'klr');
}
/** Letters without a board, on stone or brick. `px` stays small, long names are drawn wide. */
const letters = (p: Place, t: string, x: number, y: number, z: number, w: number, h: number, c: string, o: { font?: string; weight?: number; lit?: boolean } = {}) => p.board(w, h, (q, W, H) => { q.clearRect(0, 0, W, H); write(q, t, W / 2, H / 2, W * 0.98, H * 0.9, c, { font: SERIF, weight: 700, ...o }); }, x, y, z, { on: true, cut: true, px: 60 });

/* ---- Holy Trinity High School, 1443 W Division ---- */
export const TRINITY: XZ[] = [[-1208.56, 1859.67], [-1208.19, 1871.72], [-1206.52, 1871.58], [-1205.96, 1905.33], [-1198.18, 1911.64], [-1192.48, 1910.96], [-1192.49, 1907.22], [-1183.68, 1906.92], [-1183.78, 1870.58], [-1176.42, 1870.7], [-1174.89, 1917.86], [-1156.77, 1917.23], [-1157.49, 1858.87]];
/** Red brick of the twenties with stone lines, four storeys; in the middle a bay of pale stone with three pointed doors, three rows of tall windows and a crown of pinnacles round a cross. */
export function trinityHigh(k: Kit) {
  const RED = 0xa5604b, STONE = 0xcfc3ab, FRAME = 0x35383a, H = 15.9, F = [4.35, 8.05, 11.75];
  house(k, { ring: TRINITY, y: 5.05, h: H, wall: RED, side: RED, to: ALL, parapet: 0.9, coping: STONE }, (S, l, i, p) => {
    wall(S, l, -1, H, RED); band(S, l, 3.35, 0.32, 0.12, STONE); band(S, l, 14.75, 0.24, 0.1, STONE); band(S, l, H - 0.12, 0.2, 0.14, STONE); band(S, l, -0.3, 0.75, 0.1, STONE);
    const front = i === 12, yard = i > 0 && i < 11, bay = 4.1, n = Math.floor((l - 0.8) / bay), w = Math.min(1.12, (bay - 0.9) / 3);
    if (l < 3.4) return;
    for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; if (front && Math.abs(z) < 5.6) continue; F.forEach((y, f) => group(S, z, y, 3, w, 2.35, { trim: STONE, frame: FRAME, flat: yard, seed: i * 7 + j + f * 5 })); group(S, z, 0.95, 3, w, 1.65, { trim: STONE, frame: FRAME, flat: yard, glass: 0x23282b, seed: i + j }); S.box(0.14, 9.2, z - l / n / 2, 0.28, 11.4, 0.5, RED, B, 'kb'); S.box(0.16, 15, z - l / n / 2, 0.34, 0.5, 0.6, STONE, CUT, 'k'); }
    if (front) tower(S, p, STONE, RED, FRAME, F);
  });
}
function tower(S: Shape, p: Place, STONE: number, RED: number, FRAME: number, F: number[]) {
  const T = 19.6, h = 4.3, d = 0.7, DARK = 0xb9ad95; for (const s of [1, -1]) { S.box(0.25, 8.4, s * 5.15, 0.5, 17, 1.7, RED, B, 'kb'); S.box(0.27, 17, s * 5.15, 0.6, 0.3, 1.9, STONE, CUT, 'k'); }
  p.bump(0, d + 0.1, -h, h, -1, 4); S.box(-1.2, 10, 0, 2.4, T * 2 - 20.2, h * 2, STONE, CUT, 'b'); wall(S, h * 2, 4.4, T, STONE, CUT, d); for (const s of [1, -1]) S.quad([0, -1, s * h], [d, -1, s * h], [d, T, s * h], [0, T, s * h], STONE, CUT, true); S.quad([d, T, h], [d, T, -h], [-2.4, T, -h], [-2.4, T, h], DARK, CUT, true); p.bump(-2.4, d, -h, h, 12, T);
  // Three pointed doorways under the name.
  S.quad([d, 3.6, h], [d, 3.6, -h], [d, 4.4, -h], [d, 4.4, h], STONE, CUT); for (const z of [-h + 0.35, -1.35, 1.35, h - 0.35]) S.box(d - 0.2, 1.3, z, 0.5, 4.7, 0.7, STONE, CUT, 'k');
  for (const z of [-2.62, 0, 2.62]) { S.quad([d - 0.36, -0.6, z + 1.2], [d - 0.36, -0.6, z - 1.2], [d - 0.36, 3.7, z - 1.2], [d - 0.36, 3.7, z + 1.2], 0x2a211c); win(S, d - 0.34, 0.1, z, 1.7, 2.1, { cols: 2, rows: 2, frame: 0x5e4130, sill: false, lit: true }); S.box(d - 0.3, 2.42, z, 0.12, 0.2, 1.9, 0x5e4130); win(S, d - 0.34, 2.52, z, 1.6, 0.7, { cols: 4, rows: 1, frame: 0x5e4130, sill: false, lit: true });
    for (const s of [1, -1]) { S.quad([d + 0.01, 2.2, z + s * 1.05], [d + 0.01, 2.9, z + s * 0.62], [d + 0.01, 3.65, z + s * 0.62], [d + 0.01, 3.65, z + s * 1.05], STONE, CUT, true); S.quad([d + 0.01, 2.9, z + s * 0.62], [d + 0.01, 3.35, z], [d + 0.01, 3.65, z], [d + 0.01, 3.65, z + s * 0.62], STONE, CUT, true); } }
  letters(p, 'HOLY TRINITY HIGH SCHOOL', d + 0.08, 4.0, 0, 7.4, 0.5, '#6b6250'); S.box(d + 0.12, 4.42, 0, 0.3, 0.16, h * 2 + 0.3, STONE, CUT, 'k');
  // Ribs run up between three rows of three windows, and end in pinnacles.
  F.forEach((y, f) => { for (const z of [-2.55, 0, 2.55]) win(S, d + 0.01, y + 0.25, z, 1.75, 2.4, { cols: 2, rows: 2, frame: FRAME, trim: DARK, lit: (f + z) % 2 === 0 }); for (const z of [-2.55, 0, 2.55]) S.box(d + 0.03, y - 0.35, z, 0.08, 0.6, 1.5, DARK, CUT, 'k'); });
  for (const z of [-h + 0.25, -1.28, 1.28, h - 0.25]) { S.box(d + 0.16, 10, z, 0.36, 11.4, 0.42, STONE, CUT, 'kb'); S.box(d + 0.1, 17.6, z, 0.3, 5, 0.34, STONE, CUT, 'kb'); }
  for (const z of [-2.6, 0, 2.6]) for (const s of [0.5, -0.5]) lancet(S, d + 0.02, 15.7, z + s, 0.62, 2.1, { trim: DARK, dark: true, n: 4 }); S.box(d + 0.06, 15.2, 0, 0.2, 0.22, h * 2, DARK, CUT, 'k');
  for (const [z, u] of [[-h + 0.2, 1.7], [-2.9, 0.9], [-1.4, 1.2], [1.4, 1.2], [2.9, 0.9], [h - 0.2, 1.7]]) { S.box(d - 0.1, T + u / 2 - 0.1, z, 0.46, u, 0.46, STONE, CUT, 'b'); S.cyl(d - 0.1, z, T + u - 0.1, T + u + 0.7, 0.3, 0.02, 4, STONE, CUT); }
  for (const s of [1, -1]) S.quad([d - 0.05, T, s * 1.3], [d - 0.05, T, 0], [d - 0.05, T + 1.3, 0], [d - 0.05, T + 0.4, s * 1.3], STONE, CUT, true); S.box(d - 0.1, T + 2.1, 0, 0.18, 2, 0.2, STONE, CUT); S.box(d - 0.1, T + 2.45, 0, 0.18, 0.2, 1.1, STONE, CUT);
}

/* ---- Elizabeth Peabody School, 1444 W Augusta ---- */
export const PEABODY: XZ[] = [[-1208.2, 2218.76], [-1208.04, 2224.23], [-1204.3, 2224.11], [-1203.99, 2234.56], [-1175.02, 2233.7], [-1175.22, 2227.14], [-1171.64, 2227.03], [-1172.69, 2208.03], [-1173.72, 2208.06], [-1173.96, 2200.19], [-1207.06, 2200.86], [-1206.79, 2209.9], [-1207.59, 2209.92], [-1207.32, 2218.73]];
/** 1894, by August Fiedler: dark red brick on a floor of pale stone, a white cornice under a tall parapet of moulded clay, and in the middle a bay with a round stone doorway. */
export function peabody(k: Kit) {
  const RED = 0x93402f, CLAY = 0x7f3529, STONE = 0xd3c5a4, WHITE = 0xeceae2, H = 18.2, G = 4.3, F = [5.05, 9.1, 13.05], h = 2.35;
  house(k, { ring: PEABODY, y: 5.4, h: H, wall: CLAY, side: CLAY, to: ALL, parapet: 1.2, coping: CLAY }, (S, l, i, p) => {
    wall(S, l, G, 15.9, RED); wall(S, l, -1, G, STONE, M.STONE, 0.1); band(S, l, G - 0.1, 0.24, 0.2, STONE); band(S, l, -0.4, 0.9, 0.24, 0xc4b591, M.ROCK); wall(S, l, 16.4, H, CLAY, B, 0.12); band(S, l, 15.85, 0.3, 0.2, WHITE); band(S, l, 16.15, 0.3, 0.42, WHITE); band(S, l, H - 0.22, 0.24, 0.24, CLAY, 0);
    const m = Math.round(l / 0.9); for (let j = 0; j < m; j++) S.box(0.17, 17.2, -l / 2 + (l * (j + 0.5)) / m, 0.1, 0.62, 0.5, 0x8e3f30, 0, 'k');
    const one = (z: number, n: number, o: { w?: number } = {}) => { const w = o.w ?? 1.25; F.forEach((y, f) => group(S, z, y, n, w, h, { trim: STONE, gap: 0.34, mull: RED, seed: z + f * 3 + i })); group(S, z, 1.25, n, w * 0.92, 1.9, { trim: STONE, x: 0.1, gap: 0.44, mull: STONE, seed: z }); };
    if (i === 3) { for (const z of [12.2, 8.6, 5.2]) one(z, 1); one(-9.4, 4); portal(S, p, RED, CLAY, STONE, F, h); return; }
    if (l < 3) return; if (l < 8) { one(l / 4.2, 1, { w: 1.05 }); one(-l / 4.2, 1, { w: 1.05 }); return; } const n = Math.max(1, Math.round(l / 8)); for (let j = 0; j < n; j++) one(-l / 2 + (l * (j + 0.5)) / n, 3 + (l / n > 8.4 ? 1 : 0));
    // The side entrance: a stone porch with a round door at the foot of the middle bay.
    if (i === 6 || i === 0) { const z = l / 2 - 2.2; S.box(0.5, 2, z, 1, 5, 3.6, STONE, M.STONE, 'kb'); arcade(S, 1.02, z - 1.8, z + 1.8, -0.4, 4.5, 0.3, [[z, 0.95]], 1.9, STONE, M.STONE, 0xc4b591); S.quad([0.9, -0.4, z + 0.95], [0.9, -0.4, z - 0.95], [0.9, 2.85, z - 0.95], [0.9, 2.85, z + 0.95], 0x5b3524, M.BOARDS); S.box(0.55, 4.6, z, 1.3, 0.2, 3.9, STONE, CUT); p.bump(0, 1.05, z - 1.8, z + 1.8, -1, 4.6); }
  });
}
function portal(S: Shape, p: Place, RED: number, CLAY: number, STONE: number, F: number[], h: number) {
  const d = 0.55, w = 3.75, X = d; p.bump(0, d + 0.25, -w, w, -1, 9); S.box(d / 2, 13.2, 0, d, 9.4, w * 2, RED, B, 'k'); S.box(d / 2 + 0.05, 4, 0, d + 0.1, 10, w * 2 + 0.2, STONE, M.STONE, 'k'); S.box(d / 2 + 0.1, 8.75, 0, d + 0.3, 0.26, w * 2 + 0.5, STONE, CUT, 'k');
  // The parapet steps up over it, with a row of little arches.
  S.box(d / 2 - 0.3, 18, 0, d + 0.8, 2.6, w * 2, CLAY, B, 'k'); for (const s of [1, -1]) { S.box(d / 2, 10.5, s * (w - 0.1), d + 0.36, 15.5, 0.5, RED, B, 'kb'); S.box(d / 2, 19, s * (w - 0.1), d + 0.7, 1.4, 0.8, CLAY, B); } for (let j = 0; j < 9; j++) S.box(X + 0.06, 18.1, -2.8 + j * 0.7, 0.14, 1.3, 0.24, 0x9a4a38, 0, 'k'); S.box(X + 0.1, 19.2, 0, 0.3, 0.2, w * 2, 0x9a4a38, 0, 'k'); S.box(X + 0.02, 15.95, 0, 0.3, 0.55, w * 2 + 0.3, 0xeceae2, CUT, 'k');
  F.forEach((y, f) => group(S, 0, y + (f ? 0 : 0.35), 3, 1.25, h, { trim: STONE, gap: f ? 0.42 : 0.6, mull: f ? RED : STONE, x: X + (f ? 0 : 0.1), seed: f * 3 }));
  S.box(X + 0.05, 12.05, 0, 0.12, 0.85, 5.6, 0x9a4a38, 0, 'k'); letters(p, 'ELIZABETH PEABODY', X + 0.13, 12.05, 0, 5, 0.55, '#5c241b');
  // Round doorway: rings of stone, a pair of brown doors with a fan of panels over them.
  const R = 1.65, sp = 1.7, N = 14, x = X + 0.12, P = (t: number, r: number, u: number) => [u, sp + Math.sin(t) * r, Math.cos(t) * r]; S.quad([x, -0.5, R], [x, -0.5, -R], [x, sp, -R], [x, sp, R], 0x6a3b26, M.BOARDS); S.box(x + 0.02, 1.1, 0, 0.06, 3, 0.08, 0x3a2016); for (const z of [-0.8, 0.8]) S.quad([x + 0.02, 1.35, z + 0.32], [x + 0.02, 1.35, z - 0.32], [x + 0.02, 1.95, z - 0.32], [x + 0.02, 1.95, z + 0.32], 0x2b3136, M.GLASS);
  for (let j = 0; j < N; j++) { const a = (Math.PI * j) / N, b = a + Math.PI / N; S.quad(P(a, 0, x), P(a, R, x), P(b, R, x), P(b, 0, x), 0x5d3322, 0, true); S.quad(P(a, R, x + 0.14), P(a, R + 0.32, x + 0.14), P(b, R + 0.32, x + 0.14), P(b, R, x + 0.14), 0xe0d3b4, CUT, true); S.quad(P(a, R + 0.32, x + 0.06), P(a, R + 0.62, x + 0.06), P(b, R + 0.62, x + 0.06), P(b, R + 0.32, x + 0.06), 0xc4b591, CUT, true); }
  for (const s of [1, -1]) S.box(x + 0.06, sp / 2 - 0.2, s * (R + 0.3), 0.2, sp + 0.4, 0.6, 0xd9cba9, CUT, 'k'); S.box(X + 0.45, -0.05, 0, 0.9, 0.22, 4.2, STONE, CUT, 'kb');
}

/* ---- Near North Montessori, 1434 W Division: the academy of 1892 and its corner building of 1927 ---- */
export const MONTESSORI: XZ[] = [[-1201.67, 1798.75], [-1200.84, 1827.34], [-1158.49, 1826.59], [-1159.66, 1773.5], [-1186.84, 1774.19], [-1186.89, 1772.26], [-1197.65, 1772.55], [-1197.59, 1775.15], [-1194.58, 1775.07], [-1193.97, 1798.55]];
export const GYM: XZ[] = [[-1237.77, 1790.04], [-1237.12, 1815.25], [-1230.95, 1815.09], [-1230.24, 1827.59], [-1200.84, 1827.34], [-1201.67, 1798.75], [-1193.97, 1798.55], [-1194.07, 1795.15], [-1201.04, 1795.33], [-1201.2, 1789.11]];
export function montessori(k: Kit) {
  const GOLD = 0xc2965f, TAN = 0xb9a27c, STONE = 0xd8cdb2, H = 19, cut = 3.2;
  house(k, { ring: MONTESSORI, y: 5.05, h: H, wall: TAN, side: GOLD, to: ALL, parapet: 0.9, coping: STONE }, (S, l, i, p) => {
    if (i === 1) { const a = l / 2 - cut, b = l / 2 + cut; wall(S, a, -1, H, GOLD, B, 0, l / 2 - a / 2); academy(S, p, l / 2 - a / 2, a, GOLD, STONE, H); wall(S, b, -1, H, TAN, B, 0, -l / 2 + b / 2); corner(S, p, -l / 2 + b / 2, b, 4, STONE, H, false); S.box(0.1, 9, cut + 0.1, 0.2, 20.4, 0.7, TAN, B, 'kb'); return; }
    if (i === 2) { wall(S, l, -1, H, TAN); corner(S, p, 0, l, 9, STONE, H, true); return; }
    wall(S, l, -1, H, GOLD); const n = Math.floor(l / 4); for (let f = 0; f < 4; f++) for (let j = 0; j < n; j++) group(S, -l / 2 + (l * (j + 0.5)) / n, 3 + f * 3.9, 2, 1, 2.2, { trim: STONE, seed: f + j * 3 + i });
  });
}
/** The older front: two rows of plain windows, a row of large pointed ones, a gallery of small ones, and a gabled doorway. */
function academy(S: Shape, p: Place, z0: number, w: number, GOLD: number, STONE: number, H: number) {
  const mid = z0 - 1.2, L = z0 + w / 2, R = z0 - w / 2, x = 0.35, dark = { trim: 0xae7f4c, ring: 0.16, n: 5, lead: 0 }; S.box(x / 2, 9.3, mid, x, 21, 6.6, GOLD, B, 'kb'); S.box(x / 2, H + 0.35, mid, x + 0.5, 1.1, 6.6, GOLD, B); S.box(x / 2, H + 0.95, mid, x + 0.7, 0.16, 6.9, STONE, CUT);
  wall(S, w, -1, 2.3, STONE, M.STONE, 0.12, z0); S.box(0.12, 2.35, z0, 0.26, 0.2, w, STONE, CUT, 'k'); S.box(0.08, H - 0.5, z0, 0.2, 0.3, w, 0xae7f4c, 0, 'k');
  const side = (a: number, b: number, n: number) => { const s = (b - a) / n; for (let j = 0; j < n; j++) { const z = a + s * (j + 0.5); win(S, 0.13, 0.5, z, 1.15, 1.5, { cols: 1, rows: 2, frame: 0x26282a, trim: STONE, lit: j === 1 }); for (const [f, y] of [3.3, 7].entries()) win(S, 0.01, y, z, 1.15, 2.4, { cols: 1, rows: 2, frame: 0x26282a, trim: STONE, head: 0.24, lit: (j + f) % 3 === 0 }); lancet(S, 0.02, 10.8, z, 1.25, 3.2, dark); } const m = n * 2 - (n > 4 ? 2 : 1), t = (b - a) / m; for (let j = 0; j < m; j++) lancet(S, 0.02, 15.1, a + t * (j + 0.5), 0.78, 2.3, dark); S.box(0.06, 14.9, (a + b) / 2, 0.14, 0.18, b - a - 0.4, STONE, CUT, 'k'); };
  side(mid + 3.5, L - 0.4, 4); side(R + 0.5, mid - 3.5, 3);
  for (const z of [-2.1, -0.7, 0.7, 2.1]) { lancet(S, x + 0.02, 15.1, mid + z, 0.85, 2.3, dark); lancet(S, x + 0.02, 10.8, mid + z, 0.95, 3, dark); } for (const z of [-0.65, 0.65]) lancet(S, x + 0.02, 7.6, mid + z, 0.95, 2.5, dark); for (const z of [-2.4, 2.4]) { win(S, x, 7, mid + z, 0.85, 2.4, { cols: 1, rows: 2, frame: 0x26282a, trim: STONE, head: 0.24 }); win(S, x, 3.3, mid + z, 0.85, 2.4, { cols: 1, rows: 2, frame: 0x26282a, trim: STONE, head: 0.24 }); }
  // The doorway: a pointed arch of stone under a steep gable, five steps up.
  S.box(x + 0.3, 1.8, mid, 0.6, 5.6, 3.3, GOLD, B, 'kb'); for (const s of [1, -1]) S.quad([x + 0.62, 4.4, mid + s * 1.75], [x + 0.62, 4.4, mid], [x + 0.62, 7.2, mid], [x + 0.62, 7.2, mid], GOLD, B, true); for (const s of [1, -1]) { S.beam([x + 0.6, 4.4, mid + s * 1.85], [x + 0.6, 7.3, mid], 0.26, STONE, CUT); S.box(x + 0.6, 2.3, mid + s * 1.45, 0.3, 4.4, 0.34, STONE, CUT); }
  lancet(S, x + 0.63, 0.9, mid, 1.75, 4.4, { trim: STONE, ring: 0.3, dark: true, n: 7 }); S.quad([x + 0.66, 0.9, mid + 0.8], [x + 0.66, 0.9, mid - 0.8], [x + 0.66, 3.1, mid - 0.8], [x + 0.66, 3.1, mid + 0.8], 0x7c4d2d, M.BOARDS); S.box(x + 0.7, 2, mid, 0.05, 2.2, 0.06, 0x3a2418); p.bump(0, x + 0.9, mid - 1.7, mid + 1.7, -1, 6);
  for (let j = 0; j < 5; j++) S.box(x + 0.75 + j * 0.3, 0.72 - j * 0.18, mid, 0.34, 0.22, 2.6, STONE, CUT, 'k'); S.box(x + 0.7, 0.2, mid, 0.4, 1.3, 2.6, STONE, CUT, 'kb'); for (const s of [1, -1]) S.beam([x + 0.8, 1.8, mid + s * 1.3], [x + 2.1, 1, mid + s * 1.3], 0.06, 0x24282a);
}
/** The newer one: groups of three between flat piers, round heads in the top row, a stone line under it. */
function corner(S: Shape, p: Place, z0: number, w: number, n: number, STONE: number, H: number, door: boolean) {
  wall(S, w, -1, 2.6, 0xc9b890, B, 0.08, z0); S.box(0.1, 2.55, z0, 0.22, 0.24, w, STONE, CUT, 'k'); S.box(0.12, 14.45, z0, 0.26, 0.3, w, STONE, CUT, 'k'); S.box(0.16, H - 0.9, z0, 0.36, 0.34, w, STONE, CUT, 'k');
  const s = w / n, ew = Math.min(1.08, (s - 1.5) / 3); for (let j = 0; j < n; j++) {
    const z = z0 + w / 2 - s * (j + 0.5), way = door && j === n - 2; if (!way) { group(S, z, 0.55, 3, ew, 1.5, { trim: STONE, x: 0.08, seed: j }); group(S, z, 3.3, 3, ew, 2.5, { trim: STONE, seed: j + 9 }); }
    for (const y of [7, 10.75]) group(S, z, y, 3, ew, 2.6, { trim: STONE, rows: 3, seed: j + y }); for (const e of [-1, 0, 1]) win(S, 0.01, 15.05, z + e * (ew + 0.22), ew, 2.55, { arch: true, cols: 1, rows: 2, frame: 0x2a2a2c, trim: STONE, sill: false, surround: 0.1, lit: rnd(j + e) > 0.5 }); S.box(0.06, 14.95, z, 0.16, 0.2, ew * 3 + 0.8, STONE, CUT, 'k');
    if (way) { S.box(0.3, 2, z, 0.6, 6.4, 4, STONE, CUT, 'kb'); arcade(S, 0.62, z - 2, z + 2, -0.6, 5.2, 0.3, [[z, 1.05]], 2.3, STONE, CUT, 0xc4b591); S.quad([0.5, -0.6, z + 1.05], [0.5, -0.6, z - 1.05], [0.5, 3.4, z - 1.05], [0.5, 3.4, z + 1.05], 0x4a3324); win(S, 0.52, 0.2, z, 1.7, 2.2, { cols: 2, rows: 3, frame: 0x7c4d2d, sill: false, lit: true }); S.box(0.7, 5.3, z, 1.1, 0.24, 4.4, STONE, CUT); p.bump(0, 0.7, z - 2, z + 2, -1, 5); }
  }
}
/** The plain hall beside it: tan brick, hardly a window. */
export function montessoriGym(k: Kit) {
  house(k, { ring: GYM, y: 5.1, h: 12.6, wall: 0x7a604f, side: 0x7a604f, to: ALL, parapet: 0.2, coping: 0xe6e5de }, (S, l, i, p) => {
    wall(S, l, -1, 12.6, 0x7a604f); band(S, l, 12.2, 0.2, 0.08, 0x64503f, 0); band(S, l, -0.3, 0.9, 0.08, 0xb9ad95); S.box(0.6, 12.85, 0, 1.9, 0.34, l + 2.6, 0xe6e5de, 0); // the pale roof stands out on ribs over a strip of glass, before the wall blocks of brick, each lower than the last (street camera, 2016)
    if (l < 10) return; { const m = Math.round(l / 1.6); S.box(0.04, 11.7, 0, 0.06, 1.05, l - 0.8, 0x46555c, M.GLASS, 'k'); for (let j = 0; j <= m; j++) S.box(0.5, 12.2, -l / 2 + 0.4 + ((l - 0.8) * j) / m, 0.9, 0.9, 0.12, 0xb9bcb8, 0, 'k'); }
    if (i === 3) { for (const [a, b, h] of [[0.02, 0.32, 9.2], [0.36, 0.62, 7.6], [0.66, 0.97, 6.2]] as const) { const z = l / 2 - (l * (a + b)) / 2, w = l * (b - a); S.box(0.25, h / 2 - 0.4, z, 0.5, h + 0.8, w, 0x8a705d, B, 'b'); S.box(0.28, h + 0.06, z, 0.64, 0.14, w + 0.12, 0xe6e5de, 0); } p.board(9.6, 0.7, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'NEAR NORTH MONTESSORI SCHOOL', W / 2, H / 2, W * 0.95, H * 0.72, '#f2eee2', { weight: 700 }); }, 0.52, 5.2, l / 2 - l * 0.17, { on: true, cut: true, px: 48 }); return; }
    const n = Math.floor(l / 6); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; if (i !== 3 || j < 1) group(S, z, 8.6, 3, 1.1, 2, { trim: 0xd8cdb2, seed: j + i }); if (i !== 3) group(S, z, 1.6, 3, 1.1, 2, { trim: 0xd8cdb2, seed: j }); }
  });
}

/* ---- Rowe Middle School, 1420 W Augusta ---- */
export const ROWE: XZ[] = [[-1160.63, 2215.52], [-1160.23, 2233.93], [-1093.43, 2232.5], [-1093.87, 2212.14], [-1104.58, 2212.37], [-1104.75, 2204.87], [-1141.14, 2205.67], [-1140.94, 2215.1]];
/** 2015 to 2017, by Wheeler Kearns: a long low schoolhouse of brown brick with dark metal over it, a hall two storeys high behind a screen of black slats, and a wing with
 *  tall windows and panels of dark metal set side by side at random. */
export function roweMiddle(k: Kit) {
  const BROWN = 0x7b5549, METAL = 0x3b3a3a, SLAT = 0x2b2b2d, H = 8.5, low = 4.3, m = -1116.4; // where the high part begins, in world metres
  const LOW: XZ[] = [ROWE[0], ROWE[1], [m, 2232.99], [m, 2205.13], ROWE[6], ROWE[7]], HIGH: XZ[] = [[m, 2205.13], [m, 2232.99], ROWE[2], ROWE[3], ROWE[4], ROWE[5]];
  house(k, { ring: LOW, y: 5.3, h: low, wall: METAL, side: METAL, code: 0, to: ALL, parapet: 0.5, coping: METAL }, (S, l, i) => { if (i === 2) return; wall(S, l, -1, 2.9, BROWN); S.box(0.04, 3.6, 0, 0.08, 1.4, l, METAL, 0, 'k'); if (l < 6) return; const n = Math.floor(l / 5.4); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; group(S, z, 0.75, 3, 1.1, 2.1, { trim: METAL, frame: SLAT, seed: j }); S.box(0.05, 1.8, z + 2.15, 0.1, 2.2, 0.7, METAL, 0, 'k'); } });
  house(k, { ring: HIGH, y: 5.3, h: H, wall: BROWN, side: BROWN, to: ALL, parapet: 0.6, coping: METAL }, (S, l, i, p) => {
    wall(S, l, -1, H, BROWN); if (i !== 1) { if (l > 9) { const n = Math.floor(l / 4.5); for (let j = 0; j < n; j++) for (const y of [1, 5]) win(S, 0.01, y, -l / 2 + (l * (j + 0.5)) / n, 1.8, 2.3, { cols: 2, rows: 1, frame: SLAT, trim: METAL, lit: (j + y) % 3 === 0 }); } return; }
    // From the left: the hall behind its screen, then the wing.
    const L = l / 2, w = 10; S.box(0.05, 6.6, L - 1.1, 0.5, 5.2, 2.2, METAL, 0, 'k'); win(S, 0.31, 4.9, L - 1.1, 1.2, 3.4, { cols: 1, rows: 3, frame: SLAT, trim: METAL, lit: true }); S.quad([0.03, 0, L - 2.2], [0.03, 0, L - w], [0.03, 3.2, L - w], [0.03, 3.2, L - 2.2], 0x5c6a70, M.WINDOW); S.quad([0.03, 3.2, L - 2.2], [0.03, 3.2, L - w], [0.03, 9.4, L - w], [0.03, 9.4, L - 2.2], 0x4d5a60, M.WINDOW);
    const a = L - w, b = L - 2.2, X = 1.25, T = 9.6; for (let j = 0; j <= 6; j++) S.box(0.06, 4.7, a + ((b - a) * j) / 6, 0.1, 9.4, 0.08, SLAT, 0, 'ktb'); S.box(0.06, 3.2, (a + b) / 2, 0.14, 0.18, b - a, SLAT, 0, 'k');
    for (let y = 3.1; y < 8.1; y += 0.24) S.box(X, y, (a + b) / 2, 0.1, 0.09, b - a, SLAT, 0, 'lr'); for (let j = 0; j <= 7; j++) S.box(X + 0.02, 6.35, a + ((b - a) * j) / 7, 0.08, 6.5, 0.07, SLAT, 0, 'tb'); S.box(X + 0.01, T, (a + b) / 2, 0.14, 0.14, b - a, SLAT); S.box(X + 0.01, 3, (a + b) / 2, 0.16, 0.16, b - a, SLAT); for (const y of [3, T]) for (const q of [a, (a + b) / 2, b]) S.box(X / 2, y, q, X, 0.1, 0.1, SLAT, 0, 'k');
    S.beam([0.5, 0, a + 1.4], [X, 3, (a + b) / 2], 0.16, SLAT); S.beam([0.5, 0, b - 1], [X, 3, (a + b) / 2], 0.16, SLAT); S.box(0.35, 1.6, a + 0.35, 0.7, 5, 0.8, BROWN, B, 'kb'); win(S, 0.05, 0.05, a + 1.75, 1.5, 2.5, { cols: 2, rows: 1, frame: 0x1f2022, sill: false, lit: true });
    p.board(3.4, 1.25, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'ROWE', W * 0.5, h * 0.33, W * 0.6, h * 0.56, '#ffffff', { weight: 800 }); write(c, 'MIDDLE SCHOOL', W * 0.5, h * 0.8, W, h * 0.32, '#ffffff', { weight: 800 }); }, X + 0.14, 4.15, a + 1.75, { on: true, cut: true, px: 60 });
    // Wing: narrow windows, panes and metal over one another, no two rows alike.
    let q = a - 0.7; const cols: [number, number][] = [[1.15, 1], [1.9, 2], [1.15, 0], [1.6, 2], [0.9, 1], [1.9, 2]]; for (const [cw, kind] of cols) { if (q - cw < -L + 0.4) break; const c = q - cw / 2, g = kind === 1; for (const [y, h, open] of [[0.35, 1.9, true], [2.3, 1.35, false], [4.7, 2.5, kind !== 0], [7.2, 1.1, false]] as const) if (open) win(S, 0.02, y, c, cw, h, { cols: cw > 1.4 ? 2 : 1, rows: 1, frame: SLAT, trim: METAL, sill: false, lit: g }); else S.box(0.05, y + h / 2, c, 0.1, h, cw, METAL, 0, 'k'); if (kind === 0) S.box(0.05, 5.95, c, 0.1, 2.5, cw, METAL, 0, 'k'); q -= cw + 0.75; }
  });
}

/* ---- St. Stanislaus Kostka School, 1255 N Noble, closed since June 2026 ---- */
export const KOSTKA: XZ[] = [[-1040.06, 1652.07], [-1039.61, 1671.58], [-969.19, 1670.16], [-969.83, 1636.63], [-995.74, 1637.18], [-996.04, 1617.37], [-1013.26, 1617.69], [-1012.62, 1651.53]];
/** 1959, by Belli and Belli: a slab of tan brick and pale metal windows that stands on red columns at Noble Street, so that one walks through under it. */
export function kostkaSchool(k: Kit) {
  const TAN = 0xc4aa80, RIM = 0xd8d6cc, PALE = 0xc9cdca, GREEN = 0x53645f, RED = 0xb5282c, H = 17, U = 3.7, FL = 3.3, S0 = 20; // U: underside of the slab, S0: how far it is open below
  // Slab along Evergreen, in the frame of its corner at Noble Street: u to the east, v to the south.
  const p = k.at(-1040.06, 1652.07, 0.0202, 5.1), D = p.draw, L = 70.4, W = 19.5, slab: XZ[] = [[0, 0], [0, W], [L, W], [L, 0]], E2: XZ[] = [[44.6, -14.7], [44.6, 0], [L, 0], [L, -14.7]], N2: XZ[] = [[27.4, -34], [27.4, 0], [44.6, 0], [44.6, -34]];
  p.block(slab, U, H - 0.5); p.block([[S0, 0.6], [S0, W - 0.6], [L, W - 0.6], [L, 0.6]], -1, U); flat(D, slab, H - 0.45, 0x9d978b, CUT); { const r = slab.map(([u, v]): XZ => [u, v]); D.quad([0, U, 0], [L, U, 0], [L, U, W], [0, U, W], RIM, CUT); void r; }
  const strip = (l: number, z0: number, z1: number, y0: number, y1: number, rows: number, solid = false) => { const n = Math.max(1, Math.round((z1 - z0) / 1.15)), w = (z1 - z0) / n; for (let j = 0; j < n; j++) for (let r = 0; r < rows; r++) { const a = y0 + ((y1 - y0) * r) / rows, b = y0 + ((y1 - y0) * (r + 1)) / rows, lit = rnd(j * 3 + r + y0) > 0.72, panel = solid && r === 0; D.quad([0.06, a, z0 + w * (j + 1)], [0.06, a, z0 + w * j], [0.06, b, z0 + w * j], [0.06, b, z0 + w * (j + 1)], panel ? GREEN : rnd(j + r * 7) > 0.6 ? 0x5f7480 : 0x4c5f6b, panel ? M.GLOSS : lit ? M.WINDOW : M.GLASS); } for (let j = 0; j <= n; j++) D.quad([0.12, y0, z0 + w * j + 0.045], [0.12, y0, z0 + w * j - 0.045], [0.12, y1, z0 + w * j - 0.045], [0.12, y1, z0 + w * j + 0.045], PALE); for (let r = 0; r <= rows; r++) { const y = y0 + ((y1 - y0) * r) / rows; D.quad([0.13, y - 0.05, z1], [0.13, y - 0.05, z0], [0.13, y + 0.05, z0], [0.13, y + 0.05, z1], PALE); } void l; };
  // South side, z from the left (Noble Street) to the right: glass at the corner, a blank panel over a band of windows, a strip of glass over the stairs, long bands beyond.
  const long = (v: number, a: number, west: 1 | -1) => { p.frame(L / 2, 0, v, a); wall(D, L, U, H, TAN); const z = (u: number) => west * (L / 2 - u), span = (u0: number, u1: number, y0: number, y1: number, rows: number, solid = false) => strip(L, Math.min(z(u0), z(u1)), Math.max(z(u0), z(u1)), y0, y1, rows, solid);
    span(0.1, 3.2, U + 0.1, H - 0.4, 9); span(3.2, L, U + 0.1, U + FL + 0.2, 3, true); span(3.2, 14.5, U + FL + 1.2, U + FL * 2 + 0.5, 2); span(14.5, 18.8, U + FL + 0.2, H - 0.4, 6); for (const f of [1, 2, 3]) { span(18.8, 48, U + FL * f + 1.2, U + FL * (f + 1) + (f === 3 ? -0.4 : 0.3), 2); span(52.5, L, U + FL * f + 1.2, U + FL * (f + 1) + (f === 3 ? -0.4 : 0.3), 2); } span(48, 52.5, U + FL + 0.2, H - 0.4, 6); span(3.2, 14.5, H - 1.1, H - 0.4, 1);
    D.box(0.35, H, 0, 1.2, 0.3, L + 1.2, RIM); D.box(0.1, U, 0, 0.3, 0.36, L, RIM); };
  long(W, -Math.PI / 2, 1); long(0, Math.PI / 2, -1);
  p.frame(0, 0, W / 2, Math.PI); wall(D, W, U, H, TAN); strip(W, -W / 2, -W / 2 + 0, 0, 0, 1); D.box(0.35, H, 0, 1.2, 0.3, W + 1.2, RIM); D.box(0.1, U, 0, 0.3, 0.36, W, RIM); for (const s of [1, -1]) strip(W, s > 0 ? W / 2 - 2.4 : -W / 2, s > 0 ? W / 2 : -W / 2 + 2.4, U + 0.1, H - 0.4, 9);
  // The school closed in June 2026, the parish keeps the house: its own name stays on the wall, the word school does not.
  p.board(6.4, 0.95, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'St. Stanislaus Kostka', w / 2, h / 2, w, h * 0.9, '#f4f1e8', { font: SERIF, italic: true }); }, 0.05, 5.95, 2.6, { on: true, cut: true, px: 60 }); letters(p, '1255', 0.05, 5.9, -5.6, 1.4, 0.7, '#f4f1e8');
  p.frame(L, 0, W / 2, 0); wall(D, W, -1, H, TAN); D.box(0.35, H, 0, 1.2, 0.3, W + 1.2, RIM);
  // Below: red columns, a floor, the glazed ground floor set back.
  p.frame(); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const q = (a: number, b: number) => { const u = (S0 * a) / 8, v = (W * b) / 8; return [u, p.under(u, v) + 0.035, v]; }; D.quad(q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), q(i, j), 0xa9a498, M.TILE); }
  for (const u of [1.2, 7.4, 13.6, 19.4]) for (const v of [1.4, W - 1.4]) { D.box(u, U / 2 - 0.3, v, 0.55, U + 0.6, 0.55, RED, 0, 'tb'); p.block([[u - 0.28, v - 0.28], [u + 0.28, v - 0.28], [u + 0.28, v + 0.28], [u - 0.28, v + 0.28]], -1, U); }
  p.frame(S0, 0, W / 2, Math.PI); wall(D, W - 1.2, -1, U, 0x4b4a47); strip(W, -6, 6, 0.1, 3, 2); p.frame((S0 + L) / 2, 0, W - 0.6, -Math.PI / 2); wall(D, L - S0, -1, U, 0x6b665c); strip(L, -(L - S0) / 2 + 1, (L - S0) / 2 - 1, 0.7, 3.2, 2); p.frame((S0 + L) / 2, 0, 0.6, Math.PI / 2); wall(D, L - S0, -1, U, 0x6b665c); p.frame();
  // The lower wings to the north: classrooms, and the hall whose glass looks to Noble Street.
  const wing = (R: XZ[], h: number, glass: number[]) => { p.block(R, -1, h); flat(D, R, h - 0.3, 0x9d978b, CUT); R.forEach((q, i) => { const r = R[(i + 1) % 4], l = Math.hypot(r[0] - q[0], r[1] - q[1]); p.frame((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, Math.atan2(-(r[0] - q[0]), -(r[1] - q[1]))); wall(D, l, -1, h, TAN); if (glass.includes(i)) { strip(l, -l / 2 + 0.6, l / 2 - 0.6, 1, 3.2, 2); if (h > 5.5) strip(l, -l / 2 + 0.6, l / 2 - 0.6, 4.2, h - 0.6, 2); } D.box(0.2, h, 0, 0.9, 0.24, l + 0.8, RIM); }); p.frame(); };
  wing(E2, 7.4, [2, 3]); wing(N2, 7, [0, 2, 3]);
}

/* ---- Rowe Elementary, 1424 N Cleaver, built in 1906 as the Kosciuszko School ---- */
export const ROWE_OLD: XZ[] = [[-1249.61, 1346.06], [-1249.32, 1366.63], [-1237.28, 1366.42], [-1237.26, 1365.05], [-1224, 1364.85], [-1223.62, 1392.44], [-1201.06, 1392], [-1201.13, 1381.95], [-1199.61, 1381.96], [-1199.7, 1374.5], [-1201.37, 1374.48], [-1202.14, 1336.22], [-1200.77, 1336.23], [-1200.87, 1329.83], [-1202.23, 1329.81], [-1202.46, 1319.15], [-1224.71, 1319.58], [-1224.17, 1347.02], [-1237.89, 1347.21], [-1237.87, 1345.99]];
/** By Dwight Perkins: brown brick between tall piers with caps of stone, dark panels between the windows, a parapet that steps up and down, and a gabled porch with a low arch. */
export function roweOld(k: Kit) {
  const BROWN = 0x92604f, STONE = 0xd0c8b4, PANEL = 0x55585c, FRAME = 0x4a4d50, H = 17;
  house(k, { ring: ROWE_OLD, y: 5.4, h: H, wall: BROWN, side: BROWN, to: ALL, parapet: 1, coping: STONE }, (S, l, i, p) => {
    wall(S, l, -1, H, BROWN); band(S, l, 3.45, 0.2, 0.1, STONE); band(S, l, -0.3, 0.55, 0.08, STONE); if (l < 3) return;
    const front = i === 10, half = l / 2, door = front ? 3.4 : 0, spans: [number, number][] = front ? [[door, half], [-half, -door]] : [[-half, half]];
    for (const [a, b] of spans) {
      const n = Math.max(1, Math.round((b - a) / 7.6)), s = (b - a) / n; for (let j = 0; j < n; j++) bay(S, a + s * (j + 0.5), s, i * 5 + j, i < 6 || i > 14);
      for (let j = 0; j <= n; j++) { const z = a + s * j; S.box(0.24, 6, z, 0.48, 13.4, 0.95, BROWN, B, 'kb'); S.box(0.27, 12.75, z, 0.6, 0.35, 1.1, STONE, CUT, 'k'); S.box(0.15, 14.4, z, 0.3, 3.2, 0.95, BROWN, B, 'kb'); S.box(0.17, 16.05, z, 0.42, 0.32, 1.1, STONE, CUT, 'k'); S.box(-0.05, H + 0.35, z, 0.5, 0.8, 1.5, BROWN, B, 'b'); S.box(-0.05, H + 0.8, z, 0.62, 0.18, 1.7, STONE, CUT); }
    }
    if (front) porch(S, p, BROWN, STONE);
  });
  /** One bay: two pairs of sashes on every floor, small windows of the basement under them. */
  function bay(S: Shape, z: number, s: number, seed: number, flat: boolean) {
    const w = Math.min(3, (s - 1.5) / 2), off = w / 2 + 0.14; for (const e of [off, -off]) { S.box(0.03, 7.6, z + e, 0.06, 1.15, w, PANEL, 0, 'k'); for (const [f, y] of [4.15, 8.2, 12.05].entries()) group(S, z + e, y, 2, w / 2 - 0.11, 2.75, { trim: f === 1 ? PANEL : STONE, frame: FRAME, flat, seed: seed + f * 3 + e }); group(S, z + e, 0.9, 2, 1, 1.6, { gap: w * 0.5 - 1, mull: BROWN, frame: FRAME, trim: BROWN, flat: true, seed: seed + e }); }
    S.box(0.08, 14.95, z, 0.18, 0.28, s - 0.9, STONE, CUT, 'k'); S.box(0.08, 11.2, z, 0.18, 0.24, s - 0.9, STONE, CUT, 'k');
  }
}
function porch(S: Shape, p: Place, BROWN: number, STONE: number) {
  const d = 3.4, w = 3.35, e = 8.6, x = d; p.bump(0, d, 1.95, w + 0.7, -1, e); p.bump(0, d, -w - 0.7, -1.95, -1, e); p.bump(0, d, -w, w, 6.6, e + 1.4); p.bump(0, 1.4, -w, w, -1, 6);
  // The wall with its low arch: jambs, the brick over them, and the gable with raised shoulders.
  const spring = 5.1, r = 1.9, N = 10, top = (t: number) => spring + 1.15 * Math.pow(1 - Math.min(1, Math.abs(t)), 0.55); for (const s of [1, -1]) { S.quad([x, -1, s > 0 ? w : -r], [x, -1, s > 0 ? r : -w], [x, spring, s > 0 ? r : -w], [x, spring, s > 0 ? w : -r], BROWN, B); S.quad([0, -1, s * w], [x, -1, s * w], [x, e, s * w], [0, e, s * w], BROWN, B, true); S.quad([1.3, -1, s * r], [x, -1, s * r], [x, spring, s * r], [1.3, spring, s * r], STONE, CUT, true); S.quad([x, spring, s > 0 ? w : -r], [x, spring, s > 0 ? r : -w], [x, e, s > 0 ? r : -w], [x, e, s > 0 ? w : -r], BROWN, B); }
  for (let j = 0; j < N; j++) { const a = -1 + (2 * j) / N, b = a + 2 / N; S.quad([x, top(b), b * r], [x, top(a), a * r], [x, e, a * r], [x, e, b * r], BROWN, B); S.quad([1.3, top(a), a * r], [x, top(a), a * r], [x, top(b), b * r], [1.3, top(b), b * r], STONE, CUT, true); S.quad([x + 0.08, top(b), b * r], [x + 0.08, top(a), a * r], [x + 0.08, top(a) + 0.42, a * (r + 0.4)], [x + 0.08, top(b) + 0.42, b * (r + 0.4)], STONE, CUT, true); } for (const s of [1, -1]) S.box(x + 0.04, spring / 2, s * (r + 0.2), 0.12, spring + 0.9, 0.42, STONE, CUT, 'k');
  const g: [number, number][] = [[w, e], [w, e + 0.35], [w - 0.7, e + 0.35], [1.6, e + 1.05], [0.5, e + 1.75], [0, e + 1.75]]; for (const s of [1, -1]) for (let j = 1; j + 1 < g.length; j++) { const [a, b] = [g[j], g[j + 1]]; S.quad([x, e, s * a[0]], [x, e, s * b[0]], [x, b[1], s * b[0]], [x, a[1], s * a[0]], BROWN, B, true); S.quad([0, a[1], s * a[0]], [x + 0.2, a[1], s * a[0]], [x + 0.2, b[1], s * b[0]], [0, b[1], s * b[0]], STONE, CUT, true); S.quad([x + 0.2, a[1] - 0.26, s * a[0]], [x + 0.2, a[1], s * a[0]], [x + 0.2, b[1], s * b[0]], [x + 0.2, b[1] - 0.26, s * b[0]], STONE, CUT, true); }
  S.box(x + 0.08, 7.65, 0, 0.18, 0.2, 5, STONE, CUT, 'k'); S.ball(x + 0.02, 8.95, 0, 0.1, 0.55, 0.55, 12, 0xb4543a); S.ball(x + 0.05, 8.95, 0, 0.1, 0.38, 0.38, 10, 0xd8b48a);
  for (const s of [1, -1]) { S.box(x - 0.25, 2.6, s * (w + 0.35), 1.1, 7.2, 0.8, BROWN, B, 'kb'); S.box(x - 0.25, 6.3, s * (w + 0.35), 1.3, 0.34, 1, STONE, CUT); S.box(x + 0.2, 1, s * (w + 0.35), 0.8, 4, 1, BROWN, B, 'kb'); S.box(x + 0.2, 3.1, s * (w + 0.35), 1, 0.3, 1.2, STONE, CUT); }
  S.quad([1.3, -0.5, r], [1.3, -0.5, -r], [1.3, 6.4, -r], [1.3, 6.4, r], 0x3a3f45, M.GLASS); for (const z of [-1.2, 0, 1.2]) { S.box(1.36, 1.15, z, 0.08, 2.3, 1.08, 0x4b5666); S.box(1.41, 1.6, z, 0.02, 0.9, 0.34, 0x20262b, M.GLASS); } S.box(1.4, 2.4, 0, 0.2, 0.2, r * 2, 0x4b5666); for (const z of [-0.65, 0.65]) S.box(1.4, 4.4, z, 0.12, 3.6, 0.1, 0x4b5666);
  S.box(x - 0.3, 3.35, 0, 0.12, 0.95, r * 2, 0xb0472f); p.board(3.5, 0.6, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'Rowe Elementary School', W / 2, h / 2, W * 0.96, h * 0.7, '#f4efe2', { weight: 700 }); }, x - 0.22, 3.4, 0, { on: true, cut: true, px: 60 }); letters(p, '1424', x - 0.7, 2.75, 0, 0.9, 0.34, '#e8e2d0');
  for (const z of [-3.9, 3.9]) { S.cyl(x + 1.6, z, -0.1, 0.65, 0.4, 0.55, 10, 0x2e3134); S.ball(x + 1.6, 0.9, z, 0.6, 0.4, 0.6, 7, 0x4f8a43, M.FOLIAGE); p.bump(x + 1.2, x + 2, z - 0.4, z + 0.4, -1, 0.7); }
}

/* ---- The old Holy Trinity School, 1125 N Cleaver ---- */
export const GRADE: XZ[] = [[-1136.08, 1902.62], [-1135.11, 1952.77], [-1122.31, 1952.56], [-1122.3, 1950.89], [-1119.55, 1950.76], [-1119.53, 1947.56], [-1114.04, 1947.45], [-1114.24, 1934.04], [-1100.22, 1933.85], [-1100.31, 1925.92], [-1097.56, 1925.94], [-1097.98, 1901.86]];
/** Dark brown brick, three rows of windows in fours between flat piers over a blank foot; the walls to the south and north are bare pale brick with one column of windows. */
export function gradeSchool(k: Kit) {
  const BROWN = 0x7a4c41, PALE = 0xb3a184, STONE = 0xcfc4ad, FRAME = 0x3c4144, H = 15.6; house(k, { ring: GRADE, y: 5.15, h: H, wall: BROWN, side: PALE, to: ALL, parapet: 0.9, coping: STONE }, (S, l, i) => {
    const front = i === 0 || i === 6 || i === 10, c = front ? BROWN : PALE; wall(S, l, -1, H, c); band(S, l, -0.3, 0.6, 0.08, STONE); if (l < 5) return;
    if (!front) { for (const y of [3.7, 7.5, 11.2]) group(S, l / 2 - 4, y, 2, 1, 2.2, { trim: BROWN, frame: FRAME, seed: y + i }); if (i === 11) for (const y of [3.7, 7.5, 11.2]) group(S, -l / 2 + 5, y, 2, 1, 2.2, { trim: BROWN, frame: FRAME, seed: y + 3 }); return; }
    const n = Math.max(1, Math.round((l - 1) / 5.6)), s = (l - 1) / n; for (let j = 0; j < n; j++) { const z = l / 2 - 0.5 - s * (j + 0.5), way = i === 0 && j === Math.floor(n / 2); for (const y of [3.7, 7.5, 11.2]) group(S, z, y, 4, 1, 2.5, { trim: STONE, frame: FRAME, gap: 0.12, seed: j * 3 + y }); for (const y of [6.75, 10.45]) S.box(0.05, y, z, 0.1, 0.16, s - 1, STONE, CUT, 'k');
      if (way) { S.box(0.15, 1.4, z, 0.3, 3.4, 3.2, STONE, CUT, 'k'); win(S, 0.31, 0.1, z, 2, 2.5, { cols: 2, rows: 2, frame: 0x4a3328, sill: false, lit: true }); } }
    for (let j = 0; j <= n; j++) { const z = l / 2 - 0.5 - s * j; S.box(0.12, 7.6, z, 0.24, 15, 0.7, BROWN, B, 'kb'); S.box(0.14, 14.6, z, 0.32, 0.4, 0.8, STONE, CUT, 'k'); } band(S, l, 14.3, 0.18, 0.1, STONE);
  });
}
