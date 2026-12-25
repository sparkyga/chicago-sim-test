import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { group, type Kit } from '../exteriors/kit';
import { lay } from '../ground';
import { band, oval, rim, type XZ } from './parks-kit';
import { INSIDE } from './parks-rings.data';

/** The map paves whatever a closed footpath or a turning circle goes round. Here the grass comes back, after the county's aerial photo of 2025. */
const FROM = [C.PLAZA, C.PAVED, C.SIDEWALK, C.SERVICE, C.STREET, C.ALLEY, C.PARKING, C.GRASS, C.LAWN, C.WOODS];
/** Planted islands in the middle of a round drive: middle, radii, whether shrubs fill them. */
const ISLANDS: [x: number, z: number, rx: number, rz: number, full: boolean, id: string][] = [
  [219.8, 1511.4, 7.6, 7.6, false, 'eugenie'], [1922.1, 955.9, 8, 8, false, 'northblvd'], [1295.8, 88.8, 6.6, 11.8, true, 'brauer'], [1212.5, -2591.8, 7.2, 7.2, false, 'harbor'], [-1927.4, -1586.3, 7.8, 6.6, true, 'surfwest'],
  [1643.8, -683.8, 6.8, 6.8, true, 'fullerton'], [-540.2, 1338.7, 6.7, 6.7, true, 'goose'], [-969.4, 2055.4, 3.8, 3.8, false, 'augustaend'], [1555.8, 423, 4.8, 4.8, false, 'garibaldi'], [243, 1443, 3.2, 3.2, true, 'courtwest'], [280, 1442, 3.2, 3.2, true, 'courteast'],
];
/** Garden and way round the lawn of the houses on Park Lane, in the middle of their drive. */
const LANE: XZ[] = [[-1184.6, -1261.4], [-1177.2, -1261.4], [-1175.4, -1258.6], [-1164, -1258.6], [-1164, -1246.4], [-1161.4, -1243.8], [-1161.4, -1231], [-1163.4, -1229], [-1163.4, -1216], [-1176.2, -1216], [-1177.2, -1213.8], [-1181, -1213.8], [-1183.8, -1216.2], [-1180, -1220.4], [-1180, -1252.2], [-1183.8, -1254.2]];

function island(k: Kit, x: number, z: number, rx: number, rz: number, full: boolean) {
  rim(k, oval(x, z, rx, rz, 0, 20), { w: 0.3, up: 0.1 }); if (!full) return;
  const n = Math.round(rx * rz * 0.24) + 3; for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.4) / n) * 0.8, p = k.at(x + Math.cos(a) * rx * r, z + Math.sin(a) * rz * r), y = p.under(0, 0), s = 0.55 + ((i * 7) % 5) * 0.1; p.draw.ball(0, y + s * 0.4, 0, s, s * 0.75, s, 6, [0x4f7a3a, 0x5c8743, 0x46693a][i % 3], M.FOLIAGE, -0.4); }
}
export function rings(g: Game) {
  for (const [look, ring] of INSIDE) lay(g, ring, C[look], look === 'WOODS' ? C.WOODS : C.LAWN, FROM);
  lay(g, LANE, C.LAWN, C.LAWN, FROM); for (const L of [[[-1183, -1263], [-1178, -1254], [-1174.4, -1248], [-1173.4, -1240]], [[-1173.4, -1235], [-1174, -1226], [-1178, -1219], [-1181.4, -1211.6]], [[-1169, -1237], [-1157, -1237]]] as XZ[][]) lay(g, band(L, 1.7), C.SIDEWALK, C.PATH); lay(g, oval(-1172.4, -1237, 3.4), C.SIDEWALK, C.PATH); lay(g, oval(-1172.4, -1237, 1.7), C.FLOWERS, C.LAWN);
  for (const [x, z, h] of [[-1181.2, -1256, 8], [-1176.4, -1224, 7], [-1168, -1251, 8], [-1177.6, -1243.6, 6.4], [-1166.6, -1223.6, 7.4], [-1167, -1242.6, 6]]) g.world.plant(x, z, h, h * 0.36);
  for (const [x, z, rx, rz, full, id] of ISLANDS) { lay(g, oval(x, z, rx, rz, 0, 20), C.LAWN, C.LAWN, FROM); group(g, `pk-ring-${id}`, x, z, 170, (k) => { k.cast = 0; island(k, x, z, rx, rz, full); }); }
}
