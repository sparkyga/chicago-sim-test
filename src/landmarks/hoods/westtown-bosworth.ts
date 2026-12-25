import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { house, iron, pierced, rnd, stoop, type Hole } from '../exteriors/townhouses';

/** New houses between the old ones on Bosworth and Greenview, and the office with the boxes on Elston, after photographs of 2021 to 2026. +x points out of a wall, the reader's left is +z. */
const B = M.BRICK, CUT = M.CONCRETE, DARK = 0x24272a, LIME = 0xcfc8b8, STEEL = 0x9a9fa2, WOOD = 0x8a5a3a, E: XZ = [1, 0], W: XZ = [-1, 0];
export const wall = (S: Shape, l: number, y0: number, y1: number, c: number, code: number = B, x = 0, z = 0) => S.quad([x, y0, z + l / 2], [x, y0, z - l / 2], [x, y1, z - l / 2], [x, y1, z + l / 2], c, code);
/** A pane of glass between z0 and z1 in a dark frame. */
export const glass = (S: Shape, a: number, b: number, y: number, h: number, cols: number, rows: number, seed: number, x = 0.02, frame = DARK) => win(S, x, y, (a + b) / 2, b - a, h, { cols, rows, frame, sill: false, glass: 0x35505f, lit: rnd(seed) > 0.5 });
/** Rail of clear glass on a slab. */
export const clear = (S: Shape, x: number, a: number, b: number, y: number, h = 1) => { S.quad([x, y, b], [x, y, a], [x, y + h, a], [x, y + h, b], 0x5d7783, M.GLASS); S.quad([x - 0.02, y, a], [x - 0.02, y, b], [x - 0.02, y + h, b], [x - 0.02, y + h, a], 0x5d7783, M.GLASS); S.box(x, y + h, (a + b) / 2, 0.05, 0.05, b - a, STEEL, M.METAL); };
/** Open steps of steel with a rail on both sides. */
export function flight(p: Place, S: Shape, z: number, w: number, y: number, color: number, tread = LIME, x = 0) { const n = Math.round(y / 0.18), d = 0.28; for (let i = 0; i < n; i++) S.box(x + 0.7 + i * d, y - (i + 0.5) * (y / n), z, d + 0.03, 0.07, w, tread, CUT); S.box(x + 0.3, y - 0.05, z, 0.6, 0.12, w, tread, CUT); for (const s of [1, -1]) { const e = z + s * w / 2; for (const h of [0.95, 0.5, -0.12]) S.beam([x + 0.6, y + h, e], [x + 0.6 + n * d, h, e], 0.05, color); S.beam([x + 0.02, y + 0.95, e], [x + 0.6, y + 0.95, e], 0.05, color); for (const t of [0, 0.5, 1]) S.box(x + 0.6 + n * d * t, y * (1 - t) + 0.45, e, 0.05, 1, 0.05, color, 0, 'tb'); } p.bump(x, x + 0.6, z - w / 2, z + w / 2, -0.5, y); p.bump(x + 0.6, x + 0.6 + n * d * 0.5, z - w / 2, z + w / 2, -0.5, y * 0.55); }

/** 1301 N Bosworth, 1989: a white wall that swings out and back like a sail, small square windows in a grid, a garage under it. */
export const WAVE: XZ[] = [[-1329.83, 1639.86], [-1328.62, 1641.08], [-1328.63, 1642.3], [-1329.55, 1643.37], [-1311.56, 1643.05], [-1311.67, 1636.95], [-1329.05, 1637.27], [-1329.82, 1638.18]];
function wave(k: Kit) {
  const WH = 0xe9e7df, H = 8.8, N = 14, curve = Array.from({ length: N + 1 }, (_, i): XZ => { const z = 1636.95 + (6.4 * i) / N; return [-1328.75 - 1.25 * Math.cos((Math.PI * Math.min(4, Math.max(-0.4, z - 1638.5))) / 4), z]; });
  house(k, { ring: [...curve, [-1311.56, 1643.05], [-1311.67, 1636.95]], y: 4.2, h: H, wall: WH, side: 0xd9d6cc, code: 0, to: W, parapet: 0.7, coping: WH }, (S, l, i, p) => {
    wall(S, l, -1, H, WH, 0); if (i > 0 && i < 7) for (let r = 0; r < 7; r++) win(S, 0.02, 2.65 + r * 0.72, 0, l - 0.13, 0.58, { cols: 1, rows: 1, frame: 0x6d7274, sill: false, bar: 0.04, lit: rnd(i + r * 3) > 0.6 });
    if (i > 7 && i < 11) for (let r = 3; r < 6; r++) win(S, 0.02, 2.65 + r * 0.72, 0, l - 0.13, 0.58, { cols: 1, rows: 1, frame: 0x6d7274, sill: false, bar: 0.04, lit: rnd(i + r) > 0.5 });
    if (i === 3) { S.box(-0.2, 1, 0, 0.5, 2.05, 2.5, 0xa9a59a, M.LOUVER, 'b'); S.box(0.02, 2.1, 0, 0.3, 0.12, 2.7, WH, 0); }
    if (i === 11) { win(S, 0.05, 1.55, 0, 0.95, 2.1, { cols: 1, rows: 1, frame: 0xf2f0e8, glass: 0xe4e2d9, sill: false }); flight(p, S, 0, 1.3, 1.5, DARK, 0xb9a98a, 0); S.box(0.08, 3.9, 0, 0.12, 0.12, 0.12, 0xfff3d6, M.LAMP); }
  });
}

/** 1308 N Bosworth, 2009: tan brick beside a bay in red metal with wide windows, a terrace on top. */
export const RED1308: XZ[] = [[-1373.52, 1615.28], [-1373.42, 1621.52], [-1358.64, 1621.34], [-1358.74, 1614.94]];
function red1308(k: Kit) {
  const TAN = 0xb98768, RED = 0xa03038, H = 9.4; const { p, r } = house(k, { ring: RED1308, y: 4.1, h: H, wall: TAN, side: 0x9b8676, to: E, parapet: 0.3, coping: DARK }, (S, l, _i, q) => {
    wall(S, l, -1, H, TAN); const a = -l / 2 + 0.1, b = 1.1; S.box(0.04, 7.6, (b + l / 2) / 2, 0.08, 3, l / 2 - b, 0x54302c, B, 'k');
    S.box(0.3, 4.4, (a + b) / 2, 0.6, 9, b - a, RED, M.CORRUGATED); glass(S, a + 0.35, b - 0.35, 2.05, 1.75, 3, 1, 1, 0.61); glass(S, a + 0.35, b - 0.35, 5.3, 1.9, 3, 1, 2, 0.61); glass(S, a + 0.4, b - 0.4, 0.15, 1.1, 2, 1, 3, 0.61); iron(S, 0.72, a, b, 1.75, 0.9, STEEL, 0.4);
    S.box(-0.25, 2.8, 2.15, 0.6, 2.7, 1.25, 0x7a3b32, B, 'kb'); win(S, 0.07, 1.45, 2.15, 0.95, 2.25, { cols: 1, rows: 1, frame: 0x3a2522, glass: 0x3a2522, sill: false }); flight(q, S, 2.15, 1.15, 1.4, STEEL); iron(S, 0.5, a, l / 2, H, 0.85, DARK, 0.4);
  });
  // The top floor stands back behind the terrace.
  const x1 = Math.max(...r.map((q) => q[0])) - 2.2, x0 = x1 - 9, D = p.frame().draw; for (const [z0, z1, c, m] of [[-2.9, 1, RED, M.CORRUGATED], [1, 2.9, TAN, B]] as const) { const t = z1 === 2.9 ? 12.9 : 12.4; D.box((x0 + x1) / 2, (H + t) / 2, (z0 + z1) / 2, x1 - x0, t - H, z1 - z0, c, m, 'b'); } p.frame(x1, 0, 0); glass(D, -2.6, 0.7, H + 0.5, 1.5, 3, 1, 7); p.frame(); p.block([[x0, -2.9], [x1, -2.9], [x1, 2.9], [x0, 2.9]], H - 0.5, 12.5);
}

/** 1321 N Bosworth, 2006: wide and pale, sawn limestone over a garden, one long row of windows upstairs, a penthouse behind the parapet. */
export const PALE1321: XZ[] = [[-1333.59, 1571.74], [-1333.41, 1583.74], [-1312.07, 1583.37], [-1312.25, 1571.48]];
function pale1321(k: Kit) {
  const ST = 0xc6b598, H = 9.5; const { p, r } = house(k, { ring: PALE1321, y: 4, h: H, wall: ST, side: 0x9b8676, code: M.STONE, to: W, parapet: 0.9, coping: 0xb5a588 }, (S, l, _i, q) => {
    wall(S, l, -1, H, ST, M.STONE); for (const y of [1.45, 4.55, 8.1]) S.box(0.05, y, 0, 0.1, 0.18, l, 0xb5a588, CUT, 'k'); for (const s of [1, -1]) { S.box(0, 4.7, s * (l / 2 - 0.6), 0.24, 11.2, 1.2, ST, M.STONE, 'b'); glass(S, s * 3.05 - 1.7, s * 3.05 + 1.7, 2, 1.75, 3, 1, s + 4, 0.02, 0x3b332b); for (const e of [2.2, 3.9]) glass(S, s * e - 0.6, s * e + 0.6, 0.35, 0.75, 2, 1, s * e, 0.02, 0x3b332b); }
    for (let j = 0; j < 5; j++) glass(S, -4.3 + j * 1.74, -4.3 + (j + 1) * 1.74 - 0.08, 5.35, 1.85, 1, 2, j, 0.02, 0x3b332b); win(S, 0.04, 1.5, 0, 1.15, 2.7, { cols: 1, rows: 1, frame: 0x3b332b, sill: false, lit: true, trim: 0xb5a588, surround: 0.2 }); stoop(q, S, 0, 1.7, 1.45, 0xb5a588);
  });
  const x0 = Math.min(...r.map((q) => q[0])) + 3.5, D = p.draw; D.box(x0 + 7, H + 1.4, 0, 14, 3, 9, 0xcabfa8, 0, 'b'); p.block([[x0, -4.5], [x0 + 14, -4.5], [x0 + 14, 4.5], [x0, 4.5]], H - 0.9, H + 2.9); p.frame(x0, 0, 0, Math.PI); for (const s of [1, -1]) glass(D, s * 2 - 1.5, s * 2 + 1.5, H + 0.4, 1.9, 2, 1, s); p.frame();
}

/** 1233 N Bosworth, 2005: plain rosy brick with one great window over two floors and slits over the door. */
export const ROSY1233: XZ[] = [[-1330.67, 1725.87], [-1330.52, 1730.23], [-1329.98, 1730.23], [-1329.92, 1731.33], [-1310.96, 1731.05], [-1310.89, 1729.95], [-1308.84, 1729.85], [-1309.11, 1725.49]];
function rosy1233(k: Kit) {
  const R = 0xa67c6c, H = 12.3; house(k, { ring: [[-1330.67, 1725.87], [-1330.5, 1731.3], [-1308.84, 1730.9], [-1309.11, 1725.49]], y: 4.3, h: H, wall: R, side: 0xa58a7a, to: W, parapet: 0.8, coping: 0x8a6a5c }, (S, l, _i, p) => {
    wall(S, l, -1, H, R); glass(S, -0.3, 2.3, 4.6, 5.2, 3, 4, 3); iron(S, 0.35, -0.4, 2.4, 4.4, 0.95, DARK, 0.15); S.box(0.18, 4.35, 1, 0.36, 0.1, 2.9, DARK, 0); glass(S, -0.2, 2.2, 1.3, 2, 3, 1, 5); glass(S, 0, 2, -0.2, 0.8, 2, 1, 6); for (const [y, h] of [[8.2, 2.7], [4.7, 2.7]]) glass(S, -1.95, -1.4, y, h, 1, 2, y); win(S, 0.03, 1.15, -1.7, 1, 2.6, { cols: 1, rows: 2, frame: DARK, sill: false, lit: true }); stoop(p, S, -1.7, 1.3, 1.1, 0x8a6a5c); S.box(0.03, 4.05, -0.8, 0.06, 0.28, 0.7, LIME, CUT, 'k');
  });
}

/** Front of deep open floors: `cols` pairs of edges, `ys` the floors, `d` how far one looks in, `rail` draws what holds people. */
export function decks(S: Shape, l: number, y0: number, H: number, brick: number, cols: [number, number][], ys: number[], h: number, d: number, o: { wood?: boolean; slab?: number; inner?: number; clear?: boolean; panes?: number } = {}) {
  const holes: Hole[] = []; cols.forEach(([a, b], i) => ys.forEach((y, j) => holes.push({ z: [a, b], y: [y, y + h], d, floor: 0x9d978b, inner: o.inner ?? brick, back: (x) => glass(S, a + 0.2, b - 0.2, y + 0.04, h - 0.35, o.panes ?? 3, 1, i * 5 + j, x) }))); pierced(S, l, y0, H, brick, B, holes);
  cols.forEach(([a, b]) => ys.forEach((y) => { if (o.wood) S.quad([-d, y + h - 0.03, b], [0, y + h - 0.03, b], [0, y + h - 0.03, a], [-d, y + h - 0.03, a], WOOD, M.BOARDS, true); if (o.slab !== undefined) S.box(0.06, y - 0.16, (a + b) / 2, 0.16, 0.34, b - a, o.slab, 0, 'k'); if (o.clear) clear(S, 0.02, a, b, y); else iron(S, 0.02, a, b, y, 1.02, DARK, 0.16); }));
}
/** 1335 N Bosworth, 2012: two flats side by side behind open floors with rails of glass, grey brick between them, a stair of steel in the middle. */
export const DECK1335: XZ[] = [[-1336.09, 1527.2], [-1335.87, 1539.49], [-1314.51, 1538.83], [-1314.72, 1526.69]];
function deck1335(k: Kit) {
  const G = 0x55565a, H = 10.6; const { p, r } = house(k, { ring: DECK1335, y: 4, h: H, wall: G, side: 0x77716a, to: W, parapet: 0.3, coping: 0xb9bcbc }, (S, l, _i, q) => {
    wall(S, l, -1, 1.3, G); decks(S, l, 1.3, H, G, [[0.35, l / 2 - 0.4], [0.4 - l / 2, -0.35]], [1.5, 4.65, 7.8], 2.55, 1.8, { slab: 0xc4c8c8, clear: true }); for (const s of [1, -1]) { S.box(-0.6, H + 0.8, s * (l / 2 - 0.2), 1.6, 1.8, 0.4, G, B, 'b'); glass(S, s * 3.1 - 1.4, s * 3.1 + 1.4, 0.15, 0.95, 2, 1, s); } S.box(-0.05, H - 0.1, 0, 0.5, 0.5, l, 0xb9bcbc, 0, 'k'); flight(q, S, 0, 1.9, 1.5, STEEL, 0xb9bcbc); clear(S, -0.3, -l / 2 + 0.4, l / 2 - 0.4, H + 0.15);
  });
  const x0 = Math.min(...r.map((q) => q[0])) + 4, D = p.draw; D.box(x0 + 5, H + 1.2, 0, 10, 2.8, 8, 0x8d9092, M.CORRUGATED, 'b'); p.block([[x0, -4], [x0 + 10, -4], [x0 + 10, 4], [x0, 4]], H - 0.5, H + 2.6); p.frame(x0, 0, 0, Math.PI); glass(D, -3.4, 3.4, H + 0.2, 2.1, 6, 1, 4); p.frame();
}

/** 1450 N Bosworth, 2020: window walls in black steel, beside them balconies between two piers of tan brick. */
export const TAN1450: XZ[] = [[-1397.2, 1275.58], [-1397.01, 1284.94], [-1372.41, 1284.11], [-1372.64, 1275.27]];
function tan1450(k: Kit) {
  const TAN = 0xb98a5e, BL = 0x2c2f31, H = 12.6; house(k, { ring: TAN1450, y: 4.1, h: H, wall: BL, side: 0x5a5a58, to: E, parapet: 0.8, coping: DARK }, (S, l) => {
    const e = -l / 2, m = 0.05, f = [0.6, 4.1, 7.6]; decks(S, l, -1, H - 1.4, BL, [[e + 0.7, m - 0.6]], f, 3.0, 1.7, { inner: TAN, panes: 2 }); wall(S, l, H - 1.4, H, BL, M.CORRUGATED); for (const z of [e + 0.35, m - 0.25]) S.box(0.12, 5.6, z, 0.5, 13.2, 0.7, TAN, B, 'b'); S.box(0.14, 5.6, l / 2 - 0.12, 0.3, 13.2, 0.26, TAN, B, 'b');
    for (const [j, y] of f.entries()) { glass(S, m + 0.2, l / 2 - 0.35, y + 0.15, 2.7, 2, 2, j, 0.06); S.box(0.1, y - 0.18, (m + l / 2) / 2, 0.2, 0.5, l / 2 - m - 0.4, BL, M.CORRUGATED, 'k'); }
  });
}
/** 1420 N Bosworth, 2018: blue-grey brick with sawn stone between the floors, balconies let into the middle under boards. */
export const BLUE1420: XZ[] = [[-1394.94, 1367.78], [-1394.8, 1373.6], [-1372.46, 1373.05], [-1372.88, 1367.15]];
function blue1420(k: Kit) {
  const G = 0x767c83, H = 12.4; house(k, { ring: BLUE1420, y: 4.05, h: H, wall: G, side: 0x9b8676, to: E, parapet: 0.6, coping: LIME }, (S, l, _i, p) => {
    decks(S, l, -1, 9.9, G, [[-l / 2 + 0.75, l / 2 - 0.75]], [3.35, 6.75], 2.55, 1.5, { wood: true }); wall(S, l, 9.9, H, G); glass(S, -l / 2 + 0.8, l / 2 - 0.8, 10.3, 1.3, 4, 1, 3); for (const y of [2.85, 6.25, 9.65, H - 0.3]) S.box(0.06, y, 0, 0.12, 0.5, l, LIME, CUT, 'k'); for (const z of [0.2, 1.7]) glass(S, z - 0.6, z + 0.6, 0.5, 1.6, 1, 2, z); win(S, 0.03, 0.4, -1.5, 1, 2.2, { cols: 1, rows: 1, frame: DARK, sill: false, lit: true }); stoop(p, S, -1.5, 1.4, 0.36, LIME);
  });
}
/** 1512 N Bosworth: a tall slab of pale tile, beside it blue-grey metal and oiled wood with wide windows, a long stair of steel. */
export const SLAB1512: XZ[] = [[-1391.0, 1187.19], [-1390.74, 1193.9], [-1376.88, 1193.55], [-1376.97, 1186.84]];
function slab1512(k: Kit) {
  const BLUE = 0x7f98a4, PALE = 0xc7c0ae, H = 13.4; house(k, { ring: SLAB1512, y: 4.1, h: 12, wall: BLUE, side: 0x8f8a80, code: 0, to: E, parapet: 0.6, coping: STEEL }, (S, l, _i, p) => {
    wall(S, l, -1, 12, BLUE, 0); for (const y of [1.6, 4.9, 7.4, 10]) S.box(0.01, y, l / 4, 0.03, 0.03, l / 2, 0x5f7580, 0); S.box(-0.6, H / 2 - 0.5, -l / 4 - 0.1, 2, H + 1, l / 2 - 0.2, PALE, M.TILE, 'b'); S.box(-0.6, H + 0.05, -l / 4 - 0.1, 2.3, 0.14, l / 2 + 0.1, BLUE, 0);
    S.box(0.04, 8, 0.95, 0.08, 5.4, 1.1, WOOD, M.BOARDS, 'k'); glass(S, 0.5, 2.6, 5.4, 5, 1, 5, 3, 0.09); glass(S, 0.4, 2.9, 2.1, 2.3, 2, 2, 5, 0.03, STEEL); glass(S, 0.6, 2.8, 0.2, 0.9, 2, 1, 6); S.box(0.36, 3.1, -1.75, 0.12, 2.9, 2.3, WOOD, M.BOARDS, 'k'); win(S, 0.43, 1.75, -1.4, 1.05, 2.5, { cols: 1, rows: 1, frame: DARK, glass: 0x1d1f20, sill: false }); flight(p, S, -1.4, 1.3, 1.7, STEEL, LIME, 0.4);
    p.board(0.24, 1, (c, w, h) => { c.fillStyle = '#8a5a3a'; c.fillRect(0, 0, w, h); [...'1512'].forEach((t, i) => write(c, t, w / 2, h * (0.14 + i * 0.24), w * 0.8, h * 0.2, '#e8e4d8', { weight: 600 })); }, 0.43, 3.6, -2.45, { on: true, px: 64 });
  });
}
/** 1525 N Bosworth, 2024, where two wooden houses stood: buff brick, two tall bays of glass with white stone between the floors. */
export const BUFF1525: XZ[] = [[-1353.6, 1147.0], [-1353.45, 1161.1], [-1334.2, 1160.7], [-1334.4, 1146.6]];
function buff1525(k: Kit) {
  const BUFF = 0xb29a82, H = 12.7; house(k, { ring: BUFF1525, y: 4.6, h: H, wall: BUFF, side: 0x9b8676, to: W, parapet: 0.8, coping: LIME }, (S, l, _i, p) => {
    wall(S, l, -1, H, BUFF); for (const s of [1, -1]) { const a = s * 4.1 - 2.05, b = s * 4.1 + 2.05; S.box(0.08, 6, s * 4.1, 0.16, 12.2, 4.4, 0xe2ddd0, CUT, 'k'); for (const [j, y] of [1.75, 5.15, 8.55].entries()) glass(S, a, b, y, 2.75, 3, 2, j + s, 0.17); glass(S, a, b, 0.05, 1.05, 3, 1, s + 9, 0.17); }
    win(S, 0.03, 1.35, 0, 1.15, 2.9, { cols: 1, rows: 2, frame: DARK, sill: false, lit: true }); stoop(p, S, 0, 1.7, 1.3, 0x55585a); S.box(0.03, 4.75, 0, 0.08, 0.35, 0.9, LIME, CUT, 'k'); for (const z of [1, -1]) S.box(0.08, 3, z, 0.14, 0.5, 0.14, 0xfff3d6, M.LAMP);
  });
}
/** 1235 N Greenview, 2019: a frame of brown brick, all of it open: four storeys of deep balconies under wooden beams. */
export const FRAME1235: XZ[] = [[-1238.36, 1722.11], [-1238.23, 1731.55], [-1212.42, 1730.83], [-1212.64, 1722.08]];
function frame1235(k: Kit) {
  const BR = 0x75584f, H = 14.6; house(k, { ring: FRAME1235, y: 4.3, h: H, wall: BR, side: 0x8d7468, to: W, parapet: 0.6, coping: 0x5a453e }, (S, l) => {
    decks(S, l, -1, H, BR, [[0.25, l / 2 - 0.65], [0.65 - l / 2, -0.25]], [1.6, 4.85, 8.1, 11.35], 2.6, 2.6, { wood: true, slab: BR }); for (const y of [4.7, 7.95, 11.2]) for (let j = 0; j < 14; j++) S.box(-1.2, y - 0.32, -l / 2 + 0.9 + j * ((l - 1.8) / 13), 2.4, 0.16, 0.07, WOOD, M.BOARDS); for (const s of [1, -1]) glass(S, s * 2.3 - 1.3, s * 2.3 + 1.3, 0.15, 0.95, 2, 1, s, 0.03, 0x4a4038);
  });
}
/** 1302 N Greenview, 2001: sand-coloured plaster, one strip of windows from the first floor to the roof, red doors below. */
export const SAND1302: XZ[] = [[-1286.34, 1628.68], [-1286.11, 1634.85], [-1264.9, 1634.43], [-1265.0, 1628.7]];
function sand1302(k: Kit) {
  const SAND = 0xd2bd9a, H = 12.9; house(k, { ring: SAND1302, y: 4.8, h: H, wall: SAND, side: 0x9b8676, code: 0, to: E, parapet: 0.4, coping: 0x9b6a48 }, (S, l) => {
    wall(S, l, -1, H, SAND, 0); for (const y of [3.1, 6.2, 9.3]) S.box(0.005, y, 0, 0.02, 0.03, l, 0xb39f7e, 0); for (const [j, y] of [4, 6.55, 9.1].entries()) glass(S, -1.5, 1.1, y, 1.9, 2, 1, j, 0.03, STEEL); glass(S, -2.5, 2.4, 11.3, 0.9, 4, 1, 8, 0.03, STEEL); S.box(0.4, H + 0.05, 0, 0.9, 0.16, l + 0.3, 0x9b6a48, 0);
    for (const z of [-0.3, -1.6]) win(S, 0.03, 0.1, z, 1.1, 2.4, { cols: 2, rows: 2, frame: 0xa62c30, glass: 0xa62c30, sill: false }); win(S, 0.03, 3.4, 2.1, 0.8, 2.2, { cols: 1, rows: 2, frame: 0xa62c30, sill: false, lit: true }); S.box(0.5, 3.3, 1.7, 1, 0.14, 2, STEEL, 0); iron(S, 0.98, 0.7, 2.7, 3.36, 0.95, STEEL, 0.16); glass(S, 0.9, 2.2, 0.8, 1.2, 1, 1, 4);
  });
}

/** 1525 N Elston, 2021: offices behind plates of bright metal like scales. Long windows toward the street; on the south side boxes push out of the wall, every other one a floor higher. */
export const PIXEL: XZ[] = [[-952.12, 1122.78], [-952.0, 1125.99], [-945.35, 1142.79], [-940.39, 1140.88], [-940.7, 1139.81], [-931.13, 1136.05], [-931.28, 1135.31], [-922.17, 1131.72], [-922.52, 1130.83], [-917.8, 1129.11], [-918.74, 1126.64], [-914.5, 1125.01], [-915.19, 1121.88], [-930.9, 1122.37], [-931.4, 1121.53], [-943.98, 1126.61], [-945.48, 1122.85]];
export function pixel(k: Kit) {
  const SC = 0xa3adb4, H = 22.4, F = 3.6, g = 4; house(k, { ring: [[-952.1, 1124.2], [-945.0, 1141.6], [-915.2, 1125.2], [-915.2, 1121.9], [-931, 1121.6]], y: 4.5, h: H, wall: SC, side: SC, code: M.SHINGLE, to: [[-0.93, 0.38], [0.48, 0.87]], parapet: 0.8, coping: 0x8f999f }, (S, l, i) => {
    wall(S, l, g, H, SC, M.SHINGLE); wall(S, l, -1, g, i ? 0x3a3f42 : 0xa58d6c, i ? 0 : B);
    if (!i) { for (let f = 0; f < 5; f++) { const s = f % 2 ? 0.7 : -0.7, y = g + 0.9 + f * F; glass(S, -l / 2 + 1 + (s > 0 ? 1.4 : 0), l / 2 - 1 + (s < 0 ? -1.4 : 0), y, 2, 7, 1, f, 0.03); } win(S, 0.03, 0.05, -l / 2 + 2.4, 2, 2.7, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true }); return; }
    const n = 7, w = (l - 1) / n; for (let f = 0; f < 5; f++) for (let j = 0; j < n; j++) { const z = l / 2 - 0.5 - w * (j + 0.5), y = g + f * F, out = (j + f) % 2 === 0; if (out) { S.box(0.6, y + F / 2, z, 1.2, F, w, SC, M.SHINGLE); glass(S, z - w * 0.29, z + w * 0.29, y + 0.75, 2.1, 2, 1, j * 3 + f, 1.21); } else glass(S, z - w * 0.38, z + w * 0.38, y + 0.6, 2.4, 3, 1, j * 5 + f, 0.03); }
    for (let j = 0; j < 4; j++) S.box(0.05, g / 2 - 0.4, l / 2 - 3 - j * 8, 0.1, 3, 5, 0x8d9498, M.LOUVER, 'k');
  });
}

/** Pressed metal on 1315 N Bosworth, 1895: an oriel over two floors and a gable full of squares and lozenges; iron balconies along the side. */
export function tin1315(k: Kit) {
  const TIN = 0x57504a, LITE = 0x6b635b, p = k.wall(-1337.09, 1593.62, -1336.84, 1601.39, 3.92), S = p.draw, l = 7.77, y0 = 3.3, y1 = 10.7, z = 0.75, w = 3.6, d = 1.05;
  const r: XZ[] = [[0, z - w / 2], [d, z - w / 2 + 0.9], [d, z + w / 2 - 0.9], [0, z + w / 2]], face = (f: (m: number, i: number) => void) => { for (let i = 0; i < 3; i++) { const [ax, az] = r[i], [bx, bz] = r[i + 1]; p.frame((ax + bx) / 2, 0, (az + bz) / 2, Math.atan2(bx - ax, bz - az) ); f(Math.hypot(bx - ax, bz - az), i); } p.frame(); };
  face((m, i) => { S.quad([0, y0, m / 2], [0, y0, -m / 2], [0, y1, -m / 2], [0, y1, m / 2], TIN); for (const y of [y0 + 0.95, y0 + 4.55]) win(S, 0.02, y, 0, m - 0.34, 2.05, { cols: 1, rows: 2, frame: 0x2c2826, trim: LITE, lit: i === 1 }); for (const y of [y0 + 0.15, y0 + 3.55, y1 - 0.25]) { S.box(0.09, y, 0, 0.18, 0.18, m + 0.1, LITE, 0); const n = Math.max(2, Math.round(m / 0.42)); for (let j = 0; j < n; j++) S.box(0.06, y + 0.38, -m / 2 + (m * (j + 0.5)) / n, 0.12, 0.3, 0.24, LITE, 0, 'k'); } });
  const c = (y: number): number[][] => r.map(([x, v]) => [x, y, v]); { const [a, b, e, f] = c(y0); S.quad(a, b, e, f, TIN, 0, true); } p.block(r, y0, y1);
  // The gable hangs out over the oriel: rows of lozenges between bands, a window in its middle.
  const g0 = y1, g1 = 15.7, h = l / 2 + 0.25, x = d + 0.1; S.quad([x, g0, h], [x, g0, -h], [x, g1, 0], [x, g1, 0], TIN); S.quad([0, g0, -h], [x, g0, -h], [x, g0, h], [0, g0, h], 0x3f3a35, 0, true); for (const s of [1, -1]) { S.quad([-0.4, g0 + 0.1, s * (h + 0.1)], [x + 0.2, g0 + 0.1, s * (h + 0.1)], [x + 0.2, g1 + 0.2, 0], [-0.4, g1 + 0.2, 0], 0x3f3a35, M.SHINGLE, true); S.beam([x + 0.08, g0, s * h], [x + 0.08, g1 + 0.05, 0], 0.32, LITE); }
  for (const y of [g0 + 0.1, g0 + 1.15, g0 + 2.9]) { const m = h * (1 - (y - g0) / (g1 - g0)); S.box(x + 0.06, y, 0, 0.12, 0.16, m * 2, LITE, 0, 'k'); } win(S, x + 0.02, g0 + 1.4, 0, 1.7, 1.25, { cols: 2, rows: 1, frame: 0x2c2826, trim: LITE, lit: true });
  const gem = (y: number, v: number, q: number) => S.quad([x + 0.05, y, v + q], [x + 0.05, y - q, v], [x + 0.05, y, v - q], [x + 0.05, y + q, v], LITE); for (let j = -4; j <= 4; j++) gem(g0 + 0.63, j * 0.8, 0.3); for (const j of [-2.5, -1.7, 1.7, 2.5]) if (Math.abs(j) < 2.2) gem(g0 + 2, j, 0.36); for (const j of [-0.7, 0, 0.7]) gem(g0 + 3.4, j, 0.26);
  // Balconies on the long side toward the south, each on its own brackets, small gables over them.
  p.frame(0, 0, 0); for (let i = 0; i < 3; i++) for (const y of [4.4, 7.8]) { const u = -4.5 - i * 3.2; S.box(u, y, l / 2 + 0.75, 2.3, 0.12, 1.5, DARK, 0); for (const e of [1.02, 0.55]) { S.box(u, y + e, l / 2 + 1.46, 2.3, 0.05, 0.05, DARK, 0); for (const s of [1, -1]) S.box(u + s * 1.13, y + e, l / 2 + 0.75, 0.05, 0.05, 1.5, DARK, 0); } for (let j = 0; j <= 8; j++) S.box(u - 1.13 + j * 0.2825, y + 0.55, l / 2 + 1.46, 0.03, 1, 0.03, DARK, 0, 'tb'); }
}

export function bosworthWest(k: Kit) { red1308(k); }
export function bosworthEast(k: Kit) { wave(k); tin1315(k); pale1321(k); deck1335(k); }
export function bosworthSouth(k: Kit) { rosy1233(k); }
export function bosworthNorth(k: Kit) { tan1450(k); blue1420(k); }
export function bosworthFar(k: Kit) { slab1512(k); buff1525(k); }
export function greenviewNew(k: Kit) { frame1235(k); sand1302(k); }
