import { M } from '../../game/art';
import { glaze, win } from '../exteriors/facade';
import { write, type Kit } from '../exteriors/kit';
import * as P from './parts';

const CUT = M.CONCRETE, B = M.BRICK;
/** Engine Company 22 on Armitage Avenue, after a photo: three wide red doors between brick piers, orange letters over them, a lower wing toward Larrabee Street, two flagpoles at the corner. */
export function engine22(k: Kit) {
  k.cast = 90; const BR = 0x86493c, RED = 0xc42a1c, DARK = 0x5d352c, ST = 0xc9bda3;
  { const p = k.wall(502.2, 208.95, 487.5, 209.15), S = p.draw, l = 14.7, H = 6.3; S.quad([0.05, -0.4, l / 2], [0.05, -0.4, -l / 2], [0.05, H, -l / 2], [0.05, H, l / 2], BR, B); S.box(0.1, H + 0.05, 0, 0.4, 0.16, l + 0.1, 0x8e8a82, 0, 'k');
    for (const z of [4.65, 0, -4.65]) { S.quad([0.09, 0, z + 2.02], [0.09, 0, z - 2.02], [0.09, 4.6, z - 2.02], [0.09, 4.6, z + 2.02], RED); for (let i = 1; i < 9; i++) S.box(0.1, i * 0.51, z, 0.03, 0.035, 4, 0x8f1f15, 0, 'k'); for (const y of [1.55, 2.08]) for (const u of [-1.35, -0.45, 0.45, 1.35]) S.box(0.11, y, z + u, 0.03, 0.26, 0.62, 0x20272a, M.WINDOW, 'k'); S.box(0.1, 4.68, z, 0.1, 0.14, 4.2, DARK, 0, 'k'); }
    for (const z of [7.05, 2.32, -2.32, -7.05]) S.box(0.16, 2.4, z, 0.32, 5, 0.5, DARK, B, 'k'); for (const z of [7, -7]) S.box(0.9, 0.45, z, 0.16, 1, 0.16, 0xe0b52e);
    p.board(9.6, 0.52, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'CHICAGO  FIRE  DEPARTMENT', w / 2, h / 2, w * 0.98, h * 0.84, '#ff8a4a'); }, 0.12, 5.5, 0, { cut: true, key: 'cfd' }); }
  { const p = k.wall(509.9, 209.9, 502.2, 210), S = p.draw, l = 7.7, H = 3.7; p.box(0.95, H / 2 - 0.2, 0, 1.9, H + 0.4, l, BR, B, 'kb'); S.box(0.95, H + 0.06, 0, 2.1, 0.16, l + 0.2, 0x8e8a82, 0); S.box(1.93, 1.95, 0.3, 0.1, 0.16, 6.2, ST, CUT, 'k'); for (let i = 0; i < 4; i++) win(S, 1.92, 2.05, 2.55 - i * 1.5, 1.35, 0.75, { cols: 1, rows: 1, frame: 0x3a3632, sill: false, lit: i % 2 === 0 });
    S.box(3.3, 0.35, -1.6, 1.5, 0.8, 3, 0xb7b0a2, CUT, 'b'); p.block([[2.55, -3.1], [4.05, -3.1], [4.05, -0.1], [2.55, -0.1]], -0.2, 0.75); for (let i = 0; i < 7; i++) S.ball(3.3 + (i % 2) * 0.3 - 0.15, 1.05 + (i % 3) * 0.16, -2.7 + i * 0.37, 0.45, 0.5, 0.45, 6, [0x5f7a3f, 0x6f4a4a, 0x7f8f4a][i % 3], M.FOLIAGE); }
  P.flagpole(k.at(512.6, 206.6), { h: 9 }); P.flagpole(k.at(514, 209), { h: 9, flag: 'city' });
}
/** Near North Branch Library on Division Street, after photos: the entrance stands higher than the rest, a round window in a ring of sandstone over a door of blue bars. */
export function nearnorthlib(k: Kit) {
  k.cast = 90; const G = 0x9a948b, ST = 0xcbbda4, BLUE = 0x3f6f9a, ink = '#262a2c', H = 5.6;
  const bays = (ax: number, az: number, bx: number, bz: number, letters: number | null) => { const p = k.wall(ax, az, bx, bz), S = p.draw, l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 4.3); S.quad([0.05, -0.4, l / 2], [0.05, -0.4, -l / 2], [0.05, H, -l / 2], [0.05, H, l / 2], G, M.HEWN);
    S.box(0.14, H - 0.05, 0, 0.32, 0.5, l + 0.2, ST, CUT, 'k'); S.box(0.1, H - 0.4, 0, 0.14, 0.2, l, BLUE, 0, 'k'); S.box(0.1, 2.75, 0, 0.18, 0.34, l, ST, CUT, 'k'); S.box(0.08, 4.05, 0, 0.12, 0.18, l, ST, CUT, 'k'); for (let i = 0; i <= n; i++) { const z = -l / 2 + (l * i) / n; S.box(0.12, 1.2, z, 0.24, 2.9, 0.62, ST, CUT, 'k'); if (i < n) { S.box(0.22, 3.35, z + l / n / 2, 0.24, 0.24, 0.24, 0x33383a); S.ball(0.36, 3.35, z + l / n / 2, 0.1, 0.12, 0.12, 6, 0xffe9bd, M.LAMP); } }
    if (letters !== null) { p.board(8.4, 0.72, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'CHICAGO PUBLIC LIBRARY', w / 2, h * 0.36, w * 0.99, h * 0.62, ink); write(c, 'NEAR NORTH BRANCH', w * 0.62, h * 0.86, w * 0.5, h * 0.26, ink); }, 0.12, 4.62, letters, { cut: true, key: 'libwall' }); } };
  bays(1096.2, 1779.7, 1118, 1779.15, null); bays(1095.5, 1744.3, 1096.2, 1779.7, -6); bays(1131.5, 1778.8, 1130.8, 1743.5, 6);
  const p = k.wall(1118, 1779.15, 1131.5, 1778.8), S = p.draw, l = 13.5, T = 7.6, d = 0.7; p.block([[-6, -l / 2], [d, -l / 2], [d, l / 2], [-6, l / 2]], 2.9, T); for (const s of [1, -1]) p.block([[0, s * 2.7], [d, s * 2.7], [d, (s * l) / 2], [0, (s * l) / 2]], -0.4, 3);
  S.box(d / 2 - 3, (T + 3) / 2, 0, d + 6, T - 3, l, G, M.HEWN, 'b'); for (const s of [1, -1]) S.box(d / 2, 1.3, s * (2.7 + (l / 2 - 2.7) / 2), d, 3.4, l / 2 - 2.7, G, M.HEWN, 'kb'); S.box(-2.6, T + 0.1, 0, 7.4, 0.5, l + 0.5, ST, CUT); S.box(d + 0.04, T - 0.32, 0, 0.12, 0.22, l, BLUE, 0, 'k'); S.box(d + 0.05, 3.1, 0, 0.2, 0.42, l, ST, CUT, 'k'); for (const s of [1, -1]) S.box(d + 0.06, 1.3, s * 3.05, 0.2, 3.4, 0.7, ST, CUT, 'k');
  glaze(S, 0.12, 0.05, 2.9, -2.68, 2.68, 8, 5, { glass: 0x2b3438, bar: BLUE, lit: 0.9 }); for (const z of [0, 1.34, -1.34]) S.box(0.2, 1.45, z, 0.1, 2.9, 0.12, BLUE, 0, 'k');
  for (const [r, c, x] of [[1.12, ST, 0.06], [0.82, BLUE, 0.09], [0.72, 0x222b30, 0.12]] as const) S.disc(d + x, 5.15, 0, r, 24, c, c === 0x222b30 ? M.WINDOW : 0);
  p.board(7, 0.52, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'CHICAGO PUBLIC LIBRARY', w / 2, h / 2, w * 0.99, h * 0.9, ink); }, d + 0.1, 6.72, 0, { cut: true, key: 'libname' }); p.board(3.4, 0.3, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'NEAR NORTH BRANCH', w / 2, h / 2, w * 0.98, h * 0.9, ink); }, d + 0.1, 3.62, 0, { cut: true, key: 'libbranch' });
  P.bikeRack(k.at(1114, 1781.4, -Math.PI / 2), { n: 4 });
}
