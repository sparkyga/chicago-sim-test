import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { glaze } from '../exteriors/facade';
import { group, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { words } from '../exteriors/townhouses';
import { goods } from './lincolneast-indoors';
import { dock, units } from './lincolnwest-stores';
import { block, CUT, parts, sheet, strip, whole } from './nearnorth-kit';

const INK = 0x26292b, PALE = 0xbab8b1, PANEL = 0xe6e5e0, SHADE = 0x2a2d2f, RED = '#b3262b', CAR = [0xd9dbdc, 0x2e3438, 0x7a2f2c, 0x4a5a6c, 0xa9adaf];
/** Outline on the map, from corner to corner with the wall on the right hand. The mapped house whose middle lies in it goes. */
const RING: XZ[] = [[-80.23, 1073.78], [-79.77, 1123.33], [-35.57, 1122.36], [-34.33, 1178.06], [33.07, 1177.49], [31.44, 1071.5]];

/** 1561 North Fremont and 1530 North Dayton: a dealer of cars, his showroom at Fremont Street, and decks of cars over and behind it as far as Dayton. Tenant and use are the city's licences and the county's records
 *  of 2026, outline and height the survey's, grey concrete is what its page says (world/book/nearnorth.ts, after photos of 2026), the cars on the roof, its white floor and the towers of the stairs stand in the aerial photo of 2025. How the walls are divided is a guess. */
export function dealer(k: Kit) {
  const G = 5.4, D = 20.2, n = 5, h = (D - G) / n;
  const decks = (S: Shape, l: number, a = -l / 2, b = l / 2) => {
    sheet(S, a, b, G, D, SHADE, 0, 0.01); for (let j = 0; j <= n; j++) S.box(0.07, G + h * j + (j < n ? 0.55 : -0.2), (a + b) / 2, 0.14, j < n ? 1.25 : 0.7, b - a, PALE, CUT, 'kb');
    const m = Math.max(1, Math.round((b - a) / 8.6)), w = (b - a) / m; for (let j = 0; j <= m; j++) S.box(0.13, (G + D) / 2, a + w * j, 0.26, D - G + 0.4, 0.8, PALE, CUT, 'ktb');
  };
  const tower = (S: Shape, z: number, w: number, glass: boolean) => { sheet(S, z - w / 2, z + w / 2, -1, D, 0xa9a7a0, CUT, 0.3); for (const e of [-1, 1]) S.box(0.15, D / 2, z + (e * w) / 2, 0.3, D, 0.12, 0xa9a7a0, CUT, 'k'); if (glass) glaze(S, 0.32, 3.2, D - 0.8, z - 1.6, z + 1.6, 2, 6, { glass: 0x43565f, bar: INK, lit: 0.3, seed: w }); sheet(S, z - 0.6, z + 0.6, 0, 2.3, 0x55605c, 0, 0.34); };
  const { p } = whole(k, { ring: RING, y: 4.88, h: D + 1, wall: PALE, code: CUT, coping: PALE, roof: 0xe2e1db, parapet: 1 }, (S, l, i, q) => {
    const L = l / 2; sheet(S, -L, L, -1, G, i === 0 ? PANEL : 0xa3a19a, CUT); sheet(S, -L, L, G, D + 1, PALE, CUT);
    if (i === 0) { // Fremont: the showroom between the way in for repairs and the stairs
      decks(S, l, -L, L - 9); tower(S, L - 4.5, 9, true); const a = -L + 9, b = L - 9.6, m = 6, w = (b - a) / m;
      sheet(S, a, b, 0.25, 4, 0x55605f, M.WINDOW, 0.03); for (let j = 0; j < m; j++) goods(q, (['office', 'blinds', 'plants'] as const)[j % 3], 0.05, 0.3, 3.95, a + w * j + 0.2, a + w * (j + 1) - 0.2, j); for (let j = 0; j <= m; j++) S.box(0.16, 2.1, a + w * j, 0.32, 4.4, 0.34, 0x9a9ea0, 0, 'kb');
      S.box(0.3, 4.75, (-L + L - 9.2) / 2, 0.6, 1.4, l - 9.6, PANEL, M.GLOSS, 'k'); S.box(0.62, 4.08, (-L + L - 9.2) / 2, 0.04, 0.09, l - 9.6, 0xb3262b, 0, 'k');
      words(q, 'TOYOTA', 0.63, 4.78, (a + b) / 2 + 4, 9, 1.25, RED, '#e6e5e0'); words(q, 'SERVICE', 0.63, 4.78, -L + 4.4, 5, 0.8, '#3a3d3f', '#e6e5e0');
      dock(S, -L + 2.6, 3.8); dock(S, -L + 6.8, 3.8); return;
    }
    if (i === 4) { // Dayton: a row of closed panes, two ways in, the stairs at both ends
      decks(S, l, -L + 8, L - 8); tower(S, -L + 4, 8, true); tower(S, L - 4, 8, true); S.box(0.05, G - 0.3, 0, 0.14, 0.5, l, PALE, CUT, 'k');
      parts(-L + 8, L - 8, 14).forEach((z, j) => { if (j === 6 || j === 7) { sheet(S, z - 2.7, z + 2.7, 0, 3.6, 0x17191a, 0, 0.03); S.box(0.1, 3.75, z, 0.2, 0.3, 5.6, 0xd6a93a, 0, 'k'); } else if (j % 5 === 4) dock(S, z, 3.6); else strip(S, z, 1, 4.4, 2.6, 3, { frame: INK, lit: 0.4, seed: j }); });
      words(q, 'PARKING', 0.22, 4.35, 0, 5, 0.6, '#f2ede0', '#2e4560'); return;
    }
    if (i === 3) { decks(S, l); parts(-L, L, 8).forEach((z, j) => (j % 4 === 2 ? dock(S, z, 3.6) : strip(S, z, 2.8, 3.4, 0.9, 3, { frame: INK, seed: j }))); return; }
    // Toward the alley and the house next door: panels with their joints, bands of openings only high up.
    const m = Math.round(l / 7.4), w = l / m; for (let j = 1; j < m; j++) sheet(S, -L + w * j - 0.04, -L + w * j + 0.04, -1, D, 0x8f8d86, 0, 0.02); for (let j = 0; j < n; j++) sheet(S, -L, L, G + h * j - 0.05, G + h * j + 0.05, 0x8f8d86, 0, 0.02);
    if (i === 5) parts(-L, L, m).forEach((z, j) => { if (j % 3 !== 1) for (let f = 1; f < n; f++) sheet(S, z - 2.6, z + 2.6, G + h * f + 1.3, G + h * f + 2.3, SHADE, 0, 0.03); else dock(S, z, 3.2); });
  });
  // Towers of stairs and lifts, as they stand on the roof from the air, and what is parked there.
  for (const [a, c, H] of [[[-80.1, 1074], [-68.2, 1083.4], 3.6], [[17.2, 1071.8], [31.3, 1084], 4.4], [[25.6, 1140], [32.4, 1150], 3.2], [[26.6, 1167.4], [32.8, 1177.2], 3.2]] as [XZ, XZ, number][]) block(p, [[a[0], a[1]], [a[0], c[1]], [c[0], c[1]], [c[0], a[1]]], D - 1, D + H, 0x8c9091, (S, l) => { sheet(S, -l / 2, l / 2, D - 1, D + H, 0xa9a7a0, CUT); S.box(0.05, D + H - 0.15, 0, 0.12, 0.3, l, INK, 0, 'k'); });
  p.frame(); const S = p.draw; for (const [i, [x, z]] of ([[-60, 1102.6], [-56, 1102.8], [-47, 1102], [14, 1099.4], [14.2, 1103], [14, 1106.4], [-17, 1149], [-6, 1136], [-20, 1163], [6, 1133], [-52, 1088], [-2, 1089]] as XZ[]).entries()) {
    const [u, , v] = p.local(x, 0, z), a = i % 3 ? 4.3 : 1.8, b = i % 3 ? 1.8 : 4.3; S.box(u, D + 0.55, v, a, 0.7, b, CAR[i % 5], M.GLOSS, 'b'); S.box(u, D + 1.12, v, a * (i % 3 ? 0.5 : 0.86), 0.55, b * (i % 3 ? 0.86 : 0.5), 0x2b343b, M.GLASS, 'b'); }
  units(p, D, [[-30, 1076, 3], [-22, 1076.4, 2.2], [-9, 1075.6, 3], [4, 1076, 2.4]]);
}
export function late(g: Game) {
  g.world.clearing(RING, { cars: false, trees: false, furniture: false, buildings: true, doors: true, roofs: true }); group(g, 'dp-dealer', -25, 1120, 'chunk', dealer);
}
