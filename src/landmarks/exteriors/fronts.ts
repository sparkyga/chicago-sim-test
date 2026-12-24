/** Where the map puts someone who jumps to a place, and what they look at from there: [x, z, front x, front z]. Across the
 *  street from the front, on the sidewalk where there is one. Without an entry it is the open ground nearest to the pin. */
export const FRONTS: Record<string, readonly [number, number, number, number]> = {
  wrigley: [-553, -3012, -533.6, -3044.2], musicbox: [-1176.7, -3317.6, -1157.5, -3317], wieners: [526.8, -1122.6, 516.6, -1131.5], northbeach: [2067, 655, 2105, 706],
  murphys: [-371, -3223, -345, -3214], sluggers: [-496, -2963.5, -513, -2956], metro: [-712, -3325, -730, -3317], mercury: [-1179, -3358, -1157, -3360],
  clocktower: [696.1, -3525.8, 730, -3547], totem: [640, -3225, 627, -3219], aidsgarden: [1328, -2118, 1314, -2115], nettelhorst: [454.5, -2354.5, 441, -2362],
  alta: [-541, -3530, -542.5, -3585], hamlin: [-2353.5, -1776, -2358.5, -1783], birds: [848.3, -3209.2, 845, -3221], dogbeach: [780, -2796, 789.4, -2803.5], legacywalk: [46, -2549, 50, -2600],
  center: [48, -3206, 26, -3216], townhall: [50.5, -3066, 27, -3056], vic: [-345.3, -2158.9, -330, -2168], briar: [55, -2101, 74, -2099],
  schubas: [-1118, -2205, -1124, -2186], alphonsus: [-1127, -1745.5, -1156, -1763], athenaeum: [-1140.5, -1712, -1154, -1719],
  northpond: [938, -966, 949.5, -963.5], lathrop: [-2395, -1191, -2406, -1180], alarm: [1444, -1816, 1449, -1806], signal: [1545, -1480, 1542, -1465], goethe: [930, -1392, 944, -1400],
  hamilton: [961.2, -1288.5, 959, -1301], dewes: [700, -1182, 696, -1161], brewster: [691.5, -1422, 697, -1439], notebaert: [1235, -677, 1237, -697],
  totl: [1652, -812, 1612, -798], lilypool: [1397, -478, 1386, -471.5], brauer: [1300, 84, 1322, 95], honeycomb: [1454, 222, 1463, 240],
  grant: [1617, 263, 1594, 271], chess: [2060, 962, 2074, 964], couch: [1541, 797, 1541, 785], lincoln: [1638, 836, 1638, 818],
  history: [1597, 882, 1571, 889], orchardoz: [497, -199, 490, -193], biograph: [-7, -698, 4, -713], lincolnhall: [34, -684, 24, -666],
  kingston: [101.5, -972, 83, -964], massacre: [1033, -112, 1010, -107], terracotta: [-516, -1712, -501, -1724], depaul: [-100, -503, -83.5, -500],
  oldtownschool: [-111, 200, -118, 217], pequods: [-1221.5, -194, -1203.5, -202.5], steppenwolf: [148, 840, 128, 820], stmichael: [737, 778, 768, 806],
  secondcity: [1278, 938, 1253, 928], zanies: [1278, 1047, 1257.6, 1051], moody: [1504.1, 913, 1477, 916], playboy: [1768.5, 1437, 1744.6, 1431],
  archbishop: [1762, 1000, 1782, 1011], surgical: [1981, 1070, 1949, 1076], charnley: [1842, 1367, 1861, 1370], ambassador: [1754.6, 1555.6, 1780, 1549],
  esquire: [1998, 2142, 1993, 2121], trail606: [-2278.5, 618, -2286.6, 640], flatiron: [-2285, 1086, -2262, 1069], robey: [-2294.5, 1066, -2337, 1040],
  wickerpark: [-2216, 1377, -2217.6, 1366], myopic: [-2217.3, 1111.9, -2226.5, 1126], rainbo: [-2253.8, 1901.6, -2271, 1908], angels: [-1772, 462, -1798, 472],
  walsh: [-1567, 726.5, -1564.5, 719], holstein: [-2949, -82, -2937.2, -84.8], rathole: [-2233.5, -2590, -2229, -2590.4], oakbeach: [2250, 1891, 2261.5, 1936],
  cortland: [-1222, 352, -1185, 337], hideout: [-1027, 711, -1039, 692], saltshed: [-814, 1425.5, -790, 1450],
  polishtriangle: [-1420.8, 1832.3, -1425, 1824.5], chopin: [-1400, 1834, -1395.6, 1863], kostka: [-1062, 1546, -1038, 1560],
  trinitypolish: [-1036, 1950, -1057, 1963], orthodox: [-2670.5, 1975.5, -2650, 1996], poop: [-2045, 2255, -2043.6, 2252.7],
};

/** The place whose front someone is walking up to, and how far off that way they are, 1 at its edge. The way from where one
 *  arrives up to the front belongs to a place just like the ground around its pin: the pins of large buildings sit in the
 *  middle of the block, sometimes 40 m behind the door. */
export function atFront<T extends { id: string; x: number; z: number }>(places: T[], x: number, z: number): [T | null, number] {
  let best: T | null = null, bd = 1;
  for (const p of places) {
    const f = FRONTS[p.id];
    if (!f || Math.abs(f[0] - x) + Math.abs(f[1] - z) > 120) continue;
    const dx = f[2] - f[0], dz = f[3] - f[1], t = Math.max(0, Math.min(1, ((x - f[0]) * dx + (z - f[1]) * dz) / (dx * dx + dz * dz))), d = Math.hypot(f[0] + dx * t - x, f[1] + dz * t - z) / 9;
    if (d < bd) { bd = d; best = p; }
  }
  return [best, best ? bd : Infinity];
}

/** Where one stands to look at a place. The way to it ends there. */
export function doorstep<T extends { x: number; z: number; place?: string }>(p: T | null): T | null { const f = FRONTS[p?.place ?? '']; return p && f ? { ...p, x: f[0], z: f[1] } : p; }
/** A pin on the map, moved to the front of its place. */
export function front<T extends { x: number; z: number; place?: string }>(p: T | null): T | null { const f = FRONTS[p?.place ?? '']; return p && f ? { ...p, x: f[2], z: f[3] } : p; }
