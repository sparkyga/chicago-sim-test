import { M } from '../../game/art';
import { heap } from '../exteriors/works';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { glaze } from '../exteriors/facade';
import { stage, type XZ } from '../exteriors/roofs';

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
  stage(D, 0, 0, H, H + 0.4, 6.8, 6.8, n, 0xd9c196, CUT, { turn, cap: true }); stage(D, 0, 0, H + 0.4, H + 2.7, 5.2, 5.2, n, 0x6d8d94, M.GLASS, { turn });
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
  for (let i = 0; i + 3 < L.length; i += 2) { const a = [L[i], L[i + 1]], b = [L[i + 2], L[i + 3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0])), D = p.draw, rows = Math.round(h / 0.8), n = Math.max(1, Math.round(l / 1.6)); for (let r = 0; r < rows; r++) for (let j = 0; j < n; j++) D.box(-l / 2 + ((j + 0.5) * l) / n, r * 0.8 + 0.3, 0, l / n - 0.04, 0.78, 0.8, (r + j) % 3 ? 0xb4aea1 : 0xa29d92, CUT, r < rows - 1 ? 'b' : ''); D.box(0, -0.6, 0, l, 1.1, 0.78, 0xa29d92, CUT, 'tb'); p.block([[-l / 2, -0.4], [l / 2, -0.4], [l / 2, 0.4], [-l / 2, 0.4]], -1, rows * 0.8 - 0.1); }
}

/** The stone yard under the Halsted bridge: pale gravel in rows of cones along the wall, and the long belt that throws them up. */
export function yard32(k: Kit) {
  const line: XZ[] = [[22, 2432], [42, 2447.5], [66, 2456], [90, 2461.5], [114, 2467], [138, 2472.6], [156, 2477]];
  line.forEach(([x, z], i) => { const a = i < 2 ? -0.66 : -0.24; heap(k, x, z, 8.5, 6.4, 5.4, i % 2 ? 0xccc6b6 : 0xd3cdbd, a, i * 3 + 1); if (i > 1) { heap(k, x - 10.5, z + 6.5, 9, 6.6, 6.4, 0xc8c2b1, a, i * 5 + 2); if (i % 2) heap(k, x + 3, z + 12, 8.5, 6.2, 5.6, 0xd0cab9, a, i * 2); } });
  belt(k, [108, 2492], [20, 2462], 0.8, 13.5, 0x5a4136, 1, 4, 1.9); belt(k, [-4, 2478], [24, 2464], 1, 11.5, 0x35302d, 0.8, 2);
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
