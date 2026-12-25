import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import type { Kit } from '../exteriors/kit';
import { Standins } from '../exteriors/standins';
import { High, type Edge, type P2 } from './towersnorth-kit';

const DARK = 0x262c30, SLATE = 0x56636c, COPPER = 0x6f9f8f;

/** All that `f` draws counts as `w` metres wide: pieces that belong together leave the picture at the same distance, or a tower would lose its light lines first and turn dark. */
export function together(H: High, w: number, f: () => void) { const S = H.S as Shape & { whole?: number[] }, a = S.idx.n; f(); S.whole?.push(a, S.idx.n, w); }
/** A stretch of an edge, from s0 to s1 along it. */
export const part = (H: High, e: Edge, s0: number, s1: number) => H.edge([e.a[0] + e.u[0] * s0, e.a[1] + e.u[1] * s0], [e.a[0] + e.u[0] * s1, e.a[1] + e.u[1] * s1]);
export interface Net { glass: number; /** Dark and dull, for windows that lie deep. */ dull?: boolean; wall: number; /** Height of the strips across at every floor, and how far they stand out. */ b: number; d?: number; /** Posts from bottom to top: how many fields between them, how wide, how far out. */ p?: number; w?: number; pd?: number; post?: number; m?: number; /** Lit rooms: width of a bay, share. */ lit?: number; share?: number }
/** A skin over a mapped wall: glass, a strip across it at every floor and posts up it. From afar the colour of the page has to do; the glass lies in strips of a metre and a half,
 *  so that both leave the picture at the same distance. */
export function net(H: High, e: Edge, y0: number, y1: number, n: number, o: Net) {
  if (H.far) return; const h = (y1 - y0) / n, d = o.d ?? 0.14, pd = o.pd ?? d + 0.04, w = o.w ?? 0.4, m = o.m ?? M.CONCRETE;
  for (let f = 0, k = Math.ceil(h / 1.5); f < n; f++) for (let i = 0; i < k; i++) H.panel(e, 0, e.l, y0 + f * h + (h * i) / k, y0 + f * h + (h * (i + 1)) / k, 0.05, o.glass, o.dull ? 0 : M.GLASS); if (o.lit) H.home(e, o.lit, y0 + o.b * 0.35, n, h, 0.07, o.share ?? 0.3, o.dull ? 0x12171a : undefined);
  together(H, 1.5, () => {
    if (o.b) for (let f = 0; f <= n; f++) { const y = y0 + f * h; H.bar(e, 0, e.l, Math.max(y0, y - o.b / 2), Math.min(y1, y + o.b / 2), d, o.wall, m, 0.05, d > 0.3 ? 'lr' : 'tlr'); }
    if (o.p) for (let i = 0; i <= o.p; i++) { const s = Math.min(e.l - w / 2, Math.max(w / 2, (i * e.l) / o.p)); H.bar(e, s - w / 2, s + w / 2, y0, y1, pd, o.post ?? o.wall, m, 0.05, 'tb'); }
  });
}
/** A blank end wall with a joint every few floors. */
export function plain(H: High, e: Edge, y0: number, y1: number, n: number, h: number, joint: number, m: number = M.CONCRETE) {
  H.bar(e, 0, e.l, y0, y1, 0.1, h, m, 0, 'b'); if (!H.far) for (let i = 1; i < n; i++) { const y = y0 + ((y1 - y0) * i) / n; H.panel(e, 0, e.l, y - 0.05, y + 0.05, 0.12, joint); }
}
/** Balconies all along a stretch: the edge of the slab, its underside, and a rail that one sees as a band. */
export function decks(H: High, e: Edge, s0: number, s1: number, y0: number, h: number, n: number, d: number, slab: number, rail: number, high = 1) {
  if (H.far) return; together(H, 1.2, () => {
    const { S } = H, o = (s: number, q: number, y: number) => H.on(e, s, q, y);
  for (let f = 0; f < n; f++) {
    const y = y0 + f * h, t = y + 0.1, u = y - 0.16; S.quad(o(s0, d, u), o(s1, d, u), o(s1, d, t), o(s0, d, t), slab, M.CONCRETE); S.quad(o(s0, 0, u), o(s1, 0, u), o(s1, d, u), o(s0, d, u), slab, M.CONCRETE); S.quad(o(s0, d, t), o(s1, d, t), o(s1, 0, t), o(s0, 0, t), slab, M.CONCRETE);
    for (const s of [s0, s1]) S.quad(o(s, 0, u), o(s, d, u), o(s, d, t + high * 0.6), o(s, 0, t + high * 0.6), rail, 0, true); S.quad(o(s0, d, t), o(s1, d, t), o(s1, d, t + high), o(s0, d, t + high), rail, 0, true);
  }
  });
}
/** The same with a front that swings out in a curve. */
export function bows(H: High, e: Edge, s0: number, s1: number, y0: number, h: number, n: number, d: number, d0: number, slab: number, rail: number, high = 0.95, N = 5) {
  if (H.far) return; together(H, 1.2, () => {
    const { S } = H, P = Array.from({ length: N + 1 }, (_, i) => [s0 + ((s1 - s0) * i) / N, d0 + (d - d0) * Math.sin((Math.PI * i) / N)]), q = ([s, k]: number[], y: number) => H.on(e, s, k, y), m = (s0 + s1) / 2;
  for (let f = 0; f < n; f++) for (let i = 0; i < N; i++) { const y = y0 + f * h, a = P[i], b = P[i + 1]; S.quad(q(a, y - 0.16), q(b, y - 0.16), q(b, y + 0.12), q(a, y + 0.12), slab, M.CONCRETE); S.quad(q(a, y + 0.12), q(b, y + 0.12), q(b, y + high), q(a, y + high), rail, 0, true); S.tri(H.on(e, m, 0, y - 0.16), q(b, y - 0.16), q(a, y - 0.16), slab, M.CONCRETE); S.tri(H.on(e, m, 0, y + 0.12), q(a, y + 0.12), q(b, y + 0.12), slab, M.CONCRETE); }
  });
}
/** A half circle of glass with stone around it, over an opening from s - r to s + r. */
export function arched(H: High, e: Edge, s: number, r: number, y0: number, y1: number, d: number, glass: number, stone: number, rim = 0.3) {
  if (H.far) return; const { S } = H, N = 6, y = y1 - r, P = (a: number, k: number, q: number) => H.on(e, s + Math.cos(a) * k, q, y + Math.sin(a) * k); H.panel(e, s - r, s + r, y0, y, d, glass, M.GLASS);
  for (let i = 0; i < N; i++) { const a = Math.PI * (1 - i / N), b = Math.PI * (1 - (i + 1) / N); S.tri(H.on(e, s, d, y), P(b, r, d), P(a, r, d), glass, M.GLASS); S.quad(P(b, r, d + 0.05), P(b, r + rim, d + 0.05), P(a, r + rim, d + 0.05), P(a, r, d + 0.05), stone, M.STONE); }
}
/** A rail on posts around the edge of a roof. */
export function rail(H: High, e: Edge, y: number, h: number, c: number, step = 1.6) {
  if (H.far) return; const n = Math.max(1, Math.round(e.l / step)); H.bar(e, 0, e.l, y + h - 0.08, y + h, 0.06, c, 0, -0.02, 'lr'); H.bar(e, 0, e.l, y + h * 0.5, y + h * 0.5 + 0.05, 0.04, c, 0, 0, 'lrtb'); for (let i = 0; i <= n; i++) { const s = (i * e.l) / n; H.bar(e, s - 0.04, s + 0.04, y, y + h, 0.05, c, 0, -0.03, 'tb'); }
}
export const line = (H: High, P: P2[]) => P.slice(1).map((b, i) => H.edge(P[i], b));

/** 1150: white bands and dark glass in a wide curve, tan brick at both ends, a rail around the roof. */
function n1150(H: High) {
  const y0 = 7.3, y1 = 71.7, W = 0xeceae3, T = 0xc6b99f, n = 23, C = line(H, [[2068, 1829.5], [2067, 1820.5], [2064, 1812], [2059.4, 1804.3], [2053.2, 1797.9], [2045.7, 1792.8], [2037.4, 1789.5], [2028.6, 1788.1]]), end = H.edge([2050, 1830.2], [2068, 1829.5]), back = H.edge([2023.1, 1788.2], [2023.5, 1806]);
  for (const e of C) net(H, e, y0, y1, n, { glass: 0x2f474c, dull: true, wall: W, b: 1.24, p: 2, w: 0.55, lit: 2.2, share: 0.35 });
  // Under each window sits the box of its air conditioner.
  if (!H.far) for (const e of C) for (let f = 0; f < n; f++) for (const s of [0.27, 0.77]) H.panel(e, e.l * s - 0.3, e.l * s + 0.3, y0 + f * 2.8 + 0.28, y0 + f * 2.8 + 0.58, 0.17, 0x8a908f);
  plain(H, end, y0, y1, n, T, 0xb3a68d, M.BRICK); plain(H, back, y0, y1, n, T, 0xb3a68d, M.BRICK); for (const e of [end, ...C, back]) rail(H, e, y1, 1.5, 0x46524f);
}

/** 1200: a deep cornice, bands of stone, and iron balconies on the bay towards the lake. */
function n1200(H: High) {
  const R: P2[] = [[2015.5, 1744.7], [2016.1, 1767.9], [2051.9, 1767.1], [2051.7, 1758.2], [2053.4, 1755.4], [2051.4, 1753.2], [2051.3, 1744.4]], C = 0xd6c9ad;
  H.band(R, 48.3, 49.9, 0.8, C); H.band(R, 44.6, 45.1, 0.3, C); H.band(R, 14.6, 15.2, 0.35, C); H.band(R, 9.2, 9.6, 0.2, C);
  for (const e of [H.edge([2051.7, 1758.2], [2053.4, 1755.4]), H.edge([2053.4, 1755.4], [2051.4, 1753.2])]) for (let f = 0; f < 9; f++) H.balcony(e, 0.2, e.l - 0.2, 15.6 + f * 3.55, 0.7, C, 0x1f2224, 0.9);
  const g = H.edge([2016.1, 1767.9], [2051.9, 1767.1]); H.house(g, 9, 16, 4, 9, 49.5, 54, C); H.house(g, 20, 34, 3, 12, 49.5, 52.6, 0x8a9488); if (!H.far) for (const s of [10.4, 12.5, 14.6]) H.house(g, s - 0.5, s + 0.5, 6, 7, 54, 55.4, 0xa3654c, M.BRICK);
}

/** 1212: cream end walls, between them dark balconies in long rows, and a cream slab around a glass storey at the top. */
function n1212(H: High) {
  const y0 = 16.6, y1 = 96.3, n = 30, h = (y1 - y0) / n, C = 0xe7e0c6, f = H.edge([2051.4, 1737.7], [2050.4, 1692.1]), lo = H.edge([2049.3, 1744.4], [2049.1, 1737.8]), hi = H.edge([2047.9, 1692.2], [2047.8, 1685.8]), G = 0x1c2023;
  plain(H, H.edge([2026.4, 1744.6], [2049.3, 1744.4]), y0, 98.8, n, 0xe9dfbd, 0xd3c9a8); plain(H, H.edge([2047.8, 1685.8], [2027.4, 1686.3]), y0, 98.8, n, 0xe9dfbd, 0xd3c9a8);
  if (H.far) { for (const [a, b] of [[2.8, 13.6], [13.6, 28.6], [30.8, 45.4]]) H.panel(f, a, b, y0, y1, 0.3, a === 13.6 ? 0x3b3d3d : 0x5c5c57); for (const s of [1.7, 29.7]) H.bar(f, s - 0.9, s + 0.9, y0, y1, 0.6, C, 0, 0, 'tb'); H.home(f, 5, y0, n, h, 0.1, 0.25); }
  net(H, f, y0, y1, n, { glass: G, dull: true, wall: C, b: 0.34, d: 0.2, lit: 3.2 }); net(H, lo, y0, y1, n, { glass: G, dull: true, wall: C, b: 0.34, d: 0.2, lit: 3 }); net(H, hi, y0, y1, n, { glass: G, dull: true, wall: C, b: 0.34, d: 0.2, lit: 3 });
  // Between two piers: rooms with windows, then the open balconies.
  for (const s of [1.7, 29.7]) H.bar(f, s - 0.9, s + 0.9, y0, y1, 1.35, C, M.CONCRETE, 0.05, 'tb');
  if (!H.far) for (const [a, b] of [[2.8, 13.6], [30.8, 42.4]]) for (let i = 0; i < 4; i++) { const s = a + ((i + 0.5) * (b - a)) / 4; H.bar(f, s - 0.55, s + 0.55, y0, y1, 0.3, 0xcfc9b3, M.CONCRETE, 0.05, 'tb'); }
  for (const [a, b] of [[2.8, 13.6], [30.8, 42.4]]) decks(H, f, a, b, y0 + h, h, n - 1, 0.75, C, 0x6a6a62, 0.85); for (const [a, b] of [[13.6, 28.6], [42.4, 45.6]]) decks(H, f, a, b, y0 + h, h, n - 1, 1.5, C, 0x23272a);
  decks(H, lo, 0, lo.l, y0 + h, h, n - 1, 2.6, C, 0x23272a); decks(H, hi, 0, hi.l, y0 + h, h, n - 1, 2.6, C, 0x23272a);
  const top = H.edge([2052.4, 1745], [2051.4, 1685.3]); H.house(top, 0, top.l, -0.6, 26, 96.3, 98.8, C); H.panel(top, 1, top.l - 1, 98.8, 100.9, -1.1, G, M.GLASS); H.house(top, 0.6, top.l - 0.6, 0.6, 20, 100.7, 102.4, C);
}

/** 1240: a deep grid of tan concrete to the city, thin piers to the lake, brown brick between tan lines on the narrow sides. */
function n1240(H: High) {
  const y0 = 12.2, y1 = 96.4, n = 30, C = 0xcdc0a6, B = 0x5b4740, R: P2[] = [[2027, 1643.1], [2027.2, 1666], [2046.4, 1665.7], [2046.2, 1642.8]];
  const [w, s, e, k] = H.edges(R), F = line(H, [[2046.4, 1665.7], [2046.2, 1661.5], [2050.6, 1661.4], [2050.4, 1652.2], [2046.2, 1652.3], [2046.1, 1642.8]]);
  if (H.far) { H.panel(s, 0, s.l, y0, y1, 0.3, 0x77675c); H.panel(k, 0, k.l, y0, y1, 0.3, 0x77675c); H.panel(e, 0, e.l, y0, y1, 4.6, 0x8b8273); H.home(e, 3.4, y0, n, 2.8, 4.4, 0.25); return; }
  net(H, w, y0, y1, n, { glass: 0x24211f, dull: true, wall: C, b: 0.36, d: 0.55, p: 11, w: 0.34, pd: 0.6, lit: 2.1 });
  for (const q of [s, k]) { H.panel(q, 0, q.l, y0, y1, 0.06, B, M.BRICK); for (let f = 0; f <= n; f++) { const y = y0 + (f * (y1 - y0)) / n; H.panel(q, 0, q.l, y - 0.15, y + 0.15, 0.13, C, M.CONCRETE); } for (const t of [0.25, 0.32, 0.64, 1]) H.bar(q, q.l * t - 0.5, q.l * t, y0, y1, 0.2, C, M.CONCRETE, 0.05, 'tb'); H.bar(q, 0, 0.5, y0, y1, 0.2, C, M.CONCRETE, 0.05, 'tb'); }
  for (const q of F) net(H, q, y0, y1, n, { glass: 0x2b3135, dull: true, wall: C, b: 0.5, d: 0.16, p: Math.max(1, Math.round(q.l / 1.9)), w: 0.5, pd: 0.42, lit: 1.9 });
  H.cap([[2046, 1661.4], [2050.6, 1661.4], [2050.4, 1652.2], [2046, 1652.3]], y1, 0xa9a69e, M.CONCRETE); H.band([[2027, 1643.1], [2027.2, 1666], [2046.4, 1665.7], [2046.2, 1642.8]], y1 - 0.3, y1 + 1.1, 0.25, C, M.CONCRETE);
}

/** 1242: slender piers with arches at three heights, a crown between two dark lanterns at the corners. */
function n1242(H: High) {
  const e = H.edge([2045.4, 1640.1], [2042.1, 1621.8]), C = 0xcdbf9f, R: P2[] = [[2016.2, 1622.3], [2016.5, 1640.5], [2045.4, 1640.1], [2042.1, 1621.8]], L = e.l;
  H.band(R, 12.4, 13, 0.3, C); H.band(R, 63.6, 64.2, 0.3, C); H.band(R, 80.6, 81.2, 0.3, C); H.band(R, 88.8, 89.9, 0.45, C);
  const g = H.edge([2016.5, 1640.5], [2045.4, 1640.1]);
  for (const [q, at] of [[e, [0.35, 3.4, 7.3, 11.2, 15.1, L - 0.35]], [g, [22, 25.5, 28.6]]] as [Edge, number[]][]) {
    for (const s of at) H.bar(q, s - 0.35, s + 0.35, 13, 88.8, 0.3, C, M.STONE, 0, 'tb');
    for (let i = 0; i < at.length - 1; i++) { const s = (at[i] + at[i + 1]) / 2, w = Math.min(1.35, (at[i + 1] - at[i]) / 2 - 0.45); for (const [y, f] of [[8, 0], [13.4, 15], [64.6, 4]]) { arched(H, q, s, w, y, f ? y + f * 3.1 + 1.9 : 11.6, 0.1, DARK, C, 0.25); if (!H.far) for (let j = 1; j <= f; j++) H.panel(q, s - w, s + w, y + j * 3.1 - 1.1, y + j * 3.1, 0.16, 0xa99b80, M.STONE); } }
  }
  for (const s of [1.5, L - 1.5]) { const c = (a: number, d: number): P2 => [e.a[0] + e.u[0] * a - e.n[0] * d, e.a[1] + e.u[1] * a - e.n[1] * d], q = [c(s - 1.5, -0.6), c(s + 1.5, -0.6), c(s + 1.5, 2.6), c(s - 1.5, 2.6)]; H.hat(q, 82, 88.9, 0, C, M.STONE); H.hat(H.inset(q, 0.15), 88.9, 91.6, 0, 0x39423f, M.STEEL); H.hat(H.inset(q, -0.25), 91.6, 94.4, 1.45, 0x39423f, M.STEEL); }
}

/** 1300: pale glass, two stacks of white balconies that swing out, blank white end walls. */
function n1300(H: High) {
  const y0 = 10.3, y1 = 121, n = 39, h = (y1 - y0) / n, W = 0xe9ebe7, G = 0x54686d, f = H.edge([2024.7, 1553.2], [2024.5, 1519]), a = H.edge([2023, 1560.1], [2023, 1553.2]), b = H.edge([2022.5, 1519], [2022.2, 1511.6]), s = H.edge([2006.8, 1560.3], [2023, 1560.1]), k = H.edge([2022.1, 1511.6], [2005.2, 1511.9]);
  plain(H, part(H, s, 0, s.l - 2.9), y0, y1, n, W, 0xcfd2ce); plain(H, part(H, k, 2.9, k.l), y0, y1, n, W, 0xcfd2ce); net(H, part(H, s, s.l - 2.9, s.l), y0, y1, n, { glass: G, wall: W, b: 0.5, p: 2, w: 0.36, lit: 1.5 }); net(H, part(H, k, 0, 2.9), y0, y1, n, { glass: G, wall: W, b: 0.5, p: 2, w: 0.36, lit: 1.5 });
  if (H.far) { H.panel(f, 0, f.l, y0, y1, 0.3, 0xb4bebd); for (const [c, d] of [[1, 14.2], [20, 33.2]]) H.bar(f, c, d, y0, y1, 1.2, 0xced4d1, 0, 0, 'b'); H.home(f, 4, y0, n, h, 0.9, 0.25); return; }
  for (const e of [a, b]) net(H, e, y0, y1, n, { glass: G, wall: W, b: 0.5, p: 3, w: 0.36, lit: 2.3 });
  net(H, f, y0, y1, n, { glass: G, wall: W, b: 0.42, d: 0.16, p: 14, w: 0.3, lit: 2.4 }); for (const e of [H.edge([2023, 1553.2], [2024.7, 1553.2]), H.edge([2024.5, 1519], [2022.5, 1519])]) H.panel(e, 0, e.l, y0, y1, 0.03, W, M.CONCRETE);
  for (const c of [14.4, 17, 19.8]) H.bar(f, c - 0.35, c + 0.35, y0, y1, 0.4, W, M.CONCRETE, 0.05, 'tb');
  bows(H, f, 0.6, 14, y0 + h, h, n - 1, 1.9, 0.5, W, 0xbfcaca); bows(H, f, 20.2, 33.6, y0 + h, h, n - 1, 1.9, 0.5, W, 0xbfcaca);
  H.bar(f, 0.3, f.l, y1 - 0.5, y1 + 0.7, 0.35, W, M.CONCRETE); H.house(f, 20, 27.5, 3, 12, y1, 126.6, W); H.house(f, 3, 11, 2, 9, y1, 124, W);
}

/** 1418: a blank white slab with green glass and white slabs around its narrow end. */
function n1418(H: High) {
  const y0 = 8, y1 = 90.3, n = 29, W = 0xe6e9de, G = 0x3a5654, F = line(H, [[1964.5, 1299.1], [1969.6, 1299.1], [1970.8, 1296.1], [1970.7, 1292.9], [1967.2, 1290.9], [1964.8, 1287.7], [1961, 1287.8]]);
  plain(H, H.edge([1945, 1299.4], [1964.5, 1299.1]), y0, y1, n, W, 0xd3d7cb); plain(H, H.edge([1957, 1286.3], [1944.8, 1286.5]), y0, y1, n, W, 0xd3d7cb);
  for (const e of F) { if (H.far) H.panel(e, 0, e.l, y0, y1, 0.3, 0x7b908a); net(H, e, y0, y1, n, { glass: G, wall: W, b: 0.72, d: 0.4, lit: 2.5 }); } H.band([[1945, 1286.4], [1945, 1299.4], [1969.6, 1299.1], [1970.8, 1296.1], [1970.7, 1292.9], [1964.8, 1287.7]], y1, y1 + 0.9, 0.2, 0x7fa399, M.STEEL);
}

/** 1420: a steep blue slate roof between two stone gables. 1430: a stone gable over the top floors. */
function n1420(H: High) {
  const e = H.edge([1965.8, 1284.5], [1961, 1260.1]), q = H.edge([1961.4, 1276], [1961, 1260.2]), S = H.S, L = q.l, y = 69.4, P = (s: number, d: number, h: number) => H.on(q, s, -d, h), C = 0xc7bfae;
  H.hat([[1927.4, 1261.5], [1929, 1280], [1961.4, 1280], [1961, 1260.1]], y, y + 7.6, 3.4, SLATE, M.SHINGLE, 0x7a8087); H.band([[1927.4, 1261.5], [1929, 1281.4], [1961.6, 1281.2], [1961.1, 1260.1]], y - 0.8, y + 0.4, 0.35, C);
  for (const s of [2.4, L - 2.4]) { S.quad(P(s - 2.2, -0.2, y - 5), P(s + 2.2, -0.2, y - 5), P(s + 2.2, -0.2, y + 2.6), P(s - 2.2, -0.2, y + 2.6), C, M.STONE); S.tri(P(s - 2.2, -0.2, y + 2.6), P(s + 2.2, -0.2, y + 2.6), P(s, -0.2, y + 6.6), C, M.STONE); S.quad(P(s + 2.2, -0.2, y + 2.6), P(s + 2.2, 3.5, y + 2.6), P(s, 3.5, y + 6.6), P(s, -0.2, y + 6.6), SLATE, M.SHINGLE); S.quad(P(s - 2.2, 3.5, y + 2.6), P(s - 2.2, -0.2, y + 2.6), P(s, -0.2, y + 6.6), P(s, 3.5, y + 6.6), SLATE, M.SHINGLE); H.bar(q, s - 2.2, s - 1.9, y - 5, y + 3.4, 0.45, C, M.STONE, 0.2); H.bar(q, s + 1.9, s + 2.2, y - 5, y + 3.4, 0.45, C, M.STONE, 0.2); for (const t of [-0.75, 0.75]) H.panel(q, s + t - 0.5, s + t + 0.5, y - 3.8, y + 1.6, 0.24, DARK, M.GLASS); }
  H.bar(e, 0, 8, 65, 66, 0.4, C, M.STONE);
  const g = H.edge([1964.2, 1259.9], [1964.1, 1247.1]), m = g.l / 2, Q = (s: number, d: number, h: number) => H.on(g, s, d, h), T = 0xcabd9f;
  S.tri(Q(1.2, 0.15, 88.8), Q(g.l - 1.2, 0.15, 88.8), Q(m, 0.15, 93.4), T, M.STONE); S.quad(Q(g.l - 1.2, 0.15, 88.8), Q(g.l - 1.2, -6, 88.8), Q(m, -6, 93.4), Q(m, 0.15, 93.4), 0x7d7468, M.SHINGLE); S.quad(Q(1.2, -6, 88.8), Q(1.2, 0.15, 88.8), Q(m, 0.15, 93.4), Q(m, -6, 93.4), 0x7d7468, M.SHINGLE); S.tri(Q(g.l - 1.2, -6, 88.8), Q(1.2, -6, 88.8), Q(m, -6, 93.4), T, M.STONE);
  for (const s of [0.7, g.l - 0.7]) H.bar(g, s - 0.7, s + 0.7, 80, 90.2, 0.35, T, M.STONE, -1); for (const y of [80, 84.6, 88.4]) H.bar(g, 0, g.l, y, y + 0.6, 0.25, T, M.STONE); arched(H, g, m, 1.1, 88.9, 91.4, 0.2, DARK, T);
}

/** 1440: charcoal, a white strip under every window towards the lake. */
function n1440(H: High) {
  const y0 = 13.4, y1 = 100.8, n = 31, h = (y1 - y0) / n, B = 0x3d424a, F = [H.edge([1961.4, 1241.9], [1960.9, 1229.4]), H.edge([1959.5, 1229.6], [1958.6, 1209.9]), H.edge([1957.9, 1210.1], [1957.4, 1198.5])];
  if (H.far) return;
  for (const e of F) { const c = Math.max(1, Math.round(e.l / 3.9)), w = e.l / c; net(H, e, y0, y1, n, { glass: 0x20272e, dull: true, wall: B, b: 0.5, p: c, w: 0.5, lit: w }); for (let f = 0; f < n; f++) for (let i = 0; i < c; i++) H.bar(e, i * w + 0.35, (i + 1) * w - 0.35, y0 + f * h + 0.2, y0 + f * h + 1.1, 0.5, 0xe6eaeb, M.CONCRETE, 0.05, 'lr'); }
  H.band([[1935.6, 1198.7], [1937, 1242.5], [1961.4, 1241.9], [1957.4, 1198.5]], y1 - 0.4, y1 + 0.5, 0.25, B, M.STEEL);
}

/** 1500: arched openings under the roof at the corners, little turrets, bands of limestone. */
function n1500(H: High) {
  const C = 0xe2d6bc, F = [H.edge([1950.4, 1153.6], [1950.3, 1145.6]), H.edge([1948.1, 1136.2], [1947.9, 1129.4]), H.edge([1949.5, 1117.5], [1949.4, 1110.4])], s = H.edge([1932.7, 1154], [1950.4, 1153.6]), R: P2[] = [[1916.6, 1139.4], [1916.9, 1154.4], [1950.4, 1153.6], [1948.2, 1136.2], [1947.5, 1117.8], [1949.4, 1110.4], [1947.2, 1105.5], [1932.2, 1105.4], [1932.3, 1109.7], [1920.4, 1116.9]];
  H.band(R, 14.2, 14.9, 0.35, C); H.band(R, 79.4, 80, 0.3, C); H.band(R, 85.4, 86.4, 0.4, C);
  for (const e of [F[0], F[2], part(H, s, s.l - 7.5, s.l), part(H, s, 1, 8.5)]) {
    H.bar(e, 0, e.l, 86.2, 94, 0.18, C, M.STONE, -0.4); for (const t of [0.2, 0.5, 0.8]) arched(H, e, e.l * t, e.l * 0.115, 87.2, 92.4, 0.2, 0x20272b, 0xefe5cf, 0.22);
    for (const t of [0.4, e.l - 0.4]) { H.bar(e, t - 0.4, t + 0.4, 80, 95.4, 0.4, C, M.STONE, -0.4); if (!H.far) H.hat(line(H, [H2(e, t - 0.45, 0.45), H2(e, t + 0.45, 0.45), H2(e, t + 0.45, -0.45), H2(e, t - 0.45, -0.45), H2(e, t - 0.45, 0.45)]).map((q) => q.a), 95.4, 96.8, 0.42, C, M.STONE); }
  }
}
const H2 = (e: Edge, s: number, d: number): P2 => [e.a[0] + e.u[0] * s + e.n[0] * d, e.a[1] + e.u[1] * s + e.n[1] * d];

/** 1540: a steep grey roof with stone dormers on the front half, limestone piers up the brick. */
function n1540(H: High) {
  const R: P2[] = [[1932, 1026.6], [1932.6, 1049.5], [1947.1, 1049.2], [1946.5, 1026.4]], y = 57.5, C = 0xcfc3ad, E = H.edges(R), G = 0x7d868a, big = [[1932, 1031], [1932.6, 1045.9], [1947, 1045.7], [1946.6, 1029]] as P2[];
  H.band(R, y - 0.7, y + 0.5, 0.35, C); H.hat(H.inset(big, 0.4), y + 0.4, 67.4, 4.2, G, M.SHINGLE); H.hat(H.inset(big, 4.4), 67.2, 70.2, 0.5, C, M.STONE); H.hat(H.inset(big, 4), 70.2, 73.4, 2.6, G, M.SHINGLE);
  for (const [i, at] of [[2, [6, 11.5, 17]], [1, [4, 10.5]], [3, [5, 10.5]]] as [number, number[]][]) for (const s of at) H.dormer(E[i], s, 2.4, y + 0.5, y + 4.6, i === 2 ? -0.3 : -3.4, 3, { stone: C, roof: G });
  for (const [i, k] of [[2, 6], [1, 4]]) for (let j = 0; j <= k; j++) { const s = 0.4 + (j * (E[i].l - 0.8)) / k; H.bar(E[i], s - 0.3, s + 0.3, 14, y - 0.7, 0.22, C, M.STONE, 0, 'tb'); } for (const y of [13.4, 52]) H.band(R, y, y + 0.6, 0.28, C);
  for (const [i, s] of [[2, 1.2], [2, 21.6]]) H.house(E[i], s - 0.8, s + 0.8, 1.5, 3, y, 68.6, 0x85695d, M.BRICK);
}

/** 1550: a dark glass storey on the roof under a thin black slab. */
function n1550(H: High) {
  const R: P2[] = [[1906, 984.6], [1906, 998.8], [1945.9, 998.7], [1945.4, 984.2]], r: P2[] = [[1905, 983.6], [1905, 999.8], [1947, 999.7], [1946.4, 983.2]];
  for (const e of H.edges(R)) { H.panel(e, 0, e.l, 103.4, 107.6, 0.12, 0x56636d, M.GLASS); if (!H.far) for (let s = 1.5; s < e.l; s += 3) H.bar(e, s - 0.06, s + 0.06, 103.4, 107.6, 0.2, 0x2f363b, 0, 0.12, 'tb'); } H.hat(r, 107.6, 108.2, 0, 0x2a3035, M.STEEL, 0x8b8f90); H.band(R, 103, 103.5, 0.3, 0xc4c8c8, M.CONCRETE);
}

/** 1555 N Astor: blue grey glass behind white lines, white on top, a white house on the roof. */
function a1555(H: High) {
  const R: P2[] = [[1867.5, 983.6], [1868.1, 1008.9], [1891.4, 1008.4], [1890.8, 983.1]], W = 0xe6e8e4, y1 = 121.4;
  for (const e of H.edges(R)) { net(H, e, 11, y1, 40, { glass: 0x3b4c5a, wall: 0xb9c2c6, b: 0.4, d: 0.14, p: 9, w: 0.36, pd: 0.34, post: W, lit: 2.6 }); if (H.far) { H.panel(e, 0, e.l, 11, y1, 0.3, 0x8296a2); H.home(e, 4, 11, 40, 2.76, 0.2, 0.25); } }
  H.band(R, y1, 123.6, 0.4, W, M.CONCRETE); const e = H.edges(R)[2]; H.house(e, 5, 20, 5, 17, 123, 129.5, W);
}

/** The Carlyle, 1040: grey brown concrete, round glass bays at the ends, balconies between ribs, and a wide arched window under the roof. */
function carlyle(H: High) {
  const P: P2[] = [[2110.7, 2027], [2112.6, 2016.4], [2112.7, 2002], [2111.3, 1991.8], [2107.5, 1978.8], [2103.4, 1969]], T = [0], C = 0x8f8a7a, D = 0x7d7869, L = 0xc3c0b2, y0 = 10, y1 = 112.5, n = 36, h = (y1 - y0) / n; for (let i = 1; i < P.length; i++) T.push(T[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const at = (t: number): P2 => { let i = 1; while (i < P.length - 1 && T[i] < t) i++; const k = (t - T[i - 1]) / (T[i] - T[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; }, end = T[T.length - 1], go = (a: number, b: number) => H.edge(at(a), at(b));
  // All of it is alike on both sides of the middle: a bay, balconies, a rib between small windows, and the broad middle.
  for (const m of [0, 1]) {
    const z = (a: number, b: number) => m ? go(end - b, end - a) : go(a, b), A = z(0, 1.1), B = z(1.1, 5.7), c = z(5.7, 11.8), F = z(11.8, 17.6), corner = z(5.4, 6);
    H.bar(A, 0, A.l, y0, 114.6, 0.35, C, M.CONCRETE, -0.6); H.bar(B, 0, B.l, y1, 114.6, 0.35, C, M.CONCRETE, -0.6); H.bar(corner, 0, corner.l, y0, 114.6, 0.45, C, M.CONCRETE, -0.6);
    if (H.far) { H.panel(B, 0, B.l, y0, y1, 0.4, 0x8d9c9c); H.panel(c, 0, c.l, y0, y1, 0.4, 0x4a4b47); } else {
      for (let f = 0; f < n; f++) { const y = y0 + f * h, N = 4, q = (i: number, k = 0) => [0.1 + (i * (B.l - 0.2)) / N, 0.15 + 1.05 * Math.sin((Math.PI * i) / N) - k] as const; for (let i = 0; i < N; i++) { const [s, d] = q(i), [t, e] = q(i + 1); H.S.quad(H.on(B, s, d, y + 0.3), H.on(B, t, e, y + 0.3), H.on(B, t, e, y + h - 0.3), H.on(B, s, d, y + h - 0.3), High.lot(f, i >> 1, m) < 0.28 ? 0x55656a : 0x7d9296, High.lot(f, i >> 1, m) < 0.28 ? M.WINDOW : M.GLASS); H.S.quad(H.on(B, s, d + 0.05, y - 0.3), H.on(B, t, e + 0.05, y - 0.3), H.on(B, t, e + 0.05, y + 0.3), H.on(B, s, d + 0.05, y + 0.3), D, M.CONCRETE); } }
      H.panel(c, 0, c.l, y0, y1, 0.05, 0x1d2326, M.GLASS); H.home(c, 3, y0, n, h, 0.07, 0.25); bows(H, c, 0.1, c.l - 0.1, y0 + h, h, n - 1, 1.6, 0.6, L, 0x2b2f30, 1, 4);
    }
    H.bar(F, 0, F.l, y0, 115.8, 0.5, C, M.CONCRETE, -0.6); for (const s of [2.4, 3.5]) H.bar(F, s - 0.22, s + 0.22, y0, 117.5, 0.85, 0xa29d8c, M.CONCRETE, 0.5, 'b');
    if (!H.far) for (let f = 1; f < n; f++) for (const s of [0.95, F.l - 0.95]) H.panel(F, s - 0.55, s + 0.55, y0 + f * h + 0.7, y0 + f * h + 2.1, 0.54, High.lot(f, s, m) < 0.4 ? 0xa9bcc0 : 0x46545c, High.lot(f, s, m) < 0.3 ? M.WINDOW : M.GLASS);
    // The ribs open like a fan to carry the slab of the roof.
    for (let i = 0; i < 4; i++) H.bar(F, 2.95 - 0.8 - i * 0.55, 2.95 + 0.8 + i * 0.55, 117.5 + i * 0.6, 118.1 + i * 0.6, 0.7 + i * 0.28, 0xb1ac9b, M.CONCRETE, -0.6);
  }
  const a = 17.6, b = end - 17.6, K = 3;
  for (let i = 0; i < K; i++) { const e = go(a + ((b - a) * i) / K, a + ((b - a) * (i + 1)) / K); net(H, e, y0, y1 - 0.6, n, { glass: 0x35464b, wall: L, b: 0.3, d: 0.2, p: 3, w: 0.16, lit: 2.4, share: 0.35 }); if (H.far) H.panel(e, 0, e.l, y0, y1, 0.4, 0x59676a); decks(H, e, 0, e.l, y0 + h, h, n - 1, 1.25, L, 0x3a4144, 0.95); }
  // The arched window: stone under and over it, glass between.
  const N = 9, y = (t: number) => 117 + 2.4 * (1 - (2 * t - 1) ** 2); for (let i = 0; i < N; i++) { const e = go(a + ((b - a) * i) / N, a + ((b - a) * (i + 1)) / N), p = y(i / N), q = y((i + 1) / N), o = (s: number, d: number, k: number) => H.on(e, s, d, k); H.bar(e, 0, e.l, y1 - 0.6, 114.4, 0.5, C, M.CONCRETE, -0.6, 'lr'); H.S.quad(o(0, 0.3, 114.4), o(e.l, 0.3, 114.4), o(e.l, 0.3, q), o(0, 0.3, p), 0x8fa9ad, M.GLASS); H.S.quad(o(0, 0.5, p), o(e.l, 0.5, q), o(e.l, 0.5, 120.4), o(0, 0.5, 120.4), C, M.CONCRETE); H.S.quad(o(0, 0.3, p), o(e.l, 0.3, q), o(e.l, 0.5, q), o(0, 0.5, p), C, M.CONCRETE, true); if (!H.far) H.bar(e, -0.07, 0.07, 114.4, p, 0.4, 0x4b524f, 0, 0.3, 'tb'); }
  const top = go(11.8, end - 11.8); H.house(top, 0, top.l, -1.7, 1.2, 119.9, 121.2, 0xb1ac9b); H.house(top, 0.8, top.l - 0.8, 0.2, 9, 117, 121, C);
  const s = H.edge([2088.7, 2027.4], [2110.5, 2026.9]), k = H.edge([2102.9, 1969.1], [2081.6, 1974.6]); for (const e of [s, k]) { plain(H, e, y0, y1, n, C, D); H.bar(e, 0, e.l, y1, 114.6, 0.12, C, M.CONCRETE, -0.4); }
}

/** 1110 and 1100, two slabs of white squares. 1110: finer, blank narrow sides, a row of dark openings under the roof. 1100: half a storey of window, half a storey of wall. */
function twins(H: High) {
  const W = 0xdfe4e0, V = 0xeceae1, a = H.edge([2086.2, 1920.2], [2085.8, 1896]), b = H.edge([2067.5, 1896.3], [2067.9, 1920.5]);
  for (const e of [a, b]) { net(H, e, 9.4, 111.6, 37, { glass: 0x43575c, wall: W, b: 0.62, d: 0.16, p: 22, w: 0.2, pd: 0.2, lit: 2.2 }); if (!H.far) for (let i = 0; i <= 11; i++) H.bar(e, Math.max(0, (i * e.l) / 11 - 0.2), Math.min(e.l, (i * e.l) / 11 + 0.2), 9.4, 111.6, 0.3, W, M.CONCRETE, 0.05, 'tb'); H.bar(e, 0, e.l, 111.6, 115.4, 0.3, W, M.CONCRETE, -0.3); if (!H.far) for (let i = 2; i < 9; i++) H.panel(e, (i * e.l) / 11 + 0.3, ((i + 1) * e.l) / 11 - 0.3, 111.4, 114, 0.34, 0x20272a, M.GLASS); }
  for (const e of [H.edge([2067.9, 1920.5], [2086.2, 1920.2]), H.edge([2085.8, 1896], [2067.5, 1896.3])]) plain(H, e, 9.4, 115.4, 37, 0xd3d8d3, 0xbec4bf);
  const R: P2[] = [[2050.4, 1923.6], [2050.7, 1939], [2078.7, 1938.6], [2078.4, 1923]];
  H.edges(R).forEach((e, i) => { net(H, e, 12.9, 118.4, 36, { glass: 0x33393d, dull: true, wall: V, b: 1.32, d: 0.16, p: i % 2 ? 16 : 8, w: 0.46, pd: 0.2, lit: 1.9 }); H.bar(e, 0, e.l, 118.4, 121.4, 0.22, V, M.CONCRETE, -0.3); });
  const e = H.edges(R)[2]; H.house(e, 1.5, e.l - 1.5, 3, 20, 120.8, 123.6, 0x4d5557, M.GLASS); H.house(e, 1, e.l - 1, 2.4, 20.6, 123.6, 125, 0xd9d6cc);
}

/** Windows in frames of stone, a column of them `w` wide: posts beside them and a strip under each. */
export function stack(H: High, e: Edge, s: number, w: number, y0: number, y1: number, n: number, k: number, h: number, d = 0.2, glass = 0x333b41) {
  const v = (y1 - y0) / n; H.bar(e, s - w / 2, s + w / 2, y0, y1, d, h, M.STONE, 0, 'b'); if (H.far) return; const c = (w - 0.35) / k;
  for (let f = 0; f < n; f++) for (let i = 0; i < k; i++) { const a = s - w / 2 + 0.35 + i * c; H.panel(e, a, a + c - 0.35, y0 + f * v + 1, y0 + (f + 1) * v - 0.35, d + 0.04, glass, High.lot(f, i, s) < 0.35 ? M.WINDOW : M.GLASS); }
}
/** 1120: brown red brick between columns of stone windows, over it a green copper roof with brick gables and four chimneys. 1130: ten floors of red brick with two stone bays on each side. */
function n1120(H: High) {
  const B = 0x664c45, C = 0xb3a898, y = 62, R: P2[] = [[2040.8, 1873.8], [2041, 1887.4], [2071.1, 1887], [2071.2, 1893.3], [2085.2, 1892.9], [2080.3, 1873.5]], e = H.edge([2085.2, 1892.9], [2080.3, 1873.5]), g = H.edge([2080.3, 1873.5], [2060, 1873.7]), s = H.edge([2071.2, 1893.3], [2085.2, 1892.9]), { S } = H;
  H.band(R, y - 0.6, y + 0.9, 0.3, C); H.band(R, 14.4, 15, 0.3, C); H.band(R, 50.4, 51, 0.3, C); H.hat([[2048, 1874.6], [2048, 1886.6], [2082.6, 1890.6], [2079, 1874.4]], y + 0.4, 69.6, 4.4, COPPER, M.STEEL, COPPER, M.STEEL);
  stack(H, e, 3, 3.6, 15, 50.4, 11, 3, C); stack(H, e, e.l - 3, 3.6, 15, 50.4, 11, 3, C); stack(H, g, 3, 3.6, 15, 50.4, 11, 3, C); stack(H, s, 11.2, 3.6, 15, 50.4, 11, 3, C); for (const t of [7.5, 10, 12.5]) stack(H, e, t, 1.9, 51, y - 0.8, 3, 2, C);
  // Gables: one at each end of the front, a small one with a shield between them, and one on the north side.
  const gable = (q: Edge, c: number, w: number, h: number) => { const o = (t: number, d: number, k: number) => H.on(q, t, d, k), a = c - w / 2, b = c + w / 2, m = y + h * 0.5; S.quad(o(a, 0.25, y), o(b, 0.25, y), o(b, 0.25, m), o(a, 0.25, m), B, M.BRICK); S.tri(o(a, 0.25, m), o(b, 0.25, m), o(c, 0.25, y + h), B, M.BRICK); S.quad(o(b, 0.25, y), o(b, -4, y), o(b, -4, m), o(b, 0.25, m), B, M.BRICK); S.quad(o(a, -4, y), o(a, 0.25, y), o(a, 0.25, m), o(a, -4, m), B, M.BRICK); S.quad(o(b, 0.25, m), o(b, -4, m), o(c, -4, y + h), o(c, 0.25, y + h), COPPER, M.STEEL); S.quad(o(a, -4, m), o(a, 0.25, m), o(c, 0.25, y + h), o(c, -4, y + h), COPPER, M.STEEL); H.panel(q, c - 0.8, c + 0.8, y + 1.3, y + h * 0.55, 0.3, C, M.STONE); H.panel(q, c - 0.55, c + 0.55, y + 1.6, y + h * 0.5, 0.35, DARK, M.GLASS); };
  gable(e, 3.4, 5.2, 7.6); gable(e, e.l - 3.4, 5.2, 7.6); gable(e, e.l / 2, 3.4, 5); gable(g, 5, 5.2, 7.6); for (const [q, t] of [[e, 0.9], [e, e.l - 0.9], [g, 10], [s, 1.4]] as [Edge, number][]) H.house(q, t - 0.75, t + 0.75, 0.5, 2, y, 72.4, B, M.BRICK);
  const T = H.edge([2070.9, 1843.4], [2070.7, 1836]), U = H.edge([2030.7, 1849.8], [2071.7, 1848.8]), N = H.edge([2069.8, 1834.4], [2054.7, 1834.9]), D = 0xc2b7a6, F = [[2030.3, 1838.1], [2030.7, 1849.8], [2071.7, 1848.8], [2072.7, 1847.7], [2072.9, 1845], [2070.9, 1843.4], [2070.7, 1836], [2069.8, 1834.4], [2054.7, 1834.9], [2054.7, 1837.4]] as P2[];
  for (const [q, l] of [[T, [3.7]], [U, [24, 35]], [N, [3.4, 11.4]]] as [Edge, number[]][]) for (const t of l) { stack(H, q, t, 3.8, 9, 31, 7, 3, D, 0.75, 0x363f45); H.bar(q, t - 1.9, t + 1.9, 31, 31.7, 0.9, D, M.STONE); } H.band(F, 31.8, 32.4, 0.25, D); H.band(F, 8.2, 8.8, 0.25, D);
  if (!H.far) for (const q of H.edges(F)) if (q.l > 5) for (let t = 0.7; t < q.l; t += 1.8) H.bar(q, t - 0.45, t + 0.45, 37, 37.9, 0.08, 0x9a5a50, M.BRICK, -0.3);
}

/** 1000: every floor of the slender tower has a white slab all along the lake side, squares of white on the others; under it a broad foot of the same, and an open storey between them. */
function n1000(H: High) {
  const W = 0xe8e6de, G = 0x262c30, E: P2[] = [[2098.4, 2091.2], [2098.9, 2118.9], [2124.6, 2118.2], [2124.2, 2090.8]], [w, s, e, k] = H.edges(E);
  net(H, e, 35, 164.6, 46, { glass: G, wall: W, b: 0.5, d: 1.05, lit: 3.2, share: 0.35 }); if (!H.far) for (let i = 0; i <= 5; i++) H.bar(e, Math.max(0, (i * e.l) / 5 - 0.35), Math.min(e.l, (i * e.l) / 5 + 0.35), 9, 164.6, 0.8, W, M.CONCRETE, 0.05, 'tb');
  for (const q of [s, k, w]) net(H, q, 35, 164.6, 46, { glass: 0x3a4246, dull: true, wall: W, b: 0.95, d: 0.16, p: 9, w: 0.7, pd: 0.22, lit: 2.8 }); if (H.far) { H.panel(e, 0, e.l, 35, 164.6, 0.3, 0xb6b6b0); H.home(e, 4, 35, 46, 2.8, 0.2, 0.25); }
  for (const q of [e, s, k]) { H.panel(q, 0, q.l, 29.3, 35, 0.06, G, M.GLASS); if (!H.far) { for (let t = 0.6; t < q.l; t += 1.5) H.bar(q, t - 0.08, t + 0.08, 29.3, 35, 0.3, 0x9da09c, 0, 0.05, 'tb'); H.bar(q, 0, q.l, 28.4, 29.4, 0.5, W, M.CONCRETE); } } H.band(E, 164.6, 167.4, 0.3, W, M.CONCRETE);
  const f = H.edge([2082.9, 2119.3], [2124.6, 2118.2]), b = H.edge([2124.2, 2090.8], [2082.5, 2091.5]), F = H.edge([2124.6, 2118.2], [2124.2, 2090.8]); net(H, F, 9, 28.6, 6, { glass: G, wall: W, b: 0.55, d: 1.05, lit: 3.2 }); for (const q of [f, b]) net(H, q, 9, 28.6, 6, { glass: G, wall: W, b: 1, d: 0.2, p: 12, w: 0.6, pd: 0.26, lit: 3 });
  if (!H.far) for (const q of [F, f]) { H.panel(q, 0, q.l, 4.3, 8.7, 0.05, 0x23292c, M.GLASS); for (let i = 0, c = Math.round(q.l / 5.5); i <= c; i++) { const t = Math.min(q.l - 0.4, Math.max(0.4, (i * q.l) / c)); H.bar(q, t - 0.4, t + 0.4, 4.2, 9, 0.7, W, M.CONCRETE, 0.05, 'tb'); } }
}
/** 1010: warm grey panels, a wide strip of blue green glass on every floor towards the lake, on dark posts over the street; beside it a wall of sea green brick with a figure of bronze strips. */
function n1010(H: High) {
  const C = 0xc9c1b6, e = H.edge([2123.9, 2077.6], [2123.3, 2059.2]), k = H.edge([2123.3, 2059.2], [2083, 2059.8]), h = 2.78, n = 21, y0 = 9.5;
  for (const [q, a, b] of [[e, 1.9, e.l - 1.9], [k, 19, 38]] as [Edge, number, number][]) { H.bar(q, 0, q.l, y0, 71.6, 0.1, C, M.CONCRETE, 0, 'b'); for (let f = 0; f < n; f++) { const y = y0 + 0.75 + f * h; H.panel(q, a, b, y, y + 1.6, 0.15, 0x7fb0b4, M.GLASS); if (!H.far) { for (let i = 0, c = Math.round((b - a) / 2.4); i < c; i++) if (High.lot(i, f, a) < 0.35) H.panel(q, a + ((i + 0.05) * (b - a)) / c, a + ((i + 0.95) * (b - a)) / c, y + 0.05, y + 1.55, 0.17, 0x5d7c82, M.WINDOW); for (let i = 1, c = Math.round((b - a) / 2.4); i < c; i++) H.panel(q, a + (i * (b - a)) / c - 0.05, a + (i * (b - a)) / c + 0.05, y, y + 1.6, 0.18, 0xd4d6d2); } } }
  if (H.far) return; for (const s of [5, 10.6]) decks(H, k, s, s + 4.8, y0 + h, h, n - 1, 1.5, 0xd9d3c8, 0xbdb8ad); for (let f = 1; f < n; f++) for (const s of [5, 10.6]) H.panel(k, s + 0.3, s + 4.5, y0 + f * h + 0.1, y0 + f * h + 2.3, 0.14, 0x4f676b, M.GLASS);
  for (const q of [e, k]) { H.panel(q, 0, q.l, 4.4, y0, 0.05, 0x20262a, M.GLASS); for (let i = 0, c = Math.round(q.l / 6); i <= c; i++) { const t = Math.min(q.l - 0.35, Math.max(0.35, (i * q.l) / c)); H.bar(q, t - 0.35, t + 0.35, 4.3, y0, 0.6, 0x3a3734, M.STONE, 0.05, 'tb'); } }
  const g = H.edge([2119.6, 2091.1], [2119.4, 2077.7]); H.bar(g, 0, g.l, 4.4, 12.8, 0.12, 0x71877b, M.BRICK, 0, 'b'); let s = 5.2; for (let i = 0; i < 11; i++) { const y = 5.6 + i * 0.58, a = High.lot(i, 3, 1) * 1.5, w = 0.7 + High.lot(i, 7, 2) * 1.1; H.bar(g, s + a - w / 2, s + a + w / 2, y, y + 0.13, 0.4, 0x8fb0a2, M.STEEL, 0.26); H.bar(g, s + a - 0.06, s + a + 0.06, y - 0.35, y + 0.55, 0.34, 0x8fb0a2, M.STEEL, 0.22); }
}

/** The front row on Lake Shore Drive from Oak Street to North Avenue, after photos from the lakefront of autumn 2025: what is laid over the mapped walls, see world/book/goldcoast.ts for these. */
export function drive(g: Game) {
  const S = new Shape(), far = new Standins(g, S), put = (id: string, x: number, z: number, ...f: ((H: High) => void)[]) => far.add(id, x, z, [x, z, 1, 1e4, 1e4], (s) => { const H = new High(s); for (const q of f) q(H); }, (k: Kit) => { k.cast = 260; const H = new High(k); for (const q of f) q(H); });
  put('gc-d1000', 2105, 2090, n1000, n1010);
  put('gc-d1040', 2100, 1998, carlyle);
  put('gc-d1100', 2070, 1917, twins);
  put('gc-d1120', 2062, 1868, n1120);
  put('gc-d1150', 2050, 1809, n1150);
  put('gc-d1200', 2036, 1756, n1200);
  put('gc-d1212', 2040, 1715, n1212);
  put('gc-d1240', 2035, 1645, n1240, n1242);
  put('gc-d1300', 2010, 1536, n1300);
  put('gc-d1418', 1955, 1275, n1418, n1420);
  put('gc-d1440', 1950, 1220, n1440);
  put('gc-d1500', 1935, 1130, n1500);
  put('gc-d1540', 1930, 1020, n1540, n1550);
  put('gc-a1555', 1880, 996, a1555);
  const m = far.mesh(); m.name = 'the Drive, from afar'; g.stage.scene.add(m);
}
