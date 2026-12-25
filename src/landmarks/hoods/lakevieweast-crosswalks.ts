import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { group, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { repave } from '../ground';

// The painted crosswalks of North Halsted Street, back since November 2025: they lead over the side streets, bands of color along the way one walks, between two white lines. Thirteen are on the
// map (of a fourteenth only the number is known). Places after the map and the photo from the air of 2024. The first one repainted, at Buckingham Place, has the arrow of the Progress flag;
// that both sides of that corner do, and that the others are plain rainbows, is guessed.
const RAINBOW = [0xd8322f, 0xec8a2c, 0xf0cc3c, 0x2f9a50, 0x2f5fb8, 0x7a3a98], ARROW = [0xf4f1ea, 0xefa9bf, 0x7cc6e2, 0x7a4c2c, 0x24221f], WHITE = 0xeeebe2, WIDE = 2.7;
const ROAD = new Set<number>([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]);
/** Middle line from its south end to its north end, and whether it has the arrow. */
const WALKS: [id: string, ...walks: [x0: number, z0: number, x1: number, z1: number, arrow?: boolean][]][] = [
  ['melrose', [66.4, -2337.4, 66.4, -2346.2]], ['aldine', [46.4, -2417.6, 46.3, -2427.9], [64.8, -2416.8, 64.6, -2426]], ['buckingham', [44.6, -2518.4, 44.4, -2526.6, true], [62.5, -2518.7, 62.6, -2527, true]],
  ['roscoe', [41.9, -2619.4, 41.9, -2629.2], [60.8, -2618.8, 60.5, -2628.4]], ['newport', [40.4, -2719.6, 40.4, -2729.5]], ['cornelia', [37.9, -2826.3, 37.4, -2835.4], [55.8, -2822, 55.6, -2829.3]],
  ['brompton', [53.9, -2924, 53.8, -2934.8]], ['waveland', [26.9, -3230, 27.2, -3239.8], [47.3, -3227.6, 46.8, -3242.6]],
];
/** One crosswalk. `p.under` follows the crown of the street, so everything is laid in short pieces. */
const paint = (x0: number, z0: number, x1: number, z1: number, arrow = false) => (k: Kit) => {
  k.cast = 0; const L = Math.hypot(x1 - x0, z1 - z0), p = k.at((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(z0 - z1, x1 - x0)), D = p.draw, n = Math.ceil(L / 0.6), y = (x: number, z: number) => p.under(x, z) + 0.022, b = WIDE - 0.36, w = b / 6;
  const road = (x: number, z: number) => { const [X, , Z] = p.world(x, 0, z); k.look(X, Z); return ROAD.has(k.g.world.classAt(X, Z)); };
  const strip = (za: number, zb: number, h: number, from = -L / 2, up = 0) => { for (let i = 0; i < n; i++) { const a = Math.max(from, -L / 2 + (L * i) / n), e = -L / 2 + (L * (i + 1)) / n; if (e > a + 0.02 && road((a + e) / 2, (za + zb) / 2)) D.quad([a, y(a, zb) + up, zb], [e, y(e, zb) + up, zb], [e, y(e, za) + up, za], [a, y(a, za) + up, za], h); } };
  for (const s of [1, -1]) { const z = s * (WIDE / 2 - 0.07); strip(z - 0.07, z + 0.07, WHITE); } RAINBOW.forEach((h, i) => strip(-b / 2 + i * w, -b / 2 + (i + 1) * w, h));
  // The arrow of the Progress flag comes in from one end: five colors, the innermost white.
  if (arrow) for (let i = 4; i >= 0; i--) { const t = 0.55 + i * 0.42, x = -L / 2, up = 0.004 * (5 - i); for (const s of [1, -1]) { const q = (u: number, v: number) => [u, y(u, v) + up, v], a = q(x, 0), c = q(x + t + 0.6, 0), d = q(x + 0.02 + Math.max(0, t - b / 2 + 0.6), s * (b / 2)), e = q(x, s * (b / 2)); if (s > 0) D.quad(e, d, c, a, ARROW[i]); else D.quad(a, c, d, e, ARROW[i]); } }
};
export function crosswalks(g: Game) {
  for (const [id, ...W] of WALKS) {
    for (const [x0, z0, x1, z1] of W) { const h = WIDE / 2 + 0.25, a: XZ[] = [[x0 - h, z0 + 0.2], [x0 + h, z0 + 0.2], [x1 + h, z1 - 0.2], [x1 - h, z1 - 0.2]]; repave(g, a, { [C.PAINT_WHITE]: C.STREET }, true); }
    const x = W.reduce((s, q) => s + (q[0] + q[2]) / 2, 0) / W.length, z = W.reduce((s, q) => s + (q[1] + q[3]) / 2, 0) / W.length; group(g, `pridewalk-${id}`, x, z, 170, ...W.map((q) => paint(...q)));
  }
}
