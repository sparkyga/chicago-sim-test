import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { FRONTS } from '../exteriors/fronts';
import { group, type Kit, type Place } from '../exteriors/kit';
import { PATH_BENCHES, PATH_LAMPS } from './parks-paths.data';

const IRON = 0x24282b, WOOD = 0x9a7a52;
/** Park lamp: a black post on a wide foot, and a globe like an acorn. */
function lamp(p: Place) {
  const D = p.draw, y = p.under(0, 0); D.cyl(0, 0, y - 0.1, y + 0.16, 0.2, 0.2, 8, IRON); D.cyl(0, 0, y + 0.16, y + 0.75, 0.13, 0.075, 8, IRON, 0, false); D.cyl(0, 0, y + 0.75, y + 3.5, 0.06, 0.045, 6, IRON, 0, false); D.cyl(0, 0, y + 3.5, y + 3.62, 0.08, 0.17, 8, IRON);
  D.cyl(0, 0, y + 3.62, y + 3.95, 0.16, 0.22, 8, 0xfff1d0, M.LAMP, false); D.cyl(0, 0, y + 3.95, y + 4.2, 0.22, 0.07, 8, 0xfff1d0, M.LAMP); D.cyl(0, 0, y + 4.2, y + 4.32, 0.035, 0.01, 5, IRON); p.post(0, 0, 0.14, y, y + 4);
}
/** Bench of the park: planks on two iron sides. */
function bench(p: Place) {
  const D = p.draw, y = p.under(0, 0); p.frame(0, y, 0); for (const s of [0.72, -0.72]) { D.box(0.18, 0.21, s, 0.05, 0.44, 0.06, IRON); D.beam([-0.22, -0.02, s], [-0.32, 0.9, s], 0.055, IRON); D.box(-0.04, 0.41, s, 0.48, 0.05, 0.06, IRON); }
  for (const x of [-0.12, 0.02, 0.16]) D.box(x, 0.455, 0, 0.115, 0.04, 1.75, WOOD, M.BOARDS); for (const h of [0.62, 0.79]) D.box(-0.25 - (h - 0.62) * 0.12, h, 0, 0.04, 0.12, 1.75, WOOD, M.BOARDS); p.bump(-0.32, 0.22, -0.88, 0.88, 0, 0.48); p.seat(1.75, 0.475); p.frame();
}

/** In squares of 120 m, so that only what is near is there. */
export function paths(g: Game) {
  const S = 120, tiles = new Map<string, { L: typeof PATH_LAMPS; N: typeof PATH_BENCHES }>(), tile = (x: number, z: number) => { const k = `${Math.floor(x / S)},${Math.floor(z / S)}`; let t = tiles.get(k); if (!t) tiles.set(k, (t = { L: [], N: [] })); return t; };
  for (const q of PATH_LAMPS) tile(q[0], q[1]).L.push(q); // Where the map puts somebody down there is no bench: it would offer a seat before anything else, such as an answer to the tower at the beach.
  for (const q of PATH_BENCHES) if (!Object.values(FRONTS).some(([x, z]) => Math.hypot(q[0] - x, q[1] - z) < 5)) tile(q[0], q[1]).N.push(q);
  for (const [k, { L, N }] of tiles) { const [i, j] = k.split(',').map(Number); group(g, `paths${k}`, (i + 0.5) * S, (j + 0.5) * S, 230, (q: Kit) => { q.cast = 90; for (const [x, z] of L) lamp(q.at(x, z)); for (const [x, z, a] of N) bench(q.at(x, z, a)); }); }
  g.world.lamps(PATH_LAMPS, 0.8);
}
