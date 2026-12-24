import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { cornice, win, type Win } from '../exteriors/facade';
import { SERIF, write, type Kit } from '../exteriors/kit';
import { roofed, type XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';

/** Street corners and a drive-in of West Town after photographs. +x points out of a wall, z runs to the reader's left. */
const B = M.BRICK, CUT = M.CONCRETE, DARK = 0x26292b;
const wall = (S: Shape, l: number, y0: number, y1: number, c: number, code: number = B, x = 0, z = 0) => S.quad([x, y0, z + l / 2], [x, y0, z - l / 2], [x, y1, z - l / 2], [x, y1, z + l / 2], c, code);
const band = (S: Shape, l: number, y: number, h: number, d: number, c: number, code: number = CUT, z = 0) => S.box(d / 2, y + h / 2, z, d, h, l + d * 2, c, code, 'k');
const pane = (S: Shape, x: number, y: number, z: number, w: number, h: number, seed: number, o: Win = {}) => { win(S, x, y, z, w, h, { cols: w > 1.7 ? 2 : 1, rows: 2, frame: DARK, lit: rnd(seed) > 0.55, ...o }); if (rnd(seed * 3 + 1) > 0.6) S.quad([x + 0.035, y + h * 0.6, z + w / 2 - 0.06], [x + 0.035, y + h * 0.6, z - w / 2 + 0.06], [x + 0.035, y + h - 0.05, z - w / 2 + 0.06], [x + 0.035, y + h - 0.05, z + w / 2 - 0.06], 0xd6d0bc); };
/** Window with a pale stone over it whose ends hang down a little. */
const eared = (S: Shape, y: number, z: number, w: number, h: number, seed: number, stone: number, o: Win = {}) => { pane(S, 0.02, y, z, w, h, seed, { trim: stone, ...o }); S.box(0.06, y + h + 0.16, z, 0.13, 0.34, w + 0.5, stone, CUT, 'k'); for (const s of [1, -1]) S.box(0.06, y + h - 0.12, z + s * (w / 2 + 0.14), 0.13, 0.3, 0.22, stone, CUT, 'k'); };

/** Limestone front of two storeys on Milwaukee beside the little bank: broad shop windows, a door with a lantern between them, red-brown sashes above, stepped corner blocks. */
export const LIME: XZ[] = [[-1212.04, 2024.7], [-1211.59, 2036.35], [-1198.08, 2036.03], [-1198.37, 2023.05], [-1190.77, 2013.93], [-1200.61, 2005.37], [-1211.69, 2018.76]];
export function limeFront(k: Kit) {
  const C = 0xb9ae98, LINE = 0x9f947f, WOOD = 0x6b3d33, H = 9.6; house(k, { ring: LIME, y: 5.2, h: H, wall: C, side: 0xa58a70, code: CUT, to: [0.65, -0.76], parapet: 0.8, coping: LINE }, (S, l) => {
    wall(S, l, -1, H, C, CUT); for (let y = 0.8; y < H; y += 0.8) S.quad([0.012, y - 0.015, l / 2], [0.012, y - 0.015, -l / 2], [0.012, y + 0.015, -l / 2], [0.012, y + 0.015, l / 2], LINE); for (const s of [1, -1]) { S.box(0.18, 4.9, s * (l / 2 - 0.85), 0.36, 11.4, 1.6, C, CUT, 'kb'); S.box(0.2, H + 0.75, s * (l / 2 - 0.85), 0.7, 0.24, 1.8, LINE, CUT); S.box(0.38, 4.6, s * (l / 2 - 0.85), 0.05, 0.8, 0.8, LINE, 0, 'k'); win(S, 0.37, 0.1, s * (l / 2 - 0.85), 0.9, 2.3, { cols: 1, rows: 2, frame: DARK, sill: false }); }
    for (const z of [3, -3]) { win(S, 0.02, 0.6, z, 3.2, 3, { cols: 3, rows: 2, frame: 0x3f4a44, trim: LINE, lit: true }); win(S, 0.02, 5.4, z, 3.2, 1.9, { cols: 4, rows: 1, frame: WOOD, trim: LINE, lit: z > 0 }); } win(S, 0.02, 0.1, 0, 1.6, 3.4, { cols: 2, rows: 3, frame: 0x2f3a35, sill: false, lit: true }); win(S, 0.02, 5.4, 0, 1.7, 1.9, { cols: 2, rows: 1, frame: WOOD, trim: LINE }); S.box(0.35, 4.1, 0, 0.26, 0.6, 0.26, 0xffe2a6, M.LAMP); S.beam([0, 4.5, 0], [0.35, 4.5, 0], 0.05, DARK);
    for (const z of [5, 1.25, -1.25, -5]) S.box(0.08, 4.4, z, 0.16, 6.4, 0.4, C, CUT, 'k'); band(S, l - 3.2, 7.75, 0.3, 0.24, LINE); for (let j = 0; j < 16; j++) S.box(0.12, 8.15, -4.6 + (j * 9.2) / 15, 0.2, 0.24, 0.24, LINE, 0, 'k');
  });
}

/** The point where Noble Street meets Milwaukee: dark red brick with great arches over two storeys, a slate-coloured oriel on the corner, gables that climb toward it. */
export const POINT: XZ[] = [[-1029.73, 2154.01], [-1029.58, 2173.37], [-1023.95, 2173.57], [-1018.74, 2171.18], [-1013.66, 2165.58], [-1027.89, 2152.97], [-1028.5, 2152.8]];
export function noblePoint(k: Kit) {
  const RED = 0x864338, STONE = 0xcbbda0, SLATE = 0x3f484c, H = 14.6; house(k, { ring: POINT, y: 5.25, h: H, wall: RED, side: 0x8f6450, to: [[-1, 0], [0.66, -0.75], [-0.3, -0.95]], parapet: 0.8, coping: SLATE }, (S, l, i) => {
    wall(S, l, -1, H, RED); if (l < 4) return; const s0 = i === 4 ? -1 : 1, Z = (d: number) => s0 * (l / 2 - d); // d counts metres from the corner
    for (const y of [4.3, 7.75]) band(S, l, y, 0.2, 0.1, STONE); S.box(0.06, 3.75, 0, 0.2, 0.5, l, SLATE, 0, 'k'); S.box(0.1, 0.2, 0, 0.2, 1.3, l, 0xa89c84, M.ROCK, 'k');
    const n = 4, w = (l - 2) / n; for (let j = 0; j < n; j++) { const z = Z(1.9 + w * (j + 0.5)), r = w / 2 - 0.45; for (const e of [-0.72, 0.72]) { pane(S, 0.02, 4.75, z + e, 1.15, 2.4, j + e, { trim: STONE, frame: SLATE }); pane(S, 0.02, 8.2, z + e, 1.15, 2.1, j + e + 3, { trim: STONE, frame: SLATE }); pane(S, 0.02, 12.35, z + e, 0.85, 1.05, j + e + 6, { trim: STONE, frame: SLATE }); }
      const N = 10, y0 = 10.4, P = (t: number, q: number, x: number) => [x, y0 + Math.sin(t) * q * 0.72, z + Math.cos(t) * q]; for (let e = 0; e < N; e++) { const a = (Math.PI * e) / N, b = a + Math.PI / N; S.quad(P(a, r, 0.16), P(a, r + 0.42, 0.16), P(b, r + 0.42, 0.16), P(b, r, 0.16), 0x9b5344, B, true); S.quad(P(a, r, 0.16), P(a, r, 0), P(b, r, 0), P(b, r, 0.16), 0x9b5344, 0, true); } S.box(0.03, 10.6, z, 0.05, 0.5, 2.4, 0x9b5344, B, 'k'); for (const e of [1, -1]) S.box(0.08, 7.4, z + e * (r + 0.21), 0.16, 6, 0.42, RED, B, 'kb');
      if (j) win(S, 0.02, 0.95, z, w - 0.9, 2.6, { cols: 3, rows: 2, frame: SLATE, sill: false, lit: true }); else win(S, 0.02, 0.1, z, 1.6, 3.4, { cols: 2, rows: 3, frame: SLATE, sill: false, lit: true }); }
    // The parapet climbs toward the corner, small corbels under it.
    S.quad([0.02, H, Z(l)], [0.02, H, Z(1.6)], [0.02, H + 1.5, Z(1.6)], [0.02, H + 0.05, Z(l)], RED, B, true); S.quad([-0.3, H, Z(l)], [-0.3, H, Z(1.6)], [-0.3, H + 1.5, Z(1.6)], [-0.3, H + 0.05, Z(l)], RED, B, true); S.beam([-0.12, H + 0.1, Z(l)], [-0.12, H + 1.6, Z(1.5)], 0.34, SLATE); for (let j = 0; j < 26; j++) S.box(0.1, H - 0.5 + (j / 25) * 0, Z(1.8 + ((l - 2) * j) / 25), 0.2, 0.55, 0.24, 0x9b5344, 0, 'k');
    if (i === 0) { const z = Z(12.5); for (const y of [4.6, 8, 11.6]) { S.box(0.65, y, z, 1.3, 0.08, 3.4, DARK); for (let e = 0; e <= 8; e++) S.box(1.28, y + 0.5, z - 1.65 + e * 0.41, 0.035, 1, 0.035, DARK, 0, 'tb'); S.box(1.28, y + 1, z, 0.05, 0.05, 3.4, DARK); } for (const y of [4.6, 8]) S.beam([0.9, y, z - 1.4], [0.9, y + 3.4, z + 1.4], 0.12, DARK); }
  });
  // The oriel: three sides of dark panels and tall sashes from the second floor to the fourth.
  const p = k.at(-1028.5, 2153.2, Math.PI * 0.62, 5.25), S = p.draw, r = 1.75, y0 = 4, y1 = 13.6; for (let i = -1; i <= 1; i++) { p.frame(0, 0, 0, (i * Math.PI) / 4); const h = r * Math.tan(Math.PI / 8); S.quad([r, y0, h], [r, y0, -h], [r, y1, -h], [r, y1, h], SLATE); for (const y of [4.7, 7.9, 11]) { win(S, r + 0.02, y, 0, h * 2 - 0.36, 2.1, { cols: 1, rows: 2, frame: 0xd9d6cc, trim: SLATE, lit: i === 0 }); S.box(r + 0.03, y - 0.5, 0, 0.08, 0.6, h * 2 - 0.4, 0x4f595d, 0, 'k'); } S.box(r + 0.08, y1, 0, 0.36, 0.4, h * 2 + 0.3, SLATE); }
  p.frame(); for (let i = -2; i < 2; i++) { const a = ((i + 0.5) * Math.PI) / 4, R = r / Math.cos(Math.PI / 8), P = (t: number, q: number, y: number) => [Math.cos(t) * q, y, -Math.sin(t) * q]; const b = a + Math.PI / 4; S.quad(P(a, R, y0), P(b, R, y0), P(b, 0.3, y0 - 0.9), P(a, 0.3, y0 - 0.9), SLATE, 0, true); S.quad(P(a, R, y1 + 0.2), P(b, R, y1 + 0.2), P(b, 0.1, y1 + 0.5), P(a, 0.1, y1 + 0.5), SLATE, 0, true); }
}

/** Cleaver and Potomac: three storeys, a red front with a slate cornice and pale lintels, the long side of plainer brick with windows in twos and threes. */
export const POTOMAC: XZ[] = [[-1186.32, 1650.9], [-1186.14, 1658.54], [-1184.59, 1658.84], [-1161.11, 1658.12], [-1161.36, 1650.34]];
export function potomac(k: Kit) {
  const RED = 0x93463a, SIDE = 0x9d6750, STONE = 0xdcd2bb, SLATE = 0x4a5359, H = 12.5; house(k, { ring: POTOMAC, y: 4.4, h: H, wall: SIDE, side: SIDE, to: [[1, 0], [0, -1]], parapet: 0.7, coping: 0xb9ad97 }, (S, l, i) => {
    if (i === 3) { wall(S, l, -1, H, RED); for (const [f, y] of [4.7, 8.2].entries()) for (const z of [2.45, 0, -2.45]) eared(S, y, z, 1.1, 2.1, z + f, STONE); cornice(S, 0, H - 1, 0, l, 0.75, 1.2, SLATE, { step: 0.5, ends: 0.1 }); band(S, l, 3.7, 0.26, 0.2, 0x7d3a30, 0); S.box(0.05, 1.8, 0, 0.1, 3.7, l - 0.6, 0x9aa1a2, 0, 'k'); for (const z of [1.1, -1.9]) win(S, 0.11, 2, z, 2.4, 1.3, { cols: 2, rows: 1, frame: SLATE, trim: 0x9aa1a2, lit: true }); win(S, 0.11, 0.1, 3.1, 1, 2.7, { cols: 1, rows: 2, frame: SLATE, sill: false, lit: true }); return; }
    wall(S, l, -1, H, SIDE); wall(S, l, -1, 1, SLATE, 0, 0.06); for (const y of [1.7, 5.1, 8.5]) { for (const [z, n] of [[8.9, 3], [2.8, 2], [-1.6, 2], [-6, 2], [-10, 2]] as const) { for (let j = 0; j < n; j++) pane(S, 0.02, y + (n === 2 && z === 2.8 ? 0.5 : 0), z + (j - (n - 1) / 2) * 1.12, 0.92, n === 2 && z === 2.8 ? 1.4 : 1.95, z + j + y, { trim: STONE }); S.box(0.05, y + 2.1, z, 0.1, 0.24, n * 1.12 + 0.2, STONE, CUT, 'k'); } } S.box(0.05, 1.1, -3.8, 0.1, 2.2, 1, DARK, 0, 'k');
  });
}

/** Cleaver and Blackhawk, across from the park: a narrow red gable over a corner shop, the long side of pale brick under dormers and two chimneys. */
export const GABLE: XZ[] = [[-1173.62, 1448.62], [-1173.38, 1475.29], [-1172.46, 1475.3], [-1172.47, 1476.98], [-1165.46, 1476.88], [-1165.85, 1448.52]];
export function gableHouse(k: Kit) {
  const RED = 0x8e4438, PALE = 0xb6a583, STONE = 0xe2dac4, ROOF = 0x8c755c, SHOP = 0x3a4a40, H = 12, T = 15.9; house(k, { ring: GABLE, y: 4.4, h: H, wall: PALE, side: PALE, to: [[0, -1], [1, 0]], parapet: 0.05, coping: ROOF }, (S, l, i) => {
    if (i === 5) { wall(S, l, -1, H, RED); S.quad([0, H, l / 2], [0, H, -l / 2], [0, T, 0], [0, T, 0], RED, B); for (const s of [1, -1]) S.beam([0.12, H - 0.1, s * (l / 2 + 0.2)], [0.12, T + 0.1, 0], 0.3, SHOP); for (const [f, y] of [5, 8.4].entries()) for (const z of [2.4, 0, -2.4]) eared(S, y, z, 1.05, 2, z + f * 2, STONE); for (const z of [0.6, -0.6]) pane(S, 0.02, 12.3, z, 0.9, 1.6, z, { trim: STONE }); S.box(0.06, 14.1, 0, 0.13, 0.3, 2.8, STONE, CUT, 'k'); band(S, l, 4.1, 0.3, 0.2, 0x7a382e, 0); S.box(0.06, 1.8, 0, 0.12, 3.9, l - 1.4, SHOP, 0, 'k'); for (const z of [1.9, -0.1, -2.1]) { win(S, 0.13, 0.9, z, 1.7, 1.6, { cols: 1, rows: 1, frame: SHOP, trim: SHOP, lit: true }); win(S, 0.13, 2.65, z, 1.7, 0.7, { cols: 3, rows: 1, frame: SHOP, sill: false, lit: true }); } return; }
    wall(S, l, -1, H, PALE); S.box(0.03, 5.5, -l / 2 + 1.2, 0.06, 13, 2.4, RED, B, 'k'); const n = 8, s = (l - 3) / n; for (const y of [1.2, 5, 8.4]) for (let j = 0; j < n; j++) pane(S, 0.02, y, l / 2 - s * (j + 0.5), 1, 1.85, j + y, { trim: STONE, head: 0.2 }); for (const y of [5, 8.4]) eared(S, y, -l / 2 + 1.2, 1, 2, y, STONE);
  });
  const p = k.at(-1169.55, 1462.7, 0.0137, 4.4), S = p.draw; roofed(p, [0, -14.1], [0, 14.1], 3.95, H, T, ROOF, M.SHINGLE, { wall: PALE, wallCode: B, over: 0.3 });
  for (const v of [-6, 5]) { S.box(2.6, 14, v - 2.6, 0.9, 5, 0.9, RED, B, 'b'); S.box(2.6, 16.55, v - 2.6, 1.1, 0.16, 1.1, STONE, CUT); S.box(2.1, 13.4, v, 2.4, 1.7, 1.7, RED, B, 'kb'); win(S, 3.32, 12.8, v, 0.9, 1.3, { cols: 1, rows: 2, frame: DARK, trim: STONE }); for (const s of [1, -1]) S.quad([3.55, 14.15, v + s * 1.15], [0.6, 14.15, v + s * 1.15], [0.4, 15.2, v], [3.55, 15.2, v], ROOF, M.SHINGLE, true); S.quad([3.31, 14.2, v + 0.85], [3.31, 14.2, v - 0.85], [3.31, 15.1, v], [3.31, 15.1, v], RED, B); }
}

/** A drive-in on North Avenue near Elston: a cream box with red corners and big panes, open for breakfast. */
export const DRIVEIN: XZ[] = [[-976.98, 1060.18], [-975.01, 1062.97], [-962, 1056.04], [-965.3, 1049.61], [-965.15, 1049], [-965.76, 1048.99], [-976.47, 1054.55]];
export function driveIn(k: Kit) {
  const CREAM = 0xe6d9b4, RED = 0xb5342c, H = 4.5, ring: XZ[] = [[-979.6, 1056.2], [-975.01, 1062.97], [-962, 1056.04], [-965.76, 1048.99]]; house(k, { ring, y: 5, h: H, wall: CREAM, side: CREAM, code: 0, to: [[-0.8, 0.6], [0.5, 0.85], [0.88, -0.47], [-0.46, -0.89]], parapet: 0.5, coping: RED }, (S, l, i) => {
    wall(S, l, -1, H, CREAM, 0); for (const s of [1, -1]) S.box(0.06, 2, s * (l / 2 - 0.25), 0.12, 5, 0.5, RED, 0, 'k'); band(S, l, H - 0.2, 0.24, 0.12, RED, 0); band(S, l, -0.1, 0.4, 0.1, 0xb9b1a0); if (i === 0) return; S.box(0.06, 1.7, l / 6, 0.12, 3.2, 0.4, RED, 0, 'k'); const a = l / 2 - 0.6, m = l / 6; win(S, 0.02, 0.9, (a + m) / 2 + 0.1, a - m - 0.4, 1.8, { cols: 2, rows: 1, frame: RED, trim: RED, lit: true }); win(S, 0.02, 0.9, (m - l / 2) / 2 + 0.5, m + l / 2 - 2.2, 1.8, { cols: 3, rows: 1, frame: RED, trim: RED, lit: true }); win(S, 0.02, 0.05, -l / 2 + 1.15, 0.95, 2.6, { cols: 1, rows: 2, frame: 0x6a6f70, sill: false, lit: true }); S.box(0.3, 3.05, 0, 0.6, 0.12, l - 0.8, RED);
  });
}

/** Hamburger stand of 1937 at 1141 N Ashland: white glazed tile on a black foot, a round top that still names the price, two globes. */
export const STAND: XZ[] = [[-1434.98, 1907.86], [-1434.85, 1914.52], [-1428.85, 1914.41], [-1428.89, 1912.04], [-1427.86, 1912.03], [-1427.95, 1907.73]];
export function stand(k: Kit) {
  const W = 0xe9e6de, SEAM = 0xc9c5ba, K = 0x24282a; house(k, { ring: STAND, y: 5.35, h: 4.2, wall: W, side: W, code: 0, to: [[-1, 0], [0, 1], [0, -1], [1, 0]], parapet: 0.5, coping: W }, (S, l, i, p) => {
    wall(S, l, -1, 4.2, W, 0); wall(S, l, -1, 0.45, K, M.GLOSS, 0.03); for (let y = 0.75; y < 4.2; y += 0.42) S.quad([0.012, y - 0.01, l / 2], [0.012, y - 0.01, -l / 2], [0.012, y + 0.01, -l / 2], [0.012, y + 0.01, l / 2], SEAM); if (i) { if (l > 4) win(S, 0.02, 1.1, 0, 1.8, 1.3, { cols: 2, rows: 1, frame: K, trim: W, lit: true }); return; }
    win(S, 0.02, 0.05, 2.2, 1, 2.2, { cols: 1, rows: 1, frame: K, sill: false, lit: true }); win(S, 0.02, 0.85, 0, 1.9, 1.4, { cols: 1, rows: 1, frame: K, trim: W, lit: true }); win(S, 0.02, 1.5, -2.3, 0.9, 0.7, { cols: 1, rows: 1, frame: K, trim: W, lit: true });
    p.board(3.8, 0.8, (c, w, h) => { c.fillStyle = '#e9e6de'; c.fillRect(0, 0, w, h); c.fillStyle = '#24282a'; c.fillRect(0, 0, w, h * 0.12); c.fillRect(0, h * 0.88, w, h * 0.12); write(c, 'HAMBURGER', w / 2, h / 2, w * 0.92, h * 0.6, '#24382f', { weight: 800 }); }, 0.05, 3.15, 0, { on: true, px: 60 });
    const N = 12, r = 1, y0 = 4.15, P = (t: number, x: number) => [x, y0 + 0.35 + Math.sin(t) * r, Math.cos(t) * r]; S.box(-0.1, y0 + 0.18, 0, 0.3, 0.4, r * 2, W, 0); for (let j = 0; j < N; j++) { const a = (Math.PI * j) / N, b = a + Math.PI / N; for (const x of [0.05, -0.25]) S.quad([x, y0 + 0.35, 0], [x, y0 + 0.35, 0], P(b, x), P(a, x), W, 0, true); S.quad(P(a, 0.05), P(a, -0.25), P(b, -0.25), P(b, 0.05), SEAM, 0, true); } p.board(1.1, 1.1, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, '5¢', w / 2, h / 2, w * 0.8, h * 0.8, '#c0392f', { weight: 700, font: SERIF }); }, 0.08, y0 + 0.72, 0, { on: true, cut: true, px: 60 });
    for (const z of [3, -3]) { S.box(-0.1, 4.45, z, 0.36, 0.5, 0.5, W, 0, 'b'); S.ball(-0.1, 4.95, z, 0.25, 0.25, 0.25, 9, 0xfff3d6, M.LAMP); } for (const z of [1.9, -1.9]) { S.beam([0, 3.9, z], [0.5, 4.05, z], 0.04, K); S.cyl(0.5, z, 3.75, 4, 0.16, 0.06, 8, K); }
  });
}
/** Corner of Ashland and Wabansia: cream tile with a row of red checks, a blue band under the roof that says what there is. */
export const CHECKS: XZ[] = [[-1455.66, 848.04], [-1455.33, 864.04], [-1446.18, 863.81], [-1446.51, 847.81]];
export function checks(k: Kit) {
  const C = 0xe3d3a4, RED = 0xb0342f, BLUE = 0x27345c; house(k, { ring: CHECKS, y: 5, h: 3.7, wall: C, side: C, code: 0, to: [[-1, 0], [0, 1], [0, -1]], parapet: 0.4, coping: BLUE }, (S, l, i, p) => {
    wall(S, l, -1, 3.7, C, 0); wall(S, l, -1, 0.25, BLUE, 0, 0.03); const n = Math.round(l / 0.24); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n, y = 0.95 + (j % 2) * 0.2; S.quad([0.015, y, z + 0.12], [0.015, y, z - 0.12], [0.015, y + 0.2, z - 0.12], [0.015, y + 0.2, z + 0.12], RED); }
    S.box(0.08, 3.4, 0, 0.16, 0.6, l + 0.1, BLUE, 0, 'k'); const t = ['HOT DOGS · FISH · CHILI · POLISH', 'BURGERS · FRIES'][i ? 1 : 0]; p.board(Math.min(l - 0.6, 8.4), 0.46, (c, w, h) => { c.fillStyle = '#27345c'; c.fillRect(0, 0, w, h); write(c, t, w / 2, h / 2, w * 0.97, h * 0.8, '#e8c95a', { lit: true, weight: 800 }); }, 0.18, 3.4, 0, { on: true, px: 56 });
    if (i === 0) { for (const z of [6, 2.6, -1.2]) win(S, 0.02, 1.4, z, 2, 1.4, { cols: 2, rows: 1, frame: BLUE, trim: C, lit: true }); win(S, 0.02, 0.05, -4.4, 1.1, 2.3, { cols: 1, rows: 1, frame: BLUE, sill: false, lit: true }); } else { S.box(0.04, 1.1, l / 2 - 1.6, 0.08, 2.2, 1, RED, 0, 'k'); win(S, 0.02, 1.4, -l / 2 + 2, 1.6, 1.4, { cols: 2, rows: 1, frame: BLUE, trim: C, lit: true }); }
  });
}
