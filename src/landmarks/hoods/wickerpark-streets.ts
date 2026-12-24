import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { cross, type XZ } from '../exteriors/roofs';
import { house, rnd, words } from '../exteriors/townhouses';

/** Banks, the bath house and others on the streets around the park, after photographs. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS;
const sheet = (S: Shape, x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);
/** Round opening of glass under stones; springs at y. */
function arched(S: Shape, x: number, foot: number, y: number, z: number, r: number, c: number, t = 0.35, lit = false) {
  const n = 10, P = (i: number, e: number, d: number) => { const a = (Math.PI * i) / n; return [x + d, y + Math.sin(a) * e, z + Math.cos(a) * e]; }; win(S, x, foot, z, r * 2, y - foot, { cols: 3, rows: Math.max(2, Math.round((y - foot) / 1.1)), frame: 0x2a2c2e, sill: false, lit, bar: 0.08 });
  for (let i = 0; i < n; i++) { S.quad([x + 0.03, y, z], [x + 0.03, y, z], P(i + 1, r, 0.03), P(i, r, 0.03), 0x2c353b, lit ? M.WINDOW : M.GLASS); S.quad(P(i, r, 0.18), P(i, r + t, 0.18), P(i + 1, r + t, 0.18), P(i + 1, r, 0.18), c, CUT); S.quad(P(i, r + t, 0.18), P(i, r + t, 0), P(i + 1, r + t, 0), P(i + 1, r + t, 0.18), c, CUT); }
  for (const u of [-0.33, 0.33]) S.quad([x + 0.05, y, z + u * r + 0.04], [x + 0.05, y, z + u * r - 0.04], [x + 0.05, y + r * 0.92, z + u * r - 0.04], [x + 0.05, y + r * 0.92, z + u * r + 0.04], 0x2a2c2e); S.box(x + 0.05, y, z, 0.1, 0.14, r * 2, 0x2a2c2e, 0, 'k');
}
/** Flat pier with a leafy capital. */
const pilaster = (S: Shape, z: number, w: number, y0: number, y1: number, c: number, d = 0.28) => { S.box(d / 2, (y0 + y1) / 2, z, d, y1 - y0, w, c, CUT, 'ktb'); S.box(d / 2, y0 + 0.2, z, d + 0.16, 0.4, w + 0.18, c, CUT, 'k'); for (const [e, h] of [[0.06, 0.85], [0.16, 0.45], [0.26, 0.12]]) S.box(d / 2 + 0.03, y1 - h, z, d + e, 0.3, w + e * 1.4, c, CUT, 'k'); for (const s of [1, -1]) S.disc(d + 0.17, y1 - 0.3, z + s * w * 0.42, 0.15, 7, 0xa9a08e); };

/** The Noel State Bank, 1919, at the head of Damen, North and Milwaukee: white terra cotta, tall windows between Corinthian piers, and a round corner toward the crossing. */
export function noel(k: Kit) {
  const c: XZ = [-2294, 1035.8], r = 4.5, W = 0xe3ddcf, arc = Array.from({ length: 7 }, (_, i): XZ => { const a = (131 - (131 * i) / 6) * Math.PI / 180; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; }), ring: XZ[] = [[-2327, 1013.1], ...arc, [-2290.3, 1006.3], [-2306.3, 990.4]];
  house(k, { ring, y: k.ground(-2292, 1044), h: 12.8, wall: W, side: 0x9b7d68, to: [[-0.656, 0.755], [0.3, 1], [1, 0.3], [1, 0]], parapet: 1, coping: 0xd9d2c2 }, (S, l, i, p) => {
    sheet(S, 0, -l / 2, l / 2, -0.8, 12.8, W, M.TILE); S.box(0.1, 0.3, 0, 0.3, 1.5, l + 0.1, 0xc6bfae, CUT, 'k'); S.box(0.1, 2.9, 0, 0.26, 0.24, l + 0.08, W, CUT, 'k');
    // Architrave, frieze, teeth and the great cornice; the attic over it.
    S.box(0.1, 9.75, 0, 0.32, 0.3, l + 0.14, W, CUT, 'k'); const n = Math.max(2, Math.round(l / 0.7)); for (let j = 0; j < n; j++) S.box(0.3, 10.75, -l / 2 + (l * (j + 0.5)) / n, 0.5, 0.2, 0.28, W, 0, 'k'); S.box(0.42, 11.02, 0, 0.98, 0.3, l + 0.42, W, CUT); S.box(0.36, 11.26, 0, 0.8, 0.2, l + 0.34, 0xf0ebdf, CUT); S.box(0.08, 12.7, 0, 0.36, 0.22, l + 0.1, 0xf0ebdf, CUT);
    if (l > 20) { const m = Math.round(l / 4.4), s = l / m; for (let j = 0; j <= m; j++) pilaster(S, -l / 2 + Math.min(Math.max(s * j, 0.55), l - 0.55), 0.95, 0.9, 9.6, W); for (let j = 0; j < m; j++) { const z = -l / 2 + s * (j + 0.5); win(S, 0.02, 3.6, z, s - 1.9, 5.4, { cols: 4, rows: 7, frame: 0x24272a, trim: W, lit: true, bar: 0.07 }); win(S, 0.02, 1.35, z, 1, 1.1, { cols: 1, rows: 1, frame: 0x24272a, trim: W }); } words(p, i === 0 ? 'NOEL STATE BANK' : 'NOEL STATE BANK · ERECTED 1919', 0.05, 10.25, 0, 11, 0.5, '#8f8775', '#e3ddcf', { weight: 700 }); }
    else { if (i % 2 === 1) pilaster(S, 0, 0.8, 0.9, 9.6, W); else { win(S, 0.02, 7, 0, 0.9, 1.2, { cols: 1, rows: 2, frame: 0x24272a, trim: W }); if (i === 4) { S.box(0.06, 1.3, 0, 0.1, 2.9, 1.3, 0x4d4a42, 0, 'kb'); S.box(0.1, 1.2, 0, 0.06, 2.3, 0.05, 0x24272a, 0, 'k'); } } }
  });
}

/** Home Bank and Trust, 1926, Karl Vitzthum: limestone, five arches on Ashland with a tall one in the middle, piers three storeys high under a deep cornice. */
export function homeBank(k: Kit) {
  const S0 = 0xbdb5a5, ring: XZ[] = [[-1508.7, 1804.7], [-1508.5, 1835], [-1471, 1833.8], [-1470.9, 1806.4], [-1489.4, 1804.6]];
  const { p } = house(k, { ring, y: k.ground(-1467, 1820), h: 25.6, wall: S0, side: 0xa8967e, to: [[1, 0], [0, 1]], parapet: 1.2, coping: 0xcac2b2 }, (S, l, i, p) => {
    sheet(S, 0, -l / 2, l / 2, -0.8, 25.6, S0, M.STONE); S.box(0.1, 0.4, 0, 0.3, 1.6, l + 0.2, 0x9c9486, CUT, 'k'); const ash = i === 2, n = 11, s = (l - 3) / n;
    if (ash) { arched(S, 0.04, 0.6, 8.2, 0, 2.5, 0xcac2b2, 0.6, true); S.box(0.3, 11.2, 0, 0.7, 0.8, 1.6, 0xcac2b2, CUT); S.disc(0.12, 8.7, 0, 0.8, 16, 0xe9e4d4, M.LAMP); for (const z of [-10.8, -6, 6, 10.8]) { arched(S, 0.04, 0.6, 4.6, z, 1.55, 0xcac2b2, 0.4, z > 0); S.box(0.06, 7.1, z, 0.12, 0.8, 3.4, 0xa79f8f, CUT, 'k'); for (const u of [-0.9, 0.9]) S.ball(0.1, 7.1, z + u, 0.18, 0.4, 0.62, 6, 0xc9c1b0, CUT); } S.box(0.6, 3, 0, 1.3, 0.2, 4.4, 0x2a2c2e); }
    else for (let j = 0; j < 6; j++) arched(S, 0.04, 0.6, 4.6, -l / 2 + 4 + (j * (l - 8)) / 5, 1.55, 0xcac2b2, 0.4, j % 2 > 0);
    S.box(0.1, 8, 0, 0.26, 0.24, l + 0.1, 0xcac2b2, CUT, 'k'); for (let j = 0; j < n; j++) { const z = -l / 2 + 1.5 + s * (j + 0.5); if (!(ash && Math.abs(z) < 3.4)) win(S, 0.02, 8.6, z, s * 0.56, 1.9, { cols: 2, rows: 2, frame: 0x2a2c2e, trim: S0, lit: rnd(j + i) > 0.6 }); for (let f = 0; f < 3; f++) { sheet(S, 0.04, z - s * 0.36, z + s * 0.36, 12.6 + f * 3.6, 13.5 + f * 3.6, 0x45484a); win(S, 0.02, 13.5 + f * 3.6, z, s * 0.7, 2.5, { cols: 2, rows: 1, frame: 0x2a2c2e, sill: false, lit: rnd(j * 3 + f * 7 + i) > 0.6 }); } }
    S.box(0.24, 11.9, 0, 0.6, 0.36, l + 0.6, 0xcac2b2, CUT); S.box(0.12, 11.5, 0, 0.3, 0.5, l + 0.2, 0xa79f8f, CUT, 'k'); for (let j = 0; j <= n; j++) pilaster(S, -l / 2 + 1.5 + s * j, 0.62, 12.2, 23.2, 0xc6bead, 0.22);
    S.box(0.1, 23.6, 0, 0.3, 0.7, l + 0.2, S0, CUT, 'k'); for (let j = 0; j < 34; j++) S.box(0.3, 24.15, -l / 2 + (l * (j + 0.5)) / 34, 0.5, 0.24, 0.4, 0xcac2b2, 0, 'k'); S.box(0.45, 24.45, 0, 1.1, 0.36, l + 0.9, 0xcac2b2, CUT); if (ash) words(p, 'HOME BANK AND TRUST COMPANY', 0.27, 23.6, 0, 13, 0.46, '#6f685a', '#bdb5a5', { weight: 700 });
  });
  p.box(-13, 26, -2, 8, 3.6, 9, 0xa8967e, B, 'b');
}

/** The bath house on Division, 1907: a stone front of five bays, arches above, two doors under round orange awnings. */
export function baths(k: Kit) {
  const p = k.wall(-2123.5, 1848.1, -2108.9, 1847.8), D = p.draw, S = 0xb9b2a2, L = 0xcdc6b6, O = 0xd9622b, l = 14.6, s = 2.8, zs = [-2, -1, 0, 1, 2].map((i) => i * s); p.frame(0.12, 0, 0);
  D.box(0, 5.2, 0, 0.24, 11.6, l, S, CUT, 'kb'); D.box(0.1, 0.1, 0, 0.34, 1.1, l + 0.1, 0xa39c8d, CUT, 'k'); for (const y of [4.75, 5.15]) D.box(0.16, y, 0, 0.4, 0.2, l + 0.2, L, CUT, 'k'); for (let y = 1.3; y < 4.5; y += 0.55) D.box(0.125, y, 0, 0.02, 0.05, l, 0x968f80, 0, 'k');
  zs.forEach((z, i) => { arched(D, 0.13, 6, 7.4, z, 0.92, L, 0.22, i % 2 > 0); if (i % 2) return; win(D, 0.13, 1.5, z, 1.5, 2.6, { cols: 2, rows: 1, frame: 0x3a3632, trim: L, lit: i > 1 }); D.box(0.16, 0.55, z, 0.06, 0.75, 1.5, 0x9fb0b0, G, 'k'); });
  for (const z of [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => (i + 0.5) * s * 0.98)) if (Math.abs(z) < 7.2) D.box(0.18, 7, z, 0.2, 3.2, 0.4, L, CUT, 'k'); D.box(0.2, 8.75, 0, 0.46, 0.24, l + 0.2, L, CUT, 'k'); for (let i = 0; i < 26; i++) D.box(0.34, 9.45, -l / 2 + (l * (i + 0.5)) / 26, 0.34, 0.18, 0.26, L, 0, 'k'); D.box(0.42, 9.72, 0, 0.86, 0.3, l + 0.7, L, CUT); D.box(0.02, 10.4, 0, 0.36, 1.3, l + 0.1, S, CUT); for (const z of [-7, -3.4, 3.4, 7]) D.box(0.08, 10.55, z, 0.5, 1.7, 0.7, S, CUT); D.box(0.04, 11.05, 0, 0.44, 0.16, l + 0.2, L, CUT); words(p, 'RUSSIAN BATHS', 0.14, 9.1, 0, 6, 0.44, '#7d7565', '#b9b2a2', { weight: 700 });
  for (const z of [-s, s]) { D.box(0.15, 1.7, z, 0.08, 3.4, 1.6, 0x2b2522, 0, 'kb'); for (const e of [-0.36, 0.36]) D.box(0.21, 1.6, z + e, 0.05, 2.1, 0.55, 0x3a464c, M.WINDOW, 'k'); D.box(0.7, 0.1, z, 1.2, 0.5, 2, 0xa39c8d, CUT, 'b');
    const n = 7, P = (i: number, x: number, e: number) => { const a = (Math.PI * i) / n; return [x, 3.2 + Math.sin(a) * 1.05 * e, z + Math.cos(a) * 1.15 * e]; }, T = p.thin; for (let i = 0; i < n; i++) { T.quad(P(i, 0.12, 1), P(i, 1.15, 0.92), P(i + 1, 1.15, 0.92), P(i + 1, 0.12, 1), O, M.FABRIC); T.quad([1.45, 3.2, z], [1.45, 3.2, z], P(i + 1, 1.15, 0.92), P(i, 1.15, 0.92), O, M.FABRIC); } T.quad([1.3, 2.9, z + 1.06], [1.3, 2.9, z - 1.06], [1.3, 3.2, z - 1.06], [1.3, 3.2, z + 1.06], O, M.FABRIC); p.board(1.9, 0.24, (c, w, h) => { box(c, 0, 0, w, h, '#d9622b'); write(c, 'CHICAGO BATH HOUSE', w / 2, h / 2, w * 0.92, h * 0.6, '#fff3e0'); }, 1.32, 3.05, z, { on: true, px: 64, key: 'baths' }); }
  p.frame();
}

/** St. Aloysius, after photos of 2008: walls of brown brick without a window, framed in pale stone, the name and a slim cross on them, a shrine with flowers toward Claremont. The doors on
 *  Le Moyne are a guess. */
export function aloysius(k: Kit) {
  const BR = 0x8f8072, L = 0xd2cabb, blank = (ax: number, az: number, bx: number, bz: number) => { const p = k.wall(ax, az, bx, bz), l = Math.hypot(bx - ax, bz - az), D = p.draw; D.box(0.06, 3.3, 0, 0.28, 7.6, l + 0.2, BR, B, 'kb'); D.box(0.1, 7, 0, 0.46, 0.5, l + 0.5, L, CUT); D.box(0.12, 0.1, 0, 0.42, 0.9, l + 0.4, L, CUT, 'k'); for (const s of [1, -1]) D.box(0.1, 3.4, s * (l / 2 - 0.1), 0.42, 7, 0.5, L, CUT, 'kb'); return p; };
  blank(-2912.36, 1234.51, -2962.2, 1235.63); // toward the alley
  { const p = blank(-2961.66, 1244.02, -2961.48, 1260.48), D = p.draw; p.frame(0.22, 0, 0); D.box(0.12, 4.1, -6.4, 0.1, 4, 0.16, 0xd8d6cf, G); D.box(0.12, 4.9, -6.4, 0.1, 0.16, 1.5, 0xd8d6cf, G); p.board(6.6, 0.6, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'ST. ALOYSIUS CHURCH', w / 2, h / 2, w * 0.98, h * 0.8, '#ece9e0', { weight: 700 }); }, 0.05, 3.3, -1.6, { on: true, cut: true, px: 60 }); p.frame(); }
  blank(-2894.27, 1259.19, -2894.83, 1234.79);
  { const p = blank(-2961.48, 1260.48, -2911.79, 1259.5), D = p.draw; p.frame(0.22, 0, 0); D.box(0.9, 3.5, 0, 1.9, 0.3, 9, L, CUT); for (const z of [-4, 4]) p.column(1.6, z, -0.2, 3.4, 0.16, L, CUT, 8); win(D, 0.02, 0, 0, 6.4, 3, { cols: 6, rows: 1, frame: 0x7a5a30, sill: false, lit: true, bar: 0.1 }); for (let i = 0; i < 7; i++) sheet(D, 0.03, -3 + i * 1 - 0.32, -3 + i * 1 + 0.32, 4, 6.4, [0x2b435d, 0x522329, 0x28443b, 0x604b24][i % 4], M.TAIL); cross(D, 0.5, 0, 7.1, 2.4, 0xd8d6cf, G, Math.PI / 2); p.frame(); }
  { const p = k.at(-2968.4, 1240.4, Math.PI), D = p.draw; p.box(-0.4, 1.7, 0, 0.3, 3.9, 3.6, L, CUT, 'b'); D.box(0.1, 3.75, 0, 1.6, 0.24, 4.6, 0x4d4a45); for (let i = 0; i < 7; i++) D.box(-0.2, 1.9, -1.5 + i * 0.5, 0.1, 3.4, 0.1, 0xb9b1a1, 0, 'k'); D.box(0.4, 0.35, 0, 0.5, 0.9, 0.5, L, CUT, 'b'); D.cyl(0.4, 0, 0.8, 1.9, 0.24, 0.15, 8, 0xe3dccb); D.ball(0.4, 2.05, 0, 0.13, 0.16, 0.13, 7, 0xe3dccb); for (let i = 0; i < 9; i++) D.ball(1 + (i % 2) * 0.35, 0.18, -1.6 + i * 0.4, 0.24, 0.22, 0.24, 5, [0xb8443c, 0x4f7040, 0xd9d2c2][i % 3], M.FOLIAGE); for (const z of [-1.7, 1.7]) { p.box(2.8, 0.2, z, 1.6, 0.7, 1.3, L, CUT, 'b'); D.cyl(2.8, z, 0.5, 2.1, 0.55, 0.05, 8, 0x3f5f38, M.FOLIAGE); } }
}
/** For walls that show flat glass blocks, such as those of the inn at Wood Street. */
export function phyllis(k: Kit) {
  const block_ = (p: Place, l: number) => { const D = p.draw; p.frame(0.1, 0, 0); D.box(0.03, 0.55, 0, 0.16, 1.5, l, 0xc3b8a2, CUT, 'k'); sheet(D, 0.05, -l / 2 + 0.3, l / 2 - 0.3, 1.3, 3.6, 0x8fa7ac, G); const n = Math.round(l / 0.32); for (let i = 1; i < n; i++) sheet(D, 0.065, -l / 2 + 0.3 + (i * (l - 0.6)) / n - 0.018, -l / 2 + 0.3 + (i * (l - 0.6)) / n + 0.018, 1.3, 3.6, 0xc9d2d2); for (let y = 1.6; y < 3.5; y += 0.32) sheet(D, 0.065, -l / 2 + 0.3, l / 2 - 0.3, y, y + 0.036, 0xc9d2d2); D.box(0.06, 3.75, 0, 0.24, 0.3, l + 0.1, 0xc3b8a2, CUT, 'k'); for (const s of [1, -1]) D.box(0.06, 2, s * (l / 2 - 0.15), 0.22, 3.6, 0.34, 0xc3b8a2, CUT, 'kb'); };
  { const p = k.wall(-1875.1, 1843.3, -1867.9, 1843.2), D = p.draw; block_(p, 7.2); D.box(0.16, 1.1, 2.4, 0.1, 2.6, 1, 0xe5e2d8, 0, 'kb'); D.box(0.12, 2.3, -0.6, 0.12, 1.6, 2.6, 0x3a3632, 0, 'k'); p.board(2.3, 1.35, (c, w, h) => { box(c, 0, 0, w, h, '#17181c'); write(c, "PHYLLIS'", w * 0.4, h * 0.3, w * 0.6, h * 0.3, '#ff5a4a', { lit: true, italic: true }); write(c, 'MUSICAL INN', w * 0.52, h * 0.66, w * 0.82, h * 0.26, '#8fd0e8', { lit: true }); }, 0.2, 2.3, -0.6, { on: true, px: 64 }); D.box(0.9, 4.4, -3, 1.6, 0.06, 0.06, 0x2a2c2e); D.box(0.9, 3.7, -3, 1.1, 1.2, 0.3, 0xece8da); for (const s of [1, -1]) p.board(1, 1.1, (c, w, h) => { box(c, 0, 0, w, h, '#ece8da'); write(c, 'COLD', w / 2, h * 0.34, w * 0.8, h * 0.26, '#24408a', { lit: true }); write(c, 'BEER', w / 2, h * 0.68, w * 0.8, h * 0.26, '#c0362c', { lit: true }); }, 0.9, 3.7, -3 + s * 0.17, { on: true, a: (-s * Math.PI) / 2, px: 60, key: 'coldbeer' }); p.frame(); }
}
