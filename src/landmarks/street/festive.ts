import type { Game } from '../../game/game';
import { Lights } from '../zoo/lights';

/** Shopping streets whose merchants hang lights in the trees along the curb, from the end of November to the first days of January. For Wells Street
 *  the reports of Old Town's service area say so (lamps and trees); the others are the blocks where the shops stand closest, taken to do the same. Middle lines, x and z. */
const STREETS: [number, number][][] = [
  [[1299, 2196], [1263, 744]], // Wells
  [[-1142, -2053], [-1173, -3536]], // Southport
  [[-681, 218], [207, 201]], // Armitage
  [[130, 528], [111, -253]], // Halsted at Armitage
  [[-531, -189], [-6, -199]], // Webster
  [[253, -464], [71, -635], [-398, -1086]], [[-1063, -1722], [-1529, -2170], [-1675, -2432]], // Lincoln
  [[422, -1422], [480, -1602], [462, -2348]], // Broadway
  [[62, -2101], [40, -3123]], // Halsted at Roscoe
  [[987, -186], [778, -647], [591, -1070], [534, -1124], [422, -1422], [350, -1545]], // Clark
  [[-2387, 1870], [-1418, 1849]], // Division
  [[-2294, 137], [-2277, 1183]], // Damen
  [[-2566, 819], [-2269, 1077], [-1598, 1651]], // Milwaukee
  [[1656, 2157], [2029, 2133]], // Oak
];
/** Trees at the curb stand this far from the middle of the street. */
const CURB = [4, 13];

function lit(x: number, z: number) {
  if ((Math.sin(x * 12.7 + z * 4.1) * 9301) % 1 > 0.55) return false; // not every tree: some shops do not pay
  for (const s of STREETS) for (let i = 1; i < s.length; i++) {
    const [ax, az] = s[i - 1], ex = s[i][0] - ax, ez = s[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))), d = Math.hypot(x - ax - ex * t, z - az - ez * t);
    if (d < CURB[1]) return d > CURB[0];
  }
  return false;
}

/** Strings of small warm lights in the trees of those streets, after dark. */
export function festive(g: Game) {
  const X = STREETS.flat().map((p) => p[0]), Z = STREETS.flat().map((p) => p[1]);
  const L = new Lights(g, { box: [Math.min(...X) - 20, Math.max(...X) + 20, Math.min(...Z) - 20, Math.max(...Z) + 20], at: lit, colors: [0xffc67a], crown: g.world.lite || g.input.touch ? 40 : 90, name: 'street-lights', size: 0.20, reach: g.world.lite || g.input.touch ? 0 : 260 /* not on phones: a draw call more */ });
  let clock = 0;
  g.each.push((dt) => { if ((clock -= dt) <= 0) { clock = 0.4; L.update(true); } });
}
