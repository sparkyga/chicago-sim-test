import { glass as panes } from './bucktown-kit';
import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { box, warm, write, type Kit, type Place } from '../exteriors/kit';
import { each, glaze, mine, volume } from '../exteriors/facade';
import type { XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';

/** Two old houses on Cortland Street that people meet at, and what is new on Elston Avenue: the apartments under a black slope, the glass front of the car dealer. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, IRON = 0x25282a, SCRIPT = "'Brush Script MT', 'Segoe Script', Georgia, cursive";

/** The green brick cottage of the 1890s at 1655 W Cortland, for 22 years a restaurant: a stepped gable with a string of lights, a shop front of dark glass, tables behind a low fence. */
export function cottage(k: Kit) {
  const p = k.wall(-1650.88, 445.51, -1656.82, 445.62), D = p.draw, W = 2.97, GRN = 0x5f8f7c, TOP = 0x86837a, x = 0.05;
  const line: XZ[] = [[-W, 4.3], [-W + 0.5, 4.3], [-W + 0.5, 4.65], [-0.75, 6.35], [-0.75, 6.7], [0.75, 6.7], [0.75, 6.35], [W - 0.5, 4.65], [W - 0.5, 4.3], [W, 4.3]];
  D.quad([x, 0, W], [x, 0, -W], [x, 4.3, -W], [x, 4.3, W], GRN, B); D.quad([x, 4.3, W - 0.5], [x, 4.3, -W + 0.5], [x, 4.65, -W + 0.5], [x, 4.65, W - 0.5], GRN, B); D.quad([x, 4.65, W - 0.5], [x, 4.65, -W + 0.5], [x, 6.35, -0.75], [x, 6.35, 0.75], GRN, B); D.quad([x, 6.35, 0.75], [x, 6.35, -0.75], [x, 6.7, -0.75], [x, 6.7, 0.75], GRN, B);
  D.quad([x - 0.32, 0, -W], [x - 0.32, 0, W], [x - 0.32, 4.65, W], [x - 0.32, 4.65, -W], 0x7d7468, B); D.quad([x - 0.32, 4.65, -W + 0.5], [x - 0.32, 4.65, W - 0.5], [x - 0.32, 6.6, 0.75], [x - 0.32, 6.6, -0.75], 0x7d7468, B); p.block([[-0.27, -W], [0.05, -W], [0.05, W], [-0.27, W]], 0, 5);
  for (let i = 0; i + 1 < line.length; i++) { const a = line[i], b = line[i + 1]; D.beam([x - 0.15, a[1] + 0.06, a[0]], [x - 0.15, b[1] + 0.06, b[0]], 0.36, TOP, CUT); const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.34)); for (let j = 0; j < n; j++) { const f = j / n; D.box(x + 0.1, a[1] + (b[1] - a[1]) * f - 0.05, a[0] + (b[0] - a[0]) * f, 0.06, 0.08, 0.06, 0xffe7b0, M.LAMP); } }
  // Two show windows, a door between them, a beam of green wood over all, a small dark window in the gable.
  D.box(x + 0.09, 2.95, 0, 0.18, 0.42, W * 2, 0x4f7d6b, 0, 'k'); D.box(x + 0.16, 3.2, 0, 0.32, 0.1, W * 2 + 0.05, 0x4f7d6b, 0, 'k'); D.box(x + 0.06, 0.3, 0, 0.12, 0.7, W * 2, 0xa8876f, CUT, 'kb');
  for (const s of [1, -1]) { glaze(D, x + 0.04, 0.68, 2.72, s > 0 ? 0.62 : -W + 0.35, s > 0 ? W - 0.35 : -0.62, 2, 1, { glass: 0x2a3236, bar: 0x4f7d6b, lit: 0.8, seed: s + 3, wide: 0.1 }); D.box(x + 0.08, 1.4, s * (W - 0.16), 0.16, 2.8, 0.32, GRN, B, 'kb'); D.box(x + 0.35, 4.72, s * 1.25, 0.24, 0.16, 0.24, IRON, G); D.beam([x, 5, s * 1.25], [x + 0.35, 4.85, s * 1.25], 0.04, IRON); }
  D.box(x + 0.06, 1.35, 0, 0.12, 2.7, 1.1, 0x4f7d6b, 0, 'kb'); D.box(x + 0.13, 1.55, 0, 0.03, 1.5, 0.7, 0x2a3236, M.WINDOW, 'k'); D.box(x + 0.04, 4.5, 0, 0.08, 1.45, 0.95, 0x2f3533, 0, 'k'); D.box(x + 0.09, 4.5, 0, 0.02, 1.25, 0.75, 0x2a3236, M.WINDOW, 'k'); D.box(x + 0.09, 3.72, 0, 0.18, 0.14, 1.2, 0xa8876f, CUT, 'k');
  // White tubs with green in them, two tables behind a fence of iron, open in the middle.
  for (const s of [1, -1]) { D.cyl(0.55, s * (W - 0.1), 0, 0.85, 0.24, 0.34, 8, 0xe9e6dc); D.ball(0.55, 1.15, s * (W - 0.1), 0.42, 0.42, 0.42, 7, 0x4c7a45, M.FOLIAGE); p.post(0.55, s * (W - 0.1), 0.3, 0, 1); D.cyl(1.35, s * 1.55, 0.7, 0.74, 0.34, 0.34, 10, IRON); D.cyl(1.35, s * 1.55, 0, 0.7, 0.03, 0.03, 5, IRON); for (const e of [0.62, -0.62]) { D.box(1.35, 0.44, s * 1.55 + e, 0.36, 0.04, 0.36, IRON); D.box(1.35, 0.66, s * 1.55 + e * 1.3, 0.36, 0.42, 0.03, IRON); } }
}

/** The addition of the tavern at Cortland and Winchester, in the yard beside it: one storey over a cellar, permitted in November 2025, its roof changed by a permit of December 2026, so it is being built now.
 *  Block walls up to the roof, joists without boards on them, wrap over the front, a fence of plywood toward the street with the permits on it. How far they are and how it will look is a guess. */
export function lottiesYard(k: Kit) {
  const p = k.at(-2166.4, 470.5, 0, k.ground(-2166.4, 457)), D = p.draw, BLOCK = 0xa3a19a, W = 2.45, z0 = -8, z1 = 8, H = 3.5, PLY = 0xb9955f;
  for (const s of [1, -1]) p.box(s * W, H / 2 - 0.3, (z0 + z1) / 2, 0.24, H + 0.6, z1 - z0, BLOCK, M.CONCRETE, 'b'); p.box(0, H / 2 - 0.3, z1, W * 2, H + 0.6, 0.24, BLOCK, M.CONCRETE, 'b');
  for (const s of [1, -1]) p.box(s * 1.65, H / 2 - 0.3, z0, 1.6, H + 0.6, 0.2, 0xdfe3e2, M.FABRIC, 'b'); D.box(0, H - 0.4, z0, W * 2, 0.8, 0.2, 0xdfe3e2, M.FABRIC); D.box(0, 1.2, z0 + 0.04, 1.8, 3.6, 0.06, 0x3a3630, 0, 'b'); p.block([[-0.9, z0 - 0.1], [0.9, z0 - 0.1], [0.9, z0 + 0.1], [-0.9, z0 + 0.1]], -0.5, H);
  for (let i = 0; i < 17; i++) D.box(0, H + 0.14, z0 + 0.4 + i * 0.95, W * 2 + 0.2, 0.28, 0.06, 0xcaa66e, M.BOARDS); D.box(-0.9, H + 0.31, 4.6, 2.9, 0.05, 6.4, PLY, M.BOARDS); p.block([[-W, z0], [W, z0], [W, z1], [-W, z1]], H - 0.1, H + 0.3);
  // The yard before it, behind the fence: a stack of blocks, joists, a barrel.
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) D.box(1.6, 0.12 + i * 0.22, -9.6 + j * 0.45, 1.2, 0.2, 0.42, i % 2 ? 0xaaa89f : BLOCK, M.CONCRETE); for (let i = 0; i < 4; i++) D.box(-1.1 + i * 0.14, 0.1 + (i % 2) * 0.14, -10, 0.12, 0.12, 2.6, 0xcaa66e, M.BOARDS);
  const a = -2.75, b = 2.75, f = -11.9; for (let i = 0; i < 5; i++) { const x = a + ((b - a) * (i + 0.5)) / 5; D.box(x, 1.2, f, (b - a) / 5 - 0.03, 2.5, 0.05, i % 2 ? PLY : 0xb08c57, M.BOARDS, 'b'); D.box(x - 0.52, 1.2, f + 0.08, 0.09, 2.5, 0.1, 0x9b7a4a, 0, 'b'); } p.fence(a, f, b, f, -0.4, 2.45);
  p.board(0.8, 1.0, (c, w, h) => { box(c, 0, 0, w, h, '#f0eee6'); box(c, 0, 0, w, h * 0.2, '#c8432f'); write(c, 'PERMIT', w / 2, h * 0.11, w * 0.7, h * 0.13, '#f0eee6', { weight: 800 }); for (let i = 0; i < 6; i++) box(c, w * 0.1, h * (0.3 + i * 0.1), w * (i % 2 ? 0.6 : 0.78), h * 0.03, '#6a675f'); }, 1.1, 1.55, f - 0.04, { a: Math.PI / 2, px: 90 });
}
/** The tavern of 1934 at Cortland and Winchester: brown brick, a black awning round the cut corner with the name in script, a sign on an iron bar, and booths of yellow planks along the curb. */
export function lotties(k: Kit) {
  const name = (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#1c1d1f'); write(c, 'Lottie’s', W / 2, H * 0.42, W * 0.8, H * 0.62, '#ecd9a0', { font: SCRIPT, weight: 700, italic: true, lit: true }); write(c, 'SINCE 1934', W / 2, H * 0.86, W * 0.4, H * 0.14, '#ecd9a0', { weight: 600 }); };
  for (const [a, b, c, d, t] of [[-2169.76, 457.83, -2174.94, 457.94, 1], [-2174.94, 457.94, -2176.79, 460.37, 0], [-2176.79, 460.37, -2176.62, 468, 1]] as const) {
    const p = k.wall(a, b, c, d), l = Math.hypot(c - a, d - b), D = p.draw; D.quad([0.06, 3.75, l / 2], [0.06, 3.75, -l / 2], [1.05, 2.85, -l / 2], [1.05, 2.85, l / 2], 0x232426, M.FABRIC, true); D.quad([0.06, 3.75, l / 2], [1.05, 2.85, l / 2], [1.05, 2.85, -l / 2], [0.06, 3.75, -l / 2], 0x232426, M.FABRIC); D.box(1.05, 2.72, 0, 0.04, 0.3, l, 0x232426, M.FABRIC); if (t) p.board(3, 0.95, name, 0.6, 3.36, 0, { lean: 0.83, px: 64, key: 'lot' });
    if (!t) { D.box(0.06, 1.2, 0, 0.12, 2.5, 1.3, 0x3a2b22, M.BOARDS, 'kb'); D.box(0.13, 1.5, 0, 0.03, 1, 0.6, 0x2a3236, M.WINDOW, 'k'); D.beam([0, 5, 0], [2.2, 5, 0], 0.08, IRON, G); D.beam([0, 5.6, 0], [1.9, 5, 0], 0.03, IRON); p.box(1.35, 4.35, 0, 1.6, 0.95, 0.12, 0x24272a); for (const s of [1, -1]) p.board(1.5, 0.86, name, 1.35, 4.35, s * 0.075, { a: -s * Math.PI / 2, px: 80, key: 'lots' }); }
    else for (const z of l > 6 ? [1.8, -1.8] : [0]) { D.box(0.05, 1.75, z, 0.1, 1.5, 2, 0x231f1c, 0, 'k'); D.box(0.11, 1.75, z, 0.03, 1.3, 1.8, 0x2a3236, M.WINDOW, 'k'); }
  }
  // Booths at the curb: planks, a bench on both sides, a table and an umbrella. One walks between them and the wall.
  for (const z of [463.6, 469.2, 474.8]) {
    const p = k.at(-2179.9, z, 0.022), D = p.draw, WOOD = 0xc99a45, L = 2; for (const [cx, cz, sx, sz] of [[-0.95, 0, 0.09, L * 2], [0, L, 1.9, 0.09], [0, -L, 1.9, 0.09]]) { for (let i = 0; i < 5; i++) D.box(cx, 0.2 + i * 0.19, cz, sx, 0.14, sz, i % 2 ? WOOD : 0xbf8f3d, M.BOARDS, 'b'); p.block([[cx - sx / 2, cz - sz / 2], [cx + sx / 2, cz - sz / 2], [cx + sx / 2, cz + sz / 2], [cx - sx / 2, cz + sz / 2]], 0, 1.05); }
    D.box(-0.95, 1.08, 0, 0.26, 0.06, L * 2 + 0.1, WOOD, M.BOARDS); for (const s of [1, -1]) { D.box(0, 1.08, s * L, 1.96, 0.06, 0.26, WOOD, M.BOARDS); D.box(0, 0.42, s * 1.45, 1.6, 0.07, 0.46, WOOD, M.BOARDS); D.box(0, 0.2, s * 1.62, 1.5, 0.4, 0.06, WOOD, M.BOARDS, 'b'); }
    D.box(-0.05, 0.74, 0, 1.3, 0.06, 1.5, 0x2c2e30); D.cyl(0, 0, 0, 2.45, 0.03, 0.03, 6, 0xd9d6cc, G); p.post(0, 0, 0.5, 0, 0.75); const n = 8, V = (i: number, r: number, y: number) => [Math.cos((i / n) * Math.PI * 2) * r, y, Math.sin((i / n) * Math.PI * 2) * r]; for (let i = 0; i < n; i++) D.quad(V(i + 1, 1.35, 2.15), V(i, 1.35, 2.15), V(i, 0.02, 2.62), V(i + 1, 0.02, 2.62), i % 2 ? 0xf0e4bd : 0x2f466b, M.FABRIC, true);
  }
}

export const TRIANGLE: XZ[] = [[-1757.5, -94.1], [-1735.1, -75.8], [-1736.2, -74.4], [-1720.6, -62.1], [-1721.6, -60.7], [-1707.4, -49.1], [-1708.5, -47.6], [-1692.1, -34.6], [-1693.2, -33], [-1652.1, 0], [-1647.4, -5.5], [-1637.2, 5.5], [-1621.8, 2], [-1662.1, -114.8], [-1690.3, -116.2], [-1690.6, -114.5], [-1710.7, -115.6], [-1711, -113.9], [-1730.8, -114.9], [-1731.1, -113.2], [-1751.4, -114], [-1752, -103.2]];
/** The condominiums behind it at 1701 W Webster, seven floors of tan brick. */
export const CONDOS: XZ[] = [[-1760.31, -157.22], [-1759.2, -128.64], [-1670.2, -130.71], [-1670.52, -136.2], [-1667.06, -136.24], [-1671.36, -150.4], [-1674.6, -150.2], [-1674.95, -159.36]];
/** Triangle Square, 2021, after photographs of its last weeks as a building site: seven floors in blocks of black and pale panels with windows in upright strips, a painted end toward Webster Avenue.
 *  Toward Ashland both wings come down in slopes of standing seams with terraces cut in; between them lies the pool, and at the point a glass pavilion lifts its roof.
 *  The survey is older than the houses, so all of it is drawn here. */
export function triangle(k: Kit) {
  const FOOT = 6.7, TOP = 23, F = 2.68, Y = 4.62, BLACK = 0x3a3d42, PALE = 0xc9cccd, SEAM = 0x4b5056, ROOF = 0x8d8b85;
  /** Upright strips of glass on a wall that faces +x, cut off where the roof comes down. */
  const strips = (S: Shape, z0: number, z1: number, y0: number, top: (z: number) => number, seed: number, step = 3.1) => {
    const n = Math.max(1, Math.round((z1 - z0) / step)), w = (z1 - z0) / n;
    for (let i = 0; i < n; i++) { const z = z0 + w * (i + 0.5), u = rnd(i * 3 + seed) > 0.6 ? 0.95 : 0.62, hi = Math.min(top(z - u), top(z + u)) - 0.7, m = Math.floor((hi - y0 - 0.3) / F); if (m < 1) continue; S.quad([0.03, y0 + 0.35, z + u], [0.03, y0 + 0.35, z - u], [0.03, y0 + 0.25 + m * F, z - u], [0.03, y0 + 0.25 + m * F, z + u], 0x1f2326); for (let f = 0; f < m; f++) { const y = y0 + 0.45 + f * F, r = rnd(i * 13 + f * 7 + seed); S.quad([0.06, y, z + u - 0.07], [0.06, y, z - u + 0.07], [0.06, y + 2.05, z - u + 0.07], [0.06, y + 2.05, z + u - 0.07], r > 0.5 ? 0x5b7683 : 0x44596a, r > 0.62 ? M.WINDOW : M.GLASS); } }
  };
  /** One block of a wing from z0 to z1, `deep` metres into the plot; its top runs from t0 to t1. */
  const part = (p: Place, z0: number, z1: number, deep: number, t0: number, t1: number, wall: number, seed: number, y0 = FOOT, inside = true) => {
    const S = p.draw, slope = t0 !== t1, top = (z: number) => t0 + ((t1 - t0) * (z - z0)) / (z1 - z0), b = y0 - 0.4;
    S.quad([0, b, z1], [0, b, z0], [0, t0, z0], [0, t1, z1], wall, CUT); S.quad([-deep, b, z0], [-deep, b, z1], [-deep, t1, z1], [-deep, t0, z0], wall, CUT); S.quad([0, b, z0], [-deep, b, z0], [-deep, t0, z0], [0, t0, z0], wall, CUT); S.quad([-deep, b, z1], [0, b, z1], [0, t1, z1], [-deep, t1, z1], wall, CUT);
    S.quad([0, t1, z1], [0, t0, z0], [-deep, t0, z0], [-deep, t1, z1], slope ? SEAM : ROOF, slope ? M.CORRUGATED : CUT); for (const x of [0, -deep]) S.beam([x, t0 + 0.05, z0], [x, t1 + 0.05, z1], 0.26, 0x24272a); strips(S, z0 + 0.4, z1 - 0.4, y0, top, seed); if (inside) { p.frame(-deep, 0, 0, Math.PI); strips(S, -z1 + 0.4, -z0 - 0.4, y0, (z) => top(-z), seed + 7); p.frame(); }
    const n = slope ? 10 : 1; for (let i = 0; i < n; i++) { const a = z0 + ((z1 - z0) * i) / n, c = z0 + ((z1 - z0) * (i + 1)) / n; p.block([[-deep, a], [0, a], [0, c], [-deep, c]], b, slope ? (top(a) + top(c)) / 2 : t0); }
    // Terraces: bands of wood and glass across the slope, each under the edge of the next.
    if (slope) { const lo = t0 < t1 ? z0 : z1, d = t0 < t1 ? 1 : -1, l = z1 - z0; for (let i = 0; i < 5; i++) for (const x of i % 2 ? [-3.6, -9, -14] : [-6, -12]) { const a = lo + d * l * (0.2 + i * 0.155), c = a + d * 1.5, y = top(a), e = top(c), P = (x_: number, z: number, h: number) => [x_, h, z], w = 2.2; if (d > 0) S.quad(P(x + w, c, e + 0.1), P(x + w, a, y + 0.1), P(x - w, a, y + 0.1), P(x - w, c, e + 0.1), 0x9c7a4d, M.BOARDS); else S.quad(P(x + w, a, y + 0.1), P(x + w, c, e + 0.1), P(x - w, c, e + 0.1), P(x - w, a, y + 0.1), 0x9c7a4d, M.BOARDS); S.box(x, e + 0.16, c, w * 2 + 0.3, 0.16, 0.3, 0x24272a); } }
  };
  const end = (p: Place, x: number, z: number, s: number, w: number, y0: number, seed: number) => { p.frame(x, 0, z, (-s * Math.PI) / 2); strips(p.draw, -w / 2, w / 2, y0, () => TOP, seed); p.frame(); };
  { const q = k.at(-1690, -60, 0, Y), R = mine(q, TRIANGLE); volume(q, R, -0.6, FOOT, 0x34373a, CUT, { roof: 0x9b978c, parapet: 0.5 }); each(q, R, (S, l, i) => { if (l < 6) return; const n = Math.round(l / 9), w = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + w * (j + 0.5); glaze(S, 0.05, 0.45, 4.6, z - w / 2 + 0.4, z + w / 2 - 0.4, 3, 1, { glass: 0x4f6670, bar: 0x1f2224, lit: i < 12 ? 0.8 : 0.2, seed: i * 7 + j, wide: 0.12 }); } S.box(0.2, 5.3, 0, 0.4, 0.4, l, 0x24272a, 0, 'k'); }); }
  { const p = k.wall(-1756, -95.2, -1650.8, -1.2, Y), S = p.draw, h = 70.5; part(p, 47, h, 17, TOP, TOP, BLACK, 1); part(p, 25, 47, 16.4, TOP - 0.7, TOP - 0.7, PALE, 2); part(p, 4, 25, 17, TOP, TOP, BLACK, 3); part(p, -13, 4, 17.6, TOP + 0.8, TOP + 0.8, PALE, 4); part(p, -44, -13, 17, FOOT + 0.2, TOP, BLACK, 5);
    // The end toward Webster Avenue: pale, with shards of green on it.
    p.frame(-8.5, 0, h, -Math.PI / 2); S.quad([0.02, FOOT - 0.4, 8.5], [0.02, FOOT - 0.4, -8.5], [0.02, TOP, -8.5], [0.02, TOP, 8.5], PALE, CUT); p.board(9, 15.4, shards, 0.06, 15, -3.2, { on: true, px: 26 }); strips(S, 2.2, 8, FOOT, () => TOP, 31); p.frame();
    // Pavilion: glass on all sides, the roof rises toward the point and reaches out over a terrace on two posts.
    const a = -66, b = -48, x0 = -1, x1 = -17, lo = FOOT + 3, hi = FOOT + 7.6, y = (z: number) => lo + ((hi - lo) * (b - z)) / (b - a), GL = 0x6d8791; for (const [x, f] of [[x0, 1], [x1, -1]]) { const A = [x, FOOT, f > 0 ? b : a], C = [x, FOOT, f > 0 ? a : b]; S.quad(A, C, [x, y(C[2]), C[2]], [x, y(A[2]), A[2]], GL, M.GLASS); for (let i = 0; i <= 8; i++) { const z = a + ((b - a) * i) / 8; S.beam([x, FOOT, z], [x, y(z), z], 0.16, 0x24272a); } }
    S.quad([x1, FOOT, a], [x0, FOOT, a], [x0, hi, a], [x1, hi, a], GL, M.WINDOW, true); S.quad([x0, FOOT, b], [x1, FOOT, b], [x1, lo, b], [x0, lo, b], GL, M.GLASS, true); const u = a - 6, yu = y(u); S.quad([x0 + 0.6, y(b) + 0.4, b], [x0 + 0.6, yu + 0.4, u], [x1 - 0.6, yu + 0.4, u], [x1 - 0.6, y(b) + 0.4, b], 0x2c2f33, 0); S.quad([x0 + 0.6, yu, u], [x0 + 0.6, y(b), b], [x1 - 0.6, y(b), b], [x1 - 0.6, yu, u], 0x9c7a4d, M.BOARDS); for (const [c, d, e, g] of [[x0 + 0.6, u, x1 - 0.6, u], [x0 + 0.6, b, x0 + 0.6, u], [x1 - 0.6, b, x1 - 0.6, u]]) S.beam([c, y(d) + 0.2, d], [e, y(g) + 0.2, g], 0.5, 0x2c2f33); p.block([[x1, a], [x0, a], [x0, b], [x1, b]], FOOT - 0.4, lo + 1); }
  { const p = k.wall(-1664, -113.6, -1750.5, -112.8, Y); part(p, -43, -8, 16, TOP, TOP, PALE, 11); part(p, -8, 14, 15.4, TOP - 0.7, TOP - 0.7, BLACK, 12); part(p, 14, 43, 16, TOP, TOP, PALE, 13); end(p, -8, -43, -1, 14, FOOT, 22); }
  { const p = k.wall(-1627.5, -14, -1660.8, -110, Y); part(p, -50, -20, 16, TOP, TOP, BLACK, 14); part(p, -20, 0, 15.4, TOP - 0.7, TOP - 0.7, PALE, 15); part(p, 0, 31, 16, TOP, FOOT + 0.2, BLACK, 16); }
  { const q = k.at(-1636, -21.3, -1.28, Y), D = q.draw; D.box(0, FOOT - 0.3, 0, 17, 0.2, 7.4, 0xd9d6cc, CUT, 'b'); D.quad([-8, FOOT - 0.17, 3], [8, FOOT - 0.17, 3], [8, FOOT - 0.17, -3], [-8, FOOT - 0.17, -3], warm() ? 0x5fc4d8 : 0x47565c, warm() ? M.POOL : M.FABRIC); }
  // 1701 W Webster: brick on all sides, pairs of dark windows, a stack of balconies every third bay, a pale block at the corner.
  { const q = k.at(-1714, -144, 0, Y), R = mine(q, CONDOS), H = 22.4; volume(q, R, -0.6, H, 0xb09a78, B, { roof: ROOF, parapet: 0.6 }); each(q, R, (S, l) => { if (l < 8) return; const n = Math.round(l / 3.6), w = l / n; for (let i = 0; i < n; i++) { const z = -l / 2 + w * (i + 0.5), open = i % 6 === 2 && l > 40; for (let f = 1; f < 7; f++) { const y = 0.9 + f * 3.05, u = open ? 1.3 : 0.75, r = rnd(i * 11 + f * 5 + l); const v = open ? y - 0.42 : y, e = u + 0.1; S.quad([0.025, v - 0.1, z + e], [0.025, v - 0.1, z - e], [0.025, y + 1.85, z - e], [0.025, y + 1.85, z + e], 0x2c2f33); for (const [a, b] of [[z - u, z - 0.05], [z + 0.05, z + u]]) S.quad([0.05, v, b], [0.05, v, a], [0.05, y + 1.75, a], [0.05, y + 1.75, b], r > 0.5 ? 0x4c606b : 0x35434b, r > 0.62 ? M.WINDOW : M.GLASS); if (open) { S.box(0.75, y - 0.55, z, 1.5, 0.16, 3, 0x2c2f33); S.quad([1.48, y - 0.45, z + 1.5], [1.48, y - 0.45, z - 1.5], [1.48, y + 0.6, z - 1.5], [1.48, y + 0.6, z + 1.5], 0x2c2f33, 40, true); } } } S.box(0.05, 3.3, 0, 0.1, 0.3, l, 0x8d7a5e, CUT, 'k');
    // The ground floor: cars behind louvers between piers of brick, in the middle of the long sides the way in under a canopy.
    for (let i = 0; i < n; i++) { const z = -l / 2 + w * (i + 0.5), hall = l > 40 && Math.abs(i - n / 2) < 2.2, u = w * 0.38; S.quad([0.03, 0.55, z + u], [0.03, 0.55, z - u], [0.03, 2.85, z - u], [0.03, 2.85, z + u], hall ? 0x4c606b : 0x3c3a36, hall ? M.WINDOW : M.CORRUGATED); S.box(0.06, 2.92, z, 0.12, 0.14, u * 2 + 0.2, 0x2c2f33, 0, 'k'); S.box(0.06, 0.48, z, 0.14, 0.14, u * 2 + 0.2, 0x8d7a5e, CUT, 'k'); for (const e of [-1, 0, 1]) S.box(0.05, 1.7, z + e * u, 0.08, 2.4, 0.07, 0x2c2f33, 0, 'k'); }
    if (l > 40) { S.box(0.9, 3.12, 0, 1.8, 0.2, w * 3, 0x2c2f33); S.box(0.08, 1.45, 0, 0.1, 2.7, 1.9, 0x24272a, 0, 'k'); S.quad([0.15, 0.2, 0.8], [0.15, 0.2, -0.8], [0.15, 2.6, -0.8], [0.15, 2.6, 0.8], 0x5b7683, M.WINDOW); } }); }
}
/** Shards of green between thin lines on a pale ground: our own drawing in the spirit of the wall. */
const shards = (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#c9cccd'); const G_ = ['#2f6b55', '#8fbf3a', '#b9d36a', '#9aa7a0', '#3f8a5f']; for (let i = 0; i < 15; i++) { const y = H * (0.02 + i * 0.062), r = (n: number) => rnd(i * 9.7 + n), s = i % 2 ? 1 : -1, x = W * (0.5 + s * 0.12); c.fillStyle = G_[i % 5]; c.beginPath(); c.moveTo(x - s * W * (0.3 + r(1) * 0.15), y + H * 0.02); c.lineTo(x + s * W * (0.28 + r(2) * 0.2), y - H * 0.03 + r(3) * H * 0.02); c.lineTo(x + s * W * r(4) * 0.12, y + H * (0.06 + r(5) * 0.06)); c.closePath(); c.fill(); c.strokeStyle = '#7f8b86'; c.lineWidth = 1; c.stroke(); } };

/** The car dealer at 2501 N Elston, 2015, after a photograph from the avenue: a hall of green glass three floors high in dark bars, a broad band of silver panels that turns the corner over the show windows, and a white slab standing up through the roof. */
export function dealer(k: Kit) {
  const p = k.wall(-2545.31, -831.63, -2502.99, -792.53, 4.8), l = 57.6, D = p.draw, SILVER = 0xc8cdd0, BAR = 0x3c4448; glaze(D, 0.1, 7, 13.6, -l / 2 + 0.5, l / 2 - 0.5, 18, 2, { glass: 0x7f9c98, bar: BAR, lit: 0.55, seed: 9, wide: 0.3 }); glaze(D, 0.1, 0.4, 5.2, -l / 2 + 0.5, l / 2 - 0.5, 14, 1, { glass: 0x5f7a7a, bar: BAR, lit: 0.8, seed: 4, wide: 0.3 });
  p.box(0.7, 6.1, 0, 1.4, 1.7, l + 0.6, SILVER); for (let i = 1; i < 16; i++) D.box(1.41, 6.1, -l / 2 + (l * i) / 16, 0.03, 1.7, 0.06, 0x9aa1a5, 0, 'k'); D.box(0.4, 14, 0, 0.8, 0.6, l + 0.4, 0x2b3033, 0, 'k'); D.box(0.12, 0.2, 0, 0.24, 0.5, l, 0x8d8f8e, CUT, 'kb'); p.box(0.2, 8.6, -l / 2 + 2.2, 1.6, 17.2, 3, 0xe3e5e4); p.box(1.2, 2.6, l / 2 - 15, 1.2, 5.4, 2.6, SILVER);
}
/** Red letters over a yellow foot on the taqueria at Western and Moffat. */
export function delgados(k: Kit) {
  for (const [a, b, c, d] of [[-3082.75, 546.73, -3082.38, 557.7], [-3082.38, 557.7, -3074.46, 557.46]]) { const p = k.wall(a, b, c, d), l = Math.hypot(c - a, d - b); p.draw.box(0.05, 0.5, 0, 0.1, 1.1, l, 0xe3c51f, 0, 'kb'); p.board(6.4, 0.75, (c2, W, H) => { box(c2, 0, 0, W, H, '#ece9e0'); write(c2, 'DELGADO’S', W / 2, H / 2, W * 0.95, H * 0.86, '#c4302c', { weight: 900 }); }, 0.1, 3.5, 0, { px: 56, key: 'delgado' }); }
}

/** 1880 N Milwaukee, finished in 2026 on a lot that lies empty on the map: five floors in a frame of tan plaster, a grid of dark bronze with tall windows in it, loggias between, shops below. After the architects' picture. */
const LOFTS: XZ[] = [[-2982, 506.9], [-2952.4, 530.5], [-2936, 511.6], [-2965.6, 488]];
export function lofts(k: Kit) {
  const Y = Math.min(...LOFTS.map(([x, z]) => k.ground(x, z))), q = k.at(-2959, 509, 0, Y), R = mine(q, LOFTS), H = 18.2, TAN = 0xb8a78a, DARK = 0x453e3a; volume(q, R, -0.6, H, TAN, CUT, { roof: 0x9b978c, parapet: 0.8 });
  each(q, R, (S, l, i) => {
    const glass = (z: number, y: number, u: number, h: number, seed: number) => { const r = rnd(seed); S.quad([0.09, y, z + u], [0.09, y, z - u], [0.09, y + h, z - u], [0.09, y + h, z + u], r > 0.5 ? 0x4f6672 : 0x3b4a53, r > 0.6 ? M.WINDOW : M.GLASS); };
    if (i !== 2) { const n = Math.round(l / 3.8); if (i !== 1 && i !== 3 || l < 30) for (let j = 0; j < n; j++) for (let f = 1; f < 5; f++) glass(-l / 2 + (l * (j + 0.5)) / n, 1.6 + f * 3.3, 0.8, 1.8, j * 7 + f + i * 31); return; }
    const W = l - 2.4; S.quad([0.04, 0, W / 2], [0.04, 0, -W / 2], [0.04, H - 1.3, -W / 2], [0.04, H - 1.3, W / 2], DARK); S.box(0.2, H - 1, 0, 0.4, 0.5, W + 0.4, 0x2b2725, 0, 'k'); S.box(0.35, 4.15, 0, 0.7, 0.4, W, 0x2b2725, 0, 'k');
    // Loggia, two bays, loggia, two bays, loggia.
    const bays = 'oggogogo'.split(''), w = W / 11, wide = bays.map((c) => (c === 'o' ? w : (w * 7) / 4)); let u = W / 2;
    bays.forEach((c, j) => { const v = wide[j], z = u - v / 2; u -= v; for (let f = 0; f < 4; f++) { const y = 4.7 + f * 3.05; if (c === 'g') { glass(z + v / 4, y, v / 4 - 0.12, 2.5, j * 9 + f); glass(z - v / 4, y, v / 4 - 0.12, 2.5, j * 9 + f + 4); } else { S.quad([0.07, y - 0.1, z + v / 2 - 0.1], [0.07, y - 0.1, z - v / 2 + 0.1], [0.07, y + 2.6, z - v / 2 + 0.1], [0.07, y + 2.6, z + v / 2 - 0.1], 0x241f1d); glass(z, y, v * 0.28, 2.3, j * 9 + f); S.box(0.35, y - 0.2, z, 0.7, 0.14, v - 0.1, 0x2b2725); S.quad([0.68, y - 0.1, z + v / 2 - 0.1], [0.68, y - 0.1, z - v / 2 + 0.1], [0.68, y + 0.95, z - v / 2 + 0.1], [0.68, y + 0.95, z + v / 2 - 0.1], 0x8b9093, M.CHAINLINK, true); } } S.box(0.1, 10.5, u, 0.14, 12.3, 0.22, 0x2b2725, 0, 'kb'); });
    for (let j = 0; j < 9; j++) { const v = (W - 4.4) / 9; panes(S, -W / 2 + 0.4 + v * (j + 0.5), v - 0.4, 0.45, 3.2, 3, { x: 0.05, foot: 2.4, f: 0x2b2725, seed: j * 3 }); S.box(0.1, 2.1, -W / 2 + 0.4 + v * j, 0.2, 4.1, 0.34, 0x5f544c, 0, 'kb'); } S.box(0.1, 1.5, W / 2 - 1.9, 0.12, 2.8, 1.8, 0x1f1b1a, 0, 'kb');
  });
}

/** 2044 N Damen, 2024: a narrow house of four floors in lilac brick over a storey of pale stone, one broad window a floor set to one side. */
export const NARROW: XZ[] = [[-2326.8, 97.1], [-2326.6, 103], [-2305, 102.6], [-2305.1, 96.6]];
export function narrow(k: Kit) {
  const q = k.at(-2316, 100, 0, 5.05), R = mine(q, NARROW), H = 14.4; volume(q, R, -0.5, H, 0x8f8088, B, { roof: 0x9b978c, parapet: 0.7 });
  each(q, R, (S, l, i) => {
    if (i === 0) { for (let f = 1; f < 4; f++) for (const z of [1.4, -1.4]) S.box(0.04, 1.7 + f * 3.4, z, 0.08, 2, 1.7, 0x35434b, M.GLASS, 'k'); return; } if (i !== 2) return; // the front looks east
    S.box(0.06, 1.95, 0, 0.12, 3.9, l, 0xcfc9bc, CUT, 'kb'); S.box(0.16, 1.7, -0.75, 0.1, 2.8, 3.7, 0x23272a, 0, 'kb'); S.box(0.22, 1.75, -0.75, 0.03, 2.5, 3.4, 0x3f515b, M.WINDOW, 'k'); S.box(0.16, 1.35, 2.05, 0.1, 2.7, 1.15, 0x2a2624, M.BOARDS, 'kb'); S.box(0.3, 4, 0, 0.6, 0.2, l, 0x23272a, 0, 'k');
    for (let f = 0; f < 3; f++) { const y = 5.9 + f * 3.3, h = f < 2 ? 2.4 : 1.8; S.box(0.05, y, -0.7, 0.1, h + 0.2, 3.6, 0x23272a, 0, 'k'); S.box(0.11, y, -0.15, 0.03, h, 2.2, 0x5b7480, f === 1 ? M.WINDOW : M.GLASS, 'k'); S.box(0.11, y, -1.9, 0.03, h, 1, 0x5b7480, M.GLASS, 'k'); }
  });
}
