import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { repave } from '../ground';
import { onSoil } from '../zoo/kit';
import { box, clear, group, write, type Kit, type Place } from './kit';
import type { XZ } from './roofs';

/** The Lakefront Trail from Fullerton to Oak Street: paint on the asphalt, and between the two beaches the promenade as it is on photos, with a
 *  wall toward the drive, the way for bikes and the one on foot side by side, a curb with a yellow edge, and slabs of concrete down to the water. */
type P3 = [number, number, number];

/** Middle of the bike trail, north to south: up to the drive to the beach, from there to Oak Street, and on past the café. */
const NORTH: XZ[] = [[1693.3, -690.3], [1693.6, -682.7], [1692.5, -675.4], [1690.6, -670.1], [1687.7, -664.4], [1684.3, -660.2], [1679.2, -655.9], [1664.3, -647.3], [1657.3, -641.5], [1640.4, -605.5], [1633.4, -588.1], [1629.9, -575.1], [1625.7, -546.4], [1624.6, -517.5], [1627.6, -493.3], [1640.3, -433.9], [1643.6, -395.6], [1645.4, -385.8], [1657.6, -349.1], [1662.2, -329.1], [1662.7, -305.8], [1669.7, -283], [1682, -233.4], [1684.9, -215.8], [1692.7, -195.5], [1694.4, -188.6], [1695.8, -169.5], [1699.6, -149.8], [1707.2, -118.8], [1721.6, -24.8], [1728.9, 3.2], [1748, 102], [1754.1, 124.1], [1756.7, 141.9], [1768.2, 181.1], [1779.1, 222.3], [1789.1, 256.1], [1798.3, 282], [1803.6, 302.7], [1810.4, 321.9], [1828.5, 358.6], [1846.4, 405.2], [1853.1, 419.2], [1863.5, 436.9], [1872.1, 454.6], [1883, 480.2], [1883.9, 486], [1881.7, 497], [1882.1, 504.2], [1887.4, 516.6], [1939.8, 602.7], [1944.7, 609.7], [1952.8, 620.2], [1958.1, 625.7], [1977.7, 641.5], [1988.1, 655.3], [1991.3, 664.2], [1994.8, 681.4], [1997.2, 708.6]];
const MIDDLE: XZ[] = [[2005.9, 731.4], [2009.5, 738.5], [2013.1, 743.4], [2027.5, 754.7], [2034.2, 761.7], [2041.2, 773.9], [2045.4, 786.1], [2047.7, 799.9], [2050.2, 824.1], [2052.3, 864.1], [2055.6, 881.5], [2060, 899.8], [2060, 905], [2055.6, 924.6], [2055.6, 944.8], [2055.7, 962.6], [2058.4, 981.9], [2067, 1003.2], [2068.3, 1010.6], [2068.1, 1016.4], [2060.1, 1038.5], [2048.8, 1059.9], [2045.4, 1067.8], [2041.4, 1085.1], [2040.1, 1100.4], [2039.3, 1117.2], [2039.5, 1139.5], [2041.4, 1190.5], [2047.7, 1260.4], [2052.8, 1299.9], [2069.4, 1392.2], [2100.8, 1542], [2103.9, 1560.2], [2163.6, 1773.4], [2189.7, 1891], [2195.2, 1909.9], [2204.6, 1933.1], [2210.9, 1945.4], [2223.1, 1962.7], [2232.1, 1972.3]];
const SOUTH: XZ[] = [[2235.6, 1975.9], [2248.3, 1988.4], [2278.9, 2011.8], [2294.6, 2021.1], [2306.4, 2026.8], [2323.2, 2033.6], [2336.4, 2038.5], [2347.5, 2041.7], [2372.3, 2046.6], [2477.7, 2061]];
/** Outline of the concrete between the hook and Oak Street Beach. */
const QUAY: XZ[] = [[2045.6, 1129.8], [2046.5, 1165.7], [2048.6, 1207.6], [2057.4, 1293.2], [2079.9, 1412], [2112.9, 1570.4], [2140.1, 1667.2], [2148.3, 1672.9], [2142.5, 1676.2], [2170.6, 1775.9], [2173, 1772.2], [2191.3, 1767.1], [2101.7, 1427.4], [2089, 1384.2], [2073.4, 1287.8], [2068.4, 1247.4], [2061.9, 1152.5], [2061.3, 1117.4], [2062.4, 1102.6], [2064.9, 1082.2], [2068.2, 1071], [2071.5, 1063.7], [2078.3, 1054], [2085.4, 1046.1], [2091.4, 1037.7], [2095.6, 1029.4], [2098.5, 1017.3], [2100.2, 1004.6], [2101.9, 981.1], [2101.3, 968.2], [2092.1, 961.1], [2086.4, 966.6], [2086.7, 976.1], [2083.4, 976.1], [2082.5, 999.9], [2081, 1016], [2079.4, 1022.9], [2076.2, 1029.6], [2070.7, 1037.2], [2056, 1061.2], [2052.8, 1067.3], [2048.7, 1080], [2046.7, 1093.1]];
/** Low walls between the trail and the grass along the drive. */
const WALLS: XZ[][] = [
  [[2055.7, 1043.4], [2044.2, 1066.1], [2038.7, 1087.7], [2037.4, 1135.4], [2038.3, 1171.7], [2044, 1246.5], [2051, 1303.3], [2073.1, 1419.9], [2102.3, 1562]], [[2104.7, 1570.4], [2109.7, 1591.7], [2117.6, 1616.9], [2129.4, 1662.9], [2131, 1666.4]],
  [[2165.7, 1833.4], [2178.6, 1867.5], [2184, 1885.2], [2190, 1913.8], [2192.3, 1934]], [[2222, 1988], [2228.3, 1993.9], [2248.7, 2009.2], [2266.3, 2020.7], [2286.1, 2030.8], [2301.8, 2037.3], [2319.4, 2043.3], [2347.5, 2048.9], [2382.9, 2052.5]],
];

const WHITE = 0xf1ede3, YELLOW = 0xf0bd3c, ASPHALT = 0x827d79, CONCRETE = 0xcfc6b6, LIP = 0xd9d1c2;

/** A line by the metre. `n` points to its left when one looks along it on the map: here, going south, that is the lake. */
class Way {
  readonly at: number[] = [0];
  constructor(readonly p: XZ[]) { for (let i = 1; i < p.length; i++) this.at.push(this.at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); }
  get length() { return this.at[this.at.length - 1]; }
  private raw(s: number): XZ { const A = this.at, n = A.length, t = Math.max(0, Math.min(this.length, s)); let i = 1; while (i < n - 1 && A[i] < t) i++; const f = (t - A[i - 1]) / (A[i] - A[i - 1]), a = this.p[i - 1], b = this.p[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
  /** `o` metres to the side of the line. Bends are rounded over a few metres. */
  off(s: number, o: number): XZ { const a = this.raw(s - 4), b = this.raw(s + 4), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = this.raw(s); return [m[0] + ((b[1] - a[1]) / l) * o, m[1] - ((b[0] - a[0]) / l) * o]; }
  /** Metres along it at which it reaches a line of latitude. */
  z(v: number) { let i = 1; while (i < this.p.length - 1 && this.p[i][1] < v) i++; const a = this.p[i - 1], b = this.p[i]; return this.at[i - 1] + ((this.at[i] - this.at[i - 1]) * (v - a[1])) / (b[1] - a[1] || 1); }
}
const WN = new Way(NORTH), WM = new Way(MIDDLE), WS = new Way(SOUTH);
/** The trail between the beaches, for tests: a point `o` metres to the lake side of its middle, at a line of latitude. */
export const trailAt = (z: number, o = 0) => WM.off(WM.z(z), o);

/** Paint on the ground, cut along its triangles. It moves the drawing frame of the group: call `frame` of a place before going on with it. */
export function daub(k: Kit, ring: XZ[], color: number, code = 0, lift = 0.03) {
  k.S.at(0, 0, 0, 0);
  onSoil(k.g, ring, (P, y) => { const v = P.map(([x, z]) => [x - k.x, y(x, z) + lift - k.y, z - k.z]); for (let i = 1; i + 1 < v.length; i += 2) { const q = [v[0], v[i], v[i + 1], v[Math.min(i + 2, v.length - 1)]], up = (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) > 0; if (up) k.S.quad(q[0], q[1], q[2], q[3], color, code); else k.S.quad(q[3], q[2], q[1], q[0], color, code); } });
}
/** Strip along a way from one distance to another, between two offsets. */
const strip = (w: Way, s0: number, s1: number, o0: number, o1: number): XZ[] => { const n = Math.max(1, Math.round((s1 - s0) / 4)), a: XZ[] = [], b: XZ[] = []; for (let i = 0; i <= n; i++) { const s = s0 + ((s1 - s0) * i) / n; a.push(w.off(s, o0)); b.push(w.off(s, o1)); } return [...a, ...b.reverse()]; };

/** A yellow dash every few metres, and white lines along both edges. */
function lines(k: Kit, w: Way, s0: number, s1: number) {
  k.look(...w.off(s0, 0)); k.look(...w.off(s1, 0));
  for (let s = Math.ceil(s0 / 4.6) * 4.6; s < s1; s += 4.6) daub(k, [w.off(s, -0.06), w.off(s + 1.1, -0.06), w.off(s + 1.1, 0.06), w.off(s, 0.06)], YELLOW);
  for (let s = s0; s < s1 - 0.1; s += 8) for (const o of [-1.42, 1.42]) daub(k, strip(w, s, Math.min(s1, s + 8), o - 0.05, o + 0.05), WHITE);
}

/** Where the promenade begins and ends, along the middle part of the trail, and where the concrete gives way to the beach. */
const P0 = WM.z(1062), P1 = WM.z(1892), SANDY = WM.z(1767);
/** Offsets from the middle of the bike trail: its edges, the ladder of stripes, the way on foot, and the curb. */
const EDGE = [-2.45, -1.4, -0.3, 1.45, 2.15, 4.85] as const, CURB = 5.2, LAST = 5;
/** Height of the asphalt. The survey blurred the curb into a slope; here the way runs nearly level up to the curb, which stays low enough to
 *  step on, and at both ends it runs out into the ground. */
function asphalt(k: Kit, s: number, o: number) {
  const y = (e: number) => k.ground(...WM.off(s, e)), mid = y(0) + 0.06, fall = Math.max(0.032, (mid - y(CURB + 0.3) - 0.44) / EDGE[LAST]), e = Math.max(0, Math.min(1, Math.min(s - P0, P1 - s) / 16));
  return Math.max(y(o) + 0.06, Math.min(mid - fall * Math.max(0, o), y(o) + 0.5) - (1 - e) * 0.9);
}

/** One stretch of the promenade: two ways side by side, painted, with a curb toward the lake. */
function promenade(k: Kit, s0: number, s1: number) {
  const p = k.at(k.x, k.z, 0, 0), D = p.draw, n = Math.max(1, Math.round((s1 - s0) / 3.4)), S = Array.from({ length: n + 1 }, (_, i) => s0 + ((s1 - s0) * i) / n);
  const at = (s: number, o: number, up = 0, h = asphalt(k, s, o)): P3 => { const [x, z] = WM.off(s, o); return [x - k.x, h + up, z - k.z]; };
  const top = (s: number) => asphalt(k, s, EDGE[LAST]) + 0.02, foot = (s: number, o: number) => { const [x, z] = WM.off(s, o); return Math.min(top(s) - 0.03, k.ground(x, z)) - 0.35; };
  /** Quad between two stations and two offsets, seen from above. */
  const sheet = (a: number, b: number, o0: number, o1: number, color: number, code: number, up = 0, y?: (s: number) => number) => D.quad(at(a, o0, up, y?.(a)), at(b, o0, up, y?.(b)), at(b, o1, up, y?.(b)), at(a, o1, up, y?.(a)), color, code);
  for (let i = 0; i < n; i++) {
    const a = S[i], b = S[i + 1];
    for (let j = 0; j + 1 < EDGE.length; j++) { sheet(a, b, EDGE[j], EDGE[j + 1], ASPHALT, M.FABRIC); const q = [at(a, EDGE[j]), at(b, EDGE[j]), at(b, EDGE[j + 1]), at(a, EDGE[j + 1])].map((v) => p.world(...v)); p.floors.quad(q[0], q[1], q[2], q[3], 0.4, C.TRAIL); }
    // The side toward the grass, and the curb: top, yellow edge and face.
    D.quad(at(b, EDGE[0]), at(a, EDGE[0]), at(a, EDGE[0], -0.4), at(b, EDGE[0], -0.4), ASPHALT);
    sheet(a, b, EDGE[LAST], CURB, LIP, M.CONCRETE, 0, top); const curb = b < SANDY ? YELLOW : LIP; sheet(a, b, CURB - 0.17, CURB + 0.004, curb, 0, 0.006, top); D.quad(at(a, EDGE[LAST]), at(b, EDGE[LAST]), at(b, EDGE[LAST], 0, top(b)), at(a, EDGE[LAST], 0, top(a)), LIP);
    D.quad(at(a, CURB, 0, foot(a, CURB)), at(a, CURB, 0, top(a)), at(b, CURB, 0, top(b)), at(b, CURB, 0, foot(b, CURB)), CONCRETE, M.CONCRETE); D.quad(at(a, CURB + 0.004, -0.09, top(a)), at(a, CURB + 0.004, 0.006, top(a)), at(b, CURB + 0.004, 0.006, top(b)), at(b, CURB + 0.004, -0.09, top(b)), curb);
    const q = [at(a, EDGE[LAST], 0, top(a)), at(b, EDGE[LAST], 0, top(b)), at(b, CURB, 0, top(b)), at(a, CURB, 0, top(a))].map((v) => p.world(...v)); p.floors.quad(q[0], q[1], q[2], q[3], 0.4, C.PAVED);
    // Paint: white lines, the ladder between the two ways.
    for (const o of [-2.2, EDGE[3], EDGE[4], 4.6]) sheet(a, b, o - 0.05, o + 0.05, WHITE, 0, 0.012);
    sheet(a + 1.7, a + 1.82, EDGE[3], EDGE[4], WHITE, 0, 0.013);
  }
  for (let s = Math.ceil(s0 / 4.6) * 4.6; s < s1 - 1; s += 4.6) for (const [o, d] of [[-0.35, 0], [3.4, 1.9]] as const) if (s + d < s1 - 1) sheet(s + d, s + d + 1.1, o - 0.06, o + 0.06, YELLOW, 0, 0.012);
}

/** Wall of cast concrete, knee-high to waist-high, solid. */
function wall(p: Place, line: XZ[], h: number, thick = 0.34) {
  const D = p.draw;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 5)), ux = (bx - ax) / l, uz = (bz - az) / l, a = Math.atan2(-uz, ux);
    for (let j = 0; j < n; j++) {
      const x = ax + (bx - ax) * ((j + 0.5) / n), z = az + (bz - az) * ((j + 0.5) / n), w = l / n, g = Math.min(p.under(x - ux * w / 2, z - uz * w / 2), p.under(x + ux * w / 2, z + uz * w / 2)), y = Math.max(p.under(x - ux * w / 2, z - uz * w / 2), p.under(x + ux * w / 2, z + uz * w / 2)) + h;
      p.frame(x, 0, z, a); D.box(0, (g + y) / 2 - 0.2, 0, w - 0.03, y - g + 0.4, thick, LIP, M.CONCRETE, 'b'); D.box(0, y + 0.04, 0, w - 0.03, 0.1, thick + 0.08, WHITE, 0, 'b'); D.box(0, (g + y) / 2 - 0.2, 0, w + 0.03, y - g + 0.34, thick - 0.05, 0x9a9184, 0, 'tb'); p.bump(-w / 2, w / 2, -thick / 2, thick / 2, g - 0.4, y + 0.08); p.frame();
    }
  }
}

/** Board on two posts: how to share the trail. */
export function share(p: Place, x: number, z: number, a: number) {
  const g = p.under(x, z), D = p.draw;
  p.frame(x, g, z, a); for (const s of [1, -1]) D.box(-0.03, 1.1, s * 0.42, 0.06, 2.5, 0.06, 0x24282b); D.box(0, 1.85, 0, 0.03, 0.96, 1.16, 0x24282b); p.frame(); p.post(x, z, 0.35, g - 0.2, g + 2.3);
  p.board(1.12, 0.92, (c, w, h) => {
    box(c, 0, 0, w, h, '#f6f4ec'); box(c, 0, 0, w, h * 0.25, '#f0bd3c'); write(c, 'SHARE THE TRAIL', w / 2, h * 0.125, w * 0.88, h * 0.13, '#1d1f20', { weight: 800 }); write(c, 'Keep right. Pass left.', w / 2, h * 0.88, w * 0.86, h * 0.12, '#1d1f20', { weight: 700 });
    // Somebody on foot, somebody on a bike.
    c.strokeStyle = c.fillStyle = '#1d1f20'; c.lineWidth = h * 0.035; c.lineCap = 'round'; const s = h * 0.45, line = (...v: number[]) => { c.beginPath(); for (let i = 0; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]); c.stroke(); }, X = w * 0.24, Y = h * 0.52;
    c.beginPath(); c.arc(X, Y - s * 0.38, s * 0.1, 0, 7); c.fill(); line(X, Y - s * 0.22, X, Y + s * 0.08); line(X, Y + s * 0.08, X - s * 0.17, Y + s * 0.42); line(X, Y + s * 0.08, X + s * 0.17, Y + s * 0.4); line(X - s * 0.16, Y + s * 0.02, X, Y - s * 0.18, X + s * 0.17, Y - s * 0.02);
    const U = w * 0.68; for (const q of [-0.32, 0.32]) { c.beginPath(); c.arc(U + s * q, Y + s * 0.2, s * 0.21, 0, 7); c.stroke(); } line(U - s * 0.32, Y + s * 0.2, U - s * 0.05, Y + s * 0.2, U + s * 0.2, Y - s * 0.12, U - s * 0.16, Y - s * 0.1, U - s * 0.05, Y + s * 0.2); line(U + s * 0.32, Y + s * 0.2, U + s * 0.2, Y - s * 0.2); line(U - s * 0.14, Y - s * 0.16, U + s * 0.02, Y - s * 0.42, U + s * 0.2, Y - s * 0.2); c.beginPath(); c.arc(U + s * 0.1, Y - s * 0.5, s * 0.09, 0, 7); c.fill();
  }, x + 0.02 * Math.cos(a), g + 1.85, z - 0.02 * Math.sin(a), { a, px: 150, key: 'share' });
}

/** How far out from the trail the concrete reaches: to its flat edge, and to the water. */
function reach(k: Kit, s: number): [number, number] { const W = k.g.world, is = (o: number) => { const c = W.classAt(...WM.off(s, o)); return c === C.PAVED || c === C.STEPS; }; let a = 8; while (a < 44 && is(a)) a += 0.5; let flat = a; while (flat > 9 && k.ground(...WM.off(s, flat)) < k.ground(...WM.off(s, flat - 2.5)) - 0.3) flat -= 0.5; return [flat - 0.4, a]; }

/** The slabs between the curb and the water, no two of quite the same grey, orange ladders for whoever fell in, and boards against diving. */
function slabs(k: Kit, s0: number, s1: number) {
  const p = k.at(k.x, k.z, 0, 0), D = p.draw, L = (q: XZ): XZ => [q[0] - k.x, q[1] - k.z], a0 = Math.ceil(s0 / 6) * 6;
  for (let s = a0; s < Math.min(s1, SANDY - 4); s += 6) {
    const [flat, water] = reach(k, s + 3); if (flat < 12) continue;
    const rows = [CURB + 0.1, ...(flat > 21 ? [10.6, 16.4, 22.4] : [10.8, 16.8]).filter((o) => o < flat - 1.5), flat];
    for (let j = 0; j + 1 < rows.length; j++) { const n = Math.round(s / 6) * 7 + j * 13, t = [0xd2cabb, 0xc6bdad, 0xd9d1c3, 0xbfb6a5, 0xcdc3b0][n % 5]; daub(k, [WM.off(s + 0.06, rows[j]), WM.off(s + 5.94, rows[j]), WM.off(s + 5.94, rows[j + 1] - 0.1), WM.off(s + 0.06, rows[j + 1] - 0.1)], t, M.FABRIC, 0.03); }
    for (const o of rows.slice(1, -1)) daub(k, [WM.off(s, o - 0.1), WM.off(s + 6, o - 0.1), WM.off(s + 6, o), WM.off(s, o)], 0x988e7e, 0, 0.022); daub(k, [WM.off(s - 0.06, rows[0]), WM.off(s + 0.06, rows[0]), WM.off(s + 0.06, flat), WM.off(s - 0.06, flat)], 0x988e7e, 0, 0.022);
    const i = Math.round(s / 6);
    if (i % 24 === 7) { // a ladder: two loops of pipe over the edge
      const o = flat + 0.3, [x, z] = L(WM.off(s, o)), [u, v] = L(WM.off(s, o + 1)), a = Math.atan2(-(v - z), u - x), g = p.under(x, z);
      p.frame(x, g, z, a); for (const e of [0.27, -0.27]) D.tube([[-0.5, -0.1, e], [-0.5, 0.75, e], [-0.36, 0.92, e], [0.1, 0.92, e], [0.32, 0.75, e], [0.42, -0.4, e], [0.9, -1.7, e]], Array(7).fill(0.032), 6, 0xd8502c, M.GLOSS); for (let q = 0; q < 6; q++) D.beam([0.4 + q * 0.09, -0.3 - q * 0.26, -0.27], [0.4 + q * 0.09, -0.3 - q * 0.26, 0.27], 0.04, 0xd8502c, M.GLOSS); p.frame(); p.post(x, z, 0.3, g - 0.2, g + 0.9);
    }
    if (i % 24 === 17) {
      const [x, z] = L(WM.off(s, flat - 1.2)), g = p.under(x, z), [u, v] = L(WM.off(s, 0)), a = Math.atan2(-(v - z), u - x); void water;
      p.frame(x, g, z, a); D.box(0, 0.85, 0, 0.08, 2.1, 0.08, YELLOW); D.box(0.05, 1.62, 0, 0.03, 0.66, 0.86, 0xdfe2dd); p.frame(); p.post(x, z, 0.1, g - 0.2, g + 1.9);
      p.board(0.82, 0.62, (c, w, h) => { box(c, 0, 0, w, h, '#b3322b'); box(c, w * 0.03, h * 0.04, w * 0.94, h * 0.92, '#f6f4ec'); write(c, 'NO DIVING', w / 2, h * 0.32, w * 0.84, h * 0.26, '#b3322b', { weight: 800 }); write(c, 'Shallow water, hard rocks', w / 2, h * 0.7, w * 0.84, h * 0.13, '#26292b', { weight: 700 }); }, x + 0.075 * Math.cos(a), g + 1.62, z - 0.075 * Math.sin(a), { a, px: 170, key: 'dive' });
    }
  }
}

/** Steel sheets that hold the end of the concrete where the beach begins. */
function piling(k: Kit) {
  const a: XZ = [2172.4, 1773], b: XZ = [2193.5, 1767], l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = k.at(a[0], a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 0), D = p.draw, n = Math.round(l / 0.9), top = Math.max(p.under(1, -2), p.under(10, -3)) + 0.05;
  for (let i = 0; i < n; i++) { const x = (l * (i + 0.5)) / n, g = Math.min(p.under(x, 1.2), 0.6) - 1; D.box(x, (g + top) / 2, i % 2 ? 0.12 : -0.08, l / n + 0.02, top - g, 0.2, i % 2 ? 0x5f463a : 0x523b31, M.CORRUGATED, 'b'); }
  D.box(l / 2, top + 0.1, 0, l + 0.3, 0.22, 0.62, LIP, M.CONCRETE); p.block([[0, -0.3], [l, -0.3], [l, 0.3], [0, 0.3]], -1, top + 0.2);
}

/** Everything along the trail, in pieces that come and go with the player. */
export function lakefront(g: Game) {
  // The concrete is in the map as a pier of planks, and the way on foot beside it as sand.
  repave(g, QUAY, { [C.PIER]: C.PAVED, [C.ROCK]: C.STEPS });
  repave(g, strip(WM, P0 - 14, SANDY, 5, 7.4), { [C.PATH]: C.PAVED, [C.GRASS]: C.PAVED, [C.LAWN]: C.PAVED, [C.ROCK]: C.PAVED, [C.STEPS]: C.PAVED });
  repave(g, strip(WM, P0, P1, EDGE[0] + 0.05, 5), Object.fromEntries([C.PATH, C.GRASS, C.LAWN, C.ROCK, C.SAND, C.PAVED, C.PIER, C.STEPS].map((c) => [c, C.TRAIL])));
  const along = (id: string, w: Way, a: number, b: number, make: (k: Kit, s0: number, s1: number) => void) => { const n = Math.max(1, Math.round((b - a) / 170)); for (let i = 0; i < n; i++) { const s0 = a + ((b - a) * i) / n, s1 = a + ((b - a) * (i + 1)) / n, [x, z] = w.off((s0 + s1) / 2, 0); group(g, `${id}${i}`, x, z, 250, (k) => { for (let s = s0; s <= s1; s += 40) k.look(...w.off(s, 0)); make(k, s0, s1); }); } };
  along('trailN', WN, 0, WN.length, (k, a, b) => lines(k, WN, a, b)); along('trailM', WM, 0, P0, (k, a, b) => lines(k, WM, a, b)); along('trailO', WM, P1, WM.length, (k, a, b) => lines(k, WM, a, b)); along('trailS', WS, 0, WS.length, (k, a, b) => lines(k, WS, a, b));
  along('promenade', WM, P0, P1, promenade); along('slabs', WM, P0, SANDY, slabs);
  group(g, 'piling', 2183, 1770, 240, piling);
  // Boards along the way.
  for (const [i, [w, s, o]] of ([[WM, P0 - 22, -3.1], [WM, WM.z(1440), 5.75], [WM, WM.z(1900), -3.3], [WN, WN.z(240), 3], [WN, WN.z(-330), 3]] as const).entries()) { const [x, z] = w.off(s, o), [u, v] = w.off(s - 5, o); clear(g, x, z, 1.2); group(g, `share${i}`, x, z, 120, (k) => share(k.at(x, z, 0, 0), 0, 0, Math.atan2(-(v - z), u - x))); }
  // The walls, cut where their pieces are nearest.
  WALLS.forEach((line, i) => { const w = new Way(line), n = Math.max(1, Math.round(w.length / 180)); for (let j = 0; j < n; j++) { const a = (w.length * j) / n, b = (w.length * (j + 1)) / n, [x, z] = w.off((a + b) / 2, 0), pts = [w.off(a, 0), ...line.filter((_, q) => w.at[q] > a + 1 && w.at[q] < b - 1), w.off(b, 0)]; group(g, `seawall${i}-${j}`, x, z, 260, (k) => { for (const q of pts) k.look(...q); wall(k.at(x, z, 0, 0), pts.map(([u, v]): XZ => [u - x, v - z]), i < 2 ? 0.62 : 0.86); }); } });
}
