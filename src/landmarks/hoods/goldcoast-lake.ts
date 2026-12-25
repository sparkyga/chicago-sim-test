import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { group, SERIF, write, type Kit } from '../exteriors/kit';
import { net, part } from './goldcoast-drive';
import * as P from './parts';
import { High, type Edge, type P2 } from './towersnorth-kit';

const LIME = 0xcac3b3, WARM = 0xd9c79c;

/** The Palmolive Building, 1929, by Holabird and Root: limestone in steps, dark window strips from bottom to top, corners and crown lit at night, on the roof a mast with a beacon that once swept the lake. */
export function palmolive(H: High) {
  const main: P2[] = [[2182.7, 2236.6], [2182.9, 2255], [2216.2, 2254.4], [2215.8, 2236]], top: P2[] = [[2185.4, 2239.4], [2185.6, 2252.4], [2213.6, 2251.9], [2213.2, 2239]], wing: P2[] = [[2168, 2239.5], [2168.2, 2253.6], [2229.8, 2252.4], [2229.6, 2238.2]];
  H.hat(main, 85, 140.6, 0, LIME, M.STONE, 0xa9a499); H.hat(top, 140.6, 150.8, 0, LIME, M.STONE, 0xa9a499); H.hat(wing, 68, 85.4, 0, LIME, M.STONE, 0xa9a499); H.solid(main, 85, 140.6); H.solid(top, 140.6, 150.8);
  for (const [r, y0, y1, n] of [[main, 85.6, 138.5, 17], [wing, 70, 83.6, 4]] as [P2[], number, number, number][]) for (const e of H.edges(r)) { const c = Math.max(2, Math.round(e.l / 4.6)), u = e.l / c; for (let i = 0; i < c; i++) { const s = (i + 0.5) * u; H.panel(e, s - 1.15, s + 1.15, y0, y1, 0.08, 0x4c4a46); if (H.far) continue; const h = (y1 - y0) / n; for (let f = 0; f < n; f++) for (const t of [-0.55, 0.55]) H.panel(e, s + t - 0.4, s + t + 0.4, y0 + f * h + 0.9, y0 + (f + 1) * h - 0.3, 0.12, 0x39424a, High.lot(f, i + t, e.a[0]) < 0.45 ? M.WINDOW : M.GLASS); for (let f = 0; f < n; f++) H.panel(e, s - 1.15, s + 1.15, y0 + f * h, y0 + f * h + 0.75, 0.11, 0x6a6760, M.STONE); } }
  // What the floodlights reach.
  for (const [r, y0, y1] of [[main, 128, 140.6], [top, 141, 150.8], [wing, 70, 85.4]] as [P2[], number, number][]) for (const e of H.edges(r)) { const c = Math.max(2, Math.round(e.l / 4.6)), u = e.l / c; for (let i = 0; i <= c; i++) { const a = Math.max(0, i * u - 1.05), b = Math.min(e.l, i * u + 1.05); H.bar(e, a, b, y0, y1 + 0.5, 0.3, WARM, M.LAMP, 0, 'b'); } }
  const e = H.edge([2196.5, 2248.5], [2199.5, 2248.4]), o = (s: number, d: number): P2 => [e.a[0] + e.u[0] * s - e.n[0] * d, e.a[1] + e.u[1] * s - e.n[1] * d]; H.hat([o(-5, -4), o(8, -4), o(8, 7), o(-5, 7)], 150.8, 153, 0, WARM, M.SHOW, 0xa9a499); H.hat([o(0.2, 0.2), o(2.8, 0.2), o(2.8, 2.8), o(0.2, 2.8)], 153, 164.6, 0.45, 0xb9bcbb, M.STEEL); H.hat([o(0, 0), o(3, 0), o(3, 3), o(0, 3)], 164.6, 167.4, 0, 0xfff6dc, M.LAMP); // the beam of game.ts starts here
}
/** The Drake Tower at 179: a pale pyramid over the last step. 990 N Lake Shore Drive: white piers from bottom to top. */
export function lakeTops(H: High) {
  const r: P2[] = [[2262.2, 2146], [2262.6, 2165.3], [2279.4, 2165], [2279, 2146]]; H.band(r, 108.8, 110.2, 0.4, 0xb9b19e); const q = H.inset(r, 2.6); H.hat(q, 109.6, 115.2, 0, 0x8d7c68, M.BRICK); H.band(q, 114.6, 115.6, 0.4, 0xc4bcaa); H.hat(q, 115.6, 124.2, 6.2, 0xa8aca6, M.STEEL);
  const w: P2[] = [[2474.5, 2181.1], [2474.8, 2199.4], [2516.6, 2196.5], [2520, 2190.3], [2519.9, 2183.3], [2512.7, 2170], [2481.5, 2170.8]]; for (const e of H.edges(w)) { const c = Math.max(1, Math.round(e.l / 5.2)); for (let i = 0; i <= c; i++) { const s = Math.min(e.l - 0.7, Math.max(0.7, (i * e.l) / c)); H.bar(e, s - 0.8, s + 0.8, 15, 99, 0.5, 0xe9e7df, M.CONCRETE, 0, 'b'); } H.bar(e, 0, e.l, 95.5, 99, 0.55, 0xe9e7df, M.CONCRETE); }
}
/** The Waldorf Astoria, 11 E Walton, 2008, by Lucien Lagrange: a crown of dark metal over the last step, dark balconies in stacks up the pale stone. */
export function waldorf(H: High) {
  const c: P2[] = [[1858, 2239.6], [1854.8, 2242.8], [1854.8, 2264.6], [1858, 2267.8], [1882.8, 2267.8], [1886, 2264.6], [1886, 2242.8], [1882.8, 2239.6]], S = 0xd2cbbb; H.band(c, 194.4, 196.4, 0.5, S); H.hat(c, 196.4, 218, 2.9, 0x3d4145, M.STEEL, 0x33373a); H.solid(c, 196, 218);
  for (const [a, b, l] of [[[1879.1, 2237.8], [1857.2, 2236.8], [6, 15.5]], [[1886.7, 2269], [1886.4, 2240], [7, 21]], [[1855.4, 2241], [1855.4, 2264.1], [6, 17]]] as [P2, P2, number[]][]) { const e = H.edge(a, b); for (const s of l) { H.panel(e, s - 1.7, s + 1.7, 32, 184, H.far ? 0.4 : 0.1, 0x34373a); if (!H.far) for (let f = 0; f < 50; f++) H.balcony(e, s - 1.6, s + 1.6, 33 + f * 3.02, 1.2, S, 0x2a2d30, 0.9); } }
}
/** The name on the roof of The Drake, in letters as high as a man standing on another's shoulders, pink at night. */
export function drakeSign(k: Kit) {
  const p = k.at(2206.4, 2163.4, Math.PI / 2, 53), { draw: S } = p; for (let z = -11; z <= 11; z += 2.75) { S.box(-0.5, 2.4, z, 0.26, 5, 0.26, 0x3a3f42, M.STEEL); S.beam([-0.5, 4.6, z], [-2.8, 0, z], 0.12, 0x3a3f42); } for (const y of [0.9, 4.6]) S.box(-0.4, y, 0, 0.26, 0.26, 23, 0x3a3f42, M.STEEL);
  p.board(24, 5.2, (c, w, h) => { c.clearRect(0, 0, w, h); for (const lit of [false, true]) write(c, 'The Drake', w / 2, h / 2, w * 0.97, h * 0.92, '#f3a9cb', { font: SERIF, weight: 900, lit }); }, 0.1, 3.0, 0, { px: 18, key: 'gc-drake' });
}

/** 61 E Banks, 2018, by Booth Hansen: pale cast stone with bays of blue glass in dark metal, a glass link in the middle. */
export function banks61(H: High) {
  const R: P2[] = [[2011.6, 1476], [1988.1, 1476.6], [1988.1, 1479.2], [1979.1, 1479.3], [1979.1, 1476.6], [1955.4, 1477.2], [1955.6, 1500.8], [1989.1, 1500.3], [1989.2, 1507], [2017.3, 1505.3]], C = 0xd6d4cc, y0 = 8.6, y1 = 34.2, n = 7;
  H.band(R, 34.3, 36, 0.35, C, M.CONCRETE); H.band(R, 7.6, 8.4, 0.3, C, M.CONCRETE);
  for (const e of H.edges(R)) {
    if (e.l < 4) continue; if (e.l < 10) { if (!H.far) net(H, e, 4.6, 34.3, 8, { glass: 0x3d5566, wall: 0x2b3136, b: 0.3, p: 4, w: 0.1, lit: 2.2 }); continue; }
    const c = Math.max(2, Math.round(e.l / 8.2)), u = e.l / c; H.bar(e, 0, e.l, 4, 35, 0.06, C, M.CONCRETE, 0, 'b');
    for (let i = 0; i < c; i++) { const b = part(H, e, i * u + 1.05, (i + 1) * u - 1.05); if (H.far) { H.panel(b, 0, b.l, y0, y1, 0.35, 0x5f7d92); continue; } H.bar(b, 0, b.l, y0 - 0.1, y1 + 0.1, 0.3, 0x2b3136, M.STEEL); const q = H.edge([b.a[0] + b.n[0] * 0.3, b.a[1] + b.n[1] * 0.3], [b.b[0] + b.n[0] * 0.3, b.b[1] + b.n[1] * 0.3]); net(H, q, y0, y1, n, { glass: 0x4f7690, wall: 0x2b3136, b: 0.42, d: 0.1, p: 3, w: 0.14, pd: 0.12, lit: q.l / 3, share: 0.3 }); H.panel(e, i * u + 1.3, (i + 1) * u - 1.3, 4.5, 7.3, 0.1, 0x2f3b42, M.WINDOW); }
  }
}
/** Two apartment towers on Astor Street by Philip Maher, 1928 to 1931, at 1260 and 1301: smooth limestone piers, between them dark strips of windows and bronze, a foot with arched windows. */
export function maher(H: High) {
  const S = 0xd9d2c0, D = 0x33322f; for (const [E, y1] of [[[[2, [1866.3, 1603.1], [1855.1, 1603.4]], [3, [1877.9, 1606.1], [1874, 1584.3]], [2, [1852.5, 1583.5], [1852.8, 1600]], [2, [1867.1, 1606.3], [1877.9, 1606.1]]], 63.5], [[[3, [1887, 1542.8], [1891.1, 1563]], [3, [1891.2, 1563.1], [1907.5, 1562.8]], [3, [1907.5, 1562.8], [1906.4, 1544.8]]], 63.3]] as [[number, P2, P2][], number][]) for (const [, a, b] of E) {
    const e: Edge = H.edge(a, b); if (a[0] > b[0] && a[1] < 1604 && a[1] > 1603) continue; const c = Math.max(2, Math.round(e.l / 3.3)), u = e.l / c, n = 14, y0 = 13.4, h = (y1 - y0) / n;
    for (let i = 0; i < c; i++) { const s = (i + 0.5) * u; H.panel(e, s - 0.72, s + 0.72, y0, y1 - 1.6, 0.06, D, M.STEEL); if (H.far) continue; for (let f = 0; f < n - 1; f++) H.panel(e, s - 0.62, s + 0.62, y0 + f * h + 1.15, y0 + (f + 1) * h - 0.15, 0.1, 0x3a444a, High.lot(f, i, e.a[1]) < 0.4 ? M.WINDOW : M.GLASS); H.panel(e, s - 0.62, s + 0.62, 6.6, 11.6, 0.1, 0x3a444a, M.GLASS); H.panel(e, s - 0.72, s + 0.72, 9, 9.4, 0.12, D); }
    for (let i = 0; i <= c; i++) { const s = Math.min(e.l - 0.3, Math.max(0.3, i * u)); H.bar(e, s - 0.55, s + 0.55, 12.6, y1 - 0.4, 0.16, S, M.STONE, 0, 'b'); } H.bar(e, 0, e.l, 12, 12.7, 0.3, S, M.STONE); H.bar(e, 0, e.l, y1 - 1.6, y1 + 1, 0.2, S, M.STONE);
  }
}

/** State and Elm Street, southwest corner: the shops at 1120 and 1130 N State came down in August 2026, a tower of 28 floors is to stand here. A board fence, the pit, a drill for the caissons, steel in bundles. */
export function elmSite(k: Kit) {
  k.look(1755, 1910); const ring: P2[] = [[1726.6, 1884], [1765, 1883], [1776, 1919.6], [1781, 1938.6], [1729, 1939.6]];
  P.chainFence(k, ring, { h: 2.2, closed: true, gates: [[1745, 1883.5], [1779, 1931]], color: 0x4d6a5a });
  const box = (x: number, z: number, a: number, w: number, h: number, d: number, c: number, m = 0, y = 0) => { const p = k.at(x, z, a); p.draw.box(0, y + h / 2, 0, w, h, d, c, m); if (h > 0.5 && !y) p.block([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], -0.3, h); };
  box(1750, 1914, 0.02, 40, 0.06, 40, 0x8a7a64, M.ROCK); for (const [x, z, r, h] of [[1741, 1929, 5.5, 2.2], [1735, 1922, 4, 1.6]]) { const p = k.at(x, z, 0); p.draw.cyl(0, 0, 0, h, r, r * 0.25, 9, 0x7d6b54, M.ROCK); p.slopes([0, -0.4], [0, 0.4], r, 0, h, r); }
  // The drill: tracks, a cab that turns, a mast with its auger.
  { const p = k.at(1757, 1905, 0.7), S = p.draw, Y = 0xd9a321; for (const z of [-1.6, 1.6]) S.box(0, 0.55, z, 5.4, 1.0, 0.75, 0x2c2e30, M.STEEL); S.box(-0.4, 1.9, 0, 5.2, 1.5, 3, Y, M.GLOSS); S.box(1.5, 2.7, -0.95, 1.6, 1.9, 1.1, Y, M.GLOSS); S.box(2.32, 2.9, -0.95, 0.05, 1.2, 0.9, 0x2b3338, M.GLASS); S.box(3.6, 10, 0.4, 0.75, 18, 0.75, 0x8f9496, M.STEEL); S.beam([0.4, 2.6, 0.4], [3.4, 12, 0.4], 0.14, Y); S.cyl(4.3, 0.4, 0.2, 12, 0.18, 0.18, 7, 0x5b5f61, M.STEEL); for (let i = 0; i < 6; i++) S.cyl(4.3, 0.4, 0.3 + i * 0.5, 0.42 + i * 0.5, 0.75, 0.75, 9, 0x6d5b45, M.STEEL); p.block([[-3, -2.1], [5, -2.1], [5, 2.1], [-3, 2.1]], -0.3, 3.4); }
  for (let i = 0; i < 4; i++) { const p = k.at(1763 + (i % 2) * 3, 1922 + (i >> 1) * 3.4, 0); p.draw.cyl(0, 0, 0, 1.6, 1.25, 1.25, 12, 0x7a4f38, M.STEEL); p.draw.disc(0, 1.61, 0, 1.12, 12, 0x2a211c); p.block([[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]], -0.3, 1.6); }
  box(1735, 1893, 1.55, 9, 2.7, 2.6, 0xd9d6cc, M.STEEL); box(1735, 1899, 1.55, 6, 2.6, 2.4, 0x2f5d8a, M.CORRUGATED); for (let i = 0; i < 3; i++) box(1741.5 + i * 1.6, 1888, 0, 1.1, 2.3, 1.1, 0x2f7f8f); for (let i = 0; i < 5; i++) box(1748, 1919 + i * 0.35, 0.05, 11, 0.14, 0.16, 0x6b4a38, M.STEEL, 0.1 + (i % 2) * 0.14);
}

/** What stands by the lake at Oak Street and glows at night. */
export function lake(g: Game) {
  group(g, 'gc-drakesign', 2206, 2163, 2400, drakeSign); group(g, 'gc-elmsite', 1755, 1910, 260, elmSite);
  group(g, 'gc-oaklots', 2022, 2148, 190, (k) => { k.cast = 0; for (const [x0, x1] of [[2006.4, 2014.4], [2031.2, 2037.4]]) { P.chainFence(k, [[x0, 2147], [x1, 2147], [x1, 2172], [x0, 2172]], { h: 2.1, closed: true, gates: [[(x0 + x1) / 2, 2147], [(x0 + x1) / 2, 2172]], color: 0x4d6a5a }); const p = k.at((x0 + x1) / 2, 2160, 0); p.draw.cyl(1, 2, 0, 0.7, 1.7, 0.5, 8, 0x7d6b54, M.ROCK); } }); // torn down in spring 2026, the next ones not begun
  for (const [x, z] of [[2010, 2159], [2034, 2163]]) g.world.cut(x, z);
  for (const [x, z] of [[1760.2, 1901], [1752.5, 1929.4], [1736.2, 1890.5]]) g.world.cut(x, z); // gone since August 2026
}
