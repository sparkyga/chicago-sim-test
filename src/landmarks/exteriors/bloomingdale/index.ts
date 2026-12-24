import type { Game } from '../../../game/game';
import { group } from '../kit';
import { bridges } from './bridges';
import { trailGround } from './ground';
import { CROSSINGS, EAST, LOOP, midZ, northZ, southZ, WEST, type P2 } from './line';
import { garden, walls } from './garden';
import { benches, damen, milwaukeeWest, park567, walsh, western, wood } from './places';
import { strip } from './strip';

/** The 606 from the edge of the map to Walsh Park: a freight line of 1873 that was raised on an embankment in 1910 and made a park
 *  in 2015. The map brings the ground, the streets and most trees; everything else here is built by hand from photographs. */
export function bloomingdale(g: Game) {
  trailGround(g);
  // The mapped bridges, their railings and the street lamps between the walls go.
  const ring = (n: number, s: number): P2[] => { const a: P2[] = [], b: P2[] = []; for (let x = WEST - 4; x <= EAST + 2; x += 6) { const q = Math.min(EAST, Math.max(WEST, x)); a.push([x, northZ(q) - n]); b.unshift([x, southZ(q) + s]); } return [...a, ...b]; };
  g.world.clearing(ring(4.4, 3.5), { trees: false, furniture: false, cars: false, decks: true });
  g.world.clearing([[EAST - 6, 627], [EAST + 9, 627], [EAST + 9, 641], [EAST - 6, 641]], { trees: false, furniture: false, cars: false, decks: true });
  g.world.clearing(ring(1.3, 1.3), { trees: false, cars: false });
  for (let i = 0; i + 1 < LOOP.length; i++) { const [a, b] = [LOOP[i], LOOP[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = ((b[0] - a[0]) / l) * 3.6, w = ((b[1] - a[1]) / l) * 3.6; g.world.clearing([[a[0] - w - u, a[1] + u - w], [b[0] - w + u, b[1] + u + w], [b[0] + w + u, b[1] - u + w], [a[0] + w - u, a[1] - u - w]], { cars: false }); }
  for (const c of CROSSINGS) { const a = Math.min(...c.a), b = Math.max(...c.b), m = (a + b) / 2; g.world.clearing([[a, northZ(m) - 1], [b, northZ(m) - 1], [b, southZ(m) + 1], [a, southZ(m) + 1]], { furniture: false, cars: false }); } // trees under a bridge
  g.world.clearing([[-3160, 674], [-3106, 672], [-3106, 679], [-3160, 680]], { furniture: false, cars: false }); // trees on the two halves of the path west of Western Avenue
  for (const [a, b, c, d] of [[-3086, 667.2, -3018, 670.6], [-2838, 659.4, -2756, 667], [-1876, 636.4, -1813, 640.8]]) g.world.clearing([[a, b], [c, b], [c, d], [a, d]]); // the ramps beside the wall
  // A house at Hoyne has its height from the old embankment: its front steps came down 4 m across the sidewalk.
  g.world.clearing([[-2479.5, 640], [-2476, 640], [-2476, 656], [-2479.5, 656]], { trees: false, furniture: false, cars: false, doors: true });
  // One group for each square of the map, so that what is built and the ground cut out for it come and go together.
  for (let i = 0; i < 8; i++) { const a = -3328 + i * 256, b = a + 256; group(g, `606:${i}`, (Math.max(WEST, a) + Math.min(EAST + 16, b)) / 2, 652, 'chunk', strip(a, b), bridges(a, b), walls(a, b)); }
  // Ways up: 'chunk' as well, because one walks on them. Then what only shows from close by.
  group(g, '606:western', -3045, 670, 'chunk', western); group(g, '606:milwaukee', -2800, 664, 'chunk', milwaukeeWest); group(g, '606:park567', -2720, 645, 'chunk', park567);
  group(g, '606:damen', -2290, 640, 'chunk', damen); group(g, '606:wood', -1840, 642, 'chunk', wood); group(g, '606:walsh', -1512, 612, 'chunk', walsh);
  group(g, '606:hoyne', -2488, 638, 150, benches); group(g, '606:winchester', -2185, 653, 150, benches);
  for (let x = -3200; x < EAST; x += 112) group(g, `606:garden${x}`, Math.min(x + 56, EAST), midZ(x + 56), 125, garden(x, x + 112));
}
