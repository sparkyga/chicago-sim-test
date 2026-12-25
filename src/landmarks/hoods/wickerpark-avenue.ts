import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { arc, strip } from '../exteriors/masonry';
import { box, SANS, SERIF, write, type Kit, type Place } from '../exteriors/kit';
import { waterTank } from './parts/streets';

/** Milwaukee Avenue between Wood and Honore, house by house after photographs of 2025. The shops below are the rules' own. In the frame of a front +x points out of the wall and z runs to the
 *  reader's left. */
const B = M.BRICK, CUT = M.CONCRETE, GLASS = 0x2d373e, BLACK = 0x24262a;
type Front = [Place, Shape, number];
const front = (k: Kit, ax: number, az: number, bx: number, bz: number): Front => { const p = k.wall(ax, az, bx, bz); return [p, p.draw, Math.hypot(bx - ax, bz - az)]; };
const wall = (D: Shape, z0: number, z1: number, y0: number, y1: number, c: number, d = 0.08) => D.box(d / 2, (y0 + y1) / 2, (z0 + z1) / 2, d, y1 - y0, Math.abs(z1 - z0), c, B, 'k');
const bar = (D: Shape, z: number, w: number, y: number, h: number, d: number, c: number, code: number = CUT) => D.box(d / 2, y, z, d, h, w, c, code, 'k');
/** Low gable of sheet metal with a frame around its field. */
function pediment(D: Shape, z: number, w: number, y: number, h: number, x: number, c: number, rim: number) { D.tri([x, y, z + w / 2], [x, y, z - w / 2], [x, y + h, z], c, 0); for (const s of [1, -1]) D.beam([x - 0.02, y, z + s * (w / 2 + 0.1)], [x - 0.02, y + h + 0.06, z], 0.2, rim); D.beam([x, y, z + w / 2], [x, y, z - w / 2], 0.16, rim); D.quad([0, y, z + w / 2], [x, y, z + w / 2], [x, y + h, z], [0, y + h, z], rim, 0, true); D.quad([x, y, z - w / 2], [0, y, z - w / 2], [0, y + h, z], [x, y + h, z], rim, 0, true); }

/** 1415, Carl Heinz, 1878: red paint, cream hoods with a keystone, a clay emblem under the edge, and a white shop front. */
function n1415(k: Kit) {
  const [p, D, w] = front(k, -1910.63, 1370.2, -1904.87, 1375.12), R = 0xa34c3b, C = 0xe6dcc4, H = 12.3; wall(D, -w / 2, w / 2, 4, H, R); bar(D, 0, w, 8.15, 0.2, 0.16, C); bar(D, 0, w, H - 0.05, 0.22, 0.2, 0x7d392c, B);
  for (const z of [w * 0.31, 0, -w * 0.31]) for (const [y, h] of [[4.75, 2.75], [8.6, 2.05]]) { win(D, 0.08, y, z, 0.98, h, { cols: 1, rows: 2, trim: C, frame: 0xd9d2c2, lit: z === 0 && y > 5 }); bar(D, z, 1.36, y + h + 0.14, 0.26, 0.24, C); arc(D, 0.08, y + h - 0.32, z, 0.78, 0.98, 0.16, C, CUT, 0.85, Math.PI - 0.85, 5); for (const s of [1, -1]) D.box(0.16, y + h - 0.28, z + s * 0.62, 0.18, 0.62, 0.2, C, CUT, 'k'); D.box(0.22, y + h + 0.24, z, 0.26, 0.42, 0.26, C, CUT, 'k'); }
  D.box(0.12, 11.35, 0, 0.1, 0.34, 1.5, 0x5e2c24, 0, 'k'); D.tri([0.17, 11.5, 0.78], [0.17, 11.5, -0.78], [0.17, 11.95, 0], 0x5e2c24);
  strip(D, 0.05, -w / 2, w / 2, 2.75, 4.1, 0xeeece6); D.box(0.12, 4.12, 0, 0.26, 0.16, w, 0xf4f2ec); for (const z of [w / 2 - 0.25, -w / 2 + 0.25]) D.box(0.07, 1.4, z, 0.14, 2.9, 0.5, 0xeeece6, 0, 'kb');
  p.board(3.2, 0.5, (c, W, Y) => { box(c, 0, 0, W, Y, '#eeece6'); write(c, 'BUBBLE TEA', W / 2, Y / 2, W * 0.92, Y * 0.72, '#24262a', { font: SANS, weight: 700, lit: true }); }, 0.07, 3.42, 0.6, { px: 60 });
}
/** 1425, 1880s: orange brick, a row of four arches on top in frames of oxblood, a medallion in the raised middle of the parapet. Behind it the old water tower stands over the roofs. */
function n1425(k: Kit) {
  const [p, D, w] = front(k, -1933.94, 1350.36, -1929.6, 1353.97), O = 0xaf6f53, S = 0xc9b79c, F = 0x6f2a2c, H = 15.7, a = [1.5, 0.5, -0.5, -1.5].map((i) => i * (w - 0.7) / 4);
  wall(D, -w / 2, w / 2, 4.1, H, O); wall(D, -1.2, 1.2, H, H + 0.5, O, 0.3); for (const [z, l, y] of [[0, 2.5, H + 0.54], [w / 2 - 0.8, w / 2 - 1.2, H + 0.04], [-w / 2 + 0.8, w / 2 - 1.2, H + 0.04]]) D.box(0.06, y, z, 0.42, 0.1, l, 0x8a5743, CUT);
  for (const y of [4.75, 8.25, 11.55]) bar(D, 0, w, y, 0.16, 0.18, S); for (const z of [w / 2 - 0.18, -w / 2 + 0.18]) wall(D, z - 0.18, z + 0.18, 4.8, 14.6, O, 0.2); wall(D, -w / 2 + 0.6, w / 2 - 0.6, 7.65, 8.05, 0xa2644a, 0.13); wall(D, -w / 2 + 0.6, w / 2 - 0.6, 10.95, 11.35, 0xa2644a, 0.13);
  a.forEach((z, i) => { for (const y of [4.85, 8.35]) { win(D, 0.08, y, z, 0.86, 2.55, { cols: 1, rows: 2, frame: F, sill: false, bar: 0.1, lit: i === (y > 5 ? 2 : 0) }); } const r = 0.42, s = 13.35; strip(D, 0.1, z - r, z + r, 11.65, s, GLASS, i % 2 ? M.WINDOW : M.GLASS); arc(D, 0.08, s, z, 0, r, 0.02, GLASS, M.GLASS, 0, Math.PI, 8); arc(D, 0.08, s, z, r, r + 0.1, 0.07, F, 0, 0, Math.PI, 8); for (const e of [1, -1]) strip(D, 0.14, z + e * r - 0.06, z + e * r + 0.06, 11.65, s, F); strip(D, 0.13, z - r, z + r, 12.55, 12.66, F); arc(D, 0.08, s, z, r + 0.1, r + 0.4, 0.1, 0xa2644a, B, 0, Math.PI, 8); arc(D, 0.08, s, z, r + 0.4, r + 0.5, 0.17, O, B, 0, Math.PI, 8); });
  for (const [r0, r1, d] of [[0.3, 0.42, 0.2], [0.55, 0.68, 0.18]]) arc(D, 0.1, 15.35, 0, r0, r1, d, 0x9a5b44, B, 0, Math.PI * 2, 14); for (const s of [1, -1]) for (let i = 0; i < 5; i++) D.box(0.17, 15.1, s * (1.15 + i * 0.32), 0.18, 0.4, 0.16, 0x9a5b44, 0, 'k');
  // A salon has its rooms behind this front and the next: a black sign with a white disc.
  p.draw.box(0.75, 5.7, w / 2 - 0.1, 1.1, 2.1, 0.18, 0x17181b); for (const s of [1, -1]) p.board(1, 2, (c, W, Y) => { box(c, 0, 0, W, Y, '#17181b'); c.fillStyle = '#f1efe8'; c.beginPath(); c.arc(W / 2, Y * 0.32, W * 0.36, 0, 7); c.fill(); write(c, 'SALON', W / 2, Y * 0.7, W * 0.8, Y * 0.1, '#f1efe8', { font: SERIF, weight: 700 }); write(c, 'STUDIOS', W / 2, Y * 0.83, W * 0.84, Y * 0.1, '#f1efe8', { font: SERIF, weight: 700 }); }, 0.75, 5.7, w / 2 - 0.1 + s * 0.1, { a: (-s * Math.PI) / 2, px: 60, key: 'wp:salon' });
}
/** The tower behind 1425. The laser measured its point at 33 m. */
function tower(k: Kit) { const p = k.at(-1912.5, 1331, 0.72); waterTank(p, { y: 8.4, legs: 17.9, h: 5.2, r: 2.5, wood: 0x4b4d4d }); }

/** The twins at 1427 and 1429, 1887: cream bands that step up over the windows, one grey cornice on brackets, and a gable for each owner. */
function twins(k: Kit) {
  const Z = 0x9ba7a6, L = 0xb3bdbb, C = 0xe4d6b4; const one = ([p, D, w]: Front, red: number, name: string, block: boolean) => {
    const T = 14.35, a = [1.5, 0.5, -0.5, -1.5].map((i) => i * (w - 0.5) / 4), r = 0.44; wall(D, -w / 2, w / 2, 4.1, T + 0.3, red);
    for (const [y, h] of [[5, 2.4], [8.45, 2.25], [11.6, 2.05]]) {
      const low = y < 6 && !block; bar(D, 0, w, y - 0.12, 0.24, 0.15, C); if (!low) { bar(D, 0, w, y + h - 0.42, 0.24, 0.13, C); }
      if (low) { for (const s of [1, -1]) win(D, 0.08, y, s * w * 0.24, 2.6, 2.3, { cols: 3, rows: 1, frame: BLACK, sill: false, bar: 0.1, lit: s > 0 }); continue; }
      a.forEach((z, i) => { bar(D, z, 1.3, y + h + 0.12, 0.26, 0.16, C); for (const s of [1, -1]) D.box(0.07, y + h - 0.12, z + s * 0.56, 0.14, 0.4, 0.2, C, CUT, 'k'); if (block && i !== 1) { strip(D, 0.17, z - r, z + r, y, y + h, 0xb9ccc4, M.GLOSS); for (let j = 1; j < 9; j++) strip(D, 0.18, z - r, z + r, y + (h * j) / 9 - 0.015, y + (h * j) / 9 + 0.015, 0x93a89f); strip(D, 0.18, z - 0.015, z + 0.015, y, y + h, 0x93a89f); } else win(D, 0.16, y, z, r * 2, h, { cols: 1, rows: 2, frame: BLACK, sill: false, bar: 0.1, lit: (i + Math.round(y)) % 3 === 0 }); });
    }
    D.box(0.2, T + 0.1, 0, 0.4, 0.2, w, Z); D.box(0.1, T + 0.55, 0, 0.22, 0.8, w, L, 0, 'k'); for (let i = 0, n = 12; i < n; i++) D.box(0.36, T + 0.62, -w / 2 + (w * (i + 0.5)) / n, 0.5, 0.56, 0.18, Z, 0, 'k'); D.box(0.4, T + 1.05, 0, 0.84, 0.2, w, Z); D.box(-0.1, T + 1.2, 0, 1.7, 0.12, w, L);
    pediment(D, 0, w * 0.52, T + 1.24, 1.05, 0.62, L, Z); p.board(1.5, 0.52, (c, W, Y) => { c.clearRect(0, 0, W, Y); const [n, y] = name.split('|'); write(c, n, W / 2, y ? Y * 0.3 : Y * 0.55, W * 0.94, Y * 0.42, '#6d7877', { weight: 700 }); if (y) write(c, y, W / 2, Y * 0.78, W * 0.4, Y * 0.36, '#6d7877', { weight: 700 }); }, 0.65, T + 1.56, 0, { cut: true, px: 64 });
  };
  { const [, D, w] = front(k, -1940.3, 1344.97, -1939.84, 1345.28); D.box(-0.4, 9.6, 0, 1, 11, w + 0.2, 0x86463a, B, 'k'); } one(front(k, -1945.9, 1340.2, -1940.3, 1344.97), 0x86463a, 'J. JENSEN', true); one(front(k, -1939.84, 1345.28, -1934.39, 1350.05), 0x8b574d, 'G. STRAUSS|1887', false);
}
/** 1431, John Jensen, 1888: dark red brick and cream stone. The middle steps forward and has a little temple front at its foot and two urns under the top window. */
function n1431(k: Kit) {
  const [, D, w] = front(k, -1951.5, 1335.28, -1946.2, 1339.89), R = 0x84402f, C = 0xe5dac0, DC = 0xcdbb98, H = 15.6, m = 1.35, W = 0xe9e6de; wall(D, -w / 2, w / 2, 4.2, H, R); wall(D, -m, m, 4.2, H + 0.55, R, 0.34);
  for (const y of [4.9, 8.3, 11.65]) { bar(D, 0, w, y - 0.14, 0.18, 0.14, C); } for (const z of [w / 2 - 0.16, -w / 2 + 0.16]) wall(D, z - 0.16, z + 0.16, 4.2, H - 0.8, R, 0.2); for (const [z, l, y, x] of [[0, 2 * m + 0.2, H + 0.6, 0.16], [w / 2 - (w / 2 - m) / 2, w / 2 - m, H + 0.05, 0.02], [-w / 2 + (w / 2 - m) / 2, w / 2 - m, H + 0.05, 0.02]]) D.box(x, y, z, 0.5, 0.12, l, 0x9b8c7a, CUT);
  for (const z of [w * 0.33, -w * 0.33]) for (const [y, h] of [[5, 2.3], [8.4, 2.15], [11.8, 1.95]]) {
    win(D, 0.08, y, z, 0.98, h, { cols: 1, rows: 2, trim: C, frame: W, bar: 0.11, lit: z > 0 && y > 8 && y < 9 });
    if (y < 11) { for (const s of [-1, 0, 1]) D.quad([0.12, y + h + 0.08, z + s * 0.42 + 0.17], [0.12, y + h + 0.08, z + s * 0.42 - 0.17], [0.12, y + h + 0.52, z + s * 0.56 - 0.17], [0.12, y + h + 0.52, z + s * 0.56 + 0.17], C, CUT); D.box(0.16, y + h + 0.62, z, 0.3, 0.16, 1.7, C, CUT); }
    else { bar(D, z, 1.35, y + h + 0.14, 0.2, 0.2, C); arc(D, 0.08, y + h + 0.24, z, 0.5, 0.72, 0.24, C, CUT, 0, Math.PI, 7); arc(D, 0.08, y + h + 0.24, z, 0, 0.5, 0.06, DC, CUT, 0, Math.PI, 7); }
  }
  const f = 0.34; win(D, f, 4.9, 0, 0.96, 2.3, { cols: 1, rows: 2, trim: C, frame: W, bar: 0.11 }); for (const s of [1, -1]) { D.box(f + 0.12, 6, s * 0.86, 0.26, 2.2, 0.3, C, CUT, 'k'); D.box(f + 0.2, 5.4, s * 0.86, 0.4, 0.4, 0.4, DC, CUT); D.box(f + 0.2, 6.7, s * 0.86, 0.4, 0.3, 0.4, DC, CUT); D.box(f + 0.1, 9.5, s * 0.8, 0.2, 2.3, 0.26, C, CUT, 'k'); }
  D.box(f + 0.24, 7.42, 0, 0.5, 0.42, 2.4, C, CUT); D.tri([f + 0.4, 7.62, 1.3], [f + 0.4, 7.62, -1.3], [f + 0.4, 8.25, 0], DC, CUT); for (const s of [1, -1]) D.beam([f + 0.3, 7.62, s * 1.35], [f + 0.3, 8.3, 0], 0.22, C, CUT); win(D, f, 8.55, 0, 0.96, 2.05, { cols: 1, rows: 2, trim: C, frame: W, bar: 0.11, lit: true });
  D.box(f + 0.12, 10.85, 0, 0.26, 0.36, 2.1, C, CUT); D.box(f + 0.2, 11.1, 0, 0.42, 0.14, 2.4, C, CUT); for (const s of [1, -1]) { D.box(f + 0.12, 11.4, s * 0.92, 0.3, 0.4, 0.34, C, CUT); D.ball(f + 0.14, 11.85, s * 0.92, 0.2, 0.28, 0.24, 7, C, CUT); }
  win(D, f, 12, 0, 0.92, 1.8, { cols: 1, rows: 2, trim: C, frame: W, bar: 0.11 }); bar(D, 0, 1.3, 13.92, 0.2, f + 0.2, C); arc(D, f, 14.02, 0, 0.5, 0.74, 0.24, C, CUT, 0, Math.PI, 8); arc(D, f, 14.02, 0, 0, 0.5, 0.06, DC, CUT, 0, Math.PI, 8); for (const s of [1, -1]) for (let i = 0; i < 3; i++) D.box(0.2 + i * 0.05, 14.9 + i * 0.25, s * (m + 0.12), 0.4, 0.24, 0.3 - i * 0.06, 0x7a392a, B);
}
/** 1435 and 1437, the lofts of the Wicker Furniture Company, 1920s: orange brown brick, wide windows under black steel, stone blocks along the top with a low gable in the middle of each half. */
function lofts(k: Kit) {
  const O = 0xa66f50, S = 0xcfc3a8, I = 0x1f2327; for (const e of [[-1957.24, 1330.36, -1951.65, 1334.98], [-1963.15, 1325.44, -1957.7, 1330.05]] as [number, number, number, number][]) {
    const [, D, w] = front(k, ...e), H = 15.6; wall(D, -w / 2, w / 2, 4.3, H, O); for (const z of [w / 2 - 0.4, -w / 2 + 0.4]) wall(D, z - 0.4, z + 0.4, 4.3, H + 0.15, O, 0.26);
    for (const [y, h] of [[5.05, 2.15], [8.5, 2.15], [11.9, 2.1]]) { for (const s of [1, -1]) win(D, 0.08, y, s * (w - 1.7) * 0.255, (w - 1.7) * 0.49, h, { cols: 2, rows: 2, frame: 0x3a3430, sill: false, bar: 0.09, lit: s > 0 === y > 8 }); D.box(0.15, y + h + 0.16, 0, 0.3, 0.3, w - 1.3, I, M.GLOSS, 'k'); bar(D, 0, w - 1.5, y - 0.08, 0.16, 0.2, 0xb8a78c); wall(D, -w / 2 + 1.2, w / 2 - 1.2, y - 0.65, y - 0.35, 0x966144, 0.13); }
    bar(D, 0, w, 14.75, 0.12, 0.16, S); for (const z of [w / 2 - 0.4, -w / 2 + 0.4]) { D.box(0.1, H + 0.2, z, 0.46, 0.26, 0.9, S, CUT); D.box(0.2, 14.95, z, 0.2, 0.5, 0.5, S, CUT, 'k'); } D.box(0.05, H + 0.06, 0, 0.36, 0.12, w - 1.6, S, CUT);
    D.box(0.06, H + 0.24, 0, 0.32, 0.5, 2.2, S, CUT); D.tri([0.22, H + 0.48, 1.1], [0.22, H + 0.48, -1.1], [0.22, H + 0.85, 0], S, CUT); D.tri([-0.1, H + 0.48, -1.1], [-0.1, H + 0.48, 1.1], [-0.1, H + 0.85, 0], S, CUT); for (const s of [1, -1]) D.quad([-0.1, H + 0.48, s * 1.1], [0.22, H + 0.48, s * 1.1], [0.22, H + 0.85, 0], [-0.1, H + 0.85, 0], S, CUT, true);
  }
}

// ------------------------------------------------------------ West side between Evergreen and Honore, after the assessor's photos of 2008 and a street picture of 2025 ----
/** Cream lintel whose ends step down beside the window. */
const hat = (D: Shape, z: number, w: number, y: number, c: number) => { bar(D, z, w + 0.5, y + 0.14, 0.28, 0.17, c); for (const s of [1, -1]) D.box(0.08, y - 0.14, z + s * (w / 2 + 0.15), 0.17, 0.3, 0.2, c, CUT, 'k'); };
/** 1456: pale stone with one window as tall as three floors, a black steel canopy over the shop. */
function n1456(k: Kit) {
  const [, D, w] = front(k, -2025.58, 1298.57, -2031.33, 1293.81), S = 0xb9b2a3, z = 0.55, n = 5, u = 0.92, r = (n * u) / 2; D.box(0.05, 8.9, 0, 0.1, 9.8, w, S, CUT, 'k'); strip(D, 0.12, z - r, z + r, 5, 11.4, 0x55666e, M.GLASS);
  arc(D, 0.1, 11.4 - 2.1, z, 0, 3.12, 0.02, 0x55666e, M.GLASS, Math.PI / 2 - 0.83, Math.PI / 2 + 0.83, 8); for (let i = 0; i <= n; i++) { const e = (i - n / 2) * u; strip(D, 0.15, z + e - 0.05, z + e + 0.05, 5, 9.3 + Math.sqrt(3.12 ** 2 - e * e), BLACK); } for (let j = 0; j <= 6; j++) strip(D, 0.155, z - r, z + r, 5 + j * 1.07 - 0.05, 5 + j * 1.07 + 0.05, BLACK); arc(D, 0.1, 9.3, z, 3.12, 3.3, 0.1, 0xa59d8d, CUT, Math.PI / 2 - 0.83, Math.PI / 2 + 0.83, 8);
  for (const y of [5.2, 8.2, 11]) win(D, 0.1, y, -w / 2 + 0.75, 0.7, 1.7, { cols: 1, rows: 1, frame: BLACK, trim: S }); for (const y of [8, 13.6]) bar(D, 0, w, y, 0.1, 0.12, 0xa59d8d);
  D.box(0.6, 4.35, 0, 1.2, 0.14, w - 0.3, BLACK, M.GLOSS); for (let i = 0; i < 4; i++) D.beam([1.1, 4.4, w / 2 - 0.6 - (i * (w - 1.2)) / 3], [0.1, 5, w / 2 - 0.6 - (i * (w - 1.2)) / 3], 0.06, BLACK);
}
/** 1460: a frame house of 1885 that lost its two upper floors at the end of 2020. The ground floor is boarded up. */
function n1460(k: Kit) {
  const [p, D, w] = front(k, -2031.45, 1293.75, -2037.5, 1288.8), P = 0x35365e; p.frame(0.95, 0, 0); for (const e of [w / 2 - 0.05, -w / 2 + 0.05]) D.box(-0.5, 2.2, e, 1.1, 4.7, 0.1, P, M.BOARDS, 'b'); p.bump(-0.9, 0.2, -w / 2, w / 2, 0, 4.5); D.box(0.1, 2.2, 0, 0.2, 4.7, w, P, M.BOARDS, 'kb'); for (let i = 0; i <= 5; i++) D.box(0.22, 2.2, -w / 2 + 0.06 + (i * (w - 0.12)) / 5, 0.06, 4.7, 0.1, 0x2a2b4a, 0, 'k'); D.box(0.2, 4.6, 0, 0.5, 0.14, w + 0.1, 0x54483c, M.BOARDS);
  const c = ['#c94b3a', '#e8dfca', '#3f7f8c', '#d9a93c', '#7a3f6b']; p.board(w - 1.4, 1.3, (q, W, H) => { q.clearRect(0, 0, W, H); for (let i = 0; i < 8; i++) { const x = (W * i) / 8 + 3; box(q, x, H * 0.04, W / 8 - 6, H * 0.92, c[(i * 3 + 1) % 5]); q.fillStyle = c[(i * 2 + 3) % 5]; q.beginPath(); q.arc(x + W / 16 - 3, H * (0.35 + (i % 3) * 0.1), W * 0.035, 0, 7); q.fill(); for (let j = 0; j < 3; j++) box(q, x + 5, H * (0.7 + j * 0.08), (W / 8 - 16) * (1 - j * 0.2), H * 0.035, '#2a2a30'); } }, 0.27, 1.7, 0, { on: true, cut: true, px: 50 }); p.frame();
}
/** 1464, August Dettman, 1881: brown red brick, three narrow windows on each floor. */
function n1464(k: Kit) {
  const [, D, w] = front(k, -2043.29, 1283.65, -2048.59, 1279.18), R = 0x8a5241, C = 0xd6c8ab, H = 12; wall(D, -w / 2, w / 2, 4.2, H, R); for (const y of [4.75, 8.25]) { bar(D, 0, w, y, 0.18, 0.15, C); bar(D, 0, w, y + 1.75, 0.14, 0.11, C); }
  bar(D, 0, w, 11.3, 0.18, 0.15, C); bar(D, 0, w, H, 0.2, 0.24, 0x6b4033, B); for (const z of [w * 0.31, 0, -w * 0.31]) for (const y of [4.85, 8.35]) { win(D, 0.08, y, z, 0.9, 2.25, { cols: 1, rows: 2, trim: C, frame: BLACK, sill: false, lit: z > 0 && y > 5 }); hat(D, z, 0.9, y + 2.25, C); }
}
/** 1466, Worthmann & Steinbach, 1905: tan brick, a band of steel sash and over it three tall windows under blind arches with long keystones. */
function n1466(k: Kit) {
  const [, D, w] = front(k, -2048.89, 1278.87, -2054.49, 1274.11), T = 0xb8976f, L = 0xd3c4a2, F = 0x49605c, H = 12.3; wall(D, -w / 2, w / 2, 4.2, H, T); for (const z of [w / 2 - 0.3, -w / 2 + 0.3]) wall(D, z - 0.3, z + 0.3, 4.2, H + 0.35, T, 0.2); bar(D, 0, w, H, 0.16, 0.26, L); bar(D, 0, w - 1, 4.75, 0.18, 0.2, L); bar(D, 0, w - 1, 8, 0.18, 0.2, L);
  win(D, 0.08, 4.9, 0, w - 1.5, 2.3, { cols: 9, rows: 3, frame: F, sill: false, glass: 0x5a6e70, bar: 0.08 }); for (const z of [2, 0, -2]) { const r = 0.82; win(D, 0.08, 8.1, z, r * 2, 2.35, { cols: 3, rows: 3, frame: F, sill: false, glass: 0x5a6e70, bar: 0.08, lit: !z }); arc(D, 0.08, 10.5, z, 0, r, 0.03, 0xa88760, B, 0, Math.PI, 8); arc(D, 0.08, 10.5, z, r, r + 0.26, 0.13, 0xc4a57c, B, 0, Math.PI, 8); D.box(0.16, 11.55, z, 0.18, 0.9, 0.26, L, CUT, 'k'); for (const s of [1, -1]) D.box(0.15, 10.45, z + s * (r + 0.13), 0.18, 0.24, 0.3, L, CUT, 'k'); }
}
/** 1470: red brick with cream lintels, a cream cornice between two scrolls and a terrace above it. The breakfast place below has been here since the nineties. */
function n1470(k: Kit) {
  const [p, D, w] = front(k, -2054.94, 1273.79, -2060.24, 1269.18), R = 0xac4b33, C = 0xe6dcbe, H = 11.7; wall(D, -w / 2, w / 2, 4.2, H, R); for (const z of [w * 0.32, 0, -w * 0.32]) for (const y of [4.9, 8.1]) { win(D, 0.08, y, z, 1.02, 2.3, { cols: 1, rows: 2, trim: C, frame: BLACK, lit: z < 0 && y < 5 }); bar(D, z, 1.55, y + 2.46, 0.32, 0.16, C); }
  D.quad([0.12, H - 0.75, w / 2], [0.12, H - 0.75, -w / 2], [0.62, H - 0.1, -w / 2], [0.62, H - 0.1, w / 2], C, 0); D.box(0.36, H, 0, 0.74, 0.2, w + 0.1, C); bar(D, 0, w, H - 0.8, 0.14, 0.18, 0xcfc29c, 0); for (const s of [1, -1]) D.tube([[0.2, H - 1.5, s * (w / 2 - 0.15)], [0.42, H - 1.1, s * (w / 2 - 0.15)], [0.4, H - 0.6, s * (w / 2 - 0.15)], [0.72, H - 0.2, s * (w / 2 - 0.15)]], [0.08, 0.16, 0.15, 0.2], 6, C, 0);
  for (let i = 0; i <= 12; i++) { const z = -w / 2 + 0.2 + (i * (w - 0.4)) / 12; D.beam([-0.5, H, z], [-0.5, H + 1.1, z], i % 4 ? 0.025 : 0.06, BLACK); } D.beam([-0.5, H + 1.1, -w / 2 + 0.2], [-0.5, H + 1.1, w / 2 - 0.2], 0.05, BLACK);
  strip(D, 0.05, -w / 2, w / 2, 2.75, 4.25, 0x4f585b); p.board(3.4, 0.44, (c, W, Y) => { box(c, 0, 0, W, Y, '#4f585b'); write(c, 'THE BONGO ROOM', W / 2, Y / 2, W * 0.95, Y * 0.72, '#d8c48c', { font: SERIF, weight: 700, lit: true }); }, 0.07, 3.75, 0.4, { px: 64 });
  const A = p.thin; A.quad([0.1, 3.3, w / 2 - 0.3], [0.1, 3.3, -w / 2 + 0.3], [1.2, 2.75, -w / 2 + 0.3], [1.2, 2.75, w / 2 - 0.3], 0x2f8f7a, M.FABRIC); A.quad([1.2, 2.75, w / 2 - 0.3], [1.2, 2.75, -w / 2 + 0.3], [1.2, 2.5, -w / 2 + 0.3], [1.2, 2.5, w / 2 - 0.3], 0x267865, M.FABRIC);
}
/** 1472, 1889: four floors of red brick; in the middle a small stone gable, a wide arch and a narrow one over each other. */
function n1472(k: Kit) {
  const [, D, w] = front(k, -2060.7, 1268.87, -2066.45, 1263.95), R = 0x9c4836, C = 0xd8c9aa, H = 15.2, m = 1.7; wall(D, -w / 2, w / 2, 4.2, H - 0.6, R); wall(D, -m, m, 4.2, H + 0.2, R, 0.2); D.box(0.02, H + 0.28, 0, 0.46, 0.14, 2 * m + 0.2, 0x7d3a2c, CUT); for (const s of [1, -1]) D.box(0.02, H - 0.54, s * (w / 2 + m) / 2, 0.36, 0.14, w / 2 - m, 0x7d3a2c, CUT); for (const y of [4.8, 8.2, 11.6]) bar(D, 0, w, y, 0.18, 0.24, C);
  for (const s of [1, -1]) for (const y of [4.95, 8.35, 11.75]) { win(D, 0.08, y, s * (w / 2 + m) / 2, 0.95, 2.1, { cols: 1, rows: 2, trim: C, frame: BLACK, sill: false, lit: s > 0 && y < 9 && y > 8 }); bar(D, s * (w / 2 + m) / 2, 1.4, y + 2.26, 0.3, 0.18, C); }
  for (const s of [0.62, -0.62]) win(D, 0.2, 4.95, s, 1, 2, { cols: 1, rows: 2, trim: C, frame: BLACK, sill: false }); D.box(0.32, 7.12, 0, 0.3, 0.24, 2.8, C, CUT); D.tri([0.44, 7.24, 1.4], [0.44, 7.24, -1.4], [0.44, 7.85, 0], C, CUT); for (const s of [0.62, -0.62]) win(D, 0.2, 8.35, s, 1, 1.6, { cols: 1, rows: 1, trim: C, frame: BLACK, sill: false, lit: s > 0 });
  arc(D, 0.2, 9.95, 0, 0, 1.12, 0.03, GLASS, M.WINDOW, 0, Math.PI, 10); arc(D, 0.2, 9.95, 0, 1.12, 1.45, 0.14, 0x86402f, B, 0, Math.PI, 10); strip(D, 0.25, -1.12, 1.12, 9.9, 10.02, BLACK); win(D, 0.2, 11.75, 0, 0.9, 1.6, { cols: 1, rows: 2, trim: C, frame: BLACK, sill: false }); arc(D, 0.2, 13.35, 0, 0, 0.45, 0.03, GLASS, M.GLASS, 0, Math.PI, 8); arc(D, 0.2, 13.35, 0, 0.45, 0.72, 0.12, 0x86402f, B, 0, Math.PI, 8);
}

// ------------------------------------------------------------ Between Paulina and Wolcott ----
/** 1366, 1930s: brown brick in zigzags on both sides of a stepped middle, stone fins. An arcade with a bar. */
function n1366(k: Kit) {
  const [p, D, w] = front(k, -1798.37, 1493.02, -1803.96, 1488.25), H = 4.9, T = 0xa88c5c, L = 0xd6c8a4; wall(D, -w / 2, w / 2, 2.9, H, T); for (const [e, h] of [[w / 2 - 0.9, 0.35], [1.7, 0.8], [0.85, 1.25]]) { wall(D, -e, e, H - 0.05, H + h, T, 0.3); D.box(0.02, H + h + 0.05, 0, 0.42, 0.1, e * 2 + 0.1, L, CUT); }
  for (let i = 0; i < 9; i++) { const z = -w / 2 + 0.55 + (i * (w - 1.1)) / 8, m = 1 - Math.abs(i - 4) / 4; D.box(0.14, 3.9 + m * 0.5, z, 0.16, 1.5 + m, 0.13, i % 2 ? L : 0x7d6540, CUT, 'k'); for (const s of [1, -1]) D.beam([0.12, 3.35 + m * 0.6, z], [0.12, 3.9 + m * 0.6, z + s * 0.32], 0.09, i % 2 ? 0x7d6540 : L, CUT); }
  strip(D, 0.05, -w / 2, w / 2, 0, 2.95, 0x1d1e21, M.GLOSS); p.board(w - 1.1, 2.1, (c, W, Y) => { box(c, 0, 0, W, Y, '#17181b'); const q = ['#e0563f', '#3fa7c9', '#e8b83a', '#7ac06a', '#b06ad0', '#e07ab0']; for (let i = 0; i < 9; i++) { const x = W * (0.03 + i * 0.107), u = W * 0.08; box(c, x, Y * 0.3, u, Y * 0.66, '#2a2b30'); box(c, x + u * 0.1, Y * 0.42, u * 0.8, Y * 0.2, q[(i * 5) % 6]); box(c, x + u * 0.05, Y * 0.3, u * 0.9, Y * 0.08, q[(i * 7 + 2) % 6]); } }, 0.07, 1.4, 0, { px: 50 });
  p.board(3.4, 0.5, (c, W, Y) => { box(c, 0, 0, W, Y, '#1d1e21'); write(c, 'EMPORIUM', W / 2, Y / 2, W * 0.9, Y * 0.78, '#f2c14a', { font: SERIF, weight: 700, lit: true }); }, 0.09, 2.7, 0, { px: 60 });
}
/** 1383: dark blue glazed tiles over light blue frames. The piano bar that hung its yellow sign here for a quarter of a century closed in April 2025, so there is no name on it. */
function n1383(k: Kit) {
  const [, D, w] = front(k, -1830.85, 1438.04, -1825.55, 1442.66), A = 0x2d418c, F = 0x5f87b5; D.box(0.07, 3.55, 0, 0.14, 1.7, w, A, M.GLOSS, 'k'); for (let i = 1; i < 6; i++) strip(D, 0.145, -w / 2, w / 2, 2.7 + i * 0.28, 2.72 + i * 0.28, 0x223272); for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) { const z = -w / 2 + ((i + (j % 2) / 2) * w) / 12; if (z > -w / 2) strip(D, 0.146, z - 0.01, z + 0.01, 2.7 + j * 0.28, 2.98 + j * 0.28, 0x223272); }
  D.box(0.06, 1.3, 0, 0.12, 2.8, w, F, 0, 'kb'); for (const [z, u] of [[w / 2 - 1.05, 1.5], [-w / 2 + 1.05, 1.5]]) strip(D, 0.13, z - u / 2, z + u / 2, 0.85, 2.4, GLASS, M.WINDOW); strip(D, 0.13, -1.1, 1.1, 0.05, 2.45, 0x22262b, M.WINDOW); D.box(0.15, 1.2, 0, 0.06, 2.5, 0.08, F);
}
/** 1379: the record shop's name on the band over its windows. */
function n1379(k: Kit) { const [p, D, w] = front(k, -1825.09, 1442.82, -1814.65, 1451.9); D.box(0.14, 3.62, 0, 0.28, 1.36, w - 0.3, 0x1e1f22, 0, 'k'); p.board(9.4, 0.9, (c, W, Y) => { box(c, 0, 0, W, Y, '#1e1f22'); write(c, 'RECKLESS RECORDS', W / 2, Y / 2, W * 0.95, Y * 0.8, '#e8453a', { font: SANS, weight: 900, lit: true }); }, 0.3, 3.65, 0, { px: 50 }); }

/** Round pots of orange clay along the curb, with tall grass and flowers: the avenue got them in the 2020s, together with the narrow lanes at its crosswalks. */
function pots(k: Kit) {
  for (const [i, t] of [-9, -4, 1, 8, 15].entries()) { const x = -1957.24 + 0.77 * t - 0.65 * 3.7, z = 1330.36 + 0.64 * t + 0.76 * 3.7, p = k.at(x, z, i), D = p.draw, C = 0xc46f38; D.cyl(0, 0, -0.05, 0.86, 0.36, 0.47, 12, C, 0, false); D.cyl(0, 0, 0.78, 0.9, 0.52, 0.52, 12, 0xcf7a42); D.cyl(0, 0, 0.88, 0.92, 0.44, 0.44, 10, 0x4a3b2c); p.post(0, 0, 0.5, 0, 0.95);
    for (let j = 0; j < 9; j++) { const a = j * 2.4 + i, r = 0.12 + (j % 3) * 0.13; D.ball(Math.cos(a) * r, 0.98 + (j % 2) * 0.06, Math.sin(a) * r, 0.13, 0.11, 0.13, 5, [0x7b3f5c, 0x5f7f3f, 0x8fae5a, 0xc9a7c4, 0x4f6f3a][(j + i) % 5]); } for (let j = 0; j < 7; j++) { const a = j * 0.9 + i * 0.7; D.beam([Math.cos(a) * 0.05, 0.9, Math.sin(a) * 0.05], [Math.cos(a) * 0.34, 1.75 + (j % 3) * 0.16, Math.sin(a) * 0.34], 0.025, j % 2 ? 0x8a4a4a : 0x9a7d55); } }
}
/** What stands on this stretch, for one `quarter`. */
export const AVENUE: [id: string, x: number, z: number, r: number, ...parts: ((k: Kit) => void)[]][] = [['wp:avenue1415', -1908, 1373, 220, n1415], ['wp:avenue1425', -1932, 1352, 230, n1425, twins], ['wp:avenue1431', -1952, 1335, 230, n1431, lofts], ['wp:avenuepots', -1955, 1337, 90, pots], ['wp:avenuetower', -1912.5, 1331, 420, tower], ['wp:avenue1456', -2031, 1294, 210, n1456, n1460], ['wp:avenue1464', -2052, 1276, 220, n1464, n1466, n1470, n1472], ['wp:avenue1366', -1801, 1491, 170, n1366], ['wp:avenue1383', -1824, 1444, 180, n1383, n1379]];
/** Fronts one should see: the map has a tree before nearly all of them. */
export const SEEN: [number, number, number, number][] = [[-1912.6, 1368.5, -1903.4, 1376.4], [-1959, 1328.9, -1929.6, 1354], [-2025.6, 1298.6, -2037.2, 1289], [-2043.3, 1283.6, -2066.4, 1264], [-2108, 1227, -2117, 1220.5], [-2174, 1171.8, -2187, 1160.7], [-2220.6, 1131.2, -2236, 1118.5], [-2183, 1136.4, -2164.6, 1153], [-1797.5, 1493.8, -1805, 1487.3], [-1831.5, 1437.5, -1823, 1444.6]];
