import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { gardenwall } from './broadway-barry';
import { bars, garden, leaf, reach, stair } from './broadway-fronts';
import { dormer, hipped, porch } from './broadway-houses';
import { win } from './broadway-win';

/** Briar Place between Broadway and Sheridan Road, after the county's photos of 2008. */
const CUT = M.CONCRETE, B = M.BRICK, INK = 0x24282a;

/** 449 Briar Place, 1905: a square brick house under a wide hipped roof, a porch as wide as the house, a fence with a gate. */
export function square449(k: Kit) {
  const p = k.wall(715.4, -2067.5, 705.2, -2067.1), br = 0xa6744a, rf = 0x5a3b33, dk = 0x2f2b29; hipped(p, 10.2, 20.5, 7.7, 12.2, 1.1, rf, dk); dormer(p.draw, -1.4, 0, 2.2, 8.9, 10.9, 3, { wall: br, code: B, roof: rf, trim: dk, n: 1 });
  porch(p, { w: 10, d: 3, at: 2.6, z: 0, h: 4.3, post: br, brick: br, roof: rf, trim: dk, n: 4, step: 2.4, base: 1.4 }); leaf(p.draw, 0.05, 1.4, 2.6, 1.1, 2.2, 0x3a2a20, dk, 0.4); garden(k, [715.4, -2067.5], [705.2, -2067.1], { walks: [[2.5, 5.6]], seed: 41 });
}
/** 509 Briar Place, 1911: a round bay banded with stone, a porch with a stone rail and two lions on the piers of its stair. */
export function lions509(k: Kit) {
  const p = k.wall(632, -2064.4, 623.5, -2064.4), D = p.draw, br = 0x764539, st = 0xb5b0a4, r = 1.95, z = 1.9, x = 0.15, N = 14;
  D.cyl(x, z, -0.4, 8.4, r, r, N, br, B, false); for (const [a, b] of [[-0.4, 0.3], [1.15, 1.5], [3.95, 4.3], [4.7, 5], [7.2, 7.55]]) D.cyl(x, z, a, b, r + 0.06, r + 0.06, N, st, CUT); D.cyl(x, z, 7.9, 8.3, r + 0.1, r + 0.32, N, st, CUT, false); D.cyl(x, z, 8.3, 8.45, r + 0.32, r + 0.32, N, st, CUT); D.cyl(x, z, 8.4, 9, r, r, N, br, B, true);
  for (const a of [-0.85, 0, 0.85]) { p.frame(x, 0, z, a); for (const y of [1.6, 5.05]) win(p.draw, r - 0.04, y, 0, 1.15, 2.25, { cols: 1, rows: 2, frame: INK, trim: st, sill: false }); win(p.draw, r - 0.02, 0.4, 0, 0.8, 0.6, { cols: 1, rows: 1, frame: INK, trim: st, sill: false }); } p.frame(); p.bump(-0.5, x + r, z - r, z + r, -0.4, 9);
  const w = 3.6, d = 2, c = -2.35, Y = 1.4; stair(p, { z: c, w: 1.9, y: Y, d, wide: w, stone: 0xa8a396 }); for (const s of [1, -1]) { p.box(d - 0.3, 2.3, c + s * (w / 2 - 0.28), 0.56, 2.7 + 1.3, 0.56, br, B, 'b'); D.box(d - 0.3, 4.1, c + s * (w / 2 - 0.28), 0.7, 0.26, 0.7, st, CUT); } D.box(d / 2, 4.42, c, d + 0.2, 0.46, w + 0.2, st, CUT); D.box(d - 0.1, 5, c, 0.3, 0.7, w, br, B, 'b'); D.box(d - 0.1, 5.4, c, 0.42, 0.14, w + 0.1, st, CUT); p.bump(0, d + 0.1, c - w / 2, c + w / 2, 4.2, 5.4);
  p.box(0.75, 0.4, -0.3, 1.5, 1.6, 0.6, br, B, 'b'); D.box(0.75, 1.24, -0.3, 1.6, 0.12, 0.66, st, CUT); // no pocket between the bay and the porch
  leaf(D, 0.05, Y, c, 1.2, 2.2, 0x3a2b22, st, 0.35); win(D, 0.05, 5.4, c, 1, 1.7, { cols: 1, rows: 2, frame: 0xe0dccf, trim: st, surround: 0.2 }); D.box(0.2, 7.5, c, 0.4, 0.2, 1.8, st, CUT); D.box(0.12, 7.95, -2.1, 0.4, 0.3, 4.4, st, CUT);
  for (const s of [1, -1]) { const u = c + s * 1.3, X = d + 1.5; p.box(X, 0.6, u, 0.7, 1.6, 0.6, st, CUT, 'b'); D.box(X, 1.46, u, 0.86, 0.12, 0.76, st, CUT); D.ball(X - 0.08, 1.72, u, 0.3, 0.24, 0.17, 7, st, CUT); D.ball(X + 0.1, 2.0, u, 0.2, 0.28, 0.17, 7, st, CUT); D.ball(X + 0.18, 2.3, u, 0.17, 0.18, 0.15, 7, st, CUT); D.box(X + 0.22, 1.66, u, 0.12, 0.34, 0.24, st, CUT); }
  garden(k, [632, -2064.4], [623.5, -2064.4], { walks: [[6.6, 4.4]], seed: 42, h: 0.95 });
}
/** 462 Briar Place, 1918: four short white columns before the ground floor. */
export function columns462(k: Kit) {
  const p = k.wall(658.6, -2092.5, 665.6, -2092.6), D = p.draw, wh = 0xe0dccf; for (const z of [2.9, 1, -1, -2.9]) { D.cyl(1.2, z, 0, 2.5, 0.19, 0.16, 9, wh, CUT, false); D.box(1.2, 0.1, z, 0.5, 0.2, 0.5, wh, CUT); D.box(1.2, 2.52, z, 0.46, 0.14, 0.46, wh, CUT); p.post(1.2, z, 0.19, -0.2, 2.6); } D.box(0.75, 2.78, 0, 1.5, 0.38, 6.6, wh, CUT); p.bump(0, 1.5, -3.3, 3.3, 2.6, 3); bars(D, [1.4, 2.97, 3.2], [1.4, 2.97, -3.2], 0.7); leaf(D, 0.04, 0.1, 0, 1.2, 2.1, 0x2a2b2d, wh, 0.2);
  garden(k, [658.6, -2092.5], [665.6, -2092.6], { walks: [[3.5, 0.4]], seed: 43, bloom: 0x9a78b8 });
}
/** 417 to 423 Briar Place, 1952: white town houses round a garden, a black roof over the walk between them, a wall of grey stone. */
export function gardenhomes(k: Kit) {
  const st = 0x8f8c82, a: XZ = [810, -2070.6], b: XZ = [787.3, -2070], f = Math.min(3.2, reach(k, a, b)), A: XZ = [810.2, -2070.6 - f], C: XZ = [787, -2070 - f]; if (f > 1.6) gardenwall(k, A, C, { h: 0.95, color: st, code: M.HEWN, cap: 0xa5a196, gates: [11.3], gap: 2, piers: 1.3 });
  { const p = k.wall(801.9, -2070.3, 795.2, -2070.1), D = p.draw; D.box(-0.6, 2.75, 0, 2.2, 0.26, 6.8, INK); for (const z of [-3, -1.1, 1.1, 3]) { D.box(0.2, 1.3, z, 0.1, 2.7, 0.1, INK, 0, 'tb'); p.post(0.2, z, 0.08, -0.2, 2.7); } for (const [u, v] of [[3.2, 1.1], [-1.1, -3.2]]) { bars(D, [0.2, 0.05, u], [0.2, 0.05, v], 1.7); p.fence(0.2, u, 0.2, v, -0.3, 1.75); } p.bump(-1.7, 0.5, -3.4, 3.4, 2.6, 2.9); }
  for (const [q, r, m] of [[[809.5, -2070.5], [801.9, -2070.4], 1], [[795.1, -2070.1], [787.5, -2069.9], -1]] as [XZ, XZ, number][]) { const p = k.wall(q[0], q[1], r[0], r[1]), D = p.draw; D.box(0.14, 3, -m * 2.7, 0.34, 6.4, 2.2, st, M.HEWN, 'kb'); D.box(0.3, 6.35, 0, 1.2, 0.22, 8.4, INK); D.box(0.55, 2.75, m * 2.6, 1.1, 0.16, 1.9, INK); leaf(D, 0.05, 0.3, m * 2.6, 0.95, 2.1, 0x24282a, 0x3a3d3f, 0); D.box(1, 1.4, m * 3.4, 0.08, 2.7, 0.08, INK, 0, 'tb'); D.box(0.5, 0.12, m * 2.6, 1, 0.3, 1.6, 0xa5a196, CUT, 'b'); }
}
