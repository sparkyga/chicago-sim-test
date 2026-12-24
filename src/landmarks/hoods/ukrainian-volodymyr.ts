import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { path } from '../exteriors/arches';
import { around, rect, span } from '../exteriors/churches';
import { box, type Kit, type Place } from '../exteriors/kit';
import { arc, fan, run, steps, strip, type ZY } from '../exteriors/masonry';
import { bar, flat, pitched, roofed, stage, walls, type XZ } from '../exteriors/roofs';

/** Saint Volodymyr Ukrainian Orthodox Cathedral, Cortez and Oakley, built in 1911 as the Lutheran church of Saint Peter. Drawn whole. A camera was fitted to the mapped
 *  outline in a photograph of the front, and every height on the front and both towers read from there; the ridge then came out as the laser has it.
 *  The sides, the arms and the choir are after the outline, no photograph shows them. +x points out of the front, +z is west. */
const Q = Math.PI / 2, B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, SH = M.SHINGLE, STAIN = M.TAIL;
const BRICK = 0x8c5444, PALE = 0xa56a56, STONE = 0xd3c8b0, ROUGH = 0xb9ae9a, COPPER = 0x76ad98, DEEP = 0x5c8d7c, SLATE = 0x4d4c50, WOOD = 0xa8652f, FRAME = 0x6a3326, IRON = 0x3a2723, DARK = 0x25231f;
const MID = -0.2, HALF = 9.3, EAVE = 9.7, RIDGE = 18.5, BACK = -27.6;
/** Towers: middle, half width, and the top of the rough stone. */
const W = { x: -0.75, z: 8, h: 2.8 }, E = { x: -1.35, z: -7.5, h: 2.4 }, FOOT = 2.25;
const site = (k: Kit) => k.wall(-2847.61, 2170.29, -2837.31, 2169.98, 6.41);
const QUIET = [0x7d9488, 0x8ba39a, 0x6f8a86, 0x93a48e], DEEPER = [0x3b566c, 0x465f62, 0x54696f];

/** Right half of a pointed opening, from the springing to the tip: [across, up]. `t` is how far outside the opening the line runs. */
export const half = (w: number, foot: number, t = 0, n = 4): XZ[] => { const R = w + t, top = Math.acos(w / 2 / R); return Array.from({ length: n + 1 }, (_, i) => [R * Math.cos((top * i) / n) - w / 2, foot + R * Math.sin((top * i) / n)]); };
/** Pointed glass in courses, w wide and h high to the tip. */
export function glass(D: Shape, x: number, y: number, z: number, w: number, h: number, tone = 0, set = QUIET, n = 4) {
  const f = h - w * 0.866, L = half(w, f, 0, n), m = Math.max(1, Math.round(f / 0.7)), P = ([s, v]: XZ, e: number) => [x, y + v, z + s * e];
  for (let i = 0; i < m; i++) strip(D, x, z - w / 2, z + w / 2, y + (f * i) / m, y + (f * (i + 1)) / m, set[(tone + i) % set.length], STAIN);
  for (let i = 0; i < n; i++) D.quad(P(L[i], 1), P(L[i], -1), P(L[i + 1], -1), P(L[i + 1], 1), set[(tone + i) % set.length], STAIN);
}
/** Stone band over a pointed opening, `t` wide and `d` proud, with a short foot to each side. `jamb`: how far down it follows the opening. */
export function hood(D: Shape, x: number, y: number, z: number, w: number, h: number, t: number, d: number, o: { jamb?: number; ear?: number; color?: number; n?: number; code?: number } = {}) {
  const { jamb = 0, ear = 0, color = STONE, n = 4, code = CUT } = o, f = h - w * 0.866, a = half(w, f, 0, n), b = half(w, f, t, n), P = (u: number, [s, v]: XZ, e: number) => [x + u, y + v, z + s * e];
  if (jamb) { a.unshift([w / 2, f - jamb]); b.unshift([w / 2 + t, f - jamb]); }
  for (let i = 0; i + 1 < a.length; i++) for (const e of [1, -1]) {
    const q = [P(d, b[i], e), P(d, a[i], e), P(d, a[i + 1], e), P(d, b[i + 1], e)], r = [P(0, b[i], e), P(d, b[i], e), P(d, b[i + 1], e), P(0, b[i + 1], e)], u = [P(d, a[i], e), P(0, a[i], e), P(0, a[i + 1], e), P(d, a[i + 1], e)]; if (e < 0) { q.reverse(); r.reverse(); u.reverse(); }
    D.quad(q[0], q[1], q[2], q[3], color, code); D.quad(r[0], r[1], r[2], r[3], color, code); if (d > 0.14) D.quad(u[0], u[1], u[2], u[3], color, code);
  }
  if (ear) for (const e of [1, -1]) D.box(x + d / 2, y + f - 0.1, z + e * (w / 2 + (t + ear) / 2), d, 0.2, t + ear, color, code, 'k');
}
/** Pointed window with its frame, a rail across and a sill. */
export function lancet(D: Shape, x: number, y: number, z: number, w: number, h: number, tone = 0, o: { t?: number; ear?: number; sill?: boolean } = {}) {
  const { t = 0.24, ear = 0, sill = true } = o; hood(D, x, y, z, w, h, 0.07, 0.05, { jamb: h - w * 0.866, color: FRAME, code: 0, n: 3 }); glass(D, x + 0.03, y, z, w, h, tone);
  strip(D, x + 0.045, z - w / 2, z + w / 2, y + h * 0.42, y + h * 0.42 + 0.07, FRAME); if (t) hood(D, x, y, z, w + 0.1, h + 0.05, t, 0.1, { ear }); if (sill) D.box(x + 0.08, y - 0.08, z, 0.18, 0.16, w + 0.3, STONE, CUT, 'k');
}
/** Square-headed window with glass blocks of colour, below. */
function low(D: Shape, x: number, y: number, z: number, w: number, h: number, tone = 0) {
  strip(D, x + 0.02, z - w / 2 - 0.07, z + w / 2 + 0.07, y, y + h + 0.07, 0x4b4a46); for (let i = 0; i < 4; i++) strip(D, x + 0.03, z - w / 2, z + w / 2, y + (h * i) / 4, y + (h * (i + 1)) / 4 - (i === 1 ? 0.07 : 0), QUIET[(i + tone) % 4], STAIN);
  D.box(x + 0.09, y - 0.09, z, 0.2, 0.17, w + 0.34, STONE, CUT, 'k'); strip(D, x + 0.02, z - w / 2 - 0.05, z + w / 2 + 0.05, y + h + 0.12, y + h + 1.42, PALE, B);
}
/** Little stone arches hanging side by side, each at its own height. */
export const hang = (D: Shape, x: number, at: ZY[], r = 0.23) => { for (const [z, y] of at) { arc(D, x, y, z, r, r + 0.13, 0.1, STONE, 0, 0, Math.PI, 4); for (const s of [1, -1]) strip(D, x + 0.1, z + s * (r + 0.065) - 0.065, z + s * (r + 0.065) + 0.065, y - 0.2, y, STONE); } };
export const level = (z0: number, z1: number, n: number, y: number): ZY[] => span(z0, z1, n).map((z) => [z, y]);
/** Copper cone on a brick stump at the corner of a tower. */
const pinnacle = (D: Shape, x: number, z: number, y: number, h: number, r: number) => { stage(D, x, z, y, y + h * 0.36, r, r, 8, BRICK, B, { turn: Q / 4 }); stage(D, x, z, y + h * 0.34, y + h * 0.42, r * 1.38, r * 1.3, 8, DEEP, G, { turn: Q / 4, cap: true }); stage(D, x, z, y + h * 0.42, y + h * 0.9, r * 1.05, r * 0.2, 8, COPPER, G, { turn: Q / 4 }); D.ball(x, y + h * 0.95, z, r * 0.3, r * 0.34, r * 0.3, 6, COPPER, G); };
/** Three-barred cross with its lowest bar aslant, facing the street. */
const orthodox = (D: Shape, x: number, y: number, z: number, h: number, w: number, c: number) => { bar(D, [x, y - 0.1, z], [x, y + h, z], w, c, G); bar(D, [x, y + h * 0.86, z - h * 0.17], [x, y + h * 0.86, z + h * 0.17], w, c, G); bar(D, [x, y + h * 0.64, z - h * 0.33], [x, y + h * 0.64, z + h * 0.33], w, c, G); bar(D, [x, y + h * 0.24, z - h * 0.18], [x, y + h * 0.36, z + h * 0.18], w, c, G); };

/** What shows from far away: spires, belfry, roof. The real thing takes its place near by. */
export function volodymyrFar(S: Shape) {
  S.at(-2842.46, 6.41, 2170.135, Math.atan2(-Math.cos(0.0301), Math.sin(0.0301)));
  S.box(-14.2, 4, MID, 26.8, 11.4, HALF * 2, BRICK, B, 'tb'); pitched(S, [-0.4, MID], [BACK, MID], HALF, EAVE, RIDGE, SLATE, SH, { wall: BRICK, wallCode: B }); pitched(S, [-22.1, 11], [-22.1, -10.8], 5.4, EAVE, 15.6, SLATE, SH, { wall: BRICK, wallCode: B }); S.box(-22.1, 4, 0.1, 10.8, 11.4, 21.8, BRICK, B, 'tb');
  S.box(W.x, 7, W.z, 5.6, 15.2, 5.6, BRICK, B, 'b'); S.box(W.x, 17.4, W.z, 4.7, 5.8, 4.7, BRICK, B, 'tb'); S.box(W.x, 20.2, W.z, 5.5, 0.6, 5.5, 0x4a4b45, 0); stage(S, W.x, W.z, 20.4, 32.4, 2.2, 0.32, 8, SLATE, SH, { turn: Q / 4 }); S.cyl(W.x, W.z, 32.3, 33.4, 0.42, 0.16, 6, COPPER, G); orthodox(S, W.x, 33.6, W.z, 1.7, 0.2, COPPER);
  S.box(E.x, 6.4, E.z, 4.6, 14, 4.6, BRICK, B, 'b'); stage(S, E.x, E.z, 13.4, 17.4, 1.95, 1.95, 8, BRICK, B, { turn: Q / 4 }); stage(S, E.x, E.z, 17.2, 22.3, 1.95, 0.24, 8, SLATE, SH, { turn: Q / 4 }); S.cyl(E.x, E.z, 22.2, 23.2, 0.34, 0.12, 6, COPPER, G);
}

export function volodymyr(k: Kit) {
  const p = site(k); front(p); portal(p); west(p); east(p); nave(p);
}

/** The gable between the towers, stepped to a copper crown. */
function front(p: Place) {
  const D = p.draw, z0 = -5.15, z1 = 5.25, knee = 2.4;
  p.block(rect(-1.4, 0, z0, z1), -0.6, 13.6);
  fan(D, [[0, -0.6, z1], [0, -0.6, z0], [0, 13.75, z0], [0, 16.5, MID - knee], [0, 18.2, MID - 0.8], [0, 18.2, MID + 0.8], [0, 16.5, MID + knee], [0, 13.75, z1]], BRICK, B);
  // Copper on the slopes, a level ledge between the knees, and four fins that climb to a small spire.
  const slope: ZY[] = [[z0, 13.9], [MID - knee, 16.62]], other: ZY[] = [[MID + knee, 16.62], [z1, 13.9]]; for (const s of [slope, other]) { run(D, -0.5, s, 0.32, 0.72, COPPER, G); run(D, 0, s.map(([z, y]) => [z, y - 0.3]), 0.14, 0.12, DEEP, G, 0, false); }
  run(D, -0.3, [[MID - knee - 0.1, 16.66], [MID + knee + 0.1, 16.66]], 0.26, 0.6, DEEP, G); for (const s of [1, -1]) { run(D, -0.4, s > 0 ? [[MID + 1.45, 18.0], [MID + knee + 0.1, 16.75]] : [[MID - knee - 0.1, 16.75], [MID - 1.45, 18.0]], 0.24, 0.6, COPPER, G); }
  D.box(-0.3, 17.5, MID, 0.5, 1.9, 2.9, BRICK, B, 'b'); for (const [z, w, y] of [[-1.25, 0.42, 18.5], [-0.45, 0.4, 19.2], [0.45, 0.4, 19.2], [1.25, 0.42, 18.5]]) { D.box(-0.05, (16.7 + y) / 2, MID + z, 0.36, y - 16.7, w, COPPER, G, 'b'); D.box(-0.02, y, MID + z, 0.5, 0.14, w + 0.16, DEEP, G); }
  for (const z of [-0.85, 0.85]) strip(D, 0.02, MID + z - 0.24, MID + z + 0.24, 16.9, 17.9, DARK); D.box(-0.12, 18.5, MID, 0.4, 1.9, 0.62, COPPER, G); pitched(D, [0.12, MID], [-0.4, MID], 0.62, 19.3, 19.75, COPPER, G); stage(D, -0.12, MID, 19.5, 20.7, 0.24, 0.02, 6, COPPER, G);
  hang(D, 0, [...level(MID - 2.2, MID + 2.2, 7, 15.75), ...[1, -1].flatMap((s) => [0, 1, 2, 3].map((i): ZY => [MID + s * (2.65 + i * 0.66), 15.2 - i * 0.74])), ...[1, -1].map((s): ZY => [s > 0 ? 5 : -4.92, 12.55])]);
  // Great window: three lights, a quatrefoil in a ring over the middle one, stained glass behind bars.
  const w = 3.95, y = 7.45, h = 5.85, f = h - w * 0.866, u = w / 3; glass(D, 0.02, y, 0, w, h, 1, DEEPER, 8); hood(D, 0, y, 0, w, h, 0.52, 0.16, { jamb: 0.7, ear: 0, n: 8 }); for (const s of [1, -1]) D.box(0.08, y + f - 0.85, s * (w / 2 + 0.36), 0.16, 0.34, 0.72, STONE, CUT, 'k'); hood(D, 0, y, 0, w, h, 0.001, 0.07, { jamb: f, color: FRAME, n: 8, code: 0 });
  for (const i of [-1, 0, 1]) { const g = i ? 3.65 : 4.1; hood(D, 0.02, y, i * u, u - 0.14, g, 0.11, 0.09, { jamb: g - (u - 0.14) * 0.866, color: FRAME, code: 0, n: 4 }); glass(D, 0.045, y, i * u, u - 0.14, g, i + 3); D.disc(0.055, y + 2.3, i * u, 0.26, 10, i ? 0x4d6a80 : 0x7a3a3a, STAIN); strip(D, 0.06, i * u - u / 2, i * u + u / 2, y + 1.6, y + 1.66, FRAME); }
  arc(D, 0.02, y + 4.55, 0, 0.72, 0.84, 0.1, FRAME, 0, 0, Math.PI * 2, 14); for (let i = 0; i < 4; i++) { const a = i * Q; arc(D, 0.03, y + 4.55 + Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0.3, 0.37, 0.08, FRAME, 0, a - 1.75, a + 1.75, 6); } D.disc(0.05, y + 4.55, 0, 0.7, 14, 0x546d80, STAIN);
  D.box(0.12, y - 0.13, 0, 0.3, 0.26, w + 0.8, STONE, CUT, 'k');
}

/** Three doors under stone arches with a tip, the middle one under a gable with a mosaic, and the stairs. */
function portal(p: Place) {
  const D = p.draw, Y = 1.55, at = [2.98, 0, -2.98], wd = 1.72, ht = 3.72;
  D.box(0.45, Y / 2 - 0.3, 0.05, 0.9, Y + 0.6, 10.3, 0xb7b0a2, CUT, 'kb'); { const q = (x: number, z: number) => p.world(x, Y, z); p.floors.quad(q(-0.1, 5.2), q(0.95, 5.2), q(0.95, -5.1), q(-0.1, -5.1)); } p.block(rect(-0.2, 0.86, -5.1, 5.2), -0.6, Y - 0.05);
  p.frame(0, 0, 0.05); steps(p, 0.9, 3.35, Y, 0.06, 9.7, 0xbfb8aa, [], false); p.frame();
  for (const z of [4.75, 1.62, 1.36, -1.36, -1.62, -4.65]) { // handrails with bars
    const X = (e: number) => 0.95 + 2.45 * e, V = (e: number) => Y + 0.05 + (0.06 - Y) * e; for (const u of [0.14, 0.92]) D.beam([X(0), V(0) + u, z], [X(1), V(1) + u, z], u > 0.5 ? 0.06 : 0.035, IRON, G); for (let i = 0; i <= 12; i++) { const e = i / 12; if (i % 6) { D.quad([X(e) - 0.012, V(e) + 0.14, z], [X(e) + 0.012, V(e) + 0.14, z], [X(e) + 0.012, V(e) + 0.92, z], [X(e) - 0.012, V(e) + 0.92, z], IRON, 0, true); } else D.beam([X(e), V(e) - 0.1, z], [X(e), V(e) + 0.95, z], 0.05, IRON, G); }
    for (let i = 0; i < 3; i++) p.fence(X(i / 3), z, X((i + 1) / 3), z, V((i + 1) / 3) - 0.1, V(i / 3) + 0.92);
  }
  const x = 0.42, t = 0.5; // the stone stands out from the wall
  for (const [i, z] of at.entries()) {
    const mid = i === 1, f = ht - wd * 0.866, L = half(wd, f, t, 5);
    // Block of stone round the opening: jambs, and the arch filled up to its own outline.
    for (const s of [1, -1]) D.box(x / 2, Y + f / 2, z + s * (wd / 2 + t / 2), x, f, t, STONE, CUT, 'ktb'); hood(D, 0, Y, z, wd, ht, t, x, { n: 5 }); hood(D, x, Y, z, wd + 0.16, ht + 0.12, 0.12, 0.05, { n: 5, color: 0xe0d6c0 });
    hood(D, x, Y, z, wd + t * 1.62, ht + t * 1.35, 0.16, 0.12, { n: 5, color: 0xdcd2bc }); if (!mid) { const top = L[L.length - 1][1] + Y; D.quad([x, top - 0.35, z + 0.42], [x, top - 0.35, z - 0.42], [x, top + 0.42, z - 0.05], [x, top + 0.42, z + 0.05], 0xdcd2bc, CUT, true); D.box(x - 0.05, top + 0.42, z, 0.24, 0.24, 0.2, STONE, CUT); }
    // Door leaves, a fan of tracery over them.
    strip(D, 0.05, z - wd / 2, z + wd / 2, Y, Y + 2.55, 0x4a2c18); for (const s of [1, -1]) { D.box(0.09, Y + 1.24, z + s * wd * 0.245, 0.07, 2.36, wd * 0.46, WOOD, M.PLANKS, 'kb'); D.box(0.14, Y + 1.1, z + s * 0.1, 0.06, 0.42, 0.05, 0x2b2a28, G); D.box(0.13, Y + 0.12, z + s * wd * 0.245, 0.02, 0.2, wd * 0.44, 0x5c4a36, 0, 'k'); } D.box(0.1, Y + 2.52, z, 0.12, 0.14, wd, WOOD, 0, 'k');
    { const P = ([s, v]: XZ, e: number) => [0.06, Y + 2.55 + v, z + s * e]; const q = half(wd, f, 0, 5); for (let j = 0; j < 5; j++) { const lo: XZ = [q[j][0], Math.max(2.55, q[j][1]) - 2.55], hi: XZ = [q[j + 1][0], Math.max(2.55, q[j + 1][1]) - 2.55]; if (hi[1] > 0) D.quad(P(lo, 1), P(lo, -1), P(hi, -1), P(hi, 1), 0x2a2d2c, M.WINDOW); } for (const s of [1, -1]) { D.beam([0.09, Y + 2.55, z + s * 0.28], [0.09, Y + 3.2, z], 0.05, WOOD); D.beam([0.09, Y + 2.55, z + s * 0.28], [0.09, Y + 3.15, z + s * 0.42], 0.05, WOOD); } hood(D, 0.05, Y, z, wd - 0.1, ht - 0.06, 0.09, 0.07, { color: WOOD, code: 0, n: 5 }); }
    p.bump(-0.05, x, z - wd / 2 - t, z + wd / 2 + t, Y - 0.1, 5.3); if (!i) for (const s of [1.5, -1.5]) { D.box(x + 0.02, Y + 1.35, s, 0.05, 0.86, 0.56, 0x1d2526, G); D.disc(x + 0.055, Y + 1.62, s, 0.13, 10, 0xb7b9b2); for (let j = 0; j < 4; j++) strip(D, x + 0.052, s - 0.18, s + 0.18, Y + 1.03 + j * 0.09, Y + 1.06 + j * 0.09, 0xa9aba4); D.cyl(x + 0.3, s, Y, Y + 0.42, 0.18, 0.25, 9, 0x8a7a66, CUT); for (const [a, b, c] of [[0, 0, 0xc9402f], [0.12, 0.1, 0xe0b23c], [-0.12, 0.08, 0x7a4a9a], [0.02, -0.13, 0x4e7f3c]] as const) D.ball(x + 0.3 + a, Y + 0.52, s + b, 0.13, 0.13, 0.13, 6, c, M.FOLIAGE); }
  }
  // Corbels in leaves where the arches meet.
  for (const z of [4.35, 1.49, -1.49, -4.35]) { D.box(x + 0.08, Y + 2.62, z, 0.3, 0.16, 0.42, STONE, CUT); D.ball(x + 0.1, Y + 2.42, z, 0.16, 0.24, 0.17, 6, 0xb5ab95, CUT); }
  // The gable: stone edges on two posts, gold ground, blue robe, a green vine along the arch. A design of our own.
  const g0 = 5.35, g1 = 7.95, gh = 1.5; for (const s of [1, -1]) { D.box(0.24, Y + 3.25, s * 1.58, 0.46, 1.9, 0.24, STONE, CUT, 'k'); D.box(0.26, Y + 4.25, s * 1.6, 0.56, 0.2, 0.42, 0xdcd2bc, CUT); bar(D, [0.26, g0 + 0.35, s * (gh + 0.06)], [0.26, g1, 0], 0.3, STONE, CUT); }
  p.board(3, 4.0, (c, w, h) => {
    const X = (z: number) => w / 2 + (z / 3) * w, V = (m: number) => h - ((m - 3.98) / 4.0) * h; c.clearRect(0, 0, w, h); c.beginPath(); c.moveTo(X(-1.46), h); c.lineTo(X(-1.46), V(5.7)); c.lineTo(X(0), V(7.9)); c.lineTo(X(1.46), V(5.7)); c.lineTo(X(1.46), h); c.closePath(); c.clip(); box(c, 0, 0, w, h, '#c9a650'); for (let i = 0; i < 900; i++) { c.fillStyle = ['#dcc074', '#b8923c', '#d4b562', '#c2a14a'][i % 4]; c.fillRect(((i * 0.618) % 1) * w, ((i * 0.3819) % 1) * h, w * 0.012, w * 0.012); }
    const V2 = (m: number) => V(m); c.strokeStyle = '#4f8a68'; c.lineWidth = w * 0.02; for (const s of [1, -1]) { c.beginPath(); c.moveTo(X(s * 1.3), V2(4.3)); c.quadraticCurveTo(X(s * 1.2), V2(5.4), X(s * 0.2), V2(6.0)); c.stroke(); for (let i = 0; i < 9; i++) { c.fillStyle = i % 3 ? '#4f8a68' : '#b8443a'; c.beginPath(); c.ellipse(X(s * (1.33 - i * 0.13)), V2(4.62 + i * 0.165), w * 0.03, w * 0.014, s * (i % 2 ? 0.4 : -1.1), 0, 7); c.fill(); } }
    c.fillStyle = '#b8443a'; c.beginPath(); c.arc(X(0), V2(7.12), w * 0.085, 0, 7); c.fill(); c.fillStyle = '#ecd38a'; c.beginPath(); c.arc(X(0), V2(7.12), w * 0.068, 0, 7); c.fill(); c.fillStyle = '#5a3524'; c.beginPath(); c.ellipse(X(0), V2(7.1), w * 0.044, w * 0.06, 0, 0, 7); c.fill(); c.fillStyle = '#d9a57c'; c.beginPath(); c.ellipse(X(0), V2(7.1), w * 0.028, w * 0.042, 0, 0, 7); c.fill();
    c.fillStyle = '#a63f4a'; c.beginPath(); c.moveTo(X(-0.13), V2(6.86)); c.lineTo(X(0.13), V2(6.86)); c.lineTo(X(0.36), V2(6.08)); c.lineTo(X(-0.4), V2(6.08)); c.fill(); c.fillStyle = '#2f5f9e'; c.beginPath(); c.moveTo(X(0.02), V2(6.86)); c.lineTo(X(0.22), V2(6.78)); c.lineTo(X(0.5), V2(6.08)); c.lineTo(X(-0.5), V2(6.08)); c.lineTo(X(-0.12), V2(6.3)); c.fill(); c.strokeStyle = '#6fa3d2'; c.lineWidth = w * 0.008; for (const s of [-0.2, 0.1, 0.3]) { c.beginPath(); c.moveTo(X(s * 0.6), V2(6.6)); c.lineTo(X(s), V2(6.1)); c.stroke(); } c.fillStyle = '#d9a57c'; c.beginPath(); c.arc(X(-0.3), V2(6.5), w * 0.02, 0, 7); c.fill();
    c.globalCompositeOperation = 'destination-out'; c.beginPath(); const q = half(wd, ht - wd * 0.866, t, 8); c.moveTo(X(q[0][0]), h); for (const [s, v] of q) c.lineTo(X(s), V(Y + v)); for (const [s, v] of [...q].reverse()) c.lineTo(X(-s), V(Y + v)); c.lineTo(X(-q[0][0]), h); c.fill(); c.globalCompositeOperation = 'source-over';
  }, 0.4, 5.98, 0, { px: 64, cut: true });
  D.quad([0.36, 5.4, 1.44], [0.36, 5.4, -1.44], [0.36, 7.85, 0], [0.36, 7.85, 0], 0xc9a650, 0); bar(D, [0.26, 7.85, 0], [0.26, 9.1, 0], 0.07, 0xc9a24a, G); bar(D, [0.26, 8.65, -0.33], [0.26, 8.65, 0.33], 0.07, 0xc9a24a, G); for (const [y, z] of [[9.12, 0], [8.65, 0.36], [8.65, -0.36]]) D.ball(0.26, y, z, 0.09, 0.09, 0.09, 6, 0xc9a24a, G);
  p.frame(); path(p, 3.3, 4.4, -5.6, 5.7); // the walk meets the foot of the stairs
}

/** Corner piers of a square tower: set forward, thicker below a stone weathering. `list` are faces. */
function piers(p: Place, T: { x: number; z: number; h: number }, y0: number, y1: number, step: number, w: number, d: number) {
  around(p, T.x, T.z, T.h, (D) => { for (const s of [1, -1]) { const z = s * (T.h - w / 2); D.box(d / 2 - 0.02, (y0 + y1) / 2, z, d, y1 - y0, w, BRICK, B, 'ktb'); if (step) { D.box(d / 2 + 0.1, (y0 + step) / 2, z + s * 0.05, d + 0.16, step - y0, w + 0.1, BRICK, B, 'ktb'); D.quad([d + 0.2, step, z + w / 2 + 0.1], [d + 0.2, step, z - w / 2 - 0.1], [d, step + 0.6, z - w / 2 - 0.02], [d, step + 0.6, z + w / 2 + 0.02], STONE, CUT); D.box(d / 2 + 0.1, step - 0.13, z + s * 0.05, d + 0.22, 0.28, w + 0.18, STONE, CUT, 'k'); } } });
}
/** Foot of rough stone under a ledge gone green. */
function plinth(p: Place, T: { x: number; z: number; h: number }) { const D = p.draw, h = T.h + 0.3; D.box(T.x, FOOT / 2 - 0.3, T.z, h * 2, FOOT + 0.6, h * 2, ROUGH, M.HEWN, 'tb'); D.box(T.x, FOOT, T.z, h * 2 + 0.16, 0.16, h * 2 + 0.16, 0xa9b3a0, CUT, 'b'); D.box(T.x, 0.1, T.z, h * 2 + 0.3, 0.5, h * 2 + 0.3, 0xa79d8a, CUT, 'b'); p.block(rect(T.x - h, T.x + h, T.z - h, T.z + h), -0.6, FOOT + 0.05); }

function west(p: Place) {
  const D = p.draw, { x, z, h } = W, i0 = h - 0.28; plinth(p, W);
  D.box(x, 8.3, z, i0 * 2, 12.7, i0 * 2, BRICK, B, 'tb'); piers(p, { x, z, h: i0 }, FOOT, 14.5, 6.55, 1.1, 0.28); p.block(rect(x - h, x + h, z - h, z + h), FOOT, 14.7);
  const belf = 2.35; D.box(x, 17.3, z, belf * 2, 5.4, belf * 2, BRICK, B, 'tb'); p.block(rect(x - belf, x + belf, z - belf, z + belf), 14.6, 20.6);
  around(p, x, z, i0, (S, i) => {
    if (i === 0 || i === 3) {
      for (const s of [0.78, -0.78]) { low(S, 0, 3.15, s, 0.86, 2.15, i + (s > 0 ? 1 : 0)); lancet(S, 0, 6.82, s, 0.82, 2.25, i, { t: 0.26 }); }
      for (const s of [1, -1]) S.box(0.06, 8.27, s * 1.6, 0.12, 0.2, 0.3, STONE, CUT, 'k'); S.ball(0.08, 8.2, 0, 0.12, 0.2, 0.16, 6, STONE, CUT);
      // Round window with the trident in its glass.
      arc(S, 0, 11.35, 0, 0.72, 1.1, 0.16, STONE, CUT, 0, Math.PI * 2, 18); S.disc(0.03, 11.35, 0, 0.74, 18, 0x49647c, STAIN); S.disc(0.045, 11.35, 0, 0.4, 14, 0xb59a48, STAIN); arc(S, 0.05, 11.35, 0, 0.4, 0.46, 0, FRAME, 0, 0, Math.PI * 2, 12); for (const a of [0, Q]) strip(S, 0.052, a ? -0.03 : -0.72, a ? 0.03 : 0.72, 11.35 - (a ? 0.72 : 0.03), 11.35 + (a ? 0.72 : 0.03), FRAME); for (const s of [-0.16, 0, 0.16]) strip(S, 0.06, s - 0.03, s + 0.03, 11.15, 11.58, 0x2f4c7a); strip(S, 0.06, -0.19, 0.19, 11.12, 11.2, 0x2f4c7a);
    }
    if (i !== 2) { hang(S, 0, level(-1.42, 1.42, 7, 13.85), 0.14); const n = 9, zz: ZY[] = []; for (let j = 0; j <= n; j++) zz.push([-1.42 + (2.84 * j) / n, j % 2 ? 13.42 : 13.14]); run(S, 0, zz, 0.12, 0.1, STONE); }
    S.box(0.12, 14.62, 0, 0.8, 0.26, i0 * 2 + 0.2, DEEP, G, 'b');
  });
  // Copper gables on the corner piers.
  for (const a of [1, -1]) for (const b of [1, -1]) { const cx = x + a * (h - 0.5), cz = z + b * (h - 0.5); D.box(cx, 14.85, cz, 1.42, 0.3, 1.42, COPPER, G); for (const t of [0, 1]) pitched(D, t ? [cx, cz - 0.66] : [cx - 0.66, cz], t ? [cx, cz + 0.66] : [cx + 0.66, cz], 0.66, 15, 15.95, COPPER, G); D.ball(cx, 16.12, cz, 0.1, 0.16, 0.1, 6, DEEP, G); }
  around(p, x, z, belf, (S) => {
    for (const s of [0.72, -0.72]) { hood(S, 0, 15.2, s, 0.98, 3.05, 0.27, 0.13, { jamb: 0.16, ear: 0 }); const f = 3.05 - 0.98 * 0.866, q = half(0.98, f, 0, 4); strip(S, 0.02, s - 0.49, s + 0.49, 15.2, 15.2 + f, 0x3a1f1a); for (let j = 0; j < 4; j++) S.quad([0.02, 15.2 + q[j][1], s + q[j][0]], [0.02, 15.2 + q[j][1], s - q[j][0]], [0.02, 15.2 + q[j + 1][1], s - q[j + 1][0]], [0.02, 15.2 + q[j + 1][1], s + q[j + 1][0]], 0x3a1f1a); for (let j = 0; j < 9; j++) { const y = 15.3 + j * 0.29, r = Math.min(0.46, y < 15.2 + f ? 1 : 0.46 - (y - 15.2 - f) * 0.5); S.quad([0.12, y, s + r], [0.12, y, s - r], [0.03, y + 0.19, s - r], [0.03, y + 0.19, s + r], 0x6e3a2e); } }
    for (const s of [1, -1]) S.box(0.06, 17.25, s * 1.68, 0.13, 0.22, 0.42, STONE, CUT, 'k');
    for (let j = 0; j < 9; j++) { S.box(0.07, 19.35, -1.6 + j * 0.4, 0.14, 0.5, 0.2, 0x6a352a, B, 'kt'); } S.box(0.05, 19.68, 0, 0.16, 0.24, belf * 2, 0x6a352a, B, 'k'); for (const s of [1, -1]) S.box(0.05, 17.2, s * (belf - 0.18), 0.1, 5, 0.36, BRICK, B, 'ktb');
    S.box(0.02, 19.98, 0, 0.3, 0.36, belf * 2 + 0.34, 0x4a4b45, G, 'kb'); S.box(0.14, 20.3, 0, 0.7, 0.3, belf * 2 + 0.9, 0x55605a, G, ''); S.quad([0.42, 20.42, 1.25], [0.42, 20.42, -1.25], [0.42, 20.98, 0], [0.42, 20.98, 0], 0x4a4b45, G, true); for (const s of [1, -1]) S.quad([0.45, 20.42, s * 1.3], [0.45, 21.04, 0], [-0.3, 21.04, 0], [-0.3, 20.42, s * 1.3], DEEP, G, true);
  });
  flat(D, rect(x - belf - 0.3, x + belf + 0.3, z - belf - 0.3, z + belf + 0.3), 20.46, DEEP, G); for (const a of [1, -1]) for (const b of [1, -1]) pinnacle(D, x + a * (belf - 0.12), z + b * (belf - 0.12), 20.42, 3.9, 0.52);
  stage(D, x, z, 20.42, 32.4, 2.18, 0.32, 8, SLATE, SH, { turn: Q / 4 }); p.block(Array.from({ length: 8 }, (_, i): XZ => [x + Math.cos((i / 4) * Q * 2) * 1.8, z + Math.sin((i / 4) * Q * 2) * 1.8]), 20.4, 25); p.post(x, z, 0.8, 25, 33);
  around(p, x, z, 2.02, (S) => { // dormers of copper with louvers
    S.box(-0.55, 22, 0, 1.2, 2.9, 1.5, COPPER, G, 'kb'); hood(S, 0.05, 21.15, 0, 0.74, 1.85, 0.22, 0.1, { jamb: 1.2, color: 0x8cc0ac, code: G }); strip(S, 0.06, -0.37, 0.37, 21.15, 22.4, 0x4a2620); S.quad([0.06, 22.4, 0.3], [0.06, 22.4, -0.3], [0.06, 22.85, 0], [0.06, 22.85, 0], 0x4a2620); for (let j = 0; j < 5; j++) S.quad([0.13, 21.2 + j * 0.27, 0.35], [0.13, 21.2 + j * 0.27, -0.35], [0.07, 21.37 + j * 0.27, -0.35], [0.07, 21.37 + j * 0.27, 0.35], 0x7c4233);
    pitched(S, [0.08, 0], [-1.25, 0], 0.84, 23.3, 26.1, COPPER, G, { wall: 0x7a4032, wallCode: B, over: 0.1 }); for (const s of [1, -1]) bar(S, [0.12, 23.25, s * 0.92], [0.12, 26.25, 0], 0.17, 0x8cc0ac, G); S.ball(0.1, 26.35, 0, 0.1, 0.16, 0.1, 6, COPPER, G);
  });
  for (const [a, b, r, s] of [[32.3, 32.55, 0.46, 0.42], [32.55, 33.0, 0.32, 0.26], [33.0, 33.14, 0.34, 0.3], [33.14, 33.45, 0.22, 0.18]]) stage(D, x, z, a, b, r, s, 8, a % 1 > 0.4 && a % 1 < 0.6 ? COPPER : DEEP, G, { turn: Q / 4, cap: true }); D.ball(x, 33.62, z, 0.27, 0.24, 0.27, 8, COPPER, G); orthodox(D, x, 33.8, z, 1.6, 0.17, COPPER);
}

function east(p: Place) {
  const D = p.draw, { x, z, h } = E, i0 = h - 0.2, u = 2.1; plinth(p, E);
  D.box(x, 6, z, i0 * 2, 8.1, i0 * 2, BRICK, B, 'tb'); piers(p, { x, z, h: i0 }, FOOT, 9.6, 0, 0.95, 0.24); p.block(rect(x - h, x + h, z - h, z + h), FOOT, 9.8);
  D.box(x, 11.6, z, u * 2, 4, u * 2, BRICK, B, 'tb'); piers(p, { x, z, h: u }, 9.7, 13.35, 0, 0.8, 0.12); p.block(rect(x - u - 0.1, x + u + 0.1, z - u - 0.1, z + u + 0.1), 9.7, 14.4);
  around(p, x, z, i0, (S, i) => {
    if (i < 2) { for (const s of [0.62, -0.62]) { low(S, 0, 2.95, s, 0.74, 2.1, i + (s > 0 ? 2 : 0)); lancet(S, 0, 6.42, s, 0.7, 1.98, i + 1, { t: 0.23 }); } for (const s of [1, -1]) S.box(0.06, 7.7, s * 1.24, 0.12, 0.18, 0.26, STONE, CUT, 'k'); if (!i) for (const s of [0.62, -0.62]) strip(S, 0.33, s - 0.42, s + 0.42, 0.75, 1.5, 0x8d9a98, M.TILE); hang(S, 0, level(-1.22, 1.22, 7, 9.1), 0.115); }
    S.box(0.1, 9.72, 0, 0.62, 0.18, i0 * 2 - 1.6, DEEP, G, 'b'); for (const s of [1, -1]) { const c = s * (i0 - 0.45); S.box(0.13, 9.64, c, 0.36, 0.3, 1.12, STONE, CUT, 'k'); S.quad([0.3, 9.78, c + 0.55], [0.3, 9.78, c - 0.55], [-0.12, 10.35, c - 0.45], [-0.12, 10.35, c + 0.45], STONE, CUT); }
  });
  around(p, x, z, u, (S, i) => {
    if (i !== 2) for (const s of [-0.76, 0, 0.76]) lancet(S, 0, 10.15, s, 0.46, 1.5, i, { t: 0.18, sill: false });
    S.box(0.1, 13.3, 0, 0.5, 0.2, u * 2 + 0.44, DEEP, G, 'k'); S.box(0.16, 13.47, 0, 0.66, 0.16, u * 2 + 0.62, COPPER, G, 'k'); for (let j = 0; j < 9; j++) S.box(-0.1, 13.9, -1.28 + j * 0.32, 0.26, 0.72, 0.17, BRICK, B, 'tb'); S.box(-0.14, 14.3, 0, 0.44, 0.17, u * 2 - 0.5, COPPER, G);
  });
  flat(D, rect(x - u, x + u, z - u, z + u), 13.56, 0x5b5d58); for (const a of [1, -1]) for (const b of [1, -1]) pinnacle(D, x + a * (u - 0.2), z + b * (u - 0.2), 13.5, 3.1, 0.44);
  // The lantern: eight sides, a window and a copper gable on each, and the smaller spire.
  const r = 1.66, side = 2 * r * Math.tan(Q / 4), top = 17; stage(D, x, z, 13.5, top, r / Math.cos(Q / 4), r / Math.cos(Q / 4), 8, BRICK, B, { turn: Q / 4 }); stage(D, x, z, 16.9, 22.4, 1.72, 0.25, 8, SLATE, SH, { turn: Q / 4 }); p.block(Array.from({ length: 8 }, (_, i): XZ => [x + Math.cos((i + 0.5) * (Q / 2)) * 1.8, z + Math.sin((i + 0.5) * (Q / 2)) * 1.8]), 13.5, 18.4); p.post(x, z, 0.7, 18, 23);
  for (let i = 0; i < 8; i++) { const a = i * (Q / 2); p.frame(x + Math.cos(a) * r, 0, z - Math.sin(a) * r, a); lancet(D, 0, 14.55, 0, 0.56, 2.15, i, { t: 0.2, sill: false }); D.quad([0.01, top, side / 2], [0.01, top, -side / 2], [0.01, 18.25, 0], [0.01, 18.25, 0], BRICK, B); for (const s of [1, -1]) { bar(D, [0.08, top - 0.08, s * (side / 2 + 0.06)], [0.08, 18.36, 0], 0.15, 0x8cc0ac, G); const q = [[0.05, 18.3, 0], [0.05, top, s * side / 2], [-0.1, top, s * side / 2], [-0.95, 18.3, 0]]; D.quad(q[0], q[1], q[2], q[3], COPPER, G, true); } D.ball(0.08, 18.52, 0, 0.09, 0.13, 0.09, 6, COPPER, G); }
  p.frame(); for (const [a, b, c, d] of [[22.3, 22.5, 0.42, 0.34], [22.5, 22.8, 0.24, 0.2], [22.8, 22.92, 0.28, 0.24]]) stage(D, x, z, a, b, c, d, 8, COPPER, G, { turn: Q / 4, cap: true }); D.ball(x, 23.1, z, 0.24, 0.2, 0.24, 8, COPPER, G);
  D.beam([x, 23.2, z], [x, 24.7, z], 0.07, DEEP, G); arc(D, x, 24, z, 0.2, 0.26, 0.05, COPPER, G, 0, Math.PI * 2, 10); for (let i = 0; i < 4; i++) { const a = i * (Q / 2); D.beam([x + 0.02, 24 - Math.sin(a) * 0.5, z - Math.cos(a) * 0.5], [x + 0.02, 24 + Math.sin(a) * 0.5, z + Math.cos(a) * 0.5], 0.045, COPPER, G); }
}

/** Behind the front: the nave under one steep roof, two arms, the choir. */
function nave(p: Place) {
  const D = p.draw, z0 = MID - HALF, z1 = MID + HALF, ax = -22.1, ah = 5.45, w = 11.1, e = -10.95;
  p.block(rect(BACK, -0.4, z0, z1), -0.6, EAVE); D.box(BACK / 2 - 0.2, 4.34, MID, -BACK - 0.4, 10.68, HALF * 2, BRICK, B, 'tbr'); D.box(BACK / 2 - 0.2, FOOT / 2 - 0.3, MID, -BACK - 0.5, FOOT + 0.6, HALF * 2 + 0.3, ROUGH, M.HEWN, 'tb');
  roofed(p, [-0.35, MID], [BACK, MID], HALF, EAVE, RIDGE, SLATE, SH, { wall: BRICK, wallCode: B, over: 0.25 }); D.box(-14, RIDGE + 0.06, MID, 27, 0.18, 0.4, COPPER, G);
  p.block(rect(ax - ah, ax + ah, e, w), -0.6, EAVE); D.box(ax, 4.34, (w + e) / 2, ah * 2, 10.68, w - e, BRICK, B, 'tb'); D.box(ax, FOOT / 2 - 0.3, (w + e) / 2, ah * 2 + 0.3, FOOT + 0.6, w - e + 0.3, ROUGH, M.HEWN, 'tb'); roofed(p, [ax, w - 0.3], [ax, e + 0.3], ah, EAVE, 15.4, SLATE, SH, { wall: BRICK, wallCode: B });
  for (const s of [1, -1] as const) {
    const zz = s > 0 ? z1 : z0; p.frame(ax, 0, s > 0 ? w : e, -s * Q); // the arms: a gable with a great window
    fan(D, [[0, EAVE - 0.2, ah], [0, EAVE - 0.2, -ah], [0, 15.6, 0]], BRICK, B); for (const q of [1, -1]) { run(D, -0.4, q > 0 ? [[0, 15.95], [ah + 0.15, EAVE + 0.05]] : [[-ah - 0.15, EAVE + 0.05], [0, 15.95]], 0.32, 0.62, COPPER, G); D.box(0.16, 5.2, q * (ah - 0.5), 0.4, 10.2, 1, BRICK, B, 'kb'); D.box(0.2, EAVE + 0.05, q * (ah - 0.45), 0.6, 0.4, 1.25, STONE, CUT); }
    glass(D, 0.03, 4.6, 0, 3.1, 6, s + 1, DEEPER, 6); hood(D, 0, 4.6, 0, 3.1, 6, 0.4, 0.14, { jamb: 0.4, n: 6 }); for (const q of [-1, 0, 1]) { hood(D, 0.03, 4.6, q * 1.03, 0.9, q ? 4 : 4.5, 0.1, 0.07, { jamb: 3.1, color: FRAME, code: 0 }); glass(D, 0.05, 4.6, q * 1.03, 0.9, q ? 4 : 4.5, q + 2); } D.box(0.1, 4.45, 0, 0.26, 0.24, 3.8, STONE, CUT, 'k'); for (const q of [-3.1, 3.1]) lancet(D, 0, 5, q, 0.8, 2.7, 2);
    hang(D, 0, [-1, 1].flatMap((q) => [0, 1, 2, 3, 4, 5].map((i): ZY => [q * (0.55 + i * 0.72), 13.7 - i * 0.76])), 0.2); for (const q of [-3, 0, 3]) low(D, 0.15, 0.9, q, 0.9, 0.9, 1); D.box(0.1, FOOT, 0, 0.36, 0.16, ah * 2 + 0.4, 0xa9b3a0, CUT, 'k');
    // Four bays down each side: a window, a pier, a cellar window in the rough stone.
    for (const [i, x] of [-5.3, -8.6, -11.9, -15.1].entries()) { p.frame(x, 0, zz, -s * Q); lancet(D, 0, 4.1, 0, 1.35, 4.3, i, { t: 0.3 }); strip(D, 0.17, -0.5, 0.5, 0.8, 1.6, 0x39434a, M.WINDOW); for (const q of i === 3 ? [1.65 * s] : [1.65 * s, ...(i ? [] : [-1.65 * s])]) { const c = q; D.box(0.3, 3.6, c, 0.6, 8.4, 0.62, BRICK, B, 'ktb'); D.quad([0.6, 7.8, c + 0.34], [0.6, 7.8, c - 0.34], [0, 8.8, c - 0.34], [0, 8.8, c + 0.34], STONE, CUT); p.bump(-0.1, 0.6, c - 0.31, c + 0.31, -0.5, 7.8); } }
    p.frame(BACK / 2 - 0.2, 0, zz, -s * Q); D.box(0.12, EAVE - 0.18, 0, 0.36, 0.3, -BACK - 0.6, DEEP, G, 'k'); D.box(0.1, FOOT, 0, 0.4, 0.16, -BACK - 0.5, 0xa9b3a0, CUT, 'k'); p.frame();
  }
  // The choir: a lower block across the back and three sides of an apse.
  const c0 = -30.8, zw = 9.35, ze = -9.05; p.box((BACK + c0) / 2, 3, (zw + ze) / 2, BACK - c0, 7.2, zw - ze, BRICK, B, 'b'); D.box((BACK + c0) / 2, 6.7, (zw + ze) / 2, BACK - c0 + 0.3, 0.3, zw - ze + 0.3, STONE, CUT);
  const ap: XZ[] = [[BACK, 4.2], [BACK, -3.3], [-32.6, -3.3], [-34.1, -1.9], [-34.1, 2.6], [-32.6, 4.2]]; walls(D, ap, -0.6, 10, BRICK, B); p.block(ap, -0.6, 10); for (let i = 1; i < 6; i++) { const a = ap[i], b = ap[(i + 1) % 6]; D.quad([a[0], 10, a[1]], [b[0], 10, b[1]], [BACK - 0.5, 13.6, 0.45], [BACK - 0.5, 13.6, 0.45], SLATE, SH); }
  p.frame(-34.1, 0, 0.35, Math.PI); arc(D, 0, 6.9, 0, 0.75, 1.05, 0.12, STONE, CUT, 0, Math.PI * 2, 14); D.disc(0.03, 6.9, 0, 0.78, 14, DEEPER[0], STAIN); p.frame(c0, 0, 6.8, Math.PI); for (const q of [-0.9, 0.9]) low(D, 0, 1.7, q, 0.9, 1.9, 1); p.frame(c0, 0, -6.2, Math.PI); for (const q of [-0.9, 0.9]) low(D, 0, 1.7, q, 0.9, 1.9, 2); p.frame();
}
