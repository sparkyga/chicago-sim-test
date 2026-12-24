import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { C, isWater } from '../../world/classes';
import { paving, weeds } from './crossings';
import { group, type Kit } from './kit';

/** What holds the banks of the North Branch: sheet piling, timber, concrete, and stones and reeds where nothing does. The quays are the
 *  mapped ones; where exactly the water starts and how high the land is comes from the ground as the game draws it. */

/** Quays as flat lists of x and z, and their kinds in even parts: s steel sheet piling, t timber piles, c concrete. */
const QUAYS: [string, number[]][] = [
  ['c', [-2761.6, -1381.8, -2799.3, -1464.9, -2801.4, -1466.4, -2807.3, -1468.5, -2826.8, -1473.9, -2829.8, -1474.3, -2831.3, -1473.9, -2832, -1473]],
  ['s', [-2545.9, -1311.1, -2517.8, -1168.8, -2454.9, -972.5, -2443.5, -959.1, -2357.8, -932.4]],
  ['s', [-2357.8, -932.4, -2235, -892.8, -2130.2, -820.4, -2058, -765.8, -2048.3, -757.7, -2042.4, -750.9, -2030.2, -731.2, -2016.9, -704.9]],
  ['c', [-2002.6, -535.4, -1991.1, -514.1]],
  ['s', [-1884.1, -316.9, -2018, -456.6, -2056.9, -494]],
  ['s', [-1867.4, -373.5, -1805.3, -321.6, -1797.4, -323.1]],
  ['s', [-1671.8, -298.9, -1610.7, -303, -1542.9, -289.3]],
  ['sc', [-1517.2, -267.8, -1497, -254.4, -1496.7, -254.9, -1498.3, -256, -1497, -257.8, -1493.2, -255.2, -1494.8, -252.9, -1481, -243.4, -1455, -189.7, -1449.6, -192.4]],
  ['st', [-1446.1, -164.6, -1438.5, -149.6, -1411.6, -105, -1408, -98.1, -1409.2, -97, -1378.2, -58, -1375.5, -57, -1348.1, -21.6, -1314.9, 45.3, -1302.1, 68.4, -1301.4, 68.1]],
  ['s', [-1487.9, -116.4, -1507.4, -162.4]],
  ['s', [-1301.4, 68.1, -1276.5, 119, -1251.7, 162.7, -1225.5, 191.6, -1210.1, 202.9]],
  ['s', [-1306.6, 145.8, -1308, 141.9, -1307.3, 140, -1315.6, 128.3]],
  ['c', [-1221.3, 265.9, -1226.8, 253.4, -1303.3, 145.5, -1306.6, 145.8]],
  ['c', [-1204.4, 333.6, -1207, 326.1, -1208.7, 304.6, -1213.8, 291.7, -1217.7, 293]],
  ['s', [-1162.1, 344.8, -1144.9, 416.6]],
  ['s', [-1147.3, 496, -1148.2, 494.7, -1155.2, 498.9, -1161.4, 494.1, -1165.6, 489.2, -1187.5, 417, -1201.4, 353.9]],
  ['ts', [-723.7, 638, -721.2, 636.5, -789.8, 556.8, -874.5, 495, -898.4, 480.4, -905.1, 478.6, -928.7, 463.5, -937.4, 461, -944.2, 460.6, -953.9, 466.2, -958.3, 472.9, -984.4, 489.1, -1037.1, 516, -1046.6, 519.5, -1067.2, 521.4, -1079.3, 520.6, -1080.7, 515.6, -1108.5, 519.1, -1141.1, 504.8, -1144.8, 499.7]],
  ['s', [-719.8, 1125.3, -699.9, 1045.3, -663.1, 1047, -645.4, 1046.8, -610.1, 1043.9, -594.4, 1042, -593.6, 1035.8]],
  ['sctsc', [-527.3, 1050.7, -517.7, 1056.6, -448.3, 1064.1, -395.6, 1072.4, -321.3, 1196.8, -183.5, 1412.8, -137.8, 1489.5, -138.5, 1490, -101.2, 1549.8, -99.9, 1548.9, -67.2, 1601, -38.9, 1617.1, -34.6, 1624, -32.3, 1630.9, -27, 1639, -21.4, 1645.1, 70, 1791.2, 81.5, 1808.2]],
  ['t', [-377.2, 1193.3, -405.3, 1146.3, -417.6, 1128.7, -433.6, 1110.8, -453.8, 1101.2]],
  ['cs', [-461.1, 1101.3, -467.9, 1101.4, -480.1, 1107.3, -480, 1113.6, -476.3, 1113.6, -475.5, 1222.6, -598, 1224.6, -628.9, 1308.7, -632.8, 1416.7, -633.4, 1428.1, -635.9, 1445.9]],
  ['c', [-178.6, 1506.9, -276.7, 1350.2, -285.5, 1335.1]],
  ['c', [-687.5, 1439.8, -682.3, 1399.9]],
  ['c', [-704.6, 1600.7, -686.2, 1439.9, -687.5, 1439.8]],
  ['c', [-635.9, 1445.9, -637.2, 1448.5, -635, 1451.2, -637.6, 1480.1, -638.4, 1482, -640.5, 1483.6, -640, 1486.6]],
  ['st', [-640, 1486.6, -648.2, 1577.3, -652.5, 1616.2, -653.4, 1699.5, -647.7, 1729.3, -591.4, 1820.9, -591.3, 1822.3]],
  ['s', [-674.7, 1809.9, -674, 1809.3, -681.1, 1801.2, -688.7, 1785.3, -702.6, 1718.6, -703.7, 1718.6, -713.7, 1661.7, -705.8, 1600.7]],
  ['s', [-648.9, 1823.4, -651.9, 1820.8, -667.9, 1815.8, -674.7, 1809.9]],
  ['c', [154.9, 2025.5, 150.2, 2020.4, 45.5, 1880, 12.6, 1836.9, 12.4, 1827.8]],
  ['s', [77.6, 1829.4, 77.8, 1833.5, 90, 1863.1, 129.2, 1921.2]],
  ['s', [-570.3, 1841.1, -570.2, 1845.9, -560.4, 1849.7, -543.9, 1880.7, -521.2, 1918.9]],
  ['t', [-584.4, 1913.8, -617, 1872.3, -616, 1871.7, -633.3, 1848.9, -635.3, 1849, -636.4, 1842.1]],
  ['s', [-521.2, 1918.9, -491.5, 2007.6]],
  ['csct', [-491.5, 2007.6, -493.6, 2018.3, -491.7, 2035.5, -472.6, 2073.5, -427.9, 2116.5, -351.8, 2149.9, -149.4, 2200.4, -99.8, 2232.4, -75, 2251.5, -75.6, 2252.3, 38.4, 2360.9, 96.3, 2408, 109.5, 2416.7, 167.3, 2420.3]],
  ['cs', [191, 2415.5, 195.9, 2415.1, 349.2, 2433.7, 351.1, 2435.8, 364.9, 2437.6, 379.2, 2416.4, 300.7, 2223.2, 269.6, 2155.1, 184.5, 2045.6, 184.4, 2041.5, 178.7, 2036.3]],
  ['s', [-164.8, 2241.9, -181.4, 2232.1, -243.6, 2220.6, -305.8, 2213, -326.6, 2213.8]],
];
/** Middle of the river from Belmont to the canal's end, and of the canal behind Goose Island. */
export const RIVER = [
  [-3150, -1788.7, -3111.9, -1761.5, -3045.8, -1642.2, -3004.9, -1582.5, -2982.4, -1558.5, -2935.6, -1526.1, -2912.9, -1519.8, -2780.8, -1495.7, -2774.4, -1492.2, -2770.1, -1486.9, -2716.8, -1377.1, -2710.1, -1358.9, -2703.7, -1341.2, -2666.8, -1287.5, -2582, -1229.4, -2547.8, -1171.2, -2478, -963.3, -2470.7, -951.1, -2460.6, -941.5, -2391.2, -913.8, -2335.9, -904.1, -2320.3, -902, -2234.4, -866, -2161.9, -820.7, -2099.9, -770.5, -2068, -740.1, -2049.3, -711.7, -2034.9, -665.7, -2023.5, -561.2, -2021.2, -509.8, -2016, -491.9, -1917.6, -386, -1844.3, -313.9, -1811.1, -293, -1714, -270.3, -1631.7, -266.7, -1578, -251.4, -1518.6, -232, -1499, -213, -1473.2, -151.1, -1433.7, -78.3, -1378.3, -18.2, -1296.3, 127.7, -1260, 180.4, -1208, 245.5, -1157, 448.4, -1147.8, 463.5, -1120.2, 481.5, -1105.1, 491.4, -1076.8, 496.3, -1054.9, 494.4, -948.2, 431.1, -924.1, 429, -898.9, 442.2, -771.2, 538.1, -702.7, 608.9, -671.5, 661.3, -651, 709.6, -631.2, 802.1, -565.2, 999.5, -564.8, 1025, -564.1, 1074.5, -617.4, 1211.7, -643.3, 1277.4, -648.6, 1302.3, -682.8, 1654.5, -682.2, 1681.7, -673, 1731.2, -663.2, 1760, -652.6, 1779.5, -631.5, 1806.3, -605.7, 1849, -565, 1897.5, -538.9, 1937, -523.4, 1978.8, -508.4, 2059.1, -490, 2089.9, -465, 2116.7, -438.8, 2137.5, -394, 2160.1, -343.7, 2179.7, -170.7, 2214, -118.7, 2247, -37.4, 2320.6, 55.9, 2415.6, 78.5, 2427.7, 103.2, 2435.2],
  [-564.1, 1074.5, -438.4, 1088, -414.8, 1099.4, -381, 1143.8, -132.8, 1537.7, -88.1, 1617, 2.3, 1736.6, 35.6, 1785.5, 40.2, 1798.6, 43.8, 1840.3, 49.5, 1851.2, 77.5, 1883.7, 107.7, 1933.5, 146.2, 1989.8, 182, 2011.5, 284.9, 2151.8, 305.2, 2187.2, 357.1, 2323.4, 395.6, 2411],
];
type Stop = { x: number; z: number; ux: number; uz: number; s: number };
/** Points at even steps along a line, with the direction there. */
export function along(L: number[], step: number, from = 0, to = 1e9): Stop[] {
  const out: Stop[] = []; let done = 0, next = from;
  for (let i = 0; i + 3 < L.length; i += 2) { const dx = L[i + 2] - L[i], dz = L[i + 3] - L[i + 1], l = Math.hypot(dx, dz); if (!l) continue; for (; next <= done + l && next <= to; next += step) { const f = (next - done) / l; out.push({ x: L[i] + dx * f, z: L[i + 1] + dz * f, ux: dx / l, uz: dz / l, s: next }); } done += l; }
  return out;
}
export const span = (L: number[]) => { let l = 0; for (let i = 0; i + 3 < L.length; i += 2) l += Math.hypot(L[i + 2] - L[i], L[i + 3] - L[i + 1]); return l; };
export const dice = (seed: number) => { let q = (seed * 7919 + 13) % 2147483647; return () => (q = (q * 16807) % 2147483647) / 2147483647; };
export const pick = <T>(v: T[], r: number) => v[Math.min(v.length - 1, Math.floor(r * v.length))];

/** Whether a low deck of the map lies at a point: a dock, or the way down to one, which has to stay open. */
const gangway = (W: Game['world'], x: number, z: number) => { let low = false; W.chunkAt(x, z)?.decks?.each(x, z, (y) => { if (y < 4.4) low = true; }); return low; };
/** How high a swimmer can climb out, a little less than the game allows. */
const REACH = 1.22;
const RUST = [0x86573c, 0x7a4c35, 0x91623f, 0x6d4633, 0x9a6a48], WOOD = [0x7d7264, 0x6a5f52, 0x8c8272, 0x73685a, 0x5f564b], WET = 0x43382d;

/** One stretch of quay. */
function quay(k: Kit, L: number[], from: number, to: number, kinds: string, seed: number) {
  const W = k.g.world, p = k.at(k.x, k.z, 0, 0), D = p.draw, F = paving(k), rnd = dice(seed), total = span(L), land = (x: number, z: number) => { k.look(x, z); const f = W.surface(x, z); return f.water ? null : f.y; };
  type Post = Stop & { nx: number; nz: number; e: number; edge: number; far: number[]; cls: number; t: number; d: number; g: number; kind: string };
  const all: (Post | null)[] = along(L, 1, from, to).map((q) => {
    // The water lies on one side. The waterline is where the drawn land ends, mostly within 3 m of the mapped line, of a raster of half metres.
    let n: [number, number] | null = null, e = NaN; for (const r of [2.5, 4, 1.5, 5.5, 7]) for (const t of [1, -1]) if (!n && land(q.x - q.uz * t * r, q.z + q.ux * t * r) === null && land(q.x + q.uz * t * r, q.z - q.ux * t * r) !== null) { n = [-q.uz * t, q.ux * t]; for (let d = Math.max(3.4, r); d > -3.4; d -= 0.2) if (land(q.x + n[0] * d, q.z + n[1] * d) !== null) { e = d + 0.1; break; } }
    if (!n || e !== e) return null;
    for (const d of [-1.4, -0.4, 0.6, 1.6]) if (gangway(W, q.x + n[0] * (e + d), q.z + n[1] * (e + d))) return null;
    const at = (d: number) => land(q.x + n![0] * (e - d), q.z + n![1] * (e - d)) ?? 0, cls = W.surface(q.x + n[0] * (e - 2.6), q.z + n[1] * (e - 2.6)).cls;
    return { ...q, nx: n[0], nz: n[1], e, edge: Math.max(at(0.3), at(0.6)), far: [0.8, 1.4, 2, 2.8, 3.6, 4.6].map(at), cls, t: 0, d: 0, g: 0, kind: kinds[Math.min(kinds.length - 1, Math.floor((q.s / total) * kinds.length))] };
  });
  const near = (i: number, r: number) => { const v: Post[] = []; for (let j = Math.max(0, i - r); j <= Math.min(all.length - 1, i + r); j++) { const q = all[j]; if (q) v.push(q); } return v; };
  const line = all.map((q, i) => { if (!q) return null; const v = near(i, 2); return { ...q, e: v.reduce((a, b) => a + b.e, 0) / v.length }; });
  // Tops go in level lengths of 12 m. A wall that can be climbed today stays one that can be climbed.
  for (let b = 0; b < line.length; b += 12) { const v = line.slice(b, b + 12).filter((q): q is Post => !!q); if (!v.length) continue; const s = (f: (q: Post) => number) => v.map(f).sort((a, c) => a - c), edge = s((q) => q.edge), back = s((q) => q.far[2]), hi = edge[Math.floor(edge.length * 0.85)]; const t = hi > REACH ? Math.min(3, hi + 0.12) : Math.min(REACH, Math.max(0.85, hi + 0.08, Math.min(back[v.length >> 1], REACH))); for (const q of v) q.t = Math.round(t * 20) / 20; }
  for (const q of line) if (q) { q.d = 4.6; q.g = q.far[5]; for (let i = 0; i < 6; i++) if (q.far[i] >= q.t - 0.03) { q.d = [0.8, 1.4, 2, 2.8, 3.6, 4.6][i]; q.g = q.far[i]; break; } if (q.g < q.t - 0.5) { q.d = 1.4; q.g = q.far[1]; } }
  // What lies behind the wall is one kind of ground for a stretch, and joins the slope in an even line.
  const even = line.map((q, i) => { if (!q) return null; const L3 = Array.from({ length: 7 }, (_, j) => line[i - 3 + j]).filter((o): o is Post => !!o && o.t === q.t), S = Array.from({ length: 13 }, (_, j) => line[i - 6 + j]).filter((o): o is Post => !!o), kinds = S.map((o) => (isWater(o.cls) || o.cls === C.WOODS || o.cls === C.NONE ? C.DIRT : o.cls)), count = (c: number) => kinds.filter((o) => o === c).length; return { d: L3.reduce((a, o) => a + o.d, 0) / L3.length, g: L3.reduce((a, o) => a + o.g, 0) / L3.length, cls: kinds.reduce((m, c) => (count(c) > count(m) ? c : m)) }; });
  line.forEach((q, i) => { if (q && even[i]) Object.assign(q, even[i]); });
  const P = (q: Post, d: number, y: number, a = 0) => [q.x + q.nx * (q.e + 0.34 + d) + q.ux * a - k.x, y, q.z + q.nz * (q.e + 0.34 + d) + q.uz * a - k.z], world = (v: number[]) => [v[0] + k.x, v[1], v[2] + k.z];
  let last = '';
  for (let i = 0; i + 1 < line.length; i++) {
    const A = line[i], B = line[i + 1]; if (!A || !B || Math.hypot(P(A, 0, 0)[0] - P(B, 0, 0)[0], P(A, 0, 0)[2] - P(B, 0, 0)[2]) > 2.4) { last = ''; continue; }
    const t = A.t, right = A.nx * -A.uz + A.nz * A.ux > 0, face = (a: number[], b: number[], y0: number, y1: number, c: number, code: number) => { const [u, v] = right ? [a, b] : [b, a]; D.quad([u[0], y0, u[2]], [v[0], y0, v[2]], [v[0], y1, v[2]], [u[0], y1, u[2]], c, code); }, mix = (f: number, d: number) => { const a = P(A, d, 0), b = P(B, d, 0); return [a[0] + (b[0] - a[0]) * f, 0, a[2] + (b[2] - a[2]) * f]; }, lid = (...o: [number[], number[], number[], number[], number, number]) => { const [a, b, c, d] = o.slice(0, 4).map((q) => [(q as number[])[0], t + 0.03, (q as number[])[2]]); if (right) D.quad(a, b, c, d, o[4], o[5]); else D.quad(d, c, b, a, o[4], o[5]); };
    if (A.kind === 's') {
      const c = pick(RUST, rnd()), v = [mix(0, 0), mix(0.2, 0), mix(0.34, 0.27), mix(0.72, 0.27), mix(0.86, 0), mix(1, 0)]; for (let j = 0; j < 5; j++) { if (j === 4 || j === 0) { face(v[j], v[j + 1], -1.4, t, j ? c : 0x5d3f30, M.STEEL); continue; } face(v[j], v[j + 1], 0.3, t, c, M.STEEL); }
      face(mix(0.2, 0.28), mix(0.86, 0.28), -1.4, 0.32, WET, M.STEEL); // under the waterline nobody sees the folds
      const a = P(A, 0.34, 0), b = P(B, 0.34, 0), e = P(A, -0.12, 0), f = P(B, -0.12, 0); face(a, b, t - 0.2, t + 0.03, 0x5a4235, M.STEEL); lid(a, b, f, e, 0x7a5a45, M.STEEL);
    } else if (A.kind === 't') {
      for (let j = 0; j < 3; j++) { const m = mix((j + 0.5) / 3, 0.12), h = t + 0.04 + rnd() * 0.3, r = 0.16 + rnd() * 0.03, c = pick(WOOD, rnd()); D.cyl(m[0], m[2], 0.12, h, r, r * 0.94, 5, c, M.BOARDS); }
      face(mix(0, 0.27), mix(1, 0.27), -1.4, 0.25, WET, 0); // wet and dark, so one sheet is enough
      for (const y of [t * 0.66, t * 0.66 + 0.09, t * 0.66 + 0.18]) face(mix(0, 0.32), mix(1, 0.32), y - 0.035, y + 0.035, 0x4a3529, M.STEEL); // chain
    } else {
      const a = P(A, 0.1, 0), b = P(B, 0.1, 0), c = i % 6 < 3 ? 0xb3ab9a : 0xaca391; face(a, b, 0.3, t - 0.22, c, M.CONCRETE); face(a, b, -1.4, 0.3, 0x6b6557, M.CONCRETE); const u = P(A, 0.22, 0), v = P(B, 0.22, 0), e = P(A, -0.3, 0), f = P(B, -0.3, 0); face(u, v, t - 0.24, t + 0.03, 0xc2baa8, M.CONCRETE); lid(u, v, f, e, 0xc2baa8, M.CONCRETE);
      if (i % 4 === 1) { const m = mix(0.5, 0.24); D.box(m[0], (t + 0.05) / 2 - 0.1, m[2], 0.24, t + 0.1, 0.24, pick(WOOD, rnd()), M.BOARDS); } if (i % 9 === 4) { const m = P(A, 0.115, t - 0.24), n = P(A, 0.115, 0.35, 0.22 + rnd() * 0.3); face([m[0], 0, m[2]], [n[0], 0, n[2]], 0.4, t - 0.26, 0x8a6a4c, M.CONCRETE); }
    }
    if (last && last !== `${A.kind}${t}`) { const y0 = Math.min(+last.slice(1), t); for (const s of [1, -1]) { const a = P(A, 0.3, 0), b = P(A, -0.1, 0), [u, v] = s > 0 ? [a, b] : [b, a]; D.quad([u[0], y0 - 0.3, u[2]], [v[0], y0 - 0.3, v[2]], [v[0], Math.max(+last.slice(1), t), v[2]], [u[0], Math.max(+last.slice(1), t), u[2]], 0x6d4a38, A.kind === 'c' ? M.CONCRETE : M.STEEL); } } last = `${A.kind}${t}`;
    // Smooth to swimmers and hulls, which would catch on the teeth of the raster behind it. A low wall can still be climbed.
    { const a = P(A, 0.12, 0), b = P(B, 0.12, 0); p.fence(a[0], a[2], b[0], b[2], -1.6, t); }
    // Fill between the wall and the slope behind it, to stand on.
    const kind = A.cls, q = [P(A, 0.02, t), P(B, 0.02, t), P(B, -B.d - 0.34, B.g + 0.015), P(A, -A.d - 0.34, A.g + 0.015)].map(world), o = right ? q : [q[1], q[0], q[3], q[2]]; F.quad(o[0], o[1], o[2], o[3], kind); k.floors.quad(o[0], o[1], o[2], o[3], 0.3, kind);
    // It reaches a little beyond the line that stops swimmers, or whoever steps off slowly comes down behind that line, under the pavement.
    { const e = [P(A, 0.02, t), P(A, 0.15, t), P(B, 0.15, t), P(B, 0.02, t)].map(world); k.floors.quad(e[0], e[1], e[2], e[3], 0.3, kind); }
    // And back to the land, where the raster has a notch of water behind the pavement: nobody falls through there.
    if ([A, B].some((m) => [0.2, 0.6, 1, 1.4].some((o) => land(m.x + m.nx * (m.e - m.d - o), m.z + m.nz * (m.e - m.d - o)) === null))) { const e = [P(A, -A.d - 0.3, A.g, -0.5), P(B, -B.d - 0.3, B.g, 0.5), P(B, -B.d - 2.1, B.g, 0.5), P(A, -A.d - 2.1, A.g, -0.5)].map(world); k.floors.quad(e[0], e[1], e[2], e[3], 0.3, kind); }
  }
  F.done();
  // Bollards to tie up to, and ladders. A wall too high to climb gets a stair of steel from a landing at the water up to its top, never
  // more than 30 m from the next, so that nobody who falls in has far to swim.
  let tie = 5 + Math.floor(rnd() * 5), rung = 4 + Math.floor(rnd() * 5); const level = (i: number, a: number, b: number) => { for (let j = a; j <= b; j++) if (!line[i + j] || line[i + j]!.t !== line[i]!.t) return false; return true; }, yellow = 0xc9a53a;
  for (let i = 2; i + 5 < line.length; i++) {
    const q = line[i]; if (!q) continue; const a = Math.atan2(-q.nz, q.nx), high = q.t > 1.28, r = q.t - 1.09;
    if (tie-- <= 0 && level(i, -1, 1)) { tie = 12 + Math.floor(rnd() * 6); const [x, , z] = P(q, -0.6, 0), y = q.t; D.box(x, y + 0.03, z, 0.7, 0.1, 0.7, 0x9d968a, M.CONCRETE, 'b'); D.cyl(x, z, y + 0.05, y + 0.5, 0.13, 0.11, 9, 0x2b2e2f, M.STEEL); D.cyl(x, z, y + 0.42, y + 0.56, 0.2, 0.17, 9, 0x2b2e2f, M.STEEL); p.post(x, z, 0.16, y - 0.3, y + 0.55); }
    if (rung-- > 0) continue;
    if (!high) { if (!level(i, -1, 1)) continue; rung = 34 + Math.floor(rnd() * 8); const [x, , z] = P(q, 0.36, 0); p.frame(x, 0, z, a); for (const o of [-0.24, 0.24]) D.tube([[0.06, -0.7, o], [0.06, q.t + 0.75, o], [-0.12, q.t + 0.95, o], [-0.55, q.t + 0.9, o], [-0.62, q.t, o]], [0.028, 0.028, 0.028, 0.028, 0.028], 6, yellow, 0); for (let y = -0.5; y < q.t; y += 0.3) D.beam([0.06, y, -0.24], [0.06, y, 0.24], 0.036, yellow); p.frame(); continue; }
    if (!level(i, -1, Math.ceil(r) + 1)) continue; rung = 23 + Math.floor(rnd() * 4);
    const g = 0x7b858a, V = (d: number, y: number, u: number) => P(q, d, y, u), F4 = (u0: number, y0: number, u1: number, y1: number) => k.floors.quad(world(V(-0.05, y0, u0)), world(V(-0.05, y1, u1)), world(V(1.26, y1, u1)), world(V(1.26, y0, u0)), 0.12, C.PIER); F4(-1.5, 1.09, 0, 1.09); F4(0, 1.09, r, q.t + 0.03); F4(r, q.t + 0.03, r + 1, q.t + 0.03);
    for (const [u0, u1, y] of [[-1.5, 0, 1.05], [r, r + 1, q.t]]) { D.quad(V(0.3, y, u0), V(0.3, y, u1), V(1.24, y, u1), V(1.24, y, u0), g, M.LOUVER, true); for (const d of [0.34, 1.22]) D.beam(V(d, y - 0.06, u0), V(d, y - 0.06, u1), 0.1, g, M.STEEL); }
    for (const d of [0.34, 1.22]) D.beam(V(d, 1.0, 0), V(d, q.t - 0.04, r), 0.13, g, M.STEEL); for (let y = 1.3; y < q.t; y += 0.24) D.beam(V(0.34, y, y - 1.06), V(1.22, y, y - 1.06), 0.09, g, M.STEEL);
    for (const [u, y] of [[-1.42, 1.05], [0, 1.05], [r, q.t], [r + 0.94, q.t]]) { D.beam(V(1.18, -1.4, u), V(1.18, y, u), 0.13, 0x5d4a3c, M.STEEL); D.beam(V(1.22, y, u), V(1.22, y + 0.98, u), 0.05, yellow); } for (const h of [0.98, 0.55]) { D.beam(V(1.22, 1.05 + h, 0), V(1.22, q.t + h, r), 0.05, yellow); D.beam(V(1.22, q.t + h, r), V(1.22, q.t + h, r + 0.94), 0.05, yellow); D.beam(V(1.22, q.t + h, r + 0.94), V(0.3, q.t + h, r + 0.94), 0.05, yellow); }
  }
}

/** Boulder: an uneven ring of six corners, a smaller one above it, a flat top. Small ones get along with five and without the ring between. */
export function stone(D: Shape, x: number, y: number, z: number, r: number, h: number, a: number, c: number, plain = r < 0.42) {
  const n = plain ? 5 : 6, R = (k: number, u: number, s: number) => Array.from({ length: n }, (_, i) => { const b = a + (i * Math.PI * 2) / n + 0.22 * Math.sin(i * 2.7 + a * 5 + s), q = r * k * (0.88 + 0.2 * Math.sin(i * 1.9 + a * 9 + s)); return [x + Math.cos(b) * q * 1.18, y + u * h + u * Math.min(h, 0.7) * 0.12 * Math.sin(i * 2.3 + a * 7), z - Math.sin(b) * q]; }), T = R(n < 6 ? 0.6 : 0.52, 0.95, 2), up = (A: number[][], B: number[][]) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; D.quad(A[i], A[j], B[j], B[i], c, M.ROCK); } }, A = R(1, 0, 0);
  if (n < 6) up(A, T); else { const B = R(0.93, 0.55, 1); up(A, B); up(B, T); }
  for (let i = 1; i + 1 < n; i++) D.tri(T[0], T[i], T[i + 1], c, M.ROCK);
}
/** Boulders piled up from y0, the last one flat enough to stand on at y1. */
function stack(D: Shape, x: number, z: number, y0: number, y1: number, a: number, c: number) { const n = Math.max(1, Math.round((y1 - y0) / 0.75)), h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const top = i === n - 1; stone(D, x + (top ? 0 : 0.14 * Math.sin(a * 7 + i * 2.1)), y0 + i * h - 0.12, z + (top ? 0 : 0.14 * Math.cos(a * 5 + i * 1.7)), 0.78 - i * 0.03, (h + 0.12) / 0.97, a + i * 1.3, c, !top); } }
/** Banks that nobody built: broken stone at the waterline, reeds and brush above it. */
function shore(k: Kit, L: number[], from: number, to: number, seed: number) {
  const W = k.g.world, p = k.at(k.x, k.z, 0, 0), D = p.draw, rnd = dice(seed), dry = (x: number, z: number) => !W.surface(x, z).water, held = (x: number, z: number) => HELD(x, z);
  const wait = [0, 5, 0], was: (number[] | null)[] = [null, null, null]; // steps until the next way up on this bank, and the last high spot of it
  for (const q of along(L, 1.4, from, to)) for (const t of [1, -1]) {
    const nx = -q.uz * t, nz = q.ux * t; let d = 4; while (d < 74 && !dry(q.x + nx * d, q.z + nz * d)) d += 2.5; if (d >= 74 || d <= 4) { was[t + 1] = null; continue; } while (d > 1 && dry(q.x + nx * (d - 0.3), q.z + nz * (d - 0.3))) d -= 0.3;
    const x = q.x + nx * d, z = q.z + nz * d; k.look(x, z); if (Math.hypot(x - k.x, z - k.z) > 240 || held(x, z) || gangway(W, x, z) || gangway(W, x + nx, z + nz)) { was[t + 1] = null; continue; }
    const g = (o: number) => { const f = W.surface(x + nx * o, z + nz * o); return f.water ? 0 : f.y; }, cls = W.surface(x + nx * 0.8, z + nz * 0.8).cls, soft = cls === C.GRASS || cls === C.WOODS || cls === C.LAWN || cls === C.MEADOW || cls === C.DIRT; if (!soft && cls !== C.PAVED && cls !== C.ROCK && cls !== C.BALLAST) continue; if (W.floor(x, z, 1e4).kind === 'deck' && rnd() < 0.5) continue;
    // A heap of boulders to climb where the bank is too high, low at both ends.
    const up = Math.max(g(0.4), g(0.9)), here = up > 1.2 ? [x - nx * 0.34 - k.x, z - nz * 0.34 - k.z, up, nx, nz] : null, before = was[t + 1]; was[t + 1] = here;
    if (here && before && Math.hypot(here[0] - before[0], here[1] - before[1]) < 4) { // smooth to swimmers, down to the next steps; and a ledge behind the line, so that nobody comes down between it and the land
      const y = Math.min(before[2], up) - 0.1, v = (q: number[], o: number) => [q[0] + q[3] * o + k.x, y, q[1] + q[4] * o + k.z]; p.fence(before[0], before[1], here[0], here[1], -1.6, y); k.floors.quad(v(before, -0.03), v(here, -0.03), v(here, 1.1), v(before, 1.1), 0.3, cls);
    }
if (up > 1.2 && wait[t + 1]-- <= 0) { wait[t + 1] = 14 + Math.floor(rnd() * 3); const n = Math.max(1, Math.ceil((up - 1.05) / 0.45)); for (let i = -n; i <= n; i++) { const y = up + 0.05 - ((up - 1) * Math.abs(i)) / n, v = (o: number, b: number) => [x + nx * o - nz * (i * 0.86 + b), y, z + nz * o + nx * (i * 0.86 + b)]; for (const o of [-0.95, -0.1]) { const [X, , Z] = v(o, 0.1 * Math.sin(i * 5)); stack(D, X - k.x, Z - k.z, o < -0.5 ? -0.9 : Math.max(-0.9, y - 0.9), y, rnd() * 6, pick([0xa39b8a, 0xb3ab9a, 0x99907c, 0x8f8878], rnd())); } k.floors.quad(v(-1.5, -0.5), v(0.45, -0.5), v(0.45, 0.5), v(-1.5, 0.5), 0.3, C.ROCK); } }
    for (let i = rnd() < 0.35 ? 2 : 1; i > 0; i--) { const o = -0.62 + rnd() * 1.1, a = (rnd() - 0.5) * 1.2, r = 0.24 + rnd() ** 2 * 0.52; stone(D, x + nx * o - nz * a - k.x, Math.max(-0.3, o > 0.3 ? g(o) - 0.25 : -0.3), z + nz * o + nx * a - k.z, r, r * (0.7 + rnd() * 0.4) + 0.32, rnd() * 6.28, pick([0xa39b8a, 0x8f8878, 0xb3ab9a, 0x7d776a, 0x99907c], rnd())); }
    if (soft && rnd() < 0.62) { const o = 0.15 + rnd() * 1.6, X = x + nx * o - k.x, Z = z + nz * o - k.z; weeds(D, X - 0.5, X + 0.5, Z - 0.5, Z + 0.5, g(o), rnd() < 0.35 ? 6 : 3, Math.floor(rnd() * 1e6) + 1, o < 0.7 ? 1.1 : 0.55); }
  }
}
/** Whether a quay or a bridge stands at a point of the bank. */
const HELD = (() => {
  const S = QUAYS.flatMap(([, L]) => Array.from({ length: L.length / 2 - 1 }, (_, i) => L.slice(i * 2, i * 2 + 4)));
  return (x: number, z: number) => S.some(([ax, az, bx, bz]) => { if (x < Math.min(ax, bx) - 4 || x > Math.max(ax, bx) + 4 || z < Math.min(az, bz) - 4 || z > Math.max(az, bz) + 4) return false; const dx = bx - ax, dz = bz - az, f = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * f - x, az + dz * f - z) < 3.6; });
})();

/** Where a boat `half` metres wide lies at a quay, `s` metres along it: x, z and the way it points. */
export function berth(g: Game, quay: number, s: number, half: number): [number, number, number] { const [q] = along(QUAYS[quay][1], 1e6, s), W = g.world, wet = (t: number) => W.surface(q.x - q.uz * t * 6, q.z + q.ux * t * 6).water, t = wet(1) && !wet(-1) ? 1 : wet(-1) && !wet(1) ? -1 : W.surface(q.x - q.uz * 14, q.z + q.ux * 14).water ? 1 : -1, d = (half + 1.5) * t; return [q.x - q.uz * d, q.z + q.ux * d, Math.atan2(-q.uz, q.ux)]; }
/** Register the banks, in pieces that come and go one by one. */
export function banks(g: Game) {
  const cut = (L: number[], n: number, f: (from: number, to: number, x: number, z: number, i: number) => void) => { const l = span(L), m = Math.max(1, Math.round(l / n)); for (let i = 0; i < m; i++) { const from = (l * i) / m, to = (l * (i + 1)) / m, [q] = along(L, 1e6, (from + to) / 2); f(from, i === m - 1 ? to : to + 1, q.x, q.z, i); } };
  QUAYS.forEach(([kinds, L], j) => cut(L, 190, (from, to, x, z, i) => group(g, `quay${j}-${i}`, x, z, 250, (k) => quay(k, L, from, to, kinds, j * 17 + i + 1))));
  RIVER.forEach((L, j) => cut(L, 170, (from, to, x, z, i) => group(g, `shore${j}-${i}`, x, z, 190, (k) => shore(k, L, from, to, j * 100 + i + 1))));
}
