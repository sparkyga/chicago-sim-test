import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { inRing } from '../../world/collision';
import { C } from '../../world/classes';
import { flood, repave, thaw } from '../ground';
import { dice } from '../shows/kit';
import { BOWLS as STEPS, hall } from '../zoo/lionhouse';
import { PENS, WATER } from '../zoo/pens';
import { BASIN } from '../zoo/seapool';
import { clear, group, scenery, type Kit, type Place } from './kit';
import { drift, Meadow } from './meadow';
import type { XZ } from './roofs';
import { HOUSES } from './zoorings';

/** Between the houses and the enclosures of the zoo: one paving instead of stripes, planted beds with a stone edge on the mall, lamps with
 *  banners, bowls of flowers, and green along the fences and at the foot of the walls. */
const ZOO: XZ[] = [[1199, -170], [1203, -62], [1217, -48], [1260, -47], [1267, -57], [1295, -36], [1295, -3], [1324, 42], [1336, 49], [1379, 54], [1404, 98], [1423, 111], [1417, 153], [1430, 184], [1513, 140], [1537, 101], [1523, 42], [1539, 19], [1481, -193], [1465, -201], [1451, -258], [1443, -258], [1437, -333], [1402, -453], [1387, -461], [1350, -468], [1308, -472], [1281, -469], [1256, -403], [1276, -330], [1270, -236], [1249, -185], [1227, -190], [1205, -180]];
/** Beds from the map. The long ones on the mall have their trees in a row. */
const MALL: XZ[][] = [[[1388.3, -210.4], [1412, -208.8], [1412.1, -211.4], [1388.5, -212.9]], [[1378.4, -195.3], [1411.1, -193.1], [1411.2, -195.6], [1378.5, -197.8]], [[1370.3, -211.6], [1385.4, -210.7], [1385.5, -213.2], [1370.5, -214.1]], [[1358.3, -212.4], [1367.3, -211.7], [1367.5, -214.3], [1358.5, -215]], [[1349.1, -197.3], [1375.5, -195.6], [1375.6, -198.1], [1349.2, -199.8]]];
const BEDS: XZ[][] = [[[1308.2, -200], [1312.6, -199.8], [1316.8, -200.7], [1314.3, -203], [1311, -202.5], [1311.1, -201.5], [1308.3, -201.3]], [[1318.4, -203.5], [1319.7, -201.8], [1322.9, -203.7], [1326.3, -207.2], [1321.9, -207.5], [1320.1, -206.1]], [[1274.9, -224.9], [1275.8, -221.8], [1278.6, -219.9], [1281.7, -220.2], [1284.1, -222.2], [1284.7, -225.3], [1283.4, -228.1], [1280.6, -229.5], [1277.5, -229], [1276.2, -228]], [[1287.3, -198.5], [1290, -196.8], [1293.1, -196.4], [1296.5, -197.2], [1299.6, -200], [1295.6, -203.8], [1293.5, -201.8], [1291.8, -203.2]], [[1273.3, -191.3], [1274.2, -189.7], [1275.9, -188.8], [1278.1, -189], [1279.6, -190.1], [1280.2, -192], [1277.2, -194.8], [1274.7, -193.5]], [[1289.5, -207.5], [1291.4, -205.6], [1299.8, -203.4], [1305, -201], [1304.8, -203.1], [1298.8, -206.4], [1294.5, -210.2], [1292.1, -210.2]], [[1325.9, -213.8], [1326.2, -211], [1328.6, -210.7], [1330.7, -218.2], [1330.5, -222.3], [1329.6, -226], [1327.1, -230.9], [1324.6, -233.8], [1322, -235.8], [1319.6, -237], [1316.6, -234.6], [1321.1, -232.3], [1324.8, -228.5], [1327, -223]]];

const CURB = 0xb7aea0, MULCH = 0x57412f, IRON = 0x23282a, WINE = [0x7a2340, 0x8e2c4a, 0x5f1c36, 0x9a3a55], LIMEY = [0x8fb84a, 0xa6c95a, 0x7aa543], HOSTA = [0x6f9a58, 0x86ad6c, 0x5f8a4c], YEW = [0x3f5f36, 0x496b3d, 0x365430], ROSY = [0xe06a8a, 0xf4f0e4, 0xd6456a], SUN = [0xf2c230, 0xe88a2a, 0xf6d560];
const shift = (ring: XZ[], d: number): XZ[] => { const n = ring.length, w = ring.reduce((s, a, i) => { const b = ring[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1; return ring.map((q, i) => { const a = ring[(i + n - 1) % n], b = ring[(i + 1) % n], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], l = Math.hypot(u[0], u[1]) || 1, m = Math.hypot(v[0], v[1]) || 1, nx = u[1] / l + v[1] / m, nz = -(u[0] / l + v[0] / m), k = Math.max(0.35, Math.hypot(nx, nz) ** 2 / 2); return [q[0] + (nx * w * d) / k, q[1] + (nz * w * d) / k]; }); };

/** Stone edge of a bed. */
export function edge(k: Kit, p: Place, ring: XZ[]) {
  const D = p.draw;
  ring.forEach((a, i) => {
    { const y = k.ground(...a); D.cyl(a[0] - k.x, a[1] - k.z, y - 0.16, y + 0.2, 0.12, 0.12, 8, CURB, M.CONCRETE); }
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), c = Math.max(1, Math.round(l / 2.2));
    for (let j = 0; j < c; j++) { const x = a[0] + ((b[0] - a[0]) * (j + 0.5)) / c, z = a[1] + ((b[1] - a[1]) * (j + 0.5)) / c, y = k.ground(x, z); p.frame(x - k.x, y, z - k.z, t); D.box(0, 0.02, 0, l / c + 0.02, 0.36, 0.24, CURB, M.CONCRETE, 'b'); p.bump(-l / c / 2, l / c / 2, -0.12, 0.12, -0.2, 0.2); p.frame(); }
  });
}
/** Leaves of a bed, from its edge to its middle, and the flowers in between. */
export interface Palette { rim: number[]; next: number[]; core: number[]; flowers: number[]; /** The rim is a clipped hedge that stays green. */ hedge?: boolean }
export const HEDGE: Palette = { rim: YEW, next: [0x9fb09c, 0xb3c0ae, 0x8da08c], core: [0x8a3a34, 0x9c4a3c, 0x74302f], flowers: [0xf4f0e4, 0xe2a0b4], hedge: true };
/** What grows in a bed: wine-red leaves along the edge, then taller things and flowers, grasses and evergreens in the middle. */
export function fill(k: Kit, ring: XZ[], P: Meadow, n: number, o: Palette = { rim: n % 3 === 1 ? LIMEY : WINE, next: n % 3 === 1 ? WINE : HOSTA, core: YEW, flowers: n % 2 ? ROSY : SUN }) {
  const q = dice(n * 97 + 5), m = ring.length, flat = new Float32Array(ring.flat());
  const rows: [number, number][] = [[0.38, 0.58], [0.88, 0.7]];
  rows.forEach(([d, gap], e) => { const R = shift(ring, -d); R.forEach((a, i) => { const b = R[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.floor(l / gap); for (let j = 0; j < c; j++) { const x = a[0] + ((b[0] - a[0]) * (j + 0.5)) / c, z = a[1] + ((b[1] - a[1]) * (j + 0.5)) / c; if (!inRing(flat, x, z)) continue; const y = k.ground(x, z) + 0.05; if (e === 0) P.mound(x, y, z, o.hedge ? 0.36 : 0.27 + q() * 0.06, o.hedge ? 0.5 : 0.24 + q() * 0.08, o.rim, { green: o.hedge }); else P.mound(x, y, z, 0.32 + q() * 0.08, (o.hedge ? 0.5 : 0.36) + q() * 0.12, o.next, { flowers: o.flowers }); } }); });
  const X = ring.map((a) => a[0]), Z = ring.map((a) => a[1]), I = new Float32Array(shift(ring, -1.35).flat());
  for (let x = Math.min(...X); x < Math.max(...X); x += 0.8) for (let z = Math.min(...Z); z < Math.max(...Z); z += 0.8) { const u = x + q() * 0.5, v = z + q() * 0.5; if (!inRing(I, u, v) || !inRing(flat, u, v)) continue; const y = k.ground(u, v) + 0.04, s = q(); if (s < 0.4) P.grass(u, y, v, 0.8); else if (s < 0.7) P.mound(u, y, v, 0.42, o.hedge ? 0.85 : 0.55, o.core, { green: !o.hedge }); else P.bloom(u, y, v, s < 0.8 ? 1 : s < 0.9 ? 2 : 3, 0.85); }
}

/** Lamp post with an acorn light; `flag` hangs two banners from it. +x is the way the banners' edge points. */
function lamp(p: Place, x: number, z: number, a: number, flag: number) {
  const y = p.under(x, z), D = p.draw, T = p.thin; p.frame(x, y, z, a);
  D.cyl(0, 0, -0.2, 0.36, 0.15, 0.1, 8, IRON, M.GLOSS); D.cyl(0, 0, 0.36, 3.5, 0.055, 0.045, 7, IRON, M.GLOSS, false); D.cyl(0, 0, 3.46, 3.6, 0.07, 0.12, 8, IRON, M.GLOSS); D.tube([[0, 3.6, 0], [0, 3.72, 0], [0, 3.92, 0], [0, 4.06, 0]], [0.1, 0.17, 0.15, 0.07], 9, 0xfff1d0, M.LAMP); D.cyl(0, 0, 4.05, 4.2, 0.1, 0.015, 8, IRON, M.GLOSS);
  if (flag >= 0) { const c = [[0x8fb93e, 0xc7dc72], [0x3f8fc4, 0x9ccbe6], [0xe08a34, 0xf4c27a], [0x7d5a9c, 0xbfa3d4]][flag % 4]; for (const s of [1, -1]) { for (const h of [3.2, 2.02]) D.beam([0, h, 0], [0, h, s * 0.64], 0.03, IRON); T.quad([0, 2.04, s * 0.1], [0, 2.04, s * 0.6], [0, 3.18, s * 0.6], [0, 3.18, s * 0.1], c[0]); T.quad([s * 0.006, 2.04, s * 0.1], [s * 0.006, 2.04, s * 0.6], [s * 0.006, 2.34, s * 0.6], [s * 0.006, 2.62, s * 0.1], c[1]); } }
  p.frame(); p.post(x, z, 0.1, y - 0.2, y + 3.6);
}
/** Places beside the paths, found once from the map: x, z, and the turn toward the path. */
export const LAMPS: [number, number, number][] = [[1258.5, -398.2, -0.4], [1273.4, -377.7, -0.56], [1276.8, -351.7, -0.18], [1284.5, -327.1, -0.41], [1294.3, -303.8, -0.27], [1304.9, -280.3, -0.77], [1314.6, -255.9, -0.32], [1273.4, -419.2, -2.47], [1293.8, -433.9, -2.29], [1310.5, -451.7, -1.51], [1342.2, -230.1, 2.49], [1429.2, -194.9, 2.69], [1426.7, -170.1, 0.05], [1433.3, -143.9, -3], [1422.8, -118.9, -0.06], [1434.8, -93.7, 3.14], [1423.7, -69, 0.16], [1418.8, -44.9, -3.08], [1412.3, -19.7, 0.06], [1416.3, 6.9, -2.87], [1396.8, 22.4, 0.96], [1376.2, 44.4, -1.62], [1352.3, 38.7, 1.85], [1327.7, 29.3, -1.02], [1436.1, 181.2, -1.96], [1456.9, 165.4, 1.09], [1481.4, 157.2, -2.05], [1498.4, 139.2, 0.63], [1513.4, 115.9, 3.02], [1503.7, 91.3, -0.12], [1506.3, 65.7, 3.09], [1498.2, 40.3, 0.02], [1507.3, 14.3, 2.87], [1232, -139, 0.65], [1234.2, -114.2, 0.09], [1237.4, -90.7, 2.03], [1336.6, -456.2, 1.64], [1364.2, -462.8, 1.93], [1384.1, -446.5, 2.36], [1395.8, -423.6, 2.77], [1403.3, -398.3, 2.97], [1394.8, -374.4, 0.19], [1383.7, -351.1, 0.51], [1297.8, -219.5, 2.33], [1388.7, 66.9, -0.5], [1400.4, 89.7, -0.53], [1433.4, 127.8, -2.99], [1420.3, 151.9, 0.08], [1332.3, 265.2, 2.06], [1342.7, 290.2, 3.08], [1348.2, 311.4, 2.1], [1286, -460.9, 1.2], [1371.9, -73.2, 2.89], [1377.3, -48.1, -0.44], [1394.8, -2.6, -3.13], [1314.7, 7.8, 2.65], [1300.4, -13.8, -0.22], [1306.9, -36.9, -2.29], [1325.7, -54.2, 1.06], [1478.5, 23.3, 2.12], [1453.3, 18.9, -1.45], [1309, -101.4, -0.17], [1447.6, -44.8, -1.69], [1436.9, -11.8, 1.61], [1454.9, -195.3, 1.57], [1475.2, -180.8, -0.35], [1240.8, -162.4, 0.06], [1396.7, -118.8, -1.51], [1303.5, -136.8, -0.83], [1326.1, -147.1, 0.8], [1399.2, -66.2, -1.99], [1359.1, -321.7, -1.67], [1371.2, -292.7, 1.92], [1473.8, -54.2, 1.03], [1470.7, -129.7, 1.54], [1406.6, -95.3, 1.37], [1333.5, -408.6, -0.91], [1278.1, -144, -1.07], [1269.8, -199.7, -2.92], [1378.4, -242.2, 1.64], [1407.2, -339.2, -1.32], [1324.2, -171, -0.29], [1347.3, -277.9, 0.38], [1529.9, 92.7, -1.87], [1358.2, -358.3, 1.53], [1421.7, -219.6, 2.73]];
/** Along both sides of the mall, all with banners. */
export const AVENUE: XZ[] = [[1346.6, -198.7], [1362, -196.0], [1376.9, -196.4], [1394.5, -193.6], [1412.6, -194.1], [1357, -213.8], [1368.9, -213], [1386.9, -211.9], [1400, -208.9], [1413.6, -210.1], [1331.5, -195.5], [1312.5, -197.6], [1283.2, -193.6], [1262.5, -186.2], [1430, -206.5]];

/** Wide bowl of concrete, and the summer flowers in it. */
function bowl(p: Place, x: number, z: number) {
  const y = p.under(x, z), D = p.draw; D.tube([[x, y - 0.05, z], [x, y + 0.12, z], [x, y + 0.16, z], [x, y + 0.34, z], [x, y + 0.56, z], [x, y + 0.6, z]], [0.32, 0.3, 0.36, 0.62, 0.74, 0.7], 14, 0xc9c0ae, M.CONCRETE); D.cyl(x, z, y + 0.4, y + 0.55, 0.64, 0.64, 12, MULCH); p.post(x, z, 0.66, y - 0.3, y + 0.62);
}
function bouquet(k: Kit, x: number, z: number, P: Meadow, n: number, g = k.ground(x, z) + 0.52) {
  const q = dice(n * 31 + 3); for (let i = 0; i < 8; i++) { const a = i * 0.785; P.mound(x + Math.cos(a) * 0.46, g, z + Math.sin(a) * 0.46, 0.24, 0.24 + q() * 0.08, i % 2 ? WINE : LIMEY); } P.grass(x, g, z, 0.85); P.mound(x + 0.15, g, z - 0.12, 0.26, 0.42, HOSTA, { flowers: n % 2 ? ROSY : SUN });
}
export const BOWLS: XZ[] = [[1343.6, -144.8], [1343.9, -155.6], [1420.4, -145.2], [1420.2, -154.4], [1340, -205.2], [1322, -193.3], [1300.5, -192.2], [1271, -183.5], [1424.5, -214.5], [1434.5, -209], [1408.8, -204], [1385, -205.5], [1361.5, -206.8]];

const RINGS = Object.values(PENS).map((q) => new Float32Array(q.ring.flat())), HOMES = Object.values(HOUSES).map(({ ring }) => ring as XZ[]), POOLS = Object.values(WATER).map((r) => new Float32Array((r as XZ[]).flat()));
const GREENS = new Set<number>([C.GRASS, C.LAWN, C.MEADOW, C.WOODS, C.FLOWERS, C.DIRT]);
const FAST = ['cow', 'goat', 'pig', 'pony', 'chicken']; // the farm keeps its short grass

/** What grows along fences and walls in one square of the map. */
const TILE = 72;
function greens(k: Kit, x0: number, z0: number, fine: boolean) {
  const W = k.g.world, P = new Meadow(k.x, k.y, k.z, x0 * 3 + z0 * 7, !fine), q = dice(Math.abs(x0 * 31 + z0) + 11), here = (x: number, z: number) => x >= x0 && x < x0 + TILE && z >= z0 && z < z0 + TILE, soft = (x: number, z: number, r = 0.45) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => GREENS.has(W.classAt(x + a, z + b))), dry = (x: number, z: number) => !POOLS.some((r) => inRing(r, x, z));
  k.look(x0 + TILE / 2, z0 + TILE / 2);
  // Inside the enclosures, along their fences: tufts of tall grass and sedge that nobody mows.
  for (const [id, pen] of Object.entries(PENS)) {
    if (FAST.includes(id)) continue; const R = new Float32Array(pen.ring.flat());
    for (const line of pen.fence as XZ[][]) for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1], [bx, bz] = line[i], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / (l || 1), nz = (bx - ax) / (l || 1);
      for (let d = q() * 0.8; d < l; d += 0.75 + q() * 0.5) {
        const x = ax + ((bx - ax) * d) / l, z = az + ((bz - az) * d) / l; if (!here(x, z)) continue;
        for (const s of [1, -1]) {
          const inn = inRing(R, x + nx * s * 0.7, z + nz * s * 0.7), w = inn ? 0.4 + q() * 1.1 : 0.55 + q() * 0.5, X = x + nx * s * w, Z = z + nz * s * w, f = drift(X, Z, 11, 3), e = q(); if (!soft(X, Z) || !dry(X, Z)) continue;
          if (inn) { if (f > 0.4 && e < 0.62) { if (e < 0.4) P.grass(X, W.surface(X, Z).y, Z, 0.55 + q() * 0.35); else P.sedge(X, W.surface(X, Z).y, Z, 1.1); } }
          else if (!RINGS.some((r) => inRing(r, X, Z)) && f > 0.52 && e < 0.5) { if (e < 0.25) P.mound(X, W.surface(X, Z).y, Z, 0.32 + q() * 0.14, 0.34 + q() * 0.18, HOSTA); else P.mound(X, W.surface(X, Z).y, Z, 0.36 + q() * 0.16, 0.45 + q() * 0.2, YEW, { green: true }); }
        }
      }
    }
  }
  // At the foot of the walls: clipped evergreens, hostas in front of them, now and then flowers.
  for (const ring of HOMES) { const R = new Float32Array(ring.flat()); ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length], l = Math.hypot(bx - ax, bz - az); if (l < 2.6) return; let nx = -(bz - az) / l, nz = (bx - ax) / l; if (inRing(R, (ax + bx) / 2 + nx * 0.3, (az + bz) / 2 + nz * 0.3)) { nx = -nx; nz = -nz; }
    for (let d = 1.1; d < l - 0.9; d += 1.05) {
      const x = ax + ((bx - ax) * d) / l + nx * 0.85, z = az + ((bz - az) * d) / l + nz * 0.85; if (!here(x, z) || !soft(x, z, 0.6) || !soft(x + nx * 0.7, z + nz * 0.7, 0.3) || HOMES.some((h) => h !== ring && inRing(new Float32Array(h.flat()), x, z)) || drift(x, z, 14, 5) < 0.3) continue;
      const y = W.surface(x, z).y; P.mound(x, y, z, 0.5 + q() * 0.1, 0.72 + q() * 0.3, YEW, { green: true }); if (q() < 0.6) { const X = x + nx * 0.72, Z = z + nz * 0.72; P.mound(X, W.surface(X, Z).y, Z, 0.3 + q() * 0.08, 0.3 + q() * 0.1, q() < 0.6 ? HOSTA : LIMEY, q() < 0.5 ? { flowers: q() < 0.5 ? ROSY : SUN } : {}); }
    }
  }); }
  if (!P.size) return;
  const m = P.mesh(), near = W.lite ? 32 : 55; k.extra.push(m); k.each.push((_, d) => { m.visible = fine ? d < near : d >= near && d < 145; });
}

/** The part of a yard that hooves and paws have worn bare: its outline, drawn in by one to four metres, now more, now less. */
function worn(ring: XZ[], seed: number, lo = 0.9, hi = 4.2): XZ[] {
  const n = ring.length, out: XZ[] = [], R = new Float32Array(ring.flat()), rand = (i: number) => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
  let d = 0;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % n], l = Math.hypot(bx - ax, bz - az); let nx = -(bz - az) / l, nz = (bx - ax) / l; if (!inRing(R, (ax + bx) / 2 + nx * 0.3, (az + bz) / 2 + nz * 0.3)) { nx = -nx; nz = -nz; }
    for (let t = Math.min(1.4, l / 2); t < l; t += 2.6) { const k = d / 5.2, f = k - Math.floor(k), e = f * f * (3 - 2 * f), w = lo + (hi - lo) * (rand(Math.floor(k)) * (1 - e) + rand(Math.floor(k) + 1) * e), x = ax + ((bx - ax) * t) / l + nx * w, z = az + ((bz - az) * t) / l + nz * w; if (inRing(R, x, z)) out.push([x, z]); d += 2.6; }
  });
  return out;
}

/** Everything between the houses. */
export function zooGrounds(g: Game) {
  repave(g, ZOO, { [C.PATH]: C.PLAZA, [C.MEADOW]: C.GRASS }, true); repave(g, [[1308, 262], [1313, 272], [1322, 326], [1353, 387], [1363, 391], [1398, 381], [1405, 365], [1404, 324], [1385, 282], [1386, 246], [1377, 238], [1372, 215], [1325, 236], [1325, 250]], { [C.PATH]: C.PLAZA }, true);
  // Bare earth in the yards with hooves, sand under the giraffes; the slopes at the edges stay green.
  const soft = [C.LAWN, C.GRASS, C.MEADOW, C.WOODS], to = (k: number) => Object.fromEntries(soft.map((c) => [c, k]));
  (['grevy', 'deer', 'ostrich', 'kangaroo', 'camel', 'rhino'] as const).forEach((id, i) => repave(g, worn(PENS[id].ring as XZ[], i + 1), to(C.DIRT), true));
  repave(g, PENS.giraffe.ring as XZ[], to(C.LAWN), true); repave(g, worn(PENS.giraffe.ring as XZ[], 9, 0.2, 2.4), to(C.INFIELD), true); repave(g, worn(PENS.dog.ring as XZ[], 12, 1.5, 6), to(C.DIRT), true);
  // Grey slabs of the map in the seal pool, and the lawn in the beds.
  flood(g, Array.from({ length: 24 }, (_, i): XZ => [1294.5 + Math.cos(i * 0.2618) * 13.4, -166.6 + Math.sin(i * 0.2618) * 13.4]), [C.ROCK], C.POND, 5.26, true);
  thaw(g, Array.from({ length: 24 }, (_, i): XZ => [1294.5 + Math.cos(i * 0.2618) * 16, -166.6 + Math.sin(i * 0.2618) * 16])); // the seals keep it open
  repave(g, BASIN, { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED }, true);
  for (const r of [...MALL, ...BEDS]) { repave(g, shift(r, 1.1), { [C.LAWN]: C.PLAZA, [C.GRASS]: C.PLAZA }, true); repave(g, r, { [C.LAWN]: C.TIES, [C.GRASS]: C.TIES, [C.FLOWERS]: C.TIES, [C.PLAZA]: C.TIES }, true); }
  // The beds and bowls in three parts, with a plainer version of the plants from further away.
  const plant = (id: string, x: number, z: number, beds: XZ[][], bowls: XZ[], first: number) => group(g, `zoobeds${id}`, x, z, 170, (k) => {
    const near = g.world.lite ? 34 : 60, p = k.at(k.x, k.z, 0, 0); k.look(x, z); k.cast = 0;
    for (const r of beds) edge(k, p, r);
    for (const [a, b] of bowls) bowl(p, a - k.x, b - k.z);
    for (const fine of [true, false]) {
      const P = new Meadow(k.x, k.y, k.z, first * 13 + 1, !fine); beds.forEach((r, i) => fill(k, r, P, first + i)); bowls.forEach(([a, b], i) => bouquet(k, a, b, P, first + i)); for (const [a, y, b] of STEPS) if (Math.abs(a - x) < 40) bouquet(k, a, b, P, Math.round(a + b), y);
      const m = P.mesh(); k.extra.push(m); k.each.push((_, d) => { m.visible = fine ? d < near : d >= near && d < 150; });
    }
  });
  plant('E', 1393, -204, MALL.slice(0, 3), BOWLS.filter(([x]) => x > 1375), 0); plant('W', 1355, -205, MALL.slice(3), BOWLS.filter(([x]) => x > 1335 && x <= 1375), 3); plant('P', 1297, -208, BEDS, BOWLS.filter(([x]) => x <= 1335), 5);
  // Lamps, by neighbourhood, and the light they throw on the ground at night. The lanterns in the porches of the Lion House count too.
  g.world.lamps([...AVENUE, ...LAMPS.map(([x, z]): XZ => [x, z])], 0.85); g.world.lamps([hall(-34, 0.2), hall(34.2, 0.2)], 0.6);
  const all = [...AVENUE.map(([x, z], i): [number, number, number, number] => [x, z, Math.PI / 2 + 0.067, i]), ...LAMPS.filter(([x, z]) => !AVENUE.some(([a, b]) => Math.hypot(a - x, b - z) < 9)).map(([x, z, a], i): [number, number, number, number] => [x, z, a, i % 4 === 0 ? i / 4 : -1])], parts = new Map<string, typeof all>();
  for (const l of all) { const id = `${Math.floor(l[0] / 230)},${Math.floor(l[1] / 230)}`; parts.set(id, [...(parts.get(id) ?? []), l]); }
  for (const [id, L] of parts) { const x = L.reduce((s, l) => s + l[0], 0) / L.length, z = L.reduce((s, l) => s + l[1], 0) / L.length; group(g, `zoolamps${id}`, x, z, 290, (k) => { k.cast = 0; const p = k.at(k.x, k.z, 0, 0); for (const [a, b, t, f] of L) lamp(p, a - k.x, b - k.z, t, f); }); }
  for (const [x, z] of [...AVENUE, ...BOWLS]) clear(g, x, z, 0.9, { trees: false });
  for (let x = 1192; x < 1545; x += TILE) for (let z = -474; z < 190; z += TILE) for (const fine of [false, true]) scenery(group(g, `zoogreen${fine ? 1 : 0}:${x},${z}`, x + TILE / 2, z + TILE / 2, fine ? 80 : 165, (k) => greens(k, x, z, fine)));
}
