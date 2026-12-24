import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { canopy } from '../exteriors/facade';
import { box, group, quarter, write, type Kit, type Place } from '../exteriors/kit';
import { stage, type XZ } from '../exteriors/roofs';
import { rectangle, to } from './southport-play';
import { balcony } from './southport-rows';
import { shop } from './southport-shops';
import { light, oriel, sides, type Look } from './southport-tied';

/** Roscoe Street west of Damen, house by house after photos of the 2000s and 2010s: shop fronts, cloths, a corner tower. The walls come from the pages of the book, the signs say what was sold there. */
const B = M.BRICK, CUT = M.CONCRETE, Q = Math.PI / 8, INK = 0x1d2023;
const sheet = (S: Shape, x: number, z0: number, z1: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
const word = (p: Place, t: string, w: number, h: number, x: number, y: number, z: number, fg: string, bg: string) => p.board(w, h, (c, W, H) => { box(c, 0, 0, W, H, bg); write(c, t, W / 2, H / 2, W * 0.88, H * 0.66, fg, { lit: true, font: 'Overpass, Arial, sans-serif' }); }, x, y, z, { px: 56, key: t });

/** 2000, at Damen: a round tower of white boards on a green hood, under a tall cone. */
const LEAF: Look = { body: 0xdfe0d8, line: 0x2f6b52, sash: 0x2f6b52, panel: 0xcfd2c9 };
const MILK: Look = { body: 0xe4e4dc, line: 0xcfcfc6, sash: 0xf2f1ea, panel: 0xd9d9d0 };
function cone(k: Kit) {
  shop(k, { a: [-2376.7, -2591.4], b: [-2371.6, -2591.4], top: 4.1, body: 0xb9ab8c, bar: INK, base: 1.2, bays: 'dw', band: [0xc9a24a, 0x2f6b52], sign: 'PUBLIC HOUSE', ink: '#e9c860', bg: '#24533f' });
  const p = shop(k, { a: [-2369.35, -2594.2], b: [-2369.75, -2608], top: 4.1, body: 0xb9ab8c, bar: INK, base: 1.2, bays: 'wdww', band: [0x2f6b52, 0x2f6b52] }), S = p.draw, [u, v] = to(p, [-2370.7, -2592.5]), r = 1.9, t = { turn: Q };
  stage(S, u, v, -0.4, 2.9, r - 0.1, r - 0.1, 8, 0xb9ab8c, B, t); stage(S, u, v, 2.8, 4.7, r + 0.35, r + 0.1, 8, 0x2f6b52, M.BOARDS, t); stage(S, u, v, 4.7, 10.9, r, r, 8, LEAF.body, M.BOARDS, t);
  sides(p, u, v, r, (D, w, i) => { for (const y of [4.9, 7.9]) light(D, w, y, y + 2.6, LEAF, i + y); D.box(0.06, 7.7, 0, 0.18, 0.12, w + 0.1, LEAF.line, 0, 'k'); });
  stage(S, u, v, 10.8, 11.15, r + 0.3, r + 0.3, 8, LEAF.line, 0, { turn: Q, cap: true }); stage(S, u, v, 11.15, 15.6, r + 0.2, 0.1, 8, 0x9a7468, M.SHINGLE, { turn: Q, cap: true }); stage(S, u, v, 15.5, 16, 0.16, 0.02, 8, 0x9a7468, 0, t);
  p.block(Array.from({ length: 8 }, (_, i): XZ => [u + Math.cos(Q + i * 2 * Q) * r, v + Math.sin(Q + i * 2 * Q) * r]), -0.5, 9.5);
}
/** The north side from 2022 to 2040. */
function north(k: Kit) {
  shop(k, { a: [-2442.8, -2590.35], b: [-2435.85, -2590.4], top: 4, body: 0x8f4a3b, bar: 0x2360a8, bays: 'dww', cloth: 0x2a6fc0, sign: 'THAI KITCHEN' });
  shop(k, { a: [-2499.4, -2589.4], b: [-2493.1, -2589.5], top: 3.9, body: 0xbf9455, bays: 'dwdw', cloth: 0xa82a2c, deep: 0.9 });
  // 2038: the oriel of white metal over the bakery, a small roof of shingles over its window.
  { const p = shop(k, { a: [-2492.2, -2589.6], b: [-2484.9, -2589.7], top: 3.6, body: 0x8a2f30, bar: 0xe9e6dd, base: 0.8, bays: 'wwd' }); oriel(p, [0, 0, 0], -1, 2.7, 0.9, 4.3, 7.2, 7.8, MILK); p.frame(); const S = p.draw; S.quad([1.1, 2.75, 3.2], [1.1, 2.75, -3.2], [0.05, 3.6, -3.2], [0.05, 3.6, 3.2], 0x6e6a66, M.SHINGLE); S.quad([0.05, 2.7, 3.2], [0.05, 2.7, -3.2], [1.1, 2.7, -3.2], [1.1, 2.7, 3.2], 0x4c4845, 0, true); for (const s of [1, -1]) S.quad([0.05, 2.7, s * 3.2], [1.1, 2.7, s * 3.2], [1.1, 2.76, s * 3.2], [0.05, 3.6, s * 3.2], 0x7d3a34, 0, true); word(p, 'BAKERY', 2.2, 0.62, 0.95, 3.2, -0.2, '#a83a30', '#efe9dc'); }
  // 2042 to 2044: three oriels of white boards, each under a pointed roof of brown shingles.
  { const p = k.wall(-2521.3, -2588.8, -2500.1, -2589.2); for (const z of [7.4, 0, -7.4]) { for (const y of [3.8, 7.1]) oriel(p, [0, 0, 0], z, 3, 1, y, y + 2.9, y + 3.3, { ...MILK, sash: 0x2a2c2e }); p.frame(); const S = p.draw, T: [number, number, number] = [0.3, 13.6, z], r: [number, number, number][] = [[-0.9, 10.4, z + 1.8], [0, 10.4, z + 1.8], [1.35, 10.4, z + 0.85], [1.35, 10.4, z - 0.85], [0, 10.4, z - 1.8], [-0.9, 10.4, z - 1.8]]; for (let i = 0; i < 6; i++) S.quad(r[i], r[(i + 1) % 6], T, T, 0x7a5140, M.SHINGLE, true); S.cyl(0.3, z, 13.5, 14.2, 0.05, 0.01, 5, 0x7a5140); } }
  // 2014: a wide bay of green boards on a base of rough stone, two pairs of windows, a round arch of scales under the gable.
  { const p = k.wall(-2417.7, -2590.5, -2413.7, -2590.7), S = p.draw, G = 0x5f8f68, W = 0xdfe3d2; S.box(0.05, 4.9, 0, 0.12, 6.4, 4.1, G, M.BOARDS, 'k'); for (const y of [1.7, 4.8, 8.05]) S.box(0.12, y, 0, 0.3, 0.16, 4.3, W, 0, 'k'); for (const y of [2.1, 5.2]) for (const z of [0.95, -0.95]) { sheet(S, 0.125, z - 0.8, z + 0.8, y, y + 2.4, W); sheet(S, 0.14, z - 0.68, z + 0.68, y + 0.12, y + 1.4, 0x33424b, M.WINDOW); sheet(S, 0.14, z - 0.68, z + 0.68, y + 1.5, y + 2.28, 0x33424b, M.GLASS); } }
}
/** The south side from 2011 to 2037: orange window frames, yellow window frames, the corner at Seeley on its iron column, the shoe shop. */
function south(k: Kit) {
  shop(k, { a: [-2398.8, -2566.6], b: [-2405.7, -2566.5], top: 3.9, body: 0x4b2f28, bar: 0xd9722e, base: 0.8, bays: 'dww', band: [0xd9722e, 0x3a2520] });
  shop(k, { a: [-2413.6, -2566.6], b: [-2420.3, -2566.5], top: 4, body: 0x7d2a26, bar: 0xe6c33c, base: 0.7, sill: 0xb0302c, bays: 'dww', sign: 'SANDWICHES', ink: '#8f2420', bg: '#f0ebdc', hang: ['SANDWICHES', '#8f2420', '#f0ebdc'] });
  shop(k, { a: [-2477.1, -2565.2], b: [-2483.7, -2565.2], top: 4, body: 0xa95a44, bays: 'dwd', cloth: 0x222325, sign: 'SHOES', ink: '#e8b04a' });
  // Seeley: white piers with dark glass between them, a corner of black metal over a door set back behind a green iron column.
  shop(k, { a: [-2434.95, -2566.3], b: [-2447.6, -2566.1], top: 4, body: 0xe4e2d8, bar: 0x24423a, base: 0.5, bays: 'wwwww', pier: 0.7, sign: 'COFFEE', bg: '#2a2622' });
  const p = shop(k, { a: [-2449.85, -2563.3], b: [-2449.55, -2552], top: 4, body: 0xe4e2d8, bar: 0x24423a, base: 0.5, bays: 'wwww', pier: 0.7 }), S = p.draw, [u, v] = to(p, [-2449.4, -2565.4]), r = 1.75, t = { turn: Q };
  stage(S, u, v, -0.5, 3.4, r - 0.05, r - 0.05, 8, 0x262c2e, 0, t); stage(S, u, v, 3.3, 4, r - 0.2, r + 0.15, 8, INK, 0, t); stage(S, u, v, 4, 4.8, r + 0.15, r + 0.15, 8, INK, 0, { turn: Q, cap: true });
  const [m, n] = to(p, [-2450.75, -2566.7]); S.cyl(m, n, -0.2, 0.5, 0.2, 0.17, 10, 0x2f6b52); S.cyl(m, n, 0.5, 3.4, 0.12, 0.12, 10, 0x2f6b52); S.cyl(m, n, 3.2, 3.6, 0.12, 0.28, 10, 0x2f6b52); p.post(m, n, 0.2, 0, 3.4);
}
/** 2039 to 2041: panels of deep red between bands of white and tall glass, over a dark ground floor. */
function panels(k: Kit) {
  for (const [a, b, o] of [[[-2483.7, -2561], [-2490.9, -2560.8], 0], [[-2491.5, -2565.2], [-2498.6, -2565.1], 1]] as [XZ, XZ, number][]) {
    const p = shop(k, { a, b, top: 3.7, body: 0x3a4146, base: 0.3, sill: 0, bays: 'wdw' }), S = p.draw, l = 7.1, X = 0.14; S.box(X / 2, 7.5, 0, X, 7.4, l, 0xdfe2e3, 0, 'k');
    for (const [z, w] of [[l / 2 - 0.8, 1.5], [-0.75, 1.5]]) { S.box(X, 7.5, z, 0.16, 7.36, w, 0x8e2c2a); for (let y = 4.4; y < 11; y += 0.6) sheet(S, X + 0.085, z - w / 2, z + w / 2, y, y + 0.03, 0x6d1f1f); }
    for (const z of [l / 2 - 2.8, -2.55]) for (const y of [4.3, 7.9]) { sheet(S, X + 0.02, z - 1, z + 1, y, y + 2.9, 0xf0f1f0); for (const s of [-0.5, 0.5]) for (const [y0, y1] of [[0.1, 0.8], [0.9, 2.8]]) sheet(S, X + 0.035, z + s - 0.44, z + s + 0.44, y + y0, y + y1, 0x33424b, (y + o) % 2 > 1 ? M.WINDOW : M.GLASS); }
  }
}
/** 2043: the low thrift shop, dark ribs of metal leaning over its windows. */
function thrift(k: Kit) {
  const p = shop(k, { a: [-2499.1, -2565], b: [-2513.4, -2564.6], top: 3.4, body: 0xc2ad78, bar: 0xc9c9c2, base: 0.9, sill: 0, bays: 'wwdwww' }), S = p.draw, l = 14.3;
  S.quad([0.75, 3.1, l / 2], [0.75, 3.1, -l / 2], [0.15, 4.9, -l / 2], [0.15, 4.9, l / 2], 0x3b3835); S.quad([0.1, 3.1, l / 2], [0.1, 3.1, -l / 2], [0.75, 3.1, -l / 2], [0.75, 3.1, l / 2], 0x2c2a28, 0, true); for (const s of [1, -1]) S.quad([0.1, 3.1, (s * l) / 2], [0.75, 3.1, (s * l) / 2], [0.15, 4.9, (s * l) / 2], [0.1, 4.9, (s * l) / 2], 0x3b3835, 0, true);
  for (let i = 0; i <= 36; i++) { const z = -l / 2 + (l * i) / 36; S.beam([0.77, 3.1, z], [0.17, 4.9, z], 0.035, 0x55514c); }
  S.beam([0.3, 4.6, -3], [2, 4.6, -3], 0.05, INK); for (const s of [1, -1]) p.board(1.5, 0.9, (c, W, H) => { box(c, 0, 0, W, H, '#f0e9d6'); write(c, 'THRIFT', W / 2, H * 0.5, W * 0.86, H * 0.5, '#c23a2c', { lit: true }); }, 1.2, 4.1, -3 + s * 0.04, { a: (-s * Math.PI) / 2, px: 64, key: 'thrift' });
}
/** 2108 to 2124: terraces behind square openings, three cloths; two doors in green and red; the long black cloth; the cleaner at the cut corner. */
function west(k: Kit) {
  { const p = shop(k, { a: [-2607.7, -2588.2], b: [-2593.8, -2588.3], top: 4, body: 0xa1704f, base: 0.9, sill: 0xe0dccf, bays: 'wwdwwd', pier: 0.9, band: [0xa1704f, 0xd6ccb4] }), S = p.draw, l = 13.9, RED = 0xa1704f;
    for (const y of [4.7, 8.2]) { sheet(S, 0.03, -l / 2 + 0.9, l / 2 - 0.9, y, y + 2.5, 0x2b2523); for (let i = 0; i < 4; i++) { const z = -l / 2 + 0.9 + ((l - 1.8) * (i + 0.5)) / 4; sheet(S, 0.045, z - 0.75, z + 0.75, y + 0.1, y + 2.1, 0x3a4a52, i % 2 ? M.WINDOW : M.GLASS); S.box(0.1, y + 1, z, 0.05, 0.05, (l - 1.8) / 4, INK); for (let j = 0; j < 14; j++) S.box(0.1, y + 0.5, z - 1.4 + j * 0.215, 0.025, 1, 0.025, INK); } for (let i = 1; i < 4; i++) S.box(0.09, y + 1.25, -l / 2 + 0.9 + ((l - 1.8) * i) / 4, 0.2, 2.5, 0.5, RED, B); S.box(0.1, y - 0.12, 0, 0.24, 0.24, l, 0xd6ccb4, CUT, 'k'); S.box(0.1, y + 2.62, 0, 0.24, 0.24, l, 0xd6ccb4, CUT, 'k'); }
    for (const [z, w, c] of [[4.2, 3.6, 0x232427], [0.6, 1.6, 0xa9a878], [-3.2, 3, 0xb3262e]] as const) canopy(p, 0.1, z, w, 2.75, 1, 1.1, c, 0.24); }
  { const p = k.wall(-2614.3, -2587.4, -2608.3, -2587.5), S = p.draw; for (const [z, w, c] of [[2.2, 1.1, 0x2f7a47], [-2.1, 1.15, 0xb5322e]] as const) { S.box(0.04, 1.35, z, 0.1, 2.9, w + 0.24, 0xd2c8b2, CUT); sheet(S, 0.1, z - w / 2, z + w / 2, 0.05, 2.1, c); sheet(S, 0.1, z - w / 2, z + w / 2, 2.2, 2.7, 0x33424b, M.GLASS); } word(p, 'MARTIAL ARTS', 3.4, 0.7, 0.09, 3.4, -0.9, '#8f2a24', '#e8d56a'); }
  { const p = k.wall(-2628.9, -2587.2, -2622.2, -2587.4); canopy(p, 0.04, 0, 6.2, 2.7, 1, 1.4, 0x1f2023, 0.26); p.board(3.6, 0.62, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'TRATTORIA', W / 2, H / 2, W * 0.92, H * 0.8, '#f1ece0', { font: 'Georgia, serif' }); }, 0.78, 3.24, 0, { cut: true, px: 56, lean: Math.atan2(1.4, 1) }); }
  { const pts: XZ[] = [[-2651.35, -2591.6], [-2651.3, -2588.6], [-2649.6, -2587], [-2645.6, -2587.15]]; for (let i = 0; i < 3; i++) { const p = k.wall(...pts[i], ...pts[i + 1]), l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), S = p.draw; S.box(0.45, 3.1, 0, 0.9, 0.7, l + (i === 1 ? 0.7 : 0), 0xe6e4da, 0, 'k'); S.box(0.92, 3.42, 0, 0.05, 0.08, l + (i === 1 ? 0.75 : 0), 0x5fa8a4); S.box(0.92, 2.79, 0, 0.05, 0.08, l + (i === 1 ? 0.75 : 0), 0x5fa8a4); if (i === 1) { S.beam([0, 4.6, 0], [1.8, 4.6, 0], 0.05, INK); for (const s of [1, -1]) p.board(1.2, 1, (c, W, H) => { box(c, 0, 0, W, H, '#dfe8ee'); write(c, 'CLEANERS', W / 2, H / 2, W * 0.86, H * 0.4, '#2a4f8f', { lit: true }); }, 1.2, 4.05, s * 0.04, { a: (-s * Math.PI) / 2, px: 64, key: 'cleaners' }); } } }
}
/** 3714 N Southport: a red canopy on two posts over the stairs of the wine shop, a teal one over the window beside it. */
function wines(k: Kit) {
  const p = k.wall(-1183.2, -3264.6, -1183.3, -3271.1), T = p.thin, S = p.draw, red = 0xc41f33, z = 0, w = 1.9, y = 3.7, d = 3.1; T.quad([0.03, y + 0.75, z], [d, y + 0.5, z], [d, y, z - w / 2], [0.03, y + 0.25, z - w / 2], red, M.FABRIC); T.quad([0.03, y + 0.25, z + w / 2], [d, y, z + w / 2], [d, y + 0.5, z], [0.03, y + 0.75, z], red, M.FABRIC); T.quad([d, y - 0.3, z + w / 2], [d, y - 0.3, z - w / 2], [d, y, z - w / 2], [d, y, z + w / 2], red, M.FABRIC); T.quad([d, y, z + w / 2], [d, y, z - w / 2], [d, y + 0.5, z], [d, y + 0.5, z], red, M.FABRIC); for (const s of [1, -1]) T.quad([0.03, y - 0.05, z + (s * w) / 2], [d, y - 0.3, z + (s * w) / 2], [d, y, z + (s * w) / 2], [0.03, y + 0.25, z + (s * w) / 2], red, M.FABRIC);
  for (const s of [1, -1]) { S.cyl(d - 0.05, z + (s * w) / 2, -0.4, y - 0.05, 0.035, 0.035, 6, INK); p.post(d - 0.05, z + (s * w) / 2, 0.05, -0.4, y); } word(p, 'WINES', 1.2, 0.34, d + 0.03, y - 0.02, z, '#5a5a5a', '#f0eee8'); canopy(p, 0.05, 2.1, 1.7, 2.4, 0.6, 0.9, 0x1f9aa3, 0.2);
}
/** 2139 and 2151 W Roscoe: a tower of rough pale stone over the door between two stacks of iron balconies; 1924, balconies of the long courtyard. */
function towers(k: Kit) {
  for (const [a, b, h] of [[[-2684.9, -2559.4], [-2698.8, -2559.2], 10.6], [[-2699.4, -2559.3], [-2711.2, -2559.2], 10.6], [[-2722.1, -2557.7], [-2735.9, -2557.5], 10.5]] as [XZ, XZ, number][]) {
    const p = k.wall(...a, ...b), S = p.draw, w = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, m = (w + 1.6) / 2, X = 0.85, st = 0xd3ccba; S.box(X / 2, h / 2 + 0.3, 0, X, h + 0.9, 2.5, st, M.STONE, 'k'); for (const s of [1, -1]) { S.box(0.2, h / 2, s * 1.65, 0.4, h + 0.3, 0.8, 0xbb8350, B, 'k'); S.box(0.2, h / 2, s * (w - 0.3), 0.4, h + 0.3, 0.6, 0xbb8350, B, 'k'); for (const y of [3.9, 7.2]) balcony(p, S, s * m, (w - m) * 2 - 0.9, y, 1.1); }
    S.box(X + 0.02, 1.35, 0, 0.08, 2.9, 1.5, 0xe2dccb, CUT); sheet(S, X + 0.07, -0.55, 0.55, 0.05, 2.3, 0x2a2f30, M.GLASS); for (const y of [4.6, 7.9]) for (const z of [-0.6, 0, 0.6]) for (const e of [0, 0.85]) { sheet(S, X + 0.02, z - 0.23, z + 0.23, y + e, y + e + 0.75, 0x33424b, e ? M.WINDOW : M.GLASS); }
    p.block([[0, -1.25], [X, -1.25], [X, 1.25], [0, 1.25]], -0.5, h);
  }
  { const p = k.wall(-2251.1, -2591.8, -2237.2, -2592), S = p.draw; for (const z of [4.2, -4.2]) for (const y of [4.2, 7.3]) balcony(p, S, z, 3.2, y, 1.2); }
}
/** Belmont Avenue: 2107 and 2222, long iron balconies between the piers of brick. */
function rails(k: Kit) {
  { const p = k.wall(-2570.7, -2158.5, -2592.6, -2158.6), S = p.draw; for (const z of [7.2, 0, -7.2]) { S.box(0.14, 6.7, z + 3.6, 0.3, 14, 1.1, 0xa8694a, B, 'kb'); for (const y of [4.3, 7.5, 10.6]) balcony(p, S, z, 5.8, y, 1.1); } S.box(0.14, 6.7, -10.4, 0.3, 14, 1, 0xa8694a, B, 'kb'); }
  { const p = k.wall(-2847.4, -2179.4, -2817.8, -2180), S = p.draw; for (let i = 0; i < 6; i++) { const z = -14.1 + i * 5.64; S.box(0.16, 9, z, 0.34, 18.6, 1.1, 0x8c4d3e, B, 'kb'); for (let y = 5; y < 18; y += 3) S.box(0.17, y, z, 0.36, 0.22, 1.14, 0xd6ccb4, CUT, 'k'); if (i < 5) for (const y of [4.6, 8.2, 11.7, 15.2]) balcony(p, S, z + 2.82, 4.4, y, 0.9); } for (const z of [-5.6, 5.6]) canopy(p, 0.04, z, 4, 2.7, 0.9, 1.1, 0x2a86b8, 0.24); }
}
export function roscoe(g: Game) {
  quarter(g, 'roscoeleavitt', -2700, -2555, [['rotowers', -2710, -2560, 'chunk', towers]]); group(g, 'sprails', -2700, -2170, 'chunk', rails);
  g.world.clearing(rectangle(-1183, -3271.2, -1177.5, -3264.4), { furniture: false, cars: false }); group(g, 'spwines', -1183, -3268, 'chunk', wines);
  g.world.clearing(rectangle(-2372.5, -2596, -2358, -2582), { furniture: false, cars: false });
  quarter(g, 'roscoedamen', -2430, -2577, [['rocone', -2372, -2596, 'chunk', cone], ['ronorth', -2465, -2594, 'chunk', north], ['rosouth', -2440, -2562, 'chunk', south], ['ropanels', -2498, -2562, 'chunk', panels, thrift]]);
  quarter(g, 'roscoehoyne', -2620, -2590, [['rowest', -2620, -2592, 'chunk', west]]);
}
