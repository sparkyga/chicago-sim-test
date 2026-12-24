import { M } from '../../game/art';
import { C } from '../../world/classes';
import { barge } from '../exteriors/works';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { glaze } from '../exteriors/facade';
import { pitched, stage, type XZ } from '../exteriors/roofs';

/** What a boat passes at Goose Island: the lantern of the laboratory at the bend, an old factory with offices in it, and the two yards for sand and stone at the
 *  south end. Belts, walls and bins lie where the map has them; the rest is after photographs. */
const CUT = M.CONCRETE, G = M.STEEL, BUFF = 0xcdb083;

/** The lantern of the Wrigley laboratory: eight leaning sides of buff stone with tall panes in between, glass and a dark hat on top. */
export function wrigleyLantern(k: Kit) {
  const p = k.at(-586.3, 1240.8, 0.33, 4.4), D = p.draw, n = 8, H = 18.6, r = (y: number) => 8.7 - (y / H) * 2.3, turn = Math.PI / 8, ap = Math.cos(Math.PI / 8);
  stage(D, 0, 0, -1.5, H, r(-1.5), r(H), n, BUFF, CUT, { turn }); for (const [y, d] of [[6.1, 0.12], [17.2, 0.14]]) stage(D, 0, 0, y, y + 0.35, r(y) + d + 0.1, r(y) + d + 0.1, n, 0xd9c196, CUT, { turn });
  p.block(Array.from({ length: n }, (_, i): [number, number] => { const a = turn + (i / n) * Math.PI * 2; return [Math.cos(a) * 8.3, Math.sin(a) * 8.3]; }), -1, H + 3.4);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), at = (y: number, u: number, d = 0.05) => { const e = r(y) * ap + d; return [c * e - s * u, y, s * e + c * u]; }, w = (y: number) => r(y) * 0.33 - 0.55;
    const pane = (y0: number, y1: number, w0: number, w1: number, cols: number, rows: number, bar: number) => { D.quad(at(y0, w0), at(y0, -w0), at(y1, -w1), at(y1, w1), 0x4c727c, M.GLASS); for (let j = 0; j <= cols; j++) { const t = -1 + (2 * j) / cols; D.beam(at(y0, w0 * t, 0.09), at(y1, w1 * t, 0.09), 0.1, bar); } for (let j = 0; j <= rows; j++) { const y = y0 + ((y1 - y0) * j) / rows, v = w0 + ((w1 - w0) * j) / rows; D.beam(at(y, v, 0.09), at(y, -v, 0.09), 0.1, bar); } };
    pane(0.4, 3.9, w(1), w(3.5), 3, 2, 0x7b4a34); pane(3.9, 5.3, w(3.5), w(4) * 0.62, 3, 1, 0x7b4a34); // the lower openings have cut corners
    pane(7.2, 16.6, w(7), w(16.6), 3, 5, 0x5e6e70);
  }
  stage(D, 0, 0, H, H + 0.4, 6.8, 6.8, n, 0xd9c196, CUT, { turn, cap: true }); stage(D, 0, 0, H + 0.4, H + 2.7, 5.2, 5.2, n, 0x6d8d94, M.WINDOW, { turn });
  for (let i = 0; i < n; i++) { const a = turn + (i / n) * Math.PI * 2, b = turn + ((i + 1) / n) * Math.PI * 2, P = (t: number, y: number, e = 5.24) => [Math.cos(t) * e, y, Math.sin(t) * e]; D.beam(P(a, H + 0.4), P(a, H + 2.7), 0.34, BUFF, CUT); for (const f of [0.33, 0.67]) { const A = P(a, H + 0.4), B = P(b, H + 0.4), x = A[0] + (B[0] - A[0]) * f, z = A[2] + (B[2] - A[2]) * f; D.beam([x, H + 0.4, z], [x, H + 2.7, z], 0.1, 0x4a4a48); } }
  stage(D, 0, 0, H + 2.7, H + 3, 6.5, 6.7, n, 0x4a4846, 0, { turn }); stage(D, 0, 0, H + 3, H + 4, 6.7, 2.2, n, 0x565350, 0, { turn, cap: true });
}

/** 1315 North Branch: a flat canopy on iron rods over the door, boards under it, a painted wall beside it, and low walls of open brickwork. */
export function loft1315(k: Kit) {
  const p = k.wall(-534.05, 1572.89, -532.87, 1634.17), D = p.draw, BRICK = 0xa8684f, IRON = 0x2b2d2e, z = 0;
  D.box(1.5, 4.05, z, 3, 0.4, 12, IRON, G, 'b'); D.box(1.5, 3.83, z, 2.9, 0.05, 11.9, 0xb98a52, M.BOARDS); p.block([[0, -6], [3, -6], [3, 6], [0, 6]], 3.8, 4.25);
  for (const u of [-4.6, 0, 4.6]) { D.box(0.08, 7.6, z + u, 0.14, 1.1, 0.8, IRON, G, 'k'); for (const e of [-0.5, 0.5]) D.beam([0.1, 7.7, z + u], [2.85, 4.2, z + u + e], 0.06, IRON, G); }
  p.board(1.9, 0.55, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, '1315', w / 2, h * 0.52, w * 0.96, h * 0.95, '#e9e6de', { font: 'Arial, sans-serif', weight: 700 }); }, 3.03, 4.5, z - 4.6, { cut: true });
  D.box(0.06, 1.9, z - 1.3, 0.12, 3.7, 6.4, 0x33363a, 0, 'k'); glaze(D, 0.13, 0.05, 3.5, z - 4.3, z - 0.2, 4, 2, { glass: 0x3a464d, bar: IRON, lit: 0.8, seed: 3 });
  // A picture of our own: a heron in the reeds under a round sun.
  p.board(3.7, 3.5, (c, w, h) => { box(c, 0, 0, w, h, '#2b4b57'); c.fillStyle = '#e89a4a'; c.beginPath(); c.arc(w * 0.62, h * 0.34, h * 0.24, 0, 7); c.fill(); c.fillStyle = '#6fb0a4'; c.fillRect(0, h * 0.76, w, h * 0.24); c.strokeStyle = '#a7d3c4'; c.lineWidth = h * 0.012; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w * (0.05 + i * 0.17), h * (0.81 + (i % 3) * 0.05)); c.lineTo(w * (0.2 + i * 0.17), h * (0.81 + (i % 3) * 0.05)); c.stroke(); }
    c.strokeStyle = '#e9e2cf'; c.lineCap = 'round'; c.lineWidth = h * 0.03; for (const x of [0.4, 0.47]) { c.beginPath(); c.moveTo(w * x, h * 0.6); c.lineTo(w * x, h * 0.88); c.stroke(); } c.fillStyle = '#e9e2cf'; c.beginPath(); c.ellipse(w * 0.41, h * 0.55, w * 0.17, h * 0.085, -0.35, 0, 7); c.fill(); c.lineWidth = h * 0.045; c.beginPath(); c.moveTo(w * 0.53, h * 0.5); c.bezierCurveTo(w * 0.7, h * 0.4, w * 0.44, h * 0.33, w * 0.58, h * 0.22); c.stroke(); c.strokeStyle = '#d9763a'; c.lineWidth = h * 0.022; c.beginPath(); c.moveTo(w * 0.59, h * 0.21); c.lineTo(w * 0.76, h * 0.25); c.stroke(); c.strokeStyle = '#4f8a5b'; c.lineWidth = h * 0.02; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(w * (0.05 + i * 0.035), h); c.lineTo(w * (0.02 + i * 0.045), h * (0.45 + (i % 3) * 0.1)); c.stroke(); } }, 0.1, 1.95, z + 3.4, { px: 64 });
  D.box(1.6, 0.03, z, 3.4, 0.08, 12, 0x8b8a86, CUT, 'b');
  // Garden walls with every second brick left out.
  for (const s of [1, -1]) { const u = z + s * 9.8; p.box(2.5, 0.2, u, 0.4, 0.8, 6.4, BRICK, M.BRICK, 'b'); p.box(2.5, 1.35, u, 0.4, 0.16, 6.4, BRICK, M.BRICK); for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) D.box(2.5, 0.66 + r * 0.17, u - 3.1 + i * 0.4 + (r % 2) * 0.2, 0.36, 0.17, 0.2, BRICK, 0, 'tb'); p.block([[2.3, u - 3.2], [2.7, u - 3.2], [2.7, u + 3.2], [2.3, u + 3.2]], 0, 1.4); }
}

/** A belt that climbs from a to b on legs, in a frame of iron bars. Heights over the ground at both ends. */
function belt(k: Kit, a: XZ, b: XZ, y0: number, y1: number, c = 0x5a4136, w = 0.9, legs = 3, deep = 1.5) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), p: Place = k.at(a[0], a[1], Math.atan2(a[1] - b[1], b[0] - a[0])), D = p.draw, n = Math.max(2, Math.round(l / 2.6)), at = (i: number, up: number, s: number) => [(l * i) / n, y0 + ((y1 - y0) * i) / n + up, s * w];
  for (const s of [1, -1]) { for (const u of [0, deep]) D.beam(at(0, u, s), at(n, u, s), 0.2, c, G); for (let i = 0; i <= n; i++) { D.beam(at(i, 0, s), at(i, deep, s), 0.11, c, G); if (i < n) D.beam(at(i, i % 2 ? deep : 0, s), at(i + 1, i % 2 ? 0 : deep, s), 0.11, c, G); } }
  D.quad(at(0, 0.5, 1), at(n, 0.5, 1), at(n, 0.5, -1), at(0, 0.5, -1), 0x2a2a2a, 0, true);
  for (let i = 1; i <= legs; i++) { const x = (l * i) / (legs + 0.35), y = y0 + ((y1 - y0) * x) / l, g = p.under(x, 0) - 0.3; for (const s of [1, -1]) { D.beam([x, g, s * (w + 1)], [x, y, s * w], 0.26, c, G); p.post(x, s * (w + 1), 0.2, g, g + 3); } if (y - g > 4) { D.beam([x, g + (y - g) * 0.45, -w - 0.5], [x, g + (y - g) * 0.45, w + 0.5], 0.14, c, G); } }
}
/** A wall of concrete blocks, as such yards stack them. */
function blocks(k: Kit, L: number[], h = 2.4) {
  for (let i = 0; i + 3 < L.length; i += 2) { const a = [L[i], L[i + 1]], b = [L[i + 2], L[i + 3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0])), D = p.draw, rows = Math.round(h / 0.8), n = Math.max(1, Math.round(l / 2.4)); for (let r = 0; r < rows; r++) for (let j = 0; j < n; j++) D.box(-l / 2 + ((j + 0.5) * l) / n, r * 0.8 + 0.3, 0, l / n - 0.04, 0.78, 0.8, (r + j) % 3 ? 0xb4aea1 : 0xa29d92, CUT, `b${r < rows - 1 ? 't' : ''}${j ? 'k' : ''}${j < n - 1 ? 'f' : ''}`); D.box(0, -0.6, 0, l, 1.1, 0.78, 0xa29d92, CUT, 'tb'); p.block([[-l / 2, -0.4], [l / 2, -0.4], [l / 2, 0.4], [-l / 2, 0.4]], -1, rows * 0.8 - 0.1); }
}

/** Loose stone as it falls from a belt: a round top, slopes of one angle, a soft foot. One can walk up it. Few and wide faces, because narrow ones go from afar and leave holes. */
function heap(k: Kit, x: number, z: number, rx: number, rz: number, h: number, color: number, a = 0, seed = 1) {
  const p = k.at(x, z, a), D = p.draw, n = 10, R = [1.06, 0.74, 0.32], Y = [0, 0.34, 0.9], V = R.map((r, i) => Array.from({ length: n }, (_, j): [number, number, number] => { const b = (j / n) * Math.PI * 2, q = r * (1 + 0.05 * Math.sin(b * 3 + seed) + 0.03 * Math.sin(b * 5 + seed * 2)), X = Math.cos(b) * rx * q, Z = Math.sin(b) * rz * q; return [X, i ? h * Y[i] : p.under(X, Z) - 0.12, Z]; })), w = (q: [number, number, number]) => p.world(...q);
  for (let i = 0; i < 2; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, A = V[i][j], B = V[i][e], c = V[i + 1][e], d = V[i + 1][j]; D.quad(B, A, d, c, color, M.ROCK); p.floors.quad(w(A), w(B), w(c), w(d), 0.4, C.DIRT); }
  // The top is a low roof of five wide faces.
  const t = V[2], u: [number, number, number] = [rx * 0.1, h, 0], v: [number, number, number] = [-rx * 0.1, h, 0]; for (const f of [[t[1], t[9], u], [t[4], t[1], u, v], [t[6], t[4], v], [t[9], t[6], v, u]]) { const q = f as [number, number, number][]; D.quad(q[0], q[1], q[2], q[3] ?? q[2], color, M.ROCK); p.floors.quad(w(q[0]), w(q[1]), w(q[2]), w(q[3] ?? q[2]), 0.4, C.DIRT); }
  for (const [a, b, c] of [[1, 0, 9], [4, 3, 2], [4, 2, 1], [6, 5, 4], [9, 8, 7], [9, 7, 6]]) { D.tri(t[a], t[b], t[c], color, M.ROCK); p.floors.tri3(w(t[a]), w(t[b]), w(t[c]), 0.4, C.DIRT); }
}

/** A river tug at its ropes: flat bow with rubber knees to push with, two decks of white cabins with red stripes, two stacks, a pilot house of glass. */
function tug(k: Kit, x: number, z: number, a: number) {
  const p = k.at(x, z, a, 0), D = p.draw, HULL = 0x25292c, WHITE = 0xe9e7df, RED = 0xa8322c, w = 3.1, e = 8.6, d = 1.25;
  const o: XZ[] = [[-e, -w], [-e, w], [e - 1, w], [e, w - 0.8], [e, 0.8 - w], [e - 1, -w]]; o.forEach((q, i) => { const r = o[(i + 1) % o.length]; D.quad([q[0], -0.7, q[1]], [r[0], -0.7, r[1]], [r[0], d, r[1]], [q[0], d, q[1]], HULL, G, true); }); D.quad([-e, d, w], [e - 1, d, w], [e - 1, d, -w], [-e, d, -w], 0x5a5f61, G); D.quad([e - 1, d, w], [e, d, w - 0.8], [e, d, 0.8 - w], [e - 1, d, -w], 0x5a5f61, G);
  p.block(o as [number, number][], -0.8, d); for (const s of [1, -1]) { D.box(e + 0.15, 1.3, s * 1.5, 0.4, 2.6, 0.5, 0x1b1d1e); for (let i = 0; i < 5; i++) D.cylZ(-6.8 + i * 3.2, 0.55, s * (w + 0.1), 0.36, 0.2, 10, 0x1b1d1e); }
  p.box(-1.6, d + 1.15, 0, 11, 2.3, 4.4, WHITE, M.GLOSS, 'b'); D.box(-1.6, d + 2.36, 0, 11.6, 0.12, 5.2, 0xc9c9c2, 0); p.box(2, d + 3.45, 0, 3.4, 2.1, 3.4, WHITE, M.GLOSS, 'b'); D.box(2, d + 4.56, 0, 4.1, 0.14, 4, RED, M.GLOSS);
  for (const y of [d + 0.35, d + 2.05]) D.box(-1.6, y, 0, 11.06, 0.2, 4.46, RED, M.GLOSS, 'tb'); D.box(2, d + 3.75, 0, 3.46, 0.95, 3.46, 0x2b353b, M.GLASS, 'tb'); for (let i = 0; i < 5; i++) for (const s of [1, -1]) D.box(-5.8 + i * 2, d + 1.3, s * 2.23, 0.7, 0.6, 0.06, 0x2b353b, M.GLASS);
  for (const s of [1, -1]) { D.cyl(-3.6, s * 1.1, d + 2.4, d + 4.1, 0.38, 0.34, 10, 0x2b2e2f); D.cyl(-3.6, s * 1.1, d + 3.3, d + 3.6, 0.4, 0.4, 10, RED); for (let i = 0; i < 6; i++) D.beam([-6.9 + i * 1.6, d + 2.4, s * 2.5], [-6.9 + i * 1.6, d + 3.3, s * 2.5], 0.05, 0xc9c9c2); D.beam([-6.9, d + 3.3, s * 2.5], [1.1, d + 3.3, s * 2.5], 0.05, 0xc9c9c2); } D.beam([2, d + 4.6, 0], [2, d + 6.6, 0], 0.09, 0xc9c9c2); D.box(2, d + 5.6, 0, 0.1, 0.1, 1.5, 0xc9c9c2);
}

/** The stone yard under the Halsted bridge: pale gravel in rows of cones along the wall, and the long belt that throws them up. */
export function yard32(k: Kit) {
  piles(k, [[166, 2468.4], [107, 2454], [47.6, 2439.5], [27.9, 2425.9], [15.4, 2412.1]]);
  const line: XZ[] = [[22, 2432], [42, 2447.5], [66, 2456], [90, 2461.5], [114, 2467], [138, 2472.6], [156, 2477]];
  barge(k, 79.8, 2436.4, Math.atan2(14.5, -59.4), 38, 0x7a3431, 0xc8c2b1); { const q = k.at(79.8, 2436.4, Math.atan2(14.5, -59.4), 0); pitched(q.draw, [-15.6, 0], [15.6, 0], 3.4, 2, 3.75, 0xc8c2b1, M.ROCK, { hipA: 6, hipB: 6 }); } barge(k, 131, 2448.8, Math.atan2(14.4, -59), 36, 0x4a4743); tug(k, 42.8, 2423.6, Math.atan2(13.6, -19.7));
  line.forEach(([x, z], i) => { const a = i < 2 ? -0.66 : -0.24; heap(k, x, z, 8.5, 6.4, 5.4, i % 2 ? 0xccc6b6 : 0xd3cdbd, a, i * 3 + 1); if (i > 1) { heap(k, x - 10.5, z + 6.5, 9, 6.6, 6.4, 0xc8c2b1, a, i * 5 + 2); if (i % 2) heap(k, x + 3, z + 12, 8.5, 6.2, 5.6, 0xd0cab9, a, i * 2); } });
  heap(k, 82, 2492.5, 12.5, 11, 6.6, 0xb9ab90, 0.3, 4); // where the map had a tower, there is no ground
  belt(k, [108, 2482], [20, 2462], 0.8, 13.5, 0x5a4136, 1, 4, 1.9); belt(k, [-4, 2478], [24, 2464], 1, 11.5, 0x35302d, 0.8, 2);
  blocks(k, [33.6, 2456.8, 37.4, 2444.5, 7.2, 2420, -21.5, 2447.7]); blocks(k, [53.2, 2468.5, 74, 2472], 1.6);
  { const p = k.at(118, 2494, -0.24), D = p.draw; p.box(0, 1.5, 0, 6, 3.4, 2.6, 0xb8b9b2, M.CORRUGATED, 'b'); D.box(1.4, 2, 1.32, 1.4, 1, 0.05, 0x35404a, M.GLASS); D.box(0, 3.3, 0, 6.3, 0.14, 2.9, 0x6b6f70); }
}

/** The yard for sand and slag upstream of it, with bins between concrete blocks along the water and three belts that feed the mixing tower. */
export function ogdenYard(k: Kit) {
  blocks(k, [-20.3, 2409.8, -6.9, 2397.1, -72, 2326.7, -75.2, 2330], 2.4); for (const L of [[-75.9, 2348, -62.7, 2336.7], [-67.3, 2356.4, -54.4, 2345.7], [-60.7, 2364.2, -48, 2352.7], [-53.2, 2371.9, -40.4, 2360.9], [-47.9, 2377.7, -35.8, 2365.9], [-44.1, 2384.2, -31.4, 2370.6]]) blocks(k, L, 2.4);
  [[-67, 2346, 0xb99b6b], [-60.4, 2354.4, 0xcdc7b8], [-53, 2362, 0x8d8c88], [-29, 2386, 0xd0c9b6], [-22, 2394, 0xc6a878]].forEach(([x, z, c], i) => heap(k, x, z, i > 2 ? 7 : 5.2, i > 2 ? 5.5 : 4, i > 2 ? 4.8 : 3.3, c, 0.72, i * 4 + 1)); blocks(k, [-62.1, 2384.3, -67.7, 2378.6, -76.4, 2385.2, -107.5, 2359.7], 2.4); heap(k, -86, 2362, 10, 7, 5.6, 0xbfae8c, 0.7, 7);
  belt(k, [-97.6, 2337.3], [-107.6, 2347], 1, 8.5, 0xa9aeb0, 0.6, 1, 1); belt(k, [-98.3, 2367.2], [-122.5, 2347.4], 1, 12, 0xa9aeb0, 0.6, 2, 1); belt(k, [-114.8, 2332.3], [-133.1, 2317.4], 1, 10, 0xa9aeb0, 0.6, 1, 1);
  // The tower: two round bins on a frame, a cone under each, a house on top.
  { const p = k.at(-126.5, 2344, 0.7), D = p.draw, c = 0xd8d6cc; for (const u of [-2.6, 2.6]) { D.cyl(u, 0, 6.2, 15, 2.35, 2.35, 16, c, M.CORRUGATED); D.cyl(u, 0, 3.6, 6.2, 0.5, 2.35, 16, 0xb9b8b0); D.cyl(u, 0, 15, 16, 2.35, 0.7, 16, c); for (const [e, f] of [[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]]) { D.beam([u + e, -0.4, f], [u + e, 7, f], 0.28, 0x6f7678, G); p.post(u + e, f, 0.2, -0.4, 4); } } D.box(0, 16.6, 0, 6.6, 1.8, 2.4, 0x9aa1a2, M.CORRUGATED); D.beam([-5.2, 0, 0.3], [-5.2, 16, 0.3], 0.06, 0xc9a53a); D.beam([-5.2, 0, -0.3], [-5.2, 16, -0.3], 0.06, 0xc9a53a); for (let y = 0.6; y < 16; y += 0.7) D.beam([-5.2, y, -0.3], [-5.2, y, 0.3], 0.045, 0xc9a53a); p.block([[-5, -2.4], [5, -2.4], [5, 2.4], [-5, 2.4]], 5, 16); }
}

/** Ground along the inside of an outline whose mapped house is gone: nothing lies under a house, and ours stands `d` metres further in. */
export function apron(k: Kit, ring: XZ[], d: number, color = 0xb9b4a8) {
  const p = k.at(ring[0][0], ring[0][1], 0, 0), D = p.draw, n = ring.length;
  ring.forEach((a, i) => { const b = ring[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, m = Math.max(1, Math.round(l / 5)); // the inside lies to the left of the way round: (uz, -ux)
    for (let j = 0; j < m; j++) { const at = (t: number, e: number): [number, number, number] => { const s = Math.max(0.3, Math.min(l - 0.3, t)), x = a[0] + ux * t + uz * e, z = a[1] + uz * t - ux * e; return [x, k.ground(a[0] + ux * s - uz * 0.7, a[1] + uz * s + ux * 0.7) + 0.04 + i * 0.006, z]; }, q = [at((l * j) / m, -0.15), at((l * j) / m, d), at((l * (j + 1)) / m, d), at((l * (j + 1)) / m, -0.15)] as const, f = (v: [number, number, number]) => p.local(...v); D.quad(f(q[3]), f(q[2]), f(q[1]), f(q[0]), color, CUT, true); p.floors.quad(q[0], q[1], q[2], q[3], 0.5); }
  });
}

/** Rusty sheet piles along the yard, with a strip of level ground behind them. The top is low enough for a swimmer to climb. */
function piles(k: Kit, L: XZ[], top = 2.35) {
  for (let i = 0; i + 1 < L.length; i++) {
    let [a, b] = [L[i], L[i + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (k.ground(a[0] / 2 + b[0] / 2 + nx * 6, a[1] / 2 + b[1] / 2 + nz * 6) > k.ground(a[0] / 2 + b[0] / 2 - nx * 6, a[1] / 2 + b[1] / 2 - nz * 6)) [a, b] = [b, a]; // +x to the water
    const ox = (-(b[1] - a[1]) / l) * 5.3, oz = ((b[0] - a[0]) / l) * 5.3, p = k.wall(a[0] + ox, a[1] + oz, b[0] + ox, b[1] + oz, 0), D = p.draw, n = Math.round(l / 1.7), w = l / n, c = [0xa9704f, 0x9a6246, 0xb57d59];
    D.quad([-0.02, -0.8, l / 2], [-0.02, -0.8, -l / 2], [-0.02, top, -l / 2], [-0.02, top, l / 2], 0x95603f, G); // one sheet behind them, which stays when the piles are too narrow to be drawn
    for (let j = 0; j < n; j++) { const z = -l / 2 + (j + 0.5) * w, o = j % 2 ? 0 : 0.42; D.quad([o, -0.8, z + w * 0.36], [o, -0.8, z - w * 0.36], [o, top, z - w * 0.36], [o, top, z + w * 0.36], c[(j * 7) % 3], G); D.quad([0.42 - o, -0.8, z + w * 0.64], [o, -0.8, z + w * 0.36], [o, top, z + w * 0.36], [0.42 - o, top, z + w * 0.64], 0x7a4c38, G, true); }
    D.box(0.2, top - 0.12, 0, 0.8, 0.3, l + 0.2, 0x7d553f, G); p.block([[-0.4, -l / 2], [0.4, -l / 2], [0.4, l / 2], [-0.4, l / 2]], -1.5, top);
    const m = Math.round(l / 6); for (let j = 0; j < m; j++) { const at = (t: number, x: number): [number, number, number] => { const z = l / 2 - (l * t) / m, y = x > -1 ? top : Math.max(top, p.under(x, z)) + 0.02; return [x, y, z]; }, q = [at(j, 0), at(j, -10), at(j + 1, -10), at(j + 1, 0)] as const; D.quad(q[3], q[2], q[1], q[0], 0xbdb6a5, M.ROCK, true); p.floors.quad(p.world(...q[0]), p.world(...q[1]), p.world(...q[2]), p.world(...q[3]), 0.5); }
  }
}

/** The power station on the island: rows of portals of thin grey lattice that carry the lines, and three transformers between walls against fire. Places after the map, looks after an
 *  aerial photograph of 2024. The survey had taken the lattice for trees. */
export function powerYard(k: Kit) {
  const Z = 0xb4babc, INS = 0x7c5a48; k.cast = 150;
  /** One upright lattice from a to b with its lower edge `y` over the ground. */
  const truss = (a: XZ, b: XZ, y: number, d = 1.1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), 4.6), D = p.draw, n = Math.max(2, Math.round(l / 2.6)); for (const u of [y, y + d]) D.beam([-l / 2, u, 0], [l / 2, u, 0], 0.16, Z, G); for (let i = 0; i < n; i++) D.beam([-l / 2 + (l * i) / n, y + (i % 2 ? d : 0), 0], [-l / 2 + (l * (i + 1)) / n, y + (i % 2 ? 0 : d), 0], 0.09, Z, G); };
  const leg = (x: number, z: number, h: number) => { const p = k.at(x, z, 0.28), D = p.draw, w = 0.42, top = h + 4.6 - p.y; for (const [u, v] of [[-w, -w], [w, -w], [w, w], [-w, w]]) D.beam([u, -0.3, v], [u * 0.6, top, v * 0.6], 0.11, Z, G); for (let i = 0; i < 4; i++) { const y0 = (top * i) / 4, y1 = (top * (i + 1)) / 4, s = i % 2 ? 1 : -1; for (const e of [w * 0.8, -w * 0.8]) { D.beam([-s * w * 0.8, y0, e], [s * w * 0.8, y1, e], 0.07, Z, G); D.beam([e, y0, s * w * 0.8], [e, y1, -s * w * 0.8], 0.07, Z, G); } } D.box(0, 0.1, 0, 1.5, 0.5, 1.5, 0xa9a498, CUT, 'b'); p.block([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], -0.3, 6); };
  const portals: [XZ, XZ][] = [[[-307, 2138], [-302, 2120]], [[-276, 2146], [-271, 2128]], [[-238, 2156], [-233, 2137]], [[-256, 2116], [-252, 2097]], [[-218, 2126], [-214, 2107]]], mid = ([a, b]: [XZ, XZ]): XZ => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  for (const q of portals) { const [a, b] = q, m = mid(q); for (const [x, z] of [a, m, b]) leg(x, z, 12.4); for (const y of [7.4, 11.3]) truss(a, b, y); }
  for (const [i, j] of [[0, 1], [1, 2], [3, 4]]) for (const e of [0, 1] as const) truss(portals[i][e], portals[j][e], 11.3);
  // Bars on stacks of brown glass under them, and the switches they lead to.
  for (const [a, b] of [[[-297, 2136], [-229, 2156]], [[-295, 2127], [-225, 2141]], [[-253, 2111], [-206, 2126]], [[-250, 2101], [-206, 2111]]] as [XZ, XZ][]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), 4.6), D = p.draw, n = Math.round(l / 9); for (const s of [-1.6, 0, 1.6]) D.beam([-l / 2, 5.1, s], [l / 2, 5.1, s], 0.12, 0xc9cdce, G); for (let i = 0; i <= n; i++) { const x = -l / 2 + (l * i) / n; D.box(x, 3.5, 0, 0.24, 0.24, 3.8, Z, G); D.box(x, 1.6, 0, 0.26, 3.8, 0.26, Z, G, 'b'); p.post(x, 0, 0.2, -0.3, 4); for (const s of [-1.6, 0, 1.6]) D.cyl(x, s, 3.6, 5, 0.17, 0.12, 6, INS, M.GLOSS); } }
  for (const [x, z] of [[-393, 2085], [-379, 2079], [-366, 2071]]) { const p = k.at(x, z, 0.52), D = p.draw, c = 0x9aa3a2; p.box(0, 2.1, 0, 4.2, 3.9, 6.2, c, G, 'b'); D.box(0, 0.05, 0, 6, 0.5, 8, 0xa9a498, CUT, 'b'); for (const s of [1, -1]) for (let i = 0; i < 5; i++) D.box(s * 2.7, 2, -2.4 + i * 1.2, 1, 3, 0.24, 0x8b9493, G); D.cyl(-0.6, 0, 4, 4.5, 0.5, 0.5, 8, c, G); D.box(-0.6, 4.9, 0, 1.1, 1, 4.2, c, G); for (const s of [-1.8, 0, 1.8]) { D.cyl(1.2, s, 4, 6.1, 0.24, 0.13, 7, INS, M.GLOSS); D.ball(1.2, 6.2, s, 0.16, 0.16, 0.16, 5, 0xc9cdce, G); } }
  for (const [a, b] of [[[-404, 2082], [-397, 2094]], [[-388, 2077], [-383, 2087]], [[-375, 2069], [-370, 2079]], [[-361, 2061], [-356, 2071]]] as [XZ, XZ][]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0])); p.box(0, 3.1, 0, l, 7, 0.4, 0xa7a297, CUT, 'b'); }
}
