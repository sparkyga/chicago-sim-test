import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { glaze, mine, volume } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { gardenwall } from './broadway-barry';
import { gablet, garden, leaf, reach, stair } from './broadway-fronts';
import { hipped } from './broadway-houses';
import { plainArch } from './broadway-worship';
import { win } from './broadway-win';

/** The ends of Barry Avenue, Oakdale Avenue and Surf Street at Sheridan Road, after the county's photos of 2008. */
const CUT = M.CONCRETE, HW = M.HEWN, SH = M.SHINGLE, INK = 0x24282a;

/** A tower of `n` sides on a corner of a house, windows on the sides that look out, a pointed roof with eaves. */
function tower(p: { frame(x?: number, y?: number, z?: number, a?: number): unknown; draw: Shape; bump(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number): unknown }, x: number, z: number, r: number, n: number, y1: number, tip: number, wall: number, lt: number, roof: number, rows: [y: number, h: number][], turns: number[], ww: number) {
  const D = p.draw; D.cyl(x, z, -0.4, y1, r, r, n, wall, HW, false); for (const [y] of rows) D.cyl(x, z, y - 0.32, y - 0.1, r + 0.08, r + 0.08, n, lt, CUT); D.cyl(x, z, y1 - 0.3, y1, r + 0.06, r + 0.26, n, lt, CUT, false); D.cyl(x, z, y1, tip, r + 0.38, 0.03, n, roof, SH, false); D.cyl(x, z, y1 - 0.06, y1, r + 0.38, r + 0.38, n, roof, 0, true); D.ball(x, tip + 0.15, z, 0.1, 0.3, 0.1, 6, 0x5f8a7c);
  const flat = n < 10 ? Math.cos(Math.PI / n) * r : r - 0.04; for (const a of turns) { p.frame(x, 0, z, a); for (const [y, h] of rows) win(p.draw, flat, y, 0, ww, h, { cols: 1, rows: 2, frame: INK, trim: lt, sill: false }); } p.frame(); p.bump(x - r, x + r, z - r, z + r, -0.4, y1);
}
/** 430 Barry Avenue, 1903: a castle of grey stone with an eight-sided corner, a round tower and two arches between them. */
export function castle430(k: Kit) {
  const a: XZ = [757.9, -1985.6], b: XZ = [769, -1985.9], p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, st = 0x908d86, lt = 0xaaa79e, sl = 0x35383d; hipped(p, 10.8, 21, 7.65, 11.3, 0.3, sl, 0x5f8a7c);
  tower(p, -1.7, 3.5, 2.65, 8, 7.7, 12.6, st, lt, sl, [[1.7, 2.4], [5.2, 2]], [-Math.PI / 4, 0, Math.PI / 4].map((t) => t + Math.PI / 8), 1.25); tower(p, -1.4, -3.9, 2.05, 14, 7.7, 12.9, st, lt, sl, [[1.7, 2.4], [5.2, 2]], [-0.9, 0, 0.9], 0.95);
  const w = 3.9, d = 1.5, Y = 1.2, z = -0.35; D.box(d / 2, Y / 2 - 0.2, z, d, Y + 0.4, w, st, HW, 'b'); D.box(d - 0.2, 4.35, z, 0.44, 0.7, w, st, HW, 'kb'); for (const s of [1.8, 0, -1.8]) { D.cyl(d - 0.22, z + s, Y, 3.1, 0.2, 0.17, 9, lt, CUT, false); D.box(d - 0.22, 3.2, z + s, 0.5, 0.26, 0.5, lt, CUT); p.post(d - 0.22, z + s, 0.2, Y, 3.4); }
  for (const s of [0.9, -0.9]) plainArch(D, d - 0.02, Y, z + s, 1.5, 2.9, lt, { t: 0.24, glass: 0x15171a }); leaf(D, d + 0.02, Y, z - 0.9, 0.9, 2.05, 0x3a2a22, 0x2a2420, 0); D.box(d / 2, 4.75, z, d + 0.14, 0.18, w + 0.14, lt, CUT); D.box(d - 0.14, 5.55, z, 0.26, 0.14, w, lt, CUT); for (let i = 0; i < 9; i++) D.box(d - 0.14, 5.15, z - w / 2 + 0.22 + i * 0.43, 0.2, 0.66, 0.14, lt, CUT, 'tb'); p.bump(0, d, z - w / 2, z + w / 2, -0.4, 5.6);
  for (const s of [0.9, -0.9]) win(D, 0.05, 5.1, z + s, 1, 1.9, { cols: 1, rows: 2, frame: INK, trim: lt, head: 0.22 }); p.frame(d, 0, 0); stair(p, { z: z - 0.9, w: 1.5, y: Y, d: 0.5, stone: 0xa3a097 }); p.frame(); garden(k, a, b, { walks: [[6.8, 3.7]], seed: 101, hedge: true });
}
/** 425 Oakdale Avenue, 1899: a round tower at the left, a porch on four columns, small arches over it, a steep brown roof. */
export function loggia425(k: Kit) {
  const a: XZ = [795.6, -1714.7], b: XZ = [788.2, -1714.4], p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, st = 0xa39e92, lt = 0xc0bbae, rf = 0x5b3f35, H = 9.95; tower(p, -0.1, 1.85, 1.95, 14, H, 14, st, lt, rf, [[1.8, 2.3], [5.1, 2.1], [8.1, 1.1]], [-0.75, 0.1, 0.95], 0.95);
  D.quad([0.35, H, 3.7], [0.35, H, -3.8], [-2.4, 12.8, -3.8], [-2.4, 12.8, 3.7], rf, SH); D.quad([-2.4, 12.8, 3.7], [-2.4, 12.8, -3.8], [-24, 12.8, -3.8], [-24, 12.8, 3.7], 0x6b6862, CUT); for (const s of [3.7, -3.8]) D.quad([0.35, H, s], [-2.4, 12.8, s], [-24, 12.8, s], [-24, H, s], 0x8f7a66, M.BRICK, true); D.box(0.2, H, -1.7, 0.6, 0.26, 4.2, lt, CUT);
  const z = -1.8, w = 3.9, d = 1.9, Y = 1.3; stair(p, { z: -2.7, w: 1.6, y: Y, d, wide: 1.9, stone: 0xb0aca0 }); p.floor(0.02, z - w / 2, d, z + w / 2, Y, 0xb0aca0, CUT, 0.16); D.box(d - 0.08, Y / 2 - 0.3, z + 0.9, 0.16, Y + 0.44, 2.1, st, HW, 'tb'); for (const u of [z + 1.8, z + 0.55, z - 1.8]) { D.cyl(d - 0.25, u, Y, 3.95, 0.17, 0.14, 9, lt, CUT, false); D.box(d - 0.25, 4.02, u, 0.42, 0.18, 0.42, lt, CUT); p.post(d - 0.25, u, 0.17, Y, 4); } D.box(d - 0.2, Y + 0.45, z + 1.2, 0.3, 0.9, 1.2, st, CUT, 'b');
  D.box(d / 2, 4.3, z, d + 0.1, 0.42, w + 0.1, lt, CUT); D.box(d / 2 + 0.05, 4.58, z, d + 0.4, 0.14, w + 0.4, lt, CUT); p.bump(0, d + 0.1, z - w / 2, z + w / 2, 4.1, 4.7); leaf(D, 0.05, Y, -2.7, 1.1, 2.1, 0x3a2a22, lt, 0.3); win(D, 0.05, 1.9, -1, 1.1, 1.8, { cols: 1, rows: 2, frame: INK, trim: lt }); D.box(0.04, 6.4, z, 0.12, 2.6, 4, st, CUT, 'k'); for (const s of [1.25, 0, -1.25]) win(D, 0.1, 5.3, z + s, 0.85, 1.9, { arch: true, cols: 1, rows: 1, frame: INK, trim: lt, surround: 0.17, sill: false }); D.box(0.05, 8.7, z, 0.14, 1.5, 4, st, CUT, 'k'); for (const s of [1.4, 0.47, -0.47, -1.4]) win(D, 0.12, 8.2, z + s, 0.7, 1, { cols: 1, rows: 1, frame: INK, trim: lt, sill: false });
  garden(k, a, b, { walks: [[6.4, 4.2]], seed: 102 });
}
/** 402 to 410 Surf Street, 1952: glass from wall to wall in black frames, slabs of white stone, garden walls with panels of red tile. */
export function glassrow(k: Kit) {
  const a: XZ = [826.5, -1608], b: XZ = [863.2, -1608.9], p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, L = 36.7, bk = 0x202325, wh = 0xdad7ce; D.box(0.03, 3.3, 0, 0.12, 7, L, bk, 0, 'kb'); glaze(D, 0.11, 0.7, 2.75, -L / 2 + 0.2, L / 2 - 0.2, 26, 1, { glass: 0x46525a, bar: bk, lit: 0.4, seed: 3 }); glaze(D, 0.11, 3.7, 6.4, -L / 2 + 0.2, L / 2 - 0.2, 26, 2, { glass: 0x46525a, bar: bk, lit: 0.4, seed: 7 }); D.box(0.2, 6.75, 0, 0.6, 0.2, L + 0.2, bk); D.box(0.12, 3.2, 0, 0.2, 0.7, L, bk, 0, 'k');
  for (let i = 0; i < 5; i++) { const z = L / 2 - 7.34 * (i + 0.5); D.box(0.25, 5, z + (i % 2 ? 1.8 : -1.8), 0.4, 3.6, 2.5, wh, CUT); leaf(D, 0.12, 0.1, z + (i % 2 ? 1.8 : -1.8), 1, 2.2, i % 2 ? 0x8a2f28 : 0x2a2d30, bk, 0); D.box(0.1, 3.5, z + 3.67, 0.36, 7, 0.24, 0x9a7a66, M.BRICK, 'kb'); }
  const f = Math.min(4, reach(k, a, b)), q = (t: number): XZ => [a[0] + ((b[0] - a[0]) * t) / L, a[1] + ((b[1] - a[1]) * t) / L + f]; if (f > 1.4) { const gates = [0, 1, 2, 3, 4].map((i) => 7.34 * (i + 0.5) + (i % 2 ? -1.8 : 1.8)); gardenwall(k, q(0), q(L), { h: 0.85, color: 0xb9b3a5, code: CUT, cap: 0xc9c3b5, gates, gap: 1.5, piers: 0.95 }); const r = k.wall(...q(0), ...q(L)), S = r.draw; for (let i = 0; i < 5; i++) { const t = L / 2 - gates[i] + (i % 2 ? -2.9 : 2.9); S.box(0.19, 0.5, t, 0.04, 0.5, 2.9, 0x8f4636, M.BRICK, 'k'); } garden(k, a, b, { walks: gates.map((g) => [g, 0.2]), fence: 'none', seed: 103 }); }
}
/** 638 Oakdale Avenue, 1880: a pointed gable from wall to wall, a round bay, a porch with one broad arch. */
export function gable638(k: Kit) {
  const a: XZ = [344.7, -1742.3], b: XZ = [351.6, -1742.6], p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, st = 0xaca797, lt = 0xc4bfae, N = 14, z = -1.75, r = 1.55; gablet(D, 0.1, 0, 7, 7.1, 11.4, 19, st, HW, 0x4d4f50, lt, 0.12); p.slopes([0.1, 0], [-18.9, 0], 3.5, 7.1, 11.4); D.box(0.1, 11.9, 0, 0.16, 0.9, 0.16, lt, CUT); D.box(0.1, 11.95, 0, 0.16, 0.16, 0.6, lt, CUT); for (const s of [0.48, -0.48]) win(D, 0.12, 7.9, s, 0.8, 1.4, { cols: 1, rows: 2, frame: INK, trim: lt, head: 0.2 });
  D.cyl(0, z, -0.4, 6.9, r, r, N, st, HW, false); for (const y of [1.2, 4.3, 6.8]) D.cyl(0, z, y - 0.1, y + 0.12, r + 0.08, r + 0.08, N, lt, CUT, true); for (const t of [-0.8, 0, 0.8]) { p.frame(0, 0, z, t); for (const y of [1.6, 4.7]) win(p.draw, r - 0.04, y, 0, 0.9, 2, { cols: 1, rows: 2, frame: INK, trim: lt, sill: false }); } p.frame(); p.bump(-0.5, r, z - r, z + r, -0.4, 6.9);
  const c = 1.55, d = 1.9; D.box(d - 0.2, 2, c, 0.4, 4.8, 3.6, st, HW, 'b'); D.box(d / 2, 4.45, c, d + 0.2, 0.22, 3.8, lt, CUT); plainArch(D, d, 1.3, c, 2.1, 2.7, lt, { t: 0.4, glass: 0x141617 }); D.box(d + 0.04, 2.35, c, 0.05, 2.1, 1, 0x3a2b22, M.BOARDS, 'kb'); p.bump(0, d, c - 1.8, c + 1.8, -0.4, 4.6); for (const [u, v] of [[3, 2.6], [0.4, 3.2], [2, 1.8]]) D.ball(d - 0.1, 4.4 - v * 0.12, u, 0.32, 0.4, 0.7, 6, 0x4d7a3a, M.FOLIAGE); win(D, 0.05, 4.9, c, 1.1, 1.6, { cols: 1, rows: 2, frame: INK, trim: lt, head: 0.2 });
  p.frame(d, 0, 0); stair(p, { z: c, w: 2, y: 1.3, d: 0.4, stone: 0xb5ad9a }); p.frame();
  // The crack toward 634 with its light well is bricked up, or whoever slides off the roof is caught in it.
  volume(p, mine(p, [[351.55, -1752.3], [351.58, -1743], [352.25, -1743], [352.3, -1749.5], [353.4, -1750.5], [353.2, -1751.4], [351.85, -1752.3]]), -0.4, 7, 0x9a876c, M.BRICK, { parapet: 0 }); garden(k, a, b, { walks: [[1.9, 4.2]], fence: 'none', seed: 111 });
}
