import { M } from '../../game/art';
import { awning, type Kit } from '../exteriors/kit';
import { glaze } from '../exteriors/facade';
import type { XZ } from '../exteriors/roofs';
import { gablet, garden, leaf, stair } from './broadway-fronts';
import { plainArch } from './broadway-worship';
import { win } from './broadway-win';

/** Broadway from Belmont Avenue to Roscoe Street, after the county's photos of 2008. */
const CUT = M.CONCRETE, B = M.BRICK;

/** Pressed metal on a bay of the map, from corner to corner: a panel, a window and a cornice on every floor. */
function metalbay(k: Kit, line: XZ[], y0: number, y1: number, floors: number, c: number, lt: number) {
  const h = (y1 - y0) / floors; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5) continue; const p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, n = l > 3 ? 2 : 1; D.box(0.03, (y0 + y1) / 2, 0, 0.14, y1 - y0, l + 0.06, c, 0, 'kb');
    for (let f = 0; f < floors; f++) { const y = y0 + f * h; for (let j = 0; j < n; j++) { const w = l / n; if (w > 0.75) win(D, 0.1, y + h * 0.3, -l / 2 + w * (j + 0.5), Math.min(1.35, w - 0.3), h * 0.56, { cols: 1, rows: 2, frame: 0xe4e2d6, trim: lt, sill: false }); } D.box(0.14, y + h * 0.24, 0, 0.14, 0.12, l + 0.12, lt, 0, 'k'); D.box(0.16, y + h * 0.93, 0, 0.2, 0.18, l + 0.16, lt, 0, 'k'); }
    D.box(0.26, y1 + 0.12, 0, 0.6, 0.36, l + 0.3, lt); D.box(0.2, y1 - 0.2, 0, 0.36, 0.3, l + 0.2, c, 0, 'k'); }
}
/** 3241 to 3255 Broadway at Melrose: a round corner and three broad bays of green metal between walls of red brick. */
export function green3241(k: Kit) {
  const c = 0x6f8f6a, lt = 0x8aa681, y0 = 4.4, y1 = 15.6; metalbay(k, [[470.5, -2399.7], [469.9, -2398.8], [469.9, -2393.5], [470.9, -2392.5]], y0, y1, 3, c, lt); metalbay(k, [[470.9, -2386.5], [470.1, -2386.3], [470.2, -2379.8], [470.8, -2379.8]], y0, y1, 3, c, lt); metalbay(k, [[471.1, -2375.3], [470.3, -2374], [470.4, -2368.5], [471.5, -2367.7]], y0, y1, 3, c, lt);
  metalbay(k, [[471.4, -2360.8], [471.1, -2359.3], [471.4, -2358.6], [472.9, -2357.5], [474.5, -2358.2]], y0, y1 + 0.7, 3, c, lt); metalbay(k, [[484.1, -2358], [485, -2357.5], [486.2, -2357.5], [487.6, -2358.4]], y0, y1, 3, c, lt);
}
/** 3201 Broadway at Belmont: cream plaster in bands round the corner of the store, a brick wall with a hedge along Belmont Avenue. */
export function round3201(k: Kit) {
  const cr = 0xcbbea2, dk = 0xa9997c; for (const [a, b, h] of [[[473.2, -2280.9], [473.7, -2257.2], 5.4], [[473.7, -2257.2], [474, -2255.4], 5.4], [[474, -2255.4], [474.6, -2254.1], 5.4], [[474.6, -2254.1], [476.4, -2252.8], 5.4], [[476.4, -2252.8], [477.7, -2252.4], 5.4], [[477.7, -2252.4], [495.2, -2253], 5.4], [[495.2, -2253], [516.6, -2253.4], 9.5]] as [XZ, XZ, number][]) {
    const p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]); D.box(0.14, (2.9 + h) / 2, 0, 0.36, h - 2.9, l + 0.12, cr, CUT); D.box(0.22, h + 0.06, 0, 0.6, 0.2, l + 0.3, 0xd8ccb2, CUT); for (let y = 3.5; y < h - 0.2; y += 0.62) D.box(0.33, y, 0, 0.03, 0.05, l, dk, 0, 'k'); D.box(0.1, 2.75, 0, 0.3, 0.18, l, dk, CUT, 'k');
  }
}
/** 3212 Broadway: a glass hall over a lower one of pale stone, a brick tower with an arched door up a flight of steps, a white roof that swings up like a wave. */
export function wave3212(k: Kit) {
  const p = k.wall(452.9, -2262.3, 452.6, -2278.3), D = p.draw, st = 0xcfc8b8, bar = 0xe6e8e6, H = 17.7; D.box(0.15, H / 2 - 0.3, 4.2, 0.5, H + 0.4, 7.6, 0x8fa3a8, 0, 'b'); glaze(D, 0.42, 0.4, H - 0.2, 0.6, 7.8, 5, 12, { glass: 0x4f6872, bar, lit: 0.5, seed: 9 }); for (const y of [4.4, 8.6, 12.8, H]) D.box(0.45, y, 4.2, 0.16, 0.3, 7.7, bar);
  p.box(1.4, 3.4, 4.9, 2.8, 7.4, 6.2, st, CUT, 'b'); glaze(D, 2.83, 0.5, 6.5, 2.1, 7.7, 4, 4, { glass: 0x4f6872, bar, lit: 0.6, seed: 5 }); D.box(1.4, 7.2, 4.9, 3, 0.2, 6.4, bar);
  D.box(0.1, 1.6, -3.6, 0.3, 4, 5.4, st, CUT, 'kb'); plainArch(D, 0.26, 1.2, -3.2, 2.2, 2.9, st, { t: 0.36, glass: 0x2b363c }); for (const s of [0.55, -0.55]) leaf(D, 0.3, 1.2, -3.2 + s, 0.95, 2.1, 0x3d5a78, 0xe6e8e6, 0); stair(p, { z: -3.2, w: 3, y: 1.2, d: 1.4, stone: 0xbab4a6 }); for (const y of [8.6, 12]) win(D, 0.03, y, -5.4, 0.8, 1.7, { arch: true, cols: 1, rows: 2, frame: 0xe4e2d6, trim: st, surround: 0.16 });
  const N = 10, f = (t: number) => H + 0.5 + Math.sin(t * Math.PI * 1.4 - 0.5) * 1.1; for (let i = 0; i < N; i++) { const z0 = 0.5 - (9 * i) / N, z1 = 0.5 - (9 * (i + 1)) / N, a = f(i / N), b = f((i + 1) / N); D.quad([0.7, a, z0], [0.7, b, z1], [-6, b + 0.3, z1], [-6, a + 0.3, z0], 0xe4e5e2, 0, true); D.quad([0.7, a - 0.28, z0], [0.7, b - 0.28, z1], [0.7, b, z1], [0.7, a, z0], 0xf0f0ec, 0, true); D.quad([0.05, H - 0.4, z0], [0.05, H - 0.4, z1], [0.05, b - 0.2, z1], [0.05, a - 0.2, z0], 0xa68f69, B); } p.bump(-6, 0.7, -8.5, 0.5, H, H + 0.6);
}
/** The low shops: awnings at 3218 and 3232, round tops of cream tile over the row at 3301. */
export function shops3218(k: Kit) {
  { const p = k.wall(452.6, -2290.1, 452.1, -2322.3), D = p.draw; D.box(0.08, 5.5, 0, 0.3, 0.3, 32.2, 0xeceae4, CUT); for (const z of [13.6, 7.6, 1.6, -4.4, -10.4]) awning(p, z, 3.8, 3.1, 1.1, 0x26282c); }
  { const p = k.wall(452.1, -2322.3, 451.9, -2335.2), D = p.draw; for (const [z, c] of [[4.4, 0xd9cfae], [0.2, 0x2a3f86], [-4.2, 0x2a3f86]] as const) awning(p, z, 3.8, 3.1, 1.2, c); for (const z of [6.2, 2, -2.2, -6.2]) { D.box(0.04, 4.75, z, 0.4, 0.5, 0.5, 0xc9b98f, CUT); D.ball(0.04, 5.2, z, 0.2, 0.24, 0.2, 7, 0xd8ccb0, CUT); } }
}
export function shops3301(k: Kit) {
  const p = k.wall(467.3, -2526.5, 468.8, -2481.7), D = p.draw, cr = 0xd6c8a4, ye = 0xd2b866, N = 8; D.box(0.06, 4.55, 0, 0.26, 0.2, 44.8, 0xe2d8bf, CUT); for (let i = 0; i < 8; i++) { const z = -19.6 + i * 5.6; D.box(0.08, 4.05, z, 0.14, 0.6, 4.4, ye, B, 'k'); D.box(0.08, 2.3, z - 2.8, 0.26, 4.6, 0.4, cr, CUT, 'tb'); D.box(0.06, 4.9, z - 2.8, 0.36, 0.6, 0.5, cr, CUT); awning(p, z, 4.6, 3, 1.1, i % 3 === 1 ? 0x5a3a2c : i % 3 ? 0x2c3a34 : 0x3a2a26);
    if (i % 2) continue; const P = (j: number, r: number): [number, number] => [4.6 + Math.sin((Math.PI * j) / N) * r * 0.55, z + Math.cos((Math.PI * j) / N) * r]; for (let j = 0; j < N; j++) { const [a, b] = P(j, 2), [c, d] = P(j + 1, 2), [e, f] = P(j, 1.6), [g, h] = P(j + 1, 1.6); D.quad([0.12, 4.6, z], [0.12, 4.6, z], [0.12, g, h], [0.12, e, f], ye, B); D.quad([0.2, e, f], [0.2, a, b], [0.2, c, d], [0.2, g, h], cr, CUT, true); D.quad([0.2, a, b], [-0.2, a, b], [-0.2, c, d], [0.2, c, d], cr, CUT, true); D.quad([-0.2, 4.6, z], [-0.2, 4.6, z], [-0.2, a, b], [-0.2, c, d], cr, CUT); } }
}
/** 3348 Broadway: a white pointed gable with carved edges on two brackets over the door of a small greystone. */
export function parsonage(k: Kit) {
  const a: XZ = [421, -2570.8], b: XZ = [418.3, -2576.8], p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, wh = 0xeae7de, z = -1.6; stair(p, { z, w: 1.6, y: 1, d: 1.1, stone: 0xb0a897 }); D.box(0.2, 2.6, z, 0.4, 3.4, 2, wh, 0, 'kb'); plainArch(D, 0.4, 1, z, 1.2, 2.7, wh, { t: 0.18 }); leaf(D, 0.42, 1, z, 0.95, 2, 0x4a4f52, wh, 0); gablet(D, 1.3, z, 2.3, 4.1, 5.6, 1.3, wh, M.BOARDS, 0x55595c, wh, 0.2); for (const s of [1, -1]) { D.beam([0.1, 3, z + s], [1.2, 4.1, z + s], 0.12, wh); D.box(1.2, 3.8, z + s * 1.05, 0.12, 0.6, 0.12, wh); } p.bump(0, 1.4, z - 1.2, z + 1.2, 4, 5.2); garden(k, a, b, { walks: [[4.9, 3]], seed: 91, sides: false });
}
