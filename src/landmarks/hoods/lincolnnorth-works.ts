import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, mine } from '../exteriors/facade';
import { box, railing, SERIF, write, type Kit, type Place } from '../exteriors/kit';
import { bar, flat, pitched, walls, type XZ } from '../exteriors/roofs';
import { sash } from './lincolnnorth-schools';

const B = M.BRICK, CUT = M.CONCRETE, Q = Math.PI / 2;
const mass = (p: Place, r: XZ[], y: number, color: number, code: number, roof = 0x6d6a66) => { walls(p.draw, r, -0.8, y, color, code); flat(p.draw, r, y - 0.4, roof, CUT); walls(p.draw, [...r].reverse(), y - 0.4, y, color, code); p.block(r, -0.8, y); };

/** What is left of the Northwestern Terra Cotta works, 1905, after a photo: a broad front of mottled brick with window frames, bands and the name of the firm in red terra cotta,
 *  a wavy parapet with a raised middle, a red door a little to the right, vines down the left side. */
export function terraCotta(k: Kit) {
  const RING: XZ[] = [[-1815.43, -860.07], [-1793.35, -839.32], [-1790.28, -842.49], [-1788.15, -840.51], [-1782.47, -846.4], [-1784.74, -848.55], [-1781.36, -852.03], [-1803.6, -872.78]];
  const p = k.at(-1809.5, -866.4, Math.atan2(0.68, -0.733), 4.6), r = mine(p, RING), brick = 0x97705f, red = 0x935546, dark = 0x8a5044, H = 9.4; mass(p, r, H, brick, B);
  const three = (S: Shape, z: number, y: number, w: number, h: number, n: number) => { S.box(0.05, y + h / 2, z, 0.12, h + 0.5, w + 0.5, red, CUT, 'k'); S.box(0.12, y - 0.2, z, 0.3, 0.2, w + 0.7, red, 0, 'k'); S.box(0.1, y + h + 0.24, z, 0.24, 0.22, w + 0.7, red, 0, 'k'); for (let i = 0; i < n; i++) { const c = z - w / 2 + (w * (i + 0.5)) / n; S.box(0.13, y + h / 2, c, 0.04, h, w / n - 0.2, 0x55616a, i % 2 ? M.WINDOW : M.GLASS, 'k'); S.box(0.16, y + h * 0.76, c, 0.03, 0.08, w / n - 0.2, red, 0, 'k'); } };
  each(p, r, (S, l, i) => { if (i !== 7) { if (l > 6) for (let j = 0, n = Math.floor(l / 4); j < n; j++) for (const y of [1.2, 5.4]) sash(S, 0, y, -l / 2 + (l * (j + 0.5)) / n, 1.6, 2, dark, { sill: 0xb5a894, cols: 2, lit: j % 3 === 0 }); if (!i) for (let j = 0; j < 34; j++) { const u = (j * 0.618) % 1, v = (j * 0.381) % 1; S.ball(0.08, 0.6 + v * 8, l / 2 - 0.6 - u * 9, 0.22, 0.9, 1, 6, j % 3 ? 0x4c6b3a : 0x5d7a44, M.IVY); } return; }
    // The parapet, from its left end to the right: a pier, a dip, a slow rise to the raised middle.
    const top: [number, number][] = [[l / 2, 11], [l / 2 - 1.9, 11], [l / 2 - 2.1, 10.4], [1.7, 11.1], [1.6, 11.7], [-1.6, 11.7], [-1.7, 11.1], [-l / 2 + 2.1, 10.4], [-l / 2 + 1.9, 11], [-l / 2, 11]];
    for (const [x, dir] of [[0.02, 1], [-0.4, -1]] as const) { for (let j = 0; j + 1 < top.length; j++) { const [za, ya] = top[j], [zb, yb] = top[j + 1], q = [[x, H - 0.5, za], [x, H - 0.5, zb], [x, yb, zb], [x, ya, za]]; if (dir < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], brick, B); } }
    for (let j = 0; j + 1 < top.length; j++) bar(S, [-0.19, top[j][1] + 0.06, top[j][0]], [-0.19, top[j + 1][1] + 0.06, top[j + 1][0]], 0.46, red, CUT); p.bump(-0.4, 0, -l / 2, l / 2, H, 10.4);
    three(S, 5, 5.2, 3.9, 2.4, 3); three(S, -0.7, 5.2, 3.1, 2.4, 3); three(S, -5.6, 5.2, 3.1, 2.4, 3); three(S, 4.4, 1.7, 5.2, 2.4, 5); three(S, -5.5, 1.7, 3.9, 2.4, 4); S.box(0.07, 1.05, 0, 0.18, 0.18, l, red, 0, 'k'); S.box(0.05, 0.2, 0, 0.14, 1.2, l, 0x855f50, B, 'kb');
    S.box(0.08, 1.9, -1.1, 0.2, 4.2, 2.3, red, CUT, 'kb'); S.box(0.2, 1.3, -1.1, 0.06, 2.6, 1.4, 0x84463a, 0, 'kb'); S.box(0.2, 3.2, -1.1, 0.06, 0.8, 1.6, 0x55616a, M.WINDOW, 'k'); for (const z of [0.7, -2.9]) { S.box(0.12, 2.9, z, 0.16, 1, 0.3, 0x24282a); S.ball(0.26, 2.9, z, 0.12, 0.24, 0.12, 6, 0xffe2a6, M.LAMP); }
    for (const s of [1, -1]) { for (const e of [-0.28, 0, 0.28]) S.box(0.05, 8.8, s * (l / 2 - 0.95) + e, 0.12, 2.6, 0.12, red, 0, 'k'); S.box(0.06, 9.4, s * (l / 2 - 0.95), 0.14, 0.7, 0.9, red, 0, 'k'); }
    p.board(10.4, 0.62, (c, w, h) => { box(c, 0, 0, w, h, '#935546'); write(c, 'THE NORTHWESTERN TERRA COTTA COMPANY', w / 2, h / 2, w * 0.94, h * 0.6, '#5f2418', { font: SERIF, weight: 700 }); }, 0.06, 9.35, 0, { on: true, px: 60 }); });
}

/** Two houses on Wrightwood Avenue by Tadao Ando. No. 659, after a photo: a four-storey apartment house of red brick with grey stone, rebuilt inside as a gallery, with a hall of glass
 *  under a thin tilted roof on top. Beside it the low house of smooth concrete from 1997, of which hardly more than bare walls show. */
export function gallery(k: Kit) {
  const ring: XZ[] = [[401.67, -1005.78], [402.37, -998.76], [403.29, -998.9], [407.54, -958.79], [406.17, -958.65], [406.74, -953.46], [422.75, -955.16], [422.04, -960.81], [420.36, -960.67], [416.11, -1001.25], [417.03, -1001.39], [416.31, -1008.1], [404.58, -1007.43], [404.72, -1006.06]];
  const p = k.at(409.3, -1008, Q - 0.06, 7.05), r = mine(p, ring), D = p.draw, red = 0x75433c, grey = 0xa9a69f, dark = 0x3a3d40, H = 14.6, F = [0.9, 4.2, 7.4, 10.5]; mass(p, r, H, red, B);
  const front = Math.max(...r.map((q) => q[0])), face = r.map((_, i) => i).filter((i) => { const a = r[i], b = r[(i + 1) % r.length]; return a[0] > front - 1.5 && b[0] > front - 1.5 && Math.abs(a[1] - b[1]) > 5; })[0];
  each(p, r, (S, l, i) => { S.box(0.06, H, 0, 0.3, 0.2, l + 0.1, grey, CUT); if (i !== face) { if (l > 8) for (let j = 0, n = Math.floor(l / 5.5); j < n; j++) for (const y of F) S.box(0.03, y + 0.9, -l / 2 + (l * (j + 0.5)) / n, 0.06, 1.7, 1, 0x4a555c, (j + y) % 2 > 1 ? M.WINDOW : M.GLASS, 'k'); return; }
    const w = (z: number, y: number, a: number, h: number, lit = true) => { S.box(0.05, y + h / 2, z, 0.1, h + 0.3, a + 0.3, grey, CUT, 'k'); S.box(0.11, y + h / 2, z, 0.04, h, a, 0x4b565d, lit ? M.WINDOW : M.GLASS, 'k'); }, s = l / 14;
    for (const e of [5.6, -5.6]) for (const y of F) if (!(e > 0 && y < 1)) w(e * s, y + 0.2, 1, 1.5, y < 10); for (const e of [2.1, -2.1]) { w(e * s, F[0], 2.3, 1.9); S.box(0.06, 3.4, e * s, 0.12, 1.2, 2.6, grey, CUT, 'k'); w(e * s, F[1], 2.3, 1.7); S.box(0.16, 6.25, e * s, 0.34, 0.26, 3, grey, CUT, 'k'); pitched(S, [0.3, e * s], [0, e * s], 1.4, 6.35, 7, grey, CUT); w(e * s, F[2] + 0.1, 2.4, 1.6); w(e * s, F[3], 2.4, 1.6); for (const z of [-0.4, 0.4]) for (const y of F) S.box(0.14, y + 0.9, e * s + z, 0.04, 1.8, 0.09, grey, 0, 'k'); }
    for (const e of [-4.1, 0, 4.1]) S.box(0.09, 6.6, e * s, 0.18, 12.6, 0.5, red, B, 'kb'); S.box(0.12, 12.7, 0, 0.3, 0.26, 9 * s, grey, CUT, 'k'); pitched(S, [0.3, 0], [0, 0], 4.5 * s, 12.8, 14.3, red, B); for (const q of [1, -1]) bar(S, [0.24, 12.8, q * 4.6 * s], [0.24, 14.5, 0], 0.26, grey, CUT); S.box(0.33, 13.3, 0, 0.08, 0.8, 0.6, grey, CUT, 'k');
    S.box(0.14, 1.5, 5.6 * s, 0.4, 3.2, 2, grey, CUT, 'kb'); S.box(0.36, 1.3, 5.6 * s, 0.04, 2.6, 1.3, 0x4b565d, M.WINDOW, 'k'); for (const z of [-0.36, 0.36]) S.box(0.39, 1.3, 5.6 * s + z, 0.04, 2.6, 0.08, grey, 0, 'k'); pitched(S, [0.45, 5.6 * s], [0, 5.6 * s], 1.15, 3.2, 3.8, grey, CUT); });
  // Hall on the roof: glass, and a white plane with a wooden underside that rises toward the street.
  const a = r[face], b = r[(face + 1) % r.length], m = (a[1] + b[1]) / 2, W = Math.abs(a[1] - b[1]) / 2 - 1.2, X = front - 1.6, L = 14;
  D.box(X - L / 2, H + 1.2, m, L, 2.6, W * 2, 0x46525a, M.WINDOW, 'b'); p.block([[X - L, m - W], [X, m - W], [X, m + W], [X - L, m + W]], H, H + 2.4); for (let i = 0; i <= 8; i++) D.box(X + 0.03, H + 1.2, m - W + (W * 2 * i) / 8, 0.1, 2.6, 0.08, dark);
  const R = W + 0.9, y0 = H + 2.5, y1 = H + 3.2; D.quad([X - L, y0, m + R], [X + 1.3, y1, m + R], [X + 1.3, y1, m - R], [X - L, y0, m - R], 0xd9d8d2, 0); D.quad([X - L, y0 - 0.12, m - R], [X + 1.3, y1 - 0.12, m - R], [X + 1.3, y1 - 0.12, m + R], [X - L, y0 - 0.12, m + R], 0xb08a4c, M.BOARDS); D.box(X + 1.3, y1 - 0.05, m, 0.06, 0.2, R * 2, 0xe4e2da);
}
/** The concrete house beside the gallery. */
export function andoHouse(k: Kit) {
  const RING: XZ[] = [[388.64, -998.29], [388.94, -992.05], [395.26, -992.35], [396.27, -971.48], [390.21, -971.19], [391.15, -951.74], [404.63, -952.39], [403.67, -972.22], [400.93, -972.09], [399.92, -992.97], [400.77, -993.0], [400.49, -998.87]];
  const p = k.at(394.5, -998.6, Q - 0.05, 7.2), r = mine(p, RING), D = p.draw, con = 0xa7a6a2, seam = 0x94938f, H = 9; mass(p, r, H, con, CUT, 0x9d9c97);
  each(p, r, (S, l, i) => { if (l < 3) return; for (let j = 1, n = Math.round(l / 1.8); j < n; j++) S.quad([0.015, -0.5, -l / 2 + (l * j) / n + 0.015], [0.015, -0.5, -l / 2 + (l * j) / n - 0.015], [0.015, H, -l / 2 + (l * j) / n - 0.015], [0.015, H, -l / 2 + (l * j) / n + 0.015], seam); for (let y = 0.9; y < H; y += 0.9) S.quad([0.015, y - 0.012, l / 2], [0.015, y - 0.012, -l / 2], [0.015, y + 0.012, -l / 2], [0.015, y + 0.012, l / 2], seam); if (i === 11) { S.box(0.02, 6.6, 2.8, 0.06, 1.9, 1.6, 0x39444b, M.GLASS, 'k'); S.box(0.03, 1.2, -3.6, 0.08, 2.5, 1.2, 0x4a4d4f, 0, 'kb'); } });
  // The garden wall beside the walk, with a dark railing and evergreens before it.
  const z = r[0][1] + 0.4; D.box(-1, 1.6, z + 3.5, 0.3, 4, 7, con, CUT, 'b'); p.block([[-1.15, z], [-0.85, z], [-0.85, z + 7], [-1.15, z + 7]], -0.4, 3.6); const f = 5.2; railing(p, [[f, z + 7], [f, z - 2]], 1.5, 0x1f2224); railing(p, [[f, z - 4], [f, r[11][1] - 0.4]], 1.5, 0x1f2224);
  for (const [x, u, s] of [[2.4, z + 5, 1.2], [3.2, z + 2.6, 1], [2.2, z + 0.2, 1.1]]) { const y = p.under(x, u); D.ball(x, y + s * 0.6, u, s, s * 0.8, s * 1.1, 8, 0x3c5a38, M.FOLIAGE); }
}
