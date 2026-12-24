import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { arcade, win } from '../exteriors/facade';
import { SERIF, write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';

/** Pulaski Park's fieldhouse of 1912 to 1914, after photographs and the nomination for the National Register: a long hall under a steep roof of pale green tile
 *  that comes down over a veranda on Blackhawk Street, six dormers in it, a brick tower beside the way in, a gabled block with half-timbering at either end and a
 *  gymnasium behind each. Toward the park a loggia of dark timber runs along the hall, with broad arched windows over it. */
const B = M.BRICK, CUT = M.CONCRETE, Q = Math.PI / 2, BRICK = 0xbb9a70, STONE = 0xcfc5af, WOOD = 0x4b392d, BOARD = 0x5a473a, TILE = 0xa6bd97, COPPER = 0x5a9d8b, WHITE = 0xe6e0d0, IRON = 0x24282a, IVY = 0x4d7a3a;
/** The mapped outline. */
export const PULASKI: XZ[] = [[-1142.69, 1451.15], [-1142.19, 1472.35], [-1137.96, 1472.25], [-1137.29, 1500.35], [-1122.96, 1500.01], [-1123.54, 1475.04], [-1087.32, 1474.19], [-1086.79, 1496.81], [-1071.89, 1496.46], [-1072.41, 1474.54], [-1067.97, 1474.44], [-1068.56, 1449.39]];
/** Frame: the middle of the front on Blackhawk Street. u runs east, v south, away from the street. */
const AT: [number, number, number, number] = [-1105.62, 1450.27, 0.0237, 5.35];
const N = Q, S_ = -Q, E = 0, W = Math.PI;
/** Eaves over the veranda, ridge, slope and the wall over the loggia. */
const EAVE = 3.75, RIDGE = 13.6, RV = 11.9, K = (RIDGE - EAVE) / RV, BACK = 19.6, U0 = -11.2, U1 = 18.6;

/** Dark timbers on a wall that faces +x: posts, rails, and braces in every other field. */
function timber(D: Shape, x: number, z0: number, z1: number, y0: number, y1: number, n: number, o: { mid?: number; brace?: boolean } = {}) {
  const w = (z1 - z0) / n, post = (z: number, a: number, b: number, t = 0.2) => D.box(x + 0.05, (a + b) / 2, z, 0.12, b - a, t, WOOD, 0, 'k');
  for (let i = 0; i <= n; i++) post(z0 + w * i, y0, y1); for (const y of [y0 + 0.12, y1 - 0.12, ...(o.mid ? [o.mid] : [])]) D.box(x + 0.055, y, (z0 + z1) / 2, 0.14, 0.24, z1 - z0 + 0.2, WOOD, 0, 'k');
  if (o.brace !== false) for (let i = 0; i < n; i += n > 2 ? n - 1 : 1) { const a = z0 + w * i, b = a + w, m = o.mid ?? y1, s = i ? -1 : 1, [p, q] = s > 0 ? [a, b] : [b, a]; D.quad([x + 0.06, y0, p + 0.12], [x + 0.06, y0, p - 0.12], [x + 0.06, m, q - 0.12], [x + 0.06, m, q + 0.12], WOOD, 0, true); }
}
/** Gable over a wall that faces +x, its tip cut off by a small slope; timbers in it. `half` is half the wall, `e` the eaves, `t` the ridge. */
function gable(D: Shape, half: number, e: number, t: number, brick: number, code: number, clip: number) {
  const at = (y: number) => half * (t - y) / (t - e), c = t - clip, h = at(c); D.quad([0, e, half], [0, e, -half], [0, c, -h], [0, c, h], brick, code);
  const strip = (a: [number, number], b: [number, number], w: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: [number, number] = [(-(b[1] - a[1]) / l) * w / 2, ((b[0] - a[0]) / l) * w / 2]; D.quad([0.07, a[1] - n[1], a[0] - n[0]], [0.07, a[1] + n[1], a[0] + n[0]], [0.07, b[1] + n[1], b[0] + n[0]], [0.07, b[1] - n[1], b[0] - n[0]], WOOD, 0, true); };
  for (const y of [e + 0.1, (e + c) / 2 + 0.3]) strip([-at(y), y], [at(y), y], 0.24); for (const k of [-0.62, -0.32, 0.32, 0.62]) { const z = half * k, top = Math.min(c, t - ((t - e) * Math.abs(z)) / half); strip([z, e], [z, top], 0.2); } for (const s of [1, -1]) strip([s * half * 0.62, e + 0.1], [s * half * 0.32, (e + c) / 2 + 0.3], 0.18);
  // Boards along the slopes, a little out.
  for (const s of [1, -1]) { D.quad([0.62, e - 0.5, s * (half + 0.6)], [0.62, e - 0.1, s * (half + 0.6)], [0.62, c + 0.35, s * h], [0.62, c - 0.1, s * h], WOOD, 0, true); }
}
/** Roof with its ridge along v over a block from v0 to v1, clipped at the ends that are free. */
function long(p: Place, u: number, v0: number, v1: number, half: number, e: number, t: number, clip: number, ends: [boolean, boolean]) {
  const o = 0.65, k = (t - e) / half, D = p.draw, h = (y: number) => (t - y) / k, c = t - clip, r0 = v0 - (ends[0] ? o : 0), r1 = v1 + (ends[1] ? o : 0), q0 = ends[0] ? v0 + clip * 0.8 : v0, q1 = ends[1] ? v1 - clip * 0.8 : v1, low = e - o * k * 0.7, H = half + o;
  p.frame(); for (const s of [1, -1]) { const P = (d: number, y: number, v: number) => [u + s * d, y, v]; D.quad(P(H, low, r0), P(H, low, r1), P(h(c), c, r1), P(h(c), c, r0), TILE, M.SHINGLE, true); D.quad(P(h(c), c, r0), P(h(c), c, r1), P(0, t, q1), P(0, t, q0), TILE, M.SHINGLE, true); }
  for (const [on, r, q] of [[ends[0], r0, q0], [ends[1], r1, q1]] as const) if (on) D.quad([u - h(c), c, r], [u + h(c), c, r], [u, t, q], [u, t, q], TILE, M.SHINGLE, true);
  D.beam([u, t + 0.05, q0], [u, t + 0.05, q1], 0.2, COPPER); p.slopes([u, v0], [u, v1], half, e, t);
}
const arched = (D: Shape, x: number, y: number, z: number, w: number, h: number, o = {}) => win(D, x, y, z, w, h, { frame: WOOD, trim: WOOD, sill: true, cols: 2, rows: 3, ...o });
/** Low arch filled with small panes in dark wood. */
function broad(D: Shape, y: number, z: number, w: number, h: number, rise: number, lit: boolean) {
  const n = 8, r = w / 2, top = (t: number) => y + h - rise + rise * Math.sqrt(Math.max(0, 1 - t * t)); for (let i = 0; i < n; i++) { const a = -1 + (2 * i) / n, b = a + 2 / n; D.quad([0.03, y, z + b * r], [0.03, y, z + a * r], [0.03, top(a), z + a * r], [0.03, top(b), z + b * r], 0x343c40, lit ? M.WINDOW : M.GLASS); D.quad([0.12, top(b), z + b * r], [0.12, top(a), z + a * r], [0.12, top(a) + 0.26, z + a * (r + 0.24)], [0.12, top(b) + 0.26, z + b * (r + 0.24)], 0x9a7448, B, true); }
  for (let i = 0; i <= 6; i++) { const t = -1 + i / 3, e = i % 2 ? 0.05 : 0.12; D.quad([0.07, y, z + t * r + e / 2], [0.07, y, z + t * r - e / 2], [0.07, top(t * 0.98), z + t * r - e / 2], [0.07, top(t * 0.98), z + t * r + e / 2], 0x8a5a38); } for (const v of [0.05, h - rise, (h - rise) / 2]) D.quad([0.075, y + v, z + r], [0.075, y + v, z - r], [0.075, y + v + 0.1, z - r], [0.075, y + v + 0.1, z + r], 0x8a5a38);
}

export function pulaskiHouse(k: Kit) {
  const [X, Z, A, Y] = AT, p = k.at(X, Z, A, Y), D = p.draw;
  hall(p, D); tower(p); block(p, 1); west(p);
  for (const [u, v] of [[-4, 11.9], [9, 11.9]]) { p.frame(); D.box(u, 13.7, v, 1.5, 2.2, 1, BRICK, B, 'b'); D.box(u, 14.85, v, 1.75, 0.16, 1.25, STONE, CUT); D.box(u, 15.15, v, 1.9, 0.12, 1.4, COPPER); }
}
/** The long hall between the blocks: veranda, dormers, roof, loggia. */
function hall(p: Place, D: Shape) {
  const l = U1 - U0, m = (U0 + U1) / 2, n = 7, w = l / n; p.block([[U0, 0.5], [U1, 0.5], [U1, BACK], [U0, BACK]], -1, EAVE); p.slopes([U0, RV], [U1, RV], BACK - RV, RIDGE - K * (BACK - RV), RIDGE); p.block([[U0, 0.2], [U1, 0.2], [U1, 4.2], [U0, 4.2]], EAVE - 0.3, EAVE + 1.2);
  // Street side: arches of brick, dark screens in them.
  p.frame(m, 0, 0.6, N); D.quad([-0.35, -0.6, l / 2], [-0.35, -0.6, -l / 2], [-0.35, 3.6, -l / 2], [-0.35, 3.6, l / 2], 0x2b2725); arcade(D, 0, -l / 2, l / 2, -0.6, 3.75, 0.3, Array.from({ length: n }, (_, i): [number, number] => [-l / 2 + w * (i + 0.5), 1.45]), 1.15, BRICK, B, 0xa07a4c);
  for (let i = 0; i < n; i++) { const z = -l / 2 + w * (i + 0.5); for (const e of [-0.75, 0, 0.75]) D.box(-0.28, 1, z + e, 0.05, 3, 0.05, 0x4a4038, 0, 'ktb'); D.box(-0.28, 1.15, z, 0.05, 0.06, 2.9, 0x4a4038, 0, 'k'); D.box(0.02, 0.18, z, 0.3, 0.24, 2.9, STONE, CUT, 'k'); } D.box(0.06, -0.35, 0, 0.14, 0.5, l, STONE, CUT, 'k');
  // The roof: one slope down over the veranda with a flare at its foot, the other to the wall over the loggia.
  p.frame(); const P = (u: number, y: number, v: number) => [u, y, v], f = -0.55, e2 = RIDGE - K * (BACK - RV), R = (y0: number, v0: number, y1: number, v1: number, back = false) => back ? D.quad(P(U1, y0, v0), P(U0, y0, v0), P(U0, y1, v1), P(U1, y1, v1), TILE, M.SHINGLE) : D.quad(P(U0, y0, v0), P(U1, y0, v0), P(U1, y1, v1), P(U0, y1, v1), TILE, M.SHINGLE);
  D.quad(P(U1, EAVE - 0.05, f), P(U0, EAVE - 0.05, f), P(U0, EAVE + 0.95, 1.4), P(U1, EAVE + 0.95, 1.4), TILE, M.SHINGLE, true); D.quad(P(U1, EAVE + 0.95, 1.4), P(U0, EAVE + 0.95, 1.4), P(U0, RIDGE, RV), P(U1, RIDGE, RV), TILE, M.SHINGLE, true); D.quad(P(U0, e2 - 0.45, BACK + 0.55), P(U1, e2 - 0.45, BACK + 0.55), P(U1, RIDGE, RV), P(U0, RIDGE, RV), TILE, M.SHINGLE, true); void R;
  D.box(m, EAVE - 0.02, f - 0.04, l, 0.16, 0.14, COPPER); D.box(m, e2 - 0.45, BACK + 0.6, l, 0.16, 0.14, COPPER); D.beam([U0, RIDGE + 0.06, RV], [U1, RIDGE + 0.06, RV], 0.22, COPPER);
  for (let i = 1; i < n; i++) { const u = U0 + w * i; D.beam([u, EAVE - 0.1, f], [u, EAVE - 0.55, 0.45], 0.1, COPPER); D.beam([u, EAVE - 0.55, 0.45], [u, 0, 0.45], 0.1, COPPER); }
  // Dormers: a white window between boards, a hooded roof that is cut off in front.
  const y0 = 5.85, v0 = 1.4 + ((y0 - EAVE - 0.95) * (RV - 1.4)) / (RIDGE - EAVE - 0.95), k1 = (RIDGE - EAVE - 0.95) / (RV - 1.4), into = (y: number) => (y - y0) / k1;
  for (let i = 0; i < 6; i++) {
    const u = U0 + 2.6 + (l - 5.6) * (i / 5); p.frame(u, 0, v0, N);
    D.box(-1.2, y0 + 1.05, 0, 2.4, 2.1, 1.9, BOARD, M.PLANKS, 'kb'); D.quad([0, y0 + 2.1, 0.95], [0, y0 + 2.1, -0.95], [0, y0 + 2.65, -0.5], [0, y0 + 2.65, 0.5], BOARD); win(D, 0.02, y0 + 0.4, 0, 1.05, 1.65, { cols: 2, rows: 4, frame: WHITE, trim: WOOD, lit: i % 3 === 1 });
    const e = y0 + 1.75, t = y0 + 3, o = 0.4, b1 = -into(e), b2 = -into(t); for (const s of [1, -1]) { D.quad([o, e, s * 1.4], [b1, e, s * 1.4], [b2, t, 0], [-0.55, t, 0], TILE, M.SHINGLE, true); D.quad([o, e, s * 1.4], [o, t - 0.42, s * 0.47], [-0.55, t, 0], [-0.55, t, 0], TILE, M.SHINGLE, true); D.quad([o, e - 0.2, s * 1.4], [o, e + 0.05, s * 1.4], [o, t - 0.35, s * 0.47], [o, t - 0.6, s * 0.47], WOOD, 0, true); } D.quad([o, t - 0.42, 0.47], [o, t - 0.42, -0.47], [-0.55, t, 0], [-0.55, t, 0], TILE, M.SHINGLE, true);
  }
  // Toward the park: broad arched windows over a loggia of dark timber.
  p.frame(m, 0, BACK, S_); D.quad([0, -1, l / 2], [0, -1, -l / 2], [0, e2, -l / 2], [0, e2, l / 2], BRICK, B); const c = l / 5; for (let i = 0; i < 5; i++) { const z = -l / 2 + c * (i + 0.5); broad(D, 4.75, z, 4.3, 2.35, 1.4, i % 2 === 0); D.beam([0.12, e2 - 0.3, z + c / 2], [0.12, 4.4, z + c / 2], 0.1, COPPER); }
  const d = 4.6, h = 3.1; D.quad([d + 0.4, h - 0.1, l / 2], [d + 0.4, h - 0.1, -l / 2], [0, 4.5, -l / 2], [0, 4.5, l / 2], TILE, M.SHINGLE, true); D.box(d + 0.42, h - 0.1, 0, 0.14, 0.16, l, COPPER); D.box(d - 0.1, h - 0.35, 0, 0.2, 0.3, l, WOOD); D.box(d / 2, 0.02, 0, d, 0.2, l, 0xb9b2a2, CUT, 'b'); D.quad([0.03, 3.9, l / 2], [0.03, 3.9, -l / 2], [0.03, 4.5, -l / 2], [0.03, 4.5, l / 2], COPPER);
  for (let i = 0; i <= 10; i++) { const z = -l / 2 + (l * i) / 10; D.box(d - 0.1, 1.5, z, 0.26, 2.9, 0.26, WOOD, 0, 'tb'); for (const s of [1, -1]) if (Math.abs(z + s * 0.8) < l / 2) D.beam([d - 0.1, 2.1, z], [d - 0.1, h - 0.4, z + s * 0.75], 0.16, WOOD); }
  for (let i = 0; i < 10; i++) { const z = -l / 2 + (l * (i + 0.5)) / 10; win(D, 0.02, 0.2, z, 2.1, 2.6, { cols: 3, rows: 3, frame: WOOD, sill: false, lit: i % 3 !== 1 }); }
}
/** Tower: the way in under a round arch of brick and stone, small windows, an open room on top under a bell of copper. */
function tower(p: Place) {
  const u = -14.7, h = 3.6, v0 = -1.5, v = v0 + h, T = 15.6, D = p.draw; p.block([[u - h, v0], [u + h, v0], [u + h, v0 + 2 * h], [u - h, v0 + 2 * h]], -1, T + 1);
  [N, E, S_, W].forEach((a, i) => {
    p.frame(u + (i === 1 ? h : i === 3 ? -h : 0), 0, v + (i === 0 ? -h : i === 2 ? h : 0), a); const lo = i ? 5 : -1;
    if (i) D.quad([0, lo, h], [0, lo, -h], [0, T, -h], [0, T, h], BRICK, B); else { arcade(D, 0, -h, h, -1, 5.2, 0.9, [[0, 1.55]], 2, BRICK, B, STONE); D.quad([0, 5.2, h], [0, 5.2, -h], [0, T, -h], [0, T, h], BRICK, B); }
    // The room at the top: a wide low arch on a balcony of brackets.
    win(D, 0, 12.3, 0, 2.6, 1.9, { arch: false, cols: 5, rows: 3, frame: WHITE, trim: STONE, lit: i % 2 === 0 }); for (let j = 0; j < 8; j++) { const a0 = (Math.PI * j) / 8, a1 = a0 + Math.PI / 8, q = (t: number, r: number, y: number) => [0.05, 14.2 + Math.sin(t) * y, Math.cos(t) * r]; D.quad(q(a0, 1.3, 0.4), q(a1, 1.3, 0.4), q(a1, 1.65, 0.72), q(a0, 1.65, 0.72), 0x9a7448, B, true); }
    D.box(0.24, 12.1, 0, 0.48, 0.2, 3.4, STONE, CUT); for (const z of [-1.3, 0, 1.3]) D.box(0.16, 11.8, z, 0.32, 0.45, 0.28, STONE, CUT); for (const s of [1, -1]) { D.box(0.04, 14.9, s * (h - 0.7), 0.1, 0.5, 0.5, STONE, CUT, 'k'); D.box(0.07, 7.4, s * (h - 0.35), 0.16, T + 1.4, 0.7, BRICK, B, 'kb'); }
    if (i === 3) return; if (i !== 2) for (const z of [-0.95, 0, 0.95]) D.box(0.01, 7.15, z, 0.06, 1.15, 0.5, 0x2b3136, M.GLASS, 'k'); D.box(0.2, 6.45, 0, 0.4, 0.2, 3, STONE, CUT, 'k'); for (const z of [-1.2, -0.4, 0.4, 1.2]) D.box(0.12, 6.15, z, 0.26, 0.4, 0.24, STONE, CUT); for (const z of [-0.5, 0.5]) D.box(0.01, 10, z, 0.06, 1.1, 0.42, 0x2b3136, M.GLASS, 'k');
  });
  // Doors, steps, name and flag.
  p.frame(u, 0, v0, N); D.quad([-0.9, 0.1, 1.6], [-0.9, 0.1, -1.6], [-0.9, 3.7, -1.6], [-0.9, 3.7, 1.6], 0x2b211b); win(D, -0.88, 0.35, 0, 2.6, 2.3, { cols: 4, rows: 3, frame: 0x5d3a28, sill: false, lit: true }); D.box(0.04, 5.05, 0, 0.12, 0.18, 4.6, STONE, CUT, 'k'); D.box(0.12, 3.75, 0, 0.26, 0.75, 0.5, STONE, CUT, 'k');
  p.board(4.4, 0.5, (c, w, hh) => { c.clearRect(0, 0, w, hh); write(c, 'PULASKI PARK', w / 2, hh / 2, w * 0.96, hh * 0.9, '#e9dfc4', { font: SERIF, weight: 700 }); }, 0.05, 5.55, 0, { on: true, cut: true, px: 64 });
  for (let i = 0; i < 3; i++) D.box(0.35 + i * 0.35, 0.05 - i * 0.16, 0, 0.7, 0.3, 4.2, STONE, CUT, 'kb'); for (const s of [1, -1]) { D.box(0.75, 0.25, s * 2.3, 1.5, 0.9, 0.4, STONE, CUT, 'b'); D.cyl(1, s * 2.3, 0.7, 1.2, 0.26, 0.36, 9, 0xa8543a); D.ball(1, 1.4, s * 2.3, 0.4, 0.4, 0.4, 7, IVY, M.FOLIAGE); }
  D.beam([0.1, 8.4, 0], [2.4, 10.9, 0], 0.09, 0xd8d4c8); { const q = (t: number, d: number) => [0.6 + 2.3 * t * 0.75 + 0.2, 9.0 + 2.5 * t * 0.75 - d, 0.02]; for (let i = 0; i < 7; i++) p.thin.quad(q(0.25, 0.2 * i), q(1, 0.2 * i), q(1, 0.2 * (i + 1)), q(0.25, 0.2 * (i + 1)), i % 2 ? 0xe9e6de : 0xb5303a, M.FABRIC); p.thin.quad([1.9, 10.55, 0.06], [2.55, 10.9, 0.06], [2.55, 10.15, 0.06], [1.9, 9.85, 0.06], 0x2f3f78, M.FABRIC); p.thin.quad([1.9, 10.55, -0.02], [2.55, 10.9, -0.02], [2.55, 10.15, -0.02], [1.9, 9.85, -0.02], 0x2f3f78, M.FABRIC); }
  // Roof of the tower: broad copper eaves, then a bell with four sides.
  p.frame(u, 0, v); const line: [number, number][] = [[h + 0.75, T], [h + 0.8, T + 0.35], [h - 0.1, T + 0.8], [h - 0.55, T + 1.5], [h - 1.3, T + 2.2], [h - 2.5, T + 2.75], [0.06, T + 3.1]]; D.box(0, T - 0.02, 0, 2 * h + 1.5, 0.1, 2 * h + 1.5, 0x4a7f70); for (let i = 0; i + 1 < line.length; i++) { const [a, y0] = line[i], [b, y1] = line[i + 1]; for (let s = 0; s < 4; s++) { const c = [1, 0, -1, 0][s], d = [0, 1, 0, -1][s], P = (r: number, y: number, e: number) => [c * r - d * e * r, y, d * r + c * e * r]; D.quad(P(a, y0, 1), P(a, y0, -1), P(b, y1, -1), P(b, y1, 1), i < 2 ? 0x4f9384 : COPPER, i < 2 ? 0 : M.SHINGLE, true); } } D.beam([0, T + 3, 0], [0, T + 4.6, 0], 0.09, IRON); D.ball(0, T + 3.7, 0, 0.18, 0.18, 0.18, 6, COPPER);
}
/** Block at the Noble Street end of the hall with its gymnasium behind. */
function block(p: Place, s: 1) {
  const D = p.draw, u0 = 18.6, u1 = 37.05, m = (u0 + u1) / 2, half = (u1 - u0) / 2, e = 6.1, t = 12.7, vm = 25, end = 47, g0 = 18.7, g1 = 33.6, gm = (g0 + g1) / 2, gh = (g1 - g0) / 2, U = (u: number) => s * u, ring = (a: number, b: number, v0: number, v1: number): XZ[] => [[a, v0], [b, v0], [b, v1], [a, v1]];
  p.block(ring(u0, u1, 0, vm), -1, e); p.block(ring(g0, g1, vm, end), -1, e - 0.4); long(p, U(m), 0, vm, half, e, t, 2.2, [true, true]); long(p, U(gm), vm - 7, end, gh, e - 0.4, t - 1.1, 1.8, [false, true]);
  // The gable on Blackhawk Street, and the one over the lower roof behind.
  p.frame(U(m), 0, 0, N); D.quad([0, -1, half], [0, -1, -half], [0, e, -half], [0, e, half], BRICK, B); gable(D, half, e, t, BRICK, B, 2.2); D.box(0.06, -0.3, 0, 0.14, 0.7, half * 2, STONE, CUT, 'k');
  for (const z of [-1.3, 0, 1.3]) win(D, 0.02, 7.2, z, 1.05, 1.7, { cols: 2, rows: 3, frame: WHITE, trim: WOOD, lit: z === 0 });
  { timber(D, 0, -half, half, 3.5, e, 8); for (let i = 0; i < 6; i++) { const z = -half + 2 + ((half * 2 - 4) * i) / 5; win(D, 0.02, 0.9, z, 1.5, 2.3, { cols: 2, rows: 3, frame: WHITE, trim: STONE, lit: i % 2 === 0 }); win(D, 0.02, 3.95, z, 1.1, 1.6, { cols: 2, rows: 2, frame: WHITE, trim: WOOD, lit: i % 3 === 0 }); } porch(p); }
  p.frame(U(m), 0, vm, S_); gable(D, half, e, t, BRICK, B, 2.2); D.quad([0, -1, half], [0, -1, -half], [0, e, -half], [0, e, half], BRICK, B);
  // The long side on the street: brick below, timber above, an oriel at the end and a cross gable.
  p.frame(U(u1), 0, vm / 2, s > 0 ? E : W); const l = vm; D.quad([0, -1, l / 2], [0, -1, -l / 2], [0, e, -l / 2], [0, e, l / 2], BRICK, B); D.box(0.06, -0.3, 0, 0.14, 0.7, l, STONE, CUT, 'k'); timber(D, 0, -l / 2, l / 2, 3.5, e, 10); for (let i = 0; i < 8; i++) { const z = -l / 2 + (l * (i + 0.5)) / 8; win(D, 0.02, 0.9, z, 1.5, 2.2, { cols: 2, rows: 3, frame: WHITE, trim: STONE, lit: i % 3 === 0 }); win(D, 0.02, 3.95, z, 1.25, 1.6, { cols: 2, rows: 2, frame: WHITE, trim: WOOD, lit: i % 4 === 1 }); }
  { const z = (s > 0 ? 1 : -1) * (l / 2 - 5.2), w = 2.5; D.quad([0.05, e - 0.3, z + w], [0.05, e - 0.3, z - w], [0.05, e + 2.9, z - 0.01], [0.05, e + 2.9, z + 0.01], BRICK, B); for (const q of [1, -1]) D.quad([0.6, e - 0.7, z + q * (w + 0.5)], [-4, e - 0.7 + 0, z + q * (w + 0.5)], [-4.6, e + 3.1, z], [0.6, e + 3.1, z], TILE, M.SHINGLE, true); win(D, 0.07, e + 0.2, z, 1.2, 1.2, { cols: 2, rows: 2, frame: WHITE, trim: WOOD });
    D.box(0.55, 3, z, 1.1, 5, 3.4, BRICK, B, 'kb'); D.box(0.6, 5.6, z, 1.4, 0.2, 3.8, COPPER); D.box(0.55, 3.05, z, 1.24, 0.24, 3.56, WOOD); D.box(0.55, 5.35, z, 1.24, 0.24, 3.56, WOOD); for (const v of [-1.65, -0.55, 0.55, 1.65]) D.box(1.12, 3.2, z + v, 0.12, 4.4, 0.18, WOOD); for (const v of [-1.1, 0, 1.1]) for (const y of [1.2, 3.6]) win(D, 1.1, y, z + v, 0.8, 1.5, { cols: 2, rows: 3, frame: WHITE, sill: false, lit: v === 0 }); }
  // The gymnasium: tall groups of windows between buttresses, timbers in its gable toward the park.
  for (const q of [1, -1]) { const a = (q > 0 ? E : W), u = q * s > 0 ? g1 : g0, L = end - vm + (q * s < 0 ? 0 : 0); p.frame(U(u), 0, (vm + end) / 2, a); D.quad([0, -1, L / 2], [0, -1, -L / 2], [0, e - 0.4, -L / 2], [0, e - 0.4, L / 2], BRICK, B); D.box(0.06, -0.3, 0, 0.14, 0.7, L, STONE, CUT, 'k'); const n = 5; for (let i = 0; i <= n; i++) D.box(0.18, 2.1, -L / 2 + 0.3 + ((L - 0.6) * i) / n, 0.36, 6, 0.6, BRICK, B, 'kb'); for (let i = 0; i < n; i++) win(D, 0.02, 1.5, -L / 2 + 0.3 + ((L - 0.6) * (i + 0.5)) / n, 2.7, 3, { cols: 4, rows: 4, frame: WOOD, trim: STONE, lit: i % 2 === 0 }); }
  p.frame(U(gm), 0, end, S_); D.quad([0, -1, gh], [0, -1, -gh], [0, e - 0.4, -gh], [0, e - 0.4, gh], BRICK, B); gable(D, gh, e - 0.4, t - 1.1, BRICK, B, 1.8); D.box(0.06, -0.3, 0, 0.14, 0.7, gh * 2, STONE, CUT, 'k'); broad(D, 1.7, 0, 5.2, 3.2, 1.3, true); for (const z of [-5, 5]) arched(D, 0.02, 1.5, z, 1.4, 2.3); win(D, 0.02, 6.6, 0, 2.4, 1.6, { cols: 4, rows: 3, frame: WHITE, trim: WOOD });
  p.frame();
}
/** West of the tower: two pointed gables of plain brick side by side, then low club rooms with a cut corner under a steep roof; behind them the other gymnasium. */
function west(p: Place) {
  const D = p.draw, E1 = 9, T1 = 13.4, V = 21.1, a = -18.3, m = -23.7, b = -29.3, c = -37, LOW = 4.2, g0 = -33.6, g1 = -18.7, gm = (g0 + g1) / 2, gh = (g1 - g0) / 2, end = 48.8, e = 5.7, t = 11.6;
  p.block([[b, 0], [a, 0], [a, V], [b, V]], -1, E1); p.block([[c, 2.6], [c + 2.6, 0], [b, 0], [b, V], [c, V]], -1, LOW); p.block([[g0, V], [g1, V], [g1, end], [g0, end]], -1, e); long(p, gm, V - 1, end, gh, e, t, 1.8, [false, true]);
  for (const [l, r, seed] of [[m, a, 1], [b, m, 2]] as const) {
    const u = (l + r) / 2, h = (r - l) / 2, big = seed === 2; for (const [v, f] of [[0, N], [V, S_]] as const) { p.frame(u, 0, v, f); D.quad([0, -1, h], [0, -1, -h], [0, E1, -h], [0, E1, h], BRICK, B); D.quad([0, E1, h], [0, E1, -h], [0, T1, 0], [0, T1, 0], BRICK, B); for (const s of [1, -1]) D.quad([-0.3, E1, s * h], [0.14, E1, s * h], [0.14, T1 + 0.12, 0], [-0.3, T1 + 0.12, 0], STONE, CUT, true); D.box(0.06, -0.3, 0, 0.14, 0.7, h * 2, STONE, CUT, 'k');
      for (const z of [-1.75, 0, 1.75]) win(D, 0.02, 0.95, z, 1.15, 1.95, { cols: 2, rows: 2, frame: 0x3a322c, trim: STONE, lit: z === 0 }); win(D, 0.02, 4.55, 0, 2.9, 1.6, { cols: 6, rows: 2, frame: 0x3a322c, sill: false, lit: big }); for (let j = 0; j < 8; j++) { const x0 = -1 + j / 4, x1 = x0 + 0.25, y = (x: number) => 6.15 + 0.42 * Math.sqrt(Math.max(0, 1 - x * x)); D.quad([0.05, 6.1, x1 * 1.45], [0.05, 6.1, x0 * 1.45], [0.05, y(x0), x0 * 1.45], [0.05, y(x1), x1 * 1.45], 0x343c40, M.GLASS); D.quad([0.1, y(x1), x1 * 1.45], [0.1, y(x0), x0 * 1.45], [0.1, y(x0) + 0.28, x0 * 1.6], [0.1, y(x1) + 0.28, x1 * 1.6], 0x9a7448, B, true); }
      for (let j = 0; j < 8; j++) { const q = (i: number, d: number, y: number) => { const w = -1.9 + (3.8 * i) / 8; return [d * (1 - (w / 1.9) ** 2) + 0.05, y, w]; }; D.quad(q(j + 1, 0.42, 4.1), q(j, 0.42, 4.1), q(j, 0.55, 4.45), q(j + 1, 0.55, 4.45), STONE, CUT); D.quad(q(j + 1, 0.55, 4.45), q(j, 0.55, 4.45), [0, 4.45, -1.9 + (3.8 * j) / 8], [0, 4.45, -1.9 + (3.8 * (j + 1)) / 8], STONE, CUT); } D.box(0.16, 3.85, 0, 0.32, 0.5, 0.34, STONE, CUT); win(D, 0.02, 7.7, 0, big ? 1.8 : 1.5, 1.35, { cols: 4, rows: 2, frame: 0x3a322c, trim: STONE, lit: !big }); }
    p.frame(); for (const s of [1, -1]) D.quad([u + s * h, E1, 0], [u + s * h, E1, V], [u, T1, V], [u, T1, 0], TILE, M.SHINGLE, true); p.slopes([u, 0], [u, V], h, E1, T1);
    p.frame(r, 0, 0, N); D.beam([0.14, E1, 0], [0.14, 0, 0], 0.13, COPPER); D.box(0.16, E1 - 0.1, 0, 0.3, 0.4, 0.36, COPPER);
  }
  // The outer wall of the gables over the low roof, the low rooms, and the roof that climbs from their eaves.
  p.frame(b, 0, V / 2, W); D.quad([0, LOW, V / 2], [0, LOW, -V / 2], [0, E1, -V / 2], [0, E1, V / 2], BRICK, B);
  const ring: XZ[] = [[b, 0], [c + 2.6, 0], [c, 2.6], [c, V], [b, V]]; for (let i = 0; i < 4; i++) { const [x0, z0] = ring[i], [x1, z1] = ring[i + 1], l = Math.hypot(x1 - x0, z1 - z0); p.frame((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(x1 - x0), -(z1 - z0)) + 0); D.quad([0, -1, l / 2], [0, -1, -l / 2], [0, LOW, -l / 2], [0, LOW, l / 2], BRICK, B, true); D.box(0.06, 0.55, 0, 0.12, 0.16, l, STONE, CUT); const n = Math.max(1, Math.round(l / 2.6)); for (let j = 0; j < n; j++) for (const q of [-0.45, 0.45]) win(D, 0.02, 0.95, -l / 2 + (l * (j + 0.5)) / n + q, 0.62, 2, { cols: 1, rows: 2, frame: 0x3a322c, trim: STONE, lit: j % 2 === 0 }); }
  p.frame(); const o = 0.75, eave = LOW - 0.35, top = 12.4, P = (u: number, y: number, v: number) => [u, y, v], x1 = b + 0.02, hv = 5.6; // hipped at both ends, higher than wide
  D.quad(P(c - o, eave, 2.6 - o * 0.4), P(c - o, eave, V - 2.6), P(x1, top, V - hv), P(x1, top, hv), TILE, M.SHINGLE, true); D.quad(P(c - o, eave, 2.6 - o * 0.4), P(c + 2.6 - o * 0.4, eave, -o), P(x1, top, hv), P(x1, top, hv), TILE, M.SHINGLE, true); D.quad(P(c + 2.6 - o * 0.4, eave, -o), P(x1, eave, -o), P(x1, top, hv), P(x1, top, hv), TILE, M.SHINGLE, true); D.quad(P(c - o, eave, V - 2.6), P(x1, eave, V + o), P(x1, top, V - hv), P(x1, top, V - hv), TILE, M.SHINGLE, true);
  for (const [q, r] of [[[c - o, 2.6 - o * 0.4], [c - o, V - 2.6]], [[c - o, 2.6 - o * 0.4], [c + 2.6 - o * 0.4, -o]], [[c + 2.6 - o * 0.4, -o], [x1, -o]]]) D.beam([q[0], eave, q[1]], [r[0], eave, r[1]], 0.16, COPPER); p.block([[c + 1, 1.5], [b, 1], [b, V - 1], [c + 1, V - 2]], LOW, LOW + 2.6); p.block([[c + 4, 3], [b, 3], [b, V - 3], [c + 4, V - 3]], LOW, LOW + 5.5);
  // The gymnasium: tall groups of windows between buttresses, timbers in its gable toward the park.
  for (const [u, f] of [[g1, E], [g0, W]] as const) { const L = end - V; p.frame(u, 0, (V + end) / 2, f); D.quad([0, -1, L / 2], [0, -1, -L / 2], [0, e, -L / 2], [0, e, L / 2], BRICK, B); D.box(0.06, -0.3, 0, 0.14, 0.7, L, STONE, CUT, 'k'); for (let i = 0; i <= 5; i++) D.box(0.18, 2.1, -L / 2 + 0.3 + ((L - 0.6) * i) / 5, 0.36, 6, 0.6, BRICK, B, 'kb'); for (let i = 0; i < 5; i++) win(D, 0.02, 1.5, -L / 2 + 0.3 + ((L - 0.6) * (i + 0.5)) / 5, 2.7, 3, { cols: 4, rows: 4, frame: WOOD, trim: STONE, lit: i % 2 === 1 }); }
  p.frame(gm, 0, end, S_); D.quad([0, -1, gh], [0, -1, -gh], [0, e, -gh], [0, e, gh], BRICK, B); gable(D, gh, e, t, BRICK, B, 1.8); D.box(0.06, -0.3, 0, 0.14, 0.7, gh * 2, STONE, CUT, 'k'); broad(D, 1.7, 0, 5.2, 3.2, 1.3, true); for (const z of [-5, 5]) arched(D, 0.02, 1.5, z, 1.4, 2.3); win(D, 0.02, 6.6, 0, 2.4, 1.6, { cols: 4, rows: 3, frame: WHITE, trim: WOOD }); p.frame();
}
/** Little gabled porch in the corner between the eastern block and the veranda. */
function porch(p: Place) {
  const D = p.draw, u = 20.6, d = 1.7, w = 2.1, e = 3.5, t = 5.5; p.frame(u, 0, -d, N); arcade(D, 0, -w, w, -1, e, 0.6, [[0, 0.85]], 1.75, BRICK, B, 0xa07a4c); D.quad([-0.5, 0, 0.9], [-0.5, 0, -0.9], [-0.5, 2.7, -0.9], [-0.5, 2.7, 0.9], 0x3a2a22); win(D, -0.48, 0.3, 0, 1.1, 1.9, { cols: 2, rows: 3, frame: 0x5d3a28, sill: false, lit: true });
  D.quad([0, e, w], [0, e, -w], [0, t - 0.1, 0], [0, t - 0.1, 0], BRICK, B); for (const z of [-1.2, -0.6, 0, 0.6, 1.2]) D.box(0.04, e + ((t - e) * (1 - Math.abs(z) / w)) / 2, z, 0.1, (t - e) * (1 - Math.abs(z) / w), 0.14, WOOD, 0, 'k'); D.box(0.06, e, 0, 0.16, 0.22, w * 2 + 0.4, WOOD, 0, 'k'); for (let i = 0; i < 9; i++) D.box(0.1, e - 0.22, -w + 0.3 + (i * (w * 2 - 0.6)) / 8, 0.2, 0.22, 0.16, WOOD);
  for (const s of [1, -1]) { D.quad([0.55, e - 0.45, s * (w + 0.5)], [-3.2, e - 0.45, s * (w + 0.5)], [-3.2, t, 0], [0.55, t, 0], TILE, M.SHINGLE, true); D.quad([0.56, e - 0.6, s * (w + 0.5)], [0.56, e - 0.2, s * (w + 0.5)], [0.56, t + 0.05, 0], [0.56, t - 0.35, 0], WOOD, 0, true); D.quad([-d, -1, s * w], [0, -1, s * w], [0, e, s * w], [-d, e, s * w], BRICK, B, true); D.quad([0, -1, s * w], [0.9, -1, s * w], [0, 2.2, s * w], [0, 2.2, s * w], BRICK, B, true); }
  D.box(0.35, 0, 0, 0.7, 0.3, 2.2, STONE, CUT, 'kb'); D.box(0.7, -0.15, 0, 0.7, 0.3, 2.2, STONE, CUT, 'kb'); p.bump(-d, 0.1, -w, w, -1, e);
}
