import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { quarter, type Kit } from '../exteriors/kit';
import { words } from '../exteriors/townhouses';
import { part, type Row } from './goldcoast-shops';
import { inside, type Inside } from './northcenter-shops';

/** Shops of the Near North Side: Clybourn Avenue, Halsted, Division Street and North Avenue. Who is there is from the city's list of business licences of December 2026; where in a
 *  long building a shop has its door is a guess, and what the list does not know has no name. */
const INK = 0x1c1d1f, COAL = 0x2c2e30, STONE = 0xc9c2b2, MOSS = 0x2c423a, BR = 0x5a3a30, dark = '#26231f', cream = '#f0d9a0', cafe = 'cafe' as const, goods = 'shelves' as const, shut = 'blinds' as const, rent = 'rent' as const, art = 'art' as const, green = 'plants' as const;

const CLYBOURN: Row[] = [
  { at: [782.41, 1705.15, 796.92, 1720.5], shops: [{ n: 'BARBECUE', w: 5, c: 0x3a3230, fg: cream, k: cafe }, { n: 'CLEANERS', w: 5, c: STONE, fg: dark, k: shut }, { n: 'NAILS', w: 5, c: 0x5e4a58, k: green }, { n: "DOMINO'S", w: 6, c: 0x2f4a6a, k: cafe, d: 'r' }] },
  { at: [247.02, 1225.72, 177.36, 1158.15], shops: [{ w: 10, c: BR, k: art }, { w: 10, c: BR, k: shut }, { w: 10, c: BR, k: shut }, { w: 10, c: BR, k: green }, { n: 'NAIL SPA', w: 10, c: 0x5e4a58, k: green }, { w: 10, c: BR, k: art }, { n: 'PURPLE', w: 12, c: 0x4a3a5e, k: art }, { w: 12, c: BR, k: shut, d: 'n' }] },
];
const HALSTED: Row[] = [
  { at: [146.55, 1703.28, 145.93, 1672.79], shops: [{ n: 'SUBWAY', w: 6, c: 0x2e4a38, fg: '#e8c648', k: cafe }, { n: 'SHARKS FISH & CHICKEN', w: 7, c: 0x2e4560, k: cafe }, { n: 'HALAL PITTA', w: 6, c: MOSS, k: cafe }, { n: 'TOTAL HOLISTIC CAFE', w: 5.5, c: 0x5a4a34, k: green }, { n: 'EL TRAGON TAQUERIA', w: 6, c: 0x7a4030, fg: cream, k: cafe }] },
  { at: [144.23, 1560.77, 143.47, 1522.81], shops: [{ n: 'COOKIES', w: 7, c: 0x4a3428, fg: cream, k: goods }, { w: 7, c: BR, k: art }, { n: "FROSTY'S", w: 12, c: INK, fg: '#9ad0e8', k: cafe }, { w: 12, c: BR, k: shut }] },
  { at: [142.45, 1502.21, 142.44, 1493.43], shops: [{ n: 'ART CITY', c: 0x3a5a6a, k: art }] },
  { at: [156.69, 1167.15, 158.74, 1255.11], shops: [{ n: 'PURPLE', w: 14, c: 0x4a3a5e, k: art }, { w: 12, c: BR, k: art }, { w: 12, c: BR, k: shut }, { w: 12, c: BR, k: art }, { w: 13, c: BR, k: green }, { w: 12, c: BR, k: art }, { w: 13, c: BR, k: shut }] },
  { at: [159.91, 1279.82, 161.11, 1366.15], shops: [{ w: 12, c: COAL, k: green }, { n: 'SAMPLE SALE', w: 16, c: INK, k: 'clothes' }, { w: 14, c: COAL, k: art, d: 'n' }, { n: 'SWEETWATERS COFFEE', w: 14, c: 0x3a3a3c, k: cafe }, { w: 14, c: COAL, k: shut, d: 'n' }, { n: 'RAYITO DE SOL', w: 16, c: 0xc9a04a, fg: dark, k: art }] },
  { at: [137.94, 1258.94, 138.13, 1236.25], shops: [{ w: 7, c: BR, k: art, d: 'n' }, { n: 'ETHAN ALLEN', w: 15, c: BR, k: art }] },
  { at: [137.18, 1221.62, 136.51, 1191.29], shops: [{ w: 9, c: 0x4a4540, k: art, d: 'n' }, { n: 'LA-Z-BOY', w: 12, c: 0x4a4540, k: art }, { w: 9, c: 0x4a4540, k: art, d: 'n' }] },
  { at: [136.97, 1190.22, 136.38, 1168.12], shops: [{ w: 11, c: STONE, k: rent }, { w: 11, c: STONE, k: shut }] },
  { at: [196.95, 1019.18, 164.36, 1019.5], shops: [{ n: 'JOYBIRD', w: 10, c: 0x35565a, k: art }, { w: 6, c: COAL, k: shut }, { n: 'DESIGN WITHIN REACH', w: 16, c: 0xd9d5ca, fg: dark, k: art }] },
  { at: [155.33, 1031.93, 156.82, 1086.53], shops: [{ w: 14, c: 0xd9d5ca, k: art, d: 'n' }, { n: 'VETERINARY EMERGENCY', w: 16, c: 0x35506a, k: shut }, { w: 12, c: COAL, k: art, d: 'n' }, { w: 12, c: COAL, k: shut, d: 'n' }] },
];
const DIVISION: Row[] = [
  { at: [1273.76, 1803.41, 1210.36, 1804.84], shops: [{ n: 'ALDI', w: 22, c: 0x2e4560, k: goods, sz: 0.62 }, { w: 10, c: COAL, k: goods, d: 'n' }, { w: 11, c: COAL, k: shut }, { w: 10, c: STONE, k: art }, { w: 10, c: STONE, k: rent }] },
  { at: [1206.09, 1805.52, 1176.23, 1805.59], top: 4.4, shops: [{ w: 8, c: STONE, k: green, d: 'n' }, { n: 'BANFIELD PET HOSPITAL', w: 14, c: 0x35506a, k: goods }, { w: 8, c: STONE, k: shut, d: 'n' }] },
  { at: [1153.68, 1784.56, 1213.02, 1783.94], shops: [{ w: 11, c: STONE, k: art }, { w: 11, c: STONE, k: shut }, { n: 'SHRED415', w: 13, c: INK, k: shut }, { w: 11, c: STONE, k: shut }, { n: "PAPA JOHN'S", w: 12, c: 0x2e4a3c, k: cafe }] },
];
const ORLEANS: Row[] = [
  { at: [1041.67, 2181.77, 1041.55, 2175.17], shops: [{ n: 'DOMA', c: 0x6a7a4a, k: cafe }] },
  { at: [1060.88, 2107.59, 1061.38, 2132.44], top: 4.15, shops: [{ w: 8, c: COAL, k: shut }, { n: 'MASALA MAGIC', w: 9, c: 0x7a4030, fg: cream, k: cafe }, { w: 8, c: COAL, k: art }] },
];
const AVENUE: Row[] = [ // the south side of North Avenue between Larrabee and Cleveland
  { at: [771.07, 1006.37, 756.12, 1006.78], shops: [{ n: 'THE L STATION CHOPHOUSE', w: 9, c: INK, fg: cream, k: cafe }, { w: 6, c: INK, k: cafe, d: 'n' }] },
  { at: [678.95, 1008.38, 655.58, 1008.64], shops: [{ n: 'OLD TOWN ANIMAL CARE', w: 13, c: 0x35565a, k: goods }, { w: 10, c: 0x35565a, k: shut }] },
  { at: [498.62, 1012.77, 424.54, 1014.04], shops: [{ w: 11, c: COAL, k: shut }, { n: 'HAIR', w: 10, c: 0x5e4a58, k: green }, { n: 'NAILS', w: 10, c: STONE, fg: dark, k: green }, { n: 'CAMP', w: 14, c: 0x7a4a3a, k: goods }, { n: 'SALON LOFTS', w: 14, c: INK, k: shut }, { w: 14, c: COAL, k: art, d: 'n' }] },
];

/** The market hall and shops of NewCity along Clybourn Avenue: what stands behind its thirteen bays of glass, and names on the lintels. The market stands at Halsted's end of the block, the sports shop at the north end. */
const BAYS: [string | null, Inside][] = [["MARIANO'S", goods], [null, goods], [null, goods], [null, green], ["NANDO'S", cafe], ['KINGS BOWL', cafe], [null, cafe], ['UNION SUSHI', cafe], ['LOVESAC', art], ['BURROW', art], ["DICK'S SPORTING GOODS", 'clothes'], [null, 'clothes'], [null, 'clothes']];
function newcity(k: Kit) {
  const p = k.wall(354.1, 1327.9, 258.8, 1236.1, 5.05), l = Math.hypot(95.3, 91.8), w = l / 13; p.frame(0.06);
  BAYS.forEach(([t, kind], j) => { const z = l / 2 - w * (j + 0.5), h = w / 2 - 0.8; for (const s of [0, 1]) inside(p, kind, 0.06, 0.45, 3.35, z - h + s * h, z - h + (s + 1) * h, j * 2 + s); for (let i = 0; i <= 4; i++) p.draw.box(0.09, 1.9, z - h + (h * i) / 2, 0.06, 2.95, 0.07, INK, 0, 'ktb'); if (t) words(p, t, 0.1, 3.85, z, Math.min(h * 2, t.length * 0.42 + 0.6), 0.62, '#f2ede0', '#2b2f32'); });
  p.frame();
}
/** The ground floor of the flats at 1200 N Clybourn on Division Street, and the row at 1275 to 1281 N Clybourn. */
function panes(k: Kit) {
  { const p = k.wall(746.2, 1792.4, 815.3, 1791, 5.3), l = 69.1, n = 14, w = l / n, K: Inside[] = ['plants', 'art', 'blinds', 'plants', 'shelves', 'blinds', 'art']; p.frame(0.12); for (let j = 0; j < n; j++) { const z = l / 2 - w * (j + 0.5); inside(p, K[(j * 3) % 7], 0.02, 0.45, 3.9, z - w / 2 + 0.45, z + w / 2 - 0.45, j); for (const s of [-1, 0, 1]) p.draw.box(0.05, 2.2, z + (s * (w - 0.9)) / 2, 0.05, 3.5, 0.07, INK, 0, 'ktb'); } p.frame(); }
  { const p = k.wall(680.7, 1610.8, 704.6, 1633.4), L = 16.4, w = L / 2 - 0.1; ['art', 'blinds', 'shelves', 'plants'].forEach((t, i) => { const z = -L + (L / 2) * (i + 0.5); inside(p, t as Inside, 0.42, 0.65, 3.35, z - w / 2 + 0.35, z + 0.55, i + 5); }); }
}
/** 641 W Division: a planter of brick in the corner between the bay and the front steps, where somebody could drop in and not get out. */
function planter(k: Kit) { const p = k.at(422.42, 1826.2, 0), S = p.draw; S.box(0, 0.3, 0, 0.95, 1.1, 1.2, 0x7d463a, M.BRICK, 'b'); S.box(0, 0.87, 0, 1.0, 0.08, 1.25, STONE, M.CONCRETE); for (const [x, z, r] of [[0.05, 0.25, 0.42], [-0.05, -0.28, 0.38]]) S.ball(x, 1.05, z, r, 0.34, r, 7, 0x5f7f48, M.FOLIAGE); p.block([[-0.48, -0.62], [0.48, -0.62], [0.48, 0.62], [-0.48, 0.62]], -0.4, 0.9); }
const near = (k: Kit) => { k.cast = 60; };
export function nearnorthShops(g: Game) {
  quarter(g, 'nn-641div', 422, 1826, [['nn-planter641', 422.4, 1826.2, 160, planter]]);
  quarter(g, 'nn-shops1', 170, 1230, [part('nn-shophal', HALSTED.filter((r) => r.at[1] < 1400 && r.at[1] > 1100)), part('nn-shopnh', HALSTED.filter((r) => r.at[1] <= 1100)), part('nn-shopclyb', CLYBOURN.slice(1)), ['nn-newcity', 306, 1282, 260, near, newcity]]);
  quarter(g, 'nn-shops2', 145, 1600, [part('nn-shophals', HALSTED.filter((r) => r.at[1] >= 1400))]);
  quarter(g, 'nn-shops3', 760, 1700, [part('nn-shopclye', CLYBOURN.slice(0, 1)), ['nn-panes', 750, 1740, 280, near, panes]]);
  quarter(g, 'nn-shops4', 1200, 1794, [part('nn-shopdiv', DIVISION)]); quarter(g, 'nn-shops6', 1050, 2145, [part('nn-shoporl', ORLEANS)]); quarter(g, 'nn-shops5', 600, 1010, [part('nn-shopav1', AVENUE.slice(0, 2)), part('nn-shopav2', AVENUE.slice(2))]);
}
