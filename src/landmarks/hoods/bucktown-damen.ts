import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { vacate } from '../exteriors/house';
import { write, type Kit } from '../exteriors/kit';
import { skirt, type XZ } from '../exteriors/roofs';
import { repave } from '../ground';
import { dormer } from './broadway-houses';
import { aside, bare, CUT, DARK, glass, House, IRON, loggia, onto, sheet, win, type Wall } from './bucktown-kit';
import { mass } from './northcenter-parts';
import * as P from './parts';

/** Damen Avenue between Armitage and Webster, what the pages of the book cannot say: corner towers, stairs, and the houses built since 2014. After the county's photographs of 2008 and sales pictures of 2025 and 2026. */
const B = M.BRICK, WOOD = 0xb07a45;

/** 2115, 2024: black brick, three balconies lined with wood on the left, a tall white slab between them and the windows at the alley. */
const N2115: XZ[] = [[-2288.68, -13.74], [-2288.59, -7.33], [-2259.78, -8.02], [-2259.87, -14.27]];
function n2115(k: Kit) {
  const H = 14.6, BK = 0x2f3236, F = [4.35, 7.65, 10.95]; mass(k, N2115, k.ground(-2291, -10.5), H, BK, (S, l, i, p) => {
    if (i === 0) { // Damen Avenue
      const z = 0.95, w = 3.5; for (const y of F) { sheet(S, 0.03, y, y + 2.95, z - w / 2, z + w / 2, WOOD, M.PLANKS); glass(S, z - 0.35, 2.3, y + 0.05, 2.35, 2, { x: 0.02 }); S.box(0.3, y - 0.1, z, 0.6, 0.3, w + 0.3, BK, B); p.thin.quad([0.56, y + 0.08, z + w / 2], [0.56, y + 0.08, z - w / 2], [0.56, y + 1.05, z - w / 2], [0.56, y + 1.05, z + w / 2], IRON, 40); S.box(0.56, y + 1.07, z, 0.05, 0.05, w, IRON); }
      S.box(0.3, H - 0.32, 0, 0.62, 0.64, l, BK, B); S.box(0.32, 9.3, z + w / 2 + 0.12, 0.64, 10.4, 0.28, BK, B); S.box(0.36, 9.3, -0.95, 0.72, 10.5, 0.95, 0xe6e4de, CUT);
      for (const y of F) glass(S, -2.3, 1.15, y + 0.15, 2.5, 1, { foot: 0.7 }); glass(S, -0.95, 3.6, 0.2, 3.1, 4, { foot: 0.0 }); S.box(0.08, 1.85, 1.6, 0.1, 3.4, 1.05, 0xe6e4de, CUT, 'k'); S.box(0.05, 1.3, 2.65, 0.08, 2.6, 0.95, 0x17191b, 0, 'k');
      p.board(0.8, 1.2, (c, W, h) => { write(c, '21', W / 2, h * 0.27, W * 0.9, h * 0.4, '#26282a', { weight: 600 }); write(c, '15', W / 2, h * 0.73, W * 0.9, h * 0.4, '#26282a', { weight: 600 }); }, 0.15, 2.3, 1.6, { on: true, cut: true, key: 'bk2115' });
    } else if (i === 1) { // the alley
      const at = (d: number) => l / 2 - d; for (const y of F.slice(0, 2)) glass(S, at(2.1), 2.3, y - 0.1, 2.9, 2, { grid: [2, 4] }); glass(S, at(2.1), 1, 11.4, 1.5, 1); for (const [d, y, w] of [[7, 4.6, 1], [7, 8, 1], [11, 8.6, 1.2], [11, 12, 1.2], [15, 4.8, 1], [15, 8.4, 1], [19, 8.4, 1.2], [19, 11.6, 1.2], [6, 2.2, 1.3], [9, 2.2, 1.3], [12, 2.2, 1.3]]) glass(S, at(d), w, y, y < 3 ? 0.6 : 1.5, 1); S.box(0.1, 5.4, at(4.4), 0.12, 9.6, 0.12, 0x222427, 0, 'k'); for (const d of [21.6, 25.4]) S.box(0.04, 1.25, at(d), 0.06, 2.5, 3, 0x43474b, 0, 'k');
    } else if (i === 2) for (const y of F) win(S, y + 0.4, 0, 2.4, 1.9, { c: 0, f: DARK, one: true, n: 2, sill: false });
  }, { low: 0.5, roof: 0x8d8a84 });
}
/** 2129, 2026: four floors of pale tan brick, four tall bays of black windows with bands of black metal, a thin black roof that reaches out. */
const N2129: XZ[] = [[-2288.85, -57.6], [-2288.5, -44.15], [-2266.4, -44.7], [-2266.7, -58]];
function n2129(k: Kit) {
  const H = 14.2, W = 0xcdb79a, F = [4.55, 7.75, 10.95]; const { p, r } = mass(k, N2129, k.ground(-2291, -51), H, W, (S, l, i) => {
    if (i === 0) for (let j = 0; j < 4; j++) { const z = l / 2 - 1.95 - j * 3.15, w = 1.85; S.box(0.03, 7, z, 0.06, 13.2, w + 0.16, 0x24272b, 0, 'k'); for (const y of F) { glass(S, z, w, y, 2.55, 2, { foot: 0.75, x: 0.03, grid: [2, 3] }); } glass(S, z, w, 0.15, 3.3, 2, { foot: 0, x: 0.03 }); if (j < 3) S.box(0.1, 2.6, z - 1.57, 0.14, 0.34, 0.14, 0x202326); }
    else if (i === 1 || i === 3) { const s = i === 1 ? 1 : -1; for (const y of F) for (const d of [1.2, 9, 13, 17]) glass(S, s * (l / 2 - d), d < 2 ? 0.8 : 1.1, y + 0.1, d < 2 ? 2.4 : 1.5, 1); } else for (const y of F) for (const z of [3, -3]) { glass(S, z, 2.6, y, 2.2, 2); S.box(0.7, y - 0.15, z, 1.4, 0.16, 4, 0x4a4d50); }
  }, { low: 0.4, roof: 0x8d8a84 });
  const a = r[0], b = r[1], D = p.draw; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); D.box(-0.6, H + 0.02, 0, 3, 0.34, 13.5, 0x25282b); p.frame(); D.box(4, H + 1.1, 1, 6, 2.6, 3.4, 0x3a3d40); p.block([[1, -0.7], [7, -0.7], [7, 2.7], [1, 2.7]], H - 0.4, H + 2.4);
}
/** 2123: an old shop with a new front, white, one tall arch of glass over two floors. */
const W2123: Wall = [-2288.66, -35.53, -2288.56, -28.82];
function n2123(k: Kit) {
  const p = k.wall(...W2123), S = p.draw, c = 0xe9e7e1, r = 1.95, y = 5.1; S.box(0.07, 4.2, 0, 0.14, 8.6, 6.7, c, 0, 'b'); const x = 0.16, q = (R: number, t: number) => [x, y + Math.sin(t) * R, -0.35 + Math.cos(t) * R];
  sheet(S, x, 0.2, y, -0.35 - r, -0.35 + r, DARK); for (let i = 0; i < 10; i++) { const a = (Math.PI * i) / 10, b = (Math.PI * (i + 1)) / 10; S.quad([x, y, -0.35], q(r, a), q(r, b), [x, y, -0.35], DARK); const u = x + 0.012, v = (m: number[]) => [u, m[1], m[2]]; S.quad([u, y + 0.05, -0.35], v(q(r - 0.1, a)), v(q(r - 0.1, b)), [u, y + 0.05, -0.35], 0x50606a, M.GLASS); }
  for (let i = 0; i < 3; i++) { const z = -0.35 - r + 0.1 + (i * (r * 2 - 0.1)) / 3; for (const [a, b] of [[0.35, 2.5], [2.62, y - 0.02]]) sheet(S, x + 0.012, a, b, z, z + (r * 2 - 0.1) / 3 - 0.1, 0x50606a, i === 1 ? M.WINDOW : M.GLASS); } for (const s of [-1, 1]) S.box(x + 0.02, y + 0.8, -0.35 + s * 0.62, 0.03, 1.7, 0.07, DARK, 0, 'k'); S.box(0.17, 1.35, 2.55, 0.06, 2.6, 0.95, 0x2a2d30, 0, 'kb');
}
/** 2040, 2014: white panels, a narrow row of windows, and broad balconies set in below a white hood. */
const W2040: Wall = [-2304.57, 116.42, -2305.01, 103.63];
function n2040(k: Kit) {
  const p = k.wall(...W2040), S = p.draw, F = [4.2, 7.6, 11]; for (const y of F) { loggia(S, p.thin, -1.7, 8.2, y, 3.15, { clear: true, edge: 0xdedcd5, rail: 0xb9c0c2, n: 5 }); glass(S, 4.6, 1.9, y + 0.35, 2.2, 1); }
  S.box(0.35, 14.35, -1.7, 0.9, 1.5, 9, 0xe2e0da, 0); for (const z of [2.62, -6.02]) S.box(0.3, 9.3, z, 0.6, 10.4, 0.36, 0xe2e0da, 0); S.box(0.1, 3.75, 0, 0.2, 0.7, 12.7, 0xe2e0da, 0, 'k');
  sheet(S, 0.02, 0, 3.4, -6.3, 6.3, 0xd3d0c8); glass(S, -1.6, 6.6, 0.4, 2.8, 4); glass(S, 3.9, 2.4, 0.4, 2.8, 2); for (const z of [2.2, -5.6]) S.box(0.06, 1.35, z, 0.1, 2.7, 1, 0x2a2d30, 0, 'k');
}
/** 2138, 2013: white brick, a column of balconies, a corner of glass toward Shakespeare Avenue. */
const W2138: Wall = [-2310.43, -65.8, -2310.56, -80.04], S2138: Wall = [-2310.56, -80.04, -2340.37, -79.77];
function n2138(k: Kit) {
  const p = k.wall(...W2138), S = p.draw, F = [4.4, 7.75, 11.1]; for (const y of F) loggia(S, p.thin, -0.35, 3.6, y, 3.1, { edge: 0x3a3c3f });
  sheet(S, 0.05, 0, 14.6, -7.1, -2.25, 0x24282c); for (const y of [0.3, ...F]) glass(S, -4.7, 4.5, y, y < 1 ? 3.4 : 3, 3, { x: 0.03, f: 0x24282c }); S.box(0.7, 3.95, -4.7, 1.4, 0.22, 4.9, 0x24272a); glass(S, 0.2, 4, 0.4, 2.9, 3); glass(S, 5.1, 2.1, 0.4, 2.9, 1); S.box(0.05, 1.35, 3.4, 0.1, 2.7, 1, 0x2a2d30, 0, 'k');
  const q = k.wall(...S2138), T = q.draw, l = 29.8; sheet(T, 0.05, 0, 14.6, l / 2 - 4.6, l / 2, 0x24282c); for (const y of [0.3, ...F]) glass(T, l / 2 - 2.3, 4.3, y, y < 1 ? 3.4 : 3, 3, { x: 0.03, f: 0x24282c });
}
/** The corner tower of 2118: a round bay of grey metal under a pointed cap, and a slate roof with dormers along Charleston Street. */
function n2118(k: Kit) {
  const y = 5.05, p = k.at(-2309.75, -15.1, -Math.PI / 4, y); P.cornerTurret(p, { r: 1.55, y0: 4.3, y1: 12.4, floors: 2, top: 'cone', rise: 3.4, wall: 0x565452, code: 0, trim: 0x474645, roof: 0x4a4844 });
  const q = k.at(-2324, -17.5, 0, y), D = q.draw, R: XZ[] = ([[-2339.5, -20.9], [-2339.4, -13.5], [-2308.6, -14.1], [-2308.7, -21.4]] as XZ[]).map(([x, z]) => [x + 2324, z + 17.5]); skirt(D, R, 11.6, 14.3, 1.5, 0x5c5a57, M.SHINGLE, 0x6e6b66); q.block(R, 11.4, 14.2);
  for (const x of [-11.5, -7, -2.5, 2, 6.5]) { q.frame(x, 0, 3.55, -Math.PI / 2); dormer(D, -0.35, 0, 1.5, 11.9, 13.5, 1.6, { wall: 0x5c5a57, code: 0, roof: 0x4f4d4a, trim: 0xb8b2a4 }); } q.frame(); for (const x of [-9, 4.5]) { D.box(x, 14.6, -2.6, 0.7, 2, 1, 0x9c8765, B, 'b'); D.box(x, 15.65, -2.6, 0.85, 0.12, 1.15, 0xb8b2a4, CUT); }
  const f = k.wall(-2308.53, -14.3, -2308.4, -21.46, y), S = f.draw; for (const z of [-0.6, -2.4]) glass(S, z, 1.35, 0.5, 2.5, 1, { f: 0x3a3d3f }); S.box(0.05, 1.3, 1.1, 0.08, 2.6, 1.1, 0x3a4a56, 0, 'k'); S.box(0.1, 3.5, -0.3, 0.2, 0.35, 6.2, 0x8c867a, CUT, 'k');
}
/** The tower at Damen and Dickens: brick above a ground floor of stone, the corner rounded from there up. */
function n2056(k: Kit) {
  const y = 5.1, ST = 0xb9ad93; for (const [w, d] of [[[-2306.12, 69.65, -2306.22, 63.69], 0], [[-2336.3, 71.22, -2307.19, 70.55], 1], [[-2307.19, 70.55, -2306.12, 69.65], 2]] as [Wall, number][]) {
    const p = k.wall(...w, y), S = p.draw, l = Math.hypot(w[2] - w[0], w[3] - w[1]); S.box(0.05, 1.7, 0, 0.1, 4.6, l + 0.08, ST, CUT, 'kb'); S.box(0.12, 4.05, 0, 0.24, 0.28, l + 0.2, 0xcabfa6, CUT, 'k');
    if (d === 0) { glass(S, -0.9, 2, 0.75, 2.3, 2, { x: 0.08 }); S.box(0.13, 1.3, 1.9, 0.06, 2.6, 0.95, 0x2d3a35, 0, 'k'); } else if (d === 1) for (let z = -12; z < 9; z += 4.2) win(S, 2.3, z, 1.1, 0.9, { c: 0, f: 0x34383a, one: true, sill: false }, 0.1); else S.box(0.13, 1.35, 0, 0.06, 2.6, 1.15, 0x2f5a4b, 0, 'k');
  }
  const t = k.at(-2307.75, 69.0, -Math.PI / 4, y); P.cornerTurret(t, { r: 1.75, y0: 4.2, y1: 13.2, floors: 3, top: 'flat', rise: 0.9, wall: 0x7f4a3c, trim: 0xb9ad93 });
}
/** The round bay at the other corner of Dickens, and the urns on its parapet. */
function n2048(k: Kit) {
  const p = k.at(-2307.5, 90.9, Math.PI / 4, 5.05); P.cornerTurret(p, { r: 1.8, y0: 4.1, y1: 10.9, floors: 2, top: 'flat', rise: 0.5, wall: 0x6a4437, trim: 0xd8cfb8 });
  for (const [x, z] of [[-2306.2, 95.2], [-2308.6, 89.1], [-2306, 93.2]] as XZ[]) { const q = k.at(x, z, 0, 5.05), D = q.draw; D.box(0, 11.45, 0, 0.42, 0.6, 0.42, 0xd8cfb8, CUT, 'b'); D.ball(0, 12.05, 0, 0.26, 0.36, 0.26, 6, 0xd8cfb8, CUT); }
}
/** 2126: iron stairs to the door on the right, and a black cornice on scrolls. */
function n2126(k: Kit) {
  const h = onto(k, [-2310.75, -37.07, -2310.86, -43.03], 12.6, 2.6), S = h.S; h.steps(0.02, -2, 1.15, 1.8, 0x2c2f31, { run: 2.15, rail: IRON }); P.lamp(S, 0.02, -1.1, 3.6); h.iron(-2, { h: 1.05, gap: 1.3, l: 2.95, r: 2.95, at: 1.35, back: 0.1, sides: 'l' });
}
/** 2104: a cottage in yellow stucco behind a fence of slats, green boards along its gable, one great window under them. */
function n2104(k: Kit) {
  const h = new House(k, -2309.78, 22.3, 5.85, 17.6, 2.6), S = h.S, Y = 0xcbab5e, G = 0x3f5a3a; h.body(5.2, Y, 0, { side: 0xb79b5c, foot: [0.9, 0xa3a097, CUT] }).gable({ y: 5.2, top: 8.6, color: 0x55524d, trim: G, gable: Y, code: 0, over: 0.12 });
  for (const s of [1, -1]) for (let i = 1; i < 4; i++) S.box(0.24, 5.05 + i * 0.83, s * (2.95 - i * 0.72), 0.16, 0.34, 0.12, G); glass(S, 0, 2.5, 5.05, 1.75, 1, { f: G, grid: [2, 1] }); glass(S, 1.1, 2.3, 2.1, 1.7, 2, { f: G }); S.box(0.06, 3.1, -1.95, 0.1, 2.2, 0.95, 0x3d4d3a, 0, 'k'); h.steps(0.02, -1.95, 1.2, 2, 0x8d7a63, { run: 2.4, rail: 0x7b6a50, code: M.PLANKS });
  h.hood(-1.95, 1.7, 1.1, 4.5, 0.55, { trim: G, roof: 0x55524d, brackets: true }); h.sides([[3, 2.4], [7, 2.4], [11, 2.4]]).rear([0.9]); const x = 2.5; for (let i = 0; i < 24; i++) S.box(x, 0.62, 2.85 - i * 0.165, 0.03, 1.2, 0.11, 0x8d7a5a, 0, 'b'); S.box(x - 0.04, 0.95, 0.95, 0.04, 0.09, 3.9, 0x8d7a5a); h.p.fence(x, 2.9, x, -1, 0, 1.2);
}
/** 2029: black iron stairs across the narrow yard to the first floor. */
function n2029(k: Kit) { const h = onto(k, [-2281.4, 143.6, -2281.3, 150.3], 21, 2.4); aside(h, 2.2, 2.25, -1, { color: 0x2c2f31, run: 3 }); h.iron(-2.4, { h: 1.15, gap: 1.1, l: 3.3, r: 3.3, at: 2.1 }); }
/** 2037: a wooden stair painted yellow, up to the porch. 2015: an iron fence round the yard beside the house. */
function n2015(k: Kit) { P.ironFence(k, [[-2282.4, 193.6], [-2282.5, 188.2]], { h: 1.3, gap: 1.2, gates: [[-2282.5, 189.2]] }); }
/** Parking before the shops at 2012 to 2020: stripes on asphalt, a low iron rail at the sidewalk. */
function lot(k: Kit) { const p = k.at(-2311, 181.5), S = p.draw; for (let i = 0; i < 6; i++) S.box(-1.5 + i * 0.02, p.under(-1.5, -7 + i * 2.7) + 0.03, -7 + i * 2.7, 5, 0.02, 0.12, 0xd9d7cf, 0, 'b'); }

export function damen(g: Game) {
  repave(g, [[-2304.2, 190.2], [-2304.6, 172.6], [-2319.4, 172.6], [-2319.4, 190.2]], { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED });
  vacate(g, N2115, [-2274, -10.8], 4); vacate(g, N2129, [-2278, -51], 7); g.world.lowerFar(N2129, 14, 0); vacate(g, [[-2327.5, 25.6], [-2327.5, 19.6], [-2309.7, 19.3], [-2309.7, 25.4]], [-2318.6, 22.4], 2.4);
  for (const w of [W2123, W2040, W2138] as Wall[]) bare(g, w); g.world.lowerFar(N2115, 14.4, 0);
}
export const DAMEN: [string, number, number, number | 'chunk', ...((k: Kit) => void)[]][] = [['bk-damen-new', -2280, -34, 'chunk', n2115, n2129], ['bk-damen-old', -2314, 22, 'chunk', n2104], ['bk-damen-fronts', -2300, 20, 260, n2123, n2040, n2138, n2118, n2056, n2048], ['bk-damen-stairs', -2300, 60, 170, n2126, n2029, n2015, lot]];
