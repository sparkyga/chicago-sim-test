import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { label, quarter, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { BR, CUT, House, IRON, TILT, door, rail, sheet, win, type Win } from './northcenter-homes';
import { DARK, dull, slab } from './northcenter-oakley';
import { inside } from './northcenter-shops';
import { lintel, shop } from './northcenter-village';
import { backs } from './diversey-wrightwood';

/** Lincoln Avenue between Southport and Barry, west side, after photographs of March 2018, and the market at Halsted and Diversey after a street camera of October 2022. */
/** Front wall from corner to corner, the reader's left first. */
const facing = (k: Kit, a: XZ, b: XZ, d: number, edge: number) => new House(k, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1]), d, edge, Math.atan2(b[0] - a[0], b[1] - a[1]) - Math.PI - TILT);

/** 3026 to 3030, 2017: two boxes of slate blue metal stand out of a front of grey brick, balconies behind glass on both sides of them, shops below. */
function n3026(k: Kit) {
  const h = facing(k, [-1215.7, -1852.8], [-1231.8, -1868.3], 22.4, 0.7), S = h.S, p = h.p, r = h.w / 2, brick = 0x8d8984, slate = 0x5b6a76, pale = 0xd9d8d2, F: Win = { c: 0, f: 0xe3e4e2, sill: false }, D2: Win = { ...DARK, f: 0x2b2e31 }; h.body(14.2, brick, BR, { x: -1.7, d: 20.7 }).flat(14.2, { x: -1.7, d: 20.7, cope: pale }); h.body(4.3, 0x4a4d50, BR, { d: 1.8 }); const ys = [4.5, 7.7, 10.9];
  for (const y of ys) { slab(S, y, 0, h.w, 1.9, pale, 0.05, 0.3); p.floor(-1.7, -r, 0.05, r, y, 0x9a968c, CUT, 0.1); } S.box(-0.75, 14.25, 0, 2.0, 0.3, h.w + 0.1, pale);
  // From the reader's left: balcony, box, balcony, box, balcony.
  const cols: [number, number, boolean][] = [[r, r - 3.6, false], [r - 3.6, r - 8.2, true], [r - 8.2, r - 12.6, false], [r - 12.6, r - 17.6, true], [r - 17.6, -r, false]];
  for (const [a, b, box] of cols) { const c = (a + b) / 2, w = a - b; if (box) { const top = b < -2 ? 14.9 : 14.4; S.box(-0.55, (4.2 + top) / 2, c, 2.4, top - 4.2, w, slate, M.CORRUGATED); p.block([[-1.7, a], [-1.7, b], [0.65, b], [0.65, a]], 4.2, top); for (const y of ys) { win(S, y + 0.35, c + w * 0.2, w * 0.42, 2.0, { ...F, n: 2, bars: [1, 2] }, 0.65); sheet(S, 0.67, y - 0.1, y + 2.6, c - w * 0.32 - 0.35, c - w * 0.32 + 0.35, 0x46545f); } } else for (const y of ys) { win(S, y + 0.06, c, w - 1.0, 2.3, { ...D2, n: 3 }, -1.7); p.thin.quad([-0.05, y + 0.1, a - 0.05], [-0.05, y + 0.1, b + 0.05], [-0.05, y + 1.05, b + 0.05], [-0.05, y + 1.05, a - 0.05], 0xa9bcc0, M.GLASS); S.beam([-0.05, y + 1.08, a - 0.05], [-0.05, y + 1.08, b + 0.05], 0.05, 0xc9cccd); p.fence(-0.05, a, -0.05, b, y, y + 1.05); } }
  for (const [i, z] of [r - 3.2, r - 8.6, r - 14.2, r - 19.6].entries()) { inside(p, (['rent', 'art', 'shelves', 'cafe'] as const)[i], 0.05, 0.5, 3.0, z - 2.1, z + 2.1, i); S.box(0.08, 3.35, z, 0.16, 0.5, 4.8, 0x2b2e31, 0, 'k'); for (const s of [2.25, -2.25]) S.box(0.06, 1.8, z + s, 0.14, 3.4, 0.2, 0x2b2e31, 0, 'k'); } for (const z of [r - 5.9, r - 16.9]) door(S, 0.12, z, 0.95, 0x24272a, { c: 0, g: 'full', h: 2.3, over: 0.5 }, 0.05); S.box(-9, 15.4, 2, 4, 2.6, 5, 0x8d8984, BR, 'b');
}
/** 3032: narrow house of orange red brick, two windows to a floor, a gable in steps with caps of stone, a dark green tavern front with a sign box. */
function n3032(k: Kit) {
  const h = facing(k, [-1232.0, -1868.5], [-1237.1, -1873.6], 22.4, 0.7), S = h.S, r = h.w / 2, brick = dull(0xb5583c), stone = 0xd9ccb2, F: Win = { c: 0, f: 0xeeeae0, sill: false }; h.body(10.6, brick, BR, { side: dull(0xa8705a) }).flat(10.6, { cope: 0x9a6a55 });
  for (const [w, y0, y1] of [[h.w, 10.6, 11.0], [h.w - 1.5, 11.0, 11.75], [h.w - 3.0, 11.75, 12.5], [h.w - 4.6, 12.5, 13.2]]) { S.box(-0.12, (y0 + y1) / 2, 0, 0.32, y1 - y0, w, brick, BR, 'b'); S.box(-0.12, y1 + 0.05, 0, 0.42, 0.1, w + 0.1, stone, CUT); } win(S, 11.0, 0, 0.85, 1.35, F); lintel(S, 11.0, 0, 0.85, 1.35, stone);
  for (const y of [4.75, 7.85]) { for (const z of [1.65, -1.65]) { win(S, y, z, 0.95, 1.95, F); lintel(S, y, z, 0.95, 1.95, stone); } h.band(y - 0.42, 0.12, stone, { code: CUT, d: 0.05 }); } h.band(10.2, 0.16, stone, { code: CUT });
  S.box(0.05, 1.95, 0, 0.12, 3.9, h.w - 0.1, 0x36473c, 0, 'k'); shop(h, -r + 0.6, r - 2.0, 3.3, 0x2c3a31, 2, 'cafe', 0.12); door(S, 0.12, r - 1.15, 0.95, 0x5a3a28, { c: 0, g: 'half', over: 0.5 }, 0.12); S.box(0.25, 3.95, 0, 0.5, 0.18, h.w, 0x2c3a31); S.box(0.75, 3.35, -0.6, 0.3, 1.0, 2.2, 0xe9e7dc); S.box(0.75, 3.9, -0.6, 0.36, 0.1, 2.3, 0x2b2e31); h.p.board(2.0, 0.8, label('TAVERN', '#22262a', '#efece2', { font: 'Overpass, sans-serif', weight: 800, pad: 0.16 }), 0.92, 3.35, -0.6, { px: 64 }); backs(h, [1.0, 4.2, 7.4], 0x7d6a55, 1.4);
}
/** 3036, a loft of about 1910: four floors of red brown brick, large windows in twos, those of the second floor framed in stone, yellow panels under the roof, a black band with stars over the furniture shop. */
function n3036(k: Kit) {
  const h = facing(k, [-1237.9, -1873.7], [-1248.2, -1883.6], 37.6, 0.7), S = h.S, r = h.w / 2, brick = dull(0x84493d), stone = 0xc9b78f, yellow = 0xc9a45a, tan = dull(0xc6a572), F: Win = { ...DARK, f: 0x3a4a52, one: false }; h.body(16.7, brick, BR, { side: tan }).flat(16.7, { cope: 0x7a5145 });
  for (const s of [1, -1]) { const c = s * (r / 2 - 0.1); for (const [y, H2] of [[5.0, 2.7], [8.75, 2.3], [12.0, 2.3]]) { for (const q of [1.65, -1.65]) win(S, y, c + q, 2.75, H2, { ...F, n: 3, bars: [1, 2] }); if (y > 8) S.box(0.07, y - 0.1, c, 0.16, 0.16, 6.4, stone, CUT, 'k'); } for (const q of [3.25, 0, -3.25]) S.box(0.08, 6.4, c + q, 0.18, 3.2, 0.3, stone, CUT, 'k'); S.box(0.1, 8.05, c, 0.22, 0.34, 6.9, stone, CUT, 'k'); S.box(0.05, 15.4, c, 0.1, 0.75, 6.3, yellow, BR, 'k'); }
  for (const z of [r - 0.35, 0, -r + 0.35]) S.box(0.07, 10.6, z, 0.16, 12, 0.6, brick, BR, 'k'); for (const y of [11.35, 14.7, 16.3]) h.band(y, 0.2, 0x9a6a55, { code: CUT, d: 0.12 }); h.band(16.55, 0.24, stone, { code: CUT, d: 0.3 });
  S.box(0.1, 3.85, 0, 0.24, 1.5, h.w, 0x26282b, 0, 'k'); h.p.board(6.4, 0.95, label('FURNITURE', '#f0eee6', '#26282b', { font: 'Overpass, sans-serif', weight: 700, pad: 0.12 }), 0.24, 3.85, 0, { px: 60 }); for (const s of [1, -1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const a = (j * Math.PI) / 3, z = s * (3.9 + i * 0.8); S.beam([0.25, 3.85 - Math.cos(a) * 0.2, z - Math.sin(a) * 0.2], [0.25, 3.85 + Math.cos(a) * 0.2, z + Math.sin(a) * 0.2], 0.06, 0xf0eee6, 0, 0); }
  sheet(S, 0.03, 0, 3.15, -r, r, 0x1f2123); for (const [i, z] of [5.5, 2.7, -2.7, -5.5].entries()) inside(h.p, i % 2 ? 'art' : 'shelves', 0.06, 0.4, 2.9, z - 1.3, z + 1.3, i); for (const z of [0.55, -0.55]) door(S, 0.12, z, 0.98, 0x24272a, { c: 0, g: 'full', h: 2.4, over: 0.3 }, 0.05);
  // The sign that hangs over the sidewalk, and the painted wall toward the northwest.
  S.box(1.0, 6.5, 0.05, 1.7, 2.6, 0.24, 0x2b2e31); for (const [s, a] of [[1, -Math.PI / 2], [-1, Math.PI / 2]]) { h.p.frame(1.0, 6.7, 0.05 + s * 0.13, a); sheet(S, 0.01, -0.9, 0.95, -0.75, 0.75, 0xe3e4e0, M.SIGN); for (let i = 0; i < 4; i++) sheet(S, 0.02, -1.35 + i * 0.1, -1.3 + i * 0.1, -0.6, 0.6, 0xe3e4e0); } h.p.frame();
  h.on('r', (D, z) => { sheet(D, 0.03, 10.6, 16.7, z(14), z(0), 0x3a3b3e, BR); sheet(D, 0.05, 13.4, 15.6, z(8.5), z(3.5), 0xc9c2c4, 0); for (const s of [20, 26, 32]) for (const y of [5.4, 8.9, 12.2]) win(D, y, z(s), 1.3, 1.9, { ...F, n: 2 }); }).on('b', (D, z) => { for (const y of [5.2, 8.8, 12]) for (const s of [2.5, 7.3, 12.2]) win(D, y, z(s), 2.2, 2.0, { ...F, n: 2 }); D.box(0.04, 1.6, z(4), 0.1, 3.2, 3.6, 0x6b6560, M.CORRUGATED, 'k'); }); S.box(-24, 18.2, -2, 4, 3.0, 4, tan, BR, 'b');
}
/** 2730 N Halsted at Diversey: a low market with a black front and white boards that rise to both ends, its parking lot behind piers of grey stone, a sign on a steel tower at the corner. */
function market(k: Kit) {
  const h = new House(k, 49.4, -1380.4, 43.6, 39.2, 21.5, 0), S = h.S, p = h.p, r = h.w / 2, white = 0xeceae4, black = 0x2a2b2d; h.body(4.6, 0x8a7d70, BR).flat(4.6, { cope: 0x3a3b3d, low: 0.3 }); sheet(S, 0.02, 0, 4.7, -r, r, black);
  // White boards along the edge of the roof, higher toward both ends, and the canopy under them.
  for (let i = 0; i < 12; i++) { const u = -r + (h.w * i) / 12, v = u + h.w / 12, t = (z: number) => 4.9 + 1.5 * Math.abs(z / r) ** 1.6; S.quad([1.6, t(v) - 1.0, v], [1.6, t(u) - 1.0, u], [1.6, t(u), u], [1.6, t(v), v], white, 0, true); S.quad([1.6, t(v), v], [1.6, t(u), u], [-1.5, t(u) - 0.3, u], [-1.5, t(v) - 0.3, v], 0xc9c7c0, 0, true); S.quad([1.6, t(v) - 1.0, v], [1.6, t(u) - 1.0, u], [0, t(u) - 1.0, u], [0, t(v) - 1.0, v], 0xb0855a, M.PLANKS, true); }
  for (const s of [1, -1]) S.quad([1.6, 5.4, s * r], [1.6, 6.4, s * r], [-1.5, 6.1, s * r], [0, 5.4, s * r], black, 0, true); for (let i = 0; i < 9; i++) { const z = -r + 2.2 + i * 4.9; S.box(1.35, 2.0, z, 0.26, 4.0, 0.26, 0xb0744a, 0, 'tb'); p.post(1.35, z, 0.18, 0, 4); if (i < 8) { const c = z + 2.45; if (i === 4) { for (const q of [0.95, -0.95]) door(S, 0.1, c + q, 1.7, 0x2a2b2d, { c: 0, g: 'full', h: 2.5, over: 0.4 }, 0.04); } else inside(p, i % 3 === 1 ? 'cafe' : 'shelves', 0.05, 0.5, 3.4, c - 2.0, c + 2.0, i); } }
  h.p.board(9.5, 0.75, label('THE FRESH MARKET', '#2a2b2d', '#eceae4', { font: 'Overpass, sans-serif', weight: 700, pad: 0.1 }), 1.63, 4.62, 2.6, { px: 48 });
  h.on('r', (D, z) => { for (let i = 0; i < 7; i++) sheet(D, 0.04, 0.9, 3.2, z(4.6 + i * 5), z(1.2 + i * 5), 0x46555c, M.WINDOW); D.box(0.1, 3.7, z(19), 0.24, 0.3, 38, black, 0, 'k'); });
  // Piers and iron along the sidewalks of Halsted and Diversey, open where cars and people go in.
  const X = 21.2, piers = (a: number, b: number, n: number) => { for (let i = 0; i <= n; i++) { const z = a + ((b - a) * i) / n, y = p.under(X, z); S.box(X, y + 0.75, z, 0.6, 1.6, 0.6, 0x9b9c9a, M.STONE, 'b'); S.box(X, y + 1.6, z, 0.74, 0.12, 0.74, 0xb9bab6, CUT); if (i < n) { const w = z + (b - a) / n; rail(p, [X, y + 0.05, z], [X, y + 0.05, w], 1.0, IRON, { posts: false, t: 0.05 }); for (let j = 1; j < 5; j++) { const q = z + ((w - z) * j) / 5; S.ball(X - 0.75, y + 0.45, q, 0.5, 0.5, 0.55, 6, 0x557040, M.FOLIAGE, -0.6); } } } }; piers(r - 1, r - 13, 3); piers(3.5, -r + 5.5, 5);
  // The tower: two piers of grey stone, a frame of steel on them, the board toward the crossing.
  const q = k.at(67.2, -1401.4, -Math.PI / 2 + TILT), T = q.draw, G = 0x3a3c3f; for (const z of [1.75, -1.75]) { T.box(0, 1.9, z, 1.2, 4.0, 1.1, 0xa3a4a1, CUT, 'b'); q.post(0, z, 0.7, 0, 4); } T.box(0, 3.95, 0, 1.4, 0.24, 4.9, 0x8d8e8c, CUT); for (const x of [-0.45, 0.45]) for (const z of [2.2, -2.2]) T.beam([x, 4, z], [x, 8.8, z], 0.12, G); for (const z of [2.2, -2.2]) for (let i = 0; i < 4; i++) { T.beam([-0.45, 4 + i * 1.2, z], [0.45, 5.2 + i * 1.2, z], 0.07, G, 0, 0); T.beam([-0.45, 5.2 + i * 1.2, z], [0.45, 5.2 + i * 1.2, z], 0.07, G, 0, 0); } for (const y of [4.2, 8.8]) for (const x of [-0.45, 0.45]) T.beam([x, y, 2.2], [x, y, -2.2], 0.1, G);
  const back = k.at(67.2, -1401.4, Math.PI / 2 + TILT); for (const s of [q, back]) { s.draw.box(0.55, 6.3, 0, 0.16, 3.6, 4.7, 0x2f3133); s.board(4.4, 3.2, label('FRESH', '#f0eee8', '#2f3133', { font: 'Overpass, sans-serif', weight: 800, pad: 0.12 }), 0.65, 6.3, 0, { px: 40 }); }
}

export function lincoln(g: Game) {
  for (const ring of [[[-1216.6, -1851.6], [-1238.6, -1874.6], [-1249.2, -1884.6], [-1275.6, -1856.6], [-1264.4, -1845.2], [-1253.2, -1856.8], [-1237.4, -1835.6], [-1232.2, -1834.8]], [[9.0, -1403.4], [49.8, -1403.4], [49.8, -1357.0], [9.0, -1357.0]]] as XZ[][]) g.world.clearing(ring, { buildings: true, doors: true, cars: false, trees: false, plants: true });
  quarter(g, 'dv-linc', -1235, -1862, [['dv-linc1', -1226, -1858, 'chunk', n3026, n3032, n3036]]); quarter(g, 'dv-mark', 50, -1380, [['dv-market', 45, -1380, 'chunk', market]]);
}
