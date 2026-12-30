import { M } from '../../game/art';
import { awning, SANS, write, type Kit } from '../exteriors/kit';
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
    if (a[0] < 473.5) { D.box(0.14, 0.8, 0, 0.36, 1.7, l + 0.1, 0x6b4534, B, 'kb'); D.box(0.1, 2.25, 0, 0.26, 1.3, l + 0.1, cr, CUT, 'k'); glaze(D, 0.24, 1.75, 2.55, -l / 2 + 1, -l / 2 + 9.4, 6, 1, { glass: 0x33434d, bar: 0x4a4038, lit: 0.8, seed: 4 }); }
  }
  { const p = k.at(475, -2254.6), D = p.draw; D.cyl(0, 0, 3, 6.4, 1.9, 1.9, 14, cr, CUT, false); D.cyl(0, 0, 6.4, 6.7, 2.15, 2.15, 14, 0xd8ccb2, CUT); }
}
/** 3212 Broadway, after a street photo of 2023: two floors of limestone with one wide low arch of glass, on the left a tower of glass with a screen on top, set back over the right half a glass storey under a white roof
 *  that swings like a wave, the tan house of 1910 behind. The walls of the page end at the edge of the two floors. */
export function wave3212(k: Kit) {
  const p = k.wall(452.9, -2262.3, 452.6, -2278.3), D = p.draw, st = 0xcfc6b0, bar = 0xeceeec, G = 0x4c6d86, L = 9.1, H = 17.4, tz = 4.9, tw = 5.9, mass = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, c: number, code: number) => { D.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c, code, 'b'); };
  // the arch over the ground floor: a wall of stone with the opening cut out of it, glass behind
  D.box(0.12, 5.25, -0.1, 0.24, 1.1, 15.8, st, CUT, 'k'); for (const [z, w] of [[7.1, 1.4], [-6.75, 2.5]]) D.box(0.12, 2.35, z, 0.24, 4.7, w, st, CUT, 'kb'); D.box(0.1, 0.25, 0.45, 0.22, 0.5, 12, st, CUT, 'kb');
  const N = 12, z0 = 6.4, z1 = -5.5, f = (i: number) => 3.7 + Math.sin((Math.PI * i) / N) * 1; for (let i = 0; i < N; i++) { const a = z0 + ((z1 - z0) * i) / N, b = z0 + ((z1 - z0) * (i + 1)) / N; D.quad([0.24, f(i), a], [0.24, f(i + 1), b], [0.24, 4.75, b], [0.24, 4.75, a], st, CUT, true); D.beam([0.26, f(i), a], [0.26, f(i + 1), b], 0.1, 0xb9ae97, CUT); } glaze(D, 0.05, 0.5, 4.7, z1, z0, 9, 3, { glass: 0x33434d, bar: 0x3c4246, lit: 0.6, seed: 5 });
  p.board(8, 0.5, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'LAKEVIEW ATHLETIC CLUB', w / 2, h / 2, w, h * 0.9, '#5a5650', { font: SANS, weight: 600 }); }, 0.27, 5.3, 0.4, { px: 60, cut: true }); D.box(0.16, 5.9, 0, 0.36, 0.16, 16, 0xe0d9c6, CUT);
  // the second floor behind glass, the tower
  glaze(D, 0.08, 6.1, 8.2, -5.6, 1.6, 6, 1, { glass: G, bar, lit: 0.4, seed: 3 }); D.box(0.1, L - 0.35, -3, 0.3, 0.8, 10, 0xe4dfd0, CUT, 'k'); D.box(0.1, 7.4, -6.9, 0.2, 3, 2.2, st, CUT, 'k');
  mass(-9, 0.12, tz - tw / 2, tz + tw / 2, L - 0.5, H, 0xe2e2dc, 0); D.box(0.06, (6 + H) / 2, tz, 0.12, H - 6, tw, 0xe2e2dc, 0, 'k'); for (const [y, h] of [[6.2, 1.9], [8.9, 3], [12.8, 3.9]]) glaze(D, 0.14, y, y + h, tz - tw / 2 + 0.35, tz + tw / 2 - 0.35, 4, 2, { glass: G, bar, lit: 0.35, seed: y }); glaze(p.frame(-4.5, 0, tz - tw / 2, Math.PI / 2).draw, 0.02, 10.6, H - 0.7, -4, 4, 5, 3, { glass: G, bar, lit: 0.3, seed: 7 }); p.frame();
  for (let i = 0; i < 5; i++) { const z = tz - 2.4 + i * 1.2; D.box(-1.2, H + 0.95, z, 0.06, 1.7, 1.05, 0xa99d8e, M.MESH); } D.box(-1.2, H + 1.85, tz, 0.1, 0.1, 6, 0x8b8378);
  // set back: the glass storey, its roof, the old house
  mass(-13, -3.4, -8, 1.95, L - 0.2, 12.2, 0xd9d3c4, CUT); glaze(p.frame(-3.4, 0, 0, 0).draw, 0.03, L + 0.5, 12, -6.2, 1.6, 7, 1, { glass: G, bar, lit: 0.4, seed: 8 }); p.frame(); for (let i = 0; i < 10; i++) { const w = (t: number): [number, number] => [12.5 + Math.sin(t * Math.PI * 1.7 + 2.2) * 0.75 + t * 0.5, 1.9 - 10.1 * t], [a, q] = w(i / 10), [b, r] = w((i + 1) / 10); D.quad([-2.2, a, q], [-2.2, b, r], [-13, b, r], [-13, a, q], 0xe8e9e6, 0, true); D.quad([-2.2, a - 0.35, q], [-2.2, b - 0.35, r], [-2.2, b, r], [-2.2, a, q], 0xf2f2ee, 0, true); D.quad([-3.4, 12.1, q], [-3.4, 12.1, r], [-3.4, b, r], [-3.4, a, q], 0xd9d3c4, 0, true); }
  mass(-32, -13, -7.9, 7.9, L - 0.2, 16.2, 0xb09a72, B); for (const y of [10.2, 13.2]) for (const z of [-6.4, -4, -1.6, 0.8]) win(p.frame(-13, 0, 0, 0).draw, 0.03, y, z, 0.95, 1.8, { cols: 1, rows: 2, frame: 0xe4e2d6, trim: st }); p.frame(); D.box(-22.5, 16.3, 0, 19.3, 0.2, 16.1, 0xcdc4b0, CUT); p.bump(-9, 0.12, tz - tw / 2, tz + tw / 2, L, H + 0.4);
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
