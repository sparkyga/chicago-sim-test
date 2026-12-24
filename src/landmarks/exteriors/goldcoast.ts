import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { arcade, corbels, fill, lancet, lantern, opening, Q, quoins, ring } from './arches';
import { person } from './figures';
import { box, front, label, plinth, railing, SERIF, write, type Kit, type Place } from './kit';
import { bar, flat, inset, pitched, skirt, stage, walls, type XZ } from './roofs';
import { skin } from './stages';
import { cut } from './statues';

const G = M.GLOSS, B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, ROOF = M.SHINGLE, IRON = 0x1d2420;
const mine = (p: Place, ring: XZ[]) => ring.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
/** Go along the walls of an outline: the drawing frame has +x out of the wall and its middle at the origin. */
function each(p: Place, R: XZ[], f: (D: Shape, l: number, i: number) => void) { R.forEach((q, i) => { const r = R[(i + 1) % R.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); p.frame((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, Math.atan2(-(r[0] - q[0]), -(r[1] - q[1]))); f(p.draw, l, i); }); p.frame(); }
/** Stone rail on little pillars along z, its foot at y. */
const balusters = (D: Shape, x: number, y: number, z0: number, z1: number, c: number, h = 0.85, step = 0.36) => { const n = Math.max(1, Math.round((z1 - z0) / step)), m = (z0 + z1) / 2, l = z1 - z0; D.box(x, y + 0.07, m, 0.3, 0.14, l, c); D.box(x, y + h, m, 0.34, 0.14, l, c); for (let i = 0; i < n; i++) D.cyl(x, z0 + (l * (i + 0.5)) / n, y + 0.14, y + h - 0.06, 0.09, 0.06, 6, c, 0, false); };

/** The mansion on State Parkway: red brick over a stone ground floor, tall French windows, and a slate mansard with dormers. */
export function playboy(k: Kit) {
  const p = k.wall(1744.8, 1443.4, 1744.4, 1418.9), D = p.draw, st = 0xddd3bd, hi = 0xe9e1cf, brick = 0x9a5647, H = 13.6, L = 12.25, slate = 0x55606a;
  // Skins over the mapped walls: the front, and as much of the sides as shows from the street. const s1 = k.wall(1729.2, 1443.5, 1744.8, 1443.4, p.y), s2 = k.wall(1744.4, 1418.9, 1726.4, 1419.3, p.y);
  for (const [q, l] of [[s1, 7.8], [s2, 9]] as [Place, number][]) { const E = q.frame().draw; skin(q, -l, l, -0.4, H, brick); E.box(0.12, 0.8, 0, 0.24, 2.6, l * 2, st, ST, 'k'); E.box(0.2, 4.6, 0, 0.34, 0.3, l * 2 + 0.2, hi, CUT, 'k'); E.box(0.25, H, 0, 0.6, 0.5, l * 2 + 0.3, hi, CUT); const n = Math.round(l / 2.3); for (let i = 0; i < n; i++) for (const [y, h] of [[1.3, 2.3], [5.6, 2.9], [10, 2]]) opening(E, 0.14, y, -l + (l * 2 * (i + 0.5)) / n, 1.15, h, { sill: st, on: (i + y) % 3 < 1, nx: 2 }); }
  p.frame(); skin(p, -L, L, 4.6, H, brick); // the last wall that was looked up has the drawing frame
  // Ground floor of banded stone with arched windows.
  D.box(0.16, 2.1, 0, 0.32, 5, 24.6, st, CUT, 'k'); for (let i = 0; i < 7; i++) D.box(0.33, 0.55 + i * 0.6, 0, 0.02, 0.05, 24.5, 0xb9ae97, 0, 'k'); D.box(0.3, 4.65, 0, 0.65, 0.34, 24.9, hi, CUT, 'k'); D.box(0.22, 0.2, 0, 0.44, 1.1, 24.7, 0xcabfa8, CUT, 'kb');
  const cols = [10.2, 6.9, 3.6, 0, -3.6, -6.9, -10.2];
  for (const z of cols) {
    if (z) { D.box(0.36, 2.4, z, 0.1, 3.2, 1.75, hi, 0, 'k'); lancet(D, 0.38, 1.0, z, 1.35, 3, { trim: hi, band: 0.16, glass: 0x2b343b, code: Math.round(z) % 2 ? M.WINDOW : M.GLASS }); D.box(0.48, 4.15, z, 0.16, 0.4, 0.26, hi); }
    // Main floor: French windows, each with a pediment and an iron rail.
    D.box(0.2, 7.2, z, 0.16, 4.1, 1.95, st, CUT, 'k'); opening(D, 0.27, 5.55, z, 1.3, 3.2, { nx: 2, ny: 4, on: z === 3.6 || z === -10.2 || z === 0 }); D.box(0.36, 9.2, z, 0.5, 0.18, 2.3, hi); if (z % 2 && Math.abs(z) !== 3.6) D.box(0.3, 9.4, z, 0.3, 0.2, 1.6, hi); else D.quad([0.5, 9.29, z + 1.12], [0.5, 9.29, z - 1.12], [0.5, 9.85, z], [0.5, 9.85, z], hi);
    if (z) { D.box(0.62, 5.25, z, 0.7, 0.16, 1.9, st, CUT); for (let i = 0; i <= 8; i++) D.box(0.93, 5.75, z - 0.85 + i * 0.2125, 0.03, 0.85, 0.03, IRON, 0, 'tb'); D.box(0.93, 6.2, z, 0.06, 0.05, 1.8, IRON); for (const s of [1, -1]) { D.box(0.62, 6.2, z + s * 0.87, 0.62, 0.05, 0.05, IRON); } }
    D.box(0.19, 11.45, z, 0.12, 2.35, 1.65, st, CUT, 'k'); opening(D, 0.24, 10.45, z, 1.2, 2, { nx: 2, ny: 2, on: z === 6.9 }); D.box(0.24, 12.75, z, 0.26, 0.5, 0.3, hi);
  }
  for (const s of [1, -1]) quoins(D, 0.14, 4.9, s * L, 8.3, -s as 1 | -1, st, { a: 0.95, b: 0.6, t: 0.5, d: 0.1 });
  // Cornice on brackets, then the roof over the front range. The one behind is flat.
  D.box(0.35, H + 0.05, 0, 0.95, 0.42, 25, hi, CUT); D.box(0.2, H - 0.45, 0, 0.4, 0.5, 24.7, st, CUT, 'k'); for (let i = 0; i < 40; i++) D.box(0.55, H - 0.3, -12 + i * 0.615, 0.4, 0.28, 0.22, hi, 0, 'k');
  const R = ([[0.1, 12.2], [0.1, -12.2], [-9.5, -12.2], [-9.5, 12.2]] as XZ[]); skirt(D, inset(R, 0.15), H + 0.1, H + 3.7, 1.4, slate, ROOF, 0x6b7074); D.box(-0.95, H + 3.75, 0, 0.3, 0.2, 21.6, 0x5f7f6c, G);
  for (const z of [-10.2, -5.1, 0, 5.1, 10.2]) { D.box(-0.75, H + 1.6, z, 1.6, 2.4, 1.6, st, CUT, 'b'); opening(D, 0.05, H + 0.75, z, 1, 1.55, { nx: 2, on: z === 5.1 }); pitched(D, [0.25, z], [-1.8, z], 1.02, H + 2.8, H + 3.55, slate, ROOF, { wall: st, over: 0.1 }); }
  for (const z of [-11.4, 11.4]) { D.box(-4, H + 3.4, z, 2.2, 4.4, 0.95, brick, B, 'b'); D.box(-4, H + 5.6, z, 2.45, 0.24, 1.2, st, CUT); for (const e of [-0.6, 0, 0.6]) D.cyl(-4 + e, z, H + 5.7, H + 6.2, 0.17, 0.13, 8, 0xa3553a); }
  // Portico: two pairs of columns, a balcony on top, and doors with a brass plate.
  for (const s of [1, -1]) for (const z of [1.25, 1.85]) { p.column(1.7, s * z, 0.1, 3.75, 0.2, st, CUT, 12); D.box(1.7, 0.16, s * z, 0.52, 0.32, 0.52, hi); D.box(1.7, 3.8, s * z, 0.52, 0.2, 0.52, hi); }
  D.box(1.1, 4.15, 0, 2, 0.6, 4.7, st, CUT); D.box(1.15, 4.5, 0, 2.3, 0.18, 5, hi); balusters(D, 2.0, 4.6, -2.3, 2.3, hi); for (const s of [1, -1]) { D.box(2.0, 5.1, s * 2.3, 0.36, 1.1, 0.36, hi); D.box(1.1, 5.45, s * 2.3, 1.7, 0.14, 0.24, hi); }
  p.floor(0.2, -2.3, 2.1, 2.3, 0.16, 0xcabfa8, CUT, 0.4); D.box(0.36, 1.75, 0, 0.1, 3.1, 2, IRON, 0, 'k'); for (const s of [1, -1]) { D.box(0.43, 1.45, s * 0.46, 0.07, 2.4, 0.86, 0x2c3a32, 0, 'k'); for (const y of [0.95, 2]) D.box(0.475, y, s * 0.46, 0.03, 0.8, 0.6, 0x39493f, 0, 'k'); D.box(0.51, 1.4, s * 0.1, 0.05, 0.22, 0.06, 0xd9b45a, G); lantern(D, 0.4, 2.7, s * 1.35, 1); } D.box(0.42, 2.98, 0, 0.05, 0.5, 1.8, 0x5a4c30, M.WINDOW, 'k');
  p.board(0.7, 0.3, (c, W, h) => { box(c, 0, 0, W, h, '#a8894a'); write(c, 'FLATS SINCE 1993', W / 2, h * 0.32, W * 0.86, h * 0.24, '#2b2416', { font: SERIF, weight: 700 }); write(c, 'The bell is for residents.', W / 2, h * 0.7, W * 0.84, h * 0.24, '#2b2416', { font: SERIF, weight: 700 }); }, 0.36, 1.7, -2.05, { px: 260 });
  // Garden behind an iron fence.
  railing(p, [[4.6, 12.6], [4.6, 2.2]], 1.6, IRON); railing(p, [[4.6, -2.2], [4.6, -12.6]], 1.6, IRON); for (const s of [1, -1]) { p.box(4.6, 0.9, s * 2.2, 0.65, 2.3, 0.65, brick, B, 'b'); D.box(4.6, 2.1, s * 2.2, 0.85, 0.18, 0.85, hi); D.ball(4.6, 2.45, s * 2.2, 0.27, 0.3, 0.27, 10, hi); for (let i = 0; i < 8; i++) D.ball(2.6, p.under(2.6, s * (3.4 + i * 1.15)) + 0.42, s * (3.4 + i * 1.15), 0.62, 0.55, 0.62, 8, i % 2 ? 0x4c7040 : 0x557a45, M.FOLIAGE); }
}

/** The Archbishop's House: orange brick with bands of pale stone on a stone cellar, copper gutters, a porch of three arches for carriages, and exactly nineteen chimneys. */
export const CHIMNEYS: XZ[] = [[1780.2, 1006.2], [1780.4, 1012.4], [1780.6, 1019.8], [1786.2, 1005.6], [1785.6, 1021.6], [1789.6, 1011.2], [1796.4, 1009.4], [1792.6, 1017], [1798.4, 1004.6], [1796.2, 1021], [1799.6, 1012.6], [1801.2, 1017.4], [1803.6, 1005.2], [1803.6, 1021.2], [1805.2, 1011.8], [1808.6, 1006.4], [1807.2, 1017.4], [1809.4, 1012.6], [1787.8, 1016.4]];
export function archbishop(k: Kit) {
  const p = k.at(1795, 1012, 0, 6.45), D = p.draw, b = 0xa85a40, st = 0xd6c3a0, lime = 0xd9d0bb, clay = 0xa8482e, slate = 0x5f6a6e, verd = 0x6fa58e, E = 9.4;
  const R = mine(p, [[1777.9, 1003.6], [1778.2, 1023.2], [1788.9, 1023], [1789.9, 1024.4], [1791.8, 1025.2], [1793.9, 1024.4], [1794.7, 1022.9], [1807.9, 1022.6], [1807.8, 1017.7], [1810.5, 1017.7], [1810.5, 1013.7], [1811.7, 1012.8], [1811.5, 1006.6], [1807.4, 1003], [1794.6, 1003.2], [1788.9, 1003.2], [1788.9, 1000], [1785.4, 1000.1], [1783.7, 1001.8], [1783.7, 1003.4]]);
  walls(D, R, -0.6, E, b, B); p.block(R, -0.6, E + 1); p.block([[-15.5, -7], [15, -7], [15, 9], [-15.5, 9]], E, E + 4.5);
  each(p, R, (S, l, i) => {
    S.box(0.09, 0.45, 0, 0.18, 2.1, l + 0.16, lime, ST, 'kb');
    for (const [y, h, d] of [[1.55, 0.2, 0.22], [3.0, 0.28, 0.07], [4.55, 0.34, 0.12], [5.35, 0.22, 0.07], [7.5, 0.28, 0.07]]) S.box(d / 2, y, 0, d, h, l + d, st, CUT, 'k');
    corbels(S, 0, E - 0.62, -l / 2, l / 2, clay, B, { step: 0.5, h: 0.3, d: 0.14 }); S.box(0.22, E - 0.12, 0, 0.55, 0.34, l + 0.5, verd, G, 'k');
    if (l < 1.6) return;
    const n = Math.max(1, Math.round(l / 2.7)), door = i === 14; for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n, w = Math.min(1.15, l * 0.42); if (!door) { opening(S, 0, 1.95, z, w, 2.3, { sill: st, frame: 0x3a2620, on: (i * 3 + j * 5) % 5 === 0 }); opening(S, 0.18, 0.35, z, Math.min(0.9, w), 0.75, { ny: 1, nx: 2, frame: 0x3a2620 }); } if (!door || j !== n >> 1) opening(S, 0, 5.75, z, w, 2.35, { sill: st, frame: 0x3a2620, on: (i * 3 + j * 5) % 5 === 2 }); }
  });
  // Roofs: a slope all round, and a few gables and dormers.
  skirt(D, mine(p, [[1777.9, 1003.5], [1778.1, 1023.1], [1807.9, 1022.7], [1811.6, 1013.4], [1811.5, 1006.6], [1807.4, 1003.1]]), E, E + 4.6, 3.6, slate, ROOF, 0x565d60);
  const gab = (X: number, Z: number, a: number, w: number, h: number, back: number) => { const c = Math.cos(a), s = Math.sin(a), [x, , z] = p.local(X, 0, Z); pitched(D, [x, z], [x - c * back, z + s * back], w / 2, E, E + h, slate, ROOF, { wall: b, wallCode: B, over: 0.2 }); p.frame(x, 0, z, a); opening(D, 0, E + h * 0.14, 0, w * 0.26, h * 0.42, { sill: st, frame: 0x3a2620, on: a === 0 }); D.box(0.05, E + h * 0.62, 0, 0.1, 0.22, w * 0.42, st, CUT, 'k'); D.box(0.05, E + 0.12, 0, 0.12, 0.24, w, st, CUT, 'k'); for (const e of [1, -1]) bar(D, [0.06, E, e * (w / 2 + 0.2)], [0.06, E + h + 0.16, 0], 0.3, st, CUT); D.ball(0.06, E + h + 0.4, 0, 0.14, 0.3, 0.14, 7, verd, G); p.frame(); };
  for (const g of [[1778, 1008.2, Math.PI, 6.2, 5.4, 9], [1778.15, 1018.4, Math.PI, 6.2, 5.4, 9], [1802, 1003, Q, 5.6, 4.8, 8], [1784, 1023.2, -Q, 6, 5.2, 8], [1801.4, 1022.8, -Q, 6.4, 5.4, 8], [1811.6, 1009.6, 0, 5.2, 4.6, 7]] as [number, number, number, number, number, number][]) gab(...g);
  const dorm = (X: number, Z: number, a: number) => { const [x, , z] = p.local(X, 0, Z); p.frame(x, 0, z, a); D.box(-0.7, E + 1.35, 0, 1.6, 1.9, 1.35, verd, 0, 'b'); opening(D, 0.1, E + 0.65, 0, 0.85, 1.35, { on: true }); pitched(D, [0.3, 0], [-2.2, 0], 0.85, E + 2.3, E + 3.2, slate, ROOF, { wall: verd, over: 0.1 }); p.frame(); }; dorm(1796.2, 1003.9, Q); dorm(1806.4, 1003.9, Q); dorm(1810.8, 1014.8, 0); dorm(1778.8, 1013.3, Math.PI);
  // Round bays with pointed roofs, to the south and beside the porch.
  for (const [X, Z, r] of [[1791.8, 1022.6, 3.1], [1786.3, 1002.4, 2.9]]) { const [x, , z] = p.local(X, 0, Z); stage(D, x, z, E - 0.25, E + 0.25, r + 0.1, r + 0.15, 12, verd, G); stage(D, x, z, E + 0.25, E + 5.6, r + 0.2, 0.06, 12, slate, ROOF); D.ball(x, E + 5.8, z, 0.18, 0.36, 0.18, 8, verd, G); }
  // The porch: one arch to the north, two to each side, a flat roof with a rail, and the front door behind.
  const [ax, , az] = p.local(1788.9, 0, 995.9), [bx, , bz] = p.local(1794.7, 0, 1003.2), X0 = ax, X1 = bx, Z0 = az, Z1 = bz, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, W = X1 - X0, L = Z1 - Z0, T = 0.75, top = 4.35;
  p.frame(cx, 0, Z0, Q); arcade(D, 0, T, -W / 2, W / 2, -0.6, top, [0], 1.85, 1.9, clay, B, 14); ring(D, -0.01, 0, 0, 1.85, 0.4, 1.9, 0.1, 0xb9553a, CUT, { n: 14, jambs: false }); D.box(0.03, 1.8, 0, 0.12, 0.24, W, st, CUT, 'k'); p.frame();
  for (const s of [1, -1]) { p.frame(s > 0 ? X1 : X0, 0, cz, s > 0 ? 0 : Math.PI); arcade(D, 0, T, -L / 2, L / 2, -0.6, top, [1.75, -1.75], 1.4, 1.95, clay, B, 12); for (const z of [1.75, -1.75]) ring(D, -0.01, 0, z, 1.4, 0.32, 1.95, 0.1, 0xb9553a, CUT, { n: 12, jambs: false }); for (const z of [L / 2 - 0.2, 0, 0.2 - L / 2]) D.box(0.03, 0.2, z, 0.14, 1.2, 0.6, lime, CUT, 'kb'); p.frame(); }
  D.box(cx, top + 0.2, cz, W + 0.5, 0.42, L + 0.3, st, CUT); D.quad([X0, top - 0.02, Z0], [X1, top - 0.02, Z0], [X1, top - 0.02, Z1], [X0, top - 0.02, Z1], 0xc9b590); for (let i = 0; i <= 22; i++) { const u = i / 22; for (const [x, z] of [[X0 + W * u, Z0], [X0, Z0 + L * u], [X1, Z0 + L * u]]) D.box(x, top + 0.8, z, 0.05, 0.8, 0.05, 0x2f4a40, 0, 'tb'); } D.box(cx, top + 1.2, Z0, W, 0.08, 0.08, 0x2f4a40); for (const x of [X0, X1]) D.box(x, top + 1.2, cz, 0.08, 0.08, L, 0x2f4a40);
  p.block([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], top, top + 0.45); for (const [x, z, w, l] of [[X0 + 0.4, Z0 + 0.4, 0.85, 0.85], [X1 - 0.4, Z0 + 0.4, 0.85, 0.85], [X0 + 0.4, cz, 0.75, 0.7], [X1 - 0.4, cz, 0.75, 0.7]]) p.block([[x - w / 2, z - l / 2], [x + w / 2, z - l / 2], [x + w / 2, z + l / 2], [x - w / 2, z + l / 2]], -0.6, 2.6);
  D.box(cx, top - 0.3, cz, 0.3, 0.5, 0.3, 0xffd999, M.LAMP); p.frame(cx, 0, Z1, Q); D.box(0.1, 1.7, 0, 0.2, 3.7, 2.6, st, CUT, 'k'); ring(D, 0.18, 0.4, 0, 0.95, 0.24, 1.9, 0.1, lime, CUT); fill(D, 0.2, 0.4, 0, 0.95, 1.9, 0x5a4430, M.WINDOW); for (const s of [1, -1]) { D.box(0.24, 1.35, s * 0.46, 0.06, 1.95, 0.88, 0x5a3420, M.BOARDS, 'k'); D.box(0.29, 1.3, s * 0.1, 0.05, 0.24, 0.05, 0xc9a24a, G); } for (const [e, h] of [[0.9, 0.18], [0.55, 0.36]]) p.floor(0, -1.5, e, 1.5, h, lime, CUT, 0.4);
  D.box(0.12, 7.0, 0, 0.24, 3.4, 2.3, st, CUT, 'k'); opening(D, 0.24, 5.4, 0, 1.4, 2.7, { nx: 2, ny: 3, on: true }); D.quad([0.35, 8.55, 1.3], [0.35, 8.55, -1.3], [0.35, 9.2, 0], [0.35, 9.2, 0], st); p.frame();
  // Chimneys: tall, banded, with corbelled heads.
  CHIMNEYS.forEach(([x, z], i) => { const [u, , v] = p.local(x, 0, z), t = E + 7.4 + (i % 3) * 0.5, y0 = E - 0.3, w = 1.05, d = 0.85; D.box(u, (y0 + t) / 2, v, w, t - y0, d, b, B, 'tb'); for (const y of [E + 4.2, E + 5.6]) D.box(u, y, v, w + 0.08, 0.26, d + 0.08, st, 0, ''); D.box(u, (t + y0) / 2 + 1.5, v, 0.3, t - y0 - 3.4, d + 0.1, clay, B, 'tb'); D.box(u, t - 0.75, v, w + 0.16, 0.2, d + 0.16, clay); D.box(u, t - 0.45, v, w + 0.34, 0.45, d + 0.34, b, B); D.box(u, t - 0.1, v, w + 0.18, 0.3, d + 0.18, clay); for (const e of [0.24, -0.24]) D.cyl(u + e, v, t, t + 0.42, 0.14, 0.11, 7, 0x8a4a34); p.block([[u - 0.5, v - 0.4], [u + 0.5, v - 0.4], [u + 0.5, v + 0.4], [u - 0.5, v + 0.4]], E, t + 0.4); });
}

/** A copy of the Petit Trianon on Lake Shore Drive: fluted pilasters over a plain stone foot, a rail against the sky, and a board with the hours. */
export function surgical(k: Kit) {
  const p = k.wall(1948.4, 1085.5, 1948.6, 1067.4), D = p.draw, st = 0xe0d8c6, hi = 0xece5d6, dim = 0xc9c0ac, H = 15.8, L = 9.05, F = 0x2a2c2c;
  skin(p, -L, L, -0.4, H, st, ST, 0.16); D.box(0.2, 1.75, 0, 0.4, 4.3, 18.3, st, CUT, 'kb'); for (let i = 0; i < 6; i++) D.box(0.41, 0.45 + i * 0.58, 0, 0.02, 0.05, 18.2, 0xb3aa96, 0, 'k'); D.box(0.34, 4.0, 0, 0.75, 0.3, 18.6, hi, CUT, 'k');
  const Z = [7.1, 3.55, 0, -3.55, -7.1];
  for (const z of Z) {
    if (z) { opening(D, 0.4, 1.2, z, 1.1, 1.9, { frame: F, sill: hi, nx: 2 }); for (let i = 0; i < 6; i++) D.box(0.52, 2.15, z - 0.45 + i * 0.18, 0.03, 1.9, 0.03, F, 0, 'k'); }
    // Tall windows, each with a head of its own and a piece of balustrade at its foot.
    D.box(0.22, 6.7, z, 0.18, 4.3, 1.95, hi, CUT, 'k'); opening(D, 0.3, 4.95, z, 1.3, 3.55, { frame: F, nx: 2, ny: 4, on: z === 3.55 || z === -7.1 }); D.box(0.4, 8.95, z, 0.55, 0.2, 2.35, hi); D.box(0.3, 8.72, z, 0.3, 0.26, 2.05, hi); balusters(D, 0.55, 4.15, z - 0.95, z + 0.95, hi, 0.78, 0.27);
    D.box(0.2, 10.85, z, 0.12, 2.1, 1.6, hi, CUT, 'k'); opening(D, 0.25, 9.95, z, 1.2, 1.75, { frame: F, nx: 2, ny: 2, on: z === 0 });
  }
  // Four fluted pilasters in the middle, plain ones at the corners.
  for (const z of [5.32, 1.78, -1.78, -5.32]) { D.box(0.42, 4.6, z, 0.72, 0.95, 1.15, st, CUT, 'k'); D.box(0.4, 5.2, z, 0.66, 0.26, 1.08, hi, 0, 'k'); D.box(0.32, 8.75, z, 0.46, 6.9, 0.88, st, 0, 'k'); for (let i = 0; i < 6; i++) D.box(0.56, 8.75, z - 0.35 + i * 0.14, 0.06, 6.6, 0.075, hi, 0, 'ktb'); D.box(0.4, 12.35, z, 0.66, 0.5, 1.05, hi, CUT, 'k'); for (const s of [1, -1]) { D.cylZ(0.72, 12.42, z + s * 0.42, 0.17, 0.12, 9, hi); } D.box(0.42, 12.65, z, 0.76, 0.16, 1.16, hi, 0, 'k'); }
  for (const s of [1, -1]) D.box(0.24, 8.4, s * 8.75, 0.26, 8.5, 0.55, hi, CUT, 'k');
  D.box(0.42, 13.15, 0, 0.72, 0.85, 18.4, st, CUT, 'k'); D.box(0.62, 13.72, 0, 1.2, 0.3, 18.8, hi, CUT); for (let i = 0; i < 40; i++) D.box(0.95, 13.5, -8.9 + i * 0.456, 0.34, 0.16, 0.2, hi, 0, 'k');
  D.box(0.2, 14.35, 0, 0.5, 1, 18.2, st, CUT, 'kb'); for (const z of Z) balusters(D, 0.35, 14.85, z - 1.35, z + 1.35, hi, 0.9, 0.3); for (const z of [8.8, 5.32, 1.78, -1.78, -5.32, -8.8]) D.box(0.35, 15.35, z, 0.5, 1.15, 0.7, hi, CUT, 'b'); for (const s of [1, -1]) { D.cyl(0.35, s * 8.8, 15.9, 16.4, 0.12, 0.3, 10, hi); D.ball(0.35, 16.55, s * 8.8, 0.26, 0.3, 0.26, 9, hi); }
  cut(p, 'INTERNATIONAL MUSEUM OF SURGICAL SCIENCE', 14.5, 0.42, 0.795, 13.2, 0, '#e0d8c6');
  // Door.
  D.box(0.46, 1.65, 0, 0.16, 3.5, 2.5, hi, CUT, 'kb'); D.box(0.55, 1.4, 0, 0.06, 2.8, 1.6, F, 0, 'kb'); for (const s of [1, -1]) { D.box(0.6, 1.25, s * 0.38, 0.05, 2.3, 0.7, 0x3a4a43, 0, 'k'); D.box(0.635, 1.6, s * 0.38, 0.03, 1.2, 0.46, 0x4a4438, M.WINDOW, 'k'); D.box(0.65, 1.2, s * 0.08, 0.04, 0.3, 0.04, 0xc9a24a, G); lantern(D, 0.42, 2.3, s * 1.6, 1.1); } D.box(0.8, 3.4, 0, 0.9, 0.2, 2.9, hi); p.floor(0.3, -1.6, 1.5, 1.6, 0.14, dim, CUT, 0.4); p.block([[0, -9.1], [0.42, -9.1], [0.42, 9.1], [0, 9.1]], -0.4, 4);
  // The free side in the same stone, and the ground floors of the neighbours, which are mansions too and not shops.
  for (const [q, l] of [[k.wall(1948.6, 1067.4, 1911.1, 1067.4, p.y), 18.75]] as [Place, number][]) { const E = q.draw; skin(q, -l, l, -0.4, H, st, ST); E.box(0.12, 1.75, 0, 0.24, 4.3, l * 2, st, CUT, 'k'); E.box(0.2, 4, 0, 0.4, 0.3, l * 2, hi, CUT, 'k'); E.box(0.3, 13.72, 0, 0.6, 0.3, l * 2 + 0.2, hi, CUT); E.box(0.1, 15.3, 0, 0.3, 1.1, l * 2, hi, CUT, 'b'); const n = Math.round(l / 2); for (let i = 0; i < n; i++) for (const [y, h] of [[1.2, 1.9], [5.1, 3.2], [9.95, 1.75]]) opening(E, y < 4 ? 0.24 : 0.14, y, -l + (l * 2 * (i + 0.5)) / n, 1.15, h, { frame: F, sill: hi, nx: 2, on: (i * 5 + Math.round(y)) % 7 === 0 }); }
  for (const w of NEXT) { const q = k.wall(...w), E = q.draw, l = Math.hypot(w[2] - w[0], w[3] - w[1]) / 2; E.box(0.1, 1.9, 0, 0.2, 4.6, l * 2, 0xd6cdb9, CUT, 'kb'); E.box(0.2, 4.25, 0, 0.4, 0.26, l * 2 + 0.1, hi, CUT, 'k'); for (let i = 0; i < 6; i++) E.box(0.21, 0.4 + i * 0.6, 0, 0.02, 0.05, l * 2, 0xaaa18d, 0, 'k'); const n = Math.max(3, Math.round(l / 1.7) | 1); for (let i = 0; i < n; i++) { const z = -l + (l * 2 * (i + 0.5)) / n; if (i === n >> 1) { E.box(0.24, 1.5, z, 0.1, 3.2, 2, hi, CUT, 'k'); E.box(0.3, 1.3, z, 0.05, 2.7, 1.3, 0x3a2c22, 0, 'k'); E.box(0.33, 1.7, z, 0.03, 1.3, 0.8, 0x4a4438, M.WINDOW, 'k'); } else opening(E, 0.2, 1.05, z, 1.15, 2.3, { frame: F, sill: hi, nx: 2, on: i % 3 === 0 }); } }
  // Out on the lawn a surgeon holds up a patient. The board says when one may come in.
  const s = k.at(1957.5, 1076.4, 0), S = s.draw; plinth(s, 0, 0, 1.7, 1.7, 1.3, 0xc4bcab); s.board(1.3, 0.2, label('HOPE AND HELP', '#6b6455', '#c4bcab', { font: SERIF, weight: 700 }), 0.87, 1.06, 0, { px: 120 });
  const f = 0xd9d3c5; s.frame(-0.1, 1.3, -0.1); person(S, { k: 1.45, rh: [0.42, 1.0, 0.28], lh: [0.34, 1.12, -0.16], look: [0.3, -0.35], rf: [0.1, 0, 0.12], lf: [-0.06, 0, -0.12] }, { skin: f, cloth: f, code: CUT, hem: 0.18, flare: 1.18, long: true }); s.frame(0.42, 1.3, 0.18, 0.4); person(S, { k: 1.0, rh: [0.16, 0.5, 0.28], lh: [0.14, 0.52, -0.24], look: [-0.5, 0.4], rf: [0.3, 0, 0.12], lf: [-0.14, 0, -0.12] }, { skin: f, cloth: f, code: CUT, hem: 0.5, flare: 1.15, bare: true, sleeve: 0 }); s.frame(); s.post(0.15, 0, 0.6, 1, 4);
  const o = k.at(1959.5, 1083, 0.35), O = o.draw; for (const e of [1.25, -1.25]) { O.box(0, 0.5, e, 0.14, 1.5, 0.14, 0x4f7a6c, 0, 'b'); o.post(0, e, 0.1, 0, 2.3); } O.box(0, 1.65, 0, 0.16, 1.6, 2.7, 0x4f7a6c); for (const a of [0, Math.PI]) o.board(2.5, 1.42, (c, W, h) => { box(c, 0, 0, W, h, '#1d1f20'); const t = (x: string, y: number, w: number, v: number) => write(c, x, W / 2, h * y, W * w, h * v, '#f1efe8', { font: SERIF, weight: 700 }); t('INTERNATIONAL MUSEUM', 0.13, 0.8, 0.085); t('OF SURGICAL SCIENCE', 0.25, 0.8, 0.085); t('Four floors of saws, stones and good intentions', 0.45, 0.84, 0.07); t('Tuesday to Sunday from 10', 0.63, 0.6, 0.07); t('Closed on Mondays', 0.77, 0.5, 0.07); t('No appointments', 0.9, 0.4, 0.06); }, a ? -0.095 : 0.095, 1.65, 0, { a, key: 'imss', px: 150 }); o.block([[-0.1, -1.35], [0.1, -1.35], [0.1, 1.35], [-0.1, 1.35]], 0.85, 2.45);
}
/** Street fronts of the houses to its left and right. */
const NEXT: [number, number, number, number][] = [[1948.2, 1101.7, 1948.4, 1085.5], [1949.6, 1063.1, 1948.9, 1049.9]];

/** Long thin yellow bricks over a stone foot, bare square windows, a flat roof with a copper edge, and a wooden loggia across the middle. */
export function charnley(k: Kit) {
  const p = k.at(1863.9, 1369.8, 0.19 - Math.PI, 5.25), D = p.draw, b = 0xc8a470, st = 0xd8cdb4, wood = 0x7a5a40, pale = 0xa98a68, dark = 0x3a2a22, cop = 0x46685a, H = 11.2;
  const R = mine(p, [[1858.1, 1360.3], [1859.4, 1366.4], [1860.6, 1373.6], [1861.7, 1380], [1863.7, 1380.9], [1870, 1379.1], [1866, 1358.8]]);
  walls(D, R, -0.6, H, b, B); flat(D, R, H + 0.14, 0x77766f); p.block(R, -0.6, H + 0.4); p.block(inset(R, -0.15), -0.6, 2.8);
  each(p, R, (S, l, i) => {
    S.box(0.08, 1.1, 0, 0.16, 3.4, l + 0.14, st, CUT, 'kb'); S.box(0.12, 2.86, 0, 0.24, 0.16, l + 0.2, 0xe4dac3, 0, 'k');
    // The eaves: a deep soffit, a copper edge with a row of small lobes.
    S.box(0.45, H + 0.02, 0, 1.0, 0.2, l + 0.95, dark, 0, 'k'); S.box(0.5, H + 0.24, 0, 1.12, 0.26, l + 1.1, cop, G, 'k'); if (l > 3) for (let j = 0, n = Math.round(l / 0.4); j < n; j++) S.box(1.08, H + 0.4, -l / 2 + (l * (j + 0.5)) / n, 0.08, 0.12, 0.2, 0x5f8a78, G, 'k'); S.box(0.05, H - 0.9, 0, 0.1, 0.12, l, st, 0, 'k');
    if (l < 3.5 || i === 1) return;
    if (i < 3) { const n = i ? 1 : 2; for (let j = 0; j < n; j++) opening(S, 0.16, 0.55, i ? 0 : -1.1 + j * 2.2, 1.1, 1.1, { frame: dark, nx: 2, ny: 1, on: j === 1 }); opening(S, 0, 3.5, 0, i ? 1 : 1.9, 1.7, { frame: dark, ny: 1, nx: i ? 1 : 2, on: !i }); opening(S, 0, 6.7, 0, i ? 1 : 1.7, 1.6, { frame: dark, ny: 1 }); opening(S, 0, 9.15, 0, i ? 0.8 : 1.5, 0.95, { frame: dark, ny: 1 }); return; }
    const n = Math.round(l / 3.8); for (let j = 0; j < n; j++) for (const [y, h] of [[0.55, 1.1], [3.5, 1.9], [6.7, 1.7], [9.15, 0.95]]) opening(S, y < 2 ? 0.16 : 0, y, -l / 2 + (l * (j + 0.5)) / n, 1.05, h, { frame: dark, ny: 1, on: (i + j) % 3 === 0 && y > 3 && y < 7 });
  });
  // The middle of the Astor Street side stands forward a little, all stone up to the loggia.
  const a = R[1], c = R[2], t = Math.atan2(-(c[0] - a[0]), -(c[1] - a[1])), mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2, q = (u: number, v: number): XZ => [mx + Math.cos(t) * u + Math.sin(t) * v, mz - Math.sin(t) * u + Math.cos(t) * v], w = 7.9;
  p.frame(mx, 0, mz, t); D.box(0.2, 2.4, 0, 0.4, 6, w, st, CUT, 'kb'); for (const s of [1, -1]) { opening(D, 0.4, 3.0, s * 2.45, 1.9, 1.45, { frame: dark, ny: 1, nx: 4, on: s > 0 }); D.box(0.42, 0.9, s * 2.45, 0.05, 0.6, 0.22, dark, 0, 'k'); }
  D.box(0.44, 1.65, 0, 0.12, 3.6, 1.7, 0xe4dac3, CUT, 'k'); D.box(0.52, 1.35, 0, 0.06, 2.7, 1.1, 0x8a4e2c, M.BOARDS, 'k'); D.box(0.56, 1.65, 0, 0.03, 1.5, 0.55, 0x4a4038, M.WINDOW, 'k'); D.box(0.57, 1.2, -0.42, 0.05, 0.26, 0.05, 0xc9a24a, G); D.box(0.42, 1.6, 0.98, 0.04, 0.3, 0.22, 0x6b5a34); for (const s of [1, -1]) { D.box(0.95, 0.35, s * 1.15, 0.7, 0.8, 0.7, st, CUT); for (let i = 0; i < 4; i++) D.ball(0.95 + (i % 2) * 0.24 - 0.12, 0.92, s * 1.15 + (i > 1 ? 0.14 : -0.14), 0.24, 0.24, 0.24, 7, i % 2 ? 0x5f8545 : 0x7a9a55, M.FOLIAGE); }
  // Loggia: beam ends, a parapet of plain boards, seven thin columns, and a roof like the big one.
  for (let i = 0; i < 9; i++) D.box(0.85, 5.35, -3.6 + i * 0.9, 1.5, 0.2, 0.2, pale, M.BOARDS); D.box(0.9, 5.56, 0, 1.75, 0.2, w + 0.25, wood, M.BOARDS); D.box(1.55, 6.15, 0, 0.2, 1.05, w + 0.1, pale, M.BOARDS); D.box(1.55, 6.72, 0, 0.36, 0.14, w + 0.3, wood); for (const s of [1, -1]) { D.box(0.8, 6.15, s * (w / 2 - 0.05), 1.5, 1.05, 0.2, pale, M.BOARDS); D.box(0.8, 6.72, s * (w / 2 - 0.05), 1.5, 0.14, 0.34, wood); }
  for (let i = 0; i < 8; i++) { const z = -w / 2 + 0.15 + (i * (w - 0.3)) / 7; D.cyl(1.55, z, 6.78, 8.55, 0.13, 0.1, 10, 0xb89a76); D.box(1.55, 8.58, z, 0.34, 0.1, 0.34, 0xb89a76); } D.box(0.8, 8.8, 0, 1.75, 0.35, w + 0.2, pale, M.BOARDS); D.box(0.95, 9.06, 0, 2.4, 0.2, w + 0.9, dark); D.box(1.0, 9.27, 0, 2.55, 0.24, w + 1.05, cop, G); for (let j = 0; j < 22; j++) D.box(2.3, 9.42, -4.3 + j * 0.41, 0.08, 0.12, 0.2, 0x5f8a78, G);
  D.box(0.03, 7.6, 0, 0.06, 2, w - 0.6, 0x4a3426, 0, 'k'); for (const z of [-2.6, 0, 2.6]) opening(D, 0.05, 6.75, z, 1.7, 1.75, { frame: dark, ny: 1, nx: 2, on: z === 0 });
  p.frame(); p.block([q(0, -w / 2), q(1.75, -w / 2), q(1.75, w / 2), q(0, w / 2)], 5.3, 9.4); p.block([q(0, -w / 2), q(0.4, -w / 2), q(0.4, w / 2), q(0, w / 2)], -0.5, 5.4); for (const s of [1, -1]) p.block([q(0.6, s * 1.15 - 0.35), q(1.3, s * 1.15 - 0.35), q(1.3, s * 1.15 + 0.35), q(0.6, s * 1.15 + 0.35)], -0.4, 0.8);
}

/** Sixteen floors of dark brick on a stone foot, with black awnings, clipped hedges and lamps like bunches of grapes. */
export function ambassador(k: Kit) {
  const p = k.wall(1779.3, 1532.8, 1779.9, 1565.7), D = p.draw, st = 0xd6cdba, hi = 0xe4dccb, b = 0x7d5348, T = p.thin, H = 54.4, cloth = 0x22262a;
  const sides: [Place, number, number][] = [[p, 32.9, 12], [k.wall(1779.9, 1565.7, 1819.1, 1565, p.y), 39.2, 14], [k.wall(1794.4, 1532.6, 1779.3, 1532.8, p.y), 15.1, 5], [k.wall(1819.1, 1565, 1818.8, 1546.8, p.y), 18.2, 6]];
  sides.forEach(([q, l, n], f) => {
    const E = q.frame().draw; E.box(0.07, 6.2 + (H - 6.2) / 2, 0, 0.14, H - 6.2, l, b, B, 'k'); for (const [y, h, d] of [[6.3, 0.5, 0.45], [13.4, 0.26, 0.24], [47, 0.3, 0.26], [H + 0.2, 0.7, 0.55]]) E.box(d / 2, y, 0, d, h, l + d, st, CUT, 'k'); if (f) { E.box(0.1, 3, 0, 0.2, 6.6, l, f === 1 ? st : b, f === 1 ? CUT : B, 'k'); if (f === 1) for (let i = 0; i < 9; i++) opening(E, 0.2, 1.1, -l / 2 + (l * (i + 0.5)) / 9, 1.7, 3.4, { nx: 2, ny: 3, on: i % 3 === 0 }); }
    for (let r = 0; r < 14; r++) for (let i = 0; i < n; i++) { const y = 7.5 + r * 3.36, z = -l / 2 + (l * (i + 0.5)) / n; E.box(0.16, y - 0.1, z, 0.14, 0.14, 1.45, st, 0, 'k'); E.box(0.155, y + 0.95, z, 0.03, 1.8, 1.15, 0xe2dccf, 0, 'k'); E.box(0.175, y + 0.95, z, 0.03, 1.66, 1.0, 0x33404a, (i * 7 + r * 5 + f * 3) % 11 < 4 ? M.WINDOW : M.GLASS, 'ktblr'); E.box(0.195, y + 0.95, z, 0.02, 0.07, 1.05, 0xe2dccf, 0, 'klrtb'); }
  });
  p.frame();
  // Stone foot with tall piers, windows between them, and an awning over each pair.
  D.box(0.12, 3, 0, 0.24, 6.6, 32.9, st, CUT, 'k'); D.box(0.2, 0.35, 0, 0.4, 1.3, 33, 0x9a948a, CUT, 'kb'); for (let i = 0; i <= 8; i++) { const z = -16.1 + i * 4.025; if (i === 4) continue; D.box(0.3, 3.3, z, 0.36, 5.4, 0.85, hi, CUT, 'k'); D.box(0.34, 5.75, z, 0.5, 0.3, 1.05, hi, 0, 'k'); }
  for (const s of [1, -1]) for (const e of [14.1, 10.05, 6.05]) { const z = s * e; opening(D, 0.24, 1.15, z, 2.5, 3.6, { nx: 3, ny: 3, on: e < 14 }); const r = 1.45, N = 5; for (let i = 0; i < N; i++) { const a0 = (Q * i) / N, a1 = (Q * (i + 1)) / N, P = (a: number, v: number) => [0.26 + Math.cos(a) * 1.25, 3.75 + Math.sin(a) * 1.35, v]; T.quad(P(a0, z + r), P(a0, z - r), P(a1, z - r), P(a1, z + r), cloth, M.FABRIC); for (const v of [z + r, z - r]) T.quad([0.26, 3.75, v], [0.26, 3.75, v], P(a0, v), P(a1, v), cloth, M.FABRIC); } T.quad([1.51, 3.5, z + r], [1.51, 3.5, z - r], [1.51, 3.75, z - r], [1.51, 3.75, z + r], cloth, M.FABRIC); }
  // Hedge and low fence on both sides of the way in.
  for (const s of [1, -1]) { for (let i = 0; i < 11; i++) D.box(1.75, 0.42, s * (3.9 + i * 1.18), 0.85, 1.05, 1.2, i % 2 ? 0x4a6e3c : 0x527843, M.FOLIAGE, 'b'); for (const e of [3.6, 9.9, 16]) D.cyl(1.75, s * e, 0.4, 2.1, 0.42, 0.05, 9, 0x3f6636, M.FOLIAGE); p.block([[1.2, s * 3.3], [2.3, s * 3.3], [2.3, s * 16.4], [1.2, s * 16.4]], -0.4, 1); railing(p, [[2.55, s * 16.4], [2.55, s * 3.3]], 0.8, IRON); }
  // Black canopy out to the kerb.
  const X = 4.8, r = 1.75, Y = 2.75; for (const s of [1, -1]) { T.quad([0.25, Y, s * r], [X, Y, s * r], [X, Y + 0.75, s * r], [0.25, Y + 0.75, s * r], cloth, M.FABRIC); T.quad([0.25, Y + 0.75, s * r], [X, Y + 0.75, s * r], [X, Y + 1.25, 0], [0.25, Y + 1.25, 0], cloth, M.FABRIC); for (const x of [2.7, X - 0.1]) { D.cyl(x, s * (r - 0.05), 0, Y + 0.1, 0.05, 0.05, 8, 0xd9b45a, G); p.post(x, s * (r - 0.05), 0.08, 0, Y); } p.board(3.4, 0.5, label('AMBASSADOR', '#f3ead2', '#22262a', { lit: true, font: SERIF, weight: 700 }), 2.6, Y + 0.38, s * (r + 0.03), { a: -s * Q, px: 140, key: 'amb' }); }
  T.quad([X, Y, r], [X, Y, -r], [X, Y + 0.75, -r], [X, Y + 0.75, r], cloth, M.FABRIC); T.quad([X, Y + 0.75, r], [X, Y + 0.75, -r], [X, Y + 1.25, 0], [X, Y + 1.25, 0], cloth, M.FABRIC); p.board(3.2, 0.56, label('AMBASSADOR', '#f3ead2', '#22262a', { lit: true, font: SERIF, weight: 700 }), X + 0.03, Y + 0.38, 0, { px: 150 }); for (const x of [1.4, 3.4]) D.box(x, Y + 0.7, 0, 0.3, 0.06, 0.3, 0xffe3ad, M.LAMP);
  p.board(3.6, 3.2, front('ddd', { wall: '#d6cdba', frame: '#2a2622', base: '#9a948a' }), 0.27, 1.6, 0, { px: 80 }); D.box(0.24, 4.7, 0, 0.3, 0.6, 5.6, 0x2a2622); p.board(5.4, 0.5, label('THE AMBASSADOR', '#e9cf8c', '#2a2622', { lit: true, font: SERIF, weight: 700 }), 0.41, 4.7, 0, { px: 120 });
  p.board(1.15, 0.8, (c, W, h) => { box(c, 0, 0, W, h, '#5a4726'); box(c, 5, 5, W - 10, h - 10, '#1f2a26'); write(c, 'PUMP ROOM', W / 2, h * 0.3, W * 0.78, h * 0.2, '#e9cf8c', { font: SERIF, weight: 700 }); write(c, 'Jacket advised.', W / 2, h * 0.56, W * 0.6, h * 0.12, '#e9cf8c', { font: SERIF }); write(c, 'Booth One is taken.', W / 2, h * 0.76, W * 0.74, h * 0.12, '#e9cf8c', { font: SERIF }); }, 0.5, 1.75, -4.0, { px: 200 });
  // Lamps: five globes on an iron post.
  for (const s of [1, -1]) { const z = s * 2.75, x = 3.6; D.cyl(x, z, 0, 0.5, 0.2, 0.12, 8, IRON); D.cyl(x, z, 0.5, 2.9, 0.07, 0.05, 8, IRON); for (let i = 0; i < 4; i++) { const a = i * Q + 0.785; D.beam([x, 2.55, z], [x + Math.cos(a) * 0.36, 2.7, z + Math.sin(a) * 0.36], 0.04, IRON); D.ball(x + Math.cos(a) * 0.36, 2.9, z + Math.sin(a) * 0.36, 0.17, 0.17, 0.17, 9, 0xfff0d2, M.LAMP); } D.ball(x, 3.1, z, 0.2, 0.2, 0.2, 9, 0xfff0d2, M.LAMP); p.post(x, z, 0.15, 0, 3); }
}
