import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { cornice, shellTop, win, type Win } from '../exteriors/facade';
import { write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';
import { inside } from './northcenter-shops';

/** The corners round the Polish Triangle where Division, Ashland and Milwaukee meet, after photographs from the air and from the street. +x points out of a wall. */
const B = M.BRICK, CUT = M.CONCRETE, DARK = 0x26292b;
const wall = (S: Shape, l: number, y0: number, y1: number, c: number, code: number = B, x = 0, z = 0) => S.quad([x, y0, z + l / 2], [x, y0, z - l / 2], [x, y1, z - l / 2], [x, y1, z + l / 2], c, code);
const band = (S: Shape, l: number, y: number, h: number, d: number, c: number, code: number = CUT, z = 0) => S.box(d / 2, y + h / 2, z, d, h, l + d * 2, c, code, 'k');
const pane = (S: Shape, x: number, y: number, z: number, w: number, h: number, seed: number, o: Win = {}) => win(S, x, y, z, w, h, { cols: w > 1.7 ? 2 : 1, rows: 2, frame: DARK, lit: rnd(seed) > 0.55, ...o });

/** White house at the corner of Milwaukee and Division: seven round-headed windows in each of three storeys between flat piers, a cornice on brackets, a green
 *  band over the shop and a long green awning. Its other sides are bare brick. */
export const CORNER: XZ[] = [[-1383.42, 1862.7], [-1383.01, 1887.55], [-1379.38, 1890.47], [-1360.15, 1867.62], [-1366.04, 1862.23]];
export function whiteCorner(k: Kit) {
  const WHITE = 0xa1aba2, SHADE = 0xbdc5ba, GREEN = 0x2c4a3f, RED = 0x8a302e, H = 15.5; // grey green iron with a red cloth: street photo of 2019
  house(k, { ring: CORNER, y: 5.45, h: H, wall: WHITE, side: 0x9a7860, code: 0, to: [[0, -1], [0.7, -0.7]], parapet: 0.7, coping: SHADE }, (S, l, _i, p) => {
    wall(S, l, -1, H, WHITE, 0); const main = l > 12, n = main ? 7 : 3, s = (l - 0.6) / n;
    for (let j = 0; j < n; j++) { const z = l / 2 - 0.3 - s * (j + 0.5); for (const [f, y] of [4.75, 8.1, 11.35].entries()) { win(S, 0.02, y, z, 1.05, f ? 2.2 : 2.35, { arch: true, cols: 1, rows: 2, frame: DARK, trim: 0x3f4945, surround: 0.2, lit: rnd(j * 3 + f) > 0.6 }); S.box(0.14, y + (f ? 2.42 : 2.57), z, 0.28, 0.24, 0.5, 0x3f4945); } }
    for (let j = 0; j <= n; j++) S.box(0.07, 9.1, l / 2 - 0.3 - s * j, 0.14, 9.6, 0.3, WHITE, 0, 'kb'); for (const y of [7.75, 11.05]) band(S, l, y, 0.16, 0.12, SHADE, 0);
    cornice(S, 0, H - 1.2, 0, l, 0.8, 1.25, 0x89948b, { step: s / 2, ends: 0.2 }); for (let j = 0; j <= n; j++) S.box(0.2, H - 1.45, l / 2 - 0.3 - s * j, 0.4, 0.7, 0.26, 0x6f7a72);
    S.box(0.12, 4.05, 0, 0.24, 0.62, l, GREEN, 0, 'k'); S.box(0.06, 1.8, 0, 0.12, 3.9, l, WHITE, 0, 'k'); const m = main ? 5 : 1, t = (l - 1) / m; for (let j = 0; j < m; j++) { const z = l / 2 - 0.5 - t * (j + 0.5); if (j === 2 && main) win(S, 0.13, 0.05, z, 1.5, 2.7, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true }); else { S.box(0.14, 0.35, z, 0.1, 0.7, t - 0.5, RED, 0, 'k'); win(S, 0.13, 0.75, z, t - 0.5, 2.1, { cols: 3, rows: 1, frame: DARK, sill: false, lit: true }); } }
    const T = p.thin, a = -l / 2 + 0.5, b = l / 2 - 0.5, y = 2.75; T.quad([0.2, y + 1.1, b], [1.5, y, b], [1.5, y, a], [0.2, y + 1.1, a], RED, M.FABRIC); T.quad([1.5, y - 0.3, b], [1.5, y - 0.3, a], [1.5, y, a], [1.5, y, b], RED, M.FABRIC); for (const e of [a, b]) T.quad([0.2, y + 1.1, e], [0.2, y, e], [1.5, y, e], [1.5, y, e], RED, M.FABRIC);
  });
}

/** Bank of glazed white blocks opposite, with a flat gable and a carved wreath over each front, a dentil cornice at half height and a dark doorway at the corner. */
export const GLAZED: XZ[] = [[-1381.88, 1822.17], [-1369.77, 1832.48], [-1351.33, 1831.72], [-1352.59, 1799.54], [-1358.35, 1794.78]];
export function glazed(k: Kit) {
  const WHITE = 0xe0dccd, SHADE = 0xc8c3b2, BASE = 0x3a3c3e, H = 11, MID = 5.7, RED = 0xa82c37;
  house(k, { ring: GLAZED, y: 5.35, h: H, wall: WHITE, side: 0xb79f7d, code: 0, to: [[0, 1], [-0.7, 0.7], [1, 0]], parapet: 1, coping: SHADE }, (S, l, i, p) => {
    wall(S, l, -1, H, WHITE, 0); wall(S, l, -1, 0.7, BASE, CUT, 0.1); for (let y = 6.6; y < H - 0.6; y += 0.62) S.quad([0.015, y - 0.015, l / 2], [0.015, y - 0.015, -l / 2], [0.015, y + 0.015, -l / 2], [0.015, y + 0.015, l / 2], SHADE); cornice(S, 0, MID, 0, l, 0.65, 0.75, WHITE, { step: 0.5, ends: 0.1 }); band(S, l, 9.6, 0.24, 0.3, SHADE, 0);
    // Flat gables: one over the middle of a long front, one at the far end of a short one.
    const n = Math.max(1, Math.round(l / 9)), s = l / n; for (let j = 0; j < n; j++) {
      const z = l / 2 - s * (j + 0.5), w = Math.min(4.4, s / 2 - 0.3), gable = n === 1 || j % 2 === 0; win(S, 0.02, 6.95, z, 3, 2.3, { cols: 3, rows: 1, frame: DARK, trim: SHADE, surround: 0.2, lit: j % 2 === 0 }); S.box(0.12, 9.35, z, 0.24, 0.45, 0.4, SHADE);
      for (const e of [-w + 0.2, -2.2, 2.2, w - 0.2]) { S.box(0.06, 7.95, z + e, 0.12, 3.3, 0.42, WHITE, 0, 'k'); S.box(0.12, 9.4, z + e, 0.24, 0.24, 0.6, SHADE); S.box(0.06, 2.9, z + e, 0.12, 5.2, 0.5, WHITE, 0, 'k'); S.box(0.12, 5.35, z + e, 0.24, 0.24, 0.7, SHADE); }
      if (gable) { S.quad([0.12, 9.85, z + w + 0.4], [0.12, 9.85, z - w - 0.4], [0.12, 11.75, z], [0.12, 11.75, z], WHITE); for (const q of [1, -1]) S.beam([0.3, 9.85, z + q * (w + 0.5)], [0.3, 11.85, z], 0.3, WHITE); shellTop(S, 0.12, 10.1, z, 0.75, 0.14, SHADE, WHITE, SHADE, 8, 1.1); for (const q of [1, -1]) S.beam([0.18, 10.15, z + q * 0.8], [0.18, 10.25, z + q * 2], 0.24, SHADE); }
      if (i === 2 && j === 0) { S.box(0.14, 1.9, z, 0.28, 4, 3.4, BASE, CUT, 'k'); win(S, 0.29, 0.1, z, 1.9, 2.8, { cols: 2, rows: 1, frame: 0x1d1f20, sill: false, lit: true }); shellTop(S, 0.1, 3.9, z, 0.8, 0.3, BASE, 0x4a4c4e, BASE, 8); }
      else { win(S, 0.02, 0.9, z, 3.6, 2.3, { cols: 3, rows: 1, frame: DARK, sill: false, lit: true, trim: SHADE }); const T = p.thin, a = z - 2, b = z + 2; T.quad([0.05, 4.5, b], [1.3, 3.3, b], [1.3, 3.3, a], [0.05, 4.5, a], RED, M.FABRIC); T.quad([1.3, 3, b], [1.3, 3, a], [1.3, 3.3, a], [1.3, 3.3, b], RED, M.FABRIC); for (const e of [a, b]) T.quad([0.05, 4.5, e], [0.05, 3.3, e], [1.3, 3.3, e], [1.3, 3.3, e], RED, M.FABRIC); }
    }
  });
}

/** Two between the theater and Ashland Avenue: brown brick over a red shop, a grey gabled one with a tavern below; then, past the barber's (landmarks/pinball), the low corner in mustard yellow under a red band (street photo of 2019). */
export const BROWNONE: XZ[] = [[-1410.71, 1863.85], [-1410.29, 1887.33], [-1403.12, 1887.23], [-1403.7, 1863.75]], GABLED: XZ[] = [[-1418.18, 1863.8], [-1417.27, 1902.2], [-1410.71, 1901.96], [-1411.62, 1863.54]], STRIPED: XZ[] = [[-1435.9, 1868.53], [-1435.4, 1902.68], [-1425.95, 1902.6], [-1426.57, 1864.49], [-1432.05, 1864.6]];
export function divisionRow(k: Kit) {
  const N: XZ = [0, -1]; house(k, { ring: BROWNONE, y: 5.3, h: 11.6, wall: 0x8d5546, side: 0xa48c70, to: N, parapet: 0.8, coping: 0xd2c7ae }, (S, l) => {
    wall(S, l, -1, 11.6, 0x8d5546); for (const y of [4.6, 7.9]) { pane(S, 0.02, y, 1.35, 2.5, 2, y, { cols: 3, rows: 2, frame: 0xe9e6dc, trim: 0xd2c7ae, surround: 0.14 }); pane(S, 0.02, y, -1.9, 1.15, 2, y + 1, { frame: 0xe9e6dc, trim: 0xd2c7ae, surround: 0.14 }); } band(S, l, 11, 0.22, 0.12, 0xd2c7ae); S.box(0.07, 1.8, 0, 0.14, 3.8, l, 0x5a2a2c, 0, 'k'); win(S, 0.15, 0.5, 1.5, 3, 2.5, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true }); win(S, 0.15, 0.1, -1.6, 2, 2.9, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true });
  });
  house(k, { ring: GABLED, y: 5.1, h: 6.3, wall: 0x9a968c, side: 0x8d897f, to: N, parapet: 0.1, coping: 0x8d897f }, (S, l, _i, p) => {
    wall(S, l, -1, 6.3, 0x9a968c, M.STONE); S.quad([0, 6.3, l / 2], [0, 6.3, -l / 2], [0, 9.3, 0], [0, 9.3, 0], 0x9a968c, M.STONE); const D = 36; for (const s of [1, -1]) S.quad([0.35, 6.1, s * (l / 2 + 0.25)], [-D, 6.1, s * (l / 2 + 0.25)], [-D, 9.45, 0], [0.35, 9.45, 0], 0x5d6466, M.SHINGLE, true); S.quad([-D, 6.3, -l / 2], [-D, 6.3, l / 2], [-D, 9.3, 0], [-D, 9.3, 0], 0x8d897f, B); for (const s of [1, -1]) S.beam([0.3, 6.1, s * (l / 2 + 0.2)], [0.3, 9.4, 0], 0.2, 0xd8d4c8);
    for (const z of [1.6, -1.6]) pane(S, 0.02, 4.3, z, 1.5, 1.5, z, { cols: 2, rows: 2, frame: 0xe9e6dc, trim: 0xd8d4c8, surround: 0.1 }); S.box(0.06, 1.6, 0, 0.12, 3.6, l, 0x232526, 0, 'k'); for (const z of [2.1, -2.1]) win(S, 0.13, 1.2, z, 1.5, 1.2, { cols: 1, rows: 1, frame: 0xe9e6dc, trim: 0xe9e6dc, surround: 0.12, lit: true }); win(S, 0.13, 0.05, 0, 1.1, 2.4, { cols: 1, rows: 2, frame: 0x4a3a30, sill: false, lit: true }); S.box(0.16, 3.05, 0, 0.08, 0.4, 2, 0xd9d3c0, 0, 'k'); p.slopes([0, -19], [0, 19], l / 2, 6.3, 9.3);
  });
  house(k, { ring: STRIPED, y: 5.3, h: 4.8, wall: 0xbf8f48, side: 0xa58a62, code: 0, to: [[0, -1], [-1, 0], [-0.7, -0.7]], parapet: 0.8, coping: 0xa82c37 }, (S, l, i, p) => {
    wall(S, l, -1, 4.8, 0xbf8f48, 0); band(S, l, 3.6, 0.95, 0.12, 0xa82c37, 0); band(S, l, -0.2, 0.5, 0.12, 0x8a6a3a, 0); if (i === 4) { win(S, 0.02, 0.1, 0, 2, 2.6, { cols: 2, rows: 1, frame: 0xc7cbce, sill: false, lit: true }); return; } const n = Math.max(1, Math.round(l / 4.2)); for (let j = 0; j < Math.min(n, 5); j++) { const z = l / 2 - (l / n) * (j + 0.5); win(S, 0.02, 0.75, z, 2.8, 1.9, { cols: 2, rows: 1, frame: 0x8f9799, trim: 0xbf8f48, lit: true }); inside(p, 'cafe', 0.055, 0.78, 2.62, z - 1.36, z + 1.36, j % 3); }
  });
}

/** Noble Square: the two ends of the tower are blank, large pale slabs from the ground to the roof, in three planes. */
export const SQUARE: XZ[] = [[-1311.47, 1862.99], [-1311.3, 1871.4], [-1308.13, 1871.34], [-1307.88, 1882.85], [-1260.54, 1881.86], [-1260.77, 1871.34], [-1257.34, 1871.27], [-1257.54, 1861.87]];
export function squareEnds(k: Kit) {
  const C = 0xd6d0b8, L = 0xb9b39c, H = 78; for (const i of [0, 1, 2, 4, 5, 6]) {
    const a = SQUARE[i], b = SQUARE[i + 1], p: Place = k.wall(a[0], a[1], b[0], b[1], 5.32), S = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]); S.quad([0.12, -0.4, l / 2 + 0.06], [0.12, -0.4, -l / 2 - 0.06], [0.12, H, -l / 2 - 0.06], [0.12, H, l / 2 + 0.06], C, 0); if (l < 4) continue;
    for (let y = 5.6; y < H - 1; y += 5.6) S.quad([0.14, y - 0.03, l / 2], [0.14, y - 0.03, -l / 2], [0.14, y + 0.03, -l / 2], [0.14, y + 0.03, l / 2], L); const n = Math.round(l / 2.8); for (let j = 1; j < n; j++) { const z = -l / 2 + (l * j) / n; S.quad([0.14, 0, z + 0.03], [0.14, 0, z - 0.03], [0.14, H, z - 0.03], [0.14, H, z + 0.03], L); }
  }
}

/** The tall bank hall next to them, once a theater, after a street picture of 2019: a field of dark grey plates in a broad frame of pale stone, a band of glass at the sidewalk with the bank's board over it. */
export function bankFront(k: Kit) {
  const p: Place = k.wall(-1404.74, 1803.1, -1387.83, 1817.21, 5.34), S = p.draw, l = 22, L = l / 2, FIELD = 0x5a5d5e, LINE = 0x474a4b, STONE = 0xd6d1c4, q = (a: number, b: number, y0: number, y1: number, x: number, c: number) => S.quad([x, y0, b], [x, y0, a], [x, y1, a], [x, y1, b], c); wall(S, l, 3.9, 16, FIELD, 0, 0.1);
  for (let y = 5.9; y < 15.5; y += 1.95) q(-L, L, y - 0.03, y + 0.03, 0.12, LINE); for (let j = 1; j < 14; j++) { const z = -L + (l * j) / 14; q(z - 0.03, z + 0.03, 3.9, 16, 0.12, LINE); }
  for (const s of [1, -1]) S.box(0.3, 7.7, s * (L - 0.45), 0.6, 16.6, 0.9, STONE, CUT, 'kb'); S.box(0.3, 15.75, 0, 0.6, 0.7, l, STONE, CUT); S.box(0.1, 16.15, 0, 0.7, 0.14, l + 0.2, 0xb9b09a, CUT);
  q(-L, L, -0.4, 3.9, 0.1, 0x2c2f31); for (let j = 0; j < 6; j++) { const z = -L + 0.9 + ((l - 1.8) * (j + 0.5)) / 6; if (j === 2) { win(S, 0.12, 0.05, z, 2, 3, { cols: 2, rows: 1, frame: 0xaab0b2, sill: false, lit: true }); for (const e of [0.1, -0.1]) S.box(0.22, 1.2, z + e, 0.05, 0.7, 0.05, 0xc9cdce, 0, 'k'); } else win(S, 0.12, 0.45, z, 3.1, 2.55, { cols: 2, rows: 1, frame: 0xaab0b2, sill: false, lit: j !== 4 }); }
  S.box(0.22, 3.7, 0, 0.44, 0.95, l - 1.8, 0x2c3f63, 0, 'k'); p.board(7.6, 0.72, (c, w, h) => { c.fillStyle = '#2c3f63'; c.fillRect(0, 0, w, h); write(c, 'FIFTH THIRD BANK', w / 2, h / 2, w * 0.94, h * 0.8, '#eef1f4', { lit: true, weight: 700 }); }, 0.45, 3.7, 4.2, { on: true, px: 60 });
}
