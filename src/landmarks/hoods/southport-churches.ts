import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { around, pier } from '../exteriors/churches';
import { each, mine, win } from '../exteriors/facade';
import { box, group, write, type Kit } from '../exteriors/kit';
import { flat, pitched, type XZ } from '../exteriors/roofs';
import { light } from '../exteriors/windows';
import { House, door as leaf, sheet as face } from './northcenter-homes';
import { pickets, rectangle, to } from './southport-play';

/** The brick church of 1913 at Cornelia and Wolcott, long the Ascension Lutheran Church and a home since 1999, after a photo from the corner: a square tower with
 *  a cross of blue glass let into each side of it, the door in pointed rings of brick, a steep roof of grey slate, a porch toward Wolcott. */
const B = M.BRICK, CUT = M.CONCRETE, RED = 0xa2563f, TRIM = 0xc9bca4, SLATE = 0x656c6b, Q = Math.PI / 2;
const sheet = (S: Shape, x: number, a: number, b: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, b], [x, y0, a], [x, y1, a], [x, y1, b], c, m);
export function ascension(k: Kit) {
  // Frame: +x east, +z south. The nave runs from Cornelia (north) to the back.
  const X0 = -2186.2, X1 = -2174, Z0 = -2770, Z1 = -2743, y = k.ground(-2171, -2758), p = k.at((X0 + X1) / 2, (Z0 + Z1) / 2, 0, y), S = p.draw, W = (X1 - X0) / 2, L = (Z1 - Z0) / 2, E = 5.7, H = 10.4;
  const ring: XZ[] = [[-W, L], [W, L], [W, -L], [-W, -L]]; each(p, ring, (D, l, i) => { sheet(D, 0, -l / 2, l / 2, -1, E, i === 3 ? 0x94664f : RED, B); D.box(0.06, 1.95, 0, 0.16, 0.16, l, TRIM, CUT, 'k'); });
  pitched(S, [0, -L + 0.2], [0, L], W, E, H, SLATE, M.SHINGLE, { wall: RED, wallCode: B, over: 0.35 }); p.slopes([0, -L], [0, L], W, E, H); p.block(ring, -1, E);
  // The back: a lower part with a flat roof.
  { const q = mine(p, [[-2187.6, -2736.6], [-2173.2, -2736.4], [-2173.4, -2743], [-2187.8, -2743]]), h = 6.6; each(p, q, (D, l, i) => { sheet(D, 0, -l / 2, l / 2, -1, h, i === 3 ? 0x94664f : RED, B); D.box(0.05, h, 0, 0.3, 0.2, l + 0.1, TRIM, CUT); const n = Math.floor(l / 2.6); for (let j = 0; j < n; j++) for (const v of [1, 3.9]) win(D, 0.01, v, -l / 2 + (l * (j + 0.5)) / n, 1, 1.7, { cols: 1, rows: 2, frame: 0x26302e, trim: TRIM, head: 0.2, lit: (j + v) % 3 < 1 }); }); flat(S, q, h - 0.05, 0x8c867b, CUT); p.block(q, -1, h); }
  // Long sides: pointed windows between piers, low ones in pairs under them.
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const z = -L + 7.6 + i * 4.05; if (s > 0 && i === 3) continue; p.frame(s * W, 0, z, s > 0 ? 0 : Math.PI); const D = p.draw; light(D, 0.02, 2.75, 0, 1.55, 2.75, { pointed: true, trim: TRIM, plain: 0x33484a }); for (const e of [0.45, -0.45]) win(D, 0.01, 0.35, e, 0.7, 1.15, { cols: 1, rows: 1, frame: 0x26302e, trim: TRIM }); pier(p, 0, 2.02, 0.5, 0.5, 4.6, RED, B, TRIM); }
  // Skylights over the street.
  for (const z of [1, 4.4, 7.8]) { const t = 0.55, yy = E + (H - E) * (1 - t); p.frame(W * t, yy, z, 0); p.draw.quad([0.42, -0.3, 0.5], [0.42, -0.3, -0.5], [-0.4, 0.36, -0.5], [-0.4, 0.36, 0.5], 0x394a52, M.GLASS); }
  // The porch toward Wolcott: a gable of its own, a pointed door.
  { const z = -L + 7.6 + 3 * 4.05; p.frame(W, 0, z, 0); const D = p.draw, d = 2, w = 1.75; for (const s of [1, -1]) D.quad([s > 0 ? 0 : d, -1, s * w], [s > 0 ? d : 0, -1, s * w], [s > 0 ? d : 0, 3.9, s * w], [s > 0 ? 0 : d, 3.9, s * w], RED, B); sheet(D, d, -w, w, -1, 3.9, RED, B); pitched(D, [d, 0], [-1.2, 0], w, 3.9, 5.75, SLATE, M.SHINGLE, { wall: RED, wallCode: B, over: 0.18 }); D.beam([d + 0.05, 3.85, w + 0.15], [d + 0.05, 5.95, 0], 0.22, TRIM, CUT); D.beam([d + 0.05, 3.85, -w - 0.15], [d + 0.05, 5.95, 0], 0.22, TRIM, CUT); door(D, d, 1.3, 2.7, 0.2); p.bump(0, d, -w, w, -1, 4); }
  p.frame();
  // North gable with stepped shoulders, a wide window over a small one.
  { p.frame(-1.6, 0, -L, Q); const D = p.draw; for (const s of [1, -1]) D.beam([0, E + 0.1, s * (W + 0.1) - 1.6], [0, H + 0.35, -1.6], 0.4, TRIM, CUT); light(D, 0.02, 2.9, -0.9, 2.6, 4, { pointed: true, trim: TRIM, tone: 2 }); for (const z of [0, -1.8]) win(D, 0.01, 0.4, z, 0.9, 1.2, { cols: 1, rows: 1, frame: 0x26302e, trim: TRIM }); for (const z of [1.9, -3.7]) light(D, 0.02, 2.9, z, 0.8, 2.4, { pointed: true, trim: TRIM, plain: 0x33484a }); p.frame(); }
  // The tower at the corner.
  const [tx, tz] = to(p, [-2175.4, -2770.6]), h = 2.55, T = 15.6; p.block([[tx - h, tz - h], [tx + h, tz - h], [tx + h, tz + h], [tx - h, tz + h]], -1, T);
  around(p, tx, tz, h, (D, i) => {
    sheet(D, 0, -h, h, -1, T, RED, B); for (const s of [1, -1]) { D.box(0.1, 3, s * (h - 0.45), 0.26, 8, 0.96, RED, B, 'kb'); D.box(0.04, 10.8, s * (h - 0.4), 0.14, 7.8, 0.86, RED, B, 'kb'); } for (const [v, e] of [[6.95, 0.3], [2.1, 0.22]]) D.box(0.12, v, 0, e, 0.18, 2 * h + 0.3, 0x8c4a38, B, 'k');
    D.box(0.1, T - 0.35, 0, 0.24, 0.7, 2 * h + 0.2, RED, B, 'k'); D.box(0.06, T + 0.06, 0, 0.4, 0.16, 2 * h + 0.36, TRIM, CUT, 'k'); for (let j = 0; j < 5; j++) D.box(0.12, T - 0.95, -1.4 + j * 0.7, 0.2, 0.34, 0.3, RED, B, 'k');
    // The cross: blue and white glass behind thin leads.
    const c = 11; for (const [z0, z1, y0, y1] of [[-0.2, 0.2, c - 2.7, c + 1.75], [-0.85, -0.2, c + 0.25, c + 0.7], [0.2, 0.85, c + 0.25, c + 0.7]] as const) { sheet(D, 0.02, z0 - 0.07, z1 + 0.07, y0 - 0.07, y1 + 0.07, TRIM); const n = Math.max(1, Math.round((y1 - y0) / 0.45)); for (let j = 0; j < n; j++) sheet(D, 0.035, z0, z1, y0 + ((y1 - y0) * j) / n + 0.02, y0 + ((y1 - y0) * (j + 1)) / n - 0.02, [0x4f86a8, 0x9ec3d0, 0x3d6f94][(j + (z0 > 0 ? 1 : 0)) % 3], M.TAIL); }
    if (i === 1) { door(D, 0, 1.6, 3.4, 0.42); D.box(0.12, 5.6, 0, 0.12, 0.5, 1.5, TRIM, CUT, 'k'); for (let j = 0; j < 4; j++) D.box(0.5 + j * 0.32, 0.36 - j * 0.12, 0, 0.36, 0.28, 2.6, TRIM, CUT, 'b'); } else if (i === 0) light(D, 0.02, 2.7, 0.2, 1.2, 2.2, { pointed: true, trim: TRIM, plain: 0x33484a });
  });
  flat(S, [[tx - h, tz + h], [tx + h, tz + h], [tx + h, tz - h], [tx - h, tz - h]], T, 0x8c867b, CUT);
  // The iron fence along both streets with a gate at each door, evergreens beside the tower.
  const zN = -2776.2, xE = -2171.8; pickets(p, [[-2186.6, zN], [-2177.4, zN]], 1); pickets(p, [[-2173.6, zN], [xE, zN], [xE, -2752.8]], 1); pickets(p, [[xE, -2748.6], [xE, -2737.5]], 1);
  for (const [x, z, r, e] of [[-2178.9, -2774.2, 0.75, 3.3], [-2172.9, -2774.8, 0.6, 2.5], [-2184.6, -2773.6, 0.7, 1.6]]) { const [u, v] = to(p, [x, z]), g = p.under(u, v); S.ball(u, g + e * 0.42, v, r, e * 0.6, r, 7, 0x3c6b3c, M.FOLIAGE); p.post(u, v, r * 0.5, g, g + e * 0.7); }
  for (let i = 0; i < 9; i++) { const [u, v] = to(p, [-2172.8, -2766.4 + i * 1.35]); S.ball(u, p.under(u, v) + 0.35, v, 0.55, 0.62, 0.75, 5, i % 2 ? 0x4c7a3f : 0x58874a, M.FOLIAGE); }
}
/** A pointed doorway in rings of brick: `w` wide, `h` high to the point, `t` the rings. */
function door(D: Shape, x: number, w: number, h: number, t: number) {
  const N = 5, foot = h - w * 0.866, arc = (e: number, s: number, d: number) => Array.from({ length: N + 1 }, (_, i) => { const a = Math.acos(w / 2 / (w + e)) * (i / N); return [x + d, foot + (w + e) * Math.sin(a), s * ((w + e) * Math.cos(a) - w / 2)]; });
  sheet(D, x + 0.02, -w / 2, w / 2, 0, foot, 0x27403f, M.BOARDS); for (const s of [1, -1]) { const q = arc(0, s, 0.02); for (let i = 0; i < N; i++) { const a = q[i], b = q[i + 1], c = [x + 0.02, foot, 0], e = [x + 0.02, foot, 0]; D.quad(c, e, s > 0 ? b : a, s > 0 ? a : b, 0x33484a, M.GLASS, true); } }
  for (const [e0, e1, d, c] of [[0, t * 0.5, 0.1, 0x8c4a38], [t * 0.5, t, 0.2, RED], [t, t + 0.14, 0.26, TRIM]] as const) for (const s of [1, -1]) { D.box(x + d / 2, foot / 2, s * (w / 2 + (e0 + e1) / 2), d, foot, e1 - e0, c, B, 'kb'); const a = arc(e0, s, d), b = arc(e1, s, d), g = arc(e1, s, 0); for (let i = 0; i < N; i++) { D.quad(a[i], b[i], b[i + 1], a[i + 1], c, B, true); D.quad(b[i], g[i], g[i + 1], b[i + 1], c, B, true); } }
  D.box(x + 0.06, foot / 2, 0, 0.05, foot, 0.05, 0x1c2c2b); D.box(x + 0.05, foot, 0, 0.08, 0.1, w, 0x1c2c2b);
}

/** The church at Damen and Newport, after a photo from the corner: a broad hall of dark red brick, its gable climbing in steps, one great round window and two smaller ones over Damen,
 *  a doorway of pale stone at the corner under the board with the name, piers and round windows along Newport. */
function fellowship(k: Kit) {
  const h = new House(k, -2350.5, -2659.6, 21.3, 22.7, 3, Math.PI), S = h.S, r = h.w / 2, brick = 0x7f4a40, cap = 0xbfb5a2, glassy = 0x33484a; h.body(6.1, brick, B, { side: 0x865044 }).gable({ y: 6.1, top: 10, color: 0x5d5b58, wall: brick, wallCode: B, over: 0.05, trim: 0x6a625a });
  const steps: XZ[] = [[r, 6.7], [r * 0.82, 7.8], [r * 0.6, 9], [r * 0.36, 10.2], [r * 0.14, 10.9]]; steps.forEach(([u, y], i) => { const e = steps[i + 1]?.[0] ?? 0, y0 = i ? steps[i - 1][1] : 5.6; S.box(-0.12, (y0 + y) / 2, 0, 0.5, y - y0, u * 2, brick, B); for (const s of [1, -1]) S.box(-0.12, y + 0.08, (s * (u + e)) / 2, 0.62, 0.16, u - e + 0.06, cap, CUT); });
  light(S, 0.14, 3.1, 0, 3.1, 4.7, { trim: cap, plain: glassy }); for (const s of [1, -1]) { light(S, 0.14, 3.5, s * 4.3, 1.9, 3.5, { trim: cap, plain: glassy }); light(S, 0.14, 3.5, s * 7.6, 1.3, 2.5, { trim: cap, plain: glassy }); for (const u of [2.6, 5.9, 9.7]) { S.box(0.2, 3.1, s * u, 0.4, 7.4, 0.7, brick, B, 'b'); S.box(0.24, 6.85, s * u, 0.5, 0.18, 0.8, cap, CUT); } for (const u of s > 0 ? [4.3] : [4.3, 7.6]) win(S, 0.13, 0.7, s * u, 0.95, 1.5, { cols: 1, rows: 2, frame: 0x26302e, trim: cap }); } h.band(2.75, 0.18, cap, { code: CUT, x: 0.1 });
  const z = 7.7; S.box(0.2, 1.65, z, 0.42, 3.4, 2.6, cap, CUT); S.box(0.24, 3.4, z, 0.6, 0.2, 2.9, cap, CUT); for (const s of [0.47, -0.47]) leaf(S, 0.12, z + s, 0.9, 0x5a3a2c, { c: 0, g: 'top' }, 0.41); S.box(0.7, 0.03, z, 0.7, 0.2, 2.4, cap, CUT); h.p.board(2.7, 1.15, (c, W, H) => { box(c, 0, 0, W, H, '#22345a'); write(c, 'CHRISTIAN', W / 2, H * 0.3, W * 0.8, H * 0.3, '#f1ece0'); write(c, 'FELLOWSHIP CHURCH', W / 2, H * 0.7, W * 0.9, H * 0.28, '#f1ece0'); }, 0.45, 4.35, z, { px: 64 });
  h.on('l', (D, at) => { for (let i = 0; i < 6; i++) { const u = 2.7 + i * 3.5; light(D, 0.02, 2.9, at(u), 1.35, 2.7, { trim: cap, plain: glassy }); win(D, 0.01, 0.6, at(u), 0.9, 1.3, { cols: 1, rows: 1, frame: 0x26302e, trim: cap }); D.box(0.16, 2.5, at(u + 1.75), 0.34, 6.4, 0.66, 0x865044, B, 'b'); D.box(0.18, 5.75, at(u + 1.75), 0.42, 0.16, 0.76, cap, CUT); } }).on('r', (D, at) => { for (let i = 0; i < 5; i++) win(D, 0.01, 2.2, at(3 + i * 4), 1.1, 2.4, { cols: 1, rows: 2, frame: 0x26302e, trim: cap }); }); face(S, 0.015, 0.2, 0.32, -r, r, cap, CUT);
}
export function churches(g: Game) {
  g.world.clearing(rectangle(-2350.8, -2670.8, -2327.2, -2648.5), { cars: false, buildings: true, doors: true, furniture: false }); group(g, 'spfellowship', -2339, -2660, 'chunk', fellowship);
  g.world.clearing(rectangle(-2188.4, -2773.5, -2172.6, -2736), { cars: false, buildings: true, doors: true }); g.world.clearing(rectangle(-2187, -2777, -2171.4, -2769), { trees: false, cars: false, furniture: false, plants: true }); g.world.clearing(rectangle(-2173, -2777, -2171.2, -2737), { trees: false, cars: false, furniture: false, plants: true });
  g.world.clearing(rectangle(-2181, -2785, -2163, -2772.4), { cars: false, furniture: false });
  group(g, 'ascension', -2179, -2757, 'chunk', ascension);
}
