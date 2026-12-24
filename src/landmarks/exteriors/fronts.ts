/** Where the map puts someone who jumps to a place, and what they look at from there: [x, z, front x, front z]. Across the
 *  street from the front, on the sidewalk where there is one. Without an entry it is the open ground nearest to the pin. */
export const FRONTS: Record<string, readonly [number, number, number, number]> = {
  wrigley: [-553, -3012, -533.6, -3044.2], musicbox: [-1176.7, -3315.2, -1157.5, -3317], wieners: [525.7, -1124.4, 517.4, -1134.6], northbeach: [2067, 655, 2105, 706],
  murphys: [-371, -3223, -345, -3214], sluggers: [-496, -2963.5, -513, -2956], metro: [-712, -3325, -730, -3317], mercury: [-1179, -3358, -1157, -3360],
  clocktower: [696.1, -3525.8, 730, -3547], totem: [640, -3225, 627, -3219], aidsgarden: [1290, -2108.5, 1312, -2115.4], nettelhorst: [454.5, -2354.5, 441, -2362],
  alta: [-541, -3530, -542.5, -3585], hamlin: [-2353.5, -1776, -2358.5, -1783], birds: [857.5, -3216, 846.5, -3221.5], dogbeach: [792.4, -2808, 806, -2812.6], belmontharbor: [990, -2600, 900, -2640], diverseyharbor: [1354, -1056, 1250, -1090], legacywalk: [46, -2549, 50, -2600],
  center: [48, -3206, 26, -3216], townhall: [50.5, -3066, 27, -3056], vic: [-346.2, -2160.4, -330, -2168], briar: [54.2, -2113.5, 75, -2104],
  schubas: [-1153.2, -2179.6, -1132.6, -2183], alphonsus: [-1112, -1782.6, -1152, -1764], athenaeum: [-1141, -1708.5, -1155, -1721],
  southpond: [1391, 300, 1420, 300], // before the fence round the meadow: the pin lies in the water
  northpond: [1020.6, -1078.4, 1036, -1081], lathrop: [-2395, -1191, -2406, -1180], alarm: [1441.7, -1802.3, 1449, -1806.4], signal: [1537.4, -1457.4, 1542.4, -1465.3], goethe: [930, -1392, 944, -1400],
  hamilton: [961.2, -1288.5, 959, -1301], dewes: [716.6, -1180.6, 702, -1162], brewster: [691.5, -1422, 697, -1439], notebaert: [1275.5, -733.6, 1256, -731],
  totl: [1645.5, -737, 1627, -759], lilypool: [1397, -478, 1386, -471.5], brauer: [1300, 84, 1322, 95], honeycomb: [1454, 222, 1463, 240],
  grant: [1617, 263, 1594, 271], passerelle: [1822, 549, 1836, 533], chess: [2060, 962, 2074, 964], couch: [1541, 797, 1541, 785], lincoln: [1638, 836, 1638, 818],
  history: [1597, 882, 1571, 889], orchardoz: [497, -199, 490, -193], biograph: [6, -684.5, 14.4, -703], lincolnhall: [34, -684, 24, -666],
  kingston: [99, -975, 83, -966.5], massacre: [1033, -112, 1010, -107], terracotta: [-496.5, -1711.8, -486.5, -1719.5], depaul: [-78, -511, -100, -500],
  oldtowngate: [1260, 1017, 1260.6, 1006.5], germania: [1526.5, 1042, 1501, 1042], latin: [1511.4, 1017, 1533, 1009], oldtownschool: [-107, 200.6, -119.5, 217], pequods: [-1219.3, -188.8, -1206.5, -201], steppenwolf: [148, 840, 128, 820], stmichael: [737, 778, 770.5, 806],
  secondcity: [1274.2, 931.5, 1253, 936], zanies: [1278, 1047, 1257.6, 1053.4], moody: [1504.1, 913, 1477, 916], playboy: [1768.5, 1437, 1744.6, 1434],
  archbishop: [1822, 985, 1802, 1001], surgical: [1981, 1080.5, 1949, 1081], charnley: [1842, 1367, 1861, 1370], ambassador: [1756, 1580.4, 1779.9, 1553],
  esquire: [1993.4, 2141, 1991, 2121], trail606: [-2278.2, 622.8, -2286.6, 640], flatiron: [-2285, 1086, -2262, 1069], robey: [-2268.3, 1064.1, -2336, 1041],
  wickerpark: [-2216, 1377, -2217.6, 1366], myopic: [-2217.3, 1111.9, -2226.5, 1126], rainbo: [-2253.8, 1901.6, -2271, 1908], angels: [-1772, 462, -1798, 472],
  indoor: [-2314.5, -724.8, -2334.6, -723.9], walsh: [-1567, 726.5, -1564.5, 719], holstein: [-2914, -151, -2911, -178], rathole: [-2233.5, -2590, -2229, -2590.4], oakbeach: [2250, 1891, 2261.5, 1936],
  cortland: [-1222, 352, -1185, 337], hideout: [-1027, 711, -1039, 692], saltshed: [-814.6, 1558, -780, 1552],
  damenbridge: [-2324.2, -833.5, -2331, -880], northbridge: [-645, 1034.6, -604, 1026], cherrybridge: [-458.9, 1030.6, -458.2, 1050],
  polishtriangle: [-1420.8, 1832.3, -1425, 1824.5], chopin: [-1409, 1836.4, -1396, 1863], kostka: [-1062, 1546, -1038, 1560],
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
