import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { group } from '../exteriors/kit';
import { lay } from '../ground';
import { C } from '../../world/classes';
import { chalk, goal } from './parks-fields';
import { band, BLUE, CHIPS, oval, rect, RED, TAN, TURF, type XZ } from './parks-kit';
import * as P from './parts';

/** Playgrounds the map only knows as a patch of rubber: schools, courtyards and small lots nobody has built by hand. What stands in them is not known in detail, so each gets a
 *  tower with a slide, swings and spring animals of the size that fits, in colours of its own. Middle, turn, size as in `playground`, and width and depth if smaller. The
 *  spots were looked for inside the mapped outlines, where neither a trunk nor a wall is in the way. */
export const LOTS: [x: number, z: number, turn: number, size: 1 | 2 | 3, w?: number, d?: number][] = [
  [-2946, 1713, 0.82, 2], [-2756.9, 1450.4, 1.59, 2], [-2750.5, 127.5, -1.55, 2], [-2715, 136.5, -1.54, 1],
  [-2704, -1582.4, -1.51, 1], [-2384.8, 1488.1, -1.55, 2], [-2020.4, 1949.7, 0.02, 3], [-2016.7, -2656.5, 1.6, 1, 11, 7.2],
  [-1971.4, 1989.2, 1.6, 1], [-1852, -79.3, -0.77, 1], [-1666.4, -2077.6, 0.01, 2, 16, 9.6], [-1617.3, -2075.3, -1.55, 2],
  [-1496.9, 869, 1.58, 2], [-1462.4, -229.5, -0.79, 1], [-1453.3, -218.5, 0.78, 2, 16.5, 11], [-1180.6, 1320.9, 0.02, 1], 
  [-94.1, -3120.3, 0.01, 3], [138.9, -87.4, 1.56, 3], [142.3, -132.2, 1.58, 3], [238, -2598.3, 1.57, 2],
  [533.2, -2663.3, 0.02, 2], [758.6, -966.9, 0.41, 1, 10, 7.5], [806.6, 2017.3, 0.21, 2],
  [899.1, 1297.8, 1.59, 2, 16.5, 11], [903.1, 1391.1, -1.54, 2, 16.5, 11], [991.3, -321.3, 1.6, 3], [1041.1, -303.8, 0.02, 2],
];
/** Color of the ground on the lots above, seen from the air in spring 2025: there is no usual one. Whatever is not in the list is gray green. */
const DARK = C.PARKING, COATS: [look: number, ...at: XZ[]][] = [
  [BLUE, [-2750.5, 127.5], [-2715, 136.5], [-2020.4, 1949.7], [-1180.6, 1320.9], [-94.1, -3120.3], [806.6, 2017.3]], [DARK, [-2384.8, 1488.1], [-1666.4, -2077.6], [-1496.9, 869], [758.6, -966.9]],
  [TAN, [-1852, -79.3], [-1462.4, -229.5], [-1453.3, -218.5]], [CHIPS, [-2704, -1582.4], [238, -2598.3], [533.2, -2663.3], [1041.1, -303.8]], [C.CITY, [991.3, -321.3]],
];
/** Fields of artificial turf that the map has as such, a little wider than they are: green in winter too. */
const FIELDS: XZ[][] = [
  [[-3057.2, 1816.2], [-3060.8, 1703.3], [-2979.0, 1701.9], [-2944.6, 1735.5], [-2942.5, 1814.2]],
  [[-2603.5, -2862.7], [-2603.4, -2846.7], [-2652.8, -2845.6], [-2654.8, -2847.0], [-2655.5, -2860.6], [-2653.8, -2862.4]],
  [[-1751.6, -2829.1], [-1752.2, -2868.4], [-1740.7, -2868.6], [-1740.0, -2829.3]],
  [[-1611.8, 2369.9], [-1613.8, 2271.4], [-1548.6, 2270.4], [-1547.0, 2368.3]],
  [[-1250.5, -3500.4], [-1185.5, -3501.5], [-1185.1, -3473.5], [-1250.1, -3473.0]],
  [[-604.2, -2495.9], [-563.6, -2496.7], [-562.1, -2426.9], [-602.6, -2426.1]],
  [[-141.9, -455.5], [-139.8, -415.8], [-204.8, -414.3], [-209.7, -419.1], [-211.4, -491.8], [-207.2, -491.9], [-207.9, -524.0], [-143.7, -525.6]],
  [[1313.7, -1753.0], [1360.0, -1774.1], [1405.2, -1673.0], [1359.2, -1652.4]],
  [[1671.2, 471.5], [1707.0, 417.5], [1791.2, 473.4], [1755.5, 527.4]],
];
export function cityPlaygrounds(g: Game) {
  for (const q of FIELDS) lay(g, q, TURF, C.PITCH, [C.PITCH]);
  for (const [look, ...at] of COATS) for (const [x, z] of at) lay(g, rect(x - 17, z - 17, x + 17, z + 17), look, C.PLAYGROUND, [C.PLAYGROUND]);
  // Clemente: rubber in the narrow end of the mapped outline, bare gravel in the wide one.
  lay(g, rect(-2963, 1686, -2894, 1731), C.CITY, C.PAVED, [C.PLAYGROUND]); lay(g, [[-2936, 1696], [-2934, 1696], [-2934, 1713.6], [-2949.3, 1728.4], [-2960.6, 1717.4]], RED);
  // Drummond: a small field of turf with a blue track around it, since 2020. St. Andrew: half blacktop, half turf. No playground at either. Burley: the playground of 2023 lies where a fence was.
  const T = rect(-2072.4, 474, -2057.2, 497); lay(g, rect(-2076, 469, -2054.6, 500), C.PAVED, C.PAVED, [C.PLAYGROUND]); lay(g, band([[-2073.8, 485], [-2073.8, 474.4], [-2070, 472.4], [-2058, 472.4], [-2055.8, 476], [-2055.4, 484], [-2053.4, 491], [-2055.4, 497.6], [-2070, 498.4], [-2073.6, 496], [-2073.8, 485]], 1.8), BLUE, C.TRACK); lay(g, T, TURF, C.PITCH);
  lay(g, rect(-1791, -3045.4, -1776, -3006), C.PAVED, C.PAVED, [C.PLAYGROUND]); lay(g, rect(-1784.8, -3044.8, -1777, -3008), TURF, C.PITCH); for (const R of [rect(-1786, -3046, -1775.6, -3006), rect(-2075.4, 470, -2059.6, 489), rect(-1677, -2084.4, -1657.6, -2070.8)]) g.world.clearing(R, { trees: false, furniture: false, cars: false, plants: true });
  // Turf beside three schools, after the photo from the air of 2025. Inter-American: a long field with concrete at both ends. Tubman: a patch behind the parking lot. Prescott: a field and a square of red rubber, only for
  // looks: balls fly there from the wall of the school (strikeout), so nothing stands on them.
  const I = rect(-80.2, -3214.2, -62.4, -3141.8), U = rect(-461.4, -1537.2, -450.2, -1517), R = rect(-1565, -1035.8, -1550.9, -1007.8);
  lay(g, rect(-80.8, -3220, -62.2, -3140.6), C.PAVED, C.PAVED); lay(g, I, TURF, C.PITCH); lay(g, U, TURF, C.PITCH); lay(g, rect(-1566.7, -1037.4, -1549.4, -1006), C.SIDEWALK, C.PAVED); lay(g, R, TURF, C.PAVED); lay(g, rect(-1549, -1032.6, -1534, -1016.8), RED, C.PAVED); for (const r of [I, U]) g.world.clearing(r, { trees: false, furniture: false, cars: false, plants: true }); g.world.clearing(rect(-1567, -1038, -1533.6, -1006), { trees: false, furniture: false });
  group(g, 'pk-schoolturf', -1558, -1021.6, 150, (k) => { k.cast = 0; chalk(k, rect(-1563.8, -1034.4, -1552.2, -1009.2)); chalk(k, [[-1563.8, -1021.6], [-1552.2, -1021.6]], false); chalk(k, oval(-1558, -1021.6, 2.7, 2.7, 0, 20)); });
  // Two practice greens beside the clock tower of the golf course: bare earth in the photo of 2022, cut grass in that of 2025. The old path of the map still runs between them. Where the holes are is guessed.
  const GREENS: XZ[][] = [[[758.8, -3573.9], [765.6, -3571.9], [768.2, -3567.2], [767.6, -3562.7], [769.5, -3557.6], [765.5, -3555.4], [760.5, -3552.6], [757.4, -3553.6], [757.4, -3557.8], [758.8, -3562.7], [755.8, -3568.6], [755.8, -3571.9]],
    [[788.2, -3548.9], [800, -3549.9], [803, -3540], [800, -3526.3], [792.2, -3522.4], [776.4, -3523.4], [762.7, -3525.4], [759.7, -3529.3], [761.7, -3533.4], [768.6, -3537.3], [776.4, -3533.2], [784.3, -3537.1], [786.3, -3543]]];
  for (const q of GREENS) { lay(g, q, C.PITCH, C.PITCH, [C.LAWN, C.GRASS, C.MEADOW, C.WOODS]); g.world.clearing(q, { furniture: false, cars: false }); }
  group(g, 'pk-putting', 776, -3546, 190, (k) => { k.cast = 0; [[761, -3570], [764.6, -3565], [761.4, -3558.4], [796, -3543], [791, -3533], [797.4, -3531], [783, -3528.4], [772, -3529.4], [765, -3530.6]].forEach(([x, z], i) => { const p = k.at(x, z, i * 0.7), D = p.draw, y = p.under(0, 0); D.cyl(0, 0, y + 0.01, y + 0.025, 0.06, 0.06, 8, 0x1d1f1c); D.cyl(0, 0, y, y + 0.62, 0.012, 0.012, 5, 0xf2efe6); for (const e of [0.006, -0.006]) p.thin.quad([0, y + 0.44, e], [0.2, y + 0.52, e], [0.2, y + 0.53, e], [0, y + 0.61, e], i % 3 ? 0xd8322f : 0xf0cc3c, M.FABRIC); }); });
  group(g, 'pk-drummondturf', -2065, 485, 160, (k) => { k.cast = 0; chalk(k, rect(-2071.6, 474.8, -2058, 496.2)); chalk(k, [[-2071.6, 485.5], [-2058, 485.5]], false); chalk(k, oval(-2064.8, 485.5, 2.2, 2.2, 0, 18)); for (const [z, a] of [[474.8, -Math.PI / 2], [496.2, Math.PI / 2]] as const) goal(k.at(-2064.8, z, a), 3, 1.7); });
  LOTS.forEach(([x, z, a, size, w, d], i) => group(g, `pg:${Math.round(x)}:${Math.round(z)}`, x, z, 200, (k) => { k.cast = 60; P.playground(k.at(x, z, a), { size, w, d, seed: i * 2 + (i % 3), ground: false }); }));
}
