import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { clear, group, warm, type Kit } from '../exteriors/kit';
import { shrub } from '../exteriors/townhouses';
import { lay } from '../ground';
import { C } from '../../world/classes';
import { band, round, seatwall, SLAB, type XZ } from './parks-kit';
import { bench, parkSign } from './parts';

/** Trebes Park at Webster and Racine as it was made anew in 2025, after the county's photo of that year: the round bed with its shelter of beams is gone. In its
 *  place lies a fan of pale concrete round a lawn, with low walls to sit on, four tables, a bed of young plants toward the corner, and a walk along the
 *  streets. The old path in the map goes under grass. */
const FAN: XZ[] = [[-629.4, -203.2], [-625.4, -205.3], [-621.7, -208.3], [-619.2, -212], [-617.9, -216], [-617.4, -220.4], [-617.8, -223.4], [-615.2, -223.2], [-613.4, -221.5], [-611, -219.5], [-609.3, -216.5], [-608.2, -213.2], [-608, -210], [-608.4, -207], [-609.4, -204.2], [-611, -201.6], [-613.4, -200.1], [-617, -200.1], [-621.5, -201.2], [-626, -201.8]];
const WALLS: XZ[][] = [[[-611.1, -201.7], [-610, -203.2], [-609.1, -205], [-608.3, -207], [-607.8, -208.9]], [[-608, -213.8], [-608.7, -215.9], [-609.7, -217.8], [-611.1, -219.6]]];
/** Middle of a table and how far it is turned. */
const TABLES: [number, number, number][] = [[-617, -214.8, 0.35], [-622, -206.8, 0.62], [-612.2, -206.6, 0.66], [-610.6, -216.2, 0.6]];
const NORTH: XZ[] = [[-616.3, -221.6], [-617, -226], [-617, -230], [-614.6, -233.8], [-610, -237], [-606.9, -240.2], [-605.4, -244.4], [-606.6, -248.6], [-609.8, -252.6], [-611.6, -256.8], [-612, -262]];
const WEBSTER: XZ[] = [[-680.6, -236], [-680.2, -226], [-679.2, -219], [-679.2, -211.4], [-676.6, -204.8], [-671, -201.2], [-660, -200.4], [-645, -200.4], [-634, -201.4], [-627.6, -202.6]];
const BED: XZ[] = [[-607.3, -208.9], [-602, -206], [-601.9, -197.2], [-604.4, -197.2], [-610.8, -201.1], [-609.4, -203.3], [-608.2, -206.2]];

export function trebes(g: Game) {
  // The mapped shelter and stretches of fence at the corner are gone too.
  g.world.clearing([[-614, -208], [-606, -208], [-606, -202], [-614, -202]], { trees: false, furniture: false, cars: false, buildings: true, roofs: true }); g.world.clearing([[-614, -224], [-601.6, -224], [-601.6, -196.8], [-614, -196.8]], { trees: false, furniture: false, cars: false, plants: true });
  lay(g, [[-622, -262], [-602.4, -262], [-602.4, -206], [-600.4, -206], [-600.4, -195.9], [-632, -195.9], [-632, -206], [-622, -214]], C.LAWN, C.LAWN, [C.PATH, C.FLOWERS]);
  for (const [w, L] of [[2.7, NORTH], [2.4, WEBSTER]] as const) { lay(g, band(L, w, 3), SLAB, C.PAVED); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4); for (let j = 0; j < n; j++) clear(g, a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n, 1.4, { furniture: false }); } }
  lay(g, [[-606.3, -240], [-604.2, -238], [-608.9, -234.1], [-611, -236]], SLAB, C.PAVED); lay(g, round(FAN, 2), SLAB, C.PAVED);
  for (const R of [[[-608.1, -213.4], [-602.3, -210.3], [-602.1, -206.4], [-606.2, -209.1], [-608, -209.8]], [[-613.6, -200.2], [-608.6, -196.9], [-603.9, -196.9], [-611, -201]]] as XZ[][]) lay(g, R, C.BRICKS, C.PAVED);
  lay(g, BED, C.DIRT, C.FLOWERS); clear(g, -614.5, -206.5, 7); clear(g, -613, -215.6, 4.6); clear(g, -621.5, -206, 3.6); clear(g, -605.4, -203.6, 4.4);
  group(g, 'pk-trebes', -611, -208, 230, (k) => { k.cast = 60; corner(k); });
}

function corner(k: Kit) {
  const on = warm(); for (const R of WALLS) seatwall(k, R, { h: 0.46, w: 0.66, color: 0xd9d4c8 });
  // People sit on the walls, facing the tables.
  for (const [x, z, a] of [[-610.1, -203.3, 2.62], [-608.45, -206.8, 2.8], [-609.4, -217.2, -2.66]] as const) { const p = k.at(x, z, a); p.frame(0, p.under(0, 0), 0).seat(1.7, 0.46); p.frame(); }
  for (const [x, z, a] of TABLES) {
    const p = k.at(x, z, a), D = p.draw, y = p.under(0, 0); D.cyl(0, 0, y, y + 0.05, 0.3, 0.28, 12, 0x5c6266, M.GLOSS); D.cyl(0, 0, y + 0.05, y + 0.71, 0.05, 0.05, 8, 0x5c6266, M.GLOSS); D.cyl(0, 0, y + 0.71, y + 0.75, 0.5, 0.5, 18, 0xc9cbc6, M.GLOSS); p.post(0, 0, 0.46, y, y + 0.76);
    for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2, u = Math.cos(t) * 1.2, v = -Math.sin(t) * 1.2; p.frame(u, p.under(u, v), v, t + Math.PI); D.box(0, 0.44, 0, 0.42, 0.05, 0.62, 0xa8895f, M.BOARDS); D.box(-0.24, 0.72, 0, 0.04, 0.26, 0.62, 0xa8895f, M.BOARDS); for (const e of [0.24, -0.24]) { D.beam([0.16, 0, e], [0.16, 0.42, e], 0.04, 0x5c6266); D.beam([-0.18, 0, e], [-0.26, 0.84, e], 0.04, 0x5c6266); } p.bump(-0.27, 0.21, -0.31, 0.31, 0, 0.47); p.seat(0.62, 0.47, [0]); p.frame(); }
  }
  // Pots at the ends of the wall, five round shrubs behind it, and rows of young plants which stand low between mulch.
  const p = k.at(-605, -203.4), D = p.draw, put = (x: number, z: number, r: number, h: number, c: number, n = 0, f = 0xe9e4da) => shrub(D, x + 605, p.under(x + 605, z + 203.4) - 0.04, z + 203.4, r, h, c, on ? n : 0, f, x * 7);
  for (const [x, z] of [[-611.7, -201.9], [-608.2, -209.6], [-606.2, -209.4]] as const) { const y = p.under(x + 605, z + 203.4); D.cyl(x + 605, z + 203.4, y, y + 0.55, 0.3, 0.38, 12, 0x3d3b38, M.CONCRETE); p.post(x + 605, z + 203.4, 0.36, y, y + 0.9); shrub(D, x + 605, y + 0.5, z + 203.4, 0.36, 0.45, 0x5f7f48, on ? 5 : 0, 0xc77fb4, x); }
  for (const [x, z] of [[-607.4, -206.7], [-607.8, -205.4], [-608.4, -204.3], [-609, -203.2], [-609.7, -202.2]]) put(x, z, 0.42, 0.7, 0x56713f);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const x = -602.8 - i * 1.05 - (j % 2) * 0.5, z = -199 - j * 1.1; if (x < -601.9 - (z > -201 ? (-198.4 - z) * 1.75 + 2.4 : 5.3) || z < -205.6 + (-602 - x) * -0.54) continue; put(x, z, 0.17, on ? 0.34 : 0.2, [0x6f8a4c, 0x8a9450, 0x5c7a4a][(i + j) % 3], (i * 3 + j) % 4 ? 0 : 3, [0xe3c04a, 0xa77fc0, 0xe7e2d6][(i + 2 * j) % 3]); }
  bench(k.at(-605.8, -237.6, 2.28), { w: 1.8 }); parkSign(k.at(-619.5, -198.6, -Math.PI / 2), { name: 'TREBES PARK' });
}
