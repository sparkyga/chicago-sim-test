import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { canopy } from '../exteriors/facade';
import { box, group, quarter, write, type Kit } from '../exteriors/kit';
import { stage, type XZ } from '../exteriors/roofs';
import { rectangle, to } from './southport-play';
import { balcony } from './southport-rows';
import { shop } from './southport-shops';
import { light, sides, type Look } from './southport-tied';

/** Roscoe Street west of Damen, house by house after photos of the 2000s and 2010s: shop fronts, cloths, a corner tower. The walls come from the pages of the book, the signs say what was sold there. */
const B = M.BRICK, CUT = M.CONCRETE, Q = Math.PI / 8, INK = 0x1d2023;
const sheet = (S: Shape, x: number, z0: number, z1: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);

/** 2000, at Damen: a round tower of white boards on a green hood, under a tall cone. */
const LEAF: Look = { body: 0xdfe0d8, line: 0x2f6b52, sash: 0x2f6b52, panel: 0xcfd2c9 };
function cone(k: Kit) {
  shop(k, { a: [-2376.7, -2591.4], b: [-2371.6, -2591.4], top: 4.1, body: 0xb9ab8c, bar: INK, base: 1.2, bays: 'dw', band: [0xc9a24a, 0x2f6b52], sign: 'PUBLIC HOUSE', ink: '#e9c860', bg: '#24533f' });
  const p = shop(k, { a: [-2369.35, -2594.2], b: [-2369.75, -2608], top: 4.1, body: 0xb9ab8c, bar: INK, base: 1.2, bays: 'wdww', band: [0x2f6b52, 0x2f6b52] }), S = p.draw, [u, v] = to(p, [-2370.7, -2592.5]), r = 1.9, t = { turn: Q };
  stage(S, u, v, -0.4, 2.9, r - 0.1, r - 0.1, 8, 0xb9ab8c, B, t); stage(S, u, v, 2.8, 4.7, r + 0.35, r + 0.1, 8, 0x2f6b52, M.BOARDS, t); stage(S, u, v, 4.7, 10.9, r, r, 8, LEAF.body, M.BOARDS, t);
  sides(p, u, v, r, (D, w, i) => { for (const y of [4.9, 7.9]) light(D, w, y, y + 2.6, LEAF, i + y); D.box(0.06, 7.7, 0, 0.18, 0.12, w + 0.1, LEAF.line, 0, 'k'); });
  stage(S, u, v, 10.8, 11.15, r + 0.3, r + 0.3, 8, LEAF.line, 0, { turn: Q, cap: true }); stage(S, u, v, 11.15, 15.6, r + 0.2, 0.1, 8, 0x9a7468, M.SHINGLE, { turn: Q, cap: true }); stage(S, u, v, 15.5, 16, 0.16, 0.02, 8, 0x9a7468, 0, t);
  p.block(Array.from({ length: 8 }, (_, i): XZ => [u + Math.cos(Q + i * 2 * Q) * r, v + Math.sin(Q + i * 2 * Q) * r]), -0.5, 9.5);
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
/** 1924: balconies of the long courtyard. */
function court(k: Kit) {
  { const p = k.wall(-2251.1, -2591.8, -2237.2, -2592), S = p.draw; for (const z of [4.2, -4.2]) for (const y of [4.2, 7.3]) balcony(p, S, z, 3.2, y, 1.2); }
}
/** Belmont Avenue: 2107 and 2222, long iron balconies between the piers of brick. */
function rails(k: Kit) {
  { const p = k.wall(-2570.7, -2158.5, -2592.6, -2158.6), S = p.draw; for (const z of [7.2, 0, -7.2]) { S.box(0.14, 6.7, z + 3.6, 0.3, 14, 1.1, 0xa8694a, B, 'kb'); for (const y of [4.3, 7.5, 10.6]) balcony(p, S, z, 5.8, y, 1.1); } S.box(0.14, 6.7, -10.4, 0.3, 14, 1, 0xa8694a, B, 'kb'); }
  { const p = k.wall(-2847.4, -2179.4, -2817.8, -2180), S = p.draw; for (let i = 0; i < 6; i++) { const z = -14.1 + i * 5.64; S.box(0.16, 9, z, 0.34, 18.6, 1.1, 0x8c4d3e, B, 'kb'); for (let y = 5; y < 18; y += 3) S.box(0.17, y, z, 0.36, 0.22, 1.14, 0xd6ccb4, CUT, 'k'); if (i < 5) for (const y of [4.6, 8.2, 11.7, 15.2]) balcony(p, S, z + 2.82, 4.4, y, 0.9); } for (const z of [-5.6, 5.6]) canopy(p, 0.04, z, 4, 2.7, 0.9, 1.1, 0x2a86b8, 0.24); }
}
export function roscoe(g: Game) {
  quarter(g, 'roscoecourt', -2244, -2595, [['rocourt', -2244, -2592, 'chunk', court]]); group(g, 'sprails', -2700, -2170, 'chunk', rails);
  g.world.clearing(rectangle(-2372.5, -2596, -2358, -2582), { furniture: false, cars: false });
  quarter(g, 'roscoedamen', -2430, -2577, [['rocone', -2372, -2596, 'chunk', cone], ['ropanels', -2498, -2562, 'chunk', panels, thrift]]);
}
