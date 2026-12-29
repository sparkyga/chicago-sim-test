import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { quarter, type Kit } from '../exteriors/kit';
import { Standins } from '../exteriors/standins';
import { arched, decks, line, part, plain, stack } from './goldcoast-drive';
import { banks61, lake, lakeTops, maher, palmolive, waldorf } from './goldcoast-lake';
import { High, type Edge, type P2 } from './towersnorth-kit';

const DARK = 0x262c30, IRON = 0x1f2224, STONE = 0xcfc6b3;

/** A barrel of cloth or metal over the way to a door, on two posts. */
function barrel(H: High, e: Edge, s: number, w: number, d: number, y: number, c: number, g: number) {
  const N = 6, r = w / 2, P = (i: number, q: number) => { const a = Math.PI * (1 - i / N); return H.on(e, s + Math.cos(a) * r, q, y + Math.sin(a) * r * 0.62); };
  for (let i = 0; i < N; i++) { H.S.quad(P(i, d), P(i + 1, d), P(i + 1, 0), P(i, 0), c, M.FABRIC, true); H.S.tri(H.on(e, s, d, y), P(i + 1, d), P(i, d), c, M.FABRIC); }
  H.bar(e, s - r, s + r, y - 0.35, y, d + 0.02, c, M.FABRIC, d - 0.1); for (const t of [s - r + 0.06, s + r - 0.06]) { H.bar(e, t - 0.05, t + 0.05, g, y, d, IRON, 0, d - 0.1); H.S.quad(H.on(e, t, 0, y - 0.3), H.on(e, t, d, y - 0.3), H.on(e, t, d, y), H.on(e, t, 0, y), c, M.FABRIC, true); }
}
/** A flat roof over a door, hung from the wall. */
function slab(H: High, e: Edge, s: number, w: number, d: number, y: number, c: number, edge = c) { H.bar(e, s - w / 2, s + w / 2, y, y + 0.35, d, edge, M.STEEL); H.bar(e, s - w / 2 + 0.1, s + w / 2 - 0.1, y - 0.04, y, d - 0.1, c, 0, 0, 'tlr'); }
/** Stone over the lower floors with the windows of these floors in it. */
function foot(H: High, e: Edge, y0: number, y1: number, n: number, c: number, o: { step: number; w: number; sill?: number; top?: number; glass?: number; arch?: number; skip?: (i: number, f: number) => boolean; lines?: boolean; d?: number }) {
  const { step, w, sill = 0.95, top = 0.55, glass = 0x363e43, d = 0.13 } = o, k = Math.max(1, Math.round((e.l - 0.6) / step)), u = (e.l - 0.6) / k, h = (y1 - y0) / n; H.bar(e, 0, e.l, y0 - 0.6, y1, d, c, M.STONE, 0, 'b'); H.bar(e, 0, e.l, y1 - 0.25, y1 + 0.2, d + 0.16, c, M.STONE);
  for (let f = 0; f < n; f++) { if (o.lines && f) H.bar(e, 0, e.l, y0 + f * h - 0.1, y0 + f * h + 0.12, d + 0.07, c, M.STONE, d, 'lr'); for (let i = 0; i < k; i++) { if (o.skip?.(i, f)) continue; const s = 0.3 + (i + 0.5) * u, a = y0 + f * h + sill, b = y0 + (f + 1) * h - top; if (o.arch === f) arched(H, e, s, w / 2, a, b, d + 0.05, glass, c, 0.22); else { H.panel(e, s - w / 2, s + w / 2, a, b, d + 0.05, glass, High.lot(i, f, e.a[0]) < 0.35 ? M.WINDOW : M.GLASS); H.panel(e, s - 0.04, s + 0.04, a, b, d + 0.07, 0x15181a); H.panel(e, s - w / 2 - 0.1, s + w / 2 + 0.1, a - 0.16, a, d + 0.09, c, M.STONE); } } }
}

/** 10 W Elm, 1150 N State: grey granite, white and green terra cotta, orange brick, and a crown of green and white points. */
function elm10(H: High) {
  const F = [H.edge([1733.7, 1859.2], [1759.6, 1858.5]), H.edge([1759.6, 1858.5], [1759.3, 1829])], W = 0xd6d2c1, G = 0x8fae9d, L = 0xb8c6b4, R: P2[] = [[1733.7, 1844.2], [1733.7, 1859.2], [1759.6, 1858.5], [1759.3, 1829], [1742.7, 1829.4], [1743.3, 1844]];
  for (const [j, e] of F.entries()) {
    const n = j ? 7 : 6, u = e.l / n; H.bar(e, 0, e.l, 10.4, 21.8, 0.14, W, M.STONE, 0, 'b'); H.bar(e, 0, e.l, 4.8, 10.4, 0.18, 0x59605b, M.STONE, 0, 'b'); H.bar(e, 0, e.l, 10.2, 10.6, 0.26, 0x4d544f, M.STONE); H.bar(e, 0, e.l, 21.4, 21.9, 0.24, W, M.STONE);
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * u, p = i === 0 || i === n - 1 ? 1.2 : 0; if (H.far) { H.panel(e, i * u + 0.3, (i + 1) * u - 0.3, 60.6, 70.6, 0.25, 0x93a79b); continue; }
      H.bar(e, s - 1.72, s + 1.72, 5.2, 9.7, 0.24, 0x8c938c, M.STONE, 0.1); H.panel(e, s - 1.5, s + 1.5, 5.5, 9.5, 0.27, 0x3d484d, M.WINDOW); H.panel(e, s - 1.5, s + 1.5, 8.35, 8.5, 0.29, 0x23272a); H.panel(e, s - 1.15, s + 1.15, 11.5, 18, 0.18, G, M.STONE); for (const y of [11.8, 15.3]) for (const t of [-0.52, 0.52]) H.panel(e, s + t - 0.47, s + t + 0.47, y, y + 1.9, 0.22, 0x363e42, High.lot(i, y, j) < 0.4 ? M.WINDOW : M.GLASS); H.S.tri(H.on(e, s - 1.3, 0.2, 17.6), H.on(e, s + 1.3, 0.2, 17.6), H.on(e, s, 0.2, 18.5), G, M.STONE);
      H.bar(e, (i + 1) * u - 0.22, (i + 1) * u + 0.22, 11, 17.4, 0.2, 0x7d9298, M.STONE, 0.14, 'b'); H.panel(e, i * u, (i + 1) * u, 18.9, 20.4, 0.17, G, M.STONE); for (const t of [-0.75, 0.75]) H.panel(e, s + t - 0.46, s + t + 0.46, 18.8, 20.6, 0.21, 0x363e42, M.GLASS);
      // The crown: piers that end in points, dark panes between them.
      H.panel(e, i * u, (i + 1) * u, 59.8, 70.4 + p, 0.1, L, M.STONE); for (const t of [-0.8, 0.8]) for (let f = 0; f < 3; f++) H.panel(e, s + t - 0.45, s + t + 0.45, 60.9 + f * 3.1, 63 + f * 3.1, 0.16, 0x343c40, M.GLASS);
      for (const t of [i * u + 0.35, s, (i + 1) * u - 0.35]) H.bar(e, t - 0.28, t + 0.28, 58.6, 70 + p, 0.42, t === s ? G : W, M.STONE, 0.1, 'b'); const y = 69.6 + p, o = (t: number, d: number, k: number) => H.on(e, t, d, k); H.S.tri(o(s - u / 2, 0.44, y), o(s + u / 2, 0.44, y), o(s, 0.44, y + 2.9), G, M.STONE); H.S.quad(o(s + u / 2, 0.44, y), o(s + u / 2, -1.2, y), o(s, -1.2, y + 2.9), o(s, 0.44, y + 2.9), G, M.STONE); H.S.quad(o(s - u / 2, -1.2, y), o(s - u / 2, 0.44, y), o(s, 0.44, y + 2.9), o(s, -1.2, y + 2.9), G, M.STONE); H.S.tri(o(s + u / 2, -1.2, y), o(s - u / 2, -1.2, y), o(s, -1.2, y + 2.9), G, M.STONE);
    }
  }
  H.band(R, 58, 58.5, 0.2, W); if (!H.far) { H.bar(F[1], 13.2, 16.2, 8.3, 9.2, 1.5, IRON, M.STEEL); H.panel(F[1], 13.6, 15.8, 5.1, 8.3, 0.26, 0x14181a, M.GLASS); }
}

/** 4 E Elm: a foot of yellow stone, an open storey on round posts, and blue glass with white edges and balconies at the corners. */
function elm4(H: High) {
  const R: P2[] = [[1779.4, 1820.6], [1780.1, 1855.6], [1809.3, 1855], [1808.6, 1820]], E = H.edges(R), Y = 0xcdb888, W = 0xe3e6e6, [w, s, e, n] = E;
  for (const q of E) H.bar(q, 0, q.l, 4.8, 21.5, 0.12, Y, M.STONE, 0, 'b'); for (const q of E) { H.panel(q, 0, q.l, 21.7, 27, 0.08, 0x2b3336, M.GLASS); for (const y of [27, 43.4, 59.8, 76.2, 88]) H.bar(q, -0.3, q.l + 0.3, y, y + 0.75, 0.55, W, M.CONCRETE); }
  H.bar(s, 10.4, 11.6, 5, 97.6, 0.75, W, M.CONCRETE, 0, 'b'); H.bar(w, 0.2, 1.1, 27, 93, 0.5, W, M.CONCRETE); if (H.far) return;
  for (const [q, a] of [[s, [2, 4.6, 7.2, 14.5, 18, 21.5, 25]], [e, [4, 8, 16, 20, 28, 32]], [w, [4, 8, 14, 18, 24, 30]], [n, [5, 9, 18, 24]]] as [Edge, number[]][]) for (const t of a) { H.panel(q, t - 0.8, t + 0.8, 7, 19.6, 0.17, 0x39434a, M.GLASS); for (let y = 9; y < 19; y += 2.4) H.panel(q, t - 0.8, t + 0.8, y, y + 0.22, 0.2, 0x5f676a); } H.bar(s, 0, s.l, 20.6, 21.7, 0.3, Y, M.STONE); H.panel(s, 13, 27, 20, 20.5, 0.16, 0x39434a, M.GLASS);
  for (const [q, l] of [[s, [1.2, 6, 17, 23, 28]], [w, [6, 14, 22, 30]]] as [Edge, number[]][]) for (const t of l) H.bar(q, t - 0.4, t + 0.4, 21.5, 27, 0.42, 0xb9b7ae, M.CONCRETE, 0.06, 'tb');
  // The street floor: shop glass in dark frames under a flat edge of steel, the way in on Elm Street under a canopy.
  for (const [q, a, b] of [[w, 1, w.l - 1], [s, 1, 9.6]] as [Edge, number, number][]) { H.bar(q, a - 0.3, b + 0.3, 8.7, 9.05, 0.7, 0x3a3d40, M.STEEL); H.panel(q, a, b, 5.2, 8.7, 0.19, 0x23272a); const n = Math.round((b - a) / 3.6), u = (b - a) / n; for (let i = 0; i < n; i++) H.panel(q, a + i * u + 0.15, a + (i + 1) * u - 0.15, 5.6, 8.5, 0.23, 0x3b484f, M.WINDOW); }
  H.panel(s, 13.4, 18.6, 5.1, 8.4, 0.2, 0x3b484f, M.WINDOW); for (const t of [13.4, 15.1, 16.9, 18.6]) H.bar(s, t - 0.06, t + 0.06, 5.1, 8.4, 0.3, 0x23272a, 0, 0.18, 'tb'); slab(H, s, 16, 6.4, 2.4, 8.5, 0xe3e6e6, 0x3a3d40);
  decks(H, s, 21.8, s.l + 0.6, 30.4, 3.28, 9, 1.5, W, 0xa9bcc4, 1); decks(H, s, 21.8, s.l + 0.6, 63, 3.28, 7, 1.5, W, 0xa9bcc4, 1); decks(H, w, 1.4, 8.4, 30.4, 3.28, 17, 1.5, W, 0xa9bcc4, 1); decks(H, e, 26, 34.4, 30.4, 3.28, 17, 1.5, W, 0xa9bcc4, 1);
}

/** The Viceroy, 1118 N State: eighteen floors of blue glass in folds over the brick and terra cotta front of the old Cedar Hotel. */
function viceroy(H: High) {
  const e = H.edge([1773, 1965.9], [1772.6, 1939.8]), g = H.edge([1773, 1966], [1772.6, 1939.7]), T = 0xcac7be, B = 0x73504a, y0 = 18.6, y1 = 67, N = 14, u = g.l / N, P = (i: number, y: number) => H.on(g, i * u, i % 2 ? 0.95 : 0.1, y), top = (i: number) => y1 + (i % 2 ? 0.2 : 1.1);
  for (let i = 0; i < N; i++) H.S.quad(P(i, y0), P(i + 1, y0), P(i + 1, top(i + 1)), P(i, top(i)), i % 2 ? 0x76a9da : 0x356aa6, M.GLASS); 
  if (!H.far) for (let f = 1; f < 16; f++) for (let i = 0; i < N; i++) { const y = y0 + f * 3.02, q = (k: number, h: number) => { const [a, , c] = P(k, 0), n = g.n; return [a + n[0] * 0.04, h, c + n[1] * 0.04]; }; H.S.quad(q(i, y), q(i + 1, y), q(i + 1, y + 0.1), q(i, y + 0.1), 0x26394c); }
  if (!H.far) for (let i = 0; i < N; i++) for (let f = 0; f < 16; f++) if (High.lot(i, f, 5) < 0.22) { const a = P(i, 0), b = P(i + 1, 0), m = (t: number, y: number) => [a[0] + (b[0] - a[0]) * t + g.n[0] * 0.05, y, a[2] + (b[2] - a[2]) * t + g.n[1] * 0.05]; const y = y0 + f * 3.02; H.S.quad(m(0.08, y + 0.4), m(0.92, y + 0.4), m(0.92, y + 2.7), m(0.08, y + 2.7), i % 2 ? 0x7fb0dd : 0x5a8dc4, M.WINDOW); }
  for (const q of [H.edge([1752.6, 1966.3], [1773, 1965.9]), H.edge([1772.6, 1939.8], [1736, 1940.4])]) plain(H, q, y0, y1 + 0.6, 15, 0x4d5055, 0x3f4246);
  // The old front: brick between two white bays, a white ground floor, a deep cornice.
  H.bar(e, 0, e.l, 4.6, 18.4, 0.1, B, M.BRICK, 0, 'b'); H.bar(e, -0.2, e.l + 0.2, 16.9, 18.9, 0.55, T, M.STONE); H.bar(e, -0.4, e.l + 0.4, 18.5, 19, 0.95, T, M.STONE); H.bar(e, 0, e.l, 4.6, 8.6, 0.2, T, M.STONE, 0, 'b'); if (H.far) return;
  for (const s of [2.7, e.l - 2.7]) { H.bar(e, s - 2.5, s + 2.5, 8.6, 17, 0.3, T, M.STONE, 0, 'b'); for (let f = 0; f < 3; f++) for (const t of [-1.3, 0, 1.3]) H.panel(e, s + t - 0.5, s + t + 0.5, 9.2 + f * 2.75, 11.1 + f * 2.75, 0.36, 0x3a4144, High.lot(f, t, s) < 0.4 ? M.WINDOW : M.GLASS); }
  for (const s of [7.6, 11.2, 14.9, 18.5]) for (let f = 0; f < 3; f++) for (const t of [-0.62, 0.62]) { H.panel(e, s + t - 0.48, s + t + 0.48, 9.3 + f * 2.75, 11.1 + f * 2.75, 0.16, 0x3a4144, High.lot(f, t, s) < 0.4 ? M.WINDOW : M.GLASS); if (!f) H.panel(e, s + t - 0.6, s + t + 0.6, 11.1, 11.5, 0.17, T, M.STONE); }
  for (let i = 0; i < 6; i++) H.panel(e, 0.8 + i * 3.5, 3.7 + i * 3.5, 5.3, 8, 0.27, 0x23292c, M.WINDOW); barrel(H, e, e.l - 2.6, 2.9, 3.4, 7.9, 0x23272a, 5.4);
}

/** 1550 N State, by Benjamin Marshall: white terra cotta, round bays at the corners with an iron rail at every floor, balconies between piers. */
function state1550(H: High) {
  const W = 0xe6e1d3, R: P2[] = [[1704.5, 986.8], [1704.8, 992.1], [1709.4, 992], [1710.1, 1017.2], [1737.2, 1016.4], [1739.2, 1011.4], [1736.8, 1009.4], [1737.1, 991.3], [1738.6, 989.6], [1737.5, 986.4], [1735.6, 985.2], [1708.2, 985.9]], n = H.edge([1735.6, 985.2], [1708.2, 985.9]), e = H.edge([1736.8, 1009.4], [1737.1, 991.3]), turn = [line(H, [[1737.1, 991.3], [1738.6, 989.6], [1737.5, 986.4], [1735.6, 985.2]]), line(H, [[1737.2, 1016.4], [1739.2, 1011.4], [1736.8, 1009.4]]), line(H, [[1708.2, 985.9], [1704.5, 986.8], [1704.8, 992.1]])], h = 3.3, y0 = 16.4;
  H.band(R, 50.6, 52.6, 0.55, W); H.band(R, 52, 52.6, 1, W); H.band(R, 15.6, 16.2, 0.4, W); H.band(R, 47.4, 47.9, 0.3, W); if (H.far) return;
  for (const q of turn.flat()) { for (let f = 0; f < 10; f++) { const y = y0 + f * h; H.bar(q, -0.05, q.l + 0.05, y - 0.12, y + 0.1, 0.62, W, M.STONE); H.panel(q, 0, q.l, y + 0.1, y + 0.72, 0.6, 0x5c5e5c); if (q.l > 2) { H.panel(q, 0.5, q.l - 0.5, y + 0.35, y + 2.6, 0.06, 0x39434a, High.lot(f, q.l, 1) < 0.35 ? M.WINDOW : M.GLASS); H.panel(q, q.l / 2 - 0.05, q.l / 2 + 0.05, y + 0.35, y + 2.6, 0.09, W); } } }
  for (const [q, k] of [[n, 5], [e, 3]] as [Edge, number][]) { const u = q.l / k; for (let i = 0; i <= k; i++) H.bar(q, Math.max(0.1, i * u - 0.4), Math.min(q.l - 0.1, i * u + 0.4), 16.2, 47.4, 0.22, W, M.STONE, 0, 'tb'); for (let i = 0; i < k; i++) { const s = (i + 0.5) * u; for (let f = 0; f < 9; f++) { const y = y0 + f * h; H.panel(q, s - 0.95, s + 0.95, y + 0.15, y + 2.5, 0.05, 0x343c41, M.GLASS); H.panel(q, s - 0.06, s + 0.06, y + 0.15, y + 2.5, 0.08, W); H.balcony(q, s - 1.3, s + 1.3, y, 0.8, W, 0x6d6f6c, 0.72); } } }
  for (const q of [n, e]) for (let y = 7.4; y < 15.6; y += 0.9) H.bar(q, 0, q.l, y, y + 0.08, 0.05, 0xbdb7a8, 0, 0, 'tblr'); for (let i = 0; i < 9; i++) { const s = 1.6 + i * 3.02; H.bar(n, s - 0.16, s + 0.16, 52.6, 54, 0.6, W, M.STONE, 0.3); }
}

/** 20 E Cedar: a tower of brown brick with great windows of stone tracery one over the other, little stone turrets on top, a black barrel over the walk. */
function cedar20(H: High) {
  const s = H.edge([1866.4, 1943.3], [1883.6, 1942.8]), w = H.edge([1854.2, 1925.2], [1866.2, 1924.9]), e = H.edge([1881.1, 1924.6], [1894.9, 1924.3]), C = 0xcabfa8, R: P2[] = [[1866.2, 1932.3], [1866.4, 1943.3], [1883.6, 1942.8], [1883.4, 1932]], Q: P2[] = [[1853.7, 1908.9], [1854.2, 1925.2], [1894.9, 1924.3], [1894.6, 1907.9]];
  for (const t of [4.7, 12.5]) stack(H, s, t, 4.5, 11.5, 62, 16, 3, C, 0.32); stack(H, w, 5, 3.4, 11.5, 62, 16, 3, C, 0.25); stack(H, e, 9, 3.4, 11.5, 62, 16, 3, C, 0.25);
  for (const r of [R, Q]) { H.band(r, 10.6, 11.2, 0.3, C); H.band(r, 62.2, 62.8, 0.3, C); H.band(r, 65.8, 66.9, 0.25, C); } if (H.far) return;
  for (const [q, l] of [[s, [0.5, 1.9, 8.6, 15.4, s.l - 0.5]], [w, [0.5, 3, 7]], [e, [6.8, 11.2, e.l - 0.5]]] as [Edge, number[]][]) for (const t of l) { H.bar(q, t - 0.45, t + 0.45, 60, 68.4, 0.45, C, M.STONE, -0.3); H.bar(q, t - 0.2, t + 0.2, 68.4, 69.4, 0.2, C, M.STONE, -0.1); }
  for (const t of [2.6, 4.2, 5.8, 7.2]) arched(H, s, t, 0.55, 6.6, 9.6, 0.16, DARK, C, 0.2); for (const t of [15.6, 14.2]) arched(H, s, t, 0.5, 6.6, 9.6, 0.16, DARK, C, 0.2); H.panel(s, 9.5, 12.9, 5.3, 9, 0.12, 0x1c2023, M.GLASS); barrel(H, s, 11.2, 3.2, 4.2, 8.1, 0x24221f, 5.4);
}

/** What the lower floors of the towers have at the street, after photos of the county assessor and, for 1120 N Lake Shore Drive, from Commons. */
const FEET: [string, number, number, (H: High) => void][] = [
  ['gc-t1301', 1790, 1556, (H) => { // the Ambassador: stone bands and arches, a black barrel and lamps on Goethe Street; its porch on State Parkway is in exteriors/goldcoast.ts
    const w = H.edge([1779.3, 1532.8], [1779.9, 1565.7]), s = H.edge([1779.9, 1565.7], [1819.1, 1565]); for (const e of [w, s]) for (const y of [16.6, 19.6]) H.bar(e, 0, e.l, y, y + 0.4, 0.3, STONE, M.STONE); for (const e of [w, s]) for (let i = 0, n = Math.round(e.l / 3.3); i < n; i++) arched(H, e, ((i + 0.5) * e.l) / n, 0.62, 12.4, 15.6, 0.1, 0x363e42, STONE, 0.2);
    barrel(H, s, 12, 3.4, 4, 9, 0x1d1e20, 6.2); for (const t of [8.6, 15.4]) { H.bar(s, t - 0.05, t + 0.05, 6.1, 9.2, 1.6, IRON, 0, 1.5); H.bar(s, t - 0.22, t + 0.22, 9.2, 9.65, 1.77, 0xf6efdd, M.LAMP, 1.33); }
  }],
  ['gc-t1530', 1722, 1050, (H) => { // 1530 and 1540 N State
    const e = H.edge([1738.3, 1065.3], [1738, 1048.6]), a = H.edge([1738, 1048.6], [1737.5, 1026.3]); foot(H, part(H, e, 1.4, e.l - 1.4), 6.6, 24.6, 5, 0xcfc7b7, { step: 3.4, w: 1.15 }); H.panel(e, 7, 9.7, 6.2, 9.8, 0.24, 0x20262a, M.GLASS); H.bar(e, 6.7, 10, 9.6, 10.4, 2.4, 0x23272b, M.FABRIC);
    H.panel(a, 0, a.l, 6, 9.8, 0.06, 0x272b2c, M.GLASS); for (let i = 0; i < 8; i++) H.bar(a, 0.5 + i * 3, 1.15 + i * 3, 5.8, 10, 0.35, 0x86786a, M.STONE, 0, 'tb'); H.bar(a, 0, a.l, 9.8, 10.7, 0.45, 0xd0cab9, M.CONCRETE); slab(H, a, 11, 5, 2.6, 9.3, 0x3a3733); for (const t of [0.8, a.l - 0.8]) H.bar(a, t - 0.8, t + 0.8, 10.7, 50, 0.16, 0xa98d70, M.BRICK, 0, 'tb');
  }],
  ['gc-t1325', 1893, 1490, (H) => { // 1325 N Astor
    const w = H.edge([1876.9, 1484.8], [1879.7, 1501.1]), n = H.edge([1890.8, 1477.7], [1881.7, 1477.8]), k = H.edge([1927.8, 1476.8], [1890.8, 1477.7]), S = 0xcfc7b4; foot(H, w, 6, 20, 4, S, { step: 3, w: 1.1, lines: true, d: 0.32 }); foot(H, n, 6, 20, 4, S, { step: 3, w: 1.1, lines: true, d: 0.32 }); foot(H, k, 5.4, 8.7, 1, S, { step: 4, w: 1.4 }); slab(H, w, 8.4, 3.4, 2.8, 8.6, IRON); H.panel(w, 7.3, 9.5, 5.4, 8.5, 0.42, 0x1d2225, M.GLASS);
  }],
  ['gc-t1335', 1885, 1445, (H) => { // 1335 N Astor: a dark lobby under a gilded edge
    const w = H.edge([1871.4, 1431.1], [1876, 1457.7]); H.panel(w, 9, 21, 5.2, 8.5, 0.07, 0x23221d, M.WINDOW); for (const t of [9, 13, 17, 21]) H.bar(w, t - 0.25, t + 0.25, 5, 8.6, 0.3, 0x2c2a27, M.STONE, 0, 'tb'); slab(H, w, 15, 13, 2.2, 8.6, 0x7a6a48, 0xc2a55a); for (let f = 1; f < 15; f++) for (const t of [0, w.l - 3.4]) { H.panel(w, t, t + 3.4, 9.6 + f * 3.1, 11.3 + f * 3.1, 0.06, 0x343c40, M.GLASS); H.panel(w, t, t + 3.4, 9.4 + f * 3.1, 9.6 + f * 3.1, 0.12, 0xd6cbb0, M.STONE); }
  }],
  ['gc-t1122', 1640, 1943, (H) => { // 1122 N Dearborn: tall arches in wine red brick
    const e = H.edge([1648.6, 1958.5], [1647.7, 1927.5]), W = 0xdcd8cc; H.bar(e, 0, e.l, 4.8, 10, 0.16, W, M.STONE, 0, 'b'); H.bar(e, 0, e.l, 10, 20.6, 0.1, 0x8a4f52, M.BRICK, 0, 'b'); H.bar(e, 0, e.l, 20.2, 21.6, 0.45, W, M.STONE); H.bar(e, 0, e.l, 9.7, 10.3, 0.3, W, M.STONE);
    for (const [t, r, y] of [[4.5, 1.1, 18], [9.5, 0.9, 16.4], [13.5, 0.9, 16.4], [17.5, 0.9, 16.4], [22, 1.35, 19.2]]) { arched(H, e, t, r, 10.8, y, 0.16, 0x33403f, W, 0.42); H.bar(e, t - r - 0.42, t - r, 10.3, y - r, 0.24, W, M.STONE, 0, 'b'); H.bar(e, t + r, t + r + 0.42, 10.3, y - r, 0.24, W, M.STONE, 0, 'b'); } for (const t of [22.5, 27]) H.panel(e, t - 1.7, t + 1.7, 5.2, 8, 0.2, 0xe3e0d6, M.LOUVER); H.panel(e, 11, 13.6, 5.2, 8.6, 0.2, 0x20262a, M.GLASS); slab(H, e, 12.3, 3.2, 1.4, 8.7, W);
  }],
  ['gc-t1260', 1630, 1590, (H) => { // 1260 N Dearborn
    const n = H.edge([1644.3, 1582.8], [1598.2, 1583.5]), e = H.edge([1644.6, 1604.4], [1644.3, 1582.8]), S = 0xc4b18d; for (const q of [n, e]) { foot(H, q, 6, 10, 1, S, { step: 3.6, w: 1.5, sill: 0.8 }); H.bar(q, 0, q.l, 16.4, 16.9, 0.25, S, M.STONE); for (let i = 0, c = Math.round(q.l / 3.4); i < c; i++) { const s = ((i + 0.5) * q.l) / c; H.bar(q, s - 0.9, s + 0.9, 10.4, 15.2, 0.1, S, M.STONE, 0, 'b'); H.panel(q, s - 0.6, s + 0.6, 10.9, 12.7, 0.15, 0x363e42, M.GLASS); arched(H, q, s, 0.6, 13.4, 15.6, 0.15, 0x363e42, S, 0.25); } } for (const t of [4, 7.6, 11.2]) H.bar(e, t - 1.2, t + 1.2, 8.6, 9.4, 1, 0x6b2f34, M.FABRIC);
  }],
  ['gc-t33', 1911, 1970, (H) => { // 25 and 33 E Cedar
    const n = H.edge([1929.7, 1966.7], [1892.7, 1967.4]), c = H.edge([1892.5, 1969.3], [1880, 1969.4]); H.panel(n, 0, n.l, 4.8, 11, 0.06, 0x2b2d2e, M.GLASS); for (let i = 0; i < 9; i++) { const s = 2.1 + i * 4.1; H.bar(n, s - 2.05, s - 1.65, 4.8, 11, 0.3, 0x3a3a3a, M.STONE, 0, 'tb'); const o = (t: number, d: number, y: number) => H.on(n, t, d, y); H.S.quad(o(s - 1.6, 1.3, 7.8), o(s + 1.9, 1.3, 7.8), o(s + 1.9, 0.1, 9), o(s - 1.6, 0.1, 9), 0x55585b, M.FABRIC, true); } H.bar(n, 0, n.l, 10.8, 11.5, 0.4, 0xd9d5c8, M.CONCRETE);
    decks(H, n, 0.6, 6.6, 13.9, 2.5, 16, 1.2, 0xd9d5c8, 0x4b565c, 0.95);
    // The little red house: a door in an arch, a round-headed window under a curved dormer, a slope of glass.
    arched(H, c, 4.4, 1.5, 5.2, 8.2, 0.08, 0x3a3f41, 0xb9a88c, 0.25); arched(H, c, 8.6, 1.05, 10.6, 13.6, 0.1, 0x39434a, 0xc9bfa9, 0.2); H.balcony(c, 7.1, 10.1, 10.4, 0.6, 0x7a3c2e, IRON, 0.9); for (const t of [10.6, 11.6]) H.panel(c, t - 0.35, t + 0.35, 5.6, 7.6, 0.08, 0x39434a, M.GLASS); H.S.quad(H.on(c, 0.6, 0.12, 10.6), H.on(c, 5, 0.12, 10.6), H.on(c, 5, -1.1, 14.2), H.on(c, 0.6, -1.1, 14.2), 0x9fb4bb, M.GLASS); H.bar(c, 0, c.l, 9.9, 10.3, 0.2, 0x7a3c2e, M.BRICK); H.bar(c, 6.8, 10.4, 13.9, 15.4, 0.3, 0x4d5257, M.SHINGLE);
  }],
  ['gc-t70', 2030, 1930, (H) => { // 70 E Cedar
    const s = H.edge([2018, 1940.7], [2042.1, 1940.1]), e = H.edge([2042.1, 1940.1], [2041.4, 1915.6]); foot(H, s, 5, 21.5, 5, 0xcac2ae, { step: 2.7, w: 1.05, lines: true }); foot(H, e, 5, 21.5, 5, 0xcac2ae, { step: 2.9, w: 1.05, lines: true, skip: (_, f) => f < 1 }); H.panel(s, 1.2, 3, 4.8, 8, 0.24, IRON); arched(H, s, 2.1, 0.9, 5, 8.2, 0.26, 0x1d2225, 0xb7ae9a, 0.35);
  }],
  ['gc-t73', 1983, 1885, (H) => { // 73 E Elm: a black arbour before the door
    const n = H.edge([1992.5, 1875.3], [1973.9, 1875.7]); foot(H, n, 5.2, 18.6, 4, 0xcfc8b8, { step: 3.1, w: 1.15 }); for (const t of [2.2, 4.8]) for (const d of [0.6, 3.6]) H.bar(n, t - 0.06, t + 0.06, 4.8, 7.6, d, IRON, 0, d - 0.12); for (let i = 0; i < 7; i++) H.bar(n, 1.8, 5.2, 7.6, 7.75, 0.6 + i * 0.5, IRON, 0, 0.5 + i * 0.5); H.panel(n, 2.6, 4.4, 5, 7.6, 0.2, 0x1d2225, M.GLASS);
  }],
  ['gc-t21', 1870, 2070, (H) => { // the hotel at 21 E Bellevue: granite in blocks, an arch over the door, a black glass barrel
    const n = H.edge([1887.7, 2057.8], [1847.5, 2058.7]), w = H.edge([1847.5, 2058.7], [1856.4, 2082.9]), G = 0x7d828a; for (const q of [n, w]) { H.bar(q, 0, q.l, 10.4, 22.4, 0.14, G, M.STONE, 0, 'b'); for (const y of [10.4, 16, 22]) H.bar(q, 0, q.l, y, y + 0.7, 0.4, 0x9a9ea5, M.STONE); for (let i = 0, c = Math.round(q.l / 4.6); i < c; i++) { const s = ((i + 0.5) * q.l) / c; for (const y of [11.9, 17.4]) H.panel(q, s - 1.6, s + 1.6, y, y + 3.1, 0.19, 0x2b3338, High.lot(i, y, 2) < 0.4 ? M.WINDOW : M.GLASS); H.bar(q, s - 2.3, s - 1.7, 4.8, 10.4, 0.4, G, M.STONE, 0, 'tb'); H.panel(q, s - 1.7, s + 1.7, 5.2, 9.4, 0.08, 0x23292d, M.WINDOW); } }
    arched(H, n, 20, 2.4, 10.8, 16, 0.24, 0x2b3338, 0x9a9ea5, 0.5); barrel(H, n, 20, 5, 4.4, 8.7, 0x24282b, 5.3);
  }],
  ['gc-t2oak', 1838, 2095, (H) => { // 2 E Oak: decks of a garage over a brick front with dark awnings
    const e = H.edge([1846.3, 2111], [1833.9, 2076.7]), n = H.edge([1833.9, 2076.7], [1806.6, 2077.2]); for (const [q, a, b] of [[e, 0, 24], [n, 0, 15]] as [Edge, number, number][]) { H.panel(q, a, b, 12, 23, 0.08, 0x23211f); for (let f = 0; f < 4; f++) H.bar(q, a, b, 12.4 + f * 2.7, 13.7 + f * 2.7, 0.35, 0xb5b0a4, M.CONCRETE, 0.05); }
    H.bar(e, 0, e.l, 4.8, 12.2, 0.12, 0x6c625b, M.BRICK, 0, 'b'); for (let i = 0; i < 9; i++) { const s = 2 + i * 3.9; H.panel(e, s - 1.3, s + 1.3, 5.4, 7.6, 0.17, 0x2b2420, M.WINDOW); H.panel(e, s - 1.3, s + 1.3, 9.2, 11.2, 0.17, 0x2b2420, M.WINDOW); const o = (t: number, d: number, y: number) => H.on(e, t, d, y); for (const y of [7.5, 11]) H.S.quad(o(s - 1.6, 1.1, y), o(s + 1.6, 1.1, y), o(s + 1.6, 0.14, y + 0.9), o(s - 1.6, 0.14, y + 0.9), 0x23262b, M.FABRIC, true); }
  }],
  ['gc-t40oak', 1925, 2108, (H) => { // 40 E Oak
    const s = H.edge([1910.8, 2123.2], [1938.7, 2122.8]); H.bar(s, 0, s.l, 4.8, 9, 0.2, 0x3b3835, M.STONE, 0, 'b'); foot(H, s, 9.2, 15.4, 2, 0xcbc4b2, { step: 2.8, w: 1.05 }); for (const t of [2.6, 13.4, 18.2, 23]) H.panel(s, t - 1.9, t + 1.9, 5.4, 8.2, 0.26, 0x2b3236, M.WINDOW); barrel(H, s, 7.4, 3, 3.6, 7.6, 0x1f2124, 5.2);
  }],
  ['gc-t1120', 2083, 1883, (H) => { // 1120 N Lake Shore Drive: a barrel of black iron and glass over the walk, pairs of arched windows in stone, red brick between them
    const e = H.edge([2085.2, 1892.9], [2080.3, 1873.5]), C = 0xb9ae9d; H.bar(e, 0, e.l, 3.6, 5.4, 0.2, C, M.STONE, 0, 'b'); H.bar(e, 0, e.l, 5.4, 9.4, 0.12, 0x6c4a41, M.BRICK, 0, 'b'); H.bar(e, 0, e.l, 9.2, 9.7, 0.3, C, M.STONE);
    for (const s of [2.6, 6.2, 13.8, 17.4]) { H.bar(e, s - 1.35, s + 1.35, 5.2, 9.2, 0.18, C, M.STONE, 0, 'b'); for (const t of [-0.55, 0.55]) arched(H, e, s + t, 0.46, 5.8, 8.7, 0.22, 0x343c40, C, 0.08); } H.bar(e, 7.9, 12.1, 4, 9.4, 0.22, C, M.STONE, 0, 'b'); H.panel(e, 8.5, 11.5, 4.3, 8, 0.28, 0x3b2a20, M.WINDOW); for (const t of [9.25, 10, 10.75]) H.panel(e, t - 0.04, t + 0.04, 4.3, 7.2, 0.31, 0x1b1512);
    barrel(H, e, 10, 3.6, 3.8, 7.3, 0x1d2022, 4); H.bar(e, 8.2, 11.8, 7.2, 7.5, 3.9, 0x1d2022, M.STEEL, 3.7);
  }],
  ['gc-t1350', 1955, 1405, (H) => { // the garden on the garage between 1350 and 1360 N Lake Shore Drive, after the aerial photo of 2025: beds with a low wall around them, bushes, two small red trees
    const y = 8.34; for (const r of [[[1916, 1394], [1922, 1393], [1925, 1408], [1935, 1406], [1937, 1413], [1919, 1417]], [[1934, 1401], [1950, 1396], [1955, 1402], [1961, 1401], [1962, 1404], [1945, 1413], [1941, 1408]], [[1971, 1395], [1984, 1389], [1988, 1398], [1990, 1412], [1984, 1406], [1978, 1399], [1972, 1400]]] as P2[][]) { const q = [...r].reverse(); H.hat(q, y - 0.1, y + 0.45, 0, 0x9c7a5c, M.STONE, 0x6f8a4c, M.MOWN); H.solid(q, y - 0.1, y + 0.45); const [cx, cz] = [q.reduce((a, b) => a + b[0], 0) / q.length, q.reduce((a, b) => a + b[1], 0) / q.length]; q.forEach(([x, z], i) => { const u = x + (cx - x) * 0.4, v = z + (cz - z) * 0.4, w = 0.7 + High.lot(i, x, z) * 0.7, [a, b, c] = H.p(u, y + 0.5 + w * 0.6, v); H.S.ball(a, b, c, w, w * 0.8, w, 7, i % 3 ? 0x5c7f3e : 0x74934c, M.FOLIAGE); }); }
    for (const [x, z] of [[1919, 1397], [1985, 1400]]) { const [a, b, c] = H.p(x, y, z); H.S.cyl(a, c, b, b + 2.2, 0.1, 0.07, 6, 0x5a4334); H.S.ball(a, b + 3, c, 1.7, 1.3, 1.7, 8, 0x8a3f52, M.FOLIAGE); }
  }],
];

/** The towers behind the front row, after photos from the street of 2023 to 2025. */
export function towers(g: Game) {
  const S = new Shape(), far = new Standins(g, S), put = (id: string, x: number, z: number, f: (H: High) => void) => far.add(id, x, z, [x, z, 1, 1e4, 1e4], (s) => f(new High(s)), (k: Kit) => { k.cast = 200; f(new High(k)); });
  put('gc-elm10', 1748, 1846, elm10); put('gc-elm4', 1795, 1838, elm4); put('gc-viceroy', 1766, 1953, viceroy); put('gc-s1550', 1722, 1001, state1550); put('gc-cedar20', 1875, 1926, cedar20); put('gc-palmolive', 2199, 2246, palmolive); put('gc-drake179', 2300, 2170, lakeTops); put('gc-banks61', 1986, 1490, banks61); put('gc-maher', 1880, 1575, maher); put('gc-waldorf', 1870, 2253, waldorf);
  lake(g);
  const near = (l: typeof FEET) => l.map(([id, x, z, f]) => [id, x, z, 230, (k: Kit) => { k.cast = 90; f(new High(k)); }] as [string, number, number, number, (k: Kit) => void]);
  quarter(g, 'gc-feet1', 1720, 1500, near(FEET.slice(0, 4))); quarter(g, 'gc-feet2', 1640, 1770, near(FEET.slice(4, 6))); quarter(g, 'gc-feet3', 1960, 1930, near(FEET.slice(6, 9))); quarter(g, 'gc-feet4', 1880, 2090, near(FEET.slice(9, 12))); quarter(g, 'gc-feet5', 2025, 1640, near(FEET.slice(12)));
  const m = far.mesh(); m.name = 'Gold Coast towers, from afar'; g.stage.scene.add(m);
}
