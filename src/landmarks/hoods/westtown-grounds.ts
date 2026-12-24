import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { clear, group, scenery, type Kit } from '../exteriors/kit';
import { blooms } from '../exteriors/outdoors';
import type { XZ } from '../exteriors/roofs';
import { repave } from '../ground';
import * as P from './parts';

/** Parks and school yards of West Town: what the map has as a bare outline gets its fence, gates, paths' furniture and names. */
const CUT = M.CONCRETE, GRANITE = 0xc2b7a3, Q = Math.PI / 2;
/** Post of granite with a pointed top, as they stand along Pulaski Park since 1914. */
function granite(k: Kit, x: number, z: number, h = 1.7) { const p = k.at(x, z), S = p.draw, w = 0.42; S.box(0, h / 2 - 0.1, 0, w, h + 0.2, w, GRANITE, CUT, 'tb'); for (let i = 0; i < 4; i++) { const a = i * Q, c = Math.cos(a), s = Math.sin(a), r = w / 2, q = (u: number, v: number, y: number) => [c * u + s * v, y, -s * u + c * v]; S.quad(q(r, r, h), q(r, -r, h), q(0, 0, h + 0.24), q(0, 0, h + 0.24), GRANITE, CUT, true); } p.post(0, 0, 0.24, -0.2, h); }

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
  P.bleachers(k.at(-1121, 1574.6, Q));
}
function pulaskiSide(k: Kit) {
  // Along Noble Street the same low fence as in front, with a wide way in at every path.
  P.ironFence(k, [[-1066.4, 1476.5], [-1062.6, 1635.4]], { h: 1.1, gates: [[-1065.6, 1502.2], [-1064.2, 1572.7], [-1063.4, 1604]], gap: 4, leaves: false }); for (const [x, z] of [[-1066.4, 1476.2], [-1065.7, 1500], [-1065.6, 1504.4], [-1064.1, 1570.4], [-1064, 1575], [-1063.3, 1601.7], [-1063.2, 1606.3], [-1062.5, 1635.8]]) granite(k, x, z);
  P.parkSign(k.at(-1068.6, 1576.8, 0.5), { name: 'PULASKI PARK' });
}
function pool(k: Kit) {
  P.chainFence(k, [[-1119.6, 1584], [-1142.4, 1583.8], [-1141.6, 1635.8], [-1119, 1635.4]], { h: 2.2, gates: [[-1122.8, 1584], [-1122.6, 1635.5]], gap: 1.8 }); const [x0, z0, x1, z1] = POOL, y = Math.max(k.ground(x0 - 1.4, z0 + 9), k.ground(x1 + 0.8, z1 - 9)), p = k.at((x0 + x1) / 2, (z0 + z1) / 2, 0.0155, y), S = p.draw, X = (x1 - x0) / 2, Z = (z1 - z0) / 2;
  for (const s of [1, -1]) { S.box(0, 0.05, s * (Z + 0.2), X * 2 + 1.1, 0.18, 0.5, 0xe9e6dc, CUT, 'b'); S.box(s * (X + 0.2), 0.05, 0, 0.5, 0.18, Z * 2, 0xe9e6dc, CUT, 'b'); }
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
  scenery(group(g, 'pulaskistreet', -1105, 1448, 'chunk', pulaskiStreet, pulaskiGarden)); group(g, 'pulaskipark', -1105, 1540, 230, pulaskiPark); group(g, 'pulaskiside', -1065, 1555, 230, pulaskiSide); group(g, 'pulaskipool', -1130, 1610, 230, pool); group(g, 'pulaskispray', -1102.6, 1590.6, 180, spray);
  group(g, 'roweyard', -1182, 1355, 230, roweYard);
  // Playgrounds the map knows only by their outline, and the names of small parks.
  group(g, 'montessoriplay', -1296, 1773, 200, (k) => { P.playground(k.at(-1284, 1773), { size: 3, seed: 2 }); P.playground(k.at(-1318, 1774, Q), { size: 1, seed: 1 }); P.ironFence(k, [[-1260.6, 1788.6], [-1332.2, 1789.4], [-1332.6, 1759.4], [-1295.4, 1758.8], [-1295.4, 1754.4], [-1260.8, 1754]], { h: 1.5, closed: true, gates: [[-1284, 1789], [-1318, 1789.2]], gap: 3 }); });
  group(g, 'cleaverplay', -1224, 1878, 170, (k) => P.playground(k.at(-1222.4, 1874, Q), { size: 2, seed: 4 }));
  group(g, 'park536', -1032, 1402, 180, (k) => { P.playground(k.at(-1036.5, 1405, Q + 0.03), { size: 1, seed: 3 }); P.parkSign(k.at(-1046, 1392, Math.PI), { name: 'PARK 536' }); P.bench(k.at(-1043, 1414, 0)); P.bench(k.at(-1043, 1417.4, 0)); });
  group(g, 'overlook', -575, 1980, 200, (k) => { P.parkSign(k.at(-590, 1960, 0.4), { name: 'GOOSE ISLAND OVERLOOK' }); });
}
