import { LOW_N, LOW_S, TOP } from './levels';

/** Where The 606 runs: the middle of its path, the edges of the embankment, and the streets it crosses. World metres, from the map.
 *  From the west end of the map to the bridge in Walsh Park the line runs so close to due east that everything is a function of x. */
export type P2 = [number, number];

/** Middle of the path. Where it splits round a girder this is the northern half; SPLITS has the southern one. */
const MID: P2[] = [
  [-3207, 674], [-3188, 676.3], [-3171, 676.9], [-3155.3, 676.8], [-3150, 675.3], [-3121.2, 674.9], [-3107.1, 672.5], [-3085, 672.3], [-3070.7, 674.2], [-3043.1, 673.7], [-3039.8, 674.4], [-3022.3, 674.4], [-2980.8, 673.4], [-2964.7, 672.8], [-2934.5, 671.1],
  [-2894.1, 669.9], [-2885.6, 667.8], [-2854.8, 667.3], [-2841.3, 669.1], [-2834, 668.8], [-2767.7, 666.5], [-2760.2, 664.6], [-2729.6, 662.2], [-2720.5, 661.2], [-2708.3, 659.9], [-2704.5, 659.7], [-2700.4, 660.7], [-2681.8, 658.9], [-2653, 656.7], [-2624.4, 654.1],
  [-2608.5, 652.5], [-2586.2, 649.9], [-2525.6, 641.6], [-2499.4, 638.6], [-2479.5, 636.9], [-2451.8, 635], [-2431.4, 634.1], [-2418.1, 633.9], [-2400.2, 633.7], [-2379.4, 633.9], [-2354.5, 634.2], [-2345.4, 634.7], [-2333.7, 635.5], [-2322.2, 637], [-2310.1, 639.3],
  [-2296.7, 642.4], [-2286.3, 645.3], [-2276.1, 648.8], [-2263.9, 653.4], [-2257.2, 655], [-2248.9, 655.3], [-2237.9, 654.8], [-2210.2, 653.4], [-2194, 653.5], [-2175.3, 653.5], [-2145.5, 652.9], [-2093.1, 650.9], [-2074.2, 650.2], [-2058.3, 649.5], [-2032.1, 648.7],
  [-1992, 648.4], [-1972.9, 648], [-1938.5, 647.6], [-1890.4, 646.8], [-1871.9, 646.5], [-1815.6, 644.7], [-1789.9, 644.1], [-1771.1, 643.6], [-1732.2, 642.6], [-1689.2, 641], [-1670, 640.3], [-1656.8, 639.7], [-1646.1, 640], [-1628.5, 640.6], [-1606.2, 640.5],
  [-1592.1, 640.1], [-1588.1, 639.7], [-1567.6, 638.4], [-1557.3, 637.2], [-1523.3, 633.1],
];
/** The southern half where the path divides: at Western, Winnebago and Milwaukee Avenues it runs on both sides of a girder. */
export const SPLITS: P2[][] = [
  [[-3155.3, 676.8], [-3149.9, 678.2], [-3121.2, 677.5], [-3107, 676.8], [-3084.9, 676.4], [-3070.6, 676.9], [-3042.9, 676.3], [-3039.8, 674.4]],
  [[-2894.1, 669.9], [-2880.9, 672], [-2850.5, 671.1], [-2841.3, 669.1]],
  [[-2767.7, 666.5], [-2756.3, 668.4], [-2725.1, 666.1], [-2719.5, 666.3], [-2706.9, 665.5], [-2702.3, 663.4], [-2700.4, 660.7]],
];
/** From the bridge down round the loop in Walsh Park to the street. It lies on the ground. */
export const LOOP: P2[] = [[-1523.3, 633.1], [-1515.9, 631.9], [-1513.2, 630.7], [-1510.5, 629.2], [-1507.3, 626.3], [-1505.3, 623.4], [-1504.1, 620], [-1503.4, 616], [-1503.6, 610.6], [-1505.2, 605.7], [-1507.2, 602.9], [-1511.6, 598.4], [-1515.9, 596.1], [-1523.8, 594.1], [-1530.9, 591.3]];

/** What closes the embankment on one side: a retaining wall with a railing on it, a railing where the ground beside is as high as
 *  the path, the edge of a bridge, pavement where a ramp arrives, or nothing. */
export type Kind = 'wall' | 'rail' | 'deck' | 'gate' | 'open';
export interface Run { kind: Kind; p: P2[]; side: 1 | -1 }
const runs = (side: 1 | -1, ...l: [Kind, ...P2[]][]): Run[] => l.map(([kind, ...p]) => ({ kind, p, side }));
export const NORTH = runs(-1,
  ['deck', [-3207, 669.6], [-3188.1, 671.4]], ['wall', [-3188, 671.4], [-3170, 671.4], [-3112.1, 670.4]], ['deck', [-3112, 670.4], [-3080.6, 670.2]],
  ['wall', [-3080.5, 670.5], [-3060, 670.5], [-3023.6, 670.1]], ['gate', [-3023.5, 669.9], [-3018.1, 669.9]], ['wall', [-3018, 669.3], [-2980, 668.4], [-2965, 667.8], [-2934, 666.1], [-2894, 665], [-2886.1, 664.9]], ['deck', [-2886, 665.5], [-2854.1, 665.1]],
  ['wall', [-2854, 664.8], [-2836.6, 664.2]], ['gate', [-2836.5, 666.3], [-2831.6, 666.3]], ['wall', [-2831.5, 666.4], [-2815, 665.25], [-2788, 663.3], [-2761.6, 662.7]], ['deck', [-2761.5, 662.5], [-2729.1, 660.1]], ['open', [-2729, 658.6], [-2720, 657.6], [-2700.6, 656.4]],
  ['deck', [-2700.5, 656], [-2681.1, 654.4]], ['wall', [-2681, 653.9], [-2653, 651.7], [-2624.4, 649.1], [-2608.5, 647.5], [-2586.2, 644.9], [-2525.6, 636.6], [-2499.6, 633.7]], ['deck', [-2499.5, 634.1], [-2479.6, 632.3]],
  ['wall', [-2479.5, 631.9], [-2451.8, 630], [-2431.4, 629.1], [-2400, 628.7], [-2379, 628.9], [-2360, 629.1]], ['open', [-2359.9, 630.6], [-2345.4, 631.2], [-2322.2, 633.4], [-2297.1, 638.6]], ['deck', [-2297, 637.9], [-2275.9, 642]],
  ['open', [-2275.8, 645.2], [-2263.9, 649.8], [-2249, 651.7], [-2234.1, 651.2]], ['wall', [-2234, 649.6], [-2210, 648.4], [-2194.1, 648.5]], ['deck', [-2194, 648.9], [-2175.1, 648.9]], ['wall', [-2175, 648.5], [-2145.5, 647.9], [-2093.1, 645.9]],
  ['deck', [-2093, 646.3], [-2074.1, 645.6]], ['wall', [-2074, 645.2], [-2032, 643.7], [-1992.1, 643.4]], ['deck', [-1992, 643.8], [-1973.1, 643.4]], ['wall', [-1973, 643], [-1938.5, 642.6], [-1890.6, 641.8]], ['deck', [-1890.5, 642.2], [-1872.1, 641.9]],
  ['wall', [-1872, 640.8], [-1848, 640.5], [-1818.6, 639.6]], ['gate', [-1818.5, 639.4], [-1813.1, 639.3]], ['wall', [-1813, 639.6], [-1790.1, 639.1]], ['deck', [-1790, 639.5], [-1771.1, 639]], ['wall', [-1771, 638.6], [-1732.4, 637.6]], ['deck', [-1732.3, 637.7], [-1726.6, 637.5]],
  ['wall', [-1726.5, 637.4], [-1689.1, 636]], ['deck', [-1689, 636.4], [-1670.1, 635.7]], ['open', [-1670, 636.9], [-1656.8, 636.3], [-1628.5, 637.2], [-1588.1, 636.4]], ['deck', [-1588, 634.9], [-1567.1, 633.9]], ['wall', [-1567, 633.4], [-1557.1, 632.3]], ['deck', [-1557, 634.6], [-1523.3, 630.5]]);
export const SOUTH = runs(1,
  ['deck', [-3207, 678.4], [-3188.1, 680.8]], ['wall', [-3188, 680.8], [-3170, 681.3], [-3112.1, 680.2]], ['deck', [-3112, 678.9], [-3080.6, 678.5]], ['wall', [-3080.5, 679.2], [-3043, 679.5], [-3022, 679.4], [-2980, 678.4], [-2965, 677.8], [-2934, 676.1], [-2894, 675.4], [-2881.1, 675.3]],
  ['deck', [-2881, 674.1], [-2850.1, 673.2]], ['wall', [-2850, 674.3], [-2834, 673.8], [-2768, 671.6], [-2757.1, 671.3]], ['deck', [-2757, 670.6], [-2725.1, 668.2]], ['wall', [-2725, 669.4], [-2716.1, 670.2]], ['open', [-2716, 670.2], [-2706.9, 669.2], [-2700.6, 666.5]], ['deck', [-2700.5, 665.3], [-2681.1, 663.5]],
  ['rail', [-2681, 663.5], [-2653, 661.3], [-2640.1, 660.2]], ['wall', [-2640, 660.5], [-2624.4, 659.1], [-2608.5, 657.5], [-2586.2, 654.9], [-2525.6, 646.6], [-2499.6, 643.6]], ['deck', [-2499.5, 643.2], [-2479.6, 641.5]],
  ['rail', [-2479.5, 641.6], [-2451.8, 639.7], [-2431.4, 638.8], [-2400, 638.4], [-2379, 638.6], [-2354.5, 638.9], [-2333.7, 640.2], [-2322.2, 641.7], [-2310, 644], [-2297.1, 647]], ['deck', [-2297, 665.4], [-2275.7, 658.4]],
  ['wall', [-2275.6, 654], [-2264, 658.4], [-2257, 660], [-2249, 660.3], [-2238, 659.8], [-2210, 658.4], [-2194.1, 658.4]], ['deck', [-2194, 658.1], [-2175.1, 658.1]], ['wall', [-2175, 658.4], [-2145.5, 657.9], [-2093.1, 655.9]], ['deck', [-2093, 655.5], [-2074.1, 654.8]],
  ['wall', [-2074, 655.2], [-2032, 653.7], [-1992.1, 653.4]], ['deck', [-1992, 653], [-1973.1, 652.6]], ['wall', [-1973, 653], [-1938.5, 652.6], [-1890.6, 651.8]], ['deck', [-1890.5, 651.4], [-1872.1, 651.1]], ['wall', [-1872, 651.5], [-1816, 649.7], [-1790.1, 649.1]],
  ['deck', [-1790, 648.7], [-1771.1, 648.2]], ['wall', [-1771, 648.6], [-1732.4, 647.6]], ['deck', [-1732.3, 647.5], [-1726.6, 647.4]], ['rail', [-1726.5, 647.3], [-1689.1, 645.8]], ['deck', [-1689, 645.6], [-1670.1, 644.9]], ['rail', [-1670, 644.8], [-1656.8, 644.2], [-1628.5, 645.1], [-1588.1, 644.2]],
  ['deck', [-1588, 644.3], [-1567.1, 643]], ['wall', [-1567, 643.2], [-1557.1, 642.1]], ['deck', [-1557, 639.7], [-1523.3, 635.7]]);

export const WEST = -3207, EAST = -1523.3, N = Math.floor(EAST - WEST) + 1;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where a line that runs east is at x. */
export const along = (p: P2[], x: number) => { let i = 0; while (i < p.length - 2 && p[i + 1][0] < x) i++; const [a, b] = [p[i], p[i + 1]]; return lerp(a[1], b[1], Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])))); };
/** The lines above for every metre: middle, north and south edge. The kinks of the map are eased a little. */
const mid = new Float32Array(N), north = new Float32Array(N), south = new Float32Array(N), run = [NORTH, SOUTH].map((l) => l.flatMap((r, k) => Array(Math.max(0, Math.min(N, Math.ceil(r.p[r.p.length - 1][0] - WEST + 0.05)) - Math.ceil(r.p[0][0] - WEST))).fill(k) as number[]));
for (let i = 0; i < N; i++) {
  let s = 0; for (let k = -4; k <= 4; k++) s += along(MID, Math.min(EAST, Math.max(WEST, WEST + i + k)));
  mid[i] = s / 9; north[i] = along(NORTH[run[0][i] ?? NORTH.length - 1].p, WEST + i); south[i] = along(SOUTH[run[1][i] ?? SOUTH.length - 1].p, WEST + i);
}
const get = (t: ArrayLike<number>, u: number) => { const v = Math.min(t.length - 1.001, Math.max(0, u)), i = v | 0; return t[i] + (t[i + 1] - t[i]) * (v - i); };
export const midZ = (x: number) => get(mid, x - WEST);
export const northZ = (x: number) => get(north, x - WEST), southZ = (x: number) => get(south, x - WEST);
/** The run a side belongs to at x. */
export const sideAt = (side: 1 | -1, x: number) => { const i = Math.min(N - 1, Math.max(0, Math.round(x - WEST))); return side < 0 ? NORTH[run[0][i]] : SOUTH[run[1][i]]; };

/** Heights every 12 m from the west: top of the path, and the ground at the foot of the walls, 0 where the ground stays as it is. */
export const STEP = 12;
export const pathY = (x: number) => get(TOP, (x - WEST) / STEP);
const low = (t: number[], x: number) => { const v = Math.min(t.length - 1.001, Math.max(0, (x - WEST) / STEP)), i = v | 0, a = t[i], b = t[i + 1]; return a && b ? a + (b - a) * (v - i) : v - i < 0.5 ? a : b; };
export const lowAt = (side: 1 | -1, x: number) => (side < 0 ? low(LOW_N, x) : low(LOW_S, x));

/** Unit vector along the path at x. */
export const dirAt = (x: number): P2 => { const d = (midZ(x + 1) - midZ(x - 1)) / 2, l = Math.hypot(1, d); return [1 / l, d / l]; };

/** The streets below: the ends of each bridge at the north and at the south edge, the curbs of the street in the middle, how the
 *  street drifts east per metre south, the clearance painted on the sign, what carries the path, and how high the street lies
 *  4.6, 9, 16 and 26 m away from the bridge, first north and then south of it. */
export interface Crossing { name: string; a: P2; b: P2; curb: P2; drift: number; clear?: string; kind: 'steel' | 'arch' | 'viaduct' | 'park'; y?: number[] }
export const CROSSINGS: Crossing[] = [
  { name: 'Artesian', a: [-3207, -3207], b: [-3188, -3188], curb: [-3204, -3191], drift: 0, kind: 'viaduct' },
  { name: 'Western', a: [-3112, -3112], b: [-3080.5, -3080.5], curb: [-3106, -3084.5], drift: 0, kind: 'steel', y: [5.39, 5.54, 5.77, 6.11, 5.44, 5.52, 5.71, 6.03] },
  { name: 'Winnebago', a: [-2886, -2881], b: [-2854, -2850], curb: [-2882.5, -2855], drift: 0.7, clear: "11'-10\"", kind: 'steel', y: [6.03, 6.07, 6.34, 6.52, 6.02, 6.1, 6.34, 6.47] },
  { name: 'Milwaukee', a: [-2761.5, -2757], b: [-2729, -2725], curb: [-2756, -2733], drift: 1, clear: "13'-0\"", kind: 'arch', y: [5.57, 5.63, 5.81, 6.25, 5.62, 5.64, 5.83, 6.24] },
  { name: 'Leavitt', a: [-2700.5, -2700.5], b: [-2681, -2681], curb: [-2696.4, -2687], drift: 0, kind: 'viaduct', y: [5.75, 5.85, 6.04, 6.22, 5.69, 5.83, 6.05, 6.34] },
  { name: 'Hoyne', a: [-2499.5, -2499.5], b: [-2479.5, -2479.5], curb: [-2495, -2483], drift: 0, clear: "11'-8\"", kind: 'viaduct', y: [5.52, 5.52, 5.53, 5.58, 5.63, 5.57, 5.55, 5.59] },
  { name: 'Damen', a: [-2297, -2297], b: [-2275.8, -2275.6], curb: [-2294.4, -2277], drift: 0, clear: "13'-6\"", kind: 'viaduct', y: [4.5, 4.59, 4.75, 5.01, 4.51, 4.63, 4.84, 5.16] },
  { name: 'Winchester', a: [-2194, -2194], b: [-2175, -2175], curb: [-2191.8, -2176.8], drift: 0, clear: "11'-6\"", kind: 'viaduct', y: [4.89, 4.93, 5.01, 5.05, 4.96, 5.05, 5.12, 5.16] },
  { name: 'Wolcott', a: [-2093, -2093], b: [-2074, -2074], curb: [-2090.8, -2076.1], drift: 0, clear: "11'-8\"", kind: 'viaduct', y: [4.89, 4.95, 5.0, 5.02, 4.93, 4.97, 5.05, 5.07] },
  { name: 'Honore', a: [-1992, -1992], b: [-1973, -1973], curb: [-1989.8, -1975.5], drift: 0, clear: "12'-0\"", kind: 'viaduct', y: [4.72, 4.79, 4.88, 4.92, 4.72, 4.78, 4.88, 4.93] },
  { name: 'Wood', a: [-1890.5, -1890.5], b: [-1872, -1872], curb: [-1888.2, -1874.5], drift: 0, clear: "11'-10\"", kind: 'viaduct', y: [4.43, 4.51, 4.66, 4.9, 4.5, 4.59, 4.75, 4.95] },
  { name: 'Hermitage', a: [-1790, -1790], b: [-1771, -1771], curb: [-1787.3, -1773], drift: 0, clear: "11'-7\"", kind: 'viaduct', y: [4.05, 4.12, 4.3, 4.61, 4.13, 4.25, 4.48, 4.75] },
  { name: '', a: [-1732.3, -1732.3], b: [-1726.5, -1726.5], curb: [-1732, -1727], drift: 0, kind: 'park' },
  { name: 'Paulina', a: [-1689, -1689], b: [-1670, -1670], curb: [-1685.5, -1671], drift: 0, clear: "11'-0\"", kind: 'viaduct', y: [3.72, 3.87, 4.09, 4.39, 3.7, 3.77, 3.95, 4.27] },
  { name: 'Marshfield', a: [-1588, -1588], b: [-1567, -1567], curb: [-1586.5, -1568], drift: 0, kind: 'viaduct', y: [3.47, 3.52, 3.7, 4.01, 3.47, 3.55, 3.77, 4.11] },
  { name: '', a: [-1557, -1557], b: [-1523.3, -1523.3], curb: [-1552, -1530], drift: 0, kind: 'park' },
];
/** Is there a bridge at x, seen from the north or south edge? */
export const bridgeAt = (x: number) => CROSSINGS.find((c) => x > Math.min(...c.a) - 0.01 && x < Math.max(...c.b) + 0.01) ?? null;
