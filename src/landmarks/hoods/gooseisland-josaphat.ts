import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { around, core, rect } from '../exteriors/churches';
import type { Kit, Place } from '../exteriors/kit';
import { bar, cross, pitched, roofed, stage } from '../exteriors/roofs';
import { words } from '../exteriors/townhouses';

/** Saint Josaphat at Southport and Belden, 1902, after photographs: cream brick over a floor of limestone, two square towers with gables on every side,
 *  little round turrets on their corners and spires of green copper, a rose window under a tall arch between them, a stone porch with a gable. The walls of the
 *  nave come from the book; the front, the towers and the red roof are here. */
const B = M.BRICK, CUT = M.CONCRETE, Q = Math.PI / 2, CREAM = 0xd6c6a0, STONE = 0xd3cab4, LINE = 0x7d6650, WARM = 0xbfa884, COPPER = 0x79b59b, DARK = 0x25282a, TILE = 0xa04a34;
const ring = (n: number, r: number, f: (z: number, y: number, a: number, b: number, c: number, i: number) => void) => { for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n; f(Math.cos(a) * r, Math.sin(a) * r, Math.cos(b) * r, Math.sin(b) * r, a, i); } };
/** Half a ring standing out from the wall, as in an arch of several orders. */
export function hoop(D: Shape, x: number, y: number, z: number, r: number, w: number, d: number, color: number, n = 12) {
  ring(n, 1, (c0, s0, c1, s1) => { const P = (c: number, s: number, e: number, h: number) => [x + h, y + s * e, z + c * e]; D.quad(P(c0, s0, r, d), P(c0, s0, r + w, d), P(c1, s1, r + w, d), P(c1, s1, r, d), color, CUT); D.quad(P(c0, s0, r + w, d), P(c0, s0, r + w, 0), P(c1, s1, r + w, 0), P(c1, s1, r + w, d), color, CUT); D.quad(P(c0, s0, r, 0), P(c0, s0, r, d), P(c1, s1, r, d), P(c1, s1, r, 0), color, CUT); });
}
/** Dark opening with a round top. */
export function hole(D: Shape, x: number, y: number, z: number, w: number, h: number, color = DARK, code = 0) { const r = w / 2, f = h - r; D.quad([x, y, z + r], [x, y, z - r], [x, y + f, z - r], [x, y + f, z + r], color, code); ring(r < 0.6 ? 4 : 8, r, (a, b, c, d) => D.tri([x, y + f, z], [x, y + f + d, z + c], [x, y + f + b, z + a], color, code)); }

const HALF = 3.95, LOW = 28, UP = 31.3;
function tower(p: Place, z: number) {
  const D = p.draw, x = -HALF + 0.8, h = HALF;
  D.box(x, LOW / 2 - 0.3, z, h * 2, LOW + 0.6, h * 2, CREAM, B, 'tb'); D.box(x, (LOW + UP) / 2, z, h * 2 - 0.5, UP - LOW + 0.1, h * 2 - 0.5, CREAM, B, 'b'); D.box(x, 2.15, z, h * 2 + 0.24, 5.5, h * 2 + 0.24, STONE, M.STONE, 'b'); D.box(x, 5, z, h * 2 + 0.4, 0.22, h * 2 + 0.4, STONE, CUT);
  p.block(rect(x - h, x + h, z - h, z + h), -0.5, UP + 1); p.block(rect(x - 1.6, x + 1.6, z - 1.6, z + 1.6), UP, 37);
  D.box(x, 21, z, h * 2 + 0.3, 0.24, h * 2 + 0.3, LINE, CUT); D.box(x, LOW, z, h * 2 + 0.7, 0.3, h * 2 + 0.7, LINE, CUT); D.box(x, UP, z, h * 2 + 0.2, 0.26, h * 2 + 0.2, LINE, CUT); D.box(x, 19.4, z, h * 2 + 0.14, 0.2, h * 2 + 0.14, STONE, CUT);
  for (const i of [1, -1]) for (const j of [1, -1]) { // piers on the corners up to the bells, turrets over them
    D.box(x + i * (h - 0.62), 12.6, z + j * (h - 0.62), 1.5, 26, 1.5, CREAM, B, 'tb'); D.box(x + i * (h - 0.62), 25.7, z + j * (h - 0.62), 1.6, 0.3, 1.6, STONE, CUT);
    const u = x + i * (h - 0.45), v = z + j * (h - 0.45), t = Math.PI / 8; stage(D, u, v, UP + 0.1, UP + 1.2, 0.72, 0.86, 8, CREAM, CUT, { turn: t }); stage(D, u, v, UP + 1.2, UP + 2.5, 0.7, 0.7, 8, STONE, CUT, { turn: t }); stage(D, u, v, UP + 2.5, UP + 2.72, 0.95, 0.95, 8, LINE, CUT, { turn: t, cap: true }); stage(D, u, v, UP + 2.7, UP + 5, 0.8, 0.1, 8, WARM, CUT, { turn: t }); D.ball(u, UP + 5.1, v, 0.17, 0.2, 0.17, 5, WARM);
    for (let q = 0; q < 8; q += i > 0 ? 1 : 2) { const a = q * (Math.PI / 4), c = Math.cos(a) * 0.68, s = Math.sin(a) * 0.68; D.box(u + c, UP + 1.85, v + s, 0.24, 0.8, 0.24, DARK, 0, 'tb'); }
  }
  around(p, x, z, h, (E, i) => {
    const full = !i || i === (z > 0 ? 3 : 1); // the front and the side to the street get the small things
    // The window of the bells: two openings with a column under one arch.
    hoop(E, 0, 24.4, 0, 1.5, 0.45, 0.16, STONE); for (const s of [1, -1]) { hole(E, 0.03, 21.2, s * 0.72, 1.16, 4.1, 0x2b2c2b, M.LOUVER); E.box(0.1, 22.8, s * 1.62, 0.2, 3.4, 0.24, STONE, CUT, 'k'); } E.cyl(0.16, 0, 21.2, 24.3, 0.14, 0.13, 8, STONE); hole(E, 0.02, 24.1, 0, 2.9, 1.75, WARM);
    if (full) { for (let j = 0; j < 7; j++) E.box(0.06, 20.2, -1.95 + j * 0.65, 0.1, 0.95, 0.3, WARM, 0, 'ktb'); for (let j = 0; j < 9; j++) E.box(0.08, 19.1, -2.8 + j * 0.7, 0.14, 0.3, 0.32, STONE, 0, 'kt'); }
    for (const s of [1, -1]) E.box(0.02, 17, s * 0.62, 0.06, 2.1, 0.42, DARK, 0, 'k'); E.box(0.02, 9.6, 0, 0.06, 1.5, 0.4, DARK, 0, 'k'); E.box(0.06, 8.75, 0, 0.12, 0.16, 0.8, STONE, CUT); hole(E, 0.17, 2.1, 0, 0.62, 1.6);
    // Balcony on brackets before three arches between short columns.
    for (const s of [-1.5, -0.5, 0.5, 1.5]) E.box(0.35, LOW - 0.55, s, 0.7, 0.75, 0.24, WARM, CUT, 'k'); E.box(0.42, LOW + 0.05, 0, 0.9, 0.24, 4.1, STONE, CUT); E.box(0.78, LOW + 0.62, 0, 0.16, 1, 4.1, STONE, CUT); for (const s of [1, -1]) E.box(0.4, LOW + 0.62, s * 1.98, 0.7, 1, 0.14, STONE, CUT); E.box(0.78, LOW + 1.18, 0, 0.3, 0.16, 4.3, LINE, CUT); if (full) for (let j = 0; j < 5; j++) hole(E, 0.87, LOW + 0.28, -1.6 + j * 0.8, 0.42, 0.66, 0x5d5140);
    for (const s of [-1.15, 0, 1.15]) hole(E, -0.21, LOW + 0.9, s, 0.92, 2.5); for (const s of [-0.58, 0.58]) { E.cyl(-0.08, s, LOW + 0.9, LOW + 2.7, 0.16, 0.14, 8, WARM); E.box(-0.08, LOW + 2.85, s, 0.4, 0.26, 0.42, WARM, CUT); }
  });
  for (let i = 0; i < 4; i++) { // a gable on every side, a round eye in it
    const a = i * Q, c = Math.cos(a), s = -Math.sin(a), H = h - 0.1; pitched(D, [x + c * H, z + s * H], [x + c * 0.8, z + s * 0.8], 2.7, UP + 0.1, UP + 4.4, WARM, CUT, { wall: CREAM, wallCode: B });
    p.frame(x + c * H, 0, z + s * H, a); for (const e of [1, -1]) bar(D, [0.04, UP + 0.05, e * 2.85], [0.04, UP + 4.65, 0], 0.3, WARM, CUT); D.disc(0.05, UP + 2.4, 0, 0.42, 12, STONE, CUT, 1); D.disc(0.08, UP + 2.4, 0, 0.27, 12, DARK, 0, 1); p.frame();
  }
  stage(D, x, z, UP + 0.4, 39.6, 3.5, 0.28, 8, COPPER, 0, { turn: Math.PI / 8 }); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * (Math.PI / 4); D.beam([x + Math.cos(a) * 3.5, UP + 0.4, z + Math.sin(a) * 3.5], [x + Math.cos(a) * 0.3, 39.6, z + Math.sin(a) * 0.3], 0.13, 0x669f87); }
  stage(D, x, z, 39.5, 39.75, 0.55, 0.55, 8, 0x4d6b60, 0, { cap: true }); stage(D, x, z, 39.7, 40.5, 0.24, 0.16, 8, 0x4d6b60); D.ball(x, 40.6, z, 0.26, 0.24, 0.26, 6, 0x4d6b60); cross(D, x, z, 40.7, 1.7, 0x3f4a45, 0, Q);
}

export function josaphat(k: Kit) {
  const p = k.wall(-1090.76, -419.04, -1089.47, -390.22), D = p.draw, L = 28.85, z0 = L / 2 - HALF + 0.25;
  for (const s of [1, -1]) tower(p, s * z0);
  // Between them the front, higher than the roof behind it.
  const w = z0 - HALF, X = 0.12, T = 27.2, S0 = 20.8; D.quad([X, -0.6, w], [X, -0.6, -w], [X, S0, -w], [X, S0, w], CREAM, B); D.quad([X, S0, w], [X, S0, -w], [X, T, 0], [X, T, 0], CREAM, B); D.quad([X - 1, 15, -w], [X - 1, 15, w], [X - 1, S0, w], [X - 1, S0, -w], CREAM, B); D.quad([X - 1, S0, -w], [X - 1, S0, w], [X - 1, T, 0], [X - 1, T, 0], CREAM, B);
  p.block(rect(X - 1, X, -w, w), -0.5, S0 + 2.4);
  for (const s of [1, -1]) { D.quad([X - 1.1, S0 + 0.1, w * s], [X + 0.25, S0 + 0.1, w * s], [X + 0.25, T + 0.25, 0], [X - 1.1, T + 0.25, 0], WARM, CUT, true); bar(D, [X + 0.1, S0 - 0.1, s * w], [X + 0.1, T + 0.1, 0], 0.4, WARM, CUT); for (let i = 0; i < 8; i++) { const e = (i + 0.5) / 8, y = S0 + (T - S0) * (1 - e) - 1.15; hole(D, X + 0.03, y - 0.35, s * w * e, 0.62, 0.95, WARM); D.box(X + 0.1, y + 0.72, s * w * e, 0.2, 0.2, 0.86, STONE, CUT, 'k'); } }
  cross(D, X - 0.3, 0, T + 0.1, 2, STONE, CUT, Q);
  p.frame(X, 0, 0);
  { // A saint in a niche.
    D.box(0.35, 19.7, 0, 0.7, 0.4, 1.1, STONE, CUT); stage(D, 0.3, 0, 18.4, 19.6, 0.05, 0.5, 6, STONE, CUT); hole(D, 0.04, 19.9, 0, 1.2, 2.5, WARM); D.cyl(0.35, 0, 19.9, 21.2, 0.32, 0.2, 8, STONE); D.ball(0.35, 21.4, 0, 0.17, 0.2, 0.17, 6, STONE); pitched(D, [0.85, 0], [0, 0], 0.85, 22.3, 23.5, STONE, CUT); for (const s of [1, -1]) D.cyl(0.7, s * 0.6, 19.9, 22.3, 0.09, 0.09, 6, STONE); }
  // The rose under its arch, five narrow windows below it.
  const yc = 13.9, R = 2.55; hole(D, 0.03, 8.4, 0, R * 2, yc - 8.4 + R, 0x8b8064); for (const [r, d] of [[2.55, 0.12], [2.82, 0.24], [3.09, 0.36]]) { hoop(D, 0, yc, 0, r, 0.27, d, WARM, 14); for (const s of [1, -1]) D.box(d / 2, 11.1, s * (r + 0.135), d, 5.6, 0.27, WARM, CUT, 'k'); }
  D.disc(0.1, yc - 0.15, 0, 2.3, 24, WARM, CUT, 1); D.disc(0.12, yc - 0.15, 0, 2.05, 24, STONE, CUT, 1); D.disc(0.15, yc - 0.15, 0, 0.52, 14, 0x34506a, M.SIGN, 1); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; D.disc(0.15, yc - 0.15 + Math.sin(a) * 1.32, Math.cos(a) * 1.32, 0.47, 12, i % 2 ? 0x34507a : 0x7a3a3c, M.SIGN, 1); D.disc(0.15, yc - 0.15 + Math.sin(a + 0.39) * 1.83, Math.cos(a + 0.39) * 1.83, 0.12, 8, DARK, 0, 1); }
  D.box(0.12, 11.3, 0, 0.24, 0.2, 5.1, WARM, CUT); for (const s of [-2, -1, 0, 1, 2]) hole(D, 0.07, 8.6, s, 0.7, 2.5, s % 2 ? 0x35506e : 0x6b4a34, M.SIGN); for (const s of [-1.5, -0.5, 0.5, 1.5]) D.cyl(0.14, s, 8.5, 10.8, 0.1, 0.1, 6, STONE);
  // Stone porch: a gable, an arch in five orders, columns, wooden doors; smaller doors on both sides under a row of blind arches.
  D.box(0.1, 2.6, 0, 0.26, 6.4, w * 2 - 0.1, STONE, M.STONE, 'kb'); D.box(0.2, 5.9, 0, 0.5, 0.3, w * 2, WARM, CUT); for (const s of [1, -1]) for (let i = 0; i < 4; i++) hole(D, 0.25, 4.75, s * (3.7 + i * 0.66), 0.42, 0.9, 0x8f8268);
  const Y = 0.8, sp = Y + 3.35, d = 1.7; for (const s of [1, -1]) { D.box(d / 2, sp / 2 - 0.2, s * 2.45, d, sp + 0.4, 1.5, STONE, CUT, 'kb'); D.box(d / 2 + 0.05, sp, s * 2.45, d + 0.2, 0.26, 1.7, WARM, CUT); p.bump(0, d, s > 0 ? 1.7 : -3.2, s > 0 ? 3.2 : -1.7, -0.5, 9); } p.bump(0, d, -1.7, 1.7, 5.4, 9);
  { const N = 14, r = 1.75, top = (z: number) => 9.5 - Math.abs(z) * 1.18; ring(N, r, (a, b, c, e) => { D.quad([d, sp + b, a], [d, top(a), a], [d, top(c), c], [d, sp + e, c], STONE, CUT, true); }); for (const s of [1, -1]) D.quad([d, sp, s * r], [d, sp, s * 3.2], [d, top(3.2), s * 3.2], [d, top(r), s * r], STONE, CUT, true); }
  for (const s of [1, -1]) { D.quad([0, 5.72, s * 3.2], [d, 5.72, s * 3.2], [d, 9.5, 0], [0, 9.5, 0], WARM, CUT, true); bar(D, [d + 0.02, 5.55, s * 3.4], [d + 0.02, 9.6, 0], 0.3, WARM, CUT); } cross(D, d, 0, 9.5, 1.1, STONE, CUT, Q); D.box(d + 0.02, 7.9, 0, 0.06, 0.9, 0.24, DARK);
  for (let j = 0; j < 4; j++) { hoop(D, 0.3 + j * 0.3, sp, 0, 1.3 + j * 0.13, 0.14, 0.24, j % 2 ? STONE : WARM, 12); for (const s of [1, -1]) D.cyl(0.42 + j * 0.3, s * (1.4 + j * 0.13), Y, sp, 0.09, 0.09, 6, j % 2 ? STONE : WARM); }
  hole(D, 0.28, Y, 0, 2.7, 4.7, 0x33302b, M.WINDOW); for (const s of [1, -1]) { D.box(0.34, Y + 1.35, s * 0.66, 0.1, 2.7, 1.25, 0x5a3b26, M.BOARDS); D.box(0.42, Y + 1.2, s * 0.14, 0.06, 0.34, 0.06, 0xc9a24a, M.GLOSS); } D.box(0.34, Y + 2.8, 0, 0.12, 0.18, 2.7, STONE, CUT);
  for (const s of [1, -1]) { hoop(D, 0.24, Y + 2.2, s * 4.7, 0.85, 0.24, 0.14, WARM); for (const e of [1, -1]) D.box(0.3, Y + 1, s * 4.7 + e * 0.97, 0.14, 2.4, 0.24, WARM, CUT); hole(D, 0.26, Y, s * 4.7, 1.7, 3.05, 0x33302b, M.WINDOW); D.box(0.32, Y + 1.1, s * 4.7, 0.08, 2.2, 1.6, 0x5a3b26, M.BOARDS); }
  p.frame();
  // Steps the whole way between the towers.
  p.floor(X, -w, 2.1, w, Y, 0xc9c3b4, CUT, Y + 0.5); p.stairs(3.3, p.under(3.6, 0), 0, 2.1, Y, 0, w * 2, 0xc9c3b4, CUT);
  // Red tiles over the nave, hipped above the choir.
  const E = 15.55, e = L / 2 + 0.35; roofed(p, [X - 0.9, 0], [-47.6, 0], e, E, 22.6, TILE, M.SHINGLE, { wall: CREAM, wallCode: B, hipB: 9 }); core(D, -40, -9, e - 1.5, E);
  for (const c of [[-1089.47, -390.22, -1042.07, -391.67], [-1047.78, -420.37, -1090.76, -419.04]]) {
    const q = k.wall(c[0], c[1], c[2], c[3]), G = q.draw, l = Math.hypot(c[2] - c[0], c[3] - c[1]), to = c[0] < -1080 ? 1 : -1, n = 7, step = (l - 8) / n; // the tower takes the first eight metres
    G.quad([0.05, 7, l / 2], [0.05, 7, -l / 2], [0.05, E, -l / 2], [0.05, E, l / 2], CREAM, B); G.quad([0.12, -1, l / 2], [0.12, -1, -l / 2], [0.12, 7, -l / 2], [0.12, 7, l / 2], 0x98948a, M.STONE); G.box(0.1, 7.05, 0, 0.4, 0.24, l, STONE, CUT, 'k'); G.box(0.25, 15.35, 0, 0.6, 0.4, l, 0x5b7a6d, 0, 'k'); G.box(0.14, 14.85, 0, 0.28, 0.24, l, WARM, CUT, 'k');
    for (let i = 0; i < n; i++) { const z = to * (l / 2 - 8 - (i + 0.5) * step), f = (y: number, u: number, w: number, h: number, c0: number, x = 0.09, m = 0) => hole(G, x, y, u, w, h, c0, m); for (let j = 0; j < 5; j++) f(13.7, z - step / 2 + 0.95 + (j * (step - 1.1)) / 5 + 0.4, 0.56, 0.95, WARM); hoop(G, 0.05, 11.5, z, 1.05, 0.34, 0.12, WARM); f(7.4, z, 2.1, 5.15, WARM); for (const s of [1, -1]) f(7.7, z + s * 0.5, 0.84, 3.9, 0x39424a, 0.12, M.WINDOW); G.disc(0.12, 11.85, z, 0.34, 10, 0x4b4256, M.WINDOW, 1); G.box(0.16, 10.8, z + (to * step) / 2, 0.24, 7.6, 0.8, CREAM, B, 'k'); }
  }
  // The board with the hours at the corner.
  const q = k.at(-1092.4, -388.9, Q * 1.5 + Math.PI); q.box(0, 0.8, 0, 0.14, 1.5, 1.3, 0x22262a, 0, 'b'); words(q, 'SAINT JOSAPHAT', 0.09, 1.0, 0, 1.1, 0.5, '#f3f0e4', '#24486e');
}

/** The parish school beside it, 1909: cream brick on a floor of darker brick, giant pilasters with gilded capitals, arched windows, a parapet that swells to an arch with
 *  a cross on it; and the canopy that joins the newer wing. */
export function josaphatSchool(k: Kit) {
  const p = k.wall(-1089.48, -370.56, -1088.67, -350.89), D = p.draw, L = 19.7, BASE = 0xb48f5e, FRAME = 0x33302c, GOLD = 0xc9a05c, F = 4.3, T = 14.2;
  D.quad([0.05, F, L / 2], [0.05, F, -L / 2], [0.05, T, -L / 2], [0.05, T, L / 2], CREAM, B); D.box(0.06, F / 2 - 0.3, 0, 0.24, F + 0.6, L, BASE, B, 'kb'); for (let y = 0.7; y < F - 0.3; y += 0.62) D.quad([0.19, y, L / 2], [0.19, y, -L / 2], [0.19, y + 0.07, -L / 2], [0.19, y + 0.07, L / 2], 0x8d6d45);
  D.box(0.16, F + 0.1, 0, 0.4, 0.3, L + 0.2, STONE, CUT, 'k'); D.box(0.12, 9.1, 0, 0.2, 0.16, 11.6, STONE, CUT, 'k');
  // Four pilasters carry the entablature over the middle bays.
  for (const z of [5.6, 2.95, -2.95, -5.6]) { D.box(0.2, 8, z, 0.4, 7, 0.95, CREAM, B, 'kb'); D.box(0.24, 4.6, z, 0.5, 0.6, 1.15, STONE, CUT, 'k'); D.box(0.26, 11.6, z, 0.52, 0.75, 1.15, GOLD, CUT, 'k'); for (const e of [1, -1]) D.ball(0.5, 11.85, z + e * 0.45, 0.14, 0.16, 0.14, 5, GOLD); D.box(0.26, 12.05, z, 0.6, 0.18, 1.35, STONE, CUT, 'k'); }
  D.box(0.2, 12.45, 0, 0.5, 0.6, L, CREAM, CUT, 'k'); D.box(0.34, 13, 0, 0.8, 0.26, L + 0.5, 0x8b8268, CUT, 'k'); for (let i = 0; i < 30; i++) D.box(0.32, 12.8, -L / 2 + (i + 0.5) * (L / 30), 0.5, 0.18, 0.28, STONE, 0, 'k');
  // The parapet: level at the sides, an arch over the middle.
  const N = 12, a = 6.3, top = (z: number) => (Math.abs(z) < a ? 15.1 + 1.7 * Math.sqrt(Math.max(0, 1 - (z / a) ** 2)) : 14.9);
  for (let i = 0; i < N; i++) { const z0 = -a + (2 * a * i) / N, z1 = -a + (2 * a * (i + 1)) / N; D.quad([0.12, 13.1, z1], [0.12, 13.1, z0], [0.12, top(z0), z0], [0.12, top(z1), z1], CREAM, B); D.quad([-0.4, 13.1, z0], [-0.4, 13.1, z1], [-0.4, top(z1), z1], [-0.4, top(z0), z0], CREAM, B); D.quad([-0.45, top(z0) + 0.12, z0], [-0.45, top(z1) + 0.12, z1], [0.3, top(z1) + 0.12, z1], [0.3, top(z0) + 0.12, z0], STONE, CUT, true); D.quad([0.3, top(z1) - 0.12, z1], [0.3, top(z0) - 0.12, z0], [0.3, top(z0) + 0.12, z0], [0.3, top(z1) + 0.12, z1], STONE, CUT); }
  for (const s of [1, -1]) { D.box(-0.14, 14, s * 8.1, 0.54, 1.8, 3.6, CREAM, B, 'b'); D.box(-0.08, 14.95, s * 8.1, 0.8, 0.2, 3.7, STONE, CUT); D.box(-0.1, 14.6, s * 6.4, 0.7, 1.9, 0.8, CREAM, CUT); D.box(0.13, 14, s * 8.1, 0.06, 0.9, 2.4, STONE, 0, 'k'); }
  cross(D, -0.1, 0, 16.9, 1.5, 0x5e8f7a, 0, Q);
  // Windows: arched on the second floor, plain ones above.
  const pane = (y: number, z: number, w: number, h: number) => { D.box(0.08, y + h / 2, z, 0.1, h + 0.3, w + 0.3, STONE, CUT, 'k'); D.quad([0.14, y, z + w / 2], [0.14, y, z - w / 2], [0.14, y + h, z - w / 2], [0.14, y + h, z + w / 2], 0x39434a, M.GLASS); D.box(0.15, y + h * 0.52, z, 0.05, 0.08, w, FRAME, 0, 'k'); D.box(0.15, y + h / 2, z, 0.05, h, 0.07, FRAME, 0, 'k'); D.box(0.2, y - 0.1, z, 0.34, 0.16, w + 0.5, STONE, CUT, 'k'); };
  for (const z of [-4.3, -0.85, 0.85, 4.3]) { hoop(D, 0.05, 7.6, z, 0.62, 0.26, 0.12, STONE, 10); hole(D, 0.12, 5.6, z, 1.24, 2.62, 0x39434a, M.GLASS); D.box(0.14, 6.6, z, 0.05, 0.08, 1.2, FRAME, 0, 'k'); D.box(0.2, 5.5, z, 0.3, 0.16, 1.6, STONE, CUT, 'k'); }
  pane(9.5, 0.85, 1.25, 1.9); pane(9.5, -0.85, 1.25, 1.9); for (const z of [-4.3, 4.3]) pane(9.5, z, 1.2, 1.9); for (const s of [1, -1]) { pane(5.7, s * 7.9, 1.1, 2); pane(9.5, s * 7.9, 1.1, 1.9); D.box(0.24, 2.1, s * 7.9, 0.1, 1.7, 1, 0x39434a, M.GLASS, 'k'); D.box(0.24, 2.1, s * 4.4, 0.1, 1.7, 1, 0x39434a, M.GLASS, 'k'); }
  // The door in stone, the name over it.
  D.box(0.2, 1.9, 0, 0.36, 4.4, 3.8, STONE, CUT, 'kb'); D.box(0.4, 1.6, 0, 0.06, 3.3, 2.4, FRAME, M.BOARDS, 'kb'); for (const s of [1, -1]) D.box(0.44, 1.5, s * 0.58, 0.04, 1.6, 0.7, 0x5b6a70, M.GLASS, 'k'); words(p, 'SAINT JOSAPHAT SCHOOL', 0.4, 3.75, 0, 3.4, 0.4, '#5a4f3c', '#d3cab4'); D.box(0.7, 0.06, 0, 1.2, 0.24, 3.4, 0xbdb6a6, CUT, 'k'); D.disc(0.1, 11.1, 0, 0.42, 12, STONE, CUT, 1);
  // Flat roof on brick piers before the way into the wing.
  const q = k.wall(-1088.67, -351.2, -1088.4, -343), E = q.draw; q.box(1.1, 4.1, 0, 3.4, 0.45, 9.6, 0x4a4540, 0); for (const z of [3.6, -3.4]) q.box(2.2, 1.7, z, 0.6, 4.4, 0.6, 0xa87a4c, B, 'b'); E.box(0.06, 1.7, 0, 0.12, 3.4, 5.2, 0x35404a, M.GLASS, 'k'); for (const z of [-1.3, 0, 1.3]) E.box(0.13, 1.7, z, 0.06, 3.4, 0.09, FRAME, 0, 'k'); E.box(2.75, 4.1, 0, 0.04, 0.2, 9.6, 0x6b645c);
}
