import { M } from '../../game/art';
import { cornice, win } from '../exteriors/facade';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { along, own, skin } from '../exteriors/house';
import { strip } from '../exteriors/masonry';
import type { XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';
import { lamps } from './parts';
import { B, CUT, G, carved, classroom, ionic, key, leaves, tip, verge, wall } from './lakevieweast-kit';

const WHITE = 0xe9e3d3, TAN = 0xb5a286, CLAY = 0x9a4b38, GREY = 0xbdb3a0, NAVY = 0x23293a;
/** Small lozenges of dark brick, row by row, every other row between the last. */
function lozenges(D: Place['draw'], x: number, z0: number, z1: number, y0: number, y1: number) { let k = 0; for (let y = y0; y <= y1; y += 1.05, k++) for (let z = z0 + (k % 2 ? 1.05 : 0.2); z < z1 - 0.1; z += 1.7) D.quad([x, y - 0.16, z], [x, y, z - 0.3], [x, y + 0.16, z], [x, y, z + 0.3], CLAY); }

/** Inter-American Magnet School, once Le Moyne School, after photos: the assembly hall toward Waveland Avenue behind four Ionic columns in a frame of white
 *  terra cotta, a red meander round it, blank wings with lozenges in the brick, and a columned porch on Fremont Street. */
export function interAmerican(k: Kit) {
  const p = k.wall(-97.73, -3204.82, -133.78, -3204.11), D = p.draw, T = 1.3, W = 18.03, TOP = 16.1;
  for (const s of [1, -1]) p.box(T / 2, 7.2, s * (W - 2.55), T, 16, 5.1, TAN, B, 'kb'); D.box(T / 2, 13.2, 0, T, 5.2, 26, TAN, B, 'k');
  // The white frame, the wall in its shade, and what is between the columns.
  for (const s of [1, -1]) p.box(T / 2 + 0.06, 5.3, s * 11.9, T + 0.12, 11.6, 2, WHITE, CUT, 'kb'); D.box(T / 2 + 0.06, 10.75, 0, T + 0.12, 1.5, 25.8, WHITE, CUT, 'k'); D.box(T / 2 + 0.12, 10.02, 0, T, 0.16, 21.9, 0xcfc6b2, 0, 'k');
  for (const s of [1, -1]) D.disc(T + 0.15, 10.75, s * 11.9, 0.42, 12, 0xd6cdb8); for (let i = -4; i <= 4; i++) D.disc(T + 0.15, 10.8, i * 2.6, 0.3, 10, 0xd6cdb8);
  wall(D, 0.06, -10.9, 10.9, 0, 10, GREY, CUT); p.box(1.35, 0.1, 0, 2.7, 0.5, 21.8, 0xc9c1b0, CUT, 'b'); D.box(2.95, 0, 0, 0.5, 0.34, 21.8, 0xc9c1b0, CUT, 'b');
  for (let i = -2; i <= 2; i++) {
    const z = i * 4.36; for (const s of [1, -1]) win(D, 0.06, 4.25, z + s * 0.72, 1.18, 4.9, { cols: 2, rows: 5, frame: 0xe4ded0, sill: false, trim: WHITE, lit: rnd(i * 3 + s) > 0.5, glass: 0x3b4b55 }); D.box(0.12, 9.45, z, 0.16, 0.5, 2.9, WHITE, CUT, 'k'); D.box(0.12, 3.95, z, 0.2, 0.3, 3, WHITE, CUT, 'k');
    if (i) leaves(D, 0.1, 0.36, z, 2, 2.35, 2, NAVY, 0.55); else { strip(D, 0.1, z - 1.1, z + 1.1, 0.5, 3.4, 0x9d978a, M.LOUVER); D.box(0.14, 3.45, z, 0.1, 0.1, 2.4, WHITE, 0, 'k'); }
    if (i) { D.box(0.3, 3.5, z, 0.34, 0.16, 0.3, 0x24282a, G); D.box(0.32, 3.34, z, 0.22, 0.18, 0.22, 0xffe2a6, M.LAMP); }
  }
  for (const z of [-6.54, -2.18, 2.18, 6.54]) ionic(p, 0.95, z, 0.34, 9.95, 0.6, 0xb9ae9b, 1);
  // The meander: along the top, down both sides of the tall windows at the ends.
  const h = 0.84, X = T + 0.03, u = (h * 8) / 7; key(D, X, 11.95, 17.3, h, Math.round(34.6 / u), CLAY);
  for (const s of [1, -1]) {
    for (const z of [13.1, 17.05]) key(D, X, 0.95, s * z - (s > 0 ? 0 : h) + (s > 0 ? 0 : 0.1), z > 14 ? 0.72 : 0.72, 13, CLAY, true);
    const c = s * 15.4; win(D, X, 5.3, c, 1.5, 4.6, { cols: 2, rows: 5, frame: 0xe4ded0, trim: WHITE, surround: 0.2, sill: false, lit: s > 0 }); win(D, X, 10.1, c, 1.5, 1.2, { cols: 2, rows: 1, frame: 0xe4ded0, trim: WHITE, surround: 0.2, sill: false }); win(D, X, 1.3, c, 1.6, 2.2, { cols: 2, rows: 2, frame: 0xe4ded0, trim: WHITE, head: 0.2, lit: true });
    D.box(T + 0.05, 4.5, s * 15.45, 0.14, 0.5, 5.1, WHITE, CUT, 'k'); D.box(T + 0.05, 0.35, s * 15.45, 0.14, 1.1, 5.1, 0xd2cab8, CUT, 'k');
  }
  p.board(19, 0.8, carved('LE MOYNE PUBLIC SCHOOL', '#ddd6c5'), T + 0.05, 13.75, 0, { px: 50 }); for (const s of [1, -1]) { D.box(T + 0.04, 13.75, s * 10.6, 0.08, 0.8, 0.8, CLAY, 0, 'k'); D.box(T + 0.06, 13.75, s * 10.6, 0.1, 0.36, 0.36, WHITE, 0, 'k'); }
  cornice(D, T, 14.7, 0, 36.2, 0.75, 1.4, WHITE, { step: 0.62, code: CUT, ends: 0.3 }); D.box(-4, TOP - 0.15, 0, 10.6, 0.5, 36, 0xb3aea4, CUT, 'b');
  // Wings without windows upstairs.
  for (const [a, b, c, d] of [[-88.72, -3204.03, -97.71, -3203.84], [-133.75, -3203.08, -141.89, -3202.91]]) {
    const q = k.wall(a, b, c, d), E = q.draw, l = Math.hypot(c - a, d - b); wall(E, 0.07, -l / 2, l / 2, -0.4, 15.2, TAN); lozenges(E, 0.09, -l / 2 + 0.4, l / 2 - 0.4, 5.9, 13.2); E.box(0.1, 4.5, 0, 0.18, 0.55, l + 0.1, WHITE, CUT, 'k'); E.box(0.1, 0.3, 0, 0.18, 1.2, l + 0.1, 0xd2cab8, CUT, 'k');
    for (const z of [-1.7, 1.7]) win(E, 0.07, 1.35, z, 2.2, 2.3, { cols: 2, rows: 2, frame: 0xe4ded0, trim: WHITE, head: 0.2, lit: z > 0 }); for (let i = 0; i < l / 0.7 - 1; i++) E.box(0.1, 14.3, -l / 2 + 0.5 + i * 0.7, 0.06, 0.5, 0.36, i % 2 ? CLAY : WHITE, 0, 'k'); E.box(0.12, 13.9, 0, 0.18, 0.16, l + 0.1, WHITE, 0, 'k'); E.box(0.2, 14.9, 0, 0.4, 0.4, l + 0.2, WHITE, CUT, 'k');
  }
  // The porch on Fremont Street: two pairs of columns, a flat roof with a parapet, steps.
  const q = k.wall(-140.19, -3191.81, -139.43, -3149.81), E = q.draw, y = 0.75; q.box(1.6, y / 2 - 0.2, 0, 3.2, y + 0.4, 6.6, 0xc9c1b0, CUT, 'b'); q.floor(0, -3.3, 3.2, 3.3, y, 0xc9c1b0, CUT); for (let i = 0; i < 3; i++) q.box(3.4 + i * 0.32, (y - 0.19 * (i + 1)) / 2 - 0.2, 0, 0.36, y - 0.19 * (i + 1) + 0.4, 4.4, 0xc9c1b0, CUT, 'b');
  for (const s of [1, -1]) for (const z of [2.5, 1.75]) ionic(q, 2.75, s * z, y, 4, 0.24, WHITE, 0.2); wall(E, 0.09, -3.2, 3.2, y, 4, WHITE, CUT); leaves(E, 0.12, y, 0, 2.2, 2.2, 2, NAVY, 0.5); for (const s of [1, -1]) q.board(0.9, 1.9, mosaic(s), 0.15, y + 1.25, s * 2.1, { px: 60 });
  E.box(1.7, 4.3, 0, 3.4, 0.6, 6.4, WHITE, CUT, 'b'); E.box(1.75, 4.72, 0, 3.7, 0.24, 6.8, WHITE, CUT); for (let i = 0; i < 13; i++) E.box(3.1, 5.05, -2.9 + i * 0.483, 0.12, 0.44, 0.14, WHITE, 0, 'tb'); E.box(3.1, 5.32, 0, 0.24, 0.12, 6.2, WHITE); q.block([[0, -3.3], [3.4, -3.3], [3.4, 3.3], [0, 3.3]], 4, 5.3);
}
/** Bright tiles beside the door: a tree and a bird, a design of our own. */
const mosaic = (s: number) => (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#2f7f9a'); const n = 9, m = 19; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = (i + 0.5) / n - 0.5, v = (j + 0.5) / m, t = Math.abs(u) < 0.07 && v > 0.45, l = Math.hypot(u, (v - 0.3) * 1.7) < 0.36, g = v > 0.88, b = l && (i * 7 + j * 3 + (s > 0 ? 1 : 0)) % 5 === 0; c.fillStyle = g ? ['#6a8f3a', '#8aae45'][(i + j) % 2] : t ? '#7a4a2a' : b ? '#f0b93a' : l ? ['#c9432f', '#e07a32', '#3f8f56'][(i * 2 + j) % 3] : ['#3a90ad', '#57a9c0', '#2f7f9a'][(i + j * 2) % 3]; c.fillRect((i * W) / n + 1, (j * H) / m + 1, W / n - 2, H / m - 2); } };

/** Hawthorne: the old hall on School Street with its windows bricked up under a corbelled cornice, the chimney of the boiler house, letters on the fence. */
export function hawthorne(k: Kit) {
  const RED = 0xa14a38, PALE = 0xbf6a4e, DARK = 0x7d3a30, LIME = 0xcdbfa2, H = 16.7;
  const faces: [number, number, number, number, number][] = [[-637.55, -2419.04, -622.11, -2419.36, 0], [-638.07, -2444.24, -637.55, -2419.04, 1], [-622.11, -2419.36, -622.39, -2433.3, 2]];
  for (const [a, b, c, d, n] of faces) {
    const p = k.wall(a, b, c, d), D = p.draw, l = Math.hypot(c - a, d - b); wall(D, 0.07, -l / 2, l / 2, -0.6, H, RED);
    for (const s of [1, -1]) { D.box(0.12, 7.5, s * (l / 2 - 1.9), 0.24, 15.6, 3.8, RED, B, 'kb'); } // corners stand a little forward
    const at = n ? Array.from({ length: Math.floor((l - 8) / 3.2) + 2 }, (_, i, ) => { const m = Math.floor((l - 8) / 3.2); return i > m - 1 ? (i === m ? 1 : -1) * (l / 2 - 1.9) : (i - (m - 1) / 2) * 3.2; }) : [-1.15, 1.15, l / 2 - 1.9, -l / 2 + 1.9];
    for (const z of at) { const x = Math.abs(z) > l / 2 - 2.5 ? 0.25 : 0.08; for (const [y, h] of [[6.1, 2.5], [10.4, 3.2]]) { strip(D, x + 0.02, z - 0.68, z + 0.68, y, y + h, PALE, B); D.box(x + 0.09, y + h + 0.1, z, 0.2, 0.2, 1.75, DARK, 0, 'k'); D.box(x + 0.07, y - 0.08, z, 0.16, 0.16, 1.6, LIME, CUT, 'k'); } if (n && l > 15 && Math.abs(z) < l / 2 - 2.5) win(D, x, 1.4, z, 1.5, 2.2, { cols: 2, rows: 2, frame: 0x2c2f30, trim: LIME, head: 0.2, lit: rnd(z) > 0.5 }); }
    for (const [y, t, o] of [[13.05, 0.28, 0.3], [9.75, 0.2, 0.28], [0.55, 0.3, 0.32], [14.6, 0.34, 0.34]]) D.box(o / 2, y, 0, o, t, l + 0.2, LIME, CUT, 'k');
    D.box(0.2, 15.05, 0, 0.4, 0.5, l + 0.3, DARK, B, 'k'); for (let i = 0; i < l / 0.55; i++) D.box(0.4, 15.42, -l / 2 + 0.3 + i * 0.55, 0.5, 0.26, 0.24, DARK, 0, 'kt'); D.box(0.38, 15.72, 0, 0.76, 0.34, l + 0.9, DARK, 0, 'k'); D.box(0.2, 16.3, 0, 0.42, 0.85, l + 0.5, RED, B, 'k'); D.box(0.2, 16.78, 0, 0.6, 0.16, l + 0.6, DARK, 0, 'k');
    if (!n) { // the door of the hall
      D.box(0.3, 2.4, 0, 0.5, 5.6, 5.2, RED, B, 'kb'); D.box(0.5, 5.35, 0, 0.9, 0.35, 5.7, LIME, CUT, 'k'); D.box(0.42, 5, 0, 0.7, 0.35, 5.3, DARK, 0, 'k'); p.board(3.5, 0.62, carved('ASSEMBLY HALL', '#d5c6a4'), 0.6, 3.75, 0, { px: 64 }); D.box(0.56, 3.75, 0, 0.06, 0.74, 3.7, LIME, 0, 'k'); D.box(0.56, 3.28, 0, 0.14, 0.2, 3.7, DARK, 0, 'k'); leaves(D, 0.56, 0.2, 0, 2.9, 2.4, 3, 0x4a4d4e, 0.45); D.box(0.9, 0, 0, 1, 0.36, 4, 0xc9c1b0, CUT, 'b');
      p.board(2.7, 1.5, (c, W, h) => { box(c, 0, 0, W, h, '#23418a'); box(c, 0, h * 0.2, W, h * 0.6, '#f4f1e8'); c.fillStyle = '#f0b93a'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = h * (i % 2 ? 0.1 : 0.24), a = (i * Math.PI) / 5 - Math.PI / 2; c.lineTo(W * 0.17 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } c.fill(); write(c, 'HAWTHORNE', W * 0.64, h * 0.4, W * 0.6, h * 0.2, '#23418a'); write(c, 'SCHOLASTIC ACADEMY', W * 0.64, h * 0.62, W * 0.6, h * 0.12, '#2f86c4'); }, 0.36, 3.7, l / 2 - 2, { px: 64 }); D.box(0.3, 3.7, l / 2 - 2, 0.1, 1.6, 2.8, 0x23418a, 0, 'k');
    }
    if (n === 2) { // iron stairs down from both upper floors
      const S = D, iron = 0x26282b; for (const y of [5.9, 10.2]) { S.box(0.85, y, -2.4, 1.5, 0.08, 3.4, iron, M.MESH); for (const h of [0.5, 1]) S.beam([1.6, y + h, -4.1], [1.6, y + h, -0.7], 0.05, iron); for (const z of [-4.1, -2.4, -0.7]) S.beam([1.6, y, z], [1.6, y + 1, z], 0.05, iron); } for (const [y0, y1, s] of [[5.9, 10.2, 1], [1.4, 5.9, 1]]) for (const x of [0.55, 1.15]) S.beam([x, y0, -0.7 + s * 3.6], [x, y1, -0.9], 0.07, iron);
    }
  }
  const c = k.at(-608.2, -2479.9); c.box(0, 7.6, 0, 1.7, 17, 1.7, 0x9d4836, B, 'b'); c.draw.box(0, 15.9, 0, 1.9, 0.3, 1.9, DARK, B, 'b');
}
/** Panels on the school fence, one letter each, seen from School Street. */
export function letters(k: Kit) {
  const w = 'HAWTHORNE', p = k.at(-592, -2420.72, -Math.PI / 2); [...w].forEach((t, i) => { const z = 5.4 - i * 1.35, y = p.under(0, z) + 1.05; p.board(1.2, 0.95, (c, W, H) => { box(c, 0, 0, W, H, '#1f4f8f'); box(c, W * 0.05, H * 0.06, W * 0.9, H * 0.88, i % 2 ? '#2a6cb8' : '#245da4'); write(c, t, W / 2, H / 2, W * 0.7, H * 0.72, '#f3e27a'); }, 0.12, y, z, { px: 64, key: `h${t}${i % 2}`, both: true }); });
}

/** The survey has walls of the high middle part round the low front, so the whole school is drawn here. */
export const TUBMAN: XZ[] = [[-513.24, -1556.08], [-513.02, -1545.56], [-511.95, -1545.71], [-511.82, -1543.12], [-506.48, -1543.23], [-506.25, -1534.23], [-494.67, -1534.44], [-494.3, -1523.17], [-484.85, -1523.39], [-484.73, -1519.12], [-483.82, -1519.12], [-483.83, -1517.45], [-462.49, -1518.03], [-462.7, -1529.32], [-461.63, -1529.31], [-461.85, -1541.56], [-451.61, -1541.88], [-452.43, -1562.83], [-462.58, -1562.85], [-462.65, -1574.43], [-464.33, -1574.44], [-464.53, -1586.18], [-486.34, -1585.59], [-486.23, -1579.95], [-495.83, -1579.71], [-495.46, -1568.29], [-507.2, -1567.92], [-506.97, -1558.62], [-512.45, -1558.51], [-512.48, -1556.08]];
const UPPER: XZ[] = [[-486.6, -1523.4], [-483.83, -1517.45], [-462.49, -1518.03], [-462.7, -1529.32], [-461.63, -1529.31], [-461.9, -1562.85], [-462.65, -1574.43], [-464.33, -1574.44], [-464.53, -1586.18], [-486.34, -1585.59], [-486.9, -1562], [-486.35, -1538.65]];
export function tubmanWalls(k: Kit) {
  const S = 0xcbbb9b, p = k.at(-485, -1551, 0, 6.95), L = own(p, TUBMAN), U = own(p, [[-486.6, -1523.4], [-484.2, -1523.4], ...UPPER.slice(1)]);
  skin(p, L, { h: 5.3, wall: 0xb89a72, base: [0.95, 0xc2b291], roof: 0x9d978c, bands: [[4.45, 0.5, 0.16, S], [5.05, 0.28, 0.22, S]] });
  skin(p, U, { h: 14.6, foot: 4.6, wall: 0x8d5442, roof: 0x8f8a80, bands: [[5.5, 0.35, 0.14, S], [9.5, 0.3, 0.14, S], [13, 0.3, 0.16, S], [13.6, 0.55, 0.4, S], [14.4, 0.26, 0.14, S]] });
  const row = (R: XZ[], y: number, h: number, step: number) => along(p, R, (l, i) => { if (l < 3.2 || (R === L && Math.abs(l - 10.52) < 0.1 && l > 10)) return; const n = Math.max(1, Math.floor((l - 0.7) / step)); for (let j = 0; j < n; j++) classroom(p.draw, y, -l / 2 + (l * (j + 0.5)) / n, 2.1, h, 0xe3d9c0, S, rnd(i * 7 + j * 3 + y) > 0.6); }); row(L, 1.55, 2.35, 3.5); row(U, 6.2, 2.5, 3.2); row(U, 10.1, 2.4, 3.2);
  // Gables with a stone edge over both narrow ends.
  for (const [a, b, c, d] of [[-483.83, -1517.45, -462.49, -1518.03], [-464.53, -1586.18, -486.34, -1585.59]]) { const q = k.wall(a, b, c, d, 6.95), D = q.draw, h = Math.hypot(c - a, d - b) / 2; tip(D, 0.03, 0, h, 14.6, 17.6, 0x8d5442, B); verge(D, 0.12, 0, h + 0.2, 14.7, 17.75, 0.42, S, CUT); D.disc(0.08, 15.7, 0, 0.6, 16, S); D.quad([0, 14.6, h], [0, 17.7, 0], [-3, 17.7, 0], [-3, 14.6, h], 0x8f8a80, 0, true); D.quad([0, 17.7, 0], [0, 14.6, -h], [-3, 14.6, -h], [-3, 17.7, 0], 0x8f8a80, 0, true); }
}

/** Tubman, once Agassiz School: the low front on Seminary Avenue with its pediment, two columns and painted doors. */
export function tubman(k: Kit) {
  const p = k.wall(-513.24, -1556.08, -513.02, -1545.56), D = p.draw, S = 0xcbbb9b, H = 5.35, h = 5.26; D.box(0.25, H / 2 - 0.4, 0, 0.5, H + 0.8, h * 2, 0xb89a72, B, 'kbt');
  for (const s of [1, -1]) { p.box(0.42, 2.3, s * 3.45, 0.84, 5.4, 1, S, CUT, 'kb'); ionic(p, 0.75, s * 1.35, 0.15, 4.15, 0.27, S, 0.2); D.box(0.55, 0.3, s * 4.9, 0.12, 1, 1.4, S, CUT, 'kb'); }
  D.box(0.5, 4.65, 0, 1.2, 1, 8.2, S, CUT, 'k'); p.board(7.2, 0.46, carved('AGASSIZ PUBLIC SCHOOL', '#cbbb9b'), 1.12, 4.72, 0, { px: 60 }); D.box(0.62, 5.24, 0, 1.5, 0.2, 8.9, S, CUT, 'k'); tip(D, 1.05, 0, 4.2, 5.34, 7, S, CUT); verge(D, 1.1, 0, 4.55, 5.42, 7.25, 0.3, 0xb7a684, CUT); D.quad([1.2, 5.4, 4.5], [1.2, 7.3, 0], [-0.6, 7.3, 0], [-0.6, 5.4, 4.5], 0x8a7f6c, 0, true); D.quad([1.2, 7.3, 0], [1.2, 5.4, -4.5], [-0.6, 5.4, -4.5], [-0.6, 7.3, 0], 0x8a7f6c, 0, true); D.disc(1.08, 5.95, 0, 0.32, 14, 0xd9ccb0);
  strip(D, 0.52, -2.95, 2.95, 0.1, 4.15, 0x3a352c); for (const [z, w] of [[0, 2.2], [2.25, 1.15], [-2.25, 1.15]]) { win(D, 0.52, 2.75, z, w, 1.3, { cols: z ? 1 : 2, rows: 2, frame: 0xd9c89c, sill: false, lit: true }); p.board(w, 2.5, z ? flower(z > 0) : sun, 0.58, 1.42, z, { px: 64 }); }
  D.box(1.5, 0, 0, 3, 0.3, 7, 0xc9c1b0, CUT, 'b');
}
/** Painted doors: a sun with a face, a tall flower. Our own drawing in the manner of the ones there. */
const sun = (c: CanvasRenderingContext2D, W: number, H: number) => {
  box(c, 0, 0, W, H, '#6fae8e'); const x = W / 2, y = H * 0.52, r = W * 0.27; c.lineWidth = W * 0.02; c.strokeStyle = '#2b2a28'; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, b = a + 0.14, d = a - 0.14; c.fillStyle = i % 2 ? '#c9dd76' : '#8cc39c'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(d) * H, y + Math.sin(d) * H); c.lineTo(x + Math.cos(b) * H, y + Math.sin(b) * H); c.fill(); }
  c.fillStyle = '#e0752f'; c.beginPath(); for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16, q = i % 2 ? r * 1.12 : r * 1.55; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f2bf45'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
  for (const s of [1, -1]) { c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(x + s * r * 0.42, y - r * 0.18, r * 0.2, r * 0.15, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#2b2a28'; c.beginPath(); c.arc(x + s * r * 0.42, y - r * 0.18, r * 0.09, 0, 7); c.fill(); c.fillStyle = '#e58a5a'; c.beginPath(); c.arc(x + s * r * 0.55, y + r * 0.28, r * 0.13, 0, 7); c.fill(); } c.fillStyle = '#c23f2c'; c.beginPath(); c.ellipse(x, y + r * 0.5, r * 0.3, r * 0.12, 0, 0, Math.PI); c.fill(); c.stroke(); box(c, W * 0.49, 0, W * 0.02, H, '#2b2a2888');
};
const flower = (a: boolean) => (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#e7a63a'); c.lineWidth = W * 0.035; c.strokeStyle = '#2b2a28'; const x = W / 2; box(c, x - W * 0.035, H * 0.25, W * 0.07, H * 0.7, '#3f8f56'); const leaf = (y: number, s: number, col: string) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * W * 0.42, y, x + s * W * 0.4, y - H * 0.13); c.quadraticCurveTo(x + s * W * 0.04, y - H * 0.12, x, y); c.fill(); c.stroke(); }; for (const y of [0.93, 0.72]) for (const s of [1, -1]) leaf(H * y, s, s > 0 ? '#5fae7a' : '#3f8f56'); const n = a ? 8 : 5; for (const [y, r] of [[0.2, 0.3], [0.52, 0.2]]) { for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; c.fillStyle = a ? '#d9602f' : '#4fa08a'; c.beginPath(); c.arc(x + Math.cos(t) * W * r, H * y + Math.sin(t) * W * r, W * r * 0.42, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#f6e2a0'; c.beginPath(); c.arc(x, H * y, W * r * 0.62, 0, 7); c.fill(); c.stroke(); } };

/** Greeley: the deep entrance on Sheridan Road with red doors and mosaics, and two murals on the plain brick. */
export function greeley(k: Kit) {
  const p = k.wall(-90.84, -3652.07, -39.47, -3653.03), D = p.draw, z = 17.5; strip(D, 0.05, z - 5, z + 5, 0, 4.4, 0x5e372f, B); D.box(1.3, 4.5, z, 2.6, 0.5, 10.6, 0xa4604e, B, 'k'); for (const s of [1, -1]) p.box(1.3, 2, z + s * 4.9, 2.6, 4.6, 0.8, 0xa4604e, B, 'kb'); leaves(D, 0.08, 0.1, z, 4.4, 2.3, 4, 0xc4564a, 0.7); D.box(1.4, 0, z, 2.8, 0.16, 9, 0xb9aea0, CUT, 'b');
  p.board(4.4, 0.85, tiles(3, 24, 5), 0.1, 3.72, z, { px: 56 }); p.board(0.76, 4, tiles(8, 5, 26), 2.64, 2.1, z + 4.9, { px: 56 }); p.board(0.76, 4, tiles(5, 5, 26), 2.64, 2.1, z - 4.9, { px: 56 });
  p.board(6.6, 0.55, (c, W, H) => { box(c, 0, 0, W, H, '#a4604e'); write(c, 'GREELEY ELEMENTARY SCHOOL', W / 2, H / 2, W * 0.96, H * 0.6, '#efe9dc'); }, 2.63, 4.5, z, { px: 56 });
  p.board(11, 1.7, crowd, 0.1, 5.6, -3, { px: 56 }); p.board(2.2, 4.6, city, 0.1, 4.6, -19, { px: 56 });
  // The upright sign of December 2024 beside the entrance: the name, and a panel with red letters. Its place on the wall is guessed.
  { const u = 10.6; D.box(0.85, 5.9, u, 1.35, 3.1, 0.3, 0x2b3033); for (const y of [4.9, 6.9]) D.box(0.12, y, u, 0.3, 0.12, 0.12, 0x2b3033); for (const s of [1, -1]) p.board(1.27, 3.02, (c, W, H) => { box(c, 0, 0, W, H, '#17356b'); ['HORACE', 'GREELEY', 'SCHOOL'].forEach((t, i) => write(c, t, W / 2, H * (0.1 + i * 0.1), W * 0.84, H * 0.075, '#f6f3ea', { weight: 700, lit: true })); lamps(c, W * 0.06, H * 0.4, W * 0.88, H * 0.55, ['READ', 'PLAY', 'ASK', 'AGAIN'], '#ff4a38'); }, 0.85, 5.9, u + s * 0.16, { a: -s * Math.PI / 2, on: true, px: 80, key: 'greeley-blade' }); }
}
const tiles = (seed: number, n: number, m: number) => (c: CanvasRenderingContext2D, W: number, H: number) => { const P = ['#d23c3a', '#f0b93a', '#2f7fbd', '#4f9a4b', '#ec7f33', '#efe9da', '#3f4fa3']; box(c, 0, 0, W, H, '#e4dccb'); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = Math.floor((Math.sin((i + seed) * 0.9) + Math.cos((j + seed) * 0.7) + 2) * 1.74); c.fillStyle = P[v % 7]; c.fillRect((i * W) / n + 1, (j * H) / m + 1, W / n - 2, H / m - 2); } };
/** People dancing in a row, and a school class under a skyline. */
const crowd = (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#8fc3dd'); box(c, 0, H * 0.82, W, H * 0.18, '#7fae55'); const P = ['#d23c3a', '#f0b93a', '#2f7fbd', '#efe9da', '#7a4aa0', '#ec7f33', '#2a9a93'], T = ['#6b4430', '#9a6a48', '#c99872', '#7d5238']; for (let i = 0; i < 15; i++) { const x = W * ((i + 0.6) / 15.4), b = H * (0.9 - (i % 3) * 0.03), s = H * 0.7, a = i % 2 ? 1 : -1; c.strokeStyle = T[i % 4]; c.lineWidth = s * 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s * 0.26, b - s * (0.75 + 0.1 * a)); c.lineTo(x, b - s * 0.6); c.lineTo(x + s * 0.26, b - s * (0.75 - 0.1 * a)); c.moveTo(x, b - s * 0.3); c.lineTo(x - s * 0.12 * a, b); c.moveTo(x, b - s * 0.3); c.lineTo(x + s * 0.16 * a, b - s * 0.04); c.stroke(); c.fillStyle = P[i % 7]; c.beginPath(); c.moveTo(x - s * 0.09, b - s * 0.68); c.lineTo(x + s * 0.09, b - s * 0.68); c.lineTo(x + s * 0.18, b - s * 0.22); c.lineTo(x - s * 0.18, b - s * 0.22); c.fill(); c.fillStyle = T[i % 4]; c.beginPath(); c.arc(x, b - s * 0.82, s * 0.1, 0, 7); c.fill(); } };
const city = (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#7fc0e0'); for (let i = 0; i < 7; i++) box(c, (i * W) / 7, H * (0.1 + ((i * 37) % 11) * 0.012), W / 7 - 2, H * 0.3, ['#c96f4a', '#e3b25a', '#8a4a3a'][i % 3]); box(c, 0, H * 0.34, W, H * 0.66, '#4f8f56'); const P = ['#d23c3a', '#2f7fbd', '#f0b93a', '#7a4aa0', '#ec7f33', '#efe9da'], T = ['#6b4430', '#9a6a48', '#c99872', '#7d5238']; for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const x = W * ((i + 0.5 + (j % 2 ? 0.25 : -0.1)) / 4.2), y = H * (0.4 + j * 0.1), r = W * 0.085; c.fillStyle = P[(i + j * 2) % 6]; c.fillRect(x - r * 1.3, y + r * 0.8, r * 2.6, r * 3); c.fillStyle = T[(i * 3 + j) % 4]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#2a211c'; c.beginPath(); c.arc(x, y - r * 0.25, r, Math.PI, 0); c.fill(); } };
