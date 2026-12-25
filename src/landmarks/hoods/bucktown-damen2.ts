import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { vacate } from '../exteriors/house';
import type { Kit } from '../exteriors/kit';
import { blooms } from '../exteriors/outdoors';
import { CUT, DARK, glass, House, IRON, onto, sheet, win, type Wall } from './bucktown-kit';

/** Damen Avenue between the trail and Armitage: cottages, stoops and balconies, after the county's photographs of 2008. */

const B = M.BRICK;
/** 1838: stone steps to double doors at the right, iron before the basement. */
function n1838(k: Kit) { const h = onto(k, [-2299.2, 562.1, -2299.3, 555.6], 24, 2.6), S = h.S; h.steps(0.02, -1.9, 1.5, 1.8, 0xa9a294, { run: 2.3, rail: IRON, code: CUT, side: 0xa9a294 }); S.box(0.05, 3.05, -1.9, 0.08, 2.4, 1.5, 0x5b3322, 0, 'k'); for (const z of [-1.55, -2.25]) sheet(S, 0.1, 2.3, 3.9, z - 0.22, z + 0.22, 0x4a565c, M.WINDOW); S.box(0.1, 4.4, -1.9, 0.18, 0.3, 1.9, 0xcfc6b2, CUT, 'k'); h.iron(-1.9, { h: 1.05, gap: 1.6, l: 3.2, r: 3.2, at: 2.2, sides: 'l' }); }

/** 1922: a white cottage, all its edges black: boards along the gable, an arch over the red door, a window as wide as a shop's with flowers under it. */
function n1922(k: Kit) {
  const h = new House(k, -2303.25, 375.6, 6.8, 12, 4.0), S = h.S, W = 0xecebe6, K = 0x1f2122; h.body(4.5, W, 0, { foot: [1.0, 0xe2e0d9, 0] }).gable({ y: 4.5, top: 7.9, color: 0x3a3b3c, trim: K, gable: W, code: 0, over: 0.12 });
  glass(S, 1.35, 3, 1.55, 2.3, 3, { f: K, grid: [1, 2] }); S.box(0.35, 1.3, 1.35, 0.6, 0.14, 3.3, K); for (let i = 0; i < 4; i++) blooms(h.p, 0.4, 1.45, 0.2 + i * 0.78, 0.26, 0.34, [0xd9553a, 0xe9e4da, 0xc9546a], i + 3);
  win(S, 5.05, 0, 0.85, 1.35, { c: K, t: 0.12, f: 0xe9e7e0 }); S.box(0.1, 6.62, 0, 0.2, 0.2, 1.35, K); for (const z of [-1.55, 1.55]) { S.ball(0.03, 5.1, z, 0.05, 0.34, 0.27, 6, K); S.ball(0.06, 5.1, z, 0.05, 0.25, 0.19, 6, 0x4a565c, M.GLASS); }
  S.box(0.06, 2.35, -1.95, 0.1, 2.35, 1.1, 0x9b2f2a, 0, 'k'); sheet(S, 0.12, 2.2, 3.2, -2.25, -1.65, 0x4a565c, M.WINDOW); S.box(0.35, 3.75, -1.95, 0.7, 0.2, 1.8, K, 0, 'k'); S.box(0.2, 3.98, -1.95, 0.4, 0.26, 1.3, K, 0, 'k'); for (const z of [-1.2, -2.7]) S.box(0.12, 2.5, z, 0.18, 2.6, 0.16, K, 0, 'tb');
  h.steps(0.02, -1.95, 1.3, 1.2, 0xb9b2a2, { run: 1.8, rail: IRON, code: CUT, side: 0xb9b2a2 }); h.iron(-1.95, { h: 1.25, gap: 1.2, l: 3.4, r: 3.4 }); h.bed(0.7, 3.4, 0, 3.2, 0x5d6b3f); h.bush(1.3, 2.7, 0.5, 1.7, 0x3f5f3c); h.row(2.9, 0.2, 3, 5, 0.32, 0x55753f); h.sides([[3, 1.8], [6.5, 1.8]]).rear([1.0]);
}
/** 1928: a round gable of green metal in the cornice, pale double doors. */
function n1928(k: Kit) { const p = k.wall(-2299.5, 364.9, -2299.6, 358.6), S = p.draw; for (let i = 0; i < 8; i++) { const a = (Math.PI * i) / 8, b = (Math.PI * (i + 1)) / 8, y = 11.5; S.quad([0.35, y, 0], [0.35, y + Math.sin(a) * 0.95, Math.cos(a) * 1.5], [0.35, y + Math.sin(b) * 0.95, Math.cos(b) * 1.5], [0.35, y, 0], 0x6d9a80); S.beam([0.35, y + Math.sin(a) * 1, Math.cos(a) * 1.55], [0.35, y + Math.sin(b) * 1, Math.cos(b) * 1.55], 0.16, 0x5b8a70); } S.box(0.05, 1.5, -1.6, 0.09, 2.7, 1.7, 0xd9d2a2, 0, 'k'); sheet(S, 0.11, 0.3, 2.7, -1.62, -1.58, 0x8f8a68); }
/** 1952: a cottage of orange brick, white boards along its gable and a pair of arched windows with red frames, a wall of white planks round a low terrace. */
function n1952(k: Kit) {
  const h = new House(k, -2303.45, 284.2, 6.9, 16, 3.1), S = h.S, p = h.p, O = 0xa85f3e, R = 0x7a2f27; h.body(3.9, O, B, { side: 0x9b8064 }).gable({ y: 3.9, top: 7.1, color: 0x5d5a55, gable: O, code: B, over: 0.12 });
  for (const s of [0.42, -0.42]) { win(S, 3.95, s, 0.66, 1.25, { c: R, t: 0.08, f: 0xe9e4d8 }); S.box(0.05, 5.3, s, 0.09, 0.26, 0.5, R, 0, 'k'); } S.box(0.12, 3.8, 0, 0.26, 0.14, 1.9, R); glass(S, 0.9, 2.6, 0.75, 1.75, 3); S.box(0.06, 2.62, 0.9, 0.12, 0.3, 2.9, 0x84452f, B, 'k');
  S.box(0.4, 1.35, -2.4, 0.8, 2.7, 1.7, 0x84878a, 0, 'b'); S.box(0.83, 1.2, -2.4, 0.06, 2.3, 0.9, 0x4a4d50, 0, 'k'); p.block([[0, -3.25], [0, -1.55], [0.8, -1.55], [0.8, -3.25]], -0.2, 2.7); h.rear([0.3]);
  for (let i = 0; i < 4; i++) S.box(2.7, 0.2 + i * 0.27, 1.05, 0.12, 0.23, 4.7, 0xe9e7e0, M.BOARDS); for (const z of [3.4, -1.3]) p.box(2.7, 0.55, z, 0.24, 1.2, 0.24, 0xe0ddd4); p.fence(2.7, 3.4, 2.7, -1.3, -0.2, 1.2);
}
/** 1932 and 1960: shop fronts on corners, one black with red frames, one cream with a red band. */
const SHOPS: [Wall, number, number, number, string][] = [[[-2299.2, 349.4, -2299.4, 342.2], 0x1f2124, 0x9b2f2a, 3.5, ''], [[-2301.3, 265.6, -2301.6, 259], 0xd9d0b8, 0x26282b, 3.4, 'red']];
function corners(k: Kit) { for (const [w, wall, bar, top, band] of SHOPS) { const p = k.wall(...w), S = p.draw, l = Math.hypot(w[2] - w[0], w[3] - w[1]); S.box(0.06, top / 2, 0, 0.12, top, l - 0.1, wall, 0, 'kb'); S.box(0.16, top + 0.15, 0, 0.32, 0.34, l, band ? 0xb0322b : bar, 0, 'k'); for (const [z, u, n] of [[l / 4 + 0.35, l / 2 - 1.3, 2], [-l / 4 - 0.35, l / 2 - 1.3, 2]]) glass(S, z, u, 0.6, top - 1, n, { x: 0.1, f: bar }); S.box(0.15, 1.35, 0, 0.08, 2.6, 1, bar, 0, 'k'); sheet(S, 0.2, 0.5, 2.4, -0.34, 0.34, 0x4a565c, M.WINDOW); } }
/** 1954: balconies like trays of concrete, one over the other. */
function n1954(k: Kit) { const p = k.wall(-2303.4, 280.1, -2303.5, 273.7), S = p.draw; for (const y of [4.6, 7.9, 11.2]) { S.box(0.75, y - 0.12, 0.3, 1.5, 0.24, 5.6, 0xc6bca8, CUT); S.box(1.46, y + 0.4, 0.3, 0.12, 0.85, 5.6, 0xc6bca8, CUT, 'b'); for (const z of [3.04, -2.44]) S.box(0.75, y + 0.4, z, 1.5, 0.85, 0.12, 0xc6bca8, CUT, 'b'); glass(S, 0.3, 4.6, y, 2.4, 3, { x: 0.03, f: DARK }); } }

export function damen2(g: Game) { vacate(g, [[-2315.2, 379.1], [-2315.2, 372], [-2303.1, 372], [-2303.1, 379.1]], [-2309.2, 375.6], 2.6); vacate(g, [[-2319.4, 287.8], [-2319.4, 280.6], [-2303.4, 280.6], [-2303.4, 287.8]], [-2311.3, 284.4], 2.6); }
export const DAMEN2: [string, number, number, number | 'chunk', ...((k: Kit) => void)[]][] = [['bk-damen-1922', -2309, 375, 'chunk', n1922, n1952], ['bk-damen-south', -2303, 420, 200, n1838, n1928, n1954, corners]];
