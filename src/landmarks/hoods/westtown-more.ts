import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import { write, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { house, iron, rnd, stoop } from '../exteriors/townhouses';
import { decks, flight, glass, wall } from './westtown-bosworth';
import { hung } from './westtown-new';

/** More of the new houses of Noble Square: Noble, Cleaver and Thomas Street, after photographs of 2020 to 2026. +x points out of a wall, the reader's left is +z. */
const B = M.BRICK, CUT = M.CONCRETE, DARK = 0x24272a, LIME = 0xcfc8b8, WOOD = 0x9a6a42, E: XZ = [1, 0], W: XZ = [-1, 0], N: XZ = [0, -1], SOUTH: XZ = [0, 1];

/** 1213 N Noble at Division: a dark shop floor under a long awning, red brick with white windows, and on top and round the corner grey green sheet metal (street photo of 2019). */
export const BLUETOP: XZ[] = [[-1038.13, 1780.0], [-1038.01, 1801.11], [-1014.93, 1800.98], [-1014.97, 1793.4], [-1021.47, 1793.44], [-1021.54, 1779.92]];
function blueTop(k: Kit) {
  const RED = 0x8e4a40, BLUE = 0x54776a, GREY = 0x4a4d50, WH = 0xe6e6e0, H = 11.6; house(k, { ring: BLUETOP, y: 5.2, h: H, wall: BLUE, side: 0xa58a78, to: [W, SOUTH, N], parapet: 0.6, coping: 0x6f8c9c }, (S, l, i, p) => {
    const long = i === 0, red = long ? -l / 2 + 7 : l; wall(S, l, 3.9, H, BLUE, M.CORRUGATED); wall(S, l, -1, 3.9, GREY, 0); if (long) S.quad([0.03, 3.9, l / 2], [0.03, 3.9, red], [0.03, 7.5, red], [0.03, 7.5, l / 2], RED, B);
    const n = long ? 6 : Math.max(1, Math.round(l / 4)), s = (long ? l / 2 - red : l) / n; for (let j = 0; j < n; j++) { const z = l / 2 - s * (j + 0.5); win(S, 0.05, 4.8, z, 0.95, 1.9, { cols: 1, rows: 2, frame: WH, trim: LIME, head: long ? 0.2 : 0, lit: rnd(j + i) > 0.5 }); }
    for (let j = 0; j < (long ? 4 : n); j++) win(S, 0.04, 8.8, l / 2 - (long ? 2.4 + j * 5 : s * (j + 0.5)), 2, 1.1, { cols: 2, rows: 1, frame: WH, sill: false, lit: rnd(j * 3 + i) > 0.5 }); if (!long) return;
    S.box(0.25, 9, red - 0.6, 0.5, 7.2, 3.6, BLUE, M.CORRUGATED, 'b'); win(S, 0.52, 8.3, red - 0.6, 2.4, 2.9, { cols: 2, rows: 3, frame: WH, sill: false, lit: true }); for (const z of [red - 4, red - 5.6]) win(S, 0.04, 4.8, z, 1, 1.9, { cols: 1, rows: 2, frame: WH, sill: false });
    for (let j = 0; j < 6; j++) { const z = l / 2 - 1.8 - j * 3.45; if (j === 0 || j === 3) win(S, 0.03, 0.05, z, 1.1, 2.6, { cols: 1, rows: 1, frame: WH, sill: false, lit: true }); else glass(S, z - 1.2, z + 1.2, 0.6, 2.1, 2, 1, j, 0.03); }
    const T = p.thin, a = -l / 2 + 4, b = l / 2 - 4.2; T.quad([0.05, 3.9, b], [1.3, 2.85, b], [1.3, 2.85, a], [0.05, 3.9, a], 0x1f2124, M.FABRIC); T.quad([1.3, 2.55, b], [1.3, 2.55, a], [1.3, 2.85, a], [1.3, 2.85, b], 0x1f2124, M.FABRIC); for (const e of [a, b]) T.quad([0.05, 3.9, e], [0.05, 2.85, e], [1.3, 2.85, e], [1.3, 2.85, e], 0x1f2124, M.FABRIC);
    p.board(4.6, 0.52, (c, w, h) => { c.fillStyle = '#1f2124'; c.fillRect(0, 0, w, h); write(c, 'KITCHEN & BAR', w / 2, h / 2, w * 0.94, h * 0.8, '#ece8dc', { weight: 700, lit: true }); }, 0.72, 3.4, (a + b) / 2, { on: true, px: 56, lean: 0.87 });
  });
}
/** 1420 N Noble, 2002: iron balconies hang before the three bays of the sand-coloured flats across from the small park. */
function noble1420(k: Kit) { const p = k.wall(-1078.6, 1364.2, -1078.9, 1345.6, 5.1), S = p.draw; for (const z of [7.6, 0.6, -6.6]) for (const y of [4.3, 7.8]) hung(S, z - 0.9, 2.7, y, 1.5, 0.05); }

/** 1229 N Cleaver, 2014: a white frame, in it boards of cedar and a black window over three floors. */
export const CEDAR: XZ[] = [[-1140.0, 1734.61], [-1139.98, 1741.04], [-1117.73, 1740.46], [-1118.25, 1734.64]];
function cedar(k: Kit) {
  const WH = 0xddd9cf, H = 12.8; house(k, { ring: CEDAR, y: 4.5, h: H, wall: WH, side: 0x8f7a6c, code: 0, to: W, parapet: 0.4, coping: DARK }, (S, l, _i, p) => {
    wall(S, l, -1, H, 0x9a9ea0, CUT); for (const s of [1, -1]) S.box(0.3, H / 2 + 0.6, s * (l / 2 - 0.22), 0.6, H - 1.2, 0.44, WH, 0, 'b'); S.box(0.3, H - 0.25, 0, 0.6, 0.5, l, WH, 0); S.box(0.06, 11.4, 0, 0.12, 1.8, l - 0.9, WOOD, M.BOARDS, 'k'); S.box(0.06, 6.2, 1.75, 0.12, 10, 1.9, WOOD, M.BOARDS, 'k');
    for (const [j, y] of [1.6, 4.8, 8].entries()) { glass(S, -2.65, 0.7, y, 2.5, j ? 1 : 3, j ? 2 : 1, j, 0.04); S.box(0.05, y + 2.75, -1, 0.1, 0.5, 3.4, 0x33373a, 0, 'k'); } win(S, 0.13, 1.5, 1.7, 1, 2.3, { cols: 1, rows: 1, frame: DARK, sill: false, lit: true }); flight(p, S, 1.7, 1.2, 1.45, DARK, LIME, 0.1);
    for (let j = 0; j < 5; j++) S.box(2.6, 0.15 + j * 0.24, -1.1, 0.06, 0.16, 3.6, 0x4a4038, M.BOARDS); p.bump(2.55, 2.65, -2.9, 0.7, -0.2, 1.3);
  });
}
/** 1314 to 1316 N Cleaver across from the ball field, 2020: grey brick, three open floors with rails of glass over a floor of cast stone. */
export const GREY1316: XZ[] = [[-1188.08, 1587.5], [-1187.97, 1593.3], [-1166.15, 1592.97], [-1166.61, 1587.12]];
function grey1316(k: Kit) {
  const G = 0x85888a, H = 13.4; house(k, { ring: GREY1316, y: 4.4, h: H, wall: G, side: 0x9b8676, to: E, parapet: 0.3, coping: 0xb9bcbc }, (S, l, _i, p) => {
    decks(S, l, -1, H, G, [[-l / 2 + 0.45, l / 2 - 0.45]], [1.55, 5.05, 8.55], 2.95, 1.9, { slab: 0xc6c8c6, clear: true, inner: 0x5a5d60, panes: 4 }); wall(S, l, -1, 1.3, 0x9a9a96, CUT, 0.04); glass(S, -1.9, 0.6, 0.2, 0.85, 3, 1, 2, 0.05); S.box(0.1, H - 0.7, 0, 0.2, 1.1, l, G, B, 'k'); flight(p, S, 1.75, 1.2, 1.5, DARK, LIME);
  });
}
/** 1308 N Cleaver: white floors and rails of glass between two walls of dark brick. */
export const WHITE1308: XZ[] = [[-1192.17, 1609.09], [-1192.04, 1615.14], [-1165.79, 1614.66], [-1166.05, 1608.41]];
function white1308(k: Kit) {
  const D = 0x4a4b4d, WH = 0xdcdcd6, H = 11.4; house(k, { ring: WHITE1308, y: 4.1, h: H, wall: D, side: 0x8f8378, to: E, parapet: 0.3, coping: WH }, (S, l, _i, p) => {
    decks(S, l, -1, H, D, [[-l / 2 + 0.4, l / 2 - 0.4]], [1.5, 4.8, 8.1], 2.75, 1.7, { slab: WH, clear: true, inner: WH, panes: 4 }); S.box(0.1, H - 0.2, 0, 0.6, 0.4, l + 0.1, WH, 0); glass(S, -0.4, 2.3, 0.15, 0.85, 3, 1, 3, 0.03); flight(p, S, -1.8, 1.2, 1.45, DARK, LIME);
  });
}
/** 1545 W Thomas, 2023: brown-black brick, balconies over the whole width let into the front. */
export const DUSK1545: XZ[] = [[-1385.73, 2062.59], [-1392.4, 2062.74], [-1391.9, 2085.73], [-1385.24, 2085.59]];
function dusk1545(k: Kit) {
  const D = 0x5a4f49, H = 12.8; house(k, { ring: DUSK1545, y: 5.1, h: H, wall: D, side: 0x9b8676, to: N, parapet: 0.5, coping: DARK }, (S, l, _i, p) => {
    decks(S, l, -1, H, D, [[-l / 2 + 0.6, l / 2 - 0.6]], [1.35, 4.7, 8.05], 2.7, 1.5, { inner: D, panes: 3 }); for (const y of [4.3, 7.65, 11]) S.box(0.09, y, 0, 0.18, 0.4, l, D, B, 'k'); S.box(0.06, H - 0.3, 0, 0.12, 0.6, l, 0x453c37, B, 'k'); glass(S, -0.3, 2.4, 0.15, 0.8, 2, 1, 5, 0.03); stoop(p, S, -2.1, 1.4, 1.25, 0x8f8a80);
  });
}
/** 1538 W Thomas, 2019: grey brick, one big window with a frame of cut stone, open floors with iron rails over it. */
export const GREY1538: XZ[] = [[-1372.51, 2015.28], [-1372.28, 2039.38], [-1366.07, 2039.16], [-1366.49, 2015.33]];
function grey1538(k: Kit) {
  const G = 0x74736f, H = 12.4; house(k, { ring: GREY1538, y: 5.2, h: H, wall: G, side: 0x9b8676, to: SOUTH, parapet: 0.4, coping: LIME }, (S, l, _i, p) => {
    decks(S, l, 4.8, H, G, [[-l / 2 + 0.55, l / 2 - 0.55]], [5, 8.4], 2.75, 1.5, {}); wall(S, l, -1, 4.8, G); glass(S, -0.9, 2.2, 1.75, 2.6, 3, 2, 3, 0.04); S.box(0.05, 4.5, 0.65, 0.1, 0.24, 3.5, LIME, CUT, 'k'); S.box(0.05, 1.6, 0.65, 0.12, 0.2, 3.5, LIME, CUT, 'k'); glass(S, -0.7, 2, 0.25, 1, 3, 1, 4, 0.03); win(S, 0.03, 1.4, -2.1, 1, 2.6, { cols: 1, rows: 2, frame: DARK, sill: false, lit: true }); stoop(p, S, -2.1, 1.3, 1.35, LIME); S.box(0.08, H - 0.6, 0, 0.16, 0.3, l, LIME, CUT, 'k');
  });
}
/** 1518 and 1522 W Thomas, 2021, two tall narrow neighbors: one of dark brick with a strip of white between its windows, one of buff brick with a cage of steel and glass over two floors. */
export const DARK1518: XZ[] = [[-1313.2, 2037.38], [-1307.87, 2037.27], [-1307.87, 2012.7], [-1314.18, 2013.19]], CAGE1522: XZ[] = [[-1315.35, 2012.64], [-1321.49, 2012.79], [-1320.81, 2037.27], [-1319.8, 2037.25], [-1319.78, 2037.94], [-1315.04, 2037.84]];
function pair(k: Kit) {
  const D = 0x4d4c4e, H = 17.3; house(k, { ring: DARK1518, y: 4.95, h: H, wall: D, side: 0x7d766e, to: SOUTH, parapet: 0.6, coping: DARK }, (S, l, _i, p) => {
    wall(S, l, -1, H, D); S.box(0.05, 9.3, 0.25, 0.1, 14.6, 2.7, 0xd9d6cc, 0, 'k'); for (const [j, y] of [2.1, 5.6, 9.1, 12.6].entries()) glass(S, -0.95, 1.45, y, 2.6, 3, 1, j * 3, 0.11); wall(S, l * 0.96, -1, 1.7, 0xc3c0b6, CUT, 0.04); glass(S, -0.9, 1.4, 0.3, 1, 3, 1, 7, 0.06); win(S, 0.05, 1.8, -1.85, 0.95, 2.5, { cols: 1, rows: 1, frame: DARK, sill: false, lit: true }); flight(p, S, -1.85, 1.1, 1.7, DARK, LIME); S.box(0.06, H - 0.35, 0, 0.12, 0.5, l, 0x3a393b, B, 'k');
  });
  const T = 0x9c8a76; house(k, { ring: CAGE1522, y: 4.95, h: 14.2, wall: T, side: 0x7d766e, to: SOUTH, parapet: 0.9, coping: DARK }, (S, l, i, p) => {
    wall(S, l, -1, 14.2, T); if (l < 3) return; void i; S.box(0.35, 5.6, 0.2, 0.7, 8.6, 3, DARK, 0); for (const [j, y] of [1.6, 5.4].entries()) glass(S, -1.2, 1.6, y, 3.5, 3, 2, j, 0.71); glass(S, -0.9, 1.4, 10.6, 1.9, 2, 1, 5, 0.03); win(S, 0.03, 1.5, -1.85, 0.9, 2.5, { cols: 1, rows: 1, frame: DARK, sill: false, lit: true }); stoop(p, S, -1.85, 1, 1.4, LIME); iron(S, -0.1, -l / 2 + 0.2, l / 2 - 0.2, 14.2, 0.8, DARK, 0.2);
  });
  const q = k.at(-1318, 2027.5, 0, 4.95); q.draw.box(0, 15.5, 0, 5.6, 4, 15, T, B, 'b'); q.block([[-2.8, -7.5], [2.8, -7.5], [2.8, 7.5], [-2.8, 7.5]], 13, 17.5);
}
export function nobleNew(k: Kit) { blueTop(k); } export function nobleFlats(k: Kit) { noble1420(k); }
export function cleaverSouth(k: Kit) { cedar(k); } export function cleaverPark(k: Kit) { grey1316(k); white1308(k); }
export function thomasNew(k: Kit) { dusk1545(k); grey1538(k); pair(k); }
