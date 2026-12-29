import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import { write, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { bay, house, iron, pierced, rnd, stoop, type Hole } from '../exteriors/townhouses';
import { decks, flight, glass, wall } from './westtown-bosworth';
import { inside } from './northcenter-shops';

/** Ashland, Milwaukee and Division again: what is new there and what a page cannot say, after photographs of 2018 to 2026. +x points out of a wall, the reader's left is +z. */
const B = M.BRICK, CUT = M.CONCRETE, DARK = 0x24272a, LIME = 0xcfc8b8, WOOD = 0xa9794a, E: XZ = [1, 0], W: XZ = [-1, 0], SOUTH: XZ = [0, 1], NE: XZ = [0.67, -0.74];

/** The Ace on Ashland, 1023 N Ashland, 2018: a long front of orange-red brick over shops, wide steel windows, balconies let into the wall in three rows. */
export const ACE: XZ[] = [[-1429.31, 2170.35], [-1428.84, 2212.86], [-1399.19, 2212.53], [-1399.65, 2170.03]];
function ace(k: Kit) {
  const RED = 0x9a5a48, H = 14.6; house(k, { ring: ACE, y: 5.25, h: H, wall: RED, side: RED, to: [W, SOUTH, [0, -1]], parapet: 0.7, coping: 0x6a4238 }, (S, l, i, p) => {
    const bays = i === 0 ? 'wwbwwbwwbww' : 'wbwwbww', n = bays.length, wide = (b: string) => (b === 'b' ? 0.7 : 1), sum = [...bays].reduce((s, b) => s + wide(b), 0), pier = 0.75, u = (l - pier * (n + 1)) / sum, ys = [4.7, 8, 11.3], holes: Hole[] = []; let z = l / 2 - pier;
    const at = [...bays].map((b) => { const a = z - u * wide(b); const r: [number, number] = [a, z]; z = a - pier; return r; });
    at.forEach(([a, b], j) => { if (bays[j] === 'b') ys.forEach((y, f) => holes.push({ z: [a, b], y: [y, y + 2.75], d: 1.6, floor: 0x7d776c, inner: 0x6f4236, back: (x) => glass(S, a + 0.15, b - 0.15, y + 0.04, 2.4, 2, 1, j + f, x) })); }); pierced(S, l, 3.9, H, RED, B, holes); wall(S, l, -1, 3.9, 0x33373a, 0);
    at.forEach(([a, b], j) => { ys.forEach((y, f) => { if (bays[j] === 'b') iron(S, 0.03, a, b, y, 1, DARK, 0.17); else { glass(S, a + 0.1, b - 0.1, y + 0.25, 2.2, 3, 2, j * 3 + f); S.box(0.04, y + 0.14, (a + b) / 2, 0.1, 0.14, b - a, LIME, CUT, 'k'); } }); glass(S, a, b, 0.25, 2.7, 3, 1, j, 0.03); if (j === 4 && i === 0) inside(p, 'rent', 0.075, 0.3, 2.9, a + 0.08, b - 0.08, 1); else if (j % 3 === 1) inside(p, 'blinds', 0.075, 0.3 + 1.1 * (j % 2), 2.9, a + 0.08, b - 0.08, j); }); for (let j = 0; j <= n; j++) S.box(0.09, 1.4, j ? at[j - 1][0] - pier / 2 : l / 2 - pier / 2, 0.18, 4.9, pier * 0.9, RED, B, 'kb'); S.box(0.1, 3.55, 0, 0.2, 0.7, l, 0xd5d2ca, 0, 'k');
  });
}

/** 1138 and 1140 N Milwaukee: three dark balconies under a white box, and beside them a narrow tower of brown brick with cream courses and long windows. */
export const MIL1138: XZ[] = [[-1276.78, 1977.76], [-1271.74, 1981.98], [-1252.53, 1960.37], [-1257.97, 1955.45]], MIL1140: XZ[] = [[-1278.98, 1968.08], [-1273.89, 1972.15], [-1259.53, 1955.19], [-1263.88, 1951.26]];
function milwaukee(k: Kit) {
  const D = 0x5f5d5a, WH = 0xd8d6cf; house(k, { ring: MIL1138, y: 5.35, h: 14.6, wall: D, side: 0x9b8676, code: M.STONE, to: NE, parapet: 0.6, coping: WH }, (S, l) => {
    decks(S, l, 3.6, 13.4, 0x3a3d3f, [[-l / 2 + 0.35, l / 2 - 0.35]], [3.9, 7.05, 10.2], 2.75, 1.7, { slab: 0x2c2f31, inner: 0x3a3d3f, panes: 3 }); S.box(-0.4, 14.05, 0, 1.4, 1.5, l, WH, 0, 'b'); pierced(S, l, -1, 3.6, D, M.STONE, [{ z: [-0.6, 1.9], y: [0, 2.9], d: 1.6, inner: 0x474543, back: (x) => glass(S, -0.4, 1.7, 0.05, 2.6, 2, 1, 3, x) }]); glass(S, -3, -1.1, 0.7, 2, 2, 1, 5);
  });
  const BR = 0x85594a; house(k, { ring: MIL1140, y: 5.35, h: 16.6, wall: BR, side: 0x9b8676, to: NE, parapet: 0.7, coping: 0x6b483c }, (S, l) => {
    wall(S, l, -1, 16.6, BR); for (const [j, y] of [4.3, 7.4, 10.5, 13.4].entries()) { glass(S, -1.75, 1.75, y, j === 3 ? 2.1 : 1.6, 4, 1, j * 3); S.box(0.06, y - 0.25, 0, 0.12, 0.2, l, LIME, CUT, 'k'); S.box(0.04, y - 0.7, 0, 0.08, 0.16, l, 0x6b483c, B, 'k'); } S.box(0.05, 3.35, 0, 0.12, 0.5, l, LIME, CUT, 'k'); S.box(0.06, 1.35, 0.3, 0.12, 2.9, 3.4, 0x33302c, 0, 'k'); glass(S, -1, 1.6, 0.4, 1.9, 3, 1, 7, 0.13); win(S, 0.03, 0.05, -2.2, 0.95, 2.4, { cols: 1, rows: 1, frame: DARK, sill: false, lit: true });
  });
}

/** 1300 N Cleaver at Potomac, 2025: cream brick, one broad window, balconies under boards, a stair up the side of the front. */
export const CREAM1300: XZ[] = [[-1163.58, 1638.58], [-1163.73, 1631.33], [-1186.73, 1631.82], [-1186.58, 1639.06]];
function cream1300(k: Kit) {
  const C = 0xb9aa94, H = 12; house(k, { ring: CREAM1300, y: 4.8, h: H, wall: C, side: C, to: E, parapet: 0.5, coping: DARK }, (S, l, _i, p) => {
    decks(S, l, 4.7, 9.4, C, [[-l / 2 + 0.6, l / 2 - 0.6]], [5], 2.75, 1.7, { wood: true, inner: C, panes: 4 }); wall(S, l, -1, 4.7, C); wall(S, l, 9.4, H, C, B, -1.2); S.quad([0, 8.55, l / 2], [0, 8.55, -l / 2], [-1.2, 8.55, -l / 2], [-1.2, 8.55, l / 2], 0x9d978b, CUT); iron(S, 0.03, -l / 2 + 0.1, l / 2 - 0.1, 8.55, 1, DARK, 0.16); glass(S, -2.6, 1.7, 9, 2, 4, 1, 4, -1.18);
    glass(S, -0.4, 2.8, 1.75, 2.35, 3, 2, 1, 0.03); S.box(0.05, 1.6, 1.2, 0.12, 0.2, 3.5, LIME, CUT, 'k'); glass(S, -0.2, 2.6, 0.2, 0.95, 3, 1, 2, 0.03); win(S, 0.03, 1.5, -2.2, 1, 2.4, { cols: 1, rows: 1, frame: DARK, sill: false, lit: true }); flight(p, S, -2.2, 1.25, 1.45, DARK, LIME); S.box(0.06, 4.45, 0, 0.12, 0.3, l, 0xcfc4ae, B, 'k');
  });
}
/** 1410 N Greenview, 2019: slate brick, square panes over one another and a slot of balconies beside them. */
export const SLATE1410: XZ[] = [[-1271.01, 1401.6], [-1271.1, 1395.5], [-1294.94, 1395.67], [-1294.75, 1401.9]];
function slate1410(k: Kit) {
  const G = 0x595a5e, H = 12.8; house(k, { ring: SLATE1410, y: 3.95, h: H, wall: G, side: 0x9b8676, to: E, parapet: 0.6, coping: DARK }, (S, l, _i, p) => {
    decks(S, l, -1, H, G, [[0.75, l / 2 - 0.4]], [1.3, 4.7, 8.1], 2.75, 1.5, { inner: G, panes: 1 }); for (const [j, y] of [1.6, 5, 8.4].entries()) { glass(S, -2.35, 0.25, y, 2.45, 2, 2, j, 0.03, 0xd6d6d0); S.box(0.04, y - 0.2, -1.05, 0.1, 0.18, 2.9, LIME, CUT, 'k'); } S.box(0.07, H - 0.7, 0, 0.14, 0.2, l, 0x47484b, B, 'k'); stoop(p, S, 1.65, 1.4, 1.2, 0x8f8a80);
  });
}
/** 1414 W Division, built up again about 2018 where a gabled wooden house stood: boards of cedar, a bay of grey-green sheet metal, a red door, a fence of cedar before it. */
export const BOARDS1414: XZ[] = [[-1108.6, 1804.4], [-1108.3, 1827.1], [-1101.3, 1827.0], [-1101.6, 1804.2]];
function boards1414(k: Kit) {
  const ZINC = 0x5f6d68, H = 12.6; house(k, { ring: BOARDS1414, y: 5, h: H, wall: ZINC, side: 0x7d817c, code: 0, to: SOUTH, parapet: 0.5, coping: 0x43504c }, (S, l, _i, p) => {
    wall(S, l, 2.9, H, WOOD, M.BOARDS); wall(S, l, -1, 2.9, 0x55575a); S.box(0.22, 7.8, -1.35, 0.44, 9.8, 4.3, ZINC, 0, 'b'); for (let j = 0; j < 9; j++) S.box(0.455, 7.8, -3.4 + j * 0.51, 0.03, 9.7, 0.03, 0x4c5955, 0); for (const [j, y] of [4, 7.3, 10.2].entries()) { glass(S, -2.8, 0.1, y, j === 2 ? 1.7 : 2.1, 3, 1, j, 0.46); glass(S, 1.4, 2.5, y, j === 2 ? 1.7 : 2.1, 1, 1, j + 5, 0.03); } S.box(0.24, 6.55, -1.35, 0.5, 0.16, 4.3, 0x4c5955, 0);
    win(S, 0.03, 0.05, 1.7, 1.05, 2.3, { cols: 1, rows: 1, frame: 0xa3262c, glass: 0xa3262c, sill: false }); S.box(0.6, 2.75, 1.6, 1.2, 0.14, 2.2, DARK, 0); glass(S, -2.8, 0.2, 0.7, 1.6, 3, 1, 9, 0.03);
    for (let j = 0; j < 7; j++) S.box(2.3, 0.2 + j * 0.24, -0.75, 0.05, 0.18, 5.4, rnd(j) > 0.5 ? WOOD : 0x96693e, M.BOARDS); for (const z of [-3.4, -0.75, 1.9]) S.box(2.33, 0.85, z, 0.1, 1.8, 0.1, DARK, 0); p.bump(2.25, 2.38, -3.45, 1.95, -0.2, 1.75);
  });
}
/** 1435 N Ashland: over the red front a gable that goes up in steps between small stone posts, twin arched windows in it. */
function steps1435(k: Kit) {
  const p = k.wall(-1446.49, 1323.6, -1446.25, 1331.99, 4.95), S = p.draw, RED = 0x7f3d38, ST = 0xa58474, l = 8.4, y0 = 10.4, x = 0.1, rows = [[4.2, 11.3], [3.35, 12.4], [2.5, 13.5], [1.65, 14.6], [0.8, 15.7]]; let y = y0;
  for (const [h, t] of rows) { S.box(x - 0.15, (y + t) / 2, 0, 0.36, t - y, h * 2, RED, B, 'b'); for (const s of [1, -1]) S.box(x - 0.15, t + 0.06, s * (h - 0.42), 0.46, 0.16, 0.9, ST, CUT); y = t; } for (const s of [1, -1]) { S.box(x - 0.1, 11.9, s * 4, 0.5, 1.4, 0.5, ST, CUT); S.box(x - 0.1, 12.7, s * 4, 0.3, 0.5, 0.3, ST, CUT); } S.box(x - 0.12, 16.2, 0, 0.5, 0.9, 0.8, ST, CUT);
  for (const z of [0.55, -0.55]) win(S, x + 0.04, 12.2, z, 0.75, 1.7, { arch: true, cols: 1, rows: 2, frame: 0xe6e3da, trim: ST, surround: 0.14, lit: true }); S.box(x + 0.06, 11.95, 0, 0.14, 0.2, l - 1.4, ST, CUT, 'k');
}
export function ashlandNew(k: Kit) { ace(k); } export function ashlandSteps(k: Kit) { steps1435(k); } export function milwaukeeNew(k: Kit) { milwaukee(k); }
export function cleaverCorner(k: Kit) { cream1300(k); } export function greenviewSlate(k: Kit) { slate1410(k); } export function divisionBoards(k: Kit) { boards1414(k); }
/** 1340 N Greenview, 2007: a front of black steel plates with a half moon of glass in it, balconies of bars below. */
export const MOON1340: XZ[] = [[-1286.19, 1518.29], [-1286.09, 1524.84], [-1267.49, 1524.38], [-1267.59, 1517.82]];
function moon1340(k: Kit) {
  const K = 0x2b2927, H = 10.6; house(k, { ring: MOON1340, y: 4.1, h: H, wall: K, side: 0x5f5a52, code: 0, to: E, parapet: 0.4, coping: 0x1d1c1b }, (S, l, _i, p) => {
    wall(S, l, -1, H, K, 0); for (const y of [3.4, 5.8, 8.2]) S.box(0.005, y, 0, 0.02, 0.03, l, 0x474340, 0); for (const z of [-1.6, 0, 1.6]) S.box(0.005, H / 2, z, 0.02, H, 0.03, 0x474340, 0);
    const N = 14, r = 1.45, P = (a: number, q: number, x: number) => [x, 7.9 + Math.cos(a) * q, 0.2 + Math.sin(a) * q]; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2; S.quad(P(b, 0, 0.04), P(b, 0, 0.04), P(a, r, 0.04), P(b, r, 0.04), 0x6e8a96, M.GLASS, true); S.quad(P(a, r, 0.1), P(b, r, 0.1), P(b, r + 0.14, 0.1), P(a, r + 0.14, 0.1), 0x4d4845, 0, true); } S.box(0.55, 7.5, 0.2, 1.1, 0.1, 3, K, 0); iron(S, 1.06, -1.3, 1.7, 7.5, 0.95, 0x1d1c1b, 0.16);
    glass(S, -2.2, 2.3, 4, 2.1, 4, 1, 3, 0.03); S.box(0.55, 3.9, 0, 1.1, 0.1, 5.4, K, 0); iron(S, 1.06, -2.7, 2.7, 3.95, 0.95, 0x1d1c1b, 0.16); glass(S, -0.6, 2.4, 0.6, 2, 3, 1, 5, 0.03); win(S, 0.03, 0.3, -2, 1, 2.4, { cols: 1, rows: 1, frame: 0x1d1c1b, sill: false, lit: true }); stoop(p, S, -2, 1.3, 0.36, 0x55524c);
  });
}
/** 1362 N Greenview: a steep slate roof with a flat top over the corner, dormers to both streets, stone rubble round the foot of the house and fire escapes toward Blackhawk. */
function mansard1362(k: Kit) {
  const p = k.at(-1270.7, 1454.4, 0, 4.85), S = p.draw, SL = 0x3f4746, R = 0xa08c78, a = 4.1, b = 3.85, y0 = 11.7, y1 = 14.9, t = 0.72, q = (u: number, v: number, y: number) => [u, y, v];
  for (const [u0, v0, u1, v1] of [[a, b, a, -b], [a, -b, -a, -b], [-a, -b, -a, b], [-a, b, a, b]]) S.quad(q(u0, v0, y0), q(u1, v1, y0), q(u1 * t, v1 * t, y1), q(u0 * t, v0 * t, y1), SL, M.SHINGLE); S.box(0, y1 + 0.08, 0, a * t * 2 + 0.3, 0.2, b * t * 2 + 0.3, 0x2c3332, 0); p.block([[-a, -b], [a, -b], [a, b], [-a, b]], y0 - 0.2, y1 + 0.1);
  for (const [x, z, r] of [[a - 0.55, 0, 0], [0, -b + 0.5, Math.PI / 2]] as const) { p.frame(x, 0, z, r); S.box(0, y0 + 1.15, 0, 1.1, 1.9, 1.3, 0x2c3332, 0, 'b'); win(S, 0.56, y0 + 0.45, 0, 0.85, 1.35, { cols: 1, rows: 2, frame: 0xe3dfd2, trim: 0xe3dfd2, lit: true }); S.box(0.05, y0 + 2.2, 0, 1.4, 0.16, 1.6, 0x2c3332, 0); } p.frame();
  const w = k.wall(-1266.66, 1458.09, -1266.91, 1450.62, 4.85); w.draw.box(0.06, 1.3, 0, 0.12, 2.9, 7.5, R, M.ROCK, 'k'); win(w.draw, 0.13, 1, -0.9, 2.2, 1.2, { cols: 2, rows: 1, frame: DARK, trim: R, lit: true });
  const n = k.wall(-1266.91, 1450.62, -1300.9, 1451.41, 4.85), D = n.draw; D.box(0.06, 1.3, 13.4, 0.12, 2.9, 7, R, M.ROCK, 'k'); for (const z of [2, -9]) for (const y of [4.1, 7.5]) { D.box(0.6, y, z, 1.2, 0.08, 4, DARK, 0); for (const h of [0.95, 0.5]) { D.box(1.18, y + h, z, 0.045, 0.045, 4, DARK, 0); for (const s of [2, -2]) D.box(0.6, y + h, z + s, 1.2, 0.045, 0.045, DARK, 0); } if (y < 7) D.beam([0.9, y, z + 1.6], [0.9, y + 3.4, z - 1.4], 0.1, DARK); }
}
export function greenviewMoon(k: Kit) { moon1340(k); } export function greenviewCorner(k: Kit) { mansard1362(k); }
/** The gable of 1434 N Greenview: brick between two curls and a round head, edged all round in green copper, twin windows in it. */
function curls1434(k: Kit) {
  const p = k.wall(-1271.72, 1327.89, -1271.81, 1320.57, 3.95), S = p.draw, RED = 0x9a5f44, G = 0x3f8f7c, x = 0.12, y0 = 10.1, half: XZ[] = [[3.65, 0], [3.65, 0.35], [3.2, 0.5], [2.7, 0.85], [2.35, 1.4], [2.2, 2.0], [1.75, 2.25], [1.4, 2.4], [1.2, 2.9], [0.85, 3.3], [0.4, 3.5], [0, 3.55]];
  for (let i = 0; i + 1 < half.length; i++) { const [a, u] = half[i], [b, v] = half[i + 1]; S.quad([x, y0 + u, a], [x, y0 + u, -a], [x, y0 + v, -b], [x, y0 + v, b], RED, B); S.quad([-0.2, y0 + u, -a], [-0.2, y0 + u, a], [-0.2, y0 + v, b], [-0.2, y0 + v, -b], 0x9b8676, B); for (const s of [1, -1]) S.beam([x - 0.1, y0 + u, s * a], [x - 0.1, y0 + v, s * b], 0.34, G); }
  for (const s of [1, -1]) { S.ball(x - 0.05, y0 + 0.75, s * 3.5, 0.28, 0.28, 0.28, 7, G); S.ball(x - 0.05, y0 + 2.45, s * 2.0, 0.22, 0.22, 0.22, 7, G); } S.ball(x - 0.05, y0 + 3.85, 0, 0.2, 0.42, 0.2, 7, G); for (const z of [0.5, -0.5]) win(S, x + 0.01, y0 + 0.75, z, 0.72, 1.35, { arch: true, cols: 1, rows: 2, frame: 0xe6e3da, trim: LIME, surround: 0.12, lit: true }); S.box(0.35, y0 - 0.05, 0, 0.7, 0.2, 7.5, G, 0);
  // A stone stair to the door at the left, and beside it the bay from the garden floor up to the gable.
  flight(p, S, 2.56, 1.7, 1.65, 0x2a2c2e, 0xa9a294);
  bay(p, [-1271.72, 1327.89], [-1271.81, 1320.57], 0.42, 0.97, 0.95, 1, 9.85, RED, (D, l) => { for (const y of [2.5, 6.1]) { win(D, 0.02, y, 0, Math.min(1.15, l - 0.4), 2.1, { cols: 1, rows: 2, frame: 0xe6e3da, trim: LIME, head: 0.26, lit: rnd(y + l) > 0.5 }); D.box(0.04, y - 0.55, 0, 0.08, 0.26, l, LIME, CUT, 'k'); } win(D, 0.02, 1.05, 0, Math.min(1, l - 0.5), 0.6, { cols: 1, rows: 1, frame: 0x2a2c2e, sill: false }); }, { cap: G });
}
export function greenviewCurls(k: Kit) { curls1434(k); }
/** The hardware store's entrance toward its parking lot: a raised piece of wall with the name in plain orange letters, an orange canopy on posts. */
function hardware(k: Kit) {
  const p = k.wall(-756.46, 835.61, -753.79, 981.8, 4.5), S = p.draw, O = 0xd8702a; S.box(0.2, 5.6, 0, 0.4, 11.4, 26, 0xc6b498, CUT, 'b'); S.box(0.22, 11.35, 0, 0.6, 0.35, 26.3, O, 0); S.box(3, 4.6, 0, 6, 0.9, 24, O, 0); for (const z of [-11, -3.7, 3.7, 11]) { S.box(5.6, 2.1, z, 0.5, 4.3, 0.5, 0xc6b498, CUT, 'tb'); p.block([[5.35, z - 0.25], [5.85, z - 0.25], [5.85, z + 0.25], [5.35, z + 0.25]], -0.3, 4.2); } for (const z of [-5, 5]) glass(S, z - 3.4, z + 3.4, 0.05, 3.4, 6, 1, z, 0.41);
  p.board(15, 2.6, (c, w, h) => { c.fillStyle = '#c6b498'; c.fillRect(0, 0, w, h); write(c, 'HOME DEPOT', w / 2, h / 2, w * 0.96, h * 0.86, '#cf5f1c', { weight: 900, lit: true }); }, 0.42, 8, 0, { on: true, px: 40 }); S.box(0.12, 5.3, 40, 0.24, 0.6, 46, O, 0, 'k'); S.box(0.12, 5.3, -42, 0.24, 0.6, 50, O, 0, 'k');
}
export function northStore(k: Kit) { hardware(k); }
