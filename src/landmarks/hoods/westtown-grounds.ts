import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { clear, group, scenery, write, type Kit } from '../exteriors/kit';
import { blooms } from '../exteriors/outdoors';
import type { XZ } from '../exteriors/roofs';
import { flat, roofed, walls } from '../exteriors/roofs';
import { along, own } from '../exteriors/house';
import { win } from '../exteriors/facade';
import { repave } from '../ground';
import * as P from './parts';

/** Parks and school yards of West Town: what the map has as a bare outline gets its fence, gates, paths' furniture and names. */
const CUT = M.CONCRETE, GRANITE = 0xc2b7a3, Q = Math.PI / 2;
/** Post of granite with a pointed top, as they stand along Pulaski Park since 1914. */
function granite(k: Kit, x: number, z: number, h = 1.7) { const p = k.at(x, z), S = p.draw, w = 0.42; S.box(0, h / 2 - 0.1, 0, w, h + 0.2, w, GRANITE, CUT, 'tb'); for (let i = 0; i < 4; i++) { const a = i * Q, c = Math.cos(a), s = Math.sin(a), r = w / 2, q = (u: number, v: number, y: number) => [c * u + s * v, y, -s * u + c * v]; S.quad(q(r, r, h), q(r, -r, h), q(0, 0, h + 0.24), q(0, 0, h + 0.24), GRANITE, CUT, true); } p.post(0, 0, 0.24, -0.2, h); }

/** Curb of concrete and square posts with cut corners between two points, the iron stands on it. Open where a gate is. */
function curb(k: Kit, a: XZ, b: XZ, gates: XZ[] = [], gap = 4) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), n = Math.round(l / 4.8), free = (x: number, z: number, r: number) => gates.every((g) => Math.hypot(g[0] - x, g[1] - z) > r), q = (e: number): XZ => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
  for (let i = 0; i <= n; i++) { const [x, z] = q(i / n); if (free(x, z, gap / 2 + 0.2)) { const p = k.at(x, z, t), S = p.draw; S.box(0, 0.55, 0, 0.4, 1.3, 0.4, 0xb5ac98, CUT, 'b'); S.box(0, 1.24, 0, 0.28, 0.1, 0.28, 0xb5ac98, CUT, 'b'); p.post(0, 0, 0.22, -0.2, 1.2); } }
  const m = Math.round(l / 1.2); for (let i = 0; i < m; i++) { const [x, z] = q((i + 0.5) / m); if (free(x, z, gap / 2 + 0.5)) { const p = k.at(x, z, t); p.draw.box(0, 0.02, 0, l / m + 0.01, 0.24, 0.34, 0xb5ac98, CUT, 'blr'); } }
}
/** Lattice mast with floodlights for the ball field, `h` high. */
function mast(k: Kit, x: number, z: number, a: number, h = 21) {
  const p = k.at(x, z, a), S = p.draw, r = (y: number) => 0.62 - (y / h) * 0.32, n = 11, c = 0x2b2f33, at = (i: number, y: number) => [[1, 1], [1, -1], [-1, -1], [-1, 1]][i % 4].map((e) => e * r(y)); const P = (i: number, y: number) => { const [u, v] = at(i, y); return [u, y, v]; };
  for (let i = 0; i < 4; i++) { S.beam(P(i, -0.2), P(i, h), 0.1, c); for (let j = 0; j < n; j++) { const y0 = (h * j) / n, y1 = (h * (j + 1)) / n; S.beam(j % 2 ? P(i, y0) : P(i + 1, y0), j % 2 ? P(i + 1, y1) : P(i, y1), 0.05, c); } }
  S.box(0, h + 0.1, 0, 0.9, 0.12, 3.4, c); S.box(0, h + 1, 0, 0.12, 0.12, 3.4, c); for (const y of [h + 0.45, h + 1.35]) for (const v of [-1.3, -0.45, 0.45, 1.3]) { S.box(0.25, y, v, 0.35, 0.5, 0.6, 0x3b4044); S.box(0.44, y, v, 0.03, 0.42, 0.52, 0xe6e8e4, M.GLASS); } p.block([[-0.65, -0.65], [0.65, -0.65], [0.65, 0.65], [-0.65, 0.65]], -0.2, h);
}
/** Bath house by the pool: tan brick, a row of small dark windows high up, low hipped roofs with a green gutter; two wings reach south. */
export const BATH: XZ[] = [[-1119.11, 1608.01], [-1118.4, 1634.08], [-1104.07, 1633.58], [-1104.17, 1627.02], [-1099.75, 1626.9], [-1099.5, 1633.47], [-1085.17, 1633.13], [-1085.88, 1607.06]];
function bathhouse(k: Kit) {
  const p = k.at(-1102.1, 1617.3, 0.0215, 5.35), S = p.draw, R = own(p, BATH), T = 0xbc9d72, TRIM = 0xcfc3a8, E = 4.1, ROOF = 0x6d5549;
  walls(S, R, -1, E, T, M.BRICK); p.block(R, -1, E); flat(S, R, E - 0.05, 0x5b5148);
  along(p, R, (l) => { S.box(0.05, -0.1, 0, 0.1, 0.8, l + 0.1, TRIM, CUT, 'kb'); if (l < 5) return; const n = Math.floor(l / 2.6), w = Math.min(1.7, l / n - 0.7); for (let i = 0; i < n; i++) win(S, 0.01, 2.15, -l / 2 + (l * (i + 0.5)) / n, w, 1.25, { cols: 2, rows: 2, frame: 0x553a2e, trim: TRIM, lit: i % 4 === 1 }); });
  const o = { hipA: 7, hipB: 7, over: 0.8 }, code = M.SHINGLE; roofed(p, [-16.8, 0], [16.2, 0], 10, E, 7, ROOF, code, o); for (const u of [-9.4, 9.6]) roofed(p, [u, 4], [u, 16.3], 7.2, E, 6.4, ROOF, code, { hipB: 6, wall: ROOF, over: 0.8 });
  p.frame(); for (const [x, z, w, d] of [[-0.3, -10.8, 34.6, 0.14]]) S.box(x, E - 0.25, z, w, 0.16, d, 0x4f7a5e);
  // Doors to the deck, and a line of them under the eaves of the yard between the wings.
  p.frame(-17.05, 0, 4, Math.PI); S.box(0.04, 1.3, 0, 0.1, 2.7, 2.2, 0x4a3328); S.box(0.1, 1.3, 0, 0.02, 2.4, 0.06, 0x241a14); p.frame(-0.1, 0, 9.7, -Math.PI / 2); S.box(0.04, 1.2, 0, 0.1, 2.5, 2, 0x4a3328); p.board(3.4, 0.4, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'PULASKI POOL', w / 2, h / 2, w * 0.96, h * 0.86, '#4b3a28', { weight: 700 }); }, 0.05, 2.85, 0, { on: true, cut: true, px: 60 }); p.frame();
}
/** Picnic shelter by Noble Street: posts of dark timber, trusses, a roof of pale ribbed metal that is closed below, and two tables under it. */
export const SHELTER: XZ[] = [[-1080.4, 1611.4], [-1080.3, 1615.8], [-1070.4, 1615.5], [-1070.5, 1611.1]];
function shelter(k: Kit) {
  const p = k.at(-1075.4, 1613.45, 0.0215), S = p.draw, W = 0x4b392d, T = 0xd9ddd8, E = 2.7, R = 4.3, L = 5.6, H = 2.75; p.box(0, 0.02, 0, L * 2, 0.12, H * 2, 0xb9b3a4, CUT);
  for (const u of [-4.6, -1.55, 1.55, 4.6]) { for (const v of [2.1, -2.1]) { S.box(u, E / 2, v, 0.2, E, 0.2, W, 0, 'tb'); p.post(u, v, 0.14, -0.2, E); S.beam([u, 1.9, v], [u, E - 0.05, v * 0.62], 0.12, W); } S.box(u, E, 0, 0.16, 0.22, 4.5, W); S.beam([u, E, 0], [u, R - 0.2, 0], 0.14, W); } for (const v of [2.1, -2.1]) S.box(0, E + 0.05, v, L * 2 - 0.5, 0.2, 0.16, W);
  const e = E - 0.12; for (const s of [1, -1]) { S.quad([-L, e, s * H], [L, e, s * H], [L, R, 0], [-L, R, 0], T, M.CORRUGATED, true); S.quad([-L, e - 0.14, s * H], [L, e - 0.14, s * H], [L, R - 0.14, 0], [-L, R - 0.14, 0], 0x8a6a48, M.BOARDS, true); S.box(0, e - 0.06, s * H, L * 2, 0.18, 0.08, W); for (const u of [L, -L]) { S.quad([u, e - 0.16, s * H], [u, e + 0.03, s * H], [u, R + 0.03, 0], [u, R - 0.16, 0], W, 0, true); } }
  for (const u of [L - 0.95, -L + 0.95]) S.quad([u, E, 2.35], [u, E, -2.35], [u, R - 0.15, 0], [u, R - 0.15, 0], 0x8a6a48, M.PLANKS, true); p.slopes([-L, 0], [L, 0], H, E, R);
  for (const u of [-2.9, 2.9]) { S.box(u, 0.76, 0, 1.9, 0.07, 0.8, 0x8a6a48, M.BOARDS); for (const v of [0.75, -0.75]) { S.box(u, 0.45, v, 1.9, 0.06, 0.28, 0x8a6a48, M.BOARDS); p.block([[u - 0.95, v - 0.14], [u + 0.95, v - 0.14], [u + 0.95, v + 0.14], [u - 0.95, v + 0.14]], 0, 0.48); } for (const q of [-0.65, 0.65]) { S.beam([u + q, 0.05, 0.7], [u + q, 0.74, 0.25], 0.08, W); S.beam([u + q, 0.05, -0.7], [u + q, 0.74, -0.25], 0.08, W); S.box(u + q, 0.4, 0, 0.07, 0.07, 1.6, W); } p.block([[u - 0.95, -0.4], [u + 0.95, -0.4], [u + 0.95, 0.4], [u - 0.95, 0.4]], 0, 0.8); }
}
/** Pool deck of Pulaski Park, with the house beside it. */
const DECK: XZ[] = [[-1142.6, 1583.6], [-1141.6, 1636], [-1118.4, 1635.6], [-1119.2, 1583.4]], POOL = [-1139.4, 1587.1, -1121.4, 1632.7];
function pulaskiStreet(k: Kit) {
  // Low iron between granite along Blackhawk Street, open at the tower and at the little porch.
  P.ironFence(k, [[-1067.4, 1447.9], [-1112.6, 1449]], { h: 1.1, gates: [[-1085, 1448.3], [-1099, 1448.6]], gap: 2.6, leaves: false }); P.ironFence(k, [[-1128.4, 1449.4], [-1142.6, 1449.7]], { h: 1.1, gates: false });
  for (const [x, z] of [[-1067, 1447.9], [-1083.4, 1448.2], [-1086.6, 1448.3], [-1097.4, 1448.5], [-1100.6, 1448.6], [-1112.9, 1449], [-1128.1, 1449.4], [-1142.9, 1449.7]]) granite(k, x, z);
  const r = k.at(-1131, 1447.9, Q); P.parkSign(r, { name: 'PULASKI PARK' });
}
function pulaskiGarden(k: Kit) {
  // Beds before the loggia behind a low fence: hydrangeas, zinnias, whatever grows.
  P.ironFence(k, [[-1121, 1478.6], [-1089.6, 1477.9]], { h: 0.8, gates: [[-1105.4, 1478.2]], gap: 3.4, leaves: false }); const p = k.at(-1105.4, 1476.9), tints = [[0xe8e6cf, 0xf2f0df], [0xd9508a, 0xe8743c, 0xf0c23c], [0xb04a9a, 0xe0567a], [0xf0c23c, 0xe8e6cf]];
  for (let i = 0; i < 18; i++) { const u = i < 9 ? -14.8 + i * 1.5 : 2.6 + (i - 9) * 1.5, v = (i % 3) * 0.35 - 0.3; blooms(p, u, p.under(u, v), v, 0.75, i % 4 ? 0.5 : 0.85, tints[i % 4], i + 3, 9); }
}
function pulaskiPark(k: Kit) {
  P.backstop(k.at(-1141, 1570.6, Math.PI / 4)); for (const [x, z, a] of [[-1131, 1574.6, Q], [-1144, 1561, 0]]) P.bench(k.at(x, z, a));
  for (const [x, z] of [[-1078, 1504.6], [-1092, 1504.9], [-1118, 1505.6], [-1132, 1505.9]]) P.bench(k.at(x, z, -Q)); for (const [x, z] of [[-1070, 1574.6], [-1084, 1574.8]]) P.bench(k.at(x, z, -Q)); P.drinkingFountain(k.at(-1112.5, 1504.6)); P.drinkingFountain(k.at(-1066.6, 1574.6));
  P.bleachers(k.at(-1121, 1574.6, Q)); mast(k, -1123, 1580.4, 0.9); mast(k, -1105.1, 1512.5, -2.2);
}
function pulaskiSide(k: Kit) {
  // Along Noble Street the same low fence as in front, with a wide way in at every path.
  P.ironFence(k, [[-1066.4, 1476.5], [-1062.6, 1635.4]], { h: 1.1, gates: [[-1065.6, 1502.2], [-1064.2, 1572.7], [-1063.4, 1604]], gap: 4, leaves: false }); for (const [x, z] of [[-1065.7, 1499.9], [-1065.6, 1504.5], [-1064.1, 1570.4], [-1064, 1575.1], [-1063.3, 1601.7], [-1063.2, 1606.3]]) granite(k, x, z);
  curb(k, [-1066.4, 1476.5], [-1062.6, 1635.4], [[-1065.6, 1502.2], [-1064.2, 1572.7], [-1063.4, 1604]], 5);
  P.parkSign(k.at(-1068.6, 1576.8, 0.5), { name: 'PULASKI PARK' });
}
function pool(k: Kit) {
  P.ironFence(k, [[-1119.6, 1584], [-1142.4, 1583.8], [-1141.6, 1635.8], [-1119, 1635.4]], { h: 2, gates: [[-1122.8, 1584], [-1122.6, 1635.5]], gap: 1.8 }); const [x0, z0, x1, z1] = POOL, y = Math.max(k.ground(x0 - 1.4, z0 + 9), k.ground(x1 + 0.8, z1 - 9)), p = k.at((x0 + x1) / 2, (z0 + z1) / 2, 0.0155, y), S = p.draw, X = (x1 - x0) / 2, Z = (z1 - z0) / 2;
  for (const s of [1, -1]) { S.box(0, 0.05, s * (Z + 0.2), X * 2 + 1.1, 0.18, 0.5, 0xe9e6dc, CUT, 'b'); S.box(s * (X + 0.2), 0.05, 0, 0.5, 0.18, Z * 2, 0xe9e6dc, CUT, 'b'); }
  for (const s of [1, -1]) for (const z of [-19, -6, 7, 19]) for (const e of [0.3, -0.3]) S.tube([[s * (X - 0.15), 0.05, z + e], [s * (X - 0.12), 0.85, z + e], [s * (X + 0.2), 1, z + e], [s * (X + 0.6), 0.8, z + e], [s * (X + 0.7), 0, z + e]], [0.03, 0.03, 0.03, 0.03, 0.03], 5, 0xd5dadb, M.GLOSS);
  for (const [u, s] of [[-X, 1], [X, -1]] as const) for (const z of [-13, 11]) { const e = u - s * 0.9; for (const q of [0.45, -0.45]) { S.beam([e - s * 0.3, 0, z + q], [e, 1.8, z + q], 0.07, 0xf1efe6); S.beam([e - s * 1.1, 0, z + q], [e - s * 0.6, 2.4, z + q], 0.07, 0xf1efe6); } S.box(e - s * 0.25, 1.8, z, 0.6, 0.07, 0.96, 0xf1efe6); S.box(e - s * 0.52, 2.2, z, 0.06, 0.5, 0.96, 0xc8392f); for (let i = 0; i < 4; i++) S.box(e - s * 0.2 + s * i * 0.04, 0.35 + i * 0.38, z, 0.06, 0.06, 0.9, 0xf1efe6); p.block([[Math.min(e - s * 1.1, e), z - 0.5], [Math.max(e - s * 1.1, e), z - 0.5], [Math.max(e - s * 1.1, e), z + 0.5], [Math.min(e - s * 1.1, e), z + 0.5]], 0, 1.8); }
}
const spray = (k: Kit) => { P.sprayPool(k.at(-1102.6, 1590.6), { r: 6.4, seed: 1 }); for (const [x, z, a] of [[-1093.6, 1590, Math.PI], [-1103, 1600.4, Q]] as const) P.bench(k.at(x, z, a)); };

/** Yard of Rowe Elementary: asphalt behind a black fence that stands open, a hoop at either end. */
function roweYard(k: Kit) {
  P.ironFence(k, [[-1199.4, 1395.4], [-1167.6, 1394.9], [-1169, 1306]], { h: 1.9, gates: [[-1168.2, 1355.6], [-1167.9, 1385], [-1168.8, 1316]], gap: 4.4 });
  for (const [x, z, a] of [[-1184, 1391.5, Q], [-1185, 1334, -Q]] as const) hoop(k, x, z, a); P.schoolSign(k.at(-1171.4, 1361.6, 0), { name: 'ROWE SCHOOL', lines: ['WELCOME', 'READ EVERY DAY'], wall: 0x92604f });
}
/** Basket on a bent post, looking along +x. */
function hoop(k: Kit, x: number, z: number, a: number) { const p = k.at(x, z, a), S = p.draw; S.tube([[0, -0.1, 0], [0, 2.6, 0], [0.35, 3.2, 0], [1.05, 3.3, 0]], [0.07, 0.07, 0.06, 0.05], 6, 0x3b3f42, M.GLOSS); S.box(1.1, 3.4, 0, 0.05, 1.05, 1.75, 0xe9e8e2); S.box(1.13, 3.25, 0, 0.02, 0.45, 0.6, 0xc8452f); S.tube(Array.from({ length: 11 }, (_, i) => [1.4 + Math.cos((i / 10) * Math.PI * 2) * 0.23, 3.05, Math.sin((i / 10) * Math.PI * 2) * 0.23]), Array(11).fill(0.02), 4, 0xd8602f); p.post(0, 0, 0.12, -0.2, 3); }

export function grounds(g: Game) {
  repave(g, DECK, { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED, [C.WOODS]: C.PAVED });
  repave(g, [[-1200, 1395.4], [-1167.8, 1394.8], [-1169.2, 1328], [-1200.4, 1328]], { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED });
  clear(g, -1131, 1610, 13, { furniture: false }); clear(g, -1102.6, 1590.6, 8, { furniture: false }); clear(g, -1140, 1569, 5); g.world.clearing([[-1198, 1393], [-1171, 1392], [-1172, 1322], [-1198, 1322]], { cars: false });
  scenery(group(g, 'pulaskistreet', -1105, 1448, 'chunk', pulaskiStreet, pulaskiGarden)); group(g, 'pulaskipark', -1105, 1540, 230, pulaskiPark); group(g, 'pulaskiside', -1065, 1555, 230, pulaskiSide); group(g, 'pulaskipool', -1130, 1610, 230, pool); group(g, 'pulaskibath', -1102, 1617, 'chunk', bathhouse); group(g, 'pulaskishelter', -1075, 1613, 'chunk', shelter); group(g, 'pulaskispray', -1102.6, 1590.6, 180, spray);
  group(g, 'roweyard', -1182, 1355, 230, roweYard);
  repave(g, [[-1333.4, 1758.4], [-1333.1, 1790.4], [-1259.6, 1789.6], [-1259.9, 1753.2], [-1295.4, 1753.5], [-1295.4, 1758]], { [C.PLAYGROUND]: C.PAVED });
  // Playgrounds the map knows only by their outline, and the names of small parks.
  group(g, 'montessoriplay', -1296, 1773, 200, (k) => { P.playground(k.at(-1284, 1773), { size: 3, seed: 2 }); P.playground(k.at(-1318, 1774, Q), { size: 1, seed: 1 }); P.ironFence(k, [[-1260.6, 1788.6], [-1332.2, 1789.4], [-1332.6, 1759.4], [-1295.4, 1758.8], [-1295.4, 1754.4], [-1260.8, 1754]], { h: 1.5, closed: true, gates: [[-1284, 1789], [-1318, 1789.2]], gap: 3 }); });
  group(g, 'cleaverplay', -1224, 1878, 170, (k) => P.playground(k.at(-1222.4, 1874, Q), { size: 2, seed: 4 }));
  group(g, 'park536', -1032, 1402, 180, (k) => { P.playground(k.at(-1036.5, 1405, Q + 0.03), { size: 1, seed: 3 }); P.parkSign(k.at(-1046, 1392, Math.PI), { name: 'PARK 536' }); P.bench(k.at(-1043, 1414, 0)); P.bench(k.at(-1043, 1417.4, 0)); });
  // The round corner of Lozano School carries its name; Peabody has a fence and a hoop beside it.
  group(g, 'lozano', -1235, 1212, 200, (k) => { P.nameStone(k.wall(-1240, 1226.8, -1216, 1226.33), 'RUDY LOZANO SCHOOL', { x: 0.06, y: 4.55, h: 0.6, plate: 0xd8ccb0 }); P.flagpole(k.at(-1213, 1231.6), { flag: 'both' }); });
  group(g, 'peabodyyard', -1167, 2225, 170, (k) => { P.ironFence(k, [[-1174.6, 2233.6], [-1161.6, 2233.9]], { h: 1.7, gates: [[-1168, 2233.8]], gap: 3.4 }); hoop(k, -1163, 2220, Math.PI); });
  group(g, 'overlook', -575, 1980, 200, (k) => { P.parkSign(k.at(-590, 1960, 0.4), { name: 'GOOSE ISLAND OVERLOOK' }); for (const [x, z, a] of [[-592, 1967, 0.4], [-580, 1984, 0.3], [-571, 2003, 0.2]]) P.bench(k.at(x, z, a)); });
}
