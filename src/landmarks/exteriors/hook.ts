import * as THREE from 'three';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { flood, repave } from '../ground';
import { box, clear, group, write, type Kit, type Place } from './kit';
import { vacate } from './house';
import { ladder, shallow, Way } from './lakefront';
import type { XZ } from './roofs';

/** What stands in the water off North Avenue Beach: the concrete pier that ends in a hook, the light on it, the long jetties between the
 *  bathing beaches, and the old breakwater, which is a row of piles with a short wall every sixty metres. Lines after OpenStreetMap,
 *  the light after its entry in the list of lights: a square tower of steel, ten metres, white with a red band, quick flashes in red. */
type P3 = [number, number, number];

/** Outer edge of the pier as mapped, from the park to the tip. Positive offsets point into the bay. */
const OUTER: XZ[] = [[2100.7, 956.51], [2144.07, 908.92], [2218.21, 833.29], [2228.72, 824.32], [2251.86, 809.19], [2278.18, 797.8], [2294.57, 792.85], [2316, 788.41], [2346.64, 786.83], [2361.05, 784.59], [2373.89, 781.2], [2389.9, 774.66], [2420.11, 759.27], [2431.34, 751.03], [2450.14, 731.72], [2456.46, 722.45], [2467.31, 700.57], [2475.16, 671.66], [2475.69, 662.2], [2474.98, 611.69], [2473.18, 600.85], [2463.62, 584.07], [2450.21, 573.83], [2438.81, 570.58], [2425.87, 570.56], [2419.69, 571.64], [2408.56, 576.63], [2402, 581]];
const PIER = new Way(OUTER);
/** Height of the walk above the lake, and the cross section from the open lake to the bay: offsets and heights of the levels. */
const WALK = 2.86, LEVELS: [number, number, number][] = [[-2.8, -1.4, WALK - 0.5], [-1.4, 3, WALK], [3, 3.9, WALK - 0.5], [3.9, 4.8, WALK - 1], [4.8, 5.7, WALK - 1.5], [5.7, 7.1, WALK - 2]], BED = -1.4;
/** Where the light stands, and the pier for tests: a point on it by distance from the park. */
export const LIGHT: XZ = [2469.6, 600.6];
export const pierAt = (s: number, o = 1): XZ => PIER.off(s, o);
export const PIER_LENGTH = PIER.length;

const GREY = [0xcdc5b6, 0xc3baaa, 0xd3ccbe, 0xbcb3a3, 0xc9bfae], JOINT = 0x8d8576, LIP = 0xd9d2c4, SHEET = [0x6a5648, 0x5c4a3f], PILE = 0x6e6055, CAP = 0x9a8f82;

/** One stretch of the pier. */
function pier(k: Kit, s0: number, s1: number) {
  const p = k.at(k.x, k.z, 0, 0), D = p.draw, n = Math.max(1, Math.round((s1 - s0) / 4)), S = Array.from({ length: n + 1 }, (_, i) => s0 + ((s1 - s0) * i) / n), end = s1 > PIER.length - 0.1;
  const at = (s: number, o: number, y: number): P3 => { const [x, z] = PIER.off(s, o); return [x - k.x, y, z - k.z]; };
  /** Level piece between two stations, and an upright one that faces the bay (1) or the lake (-1). */
  const flat = (a: number, b: number, o0: number, o1: number, y: number, h: number, m = 0) => D.quad(at(a, o0, y), at(b, o0, y), at(b, o1, y), at(a, o1, y), h, m);
  const face = (a: number, b: number, o: number, y0: number, y1: number, d: number, h: number, m = 0) => { const q = [at(a, o, y0), at(b, o, y0), at(b, o, y1), at(a, o, y1)]; if (d < 0) D.quad(q[0], q[1], q[2], q[3], h, m); else D.quad(q[1], q[0], q[3], q[2], h, m); };
  for (let i = 0; i < n; i++) {
    const a = S[i], b = S[i + 1], bay = Math.round(a / 4);
    LEVELS.forEach(([o0, o1, y], j) => {
      const h = GREY[(bay * 3 + j * 2) % 5]; flat(a, b, o0, o1, y, h, M.FABRIC); flat(a - 0.03, a + 0.03, o0, o1, y + 0.006, JOINT);
      const q = [at(a, o0, y), at(b, o0, y), at(b, o1, y), at(a, o1, y)]; p.floors.quad(...(q.map((v) => p.world(...v)) as [P3, P3, P3, P3]), 0.4, C.PAVED); p.block(q.map((v): [number, number] => [v[0], v[2]]), BED, y - 0.05);
      const low = LEVELS[j + 1]?.[2] ?? BED; if (y > low) face(a, b, o1, low, y, 1, GREY[(bay + j) % 5], j === LEVELS.length - 1 ? 0 : M.FABRIC);
    });
    // Toward the lake a lip along the walk, a step down, and the wall into the water.
    face(a, b, -1.4, WALK - 0.5, WALK, -1, 0xb9b09f, M.FABRIC); flat(a, b, -1.4, -1.12, WALK + 0.008, LIP); flat(a, b, -2.8, -2.6, WALK - 0.492, LIP);
    face(a, b, -2.8, WALK - 0.95, WALK - 0.5, -1, 0xc4bcab, M.FABRIC); face(a, b, -2.8, BED, WALK - 0.95, -1, SHEET[bay % 2], M.CORRUGATED);
    if (bay % 21 === 9) { const [x, , z] = at(a, -2.75, 0), [u, , v] = at(a, -4, 0); ladder(p, x, WALK - 0.5, z, Math.atan2(-(v - z), u - x)); }
    if (bay % 21 === 16) { const [x, , z] = at(a, -1.0, 0), [u, , v] = at(a, 3, 0); shallow(p, x, WALK, z, Math.atan2(-(v - z), u - x)); }
    if (bay % 31 === 24) { const [x, , z] = at(a, 2.7, 0), [u, , v] = at(a, 0, 0); ring(p, x, WALK, z, Math.atan2(-(v - z), u - x)); }
  }
  const cap = (s: number, d: number) => LEVELS.forEach(([o0, o1, y]) => { const q = [at(s, o0, BED), at(s, o1, BED), at(s, o1, y), at(s, o0, y)]; if (d > 0) D.quad(q[0], q[1], q[2], q[3], 0xb9b09f, M.FABRIC); else D.quad(q[1], q[0], q[3], q[2], 0xb9b09f, M.FABRIC); });
  if (s0 < 1) cap(s0, -1); if (end) { cap(s1, 1); const [x, , z] = at(s1 - 0.6, 0.9, 0), [u, , v] = at(s1 - 4, 0.9, 0); point(p, x, WALK, z, Math.atan2(-(v - z), u - x)); }
}

/** Edge of the promenade from Oak Street Beach to the pier, offsets as above. The survey has it as a slope; it is a slab with a wall under it. */
const EDGE = new Way([[2191.32, 1767.07], [2101.72, 1427.37], [2088.98, 1384.19], [2073.37, 1287.76], [2068.39, 1247.37], [2061.9, 1152.5], [2061.32, 1117.4], [2064.87, 1082.24], [2071.6, 1063.9], [2087.1, 1045.5], [2091.8, 1038.1], [2095.65, 1029.36], [2100.25, 1004.56], [2101.92, 981.09], [2100.7, 956.51]]), BRIM = 2.1;
export const edgeAt = (s: number, o = 0): XZ => EDGE.off(s, o);
function quay(k: Kit, s0: number, s1: number) {
  const p = k.at(k.x, k.z, 0, 0), D = p.draw, n = Math.max(1, Math.round((s1 - s0) / 4)), at = (s: number, o: number, y: number): P3 => { const [x, z] = EDGE.off(s, o); return [x - k.x, y, z - k.z]; }, IN = 1.7, SEA = -2.6;
  const up = (a: number, b: number, o: number, y0: number, y1: number, h: number, m: number) => D.quad(at(a, o, y0), at(b, o, y0), at(b, o, y1), at(a, o, y1), h, m), flat = (a: number, b: number, o0: number, o1: number, y: number, h: number, m = 0) => D.quad(at(a, o0, y), at(b, o0, y), at(b, o1, y), at(a, o1, y), h, m);
  for (let i = 0; i < n; i++) {
    const a = s0 + ((s1 - s0) * i) / n, b = s0 + ((s1 - s0) * (i + 1)) / n, bay = Math.round(a / 4), h = GREY[(bay * 3) % 5];
    flat(a, b, SEA, IN, BRIM, h, M.FABRIC); flat(a - 0.03, a + 0.03, SEA, IN, BRIM + 0.006, JOINT); flat(a, b, SEA, SEA + 0.24, BRIM + 0.008, LIP); up(b, a, IN, BRIM - 0.4, BRIM, h, M.FABRIC);
    up(a, b, SEA, BRIM - 0.55, BRIM, 0xc4bcab, M.FABRIC); up(a, b, SEA, BED, BRIM - 0.55, SHEET[bay % 2], M.CORRUGATED);
    const q = [at(a, SEA, BRIM), at(b, SEA, BRIM), at(b, IN, BRIM), at(a, IN, BRIM)]; p.floors.quad(...(q.map((v) => p.world(...v)) as [P3, P3, P3, P3]), 0.4, C.PAVED); p.block(q.map((v): [number, number] => [v[0], v[2]]), BED, BRIM - 0.05);
    if (bay % 34 === 12) { const [x, , z] = at(a, SEA + 0.06, 0), [u, , v] = at(a, SEA - 2, 0); ladder(p, x, BRIM, z, Math.atan2(-(v - z), u - x)); }
    if (bay % 34 === 28) { const [x, , z] = at(a, SEA + 1.4, 0), [u, , v] = at(a, IN + 3, 0); shallow(p, x, BRIM, z, Math.atan2(-(v - z), u - x)); }
  }
}

/** A life ring on its post. */
function ring(p: Place, x: number, y: number, z: number, a: number) {
  const D = p.draw; p.frame(x, y, z, a); D.box(-0.05, 0.85, 0, 0.1, 1.9, 0.1, 0xe9e6dd); D.box(0.02, 1.35, 0, 0.05, 0.9, 0.9, 0xf4f2ea);
  for (let i = 0; i < 12; i++) { const q = (e: number): P3 => [0.1, 1.42 + Math.sin((e / 12) * 6.283185) * 0.29, Math.cos((e / 12) * 6.283185) * 0.29]; D.beam(q(i), q(i + 1.06), 0.11, i % 3 ? 0xe8642a : 0xf4f2ea); }
  p.frame(); p.post(x, z, 0.14, y - 0.2, y + 1.9);
  p.board(0.86, 0.2, (c, w, h) => { box(c, 0, 0, w, h, '#1f3f6d'); write(c, 'FOR SOMEBODY IN THE WATER', w / 2, h / 2, w * 0.92, h * 0.5, '#f6f4ec', { weight: 700 }); }, x + 0.052 * Math.cos(a), y + 1.0, z - 0.052 * Math.sin(a), { a, px: 170, key: 'ring' });
}
/** The board at the tip. */
function point(p: Place, x: number, y: number, z: number, a: number) {
  const D = p.draw; p.frame(x, y, z, a); for (const s of [0.5, -0.5]) D.box(0, 0.6, s, 0.07, 1.5, 0.07, 0x3a4147); D.box(0.02, 1.1, 0, 0.05, 0.62, 1.24, 0x3a4147); p.bump(-0.1, 0.1, -0.6, 0.6, -0.2, 1.4); p.frame();
  p.board(1.16, 0.54, (c, w, h) => { box(c, 0, 0, w, h, '#2d5a45'); write(c, 'END OF THE PIER', w / 2, h * 0.34, w * 0.84, h * 0.24, '#f3efe2', { weight: 800 }); write(c, 'The shortest dry way back is the way you came', w / 2, h * 0.7, w * 0.88, h * 0.15, '#f3efe2', { weight: 600 }); }, x + 0.05 * Math.cos(a), y + 1.1, z - 0.05 * Math.sin(a), { a, px: 200 });
}

/** The light at the bend: a square tower of angle iron on a block of concrete, white, with a red band at its top. */
function light(k: Kit) {
  const p = k.at(...LIGHT, 1.35, 0), D = p.draw, base = WALK + 0.42, top = 11.1, half = (y: number) => 1.42 + ((0.62 - 1.42) * (y - base)) / (top - base), WHITE = 0xf4f3ee, RED = 0xc4302b;
  p.box(0, (base + BED) / 2, 0, 3.9, base - BED, 3.9, 0xc6bdac, M.CONCRETE, 'b'); D.box(0, base + 0.01, 0, 3.4, 0.03, 3.4, 0xb6ad9b, 0, 'b');
  const Y = [base, base + 1.75, base + 3.4, base + 4.9, base + 6.3, top], K: [number, number][] = [[1, 1], [1, -1], [-1, -1], [-1, 1]], v = (y: number, e: number): P3 => [K[e % 4][0] * half(y), y, K[e % 4][1] * half(y)];
  for (let i = 0; i + 1 < Y.length; i++) {
    const a = Y[i], b = Y[i + 1], c = i === Y.length - 2 ? RED : WHITE;
    for (let e = 0; e < 4; e++) { D.beam(v(a, e), v(b, e), 0.13, c, M.GLOSS); D.beam(v(b, e), v(b, e + 1), 0.08, c, M.GLOSS); D.beam(v(a, e), v(b, e + 1), 0.05, c, M.GLOSS); D.beam(v(a, e + 1), v(b, e), 0.05, c, M.GLOSS); if (!i) D.box(v(a, e)[0], a + 0.05, v(a, e)[2], 0.34, 0.1, 0.34, 0x8d9296); }
  }
  // Red panels behind the band, a platform with a rail, the ladder, and the lantern.
  const m = Y[Y.length - 2]; for (let e = 0; e < 4; e++) p.thin.quad(v(m + 0.35, e), v(m + 0.35, e + 1), v(top - 0.3, e + 1), v(top - 0.3, e), RED);
  D.box(0, top + 0.05, 0, 1.9, 0.1, 1.9, 0xb7bdc0, M.LOUVER); for (const h of [0.5, 1]) for (let e = 0; e < 4; e++) { const c = (q: number): P3 => [K[q % 4][0] * 0.9, top + 0.1 + h, K[q % 4][1] * 0.9]; D.beam(c(e), c(e + 1), 0.045, WHITE); if (h === 1) D.beam([c(e)[0], top + 0.1, c(e)[2]], c(e), 0.045, WHITE); }
  for (const s of [0.2, -0.2]) D.beam([half(base) + 0.12, base, s], [half(top) + 0.1, top + 1, s], 0.045, WHITE); for (let y = base + 0.3; y < top; y += 0.32) D.beam([half(y) + 0.11, y, -0.2], [half(y) + 0.11, y, 0.2], 0.03, WHITE);
  D.cyl(0, 0, top + 0.1, top + 0.72, 0.14, 0.14, 10, 0x4b5358); D.box(0.5, top + 0.35, -0.45, 0.5, 0.5, 0.4, 0xd9dcda);
  for (const [x, z] of K) p.post(x * 1.36, z * 1.36, 0.13, base, base + 3.4); p.block([[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]], top - 0.2, top + 0.12);
  p.board(1.3, 0.62, (c, w, h) => { box(c, 0, 0, w, h, '#f6f4ec'); write(c, 'THIS LIGHT IS FOR BOATS', w / 2, h * 0.34, w * 0.88, h * 0.2, '#b3322b', { weight: 800 }); write(c, 'Everybody else may look at it, too', w / 2, h * 0.7, w * 0.86, h * 0.14, '#26292b', { weight: 600 }); }, 1.97, base - 0.34 + 0.02, 0, { px: 170 });
  // One flash a second.
  const lamp = new THREE.MeshBasicMaterial({ color: 0x5a1512, toneMapped: false }), ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), lamp), [x, y, z] = p.world(0, top + 0.92, 0), on = new THREE.Color(3.2, 0.32, 0.2), off = new THREE.Color(0x5a1512);
  lamp.userData.own = true; ball.position.set(x - k.x, y - k.y, z - k.z); k.extra.push(ball);
  let t = 0; k.each.push((dt) => { t = (t + dt) % 1; lamp.color.copy(t < 0.34 ? on : off); });
}

/** Middle line of the old breakwater, and the short walls that branch off it toward the lake. */
const LINE: XZ[] = [[1754, -571.7], [1801.9, -400.9], [1812.4, -354.4], [1831.4, -257.2], [1845.8, -157.3], [1849.2, -151.6], [1877.6, 22.2], [1880.5, 27.2], [1920.6, 188.7], [1923.9, 193.2], [1940.1, 238.1], [1982.9, 350.4], [2023.2, 400.9], [2077, 459.5], [2106.2, 485.8], [2171.5, 540.7], [2242.3, 588.5], [2294.9, 616.7], [2356.3, 644.2], [2418.8, 666.9], [2466.5, 681.4]];
const SPURS: [number, number, number, number][] = [[1738, -528.9, 1763.6, -538.1], [1865.9, -50, 1879.1, -65.4], [1876.1, 9.8, 1888.8, -6.3], [1890.1, 66.2, 1901.2, 49.5], [1904.4, 124.4, 1915.5, 107.2], [1919.2, 181.1, 1929.8, 163.2], [1940.1, 238.1, 1947.8, 218.5], [1961, 293.5, 1970.6, 274.4], [1982.9, 350.4, 1990.2, 330.8], [2023.2, 400.9, 2026.7, 381.5], [2062.3, 443.5, 2064.8, 425.5], [2106.2, 485.8, 2106.6, 467], [2171.5, 540.7, 2170.4, 520.6], [2242.3, 588.5, 2239.1, 567.6], [1792.6, -346.5, 1812.4, -354.4]];
/** Outlines of the jetties that run from the sand out to the breakwater. */
const JETTIES: XZ[][] = [
  [[1698.1, -278], [1792.6, -346.5], [1796.7, -342.4], [1719.1, -281], [1711.5, -277], [1705, -276], [1693, -265.4], [1692.5, -267.2]],
  [[1845.8, -157.3], [1849.2, -151.6], [1761.1, -95.5], [1758.7, -99.3], [1730.6, -82.1], [1730.4, -83.9], [1757.6, -101.2], [1774.1, -110.4]],
  [[1877.6, 22.2], [1880.5, 27.2], [1793.9, 83.8], [1791.4, 80.1], [1765.3, 96.4], [1764.8, 94.6]],
  [[1923.9, 193.2], [1857.9, 244.4], [1839.8, 257.8], [1837.4, 254.8], [1815.6, 271.4], [1814.8, 269.2], [1920.6, 188.7]],
  [[1982.9, 350.4], [1986.8, 354.7], [1918, 415.5], [1915.8, 412.8], [1890.7, 434.5], [1889.7, 433]],
];
const W = new Way(LINE), STEP = 6.1;

/** Piles in the water, square and dark, from one distance along the breakwater to another, and the walls that branch off here. */
function piles(k: Kit, s0: number, s1: number) {
  const p = k.at(k.x, k.z, 0, 0), D = p.draw;
  const post = (x: number, z: number, a: number, w: number, h: number) => { p.frame(x - k.x, 0, z - k.z, a); D.box(0, (h - 1.4) / 2, 0, w, h + 1.4, w, PILE, M.CORRUGATED, 'tb'); D.box(0, h + 0.03, 0, w + 0.08, 0.1, w + 0.08, CAP); p.bump(-w / 2, w / 2, -w / 2, w / 2, -1.5, h + 0.08); p.frame(); };
  for (let i = Math.ceil(s0 / STEP); i * STEP < s1; i++) { const [x, z] = W.off(i * STEP, 0), [u, v] = W.off(i * STEP + 1, 0); if (SPURS.some(([ax, az]) => Math.hypot(ax - x, az - z) < 2.4)) continue; post(x, z, Math.atan2(-(v - z), u - x), 0.74, 1.22 + ((i * 7) % 5) * 0.05); }
  for (const [ax, az, bx, bz] of SPURS) {
    let near = 1e9, s = 0; for (let q = 0; q <= W.length; q += 4) { const [x, z] = W.off(q, 0), d = Math.hypot(x - ax, z - az); if (d < near) { near = d; s = q; } } if (s < s0 || s >= s1) continue;
    const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, a = Math.atan2(-uz, ux), n = Math.round(l / 1.35);
    for (let i = 0; i <= n; i++) post(ax + (bx - ax) * (i / n), az + (bz - az) * (i / n), a, 0.78, 1.28 + ((i * 5) % 3) * 0.06);
    p.frame((ax + bx) / 2 - k.x, 0, (az + bz) / 2 - k.z, a); D.box(0, -0.2, 0, l, 1.7, 0.3, SHEET[1], M.CORRUGATED, 'b'); for (const e of [0.43, -0.43]) D.box(0, 0.86, e, l + 0.5, 0.26, 0.16, SHEET[0], M.BOARDS); p.bump(-l / 2, l / 2, -0.2, 0.2, -1.4, 0.65); p.frame();
  }
}

/** A jetty: steel sheets around it, a cap of concrete on top, half buried in sand where the beach begins. */
const jetty = (ring: XZ[]) => (k: Kit) => {
  const p = k.at(k.x, k.z, 0, 0), D = p.draw, H = 2.34, L = ring.map(([x, z]): [number, number] => [x - k.x, z - k.z]), n = L.length, turn = L.reduce((s, a, i) => { const b = L[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1;
  L.forEach((a, i) => {
    const b = L[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 1.6)), q = (t: number, y: number, d = 0): P3 => [a[0] + (b[0] - a[0]) * t + (turn * d * (b[1] - a[1])) / l, y, a[1] + (b[1] - a[1]) * t - (turn * d * (b[0] - a[0])) / l], quad = (t: number, u: number, y0: number, y1: number, d: number, h: number, c = 0) => { if (turn < 0) D.quad(q(t, y0, d), q(u, y0, d), q(u, y1, d), q(t, y1, d), h, c); else D.quad(q(u, y0, d), q(t, y0, d), q(t, y1, d), q(u, y1, d), h, c); };
    for (let j = 0; j < m; j++) quad(j / m, (j + 1) / m, BED, H - 0.3, 0, SHEET[(i + j) % 2], M.CORRUGATED); quad(0, 1, H - 0.32, H, 0.07, LIP, M.CONCRETE);
    const e = [q(0, H - 0.32), q(1, H - 0.32), q(1, H - 0.32, 0.07), q(0, H - 0.32, 0.07)]; if (turn < 0) D.quad(e[3], e[2], e[1], e[0], JOINT); else D.quad(e[0], e[1], e[2], e[3], JOINT);
  });
  for (const t of THREE.ShapeUtils.triangulateShape(L.map(([x, z]) => new THREE.Vector2(x, z)), [])) { let [a, b, c] = t.map((i) => L[i]); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b]; const v = [a, b, c].map(([x, z]): P3 => [x, H, z]); D.quad(v[0], v[1], v[2], v[2], 0xc8bfae, M.CONCRETE); const w = v.map((e) => p.world(...e)) as P3[]; p.floors.quad(w[0], w[1], w[2], w[2], 0.4, C.PAVED); p.block([a, b, c], BED, H - 0.05); }
};

/** Everything in the water, in pieces that come and go with the player. */
export function hook(g: Game) {
  // The light is mapped as a building and got a house front, and a tree. The breakwater is filled in with stone.
  vacate(g, [[2467.8, 599.6], [2470.3, 598.6], [2471.4, 601.4], [2468.9, 602.4]], LIGHT, 5);
  const side = (a: XZ, b: XZ, w: number): XZ[] => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = ((b[1] - a[1]) / l) * w, z = (-(b[0] - a[0]) / l) * w, u = ((b[0] - a[0]) / l) * w, v = ((b[1] - a[1]) / l) * w; return [[a[0] - u + x, a[1] - v + z], [b[0] + u + x, b[1] + v + z], [b[0] + u - x, b[1] + v - z], [a[0] - u - x, a[1] - v - z]]; };
  for (let i = 0; i + 1 < LINE.length; i++) flood(g, side(LINE[i], LINE[i + 1], 3.4), [C.ROCK]);
  for (const [ax, az, bx, bz] of SPURS) flood(g, side([ax, az], [bx, bz], 3.4), [C.ROCK]);
  // Beside the pier the map has stripes of lawn, stone and pavement. There it is sand, and grass where the park begins.
  const beside = (a: number, b: number, o0: number, o1: number): XZ[] => { const n = Math.round((b - a) / 6), S = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); return [...S.map((q) => PIER.off(q, o0)), ...S.reverse().map((q) => PIER.off(q, o1))]; };
  repave(g, beside(186, 480, 1, 13), { [C.GRASS]: C.SAND, [C.PLAZA]: C.SAND, [C.ROCK]: C.SAND, [C.PATH]: C.SAND }); repave(g, beside(8, 186, 1, 9), { [C.ROCK]: C.GRASS, [C.PLAZA]: C.PATH });
  repave(g, [[2068, 1070], [2092, 1040], [2097, 1029], [2103, 1005], [2104, 981], [2103, 956], [2090, 957], [2080, 985], [2077, 1010], [2070, 1035], [2056, 1058]], { [C.PIER]: C.PAVED, [C.ROCK]: C.PAVED, [C.PLAZA]: C.PAVED, [C.STEPS]: C.PAVED });
  const along = (id: string, w: Way, a: number, b: number, len: number, r: number, make: (k: Kit, s0: number, s1: number) => void) => { const n = Math.max(1, Math.round((b - a) / len)); for (let i = 0; i < n; i++) { const s0 = a + ((b - a) * i) / n, s1 = a + ((b - a) * (i + 1)) / n, [x, z] = w.off((s0 + s1) / 2, 0); group(g, `${id}${i}`, x, z, r, (k) => make(k, s0, s1)); } };
  along('pier', PIER, 0, PIER.length, 215, 420, pier); along('quay', EDGE, 4, EDGE.length + 0.4, 210, 330, quay); along('piles', W, 6, W.length, 260, 430, piles);
  group(g, 'jettylight', ...LIGHT, 700, light);
  JETTIES.forEach((r, i) => { const x = r.reduce((s, q) => s + q[0], 0) / r.length, z = r.reduce((s, q) => s + q[1], 0) / r.length; group(g, `jetty${i}`, x, z, 420, jetty(r)); });
  clear(g, ...LIGHT, 7, { trees: true, furniture: true });
}
