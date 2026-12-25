/** Where shops stand close along both sides of a street: middle lines, x and z. From the shops, restaurants and banks of the map, seven or more on 250 m, and the
 *  streets known for it. Trees there are of other kinds and kept smaller (render/species.ts). Near and far trees and the workers ask the same list. */
const STREETS: number[][] = [
  [-226, -3029, -576, -3021], // Addison
  [-681, 218, 207, 201], // Armitage
  [-1443, 2042, -1448, 1742], // Ashland
  [-1940, 1050, -2540, 1062], [-3453, 1083, -3103, 1079, -3087, 1074], [-90, 1013, -340, 1019], [1059, 993, 1309, 989], [1343, 975, 1143, 978], // North
  [149, -2220, -601, -2207], // Belmont
  [422, -1422, 440, -1504, 480, -1602, 457, -2530, 341, -2787], [258, -2969, 32, -3470], [-115, -3988, -288, -4348], [31, -3570, 28, -3692, -51, -3852], // Broadway
  [2440, 2395, 2090, 2401], // Chestnut
  [1858, 2589, 2108, 2584], // Chicago
  [987, -186, 778, -647, 591, -1070, 534, -1124, 422, -1422, 350, -1545], [865, -457, 591, -1070, 534, -1124, 450, -1316, 422, -1422, 227, -1748], [-340, -2691, -701, -3290], [20, -2090, -289, -2604], // Clark
  [37, 1006, -576, 417], [-972, 35, -1332, -311], [-2167, -1171, -2330, -1361], // Clybourn
  [-2294, 137, -2277, 1183], [-2285, 672, -2275, 1272], [-2301, -74, -2288, 476], // Damen
  [2002, 2311, 2302, 2305], // Delaware
  [841, -1433, 191, -1417], [-258, -1405, -408, -1402], // Diversey
  [-2668, 1876, -1518, 1850], [1768, 1783, 1418, 1789], [-3458, 1890, -3258, 1887], // Division
  [-1477, -573, -827, -585], // Fullerton
  [62, -2101, 40, -3123], [130, 528, 111, -253], [148, 1286, 140, 936], [39, -3163, 32, -3463], [102, -614, 95, -864], // Halsted
  [-2742, -3783, -1992, -3797], // Irving Park
  [531, -194, -226, -922], [-2158, -3359, -2643, -4290], [-1063, -1722, -1529, -2170, -1675, -2432], [253, -464, 71, -635, -398, -1086], [-625, -1301, -770, -1439], // Lincoln
  [1579, 2016, 1729, 2013], // Maple
  [2134, 2131, 2140, 2381], [2154, 2386, 2151, 2236], // Michigan
  [-2470, 904, -1179, 2010], [-2968, 468, -2705, 699], [-3468, 53, -3274, 210], // Milwaukee
  [1797, 2138, 2134, 2131], // Oak
  [2106, 2491, 2356, 2485], // Pearson
  [-2289, -2581, -2738, -2574], // Roscoe
  [2030, 2596, 1811, 1984], // Rush
  [-355, -2780, -351, -2630], // Sheffield
  [-377, -3802, -372, -3630], // Sheridan
  [-1142, -2053, -1173, -3536], // Southport
  [1798, 2179, 1807, 2529], [1770, 1833, 1772, 1867, 1798, 1958, 1794, 1979], // State
  [2151, 2220, 1800, 2227], // Walton
  [-531, -189, -6, -199], // Webster
  [1299, 2196, 1263, 744], [1290, 1861, 1262, 712], // Wells
  [-3120, -447, -3115, -197], [-3063, 2368, -3067, 2118], [-3177, -3208, -3172, -3008], // Western
];
/** Half of the widest right of way, and the squares by which the list is sorted. */
const REACH = 17, CELL = 128;
let cells: Map<number, number[]> | null = null;
const key = (x: number, z: number) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);

/** Does this spot lie on a shopping street or on its sidewalks? */
export function shopping(x: number, z: number): boolean {
  if (!cells) {
    cells = new Map();
    for (const s of STREETS) for (let i = 2; i < s.length; i += 2) {
      const [ax, az, bx, bz] = [s[i - 2], s[i - 1], s[i], s[i + 1]], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 32), at = new Set<number>();
      for (let q = 0; q <= n; q++) for (const u of [-REACH, REACH]) for (const v of [-REACH, REACH]) at.add(key(ax + ((bx - ax) * q) / n + u, az + ((bz - az) * q) / n + v));
      for (const k of at) { const c = cells.get(k); if (c) c.push(ax, az, bx, bz); else cells.set(k, [ax, az, bx, bz]); }
    }
  }
  const c = cells.get(key(x, z)); if (!c) return false;
  for (let i = 0; i < c.length; i += 4) {
    const ex = c[i + 2] - c[i], ez = c[i + 3] - c[i + 1], t = Math.min(1, Math.max(0, ((x - c[i]) * ex + (z - c[i + 1]) * ez) / (ex * ex + ez * ez)));
    if (Math.hypot(x - c[i] - ex * t, z - c[i + 1] - ez * t) < REACH) return true;
  }
  return false;
}
