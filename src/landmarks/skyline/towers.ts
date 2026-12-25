import { W } from './material';
import { circle, rect, scale, wind, type Massing, type Ring } from './massing';

/** A red lamp: x, y, z, phase (below 0 burns steadily), size. */
export type Lamp = [number, number, number, number, number];

/** 875 North Michigan, the former Hancock: black, tapering, braced corner to corner, two masts. */
function hancock(m: Massing, L: Lamp[]) {
  const g = m.ground, base = wind([[2191, 2326.8], [2191.9, 2379.3], [2274.3, 2377.9], [2273.4, 2325.4]]), top = wind([[2207.6, 2337], [2208.3, 2367.8], [2257.1, 2367], [2256.7, 2336.3]]);
  m.loft(base, g - 6, top, g + 337.5, W.BRACED, 0x2e3032, 9).cap(top, g + 337.5, 0x3a3c3d);
  m.prism(rect(2231, 2352.2, 18, 9.5, -0.015), g + 337.5, g + 344, W.PLAIN, 0x2b2d2e, 1, { roof: 0x3a3c3d });
  for (const [x, z, p] of [[2216.8, 2352.5, 0], [2247.9, 2352.1, 1.6]]) {
    m.pole(x, z, g + 337, g + 369, 2.5, 2.1, 6, 0x54585a).pole(x, z, g + 369, g + 412, 1.8, 1.5, 6, 0xf1f1ec).pole(x, z, g + 412, g + 457, 1.1, 0.5, 6, 0xf1f1ec);
    L.push([x, g + 458, z, p, 1.4], [x, g + 412, z, p + 3, 1]);
  }
}

/** Willis Tower: nine tubes that end at different heights, two white masts. */
function willis(m: Massing, L: Lamp[]) {
  const g = m.ground, C = 0x24282b, at = (i: number, j: number): [number, number] => [1170.1 + i * 23.35 + j * 0.6, 4566.7 - i * 0.4 + j * 23.45];
  const ring = (p: [number, number][]) => wind(p.map(([i, j]) => at(i, j))), h = 1.5, f = 0.5;
  const steps: [Ring, number, number][] = [
    [ring([[-h, -h], [-h, h], [h, h], [h, -h]]), -6, 200],
    [ring([[-f, -h], [-f, -f], [-h, -f], [-h, h], [f, h], [f, f], [h, f], [h, -h]]), 200, 260],
    [ring([[-f, -h], [-f, -f], [-h, -f], [-h, f], [-f, f], [-f, h], [f, h], [f, f], [h, f], [h, -f], [f, -f], [f, -h]]), 260, 355],
    [ring([[-h, -f], [-h, f], [f, f], [f, -f]]), 355, 442],
  ];
  // Plant floors show as plain black belts under each step.
  for (const [r, a, b] of steps) m.loft(r, g + a, r, g + b - 11, W.STEEL, C, 77, 460).loft(r, g + b - 11, r, g + b, W.PLAIN, 0x191c1e, 0).cap(r, g + b, 0x5d5f5e);
  for (const [i, p] of [[-1.05, 0.8], [0.1, 2.4]]) {
    const [x, z] = at(i, 0);
    m.pole(x, z, g + 442, g + 458, 4.2, 4.2, 10, 0xd9dcdc).pole(x, z, g + 458, g + 490, 2.4, 2.1, 8, 0xf2f2ee, W.LANTERN).pole(x, z, g + 490, g + 527, 1.3, 0.5, 6, 0xf2f2ee);
    L.push([x, g + 528, z, p, 1.5], [x, g + 490, z, p + 3, 1]);
  }
}

/** Trump Tower: silver glass, three steps back, a thin spire. */
function trump(m: Massing, L: Lamp[]) {
  const g = m.ground, C = 0xa3bcc8, S = 41;
  const low = wind([[1980.2, 3409.6], [1987.4, 3413.6], [1989.8, 3417.8], [1990.6, 3434.3], [1992.4, 3435.6], [1992.5, 3450], [1935.3, 3503.5], [1927.5, 3504.7], [1922.1, 3502.5], [1917.3, 3493.8], [1915.3, 3463.9], [1945.4, 3434.9], [1972.5, 3410.4]]);
  const a = wind([[1915.3, 3463.9], [1916.9, 3480.5], [1917.3, 3493.8], [1922.1, 3502.5], [1927.5, 3504.7], [1935.3, 3503.5], [1979.6, 3460.8], [1977.0, 3432.4], [1972.4, 3424.4], [1967, 3422.7], [1957.8, 3425.6], [1945.4, 3434.9]]);
  const b = wind([[1929.2, 3455.7], [1931.2, 3483.7], [1936.4, 3489.1], [1943.5, 3490.2], [1947, 3489.1], [1979.6, 3460.8], [1977, 3432.4], [1972.4, 3424.4], [1967, 3422.7], [1957.8, 3425.6], [1943.7, 3438.1]]);
  const c = wind([[1929.2, 3455.7], [1931.2, 3483.7], [1936.4, 3489.1], [1943.5, 3490.2], [1947, 3489.1], [1965.5, 3471.1], [1963.2, 3444.8], [1957, 3437.9], [1950.4, 3437.1], [1947, 3438.4]]);
  const d = wind([[1943.3, 3444.2], [1943.1, 3461.3], [1946.6, 3465.1], [1960, 3454.8], [1962.1, 3450.9], [1960.9, 3442.8], [1954.5, 3438.8], [1946.8, 3440.2]]);
  for (const [r, y0, y1] of [[low, -6, 60], [a, 60, 120], [b, 120, 200], [c, 200, 345], [d, 345, 357]] as [Ring, number, number][]) m.prism(r, g + y0, g + y1, W.GLASS, C, S, { top: 357, roof: 0x9aa0a2 });
  m.pole(1955.8, 3445.5, g + 357, g + 382, 2.6, 1.9, 8, 0xd5dbdd).pole(1955.8, 3445.5, g + 382, g + 423, 1.5, 0.4, 6, 0xd5dbdd);
  L.push([1955.8, g + 424, 3445.5, 1.1, 1.3]);
}

/** Aon Center: a white shaft with notched corners and narrow windows from bottom to top. */
function aon(m: Massing, L: Lamp[]) {
  const g = m.ground, r = wind([[2332, 3835], [2332.1, 3877.8], [2338.5, 3880.4], [2340.9, 3886], [2383.4, 3885.2], [2385.6, 3879.5], [2391.1, 3876.8], [2390.6, 3833.8], [2384.7, 3831.4], [2382.3, 3825.7], [2339.9, 3826.5], [2337.6, 3832.1]]);
  m.loft(r, g - 6, r, g + 331, W.PIERS, 0xf0eee8, 118, 352).loft(r, g + 331, r, g + 340, W.PLAIN, 0xe6e3dc).cap(r, g + 340, 0x9b9a96);
  m.prism(rect(2361.6, 3855.8, 15.6, 16, -0.02), g + 340, g + 346, W.PLAIN, 0xd8d6d0, 3);
  L.push([2346, g + 348, 3840, -1, 1], [2377, g + 348, 3871, -1, 1]);
}

/** St. Regis: three stacks of glass that swell and narrow in turn. */
function regis(m: Massing, L: Lamp[]) {
  const g = m.ground, step = 49.5, tint = [0x5fa3b4, 0x3f869f, 0x74b4bf, 0x4a93a8, 0x86c0c6, 0x357b97];
  [[2677.7, 3634.6, 349, 0], [2704.3, 3637.7, 259, 1], [2730.9, 3641.3, 179, 0], [2757.3, 3645.6, 59, 1]].forEach(([x, z, h, odd], s) => {
    const wide = (k: number) => 13.3 + ((k + odd) % 2 ? 2.1 : -1.5);
    for (let k = 0; k * step < h; k++) {
      const y0 = k * step, y1 = Math.min(h, y0 + step), t = (y1 - y0) / step, a = wide(k), b = a + (wide(k + 1) - a) * t;
      m.loft(rect(x, z, a, a * 1.04, -0.016), g + (k ? y0 : -6), rect(x, z, b, b * 1.04, -0.016), g + y1, W.GLASS, tint[(k + s) % 6], 20 + s, h + 6);
      if (y1 === h) m.cap(rect(x, z, b, b * 1.04, -0.016), g + h, 0x7f8f94);
    }
  });
  m.prism(rect(2677.7, 3634.6, 7, 7, -0.016), g + 349, g + 363, W.GLASS, 0x86c0c6, 20);
  L.push([2677.7, g + 365, 3634.6, 2, 1.2]);
}

/** Two Prudential: chevrons stepping up to a point turned by 45 degrees, and a needle. */
function pru(m: Massing, L: Lamp[]) {
  const g = m.ground, x = 2264.2, z = 3840.6, a = -0.018, C = 0xb9b2a4, D = 0x99938a, c = Math.cos(a), s = Math.sin(a), P = (u: number, w: number): [number, number] => [x + u * c + w * s, z - u * s + w * c], Q = (u: number, y: number, w: number) => { const [X, Z] = P(u, w); return [X, g + y, Z]; };
  m.prism(rect(x, z, 20.4, 28, a), g - 6, g + 196, W.PIERS, C, 60, { top: 300 });
  // Gables on the north and south fronts, each one deeper in and taller.
  for (const [d, w, y0, y1] of [[28, 20.4, 196, 214], [22, 17.5, 207, 231], [16, 14.5, 220, 246]]) {
    const r = rect(x, z, w, d, a);
    m.loft(r, g + 190, r, g + y0, W.PIERS, C, 60, 300);
    m.face([Q(-w, y0, d), Q(w, y0, d), Q(0, y1, d)], C, W.PIERS, 60, 300).face([Q(w, y0, -d), Q(-w, y0, -d), Q(0, y1, -d)], C, W.PIERS, 60, 300);
    m.face([Q(w, y0, d), Q(w, y0, -d), Q(0, y1, -d), Q(0, y1, d)], D).face([Q(-w, y0, -d), Q(-w, y0, d), Q(0, y1, d), Q(0, y1, -d)], D);
  }
  const top = wind([P(0, 15), P(15, 0), P(0, -15), P(-15, 0)]);
  m.loft(top, g + 228, top, g + 240, W.PIERS, C, 60, 300).peak(top, g + 240, x, g + 279, z, D).pole(x, z, g + 276, g + 303, 1.2, 0.35, 6, 0xd7d9d8);
  L.push([x, g + 304, z, 0.4, 1.1]);
}

/** Water Tower Place: a pale marble slab behind a windowless block. */
function place(m: Massing) {
  const g = m.ground;
  m.prism(wind([[2165.1, 2411.6], [2166.6, 2476.6], [2327.8, 2473.2], [2326.5, 2408.2]]), g - 6, g + 12, W.PLAIN, 0xc9c6be, 2);
  m.prism(wind([[2170, 2416], [2171, 2472], [2322, 2469], [2321, 2413]]), g + 12, g + 55, W.PLAIN, 0xcfccc4, 2);
  m.prism(wind([[2260, 2446.4], [2260.6, 2474.5], [2327.8, 2473.2], [2327.2, 2444.9]]), g + 55, g + 261, W.PUNCHED, 0xc6c3bb, 5, { top: 261 });
}

/** The four lanterns and the crown of 900 North Michigan. The map draws the building under them. */
function lanterns(m: Massing) {
  for (const [x, z] of [[2075.2, 2238], [2095, 2237.6], [2075.8, 2291.6], [2095.2, 2291.2]]) {
    const r = rect(x, z, 4.6, 4.6, -0.02), t = rect(x, z, 3.4, 3.4, -0.02);
    m.loft(r, 240, r, 253, W.PLAIN, 0xcbbfa9).loft(r, 253, t, 262, W.LANTERN, 0xfff0cf).peak(rect(x, z, 4.2, 4.2, -0.02), 262, x, 272, z, 0x6d7f7a);
  }
}

/** Lake Point Tower: three rounded lobes of dark glass. */
function point(m: Massing, L: Lamp[]) {
  const g = m.ground, r = wind([[3094.8, 3178.3], [3098.8, 3186.4], [3103.2, 3188.8], [3105.7, 3189], [3118.4, 3182], [3127.5, 3179.4], [3132.3, 3179.7], [3148.2, 3187.1], [3153.1, 3187.9], [3157.1, 3185.2], [3160.8, 3176.3], [3158.9, 3171.9], [3146.3, 3164.7], [3139.9, 3158.2], [3136.8, 3148.9], [3135.8, 3133.6], [3134.6, 3131.5], [3130.3, 3129.5], [3123.4, 3129.7], [3119.1, 3132.3], [3117.6, 3136.3], [3117, 3154.2], [3114.9, 3158.4], [3109, 3165.4], [3096.1, 3173.8]]);
  m.prism(wind([[3006, 3130.1], [3007.6, 3196.2], [3171.9, 3191.8], [3170.7, 3126.6]]), g - 6, g + 12, W.PLAIN, 0x6a5a48, 4, { roof: 0x7f9a63 });
  m.prism(r, g + 12, g + 191, W.STEEL, 0x4a4136, 130, { roof: 0x3b3a37 });
  m.prism(circle(3127.8, 3164.7, 12, 14), g + 191, g + 197.5, W.PLAIN, 0x35322d, 0, { roof: 0x3b3a37 });
  L.push([3127.8, g + 199, 3164.7, -1, 1]);
}

/** Marina City: two corncobs, cars below and round balconies above. */
function marina(m: Massing) {
  const g = m.ground, C = 0xe2d9c3;
  for (const [cx, cz] of [[1785.5, 3531], [1731.3, 3558.8]]) {
    // Sixteen petals around the core.
    const petals = (r: number, k: number): Ring => Array.from({ length: 48 }, (_, i) => { const a = (-i / 48) * Math.PI * 2, q = r + k * Math.abs(Math.sin(a * 8)); return [cx + Math.cos(a) * q, cz + Math.sin(a) * q]; });
    const core = circle(cx, cz, 5.4, 12), low = circle(cx, cz, 19, 24);
    m.prism(low, g - 6, g + 55, W.DECK, 0xcbc2ae, 6, { top: 200 }).prism(circle(cx, cz, 11, 16), g + 55, g + 61, W.PLAIN, 0x8f887a, 0, { top: 200 });
    m.prism(petals(17.2, 2.7), g + 61, g + 168, W.SLAB, C, 12, { top: 400 }).loft(core, g + 168, core, g + 179, W.PLAIN, 0xcfc6b1).cap(core, g + 179, 0xb8b1a1);
  }
}

/** Chase Tower: its broad sides curve out towards the street. */
function chase(m: Massing) {
  const g = m.ground, r = (y: number) => rect(1648.5, 4262.3, 45.5, 14.4 + 15.6 * (1 - y / 230) ** 2.3, -0.014), at = [0, 25, 55, 95, 145, 230];
  m.loft(r(0), g - 6, r(0), g, W.PIERS, 0xcfc8b9, 100, 259);
  at.slice(1).forEach((y, i) => m.loft(r(at[i]), g + at[i], r(y), g + y, W.PIERS, 0xcfc8b9, 100, 262));
  m.prism(r(230), g + 230, g + 259, W.PIERS, 0xcfc8b9, 100, { top: 262 });
}

/** 150 North Michigan: white bands, and a diamond roof that leans towards the park. */
function diamond(m: Massing) {
  const g = m.ground, s = (x: number, z: number) => x * 0.731 + z * 0.682;
  for (const [r, lo, hi] of [[[[2057.7, 3891.2], [2058.5, 3929.6], [2097, 3929], [2089.7, 3922.6]], 97, 172.4], [[[2058.1, 3884], [2071.1, 3896.7], [2067.3, 3900.5], [2089.1, 3922], [2096.8, 3914.2], [2096.2, 3883.4]], 104, 177.4]] as [Ring, number, number][]) {
    const q = r.map(([x, z]) => s(x, z)), a = Math.min(...q), b = Math.max(...q);
    m.lean(wind(r), g - 6, (x, z) => g + hi - ((s(x, z) - a) / (b - a)) * (hi - lo), W.RIBBON, 0xededf2, 30, 0xb9c3c9);
  }
}

/** Franklin Center: pink granite, stepping back to a crown of pinnacles. */
function franklin(m: Massing, L: Lamp[]) {
  const g = m.ground, x = 1267.1, z = 4401.6, r = wind([[1233.5, 4381.2], [1234, 4423.5], [1300.5, 4422], [1300.4, 4379.7]]), C = 0xb98f7c;
  m.prism(wind([[1235.5, 4423.3], [1236.2, 4441.6], [1301, 4440.5], [1300.5, 4422]]), g - 6, g + 65, W.PIERS, C, 88);
  for (const [k, kz, y0, y1] of [[1, 1, -6, 175], [0.86, 0.9, 175, 232], [0.7, 0.8, 232, 262]]) m.prism(scale(r, x, z, k, kz), g + y0, g + y1, W.PIERS, C, 88, { top: 300, roof: 0x8d8178 });
  for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = x + u * 20.5, q = z + w * 14, b = rect(p, q, 2.6, 2.6); m.loft(b, g + 262, b, g + 270, W.PLAIN, C).peak(b, g + 270, p, g + 283, q, 0x6f7f7a); }
  for (const u of [-6, 6]) { const b = rect(x + u, z, 3, 3); m.loft(b, g + 262, b, g + 276, W.LANTERN, 0xffe9c4).peak(b, g + 276, x + u, g + 307, z, 0x9aa5a3, W.METAL); }
  L.push([x - 6, g + 308, z, 0.9, 1]);
}

/** 400 Lake Shore Drive, closed on the outside in July 2026: blue glass between pale ribs, from three fifths of its height up its lake end steps back floor by floor to a narrow top. After photos of its architects. */
export const NORTH400 = [2911, 3346] as const;
function north400(m: Massing, L: Lamp[]) {
  const g = m.ground, r: Ring = [[2885, 3343.8], [2891, 3362], [2908.8, 3362.3], [2912.3, 3361.3], [2944.8, 3343.3], [2940.3, 3328.8], [2905.5, 3332], [2901.3, 3333.3]], T = 10, y0 = 154, h = (261 - y0) / T;
  const west = (X: number): Ring => r.flatMap((a, i): Ring => { const b = r[(i + 1) % r.length], t = (X - a[0]) / (b[0] - a[0] || 1), c: Ring[number] = [X, a[1] + (b[1] - a[1]) * t]; return a[0] <= X ? (b[0] <= X ? [a] : [a, c]) : b[0] <= X ? [c] : []; });
  m.prism(wind(r), g - 6, g + 9, W.PLAIN, 0xcfcac0, 0); m.prism(wind(r), g + 9, g + y0, W.GLASS, 0x7898b4, 41, { top: 261, roof: 0xc9cdd0 });
  for (let k = 0; k < T; k++) { const q = wind(west(2941 - k * 4.1)); m.prism(q, g + y0 + k * h, g + y0 + (k + 1) * h, W.GLASS, k % 2 ? 0x86a6c2 : 0x7898b4, 41, { top: 261, roof: 0xc9cdd0 }); }
  L.push([2893, g + 263, 3347, 1, 1]);
}

/** Every tower that has a shape of its own, over its real outline. */
export function towers(m: Massing): Lamp[] {
  const L: Lamp[] = [];
  hancock(m, L); willis(m, L); trump(m, L); aon(m, L); regis(m, L); pru(m, L); place(m); lanterns(m); point(m, L); marina(m); chase(m); diamond(m); franklin(m, L); north400(m, L);
  return L;
}
