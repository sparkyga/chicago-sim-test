import { board } from './nearnorth-kit';
import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { clear, group, type Kit } from '../exteriors/kit';
import { repave } from '../ground';
import * as P from './parts';

/** Yards and squares of Old Town after the county's aerial photos of 2017 and 2025: the outlines are read from them, the plants and what stands under trees are not to be seen there. */
type XZ = [number, number];
const WALL = 0xc6c0b3;

export function yards(g: Game) {
  // The square before Hemingway House, where Clark Street and Lincoln Avenue meet: paving, three raised beds, a playground on red-brown rubber, a round skylight of the garage below.
  const pave = { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED, [C.PATH]: C.PAVED }, lawn = { [C.PAVED]: C.LAWN, [C.PLAZA]: C.LAWN };
  repave(g, [[1254, 441], [1257, 438], [1262, 446], [1284, 488], [1262, 497.5], [1249.5, 480], [1258, 476], [1254, 468], [1257.6, 466.5], [1254, 459], [1257, 458], [1253.7, 450]], pave);
  for (const [x, z, r] of [[1259, 463, 5.5], [1262, 470, 4], [1259, 484, 4.5]]) clear(g, x, z, r);
  group(g, 'ot-lincolnsquare', 1261, 470, 200, square);
  // Franklin school: the south and east of the yard are grass under trees, paving is only behind the school and between the playgrounds.
  repave(g, [[1187, 1523.5], [1230, 1519], [1230, 1578.5], [1172.5, 1578.5], [1172.5, 1553], [1176, 1547], [1174, 1538], [1180, 1530]], lawn);
  repave(g, [[1117, 1551], [1129.5, 1551], [1129.5, 1578.5], [1117, 1578.5]], lawn);
  // LaSalle school: three courts painted blue between the building and the field.
  for (const [x0, z0, x1, z1] of COURTS) repave(g, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { [C.PAVED]: C.COURT, [C.PLAZA]: C.COURT }, true);
  group(g, 'ot-lasallecourts', 1005, 733, 180, courts);
  // Church of the Three Crosses: parking and the drive behind it, not grass.
  repave(g, [[982, 419.6], [1015.6, 419.2], [1015.6, 428], [990.5, 428], [988, 434], [982, 434]], pave);
  for (const [x, z] of [[988, 424], [997, 424], [1006, 424], [1013, 424]]) clear(g, x, z, 4);
  // Midwest Buddhist Temple: a wide paved way from the sidewalk to the steps, nothing under the small roof.
  repave(g, [[829.8, 594], [844.2, 594], [843.4, 606], [830.6, 606.4]], pave); g.world.clearing([[829.6, 593], [844.4, 593], [844.4, 606.5], [829.6, 606.5]], { cars: false, furniture: false, plants: true }); clear(g, 822.4, 617.4, 3.2);
  // Immaculate Conception and St. Joseph: the small playground beside the school on North Park Avenue, a round bed in the parking lot.
  clear(g, 1180, 1313.2, 4.4); group(g, 'ot-parishplay', 1180, 1313, 180, play);
  repave(g, ring(1129, 1315.4, 5.2), { [C.PARKING]: C.PAVED, [C.LOT_PAINT]: C.PAVED, [C.SERVICE]: C.PAVED }); repave(g, ring(1129, 1315.4, 3.4), { [C.PAVED]: C.LAWN, [C.PARKING]: C.LAWN, [C.LOT_PAINT]: C.LAWN });
}
const ring = (x: number, z: number, r: number): XZ[] => Array.from({ length: 8 }, (_, i): XZ => [x + Math.cos(((i + 0.5) * Math.PI) / 4) * r, z + Math.sin(((i + 0.5) * Math.PI) / 4) * r]);
const COURTS = [[987.7, 722.3, 996.4, 740.6], [1001, 729.5, 1023.6, 740.6]] as const;

/** A raised bed between low walls of concrete: earth and round bushes. */
function bed(k: Kit, c: XZ[], seed: number) {
  for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0])); p.box(0, p.under(0, 0) + 0.2, 0, l + 0.3, 0.75, 0.3, WALL, M.CONCRETE, 'b'); }
  const m: XZ = [(c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2], p = k.at(m[0], m[1]), D = p.draw, y = p.under(0, 0), q = c.map(([x, z]) => [x - m[0], y + 0.42, z - m[1]]); D.quad(q[0], q[1], q[2], q[3], 0x5f4d3b, 0, true);
  p.block(c.map(([x, z]): XZ => [x - m[0], z - m[1]]) as [XZ, XZ, XZ, XZ], y - 0.2, y + 0.42);
  for (let i = 0; i < 9; i++) { const u = 0.16 + 0.68 * ((i * 0.37 + seed * 0.21) % 1), v = 0.12 + (0.76 * i) / 8, e = (a: number) => (q[0][a] * (1 - u) + q[1][a] * u) * (1 - v) + (q[3][a] * (1 - u) + q[2][a] * u) * v, r = 0.45 + ((i * 7 + seed) % 4) * 0.12; D.ball(e(0), y + 0.4 + r * 0.6, e(2), r, r * 0.8, r, 6, [0x54723e, 0x6d8c4b, 0x3f5f38][(i + seed) % 3]); }
}
function square(k: Kit) {
  k.cast = 60; board(k.at(1259.6, 446.6, 0), 0, 0, 0.35, ['DR. FISHER', 'EARLY LEARNING CENTER'], { w: 2.4, h: 0.95, bg: '#2f5d8a' }); // the city's preschool on the ground floor since 2023
  bed(k, [[1262.2, 455.3], [1265.1, 452.6], [1269.2, 460.2], [1266.8, 461.8]], 1); bed(k, [[1262.4, 473.5], [1266.7, 471.1], [1269.9, 477.3], [1265.3, 480.1]], 2); bed(k, [[1265.6, 480.7], [1270.2, 477.9], [1273.4, 484.2], [1268.4, 487.4]], 3);
  P.playground(k.at(1260.3, 464.6, Math.atan2(-12.9, 4.6)), { size: 1, seed: 1, w: 13.4, d: 7, ground: 0x7c4a38, tint: [0x4a4f52, 0xe3b53a, 0xe3b53a, 0x7a9a4a] });
  P.ironFence(k, [[1258.4, 456.8], [1261, 455.6], [1267.6, 468.6], [1257.6, 473.6]], { h: 1.1, gates: [[1264.4, 462.2]], gap: 1.8 });
  // The skylight: a drum of concrete with a lid of dark glass, and the wall of the stair beside it.
  const p = k.at(1258.8, 484.9), D = p.draw, y = p.under(0, 0); D.cyl(0, 0, y - 0.1, y + 0.85, 1.95, 1.95, 20, WALL, M.CONCRETE); D.cyl(0, 0, y + 0.85, y + 1.05, 1.7, 1.45, 20, 0x39464c, M.GLASS); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; D.beam([Math.cos(a) * 1.7, y + 1.02, Math.sin(a) * 1.7], [-Math.cos(a) * 1.7, y + 1.02, -Math.sin(a) * 1.7], 0.07, 0x55595b); } p.post(0, 0, 1.95, y - 0.1, y + 1.05);
  for (const [x, z, a] of [[1270.6, 466, -1.1], [1263.4, 489.6, 0.5]]) P.bench(k.at(x, z, a));
}
function courts(k: Kit) {
  k.cast = 0; const line = (x0: number, z0: number, x1: number, z1: number) => { const p = k.at((x0 + x1) / 2, (z0 + z1) / 2); p.draw.box(0, p.under(0, 0) + 0.012, 0, Math.max(0.07, Math.abs(x1 - x0)), 0.03, Math.max(0.07, Math.abs(z1 - z0)), 0xf1efe8, 0, 'b'); };
  for (const [a, b, c, d] of COURTS) { const x0 = a + 0.4, z0 = b + 0.4, x1 = c - 0.4, z1 = d - 0.4; line(x0, z0, x1, z0); line(x0, z1, x1, z1); line(x0, z0, x0, z1); line(x1, z0, x1, z1); if (c - a > d - b) line((x0 + x1) / 2, z0, (x0 + x1) / 2, z1); else line(x0, (z0 + z1) / 2, x1, (z0 + z1) / 2); }
}
function play(k: Kit) {
  k.cast = 50; P.playground(k.at(1180, 1313.2, Math.PI / 2), { size: 1, seed: 2, w: 9.6, d: 7, ground: 0x4f8a4a });
  P.ironFence(k, [[1175, 1318.6], [1185, 1318.4], [1184.8, 1308.4]], { h: 1.5, gates: [[1184.9, 1311]], gap: 1.8 });
}
