import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { cornice, shellTop, win, type Win } from '../exteriors/facade';
import { SERIF, write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';

/** Single houses on Noble, Division, Milwaukee and Augusta after photographs of 2025. +x points out of a wall, z runs to the reader's left. */
const B = M.BRICK, CUT = M.CONCRETE, DARK = 0x26292b;
const wall = (S: Shape, l: number, y0: number, y1: number, c: number, code: number = B, x = 0, z = 0) => S.quad([x, y0, z + l / 2], [x, y0, z - l / 2], [x, y1, z - l / 2], [x, y1, z + l / 2], c, code);
const band = (S: Shape, l: number, y: number, h: number, d: number, c: number, code: number = CUT, z = 0) => S.box(d / 2, y + h / 2, z, d, h, l + d * 2, c, code, 'k');
const letters = (p: Place, t: string, x: number, y: number, z: number, w: number, h: number, c: string, font = SERIF) => p.board(w, h, (q, W, H) => { q.clearRect(0, 0, W, H); write(q, t, W / 2, H / 2, W * 0.98, H * 0.9, c, { font, weight: 700 }); }, x, y, z, { on: true, cut: true, px: 60 });
const pane = (S: Shape, x: number, y: number, z: number, w: number, h: number, seed: number, o: Win = {}) => { win(S, x, y, z, w, h, { cols: w > 1.7 ? 2 : 1, rows: 2, frame: DARK, lit: rnd(seed) > 0.55, ...o }); if (rnd(seed * 3 + 1) > 0.6) S.quad([x + 0.035, y + h * 0.6, z + w / 2 - 0.06], [x + 0.035, y + h * 0.6, z - w / 2 + 0.06], [x + 0.035, y + h - 0.05, z - w / 2 + 0.06], [x + 0.035, y + h - 0.05, z + w / 2 - 0.06], 0xd6d0bc); };

/** Parish hall of Holy Trinity beside the church: red-brown brick and limestone, corner bays, a porch of stone with a balustrade over the door. */
export const HALL: XZ[] = [[-1073.65, 1984.8], [-1073.6, 1998.37], [-1053.63, 1998.38], [-1053.68, 1984.66]];
export function parishHall(k: Kit) {
  const RED = 0x8c5c4a, STONE = 0xd8cdb4, H = 14.5; house(k, { ring: HALL, y: 4.95, h: H, wall: RED, side: 0xb9a184, to: [1, 0], parapet: 0.9, coping: STONE }, (S, l, _i, p) => {
    wall(S, l, -1, H, RED); wall(S, l, -1, 0.8, STONE, CUT, 0.08); for (const y of [2.75, 6.7]) band(S, l, y, 0.26, 0.14, STONE); cornice(S, 0, H - 1.5, 0, l, 0.55, 0.8, STONE, { step: 0.6, code: CUT, ends: 0 });
    for (const s of [1, -1]) { S.box(0.2, 7, s * 5, 0.4, 14, 2.9, RED, B, 'kb'); S.box(0.24, H - 1.1, s * 5, 0.8, 0.5, 3.2, STONE, CUT); for (const [f, y] of [0.95, 3.5, 7.4, 10.6].entries()) { pane(S, 0.41, y, s * 5, f ? 1.5 : 1.1, f ? 2.2 : 1.3, f + s, { trim: STONE, surround: 0.26, cols: 1 }); if (f === 3) shellTop(S, 0.42, 12.9, s * 5, 0.6, 0.12, STONE, 0xc7bb9f, STONE, 6); } }
    for (const z of [-2.55, -0.85, 0.85, 2.55]) for (const y of [7.5, 10.6]) pane(S, 0.02, y, z, 1.15, 2.1, z * 3 + y, { trim: STONE, surround: 0.18, cols: 1 }); for (const z of [-2.6, 2.6]) { pane(S, 0.02, 3.5, z, 1.2, 2.2, z, { trim: STONE, surround: 0.2 }); pane(S, 0.02, 0.95, z, 1, 1.3, z + 1, { trim: STONE, surround: 0.24 }); }
    // The door between flat pillars, a small gable, and the long balcony on brackets over the first floor.
    for (const s of [1, -1]) S.box(0.3, 2, s * 1.1, 0.6, 4.4, 0.4, STONE, CUT, 'kb'); S.box(0.36, 4.3, 0, 0.8, 0.34, 2.9, STONE, CUT); for (const s of [1, -1]) S.quad([0.74, 4.45, s * 1.45], [0.74, 4.45, 0], [0.74, 5.2, 0], [0.74, 5.2, 0], STONE, CUT, true); win(S, 0.1, 0.5, 0, 1.6, 3, { cols: 2, rows: 3, frame: 0x6b4126, sill: false, lit: true }); S.box(0.7, 0.2, 0, 1.4, 0.6, 2.4, STONE, CUT, 'kb'); p.bump(0, 1.2, -1.2, 1.2, -1, 0.45);
    S.box(0.45, 6.75, 0, 0.9, 0.24, 6.9, STONE, CUT); S.box(0.8, 7.55, 0, 0.16, 0.12, 6.9, STONE, CUT); for (let j = 0; j <= 20; j++) S.box(0.8, 7.2, -3.35 + j * 0.335, 0.11, 0.62, 0.13, STONE, 0, 'tb'); for (const z of [-2.9, -1.4, 1.4, 2.9]) S.box(0.35, 6.4, z, 0.6, 0.5, 0.3, STONE, CUT);
  });
}

/** Its rectory: yellow brick of the fifties, low barred windows, strips of ribbed stone between the windows of three floors. */
export const RECTORY: XZ[] = [[-1075.51, 2008.1], [-1075.28, 2017.71], [-1063.08, 2017.35], [-1062.87, 2028.63], [-1060.28, 2028.5], [-1060.15, 2030.94], [-1053.9, 2030.83], [-1054.01, 2026.11], [-1052.79, 2026.12], [-1053.12, 2010.12], [-1053.89, 2010.11], [-1054.02, 2007.52]];
export function rectory(k: Kit) {
  const Y = 0xc9a262, STONE = 0xd9cfb8, H = 12.5; house(k, { ring: RECTORY, y: 4.95, h: H, wall: Y, side: Y, to: [[1, 0], [-1, 0], [0, 1], [0, -1]], parapet: 0.6, coping: STONE }, (S, l) => {
    wall(S, l, -1, H, Y); band(S, l, 2.6, 0.18, 0.1, STONE); band(S, l, H - 0.35, 0.3, 0.1, STONE); for (let j = 0; j < 5; j++) S.quad([0.015, 0.2 + j * 0.45, l / 2], [0.015, 0.2 + j * 0.45, -l / 2], [0.015, 0.27 + j * 0.45, -l / 2], [0.015, 0.27 + j * 0.45, l / 2], 0xa8834b); if (l < 2.6) return;
    const n = Math.max(1, Math.round(l / 2.05)), s = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + s * (j + 0.5); win(S, 0.02, 0.75, z, 1.15, 1.2, { cols: 4, rows: 2, frame: 0xd8d8d2, trim: STONE }); if (j % 4 !== 2) for (const y of [5.15, 8.3]) { S.box(0.03, y, z, 0.06, 1.15, 1.2, STONE, CUT, 'k'); for (const e of [-0.4, -0.13, 0.13, 0.4]) S.quad([0.065, y - 0.57, z + e + 0.03], [0.065, y - 0.57, z + e - 0.03], [0.065, y + 0.57, z + e - 0.03], [0.065, y + 0.57, z + e + 0.03], 0xa79d86); } for (const y of [3, 5.95, 9.1]) pane(S, 0.02, y, z, 1.15, 1.6, z + y, { trim: STONE }); }
  });
}

/** 1520 W Division, 1937, once the home of the Polish National Alliance: smooth limestone, tall groups of windows with green panels in flat frames, a carved crest over the door. */
export const ALLIANCE: XZ[] = [[-1332.22, 1796.99], [-1331.33, 1831.88], [-1302.08, 1831.15], [-1302.28, 1823.22], [-1303.96, 1823.26], [-1304.65, 1796.31]];
export function alliance(k: Kit) {
  const STONE = 0xc9bda3, LINE = 0xaea288, GREEN = 0x4f6b52, H = 11.2; house(k, { ring: ALLIANCE, y: 5.2, h: H, wall: STONE, side: 0xb49a7a, code: CUT, to: [[0, 1], [1, 0]], parapet: 0.7, coping: LINE }, (S, l, i, p) => {
    const street = i === 1; wall(S, l, -1, H, street ? STONE : 0xb49a7a, street ? CUT : B); if (!street) { const n = Math.floor(l / 4.5); for (let j = 0; j < n; j++) for (const y of [1, 4.4, 7.6]) pane(S, 0.02, y, -l / 2 + (l * (j + 0.5)) / n, 1.8, 1.9, j + y, { trim: STONE }); return; }
    for (const y of [2.9, 9.3]) band(S, l, y, 0.1, 0.06, LINE, 0); S.box(0.06, H + 0.1, 0, 0.6, 0.7, 14, STONE, CUT, 'k');
    const bays: [number, number][] = [[10.9, 3.1], [5.6, 4.2], [0, 3.6], [-5.6, 4.2], [-10.9, 3.1]]; for (const [z, w] of bays) { for (const s of [1, -1]) for (const e of [0.2, 0.5]) S.box(0.07, 6.2, z + s * (w / 2 + e), 0.14, 6.4, 0.18, LINE, 0, 'k'); win(S, 0.02, 3.3, z, w, 2.2, { cols: 3, rows: 2, frame: 0x3c4f40, sill: false, trim: STONE, lit: z > 0 }); S.box(0.05, 5.95, z, 0.1, 0.95, w, GREEN, 0, 'k'); for (const e of [-0.33, 0, 0.33]) S.box(0.11, 5.95, z + e * w, 0.06, 0.7, 0.08, 0x6f8a70, 0, 'k'); win(S, 0.02, 6.4, z, w, 2.7, { cols: 3, rows: 3, frame: 0x3c4f40, sill: false, trim: STONE, lit: z < 0 }); if (z) win(S, 0.02, 0.8, z, w * 0.62, 1.2, { cols: 3, rows: 2, frame: 0x3c4f40, trim: LINE }); }
    // Door in a tall flat frame, the crest on the roof, two flagpoles.
    S.box(0.15, 1.7, 0, 0.3, 4.6, 3.4, STONE, CUT, 'k'); S.box(0.2, 3.85, 0, 0.5, 0.4, 3.8, LINE, CUT, 'k'); win(S, 0.31, 0.1, 0, 1.9, 3.1, { cols: 2, rows: 3, frame: 0xc9cbc6, sill: false, lit: true }); letters(p, '1520', 0.42, 3.86, 0, 1, 0.26, '#5d543f'); letters(p, 'POLISH NATIONAL ALLIANCE', 0.08, 10, 0, 9.6, 0.5, '#7d7259');
    S.box(0.1, H + 0.8, 0, 0.5, 0.9, 2, STONE, CUT); shellTop(S, 0.36, H + 0.75, 0, 0.75, 0.14, STONE, LINE, LINE, 8); S.box(0.1, H + 1.35, 0, 0.44, 0.3, 1, STONE, CUT); for (const z of [9.8, -9.8]) { S.beam([-1, H, z], [-1, H + 4.6, z], 0.08, 0xc7cbce); S.ball(-1, H + 4.7, z, 0.12, 0.12, 0.12, 6, 0xd8b04a); }
  });
}

/** 1500 W Division at Greenview: orange brick with pale arches of stone and brick, a black cornice, and a corner cut away below that two green iron columns carry; a brick twin beside it. */
export const TAVERN: XZ[] = [[-1266.55, 1807.4], [-1265.97, 1830.71], [-1258.81, 1830.47], [-1259.23, 1807.3]], TWIN: XZ[] = [[-1273.14, 1813.13], [-1272.83, 1830.97], [-1266.28, 1830.71], [-1266.74, 1812.88]];
export function tavern(k: Kit) {
  const ORANGE = 0xb26a4b, PALE = 0xd9c9a3, BLACK = 0x22282e, GREEN = 0x2f7a5c;
  const front = (ring: XZ[], h: number, c: number, y: number, first: boolean) => house(k, { ring, y, h, wall: c, side: 0xa5694f, to: first ? [[0, 1], [1, 0]] : [0, 1], parapet: 0.7, coping: BLACK }, (S, l, i, p) => {
    wall(S, l, first ? 3.7 : -1, h, c); const n = i === 1 ? 3 : 6, s = l / n; for (const y0 of [6.75, 10.05]) band(S, l, y0 - 0.95, 0.24, 0.07, PALE); for (let j = 0; j < n; j++) { const z = l / 2 - s * (j + 0.5); for (const y0 of [4.7, 8]) { pane(S, 0.02, y0, z, 0.95, 2.05, j + y0 + (first ? 0 : 9), { trim: PALE, frame: 0x3a4a44 }); S.box(0.06, y0 + 2.2, z, 0.13, 0.32, 1.35, PALE, CUT, 'k'); S.box(0.09, y0 + 2.42, z, 0.16, 0.22, 0.4, PALE, CUT, 'k'); } }
    cornice(S, 0, h - 0.95, 0, l, 0.7, 1.05, first ? BLACK : 0x7a3f38, { step: 0.55, ends: 0.2 }); for (let j = 0, m = Math.round(l / 0.36); j < m; j++) S.box(0.07, 3.98, -l / 2 + (l * (j + 0.5)) / m, 0.14, 0.24, 0.18, c, 0, 'k'); band(S, l, 4.15, 0.12, 0.16, c, 0);
    if (!first) { S.box(0.05, 1.8, 0, 0.1, 3.8, l, 0x6a3a30, 0, 'k'); win(S, 0.11, 0.4, 1.4, 2.6, 2.5, { cols: 2, rows: 2, frame: 0xc9b58c, sill: false, lit: true }); win(S, 0.11, 0.1, -1.7, 1.2, 2.8, { cols: 1, rows: 2, frame: 0x3a2f28, sill: false, lit: true }); return; }
    S.box(0.06, 3.5, 0, 0.16, 0.46, l + 0.2, BLACK, 0, 'k'); const a = i === 1 ? -l / 2 + 2 : -l / 2, b = i === 1 ? l / 2 : l / 2 - 2; wall(S, b - a, -1, 3.4, ORANGE, B, 0, (a + b) / 2); if (i === 1) { win(S, 0.02, 0.5, 1.6, 2.6, 2.5, { cols: 2, rows: 1, frame: BLACK, trim: BLACK, lit: true }); win(S, 0.02, 0.1, -0.7, 1.2, 2.9, { cols: 1, rows: 2, frame: BLACK, sill: false, lit: true }); const T = p.thin, u = 0.3, v = 2.95; T.quad([0.05, 3.5, v], [1.2, 2.55, v], [1.2, 2.55, u], [0.05, 3.5, u], 0x6b4034, M.FABRIC); T.quad([1.2, 2.3, v], [1.2, 2.3, u], [1.2, 2.55, u], [1.2, 2.55, v], 0x6b4034, M.FABRIC); } else for (const z of [6, 1.5, -3.5, -8]) pane(S, 0.02, 0.9, z, 1.4, 2, z, { trim: PALE });
  });
  front(TWIN, 11.6, 0xa6604a, 5.1, false); front(TAVERN, 12.4, ORANGE, 5.1, true);
  // The corner: glass set back behind two fluted columns of iron.
  const p = k.at(-1258.9, 1830.4, 0, 5.1), S = p.draw; for (const [x, z] of [[-0.1, -0.1], [-1.9, 0], [-0.05, -1.9]]) { S.cyl(x, z, -0.2, 0.3, 0.2, 0.16, 8, GREEN); S.cyl(x, z, 0.3, 3, 0.12, 0.1, 8, GREEN); S.cyl(x, z, 3, 3.35, 0.11, 0.24, 8, GREEN); } S.quad([-2.1, 0, -0.1], [-0.1, 0, -2.1], [-0.1, 3.4, -2.1], [-2.1, 3.4, -0.1], 0x2f383d, M.WINDOW); S.box(-1.1, 3.42, -1.1, 2.2, 0.1, 2.2, 0x3a2f28);
}

/** 1110 N Milwaukee, a small bank front of brown and golden terra cotta: rusticated foot, three tall windows between slim columns, a wreath in the parapet. */
export const CLAY: XZ[] = [[-1198.37, 2023.05], [-1198.08, 2036.03], [-1191.86, 2035.83], [-1192.24, 2025.92], [-1185.56, 2018.48], [-1190.77, 2013.93]];
export function clayFront(k: Kit) {
  const GOLD = 0xb9a17c, BROWN = 0x8d7059, LINE = 0xd0bd98, H = 10.8; house(k, { ring: CLAY, y: 5.2, h: H, wall: GOLD, side: 0xa07a62, code: CUT, to: [0.66, -0.75], parapet: 0.9, coping: LINE }, (S, l) => {
    wall(S, l, 3, H, GOLD, CUT); wall(S, l, -1, 3, BROWN, M.STONE, 0.1); band(S, l, 2.95, 0.28, 0.3, BROWN); for (const z of [2, -0.1]) { S.box(0.11, 1.3, z, 0.04, 1.7, 1.35, DARK, M.GLASS, 'k'); for (let e = -3; e <= 3; e++) S.box(0.16, 1.3, z + e * 0.19, 0.03, 1.7, 0.03, 0x15171a, 0, 'ktb'); } S.box(0.25, 1.4, -2.2, 0.5, 3.4, 1.9, BROWN, CUT, 'kb'); S.box(0.35, 3.05, -2.2, 0.8, 0.3, 2.3, LINE, CUT); win(S, 0.51, 0.1, -2.2, 1.1, 2.6, { cols: 1, rows: 3, frame: 0x1f1c19, sill: false, lit: true });
    for (const s of [1, -1]) { for (let j = 0; j < 9; j++) S.box(0.09, 3.6 + j * 0.62, s * (l / 2 - 0.42), 0.18, 0.54, 0.82, GOLD, CUT, 'k'); S.box(0.24, 4.5, s * (l / 2 - 0.42), 0.2, 0.7, 0.36, LINE, CUT); S.box(0, H + 0.45, s * (l / 2 - 0.4), 0.6, 1.1, 0.7, LINE, CUT, 'b'); S.ball(0, H + 1.1, s * (l / 2 - 0.4), 0.28, 0.24, 0.28, 7, LINE, CUT); }
    for (const z of [1.75, 0, -1.75]) { win(S, 0.02, 3.5, z, 1.35, 2.9, { cols: 1, rows: 1, frame: DARK, trim: LINE, lit: z === 0 }); win(S, 0.02, 7.15, z, 1.35, 1.6, { cols: 2, rows: 1, frame: DARK, trim: LINE, lit: z > 0 }); S.box(0.06, 6.75, z, 0.12, 0.6, 1.4, GOLD, CUT, 'k'); } for (const z of [0.88, -0.88]) { S.cyl(0.16, z, 3.3, 8.8, 0.14, 0.12, 8, LINE, CUT); S.box(0.16, 8.3, z, 0.36, 0.9, 0.42, LINE, CUT); }
    cornice(S, 0, 9.1, 0, l, 0.6, 0.7, LINE, { step: 0.4, code: CUT, ends: 0 }); for (let j = 0; j < 14; j++) S.box(0.02, H - 0.55, -l / 2 + 1 + ((l - 2) * j) / 13, 0.16, 0.7, 0.16, LINE, 0, 'k'); S.quad([0.12, H - 0.9, 1.7], [0.12, H - 0.9, -1.7], [0.12, H + 0.5, -1.2], [0.12, H + 0.5, 1.2], GOLD, CUT); shellTop(S, 0.05, H + 0.35, 0, 1.25, 0.16, GOLD, LINE, LINE, 10, 0.8); for (let j = 0; j < 12; j++) { const a = (j / 12) * Math.PI * 2; S.ball(0.2, H + 0.25 + Math.sin(a) * 0.55, Math.cos(a) * 0.55, 0.1, 0.17, 0.17, 5, LINE); } S.ball(0.18, H + 0.25, 0, 0.1, 0.34, 0.34, 8, BROWN); S.ball(0.05, H + 1.5, 0, 0.26, 0.26, 0.26, 7, LINE, CUT);
  });
}

/** 1003 N Ashland at Augusta: four storeys of red brick over a shop, lines of pale stone, two oriels on the long side. */
export const ANGLE: XZ[] = [[-1428.67, 2228.76], [-1428.52, 2236.34], [-1402.3, 2235.8], [-1402.44, 2228.87], [-1415.3, 2229.13], [-1416.51, 2228.51]];
export function augustaCorner(k: Kit) {
  const RED = 0xa24b36, STONE = 0xd2c5a8, H = 14.4; house(k, { ring: ANGLE, y: 5.4, h: H, wall: RED, side: 0x9c6a54, to: [[-1, 0], [0, 1]], parapet: 0.8, coping: 0x7f3a2c }, (S, l, i) => {
    wall(S, l, -1, H, RED); for (const f of [0, 1, 2]) { band(S, l, 4.55 + f * 3.3, 0.14, 0.08, STONE); band(S, l, 6.75 + f * 3.3, 0.24, 0.08, STONE); } band(S, l, 3.7, 0.3, 0.2, STONE); cornice(S, 0, H - 0.9, 0, l, 0.4, 0.7, 0x8a3f30, { step: 0.4, code: B, ends: 0 });
    const xs: [number, number][] = i === 0 ? [[2.2, 1.7], [-2, 1.7]] : [[11.6, 1], [9, 1], [3, 1], [0.8, 0.8], [-6.6, 1], [-9, 1], [-11.6, 1]]; for (const f of [0, 1, 2]) xs.forEach(([z, w], j) => pane(S, 0.02, 4.7 + f * 3.3, z, w, 2.05, j + f * 7, { trim: STONE, frame: 0xd9d6cc }));
    if (i === 1) for (const z of [5.8, -3.4]) { S.box(0.4, 9.2, z, 0.8, 8.2, 2.5, RED, B, 'k'); S.box(0.42, 13.4, z, 0.95, 0.24, 2.7, STONE, CUT); S.box(0.42, 5, z, 0.95, 0.24, 2.7, STONE, CUT); for (const f of [0, 1, 2]) win(S, 0.81, 5.4 + f * 2.75, z, 1.5, 1.7, { cols: 2, rows: 2, frame: 0xd9d6cc, trim: STONE, lit: f === 1 }); }
    for (let j = 0, m = Math.floor(l / 5); j < m; j++) S.box(-0.05, H + 0.35, -l / 2 + (l * (j + 0.5)) / m, 0.4, 0.7, 0.7, RED, B, 'b');
    if (i === 0) { S.box(0.05, 1.7, 0, 0.1, 3.8, l, 0x2a2522, 0, 'k'); win(S, 0.11, 0.6, 1.5, 3.2, 2.3, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true }); win(S, 0.11, 0.1, -1.9, 1.3, 2.7, { cols: 1, rows: 2, frame: DARK, sill: false, lit: true }); } else { S.box(0.04, 1.3, -1, 0.08, 1.6, l - 7, 0xe0b53a, 0, 'k'); win(S, 0.02, 0.6, l / 2 - 2, 2.6, 2.3, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true }); for (const z of [-3, -8]) win(S, 0.09, 0.1, z, 1.1, 2.4, { cols: 1, rows: 2, frame: DARK, sill: false }); }
  });
}

/** Narrow shop front between the two banks, about 1940: plates of cream terra cotta that step up in the middle, gold ribs, brown letters. */
export const DECO: XZ[] = [[-1387.48, 1817.25], [-1382.03, 1821.87], [-1358.34, 1794.48], [-1363.79, 1789.85]];
export function deco(k: Kit) {
  const CREAM = 0xdfd3bf, SEAM = 0xc4b69e, GOLD = 0xc79a3c, H = 8.1; house(k, { ring: DECO, y: 5.35, h: H, wall: CREAM, side: 0xb09473, code: 0, to: [-0.65, 0.76], parapet: 0.6, coping: SEAM }, (S, l, _i, p) => {
    wall(S, l, -1, H, CREAM, 0); for (let y = 0.6; y < H; y += 0.6) S.quad([0.012, y - 0.012, l / 2], [0.012, y - 0.012, -l / 2], [0.012, y + 0.012, -l / 2], [0.012, y + 0.012, l / 2], SEAM); S.box(0, H + 0.35, 0, 0.36, 0.9, 2.6, CREAM, 0, 'b'); S.box(0, H + 0.1, 0, 0.36, 0.5, 4.4, CREAM, 0, 'b'); for (const z of [0, 3.15, -3.15]) for (const e of [-0.13, 0, 0.13]) S.box(0.19, z ? 6.6 : 7.8, z + e, 0.04, z ? 3 : 1.9, 0.06, GOLD, M.METAL, 'k'); S.box(0.2, 7.3, 0, 0.06, 0.5, 0.8, GOLD, M.METAL, 'k'); S.box(0.24, 7.3, 0, 0.04, 0.3, 0.3, CREAM, 0, 'k');
    for (const z of [2.1, 0, -2.1]) win(S, 0.02, 4.7, z, 1.3, 1.75, { cols: 1, rows: 1, frame: 0x55595b, trim: SEAM, lit: z === 0 }); const F = 'Overpass, Arial, sans-serif'; letters(p, 'STARSIAK', 0.04, 3.95, 0, 3.6, 0.5, '#7a3a26', F); letters(p, 'CLOTHING', 0.04, 3.45, 0, 2.8, 0.36, '#7a3a26', F);
    S.box(0.06, 1.35, 0.7, 0.1, 2.9, 4.4, 0x7d6656, M.CORRUGATED, 'k'); win(S, 0.02, 0.1, -2.6, 1, 2.7, { cols: 1, rows: 3, frame: 0xb9bdbb, sill: false, lit: true });
  });
}

/** The painted side of Lewis Towers toward the northwest: an own picture, the moon as a sleeper in a striped blanket under a night sky. */
export function moonWall(k: Kit) {
  const p = k.wall(-1331.52, 1893.06, -1355.68, 1921.44, 5.3), l = 37.2; p.board(l - 1, 21, (c, W, H) => {
    c.fillStyle = '#131a33'; c.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { c.fillStyle = i % 5 ? '#e9e4c8' : '#f3c74a'; const r = H * (0.003 + rnd(i) * 0.006); c.beginPath(); c.arc(rnd(i * 3) * W, rnd(i * 7) * H * 0.7, r, 0, 7); c.fill(); } const x = W * 0.66, y = H * 0.36, r = H * 0.25; c.fillStyle = '#f0dfa0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#e2cb7c'; for (const [a, b, q] of [[-0.45, -0.4, 0.16], [0.5, -0.15, 0.1], [0.2, 0.6, 0.13]]) { c.beginPath(); c.arc(x + a * r, y + b * r, q * r, 0, 7); c.fill(); }
    c.strokeStyle = '#4a3a52'; c.lineWidth = H * 0.012; c.lineCap = 'round'; for (const s of [-0.38, 0.38]) { c.beginPath(); c.arc(x + s * r, y - r * 0.05, r * 0.17, 0.25, Math.PI - 0.25); c.stroke(); } c.beginPath(); c.arc(x, y + r * 0.22, r * 0.36, 0.35, Math.PI - 0.35); c.stroke();
    const C = ['#b14f9a', '#6f8fd0', '#e58bb4', '#4b5aa8']; for (let i = 0; i < 9; i++) { c.fillStyle = C[i % 4]; c.beginPath(); c.moveTo(0, H); for (let j = 0; j <= 24; j++) { const u = j / 24; c.lineTo(u * W, H * (0.62 + i * 0.045 + Math.sin(u * 5 + 0.6) * 0.09 - Math.max(0, 0.13 - Math.abs(u - 0.66) * 0.4))); } c.lineTo(W, H); c.closePath(); c.fill(); }
  }, 0.08, 12.6, 0, { on: true, px: 20 });
}
