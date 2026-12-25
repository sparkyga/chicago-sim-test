import { M } from '../../game/art';
import { curtain, each, mine, volume } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';
import type { Shape } from '../../world/build/shape';
import { inset, type XZ } from '../exteriors/roofs';
import { inside } from './northcenter-shops';

export const OPTIMA: XZ[] = [[247.75, -2774.69], [248.28, -2756.22], [251.93, -2756.31], [252.86, -2729.96], [308.63, -2730.26], [308.12, -2737.43], [352.1, -2738.09], [315.45, -2819.29], [284.09, -2819.0], [284.47, -2775.54]];
/** Optima Lakeview, 3478 N Broadway, 2022: five storeys of bronze glass between piers of brown brick, a parapet of pierced brick, and two storeys of glass set back on top of them. */
export function optima(k: Kit) {
  const p = k.at(300, -2775, 0, 4.75), brown = 0x6f5c54, dark = 0x35302e, bronze = 0x6b5a4c, G = 4.7, T = 17.4, R = mine(p, OPTIMA), up = mine(p, inset(OPTIMA, 3.4)), top = mine(p, inset(OPTIMA, 3.7));
  volume(p, R, -0.6, T, brown, M.BRICK, { roof: 0x8b867c, parapet: 1.1 }); volume(p, up, T - 1.2, 23.6, dark, 0, { roof: 0x77726a, parapet: 0.4 }); volume(p, top.map(([x, z]): XZ => [x * 0.3 - 4, z * 0.3 + 2]), 23, 25.8, 0x4a4643, 0);
  each(p, R, (S, l, i) => {
    if (l < 5) return; const n = Math.max(1, Math.round(l / 8.4)), u = l / n, street = i === 5 || i === 6 || i === 3 || i === 9;
    // Ground floor: glass between dark posts, a thin roof over it on the streets.
    S.box(0.03, G / 2 - 0.1, 0, 0.1, G, l, dark, 0, 'k'); for (let j = 0; j < n; j++) curtain(S, 0.1, 0.4, G - 0.7, -l / 2 + u * j + 0.5, -l / 2 + u * (j + 1) - 0.5, street ? 3 : 1, 1, { seed: i * 9 + j, lit: street ? 0.8 : 0.3, glass: 0x3c4446, bar: dark });
    // Rooms for a vet, a maker of kitchens, plants and a cafe behind the glass on the streets, a pane at a time.
    if (street) for (let j = 0; j < n; j++) for (let e = 0; e < 3; e++) { const a = -l / 2 + u * j + 0.5, w = (u - 1) / 3; inside(p, (['art', 'blinds', 'plants', 'cafe'] as const)[(i + (j >> 1)) % 4], 0.115, 0.44, G - 0.74, a + w * e + 0.04, a + w * (e + 1) - 0.04, e); }
    S.box(street ? 0.6 : 0.12, G - 0.2, 0, street ? 1.2 : 0.24, 0.28, l, dark, 0, 'k');
    for (let j = 0; j < n; j++) {
      const z = -l / 2 + u * (j + 0.5), w = u * 0.68, deep = (j + i) % 3 === 1;
      curtain(S, 0.06, G + 0.25, T - 2.1, z - w / 2, z + w / 2, street ? 3 : 2, street ? 4 : 2, { seed: i * 7 + j, lit: 0.35, glass: 0x7a6248, bar: bronze });
      for (let f = 1; f < 4; f++) { const y = G + 0.25 + (f * (T - 2.35 - G)) / 4; S.box(0.14, y, z, 0.12, 0.42, w, 0x5a4a42, 0, 'k'); if (deep && street) { S.box(0.55, y + 0.05, z, 0.9, 0.16, w * 0.5, dark, 0, 'k'); S.box(1, y + 0.62, z, 0.04, 1, w * 0.5, 0x59636a, M.GLASS, 'k'); } }
    }
    // Pierced brick all along the edge: two rows of small dark holes, set like a weave.
    S.box(0.2, T - 1, 0, 0.4, 2, l + 0.4, 0x7a665c, M.BRICK, 'k'); const m = Math.round(l / 1.2); if (street) for (const r of [0, 1]) for (let j = 0; j < m; j++) { const z = -l / 2 + ((j + (r ? 0.75 : 0.25)) * l) / m, y = T - 1.5 + r * 0.66; S.quad([0.42, y, z + 0.27], [0.42, y, z - 0.27], [0.42, y + 0.38, z - 0.27], [0.42, y + 0.38, z + 0.27], 0x241f1d); }
  });
  each(p, up, (S, l, i) => { if (l < 4) return; curtain(S, 0.05, T - 0.2, 23.1, -l / 2 + 0.2, l / 2 - 0.2, Math.round(l / 3.8), 2, { seed: i, lit: 0.4, glass: 0x7a6650, bar: bronze }); S.box(0.25, 23.4, 0, 0.6, 0.5, l + 0.6, dark, 0, 'k'); S.box(0.1, 20.2, 0, 0.2, 0.36, l, dark, 0, 'k'); });
}

export const CLINIC: XZ[] = [[54.93, -2898.98], [57.19, -2837.84], [75.53, -2838.01], [76.2, -2839.0], [85.82, -2839.06], [84.52, -2870.41], [75.56, -2870.39], [75.06, -2899.48]];
/** Howard Brown Health, 3501 N Halsted, 2023, by Eckenhoff Saunders: a corner all of glass, then bays of glass in thick frames of brick in several browns, with a strip of coloured light between
 *  two of them, and a top floor that stands back behind a terrace. */
export function clinic(k: Kit) {
  const y = 4.56, p = k.at(68, -2868, 0, y), dark = 0x2c2f31, H = 16.4, R = mine(p, CLINIC), brick = [0x7d5f54, 0x8d675a, 0x73594f, 0x86665a], glow = [0xc23a48, 0xb9c24a, 0x3f86c4, 0x7a4aa8];
  volume(p, R, -0.6, H, 0x8f7a68, M.BRICK, { roof: 0x9a968c, parapet: 0.9 }); volume(p, mine(p, inset(CLINIC, 3.2)), H - 1, 20, 0x6d7174, M.CORRUGATED, { roof: 0x85827b });
  each(p, mine(p, inset(CLINIC, 3.2)), (S, l) => { if (l > 9) curtain(S, 0.05, H - 0.2, 19, -l / 2 + 1, l / 2 - 1, Math.round(l / 2), 1, { seed: 5, lit: 0.4, glass: 0x4b5c64, bar: dark }); S.box(0.3, 19.9, 0, 0.8, 0.3, l + 0.6, dark, 0, 'k'); });
  /** A glass box that hangs out over the sidewalk, from the third floor up, and glass set back a little below it. */
  const corner = (S: Shape, a: number, b: number, seed: number) => { const w = b - a, z = (a + b) / 2; curtain(S, 0.08, 0.3, 7.6, a, b, Math.round(w / 1.8), 3, { seed, lit: 0.85, glass: 0x4f5c58, bar: dark }); inside(p, 'plants', 0.09, 0.35, 2.7, a + 0.05, b - 0.05, seed % 3); S.box(0.5, (7.9 + H + 0.9) / 2, z, 1, H + 0.9 - 7.9, w, 0x37464d, 0, 'k'); curtain(S, 1.02, 8, H + 0.6, a, b, Math.round(w / 1.8), 5, { seed: seed + 1, lit: 0.45, glass: 0x4a6b80, bar: dark }); for (const v of [7.85, H + 0.8]) S.box(0.52, v, z, 1.14, 0.3, w + 0.1, dark, 0, 'k'); S.box(0.7, 3.9, z, 1.1, 0.16, w, dark, 0, 'k'); };
  /** Two storeys high and more: glass in a deep frame of brick over the shops. */
  const frame = (S: Shape, a: number, b: number, c: number, seed: number) => {
    const w = b - a, z = (a + b) / 2, d = 0.75; for (const s of [1, -1]) S.box(d / 2, (4.4 + H + 0.7) / 2, z + s * (w / 2 - 0.45), d, H + 0.7 - 4.4, 0.9, c, M.BRICK, 'k'); S.box(d / 2, H + 0.1, z, d, 1.2, w, c, M.BRICK, 'k'); S.box(d / 2, 4.9, z, d, 1, w, c, M.BRICK, 'k');
    curtain(S, 0.1, 5.4, H - 0.5, a + 0.9, b - 0.9, 5, 7, { seed, lit: 0.4, glass: 0x4d6674, bar: dark }); S.box(0.2, 9.4, z, 0.14, 0.4, w - 1.8, dark, 0, 'k'); S.box(0.05, 2.1, z, 0.1, 4.6, w, 0x4a4d4e, 0, 'k'); curtain(S, 0.12, 0.6, 3.7, a + 0.7, b - 0.7, 5, 1, { seed: seed + 3, lit: 0.9, glass: 0x5a655f, bar: dark }); inside(p, 'blinds', 0.132, 0.6 + 0.03, 3.7 - 0.03, a + 0.7, b - 0.7, 1);
  };
  each(p, R, (S, l, i) => {
    if (i === 0) { // Halsted: the crossing is at -z
      const a = -l / 2, g = 15; corner(S, a, a + g, 3); const n = 4, gap = 1.5, w = (l - g - gap * n) / n;
      for (let j = 0; j < n; j++) { const z = a + g + gap + j * (w + gap); frame(S, z, z + w, brick[j], 11 + j * 5); S.box(0.06, 8.4, z - gap / 2, 0.12, 16, gap, dark, 0, 'k'); S.box(0.14, 9.9, z - gap / 2, 0.06, 11.4, 0.5, glow[j], M.SIGN, 'k'); }
      p.board(4.6, 1.5, name, 1.12, H - 0.9, a + 3.2, { on: true, px: 50, key: 'hb' });
    } else if (i === 1) { corner(S, l / 2 - 11, l / 2, 6); frame(S, -l / 2 + 0.2, l / 2 - 12, brick[1], 41); p.board(4.6, 1.5, name, 1.12, H - 0.9, l / 2 - 3.2, { on: true, px: 50, key: 'hb' }); }
    else if (i === 3) frame(S, -l / 2 + 0.3, l / 2 - 0.3, brick[2], 51);
    else if (i === 7) { p.board(4.6, 1.5, (c, w, h) => { c.clearRect(0, 0, w, h); letters(c, w, h); }, 0.05, H - 2, -l / 2 + 4, { on: true, cut: true, px: 50 }); for (let j = 0; j < 4; j++) S.box(0.04, 4.2 + j * 3.4, 0, 0.08, 0.14, l, 0x7a6656, 0, 'k'); }
    else if (l > 8) for (let j = 0; j < Math.floor(l / 5); j++) curtain(S, 0.05, 5.4, 15, -l / 2 + 1.2 + j * 5, -l / 2 + 4.6 + j * 5, 2, 4, { seed: i * 5 + j, lit: 0.4, glass: 0x46545b, bar: dark });
  });
}
const name = (c: CanvasRenderingContext2D, w: number, h: number) => { box(c, 0, 0, w, h, '#2f434e'); letters(c, w, h); };
const letters = (c: CanvasRenderingContext2D, w: number, h: number) => [['HOWARD', '#ef8a3c'], ['BROWN', '#e2574c'], ['HEALTH', '#e6eef0']].forEach(([t, q], i) => write(c, t, w * 0.5, h * (0.2 + i * 0.3), w * 0.9, h * 0.25, q, { lit: true }));

/** The body shop at 3425 N Halsted, 1971, after a street camera of October 2022: dark brown brick without a window, in it a front of blue ribbed metal over white piers and panes, and at the
 *  south end a strip of tan brick with steel windows. */
export function bodyshop(k: Kit) {
  const p = k.wall(59.54, -2724.1, 60.54, -2678.7), S = p.draw, l = 45.4, H = 8.2, brick = 0x4d3f38, white = 0xd9dcdb, a = -12.4, b = 2.6, q = (x: number, y0: number, y1: number, z0: number, z1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
  q(0.04, -0.6, H, -l / 2, l / 2, brick, M.BRICK); q(0.06, 5.5, H - 0.1, -l / 2, a, 0xb09a78, M.BRICK); for (let i = 0; i < 4; i++) curtain(S, 0.08, 5.9, 7.7, -l / 2 + 0.9 + i * 2.4, -l / 2 + 2.6 + i * 2.4, 2, 3, { seed: i, lit: 0.3, glass: 0x5d6a6c, bar: 0x8f938f });
  S.box(0.14, 6.1, (a + b) / 2, 0.36, 4.6, b - a, 0x2149b8, M.CORRUGATED, 'k'); S.box(0.14, 1.9, (a + b) / 2, 0.24, 3.8, b - a, white, 0, 'kb'); const n = 5, w = (b - a - 0.5) / n;
  for (let i = 0; i < n; i++) { const z0 = a + 0.25 + w * i + 0.3, z1 = z0 + w - 0.6; if (i === 2) { q(0.27, 0.05, 3.3, z0, z1, 0x24282b); curtain(S, 0.28, 0.1, 2.4, z0 + 0.4, z1 - 0.4, 2, 1, { seed: 3, lit: 1, glass: 0x3a4448, bar: 0x8f9694 }); continue; } curtain(S, 0.27, 0.45, 3.3, z0, z1, 1, 2, { seed: i, lit: 0.9, glass: 0x30383c, bar: 0xb9bebd }); if (i !== 1) inside(p, 'blinds', 0.285, 0.48, 1.84, z0 + 0.05, z1 - 0.05, 0); }
  p.board(12.2, 1.7, (c, W, h) => { c.fillStyle = '#c9cdd0'; c.fillRect(0, 0, W, h); write(c, 'COLLISION & GLASS', W / 2, h * 0.52, W * 0.86, h * 0.56, '#b3262e', { weight: 800, lit: true }); }, 0.42, 6.1, (a + b) / 2, { px: 56 });
  q(0.06, 0, 2.3, 9.4, 10.5, 0x2a2524);
}
