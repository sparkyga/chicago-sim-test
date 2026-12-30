import { M } from '../../game/art';
import { pane } from './lakeviewwest-flats';
import type { Game } from '../../game/game';
import { canopy } from '../exteriors/facade';
import { box, clearWall, group, write, type Kit } from '../exteriors/kit';
import { words } from '../exteriors/townhouses';

/** Signs and awnings on Clark Street north of Grace, on the houses that world/book/wrigleyville.ts describes (street camera, October 2022). */
function nuts(k: Kit) {
  const p = k.wall(-860.62, -3536.9, -868.3, -3549.9), D = p.draw, l = 15.1; k.cast = 60;
  D.box(0.08, 5.1, -l / 2 + 4.4, 0.16, 3.9, 5.2, 0x17181a, 0, 'k'); p.board(5, 3.7, (c, W, H) => { box(c, 0, 0, W, H, '#17181a'); for (const [t, y, w] of [['NUTS', 0.22, 0.8], ['ON', 0.5, 0.3], ['CLARK', 0.78, 0.86]] as const) write(c, t, W / 2, H * y, W * w, H * 0.29, '#f6f4ee', { weight: 900, lit: true }); }, 0.17, 5.1, -l / 2 + 4.4, { px: 64 });
  canopy(p, 0.05, 0, l - 0.3, 2.7, 0.85, 1.05, 0x1b1c1e, 0.42); words(p, 'CARAMEL CORN   CHOCOLATE   DRIED FRUIT   GIFTS', 1.12, 2.5, 0, 11, 0.3, '#f6f4ee', '#1b1c1e', { weight: 700 });
  D.beam([0, 6.9, 2.6], [1.2, 6.9, 2.6], 0.06, 0x23262a); D.box(0.7, 5.1, 2.6, 0.8, 3.4, 0.24, 0x17181a); for (const s of [1, -1]) p.board(0.7, 3.2, (c, W, H) => { box(c, 0, 0, W, H, '#17181a'); 'NUTS'.split('').forEach((t, i) => write(c, t, W / 2, H * (0.16 + i * 0.225), W * 0.8, H * 0.19, '#f6f4ee', { weight: 900, lit: true })); }, 0.7, 5.1, 2.6 + s * 0.13, { a: (-s * Math.PI) / 2, key: 'nuts', px: 80 });
  for (const [z, t] of [[5.6, 'CASHEWS'], [0.6, 'PECANS'], [-4.6, 'POPCORN']] as const) words(p, t, 0.1, 1.9, z, 1.6, 0.5, '#f2d23c', '#17181a');
}
function grocery(k: Kit) {
  const p = k.wall(-837.16, -3497.69, -840.77, -3503.82), D = p.draw; canopy(p, 0.05, 0.3, 6.2, 2.75, 0.95, 1.25, 0x1f62b8, 0.34, 0x1a549e); p.board(5.4, 0.86, (c, W, H) => { box(c, 0, 0, W, H, '#1f62b8'); write(c, 'FOOD AND LIQUOR', W / 2, H * 0.36, W * 0.9, H * 0.52, '#ffffff'); write(c, 'ICE CREAM   MILK   PHONE CARDS', W / 2, H * 0.82, W * 0.86, H * 0.22, '#ffffff', { weight: 700 }); }, 0.72, 3.24, 0.3, { lean: 0.92, px: 90 });
  D.beam([0, 6, -2.9], [1.4, 6, -2.9], 0.06, 0x23262a); D.box(0.8, 5.1, -2.9, 1.1, 1.7, 0.24, 0x26324a); for (const s of [1, -1]) p.board(1, 1.6, (c, W, H) => { box(c, 0, 0, W, H, '#26324a'); for (const [t, y] of [['FOOD', 0.2], ['AND', 0.42], ['LIQUOR', 0.64], ['OPEN LATE', 0.86]] as const) write(c, t, W / 2, H * y, W * 0.84, H * 0.18, '#ffffff', { lit: true }); }, 0.8, 5.1, -2.9 + s * 0.13, { a: (-s * Math.PI) / 2, key: 'liq', px: 90 });
}
function cleaners(k: Kit) {
  const p = k.wall(-792.23, -3421.62, -800.36, -3435.28), D = p.draw; D.box(0.1, 3.4, 2.4, 0.2, 0.95, 10.4, 0xe9ecf0, 0, 'k'); words(p, 'WRIGLEYVIEW CLEANERS', 0.21, 3.5, 2.4, 9.4, 0.56, '#24489a', '#e9ecf0'); words(p, 'LEATHER   COMFORTERS   WEDDING GOWNS   ALTERATIONS', 0.21, 3.06, 2.4, 9, 0.2, '#24489a', '#e9ecf0', { weight: 700 }); D.box(0.06, 0.35, 2.4, 0.14, 0.9, 10.4, 0xe3cf8f, 0, 'k');
  // The shop for shirts at the corner: dark glass with blue posters, an oval sign; over it the round corner with three windows a floor between strips of stone (street photo of 2022).
  D.box(0.08, 1.75, -5.4, 0.16, 3.4, 4.9, 0x1b1d20, 0, 'k'); for (const [z, w] of [[-3.8, 1.5], [-5.4, 1.5], [-7, 1.5]]) D.quad([0.18, 0.35, z + w / 2], [0.18, 0.35, z - w / 2], [0.18, 2.9, z - w / 2], [0.18, 2.9, z + w / 2], 0x3a4850, M.WINDOW); p.board(1.4, 2.1, (c, w, h) => { box(c, 0, 0, w, h, '#2f8fc8'); ['YOUR', 'NEIGHBOR’S', 'FAVORITE', 'SHIRT', 'SHOP'].forEach((t, i) => write(c, t, w / 2, h * (0.14 + i * 0.18), w * 0.84, h * 0.13, '#f2f6f8', { weight: 800 })); }, 0.2, 1.65, -3.8, { px: 80 });
  p.board(1.7, 1.05, (c, w, h) => { c.clearRect(0, 0, w, h); for (const [k, q] of [[1, '#23468c'], [0.88, '#eef1f2']] as const) { c.fillStyle = q; c.beginPath(); c.ellipse(w / 2, h / 2, (w / 2 - 1) * k, (h / 2 - 1) * k, 0, 0, 7); c.fill(); } write(c, 'SHIRTS', w / 2, h * 0.42, w * 0.6, h * 0.3, '#23468c', { weight: 800 }); write(c, 'THAT SAY IT', w / 2, h * 0.68, w * 0.5, h * 0.15, '#23468c', { weight: 700 }); }, 0.5, 3.95, -7, { cut: true, px: 100 });
  const q = p.local(-799.7, 0, -3434.5), S = p.frame(q[0], 0, q[2]).draw, N = 9, R = 1.75, at = (i: number, e = 0): [number, number] => { const t = 0.35 * Math.PI - (i / N) * Math.PI * 1.05; return [Math.cos(t) * (R + e), Math.sin(t) * (R + e)]; };
  for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1), side = (y0: number, y1: number, e: number, c: number, m = 0) => { const u = at(i, e), v = at(i + 1, e); S.quad([u[0], y0, u[1]], [v[0], y0, v[1]], [v[0], y1, v[1]], [u[0], y1, u[1]], c, m); }; side(3.9, 10.75, 0, 0xab6146, M.BRICK); side(3.7, 4.1, 0.1, 0xd8cdb4); side(7.0, 7.25, 0.06, 0xd8cdb4); side(10.4, 10.85, 0.14, 0xd8cdb4); if (i % 3 === 1) for (const y of [4.9, 8]) pane(S, a, b, y, 1.7, 0xe9e6dc, i + y); S.tri([0, 3.7, 0], [b[0], 3.7, b[1]], [a[0], 3.7, a[1]], 0xd8cdb4); S.tri([0, 10.8, 0], [a[0], 10.8, a[1]], [b[0], 10.8, b[1]], 0x8d8880); } p.frame();
}
export function clark38(g: Game) {
  for (const w of [[-860.62, -3536.9, -868.3, -3549.9], [-837.16, -3497.69, -840.77, -3503.82], [-792.23, -3421.62, -800.36, -3435.28]] as const) clearWall(g, w[0], w[1], w[2], w[3], 6, { furniture: false });
  group(g, 'w:clark38', -838, -3490, 170, nuts, grocery, cleaners);
}
