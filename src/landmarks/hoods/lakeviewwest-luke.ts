import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { box, railing, write, SERIF, type Kit, type Place } from '../exteriors/kit';
import { cross, pitched, roofed } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';

/** Church of St. Luke, 1500 West Belmont Avenue, Charles A. Stahl, 1960, after photos: a tall narrow hall of red brick with a shield of rough limestone toward Belmont, glass round its corners,
 *  a tower with louvers and a flat roof on its shoulder, a low stone aisle under a wide slab toward Greenview; beside it the school of 1905 under its slate roof, and a low lobby before that. */
const B = M.BRICK, CUT = M.CONCRETE, ST = M.STONE, Q = Math.PI / 2, RED = 0x8f5240, STONE = 0xbfb8a6, EDGE = 0x6e2a2c, SOFFIT = 0xc9c4b8, SLATE = 0x5f6a75, GLASS = 0x33434f, IRON = 0x33302e;
const H = 18, RIDGE = 19.5, W = 5.4, L = 51.6, AISLE = 5.9;

/** A wall in the drawing frame from z0 to z1. */
const face = (S: Shape, x: number, z0: number, z1: number, y0: number, y1: number, c: number, m: number) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
/** Tall glass in iron bars. */
function strip(S: Shape, x: number, z: number, w: number, y0: number, y1: number, cols: number, step: number, lit = true) { win(S, x, y0, z, w, y1 - y0, { cols, rows: Math.max(1, Math.round((y1 - y0) / step)), frame: IRON, sill: false, glass: GLASS, lit, bar: 0.09 }); }
/** Flat roof with a dark red edge. */
function slab(p: Place, x0: number, x1: number, z0: number, z1: number, y: number, h = 0.36) { p.draw.box((x0 + x1) / 2, y + h / 2, (z0 + z1) / 2, x1 - x0, h, z1 - z0, EDGE, 0, 'tb'); p.draw.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], SOFFIT, CUT); p.draw.quad([x0, y + h, z1], [x1, y + h, z1], [x1, y + h, z0], [x0, y + h, z0], 0x8f8a80, CUT); p.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, y + h); }

export function luke(k: Kit) {
  // +x points to Belmont Avenue, +z to the west.
  const p = k.at(-1374.6, -2204.75, -(Q - 0.0157), 6.62), S = p.draw;
  p.block([[-L, -W], [0, -W], [2.6, 0], [0, W], [-L, W]], -1, H);
  for (const s of [1, -1] as const) { p.frame(-L / 2, 0, s * W, -s * Q); side(S, L / 2, s); }
  // The back is brick with a stone prow; the front a shield of stone, bent in the middle, between two corners of glass.
  p.frame(-L, 0, 0, Math.PI); face(S, 0, -W, W, -1, H, RED, B); S.quad([0.1, -1, 3], [2.9, -1, 0], [2.9, H, 0], [0.1, H, 3], STONE, ST); S.quad([2.9, -1, 0], [0.1, -1, -3], [0.1, H, -3], [2.9, H, 0], STONE, ST); p.block([[0, -3], [2.9, 0], [0, 3]], -1, H);
  p.frame(); { const e = 3.85, a = 0.55, t = 2.9; S.quad([a, -1, e], [t, -1, 0], [t, H + 1.3, 0], [a, H + 0.3, e], STONE, ST); S.quad([t, -1, 0], [a, -1, -e], [a, H + 0.3, -e], [t, H + 1.3, 0], STONE, ST); for (const s of [1, -1]) { S.quad([-0.2, -1, s * e], [a, -1, s * e], [a, H + 0.3, s * e], [-0.2, H + 0.3, s * e], STONE, ST, true); const z = s * (e + (W - e) / 2); face(S, 0, Math.min(s * e, s * W), Math.max(s * e, s * W), -1, 0.7, STONE, ST); strip(S, -0.05, z, W - e, 0.7, 6.3, 2, 1.1); face(S, 0, Math.min(s * e, s * W), Math.max(s * e, s * W), 6.3, 7.4, RED, B); strip(S, -0.05, z, W - e, 7.4, H, 1, 1.9); } }
  // A shallow roof that comes to a point over the front. Its edge is dark red.
  { const o = 1, E = W + o, y0 = H + 0.05, y1 = RIDGE, f = 0.7, t = 4.2, b = -L - 0.8; for (const s of [1, -1]) { S.quad([b, y0, s * E], [f, y0, s * E], [t, y1, 0], [b, y1, 0], 0x6f747a, CUT, true); S.quad([b, y0 - 0.32, s * E], [f, y0 - 0.32, s * E], [f, y0, s * E], [b, y0, s * E], EDGE, 0, true); S.quad([f, y0 - 0.32, s * E], [t, y1 - 0.42, 0], [t, y1, 0], [f, y0, s * E], EDGE, 0, true); S.quad([b, y0 - 0.3, s * E], [f, y0 - 0.3, s * E], [t, y1 - 0.4, 0], [b, y1 - 0.4, 0], SOFFIT, CUT, true); } p.slopes([b, 0], [2, 0], E, y0, y1); }
  tower(p); aisle(p); lobby(p); school(p);
}

/** The long side: +z is the end toward Belmont. */
function side(S: Shape, e: number, s: 1 | -1) {
  const at = (d: number) => e - d; face(S, 0, -e, e, -1, H, RED, B);
  // Glass round the corner, a stone pier, brick with forty small stones in it, a wider pier.
  face(S, 0.03, at(1.9), e, -1, 0.7, STONE, ST); strip(S, 0.02, at(0.95), 1.86, 0.7, 6.3, 3, 1.1); strip(S, 0.02, at(0.95), 1.86, 7.4, H, 2, 1.9);
  S.box(0.1, H / 2 - 0.5, at(2.35), 0.24, H + 1, 0.8, STONE, ST, 'kb'); for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) { const z = at(3.5 + i * 1.05), y = 7.5 + j * 1.05; face(S, 0.05, z - 0.13, z + 0.13, y, y + 0.26, 0xd9d2bf, CUT); }
  S.box(0.1, H / 2 - 0.5, at(8.2), 0.24, H + 1, 1.6, STONE, ST, 'kb'); S.box(0.1, H / 2 - 0.5, at(e * 2 - 1.6), 0.24, H + 1, 3.2, STONE, ST, 'kb');
  // Six times three slits of glass between piers of brick.
  const a = 9.2, n = 6, w = (e * 2 - 3.4 - a) / n; for (let i = 0; i < n; i++) { const m = at(a + w * (i + 0.5)); for (const u of [-0.85, 0, 0.85]) { win(S, 0.02, 6.6, m + u, 0.42, H - 6.9, { cols: 1, rows: 5, frame: IRON, sill: false, glass: GLASS, lit: (i + (s > 0 ? 1 : 0)) % 3 > 0 }); } for (const u of [-0.42, 0.42]) S.box(0.1, H / 2 + 3, m + u, 0.2, H - 6, 0.2, RED, B, 'kb'); if (i) S.box(0.13, H / 2 + 3, at(a + w * i), 0.26, H - 6, 0.55, RED, B, 'kb'); }
}

/** Over the west shoulder of the front: stone, two louvers to each side, a flat roof far out, the cross. */
function tower(p: Place) {
  const S = p.draw, x0 = -11.4, x1 = -2.2, z0 = -1.4, z1 = 6.8, T = 23.4, mid = (x0 + x1) / 2, w = x1 - x0; p.box(mid, T / 2 + 8, (z0 + z1) / 2, w, T - 16, z1 - z0, STONE, ST, 'tb'); p.box(mid, 8, (W + z1) / 2, w, 18, z1 - W, STONE, ST, 'tb');
  for (const s of [1, -1] as const) { p.frame(mid, 0, s > 0 ? z1 : z0, -s * Q); for (const u of [-2.2, 2.2]) { face(S, 0.03, u - 1.6, u + 1.6, 19.8, T, 0x5a2824, 0); for (let i = 0; i < 11; i++) S.quad([0.18, 19.9 + i * 0.31, u + 1.6], [0.18, 19.9 + i * 0.31, u - 1.6], [0.04, 20.12 + i * 0.31, u - 1.6], [0.04, 20.12 + i * 0.31, u + 1.6], 0x7d3830, 0, true); } p.frame(); }
  slab(p, x0 - 1.3, x1 + 1.9, z0 - 1.7, z1 + 1.7, T, 0.42); cross(S, mid + 1, (z0 + z1) / 2, T + 0.4, 6.2, 0x8fa3b4, M.METAL, Q);
}

/** Toward Greenview Avenue: a low wing of the same stone under a slab, the doors near the corner, a square of small windows now and then. */
function aisle(p: Place) {
  const S = p.draw, x0 = -46.5, x1 = -3.4, z = -9.1; p.block([[x0, z], [x1, z], [x1, -W], [x0, -W]], -1, AISLE); p.frame((x0 + x1) / 2, 0, z, Q); const e = (x1 - x0) / 2;
  face(S, 0, -e, e, -1, AISLE, STONE, ST);
  for (const u of [e - 9.5, e - 17, e - 24.5, e - 32]) for (const a of [-0.85, 0.85]) for (const y of [1.5, 3.7]) win(S, 0.01, y, u + a, 0.8, 0.85, { cols: 3, rows: 3, frame: 0x77705f, sill: false, glass: 0x4a4a44, surround: 0.1, trim: 0xb3ab96 });
  // Doors under a roof of their own, the name on a white board over them.
  const d = e - 3.4; face(S, 0.04, d - 1.9, d + 1.9, 0.35, 2.85, 0x5e2022, 0); for (const a of [-1.3, -0.43, 0.43, 1.3]) win(S, 0.06, 0.45, d + a, 0.78, 2.25, { cols: 1, rows: 2, frame: 0x6e2527, sill: false, lit: true }); S.box(0.8, 3, d, 1.7, 0.26, 4.6, EDGE); for (const a of [-2.1, 2.1]) S.box(1.4, 1.5, d + a, 0.14, 2.9, 0.14, 0x4a3a32, 0, 'tb');
  p.board(2.1, 1.5, (c, w, h) => { box(c, 0, 0, w, h, '#f1efe8'); box(c, w * 0.1, h * 0.18, w * 0.16, h * 0.62, '#2f4b6e'); box(c, w * 0.155, h * 0.26, w * 0.05, h * 0.46, '#f1efe8'); box(c, w * 0.12, h * 0.4, w * 0.12, h * 0.1, '#f1efe8'); ['SAINT', 'LUKE', 'CHURCH'].forEach((t, i) => write(c, t, w * 0.63, h * (0.25 + i * 0.25), w * 0.58, h * 0.19, '#23303d', { font: SERIF, weight: 700 })); }, 0.09, 4.4, d, { on: true, px: 80 });
  for (let i = 0; i < 3; i++) S.box(1.2 + i * 0.35, 0.3 - i * 0.13, d, 2.4, 0.16, 5, 0xb9b09a, CUT, 'b'); p.bump(0, 2.4, d - 2.5, d + 2.5, -0.6, 0.36);
  // The other end is glass the color of the sea.
  face(S, 0.05, -e, -e + 4.4, 0.2, AISLE - 0.5, 0x3f8f86, M.GLASS); for (let i = 0; i <= 4; i++) S.box(0.08, 2.9, -e + i * 1.1, 0.07, 5.4, 0.08, IRON, 0, 'ktb'); for (const y of [2.5, 4]) S.box(0.08, y, -e + 2.2, 0.06, 0.08, 4.4, IRON, 0, 'k');
  p.frame(); S.quad([x1, -1, -W], [x1, -1, z], [x1, AISLE, z], [x1, AISLE, -W], STONE, ST); S.quad([x0, -1, z], [x0, -1, -W], [x0, AISLE, -W], [x0, AISLE, z], STONE, ST);
  for (let i = 0; i < 4; i++) { const a = z - 2.3 - i * 1.6, b = a - 1.6, q = (x: number, v: number) => [x, p.under(x, v) + 0.03, v]; S.quad(q(-9.2, a), q(-4.4, a), q(-4.4, b), q(-9.2, b), 0xb7b0a2, CUT, true); }
  slab(p, x0 - 1.4, x1 + 2.6, z - 1.5, -W + 0.1, AISLE, 0.4);
  { const y = (x: number, v: number) => p.under(x, v), v = z - 5; railing(p, [[-11, v], [-44, v]], 0.95); railing(p, [[-11, z - 1.9], [-11, v]], 0.95); for (let i = 0; i < 9; i++) { const x = -13.5 - i * 3.6; S.box(x, y(x, z - 1.4) + 0.4, z - 1.4, 2.4, 0.9, 0.8, i % 2 ? 0x4a6f3a : 0x42663a, M.FOLIAGE, 'b'); } }
}

/** West of the church: the lobby with its band of windows, and two low rooms of stone. */
function lobby(p: Place) {
  const S = p.draw; p.box(-7, 6, 10.6, 5.4, 14, 6.4, RED, B, 'tb'); p.frame(-4.3, 0, 10.6); S.box(0.06, 6, 0.4, 0.16, 11.8, 1.7, STONE, ST, 'kb'); p.frame(); slab(p, -9.9, -3.7, 7.2, 14.1, 13, 0.3);
  const room = (z0: number, z1: number, x: number, h: number, glass: number) => { p.block([[-7, z0], [x, z0], [x, z1], [-7, z1]], -1, h); p.frame(x, 0, (z0 + z1) / 2); const e = (z1 - z0) / 2; face(S, 0, -e, e, -1, h, STONE, ST); if (glass) { const n = Math.round(glass / 1.05); for (let i = 0; i < n; i++) win(S, 0.02, 1.15, -glass / 2 + (glass * (i + 0.5)) / n, glass / n - 0.12, h - 1.5, { cols: 1, rows: 3, frame: 0x5a4a3c, sill: false, lit: i % 3 > 0, glass: 0x3a4146 }); S.box(0.08, 1.05, 0, 0.2, 0.14, glass + 0.4, 0xb9b09a, CUT, 'k'); } p.frame(); for (const s of [1, -1] as const) { const z = s > 0 ? z1 : z0; p.frame((x - 7) / 2, 0, z, -s * Q); face(S, 0, -(x + 7) / 2, (x + 7) / 2, -1, h, STONE, ST); p.frame(); } };
  room(6.9, 19.9, 3.9, 3.7, 9.6); slab(p, -7, 5.5, 5.6, 21, 3.7, 0.4); room(19.9, 29.4, 2.6, 2.9, 0); slab(p, -7, 3.2, 21, 29.7, 2.9, 0.3); room(29.4, 41.9, 3.2, 3.2, 5); slab(p, -7, 4, 29.2, 42.4, 3.2, 0.3);
  p.frame(3.95, 0, 8.6); win(S, 0.02, 0.1, 0, 1.9, 2.6, { cols: 2, rows: 1, frame: 0x6e2527, sill: false, lit: true }); p.frame();
  p.board(6.4, 0.42, (c, w, h) => { box(c, 0, 0, w, h, '#b7ae98'); write(c, 'SAINT LUKE CHURCH AND ACADEMY', w / 2, h / 2, w * 0.94, h * 0.62, '#3a332c', { font: SERIF, weight: 700 }); }, 3.95, 3.44, 13.6, { px: 90 });
  for (const z of [7, 15, 24, 33]) { const y = p.under(6.6, z); S.cyl(6.6, z, y, y + 0.55, 0.42, 0.62, 10, 0x9a9184, CUT); S.ball(6.6, y + 0.6, z, 0.5, 0.45, 0.5, 6, 0x4f7a3e, M.FOLIAGE); }
}

/** The school of 1905 behind the lobby: three storeys of red brick, sashes in groups, a steep slate roof with a small green dormer. */
function school(p: Place) {
  const S = p.draw, x0 = -34.6, x1 = -7, z0 = 7, z1 = 47, T = 11.8, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, d = (x1 - x0) / 2, w = (z1 - z0) / 2; p.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], -1, T);
  for (const [x, z, a, l] of [[x1, mz, 0, w], [x0, mz, Math.PI, w], [mx, z1, -Q, d]] as const) { p.frame(x, 0, z, a); face(S, 0, -l, l, -1, T, RED, B); S.box(0.05, 0.9, 0, 0.14, 0.3, l * 2, STONE, CUT, 'k'); S.box(0.3, T - 0.1, 0, 0.8, 0.4, l * 2 + 1.2, 0xd6cfbd); const n = Math.round(l / 2.9); for (let f = 0; f < 3; f++) for (let j = 0; j < n; j++) for (const u of [-1.25, 0, 1.25]) win(S, 0.02, 1.4 + f * 3.6, -l + (l * 2 * (j + 0.5)) / n + u, 1.05, 2.1, { cols: 1, rows: 2, frame: 0xe4dfd2, trim: STONE, head: 0.2, lit: rnd(f * 7 + j * 3 + u) > 0.5 }); }
  p.frame(); roofed(p, [mx, z0 + 0.5], [mx, z1], d, T, T + 5.8, SLATE, M.SHINGLE, { hipA: 7, hipB: 9, over: 0.7 }); for (const z of [mz - 9, mz + 6]) { pitched(S, [x1 - 2, z], [x1 - 7, z], 1.5, T + 2.4, T + 3.5, 0x4f8a78, 0, { over: 0.2 }); S.box(x1 - 4.2, T + 1.7, z, 4.4, 1.5, 2.8, 0x4f8a78, 0, 'tb'); }
}
