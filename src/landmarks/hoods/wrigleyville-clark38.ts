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
  canopy(p, 0.05, -5.4, 4.6, 2.75, 0.85, 0.95, 0x1f5a3c, 0.3); words(p, 'SANDWICHES', 1.02, 2.6, -5.4, 2.8, 0.24, '#f2d23c', '#1f5a3c');
}
export function clark38(g: Game) {
  for (const w of [[-860.62, -3536.9, -868.3, -3549.9], [-837.16, -3497.69, -840.77, -3503.82], [-792.23, -3421.62, -800.36, -3435.28]] as const) clearWall(g, w[0], w[1], w[2], w[3], 6, { furniture: false });
  group(g, 'w:clark38', -838, -3490, 170, nuts, grocery, cleaners);
}
