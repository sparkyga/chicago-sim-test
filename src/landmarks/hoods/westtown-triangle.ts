import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { cornice, shellTop, win, type Win } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';

/** The corners round the Polish Triangle where Division, Ashland and Milwaukee meet, after photographs from the air and from the street. +x points out of a wall. */
const B = M.BRICK, CUT = M.CONCRETE, DARK = 0x26292b;
const wall = (S: Shape, l: number, y0: number, y1: number, c: number, code: number = B, x = 0, z = 0) => S.quad([x, y0, z + l / 2], [x, y0, z - l / 2], [x, y1, z - l / 2], [x, y1, z + l / 2], c, code);
const band = (S: Shape, l: number, y: number, h: number, d: number, c: number, code: number = CUT, z = 0) => S.box(d / 2, y + h / 2, z, d, h, l + d * 2, c, code, 'k');
const pane = (S: Shape, x: number, y: number, z: number, w: number, h: number, seed: number, o: Win = {}) => win(S, x, y, z, w, h, { cols: w > 1.7 ? 2 : 1, rows: 2, frame: DARK, lit: rnd(seed) > 0.55, ...o });

/** White house at the corner of Milwaukee and Division: seven round-headed windows in each of three storeys between flat piers, a cornice on brackets, a green
 *  band over the shop and a long green awning. Its other sides are bare brick. */
export const CORNER: XZ[] = [[-1383.42, 1862.7], [-1383.01, 1887.55], [-1379.38, 1890.47], [-1360.15, 1867.62], [-1366.04, 1862.23]];
export function whiteCorner(k: Kit) {
  const WHITE = 0xd9e2dc, SHADE = 0xbccac2, GREEN = 0x2f6350, RED = 0x24483c, H = 15.5;
  house(k, { ring: CORNER, y: 5.45, h: H, wall: WHITE, side: 0x9a7860, code: 0, to: [[0, -1], [0.7, -0.7]], parapet: 0.7, coping: SHADE }, (S, l, _i, p) => {
    wall(S, l, -1, H, WHITE, 0); const main = l > 12, n = main ? 7 : 3, s = (l - 0.6) / n;
    for (let j = 0; j < n; j++) { const z = l / 2 - 0.3 - s * (j + 0.5); for (const [f, y] of [4.75, 8.1, 11.35].entries()) { win(S, 0.02, y, z, 1.05, f ? 2.2 : 2.35, { arch: true, cols: 1, rows: 2, frame: DARK, trim: SHADE, surround: 0.12, lit: rnd(j * 3 + f) > 0.6 }); S.box(0.1, y + 2.5, z, 0.2, 0.2, 0.3, SHADE); } }
    for (let j = 0; j <= n; j++) S.box(0.07, 9.1, l / 2 - 0.3 - s * j, 0.14, 9.6, 0.3, WHITE, 0, 'kb'); for (const y of [7.75, 11.05]) band(S, l, y, 0.16, 0.12, SHADE, 0);
    cornice(S, 0, H - 1.2, 0, l, 0.75, 1.25, WHITE, { step: s / 2, ends: 0.2 }); for (let j = 0; j <= n; j++) S.box(0.2, H - 1.45, l / 2 - 0.3 - s * j, 0.4, 0.6, 0.24, 0x4a5a54);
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

/** Three between the theater and Ashland Avenue: brown brick over a red shop, a grey gabled one with a tavern below, a dark one with a wall of glass; then the low white corner with its red stripe. */
export const BROWNONE: XZ[] = [[-1410.71, 1863.85], [-1410.29, 1887.33], [-1403.12, 1887.23], [-1403.7, 1863.75]], GABLED: XZ[] = [[-1418.18, 1863.8], [-1417.27, 1902.2], [-1410.71, 1901.96], [-1411.62, 1863.54]], GLASSED: XZ[] = [[-1426.26, 1864.49], [-1425.34, 1902.15], [-1418.18, 1901.89], [-1418.94, 1864.39]], STRIPED: XZ[] = [[-1435.9, 1868.53], [-1435.4, 1902.68], [-1425.95, 1902.6], [-1426.57, 1864.49], [-1432.05, 1864.6]];
export function divisionRow(k: Kit) {
  const N: XZ = [0, -1]; house(k, { ring: BROWNONE, y: 5.3, h: 11.6, wall: 0x8d5546, side: 0xa48c70, to: N, parapet: 0.8, coping: 0xd2c7ae }, (S, l) => {
    wall(S, l, -1, 11.6, 0x8d5546); for (const y of [4.6, 7.9]) { pane(S, 0.02, y, 1.35, 2.5, 2, y, { cols: 3, rows: 2, frame: 0xe9e6dc, trim: 0xd2c7ae, surround: 0.14 }); pane(S, 0.02, y, -1.9, 1.15, 2, y + 1, { frame: 0xe9e6dc, trim: 0xd2c7ae, surround: 0.14 }); } band(S, l, 11, 0.22, 0.12, 0xd2c7ae); S.box(0.07, 1.8, 0, 0.14, 3.8, l, 0x5a2a2c, 0, 'k'); win(S, 0.15, 0.5, 1.5, 3, 2.5, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true }); win(S, 0.15, 0.1, -1.6, 2, 2.9, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true });
  });
  house(k, { ring: GABLED, y: 5.1, h: 6.3, wall: 0x9a968c, side: 0x8d897f, to: N, parapet: 0.1, coping: 0x8d897f }, (S, l, _i, p) => {
    wall(S, l, -1, 6.3, 0x9a968c, M.STONE); S.quad([0, 6.3, l / 2], [0, 6.3, -l / 2], [0, 9.3, 0], [0, 9.3, 0], 0x9a968c, M.STONE); const D = 36; for (const s of [1, -1]) S.quad([0.35, 6.1, s * (l / 2 + 0.25)], [-D, 6.1, s * (l / 2 + 0.25)], [-D, 9.45, 0], [0.35, 9.45, 0], 0x5d6466, M.SHINGLE, true); S.quad([-D, 6.3, -l / 2], [-D, 6.3, l / 2], [-D, 9.3, 0], [-D, 9.3, 0], 0x8d897f, B); for (const s of [1, -1]) S.beam([0.3, 6.1, s * (l / 2 + 0.2)], [0.3, 9.4, 0], 0.2, 0xd8d4c8);
    for (const z of [1.6, -1.6]) pane(S, 0.02, 4.3, z, 1.5, 1.5, z, { cols: 2, rows: 2, frame: 0xe9e6dc, trim: 0xd8d4c8, surround: 0.1 }); S.box(0.06, 1.6, 0, 0.12, 3.6, l, 0x232526, 0, 'k'); for (const z of [2.1, -2.1]) win(S, 0.13, 1.2, z, 1.5, 1.2, { cols: 1, rows: 1, frame: 0xe9e6dc, trim: 0xe9e6dc, surround: 0.12, lit: true }); win(S, 0.13, 0.05, 0, 1.1, 2.4, { cols: 1, rows: 2, frame: 0x4a3a30, sill: false, lit: true }); S.box(0.16, 3.05, 0, 0.08, 0.4, 2, 0xd9d3c0, 0, 'k'); p.slopes([0, -19], [0, 19], l / 2, 6.3, 9.3);
  });
  house(k, { ring: GLASSED, y: 5.3, h: 7.5, wall: 0x453a36, side: 0x8f7a66, to: N, parapet: 0.6, coping: 0x33302e }, (S, l) => {
    wall(S, l, -1, 7.5, 0x453a36); S.quad([0.02, 3.9, l / 2 - 0.6], [0.02, 3.9, -l / 2 + 0.6], [0.02, 6.5, -l / 2 + 0.6], [0.02, 6.5, l / 2 - 0.6], 0x6f8a94, M.WINDOW); for (let j = 0; j <= 6; j++) S.box(0.05, 5.2, -l / 2 + 0.6 + ((l - 1.2) * j) / 6, 0.08, 2.7, 0.07, 0xb9bdbb, 0, 'ktb'); for (const y of [3.9, 6.5]) S.box(0.05, y, 0, 0.1, 0.1, l - 1.1, 0xb9bdbb, 0, 'k'); S.box(0.1, 3.2, 0, 0.2, 0.9, l, 0x17181a, 0, 'k'); win(S, 0.02, 0.1, 0.9, 3.4, 2.5, { cols: 3, rows: 1, frame: 0x17181a, sill: false, lit: true }); win(S, 0.02, 0.1, -2.2, 1.2, 2.5, { cols: 1, rows: 1, frame: 0x17181a, sill: false, lit: true });
  });
  house(k, { ring: STRIPED, y: 5.3, h: 4.8, wall: 0xdedcd3, side: 0xb8b0a2, code: 0, to: [[0, -1], [-1, 0], [-0.7, -0.7]], parapet: 0.8, coping: 0xa82c37 }, (S, l, i) => {
    wall(S, l, -1, 4.8, 0xdedcd3, 0); band(S, l, 3.85, 0.5, 0.12, 0xa82c37, 0); band(S, l, -0.2, 0.65, 0.12, 0xa82c37, 0); if (i === 4) { win(S, 0.02, 0.1, 0, 2, 2.6, { cols: 2, rows: 1, frame: 0xc7cbce, sill: false, lit: true }); return; } const n = Math.max(1, Math.round(l / 4.2)); for (let j = 0; j < Math.min(n, 5); j++) win(S, 0.02, 0.75, l / 2 - (l / n) * (j + 0.5), 2.8, 1.9, { cols: 2, rows: 1, frame: 0x8f9799, trim: 0xdedcd3, lit: true });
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

/** The tall bank hall next to them, once a theater: nothing but smooth cream plates over a row of shop glass. */
export function bankFront(k: Kit) {
  const p: Place = k.wall(-1404.74, 1803.1, -1387.83, 1817.21, 5.34), S = p.draw, l = 22; wall(S, l, 4.4, 16, 0xddd5c1, CUT, 0.1); for (const y of [7.3, 10.2, 13.1]) S.quad([0.12, y - 0.025, l / 2], [0.12, y - 0.025, -l / 2], [0.12, y + 0.025, -l / 2], [0.12, y + 0.025, l / 2], 0xb9b09a); for (let j = 1; j < 5; j++) { const z = -l / 2 + (l * j) / 5; S.quad([0.12, 4.4, z + 0.025], [0.12, 4.4, z - 0.025], [0.12, 16, z - 0.025], [0.12, 16, z + 0.025], 0xb9b09a); }
  S.box(0.08, 2, 0, 0.16, 4.8, l, 0x8f8f8a, CUT, 'k'); for (let j = 0; j < 5; j++) win(S, 0.17, 0.5, -l / 2 + (l * (j + 0.5)) / 5, 3.5, 2.9, { cols: 3, rows: 1, frame: DARK, sill: false, lit: true }); S.box(0.7, 4.2, 0, 1.4, 0.3, l, 0xddd5c1, CUT); S.box(0.1, 16.05, 0, 0.5, 0.2, l + 0.2, 0xb9b09a, CUT);
}
