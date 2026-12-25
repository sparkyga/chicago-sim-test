import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { gablet, garden, leaf, oriel, stair } from './broadway-fronts';
import { chimney, hipped } from './broadway-houses';
import { plainArch } from './broadway-worship';
import { win } from './broadway-win';

/** Melrose and Roscoe Streets between Broadway and Sheridan Road, after the county's photos of 2008. */
const CUT = M.CONCRETE, B = M.BRICK, HW = M.HEWN, WOOD = M.BOARDS, INK = 0x24282a;

/** A half-round slab against a wall, `r` out, from y to y + h. */
function halfround(D: Shape, z: number, y: number, r: number, h: number, c: number, code: number = CUT, squash = 0.8) { const N = 8, P = (i: number, v: number) => { const a = (Math.PI * i) / N; return [Math.sin(a) * r * squash, v, z + Math.cos(a) * r]; }; for (let i = 0; i < N; i++) { D.quad(P(i, y), P(i + 1, y), P(i + 1, y + h), P(i, y + h), c, code, true); D.quad([0, y + h, z], P(i, y + h), P(i + 1, y + h), P(i + 1, y + h), c, code); D.quad([0, y, z], P(i + 1, y), P(i, y), P(i, y), c, code); } }
/** 441 and 445 Melrose Street: stacks of round balconies under round hoods, a pediment on the door between them. */
export function balconies445(k: Kit) {
  const cr = 0xd6cbb2, br = 0x7d3d31; for (const [a, b, Z, door] of [[[725.9, -2333.7], [720.3, -2333.7], [1.45, -1.45], 0], [[741, -2333.7], [736.7, -2333.6], [0], 9]] as [XZ, XZ, number[], number][]) {
    const p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw; for (const z of Z) { for (const y of [4.5, 7.75]) { halfround(D, z, y, 1.35, 0.3, cr); halfround(D, z, y + 0.3, 1.25, 0.75, br, B); halfround(D, z, y + 1.05, 1.35, 0.14, cr); p.bump(0, 1.05, z - 1.3, z + 1.3, y, y + 1.15); win(D, 0.03, y + 0.35, z, 1.1, 2.1, { cols: 1, rows: 1, frame: INK, trim: cr, sill: false }); } halfround(D, z, 10.9, 1.6, 0.35, cr, CUT, 0.95); halfround(D, z, 11.25, 1.3, 0.2, 0x3d3f42, CUT, 0.95); p.bump(0, 1.4, z - 1.5, z + 1.5, 10.9, 11.4); }
    if (!door) { stair(p, { w: 1.8, y: 1.3, d: 1.1, stone: 0xb5ab98 }); leaf(D, 0.05, 1.3, 0, 1.2, 2.1, 0x2d2a28, cr, 0.3); for (const s of [1, -1]) D.box(0.22, 2.5, s * 0.95, 0.44, 2.6, 0.34, cr, CUT, 'b'); D.box(0.3, 3.92, 0, 0.6, 0.3, 2.6, cr, CUT); gablet(D, 0.5, 0, 2.3, 4.07, 4.75, 0.5, cr, CUT, cr, cr, 0.1); }
  }
  for (const [ax, az, bx, bz] of [[729.4, -2336.5, 725.9, -2336.7], [720.1, -2336.6, 716.2, -2336.3], [736.7, -2336.8, 732.8, -2336.5]]) { const p = k.wall(ax, az, bx, bz), D = p.draw; D.box(0.08, 11.3, 0, 0.3, 0.3, 4, cr, CUT); for (const s of [1.7, -1.7]) { D.box(0, 11.9, s, 0.6, 1, 0.6, br, B); D.box(0, 12.44, s, 0.76, 0.14, 0.76, cr, CUT); } }
  garden(k, [729.4, -2336.5], [716.2, -2336.3], { walks: [[6.3, 0.4]], seed: 51 });
}
/** 501 Roscoe Street, 1892: a great half-round window in orange-red brick, white windows over it, a pale cornice. */
export function round501(k: Kit) {
  const p = k.wall(656.6, -2577.6, 649.7, -2577.5), D = p.draw, br = 0x94482f, cr = 0xd6cbb2; D.box(0.06, 4.2, 0, 0.16, 9, 6.9, br, B, 'kb'); D.box(0.1, 0.5, 0, 0.26, 1.2, 6.9, 0xb9ae9a, CUT, 'kb'); D.box(0.2, 8.5, 0, 0.5, 0.6, 7, cr, CUT); D.box(0.3, 8.9, 0, 0.8, 0.18, 7.2, cr, CUT); for (let i = 0; i < 16; i++) D.box(0.36, 8.2, -3.2 + i * 0.427, 0.26, 0.2, 0.2, cr, CUT, 'k');
  plainArch(D, 0.14, 1.5, 1.2, 2.7, 2.5, 0xb0604a, { t: 0.32 }); D.box(0.2, 2.6, 1.2, 0.06, 0.12, 2.6, cr, 0, 'k'); D.box(0.2, 2, 1.2, 0.06, 1.2, 0.1, cr, 0, 'k'); win(D, 0.14, 5.4, 1.2, 2.4, 1.9, { cols: 3, rows: 2, frame: cr, trim: cr, surround: 0.12 }); win(D, 0.14, 5.4, -2, 1, 1.9, { cols: 1, rows: 2, frame: cr, trim: cr, surround: 0.12 }); leaf(D, 0.14, 1.1, -2, 1.1, 2.3, 0xe0dccf, cr, 0.4); stair(p, { z: -2, w: 1.5, y: 1.1, d: 1.1, stone: 0xb0a897 });
  garden(k, [656.6, -2577.6], [649.7, -2577.5], { walks: [[5.45, 3]], seed: 52, hedge: true });
}
/** 437 Roscoe Street: purple-brown stone, two arches on a short column before the door, an oriel over them, a steep roof with a wide dormer. */
export function brown437(k: Kit) {
  const a: XZ = [668.1, -2578.4], b: XZ = [659.6, -2577.9], p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, st = 0x75594f, lt = 0x8d6f62, sl = 0x43454a, dk = 0x2e2b2d; hipped(p, 8.6, 21.5, 8.2, 12.6, 0.6, sl, dk); D.box(0.02, 10.1, 1.2, 1.4, 2.4, 3.6, dk, WOOD); for (const z of [2.3, 1.2, 0.1]) win(D, 0.73, 9.4, z, 0.8, 1.4, { cols: 1, rows: 2, frame: 0x6a5a52, trim: dk }); gablet(D, 0.75, 1.2, 3.8, 11.3, 12.6, 3, dk, WOOD, sl, dk, 0.2); chimney(p, -3, -2.6, 10, 13.6, 0x7a4a3c, 0.8, 0.7);
  D.box(0.55, 2.4, 0, 1.1, 5.2, 7.9, st, HW, 'b'); D.box(0.6, 5.08, 0, 1.3, 0.2, 8.1, lt, CUT); plainArch(D, 1.1, 1.3, 1.9, 2.1, 2.9, lt, { t: 0.4, glass: 0x141415 }); plainArch(D, 1.1, 1.3, -1.6, 2.4, 2.9, lt, { t: 0.4, glass: 0x141415 }); D.box(1.16, 2.35, -1.6, 0.05, 2.1, 1, 0x4a2c22, WOOD, 'kb'); D.cyl(1.35, 0.15, 1.3, 3.1, 0.2, 0.17, 9, lt, CUT, false); D.box(1.3, 3.2, 0.15, 0.6, 0.3, 0.6, lt, CUT); p.bump(0, 1.1, -3.95, 3.95, -0.4, 5.2);
  oriel(p, a, b, 6, 2.4, 5.4, 8, 1, dk, { d: 0.8, frame: 0xb9b3a6 }); p.frame(1.1, 0, 0); stair(p, { z: -1.6, w: 1.7, y: 1.3, d: 0.8, stone: 0x7d675d }); p.frame(); for (const s of [1, -1]) { const u = -1.6 + s * 1.5; p.box(4.7, 0.6, u, 0.5, 1.6, 0.5, st, HW, 'b'); D.box(4.7, 1.46, u, 0.66, 0.14, 0.66, lt, CUT); } garden(k, a, b, { walks: [[5.9, 4.6]], seed: 53 });
}
/** 509 Roscoe Street: an arch of heavy blocks round the door, two lamps on posts beside the steps. */
export function arch509(k: Kit) {
  const p = k.wall(630.5, -2577.7, 623.7, -2577.6), D = p.draw, st = 0xc3b89e; D.box(0.2, 1.4, 0, 0.4, 3.2, 3.4, st, HW, 'kb'); D.quad([0.41, 1.2, 0.85], [0.41, 1.2, -0.85], [0.41, 3.4, -0.85], [0.41, 3.4, 0.85], 0xe3dfd2, 0); plainArch(D, 0.3, 1.2, 0, 1.7, 2.9, st, { t: 0.55 }); leaf(D, 0.36, 1.2, 0, 1.2, 2.1, 0xe3dfd2, st, 0); stair(p, { w: 1.9, y: 1.2, d: 1.1, stone: 0xb5ab98 }); for (const s of [1, -1]) { D.cyl(2.4, s * 1.5, 0, 2.2, 0.06, 0.05, 6, INK, 0, false); D.ball(2.4, 2.42, s * 1.5, 0.19, 0.22, 0.19, 7, 0xfff3d6, M.LAMP); p.post(2.4, s * 1.5, 0.08, -0.1, 2.5); } garden(k, [633.8, -2577], [619.2, -2577], { walks: [[6.7, 3.4]], seed: 54 });
}
