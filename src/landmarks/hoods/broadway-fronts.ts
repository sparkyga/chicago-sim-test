import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { Kit, Place } from '../exteriors/kit';
import { cornice } from '../exteriors/facade';
import { bay, shrub } from '../exteriors/townhouses';
import type { XZ } from '../exteriors/roofs';
import { plainArch } from './broadway-worship';
import { win } from './broadway-win';
import { ironFence } from './parts';

/** Whole blocks between Broadway and the lake, house by house, after the county's photos of 2008: porches, stoops, bays and gables that a page of world/book/broadway.ts cannot say. */
const CUT = M.CONCRETE, B = M.BRICK, WOOD = M.BOARDS, BARS = 40, INK = 0x24282a, GREY = 0x9a968c;

/** Iron rail of flat bars from one point to another, both at the foot, with a post at each end. */
export function bars(D: Shape, a: number[], b: number[], h: number, color = INK) {
  D.quad(a, b, [b[0], b[1] + h, b[2]], [a[0], a[1] + h, a[2]], color, BARS, true); D.beam([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.055, color);
  for (const q of [a, b]) D.box(q[0], q[1] + h / 2, q[2], 0.05, h, 0.05, color, 0, 'b');
}
export interface Steps { z?: number; /** Width of the steps, height of the door over the ground, depth of the landing. */ w: number; y: number; d?: number; /** The landing, if it is wider than the steps. */ wide?: number; stone?: number; code?: number; iron?: number }
/** A landing before a door with steps down to the garden, both can be walked, and rails at the sides. Gives how far it reaches out. */
export function stair(p: Place, o: Steps) {
  const { z = 0, w, y, d = 1.2, wide = w, stone = GREY, code = CUT, iron = INK } = o, D = p.draw, run = Math.max(2, Math.round(y / 0.18)) * 0.28, e = d + run;
  p.floor(0.02, z - wide / 2, d, z + wide / 2, y, stone, code, 0.16); D.box(d - 0.08, y / 2 - 0.3, z, 0.14, y + 0.44, wide, stone, code, 'tb'); for (const s of [1, -1]) D.box(d / 2, y / 2 - 0.3, z + s * (wide / 2 - 0.07), d, y + 0.44, 0.14, stone, code, 'tb');
  p.stairs(e, 0.02, z, d, y, z, w, stone, code);
  for (const s of [1, -1]) { const u = z + s * (w / 2 - 0.05), v = z + s * (wide / 2 - 0.05); bars(D, [e - 0.1, 0.1, u], [d, y, u], 0.9, iron); bars(D, [d - 0.05, y, v], [0.05, y, v], 0.9, iron); if (wide > w + 0.3) bars(D, [d - 0.05, y, u], [d - 0.05, y, v], 0.9, iron); }
  return e;
}
/** A house door: leaf with panels, a light above it, a frame. */
export function leaf(D: Shape, x: number, y: number, z: number, w: number, h: number, color: number, trim: number, light = 0.45) {
  D.box(x + 0.05, y + (h + light) / 2, z, 0.1, h + light + 0.14, w + 0.26, trim, 0, 'kb'); D.box(x + 0.09, y + h / 2, z, 0.08, h, w, color, WOOD, 'kb'); if (light) D.quad([x + 0.12, y + h + 0.06, z + w / 2], [x + 0.12, y + h + 0.06, z - w / 2], [x + 0.12, y + h + light, z - w / 2], [x + 0.12, y + h + light, z + w / 2], 0x35404a, M.WINDOW);
  for (const [a, b] of [[0.18, 0.42], [0.54, 0.9]]) D.box(x + 0.14, y + (h * (a + b)) / 2, z, 0.03, h * (b - a), w * 0.62, color, 0, 'k'); D.box(x + 0.17, y + h * 0.48, z + w * 0.38, 0.06, 0.12, 0.05, 0xb79a56);
}

/** 501 to 515 Oakdale Avenue, 1888: eight white houses under one cornice, their doors two and two at the head of shared stairs, round-headed windows on both sides of them. */
export function whiterow(k: Kit) {
  const p = k.wall(668.5, -1713.1, 622.8, -1712.4), D = p.draw, L = 45.7, wh = 0xe4e3dc, tr = 0xf0efe9, H = 8.7, Y = 1.35, F = 0.14, dk = 0x2b3136, C = 645.65;
  D.box(F / 2 - 0.02, H / 2 - 0.2, 0, F + 0.04, H + 0.4, L, wh, B, 'kb'); D.box(0.2, 0.42, 0, 0.2, 1.7, L, 0xcfcdc4, CUT, 'kb'); D.box(0.24, 1.26, 0, 0.2, 0.12, L, tr, CUT, 'k');
  cornice(D, F, H - 0.1, 0, L, 0.5, 0.75, tr, { step: 0.55, ends: 0 }); D.box(F + 0.04, H - 0.32, 0, 0.1, 0.12, L, tr, CUT, 'k');
  for (const x of [656.8, 633.5, 622.95, 668.3]) { const z = x - C; D.box(F + 0.04, H / 2, z, 0.12, H, 0.34, wh, B, 'kb'); D.box(0.36, H + 0.5, z, 0.62, 0.5, 0.42, tr, CUT); D.ball(0.42, H + 0.92, z, 0.16, 0.2, 0.16, 6, tr, CUT); }
  const HOUSES: [x: number, w: number, at: 1 | -1, door: number, kind: 'round' | 'square' | 'wide'][] = [[665.5, 6, -1, 0x2a2e33, 'wide'], [659.65, 5.7, 1, 0x2a2e33, 'square'], [654.05, 5.5, -1, 0x7e2f24, 'round'], [648.4, 5.8, 1, 0x262a30, 'round'], [642.3, 6.3, -1, 0x7d868c, 'round'], [636.3, 5.6, 1, 0xe8e8e2, 'round'], [630.65, 5.7, -1, 0x33373b, 'square'], [625.3, 5, 1, 0x33373b, 'square']];
  for (const [x, w, at, col, kind] of HOUSES) {
    const z = x - C, dz = z + at * (w / 2 - 0.78), wz = z - at * (kind === 'round' ? 1.25 : 1.1), keyed = kind === 'square' && x < 640;
    leaf(D, F, Y, dz, 1, 2.35, col, tr, 0.5); for (const s of [1.35, -1.35]) { win(D, F, 5.45, z + s, 1.02, 1.95, { cols: 1, rows: 2, frame: x > 640 ? dk : 0x6f7678, trim: tr, surround: keyed ? 0.2 : 0 }); if (!keyed) { D.box(F + 0.06, 7.52, z + s, 0.14, 0.18, 1.3, tr, CUT, 'k'); D.box(F + 0.05, 7.66, z + s, 0.12, 0.12, 0.8, tr, CUT, 'k'); } }
    if (kind === 'round') win(D, F, 1.95, wz, 1.6, 2.5, { arch: true, cols: 3, rows: 2, frame: x > 652 || x < 634 ? dk : tr, trim: tr, surround: 0.16 });
    else if (kind === 'wide') win(D, F, 2.05, wz, 2.3, 1.9, { cols: 3, rows: 2, frame: 0xd8cfb8, trim: tr, surround: 0.16 }); else { win(D, F, 1.95, wz, 1.35, 2.1, { cols: 1, rows: 2, frame: dk, trim: tr, surround: 0.2 }); }
    win(D, F + 0.1, 0.25, wz, 0.95, 0.6, { cols: 2, rows: 1, frame: dk, trim: 0xcfcdc4, sill: false }); D.box(F + 0.12, 3.35, dz - at * 0.82, 0.18, 0.34, 0.18, INK); // a lamp beside the door
  }
  for (const [x, iron] of [[662.5, 0xa8aaa6], [651.3, INK], [639.1, 0x8f9698], [627.8, 0xeceae3]] as const) stair(p, { z: x - C, w: 2.9, y: Y, d: 1.25, wide: 3.7, stone: 0x9c9c97, iron });
  // A peaked metal hood over one door, one long flat hood over a pair.
  const a = 648.4 - C + 2.12, y = 4.45; D.quad([0.95, y, a + 0.95], [0.95, y, a - 0.95], [F, y + 0.75, a - 0.25], [F, y + 0.75, a + 0.25], 0x77818a, M.SHINGLE); for (const s of [1, -1]) { const q = [[F, y, a + s * 0.95], [0.95, y, a + s * 0.95], [F, y + 0.75, a + s * 0.25]]; if (s < 0) q.reverse(); D.quad(q[0], q[1], q[2], q[2], 0x77818a, M.SHINGLE); }
  D.quad([F, y - 0.01, a - 0.95], [0.95, y - 0.01, a - 0.95], [0.95, y - 0.01, a + 0.95], [F, y - 0.01, a + 0.95], tr); D.box(0.65, 4.55, 639.1 - C, 1.05, 0.16, 4.6, tr, CUT); D.box(0.4, 4.42, 639.1 - C, 0.55, 0.12, 4.3, tr, CUT); for (const s of [2, 0, -2]) D.box(0.4, 4.2, 639.1 - C + s, 0.5, 0.36, 0.12, tr);
  p.bump(0, 0.5, -L / 2, L / 2, H, H + 0.7);
  garden(k, [668.5, -1713.1], [622.8, -1712.4], { walks: [662.5, 651.3, 639.1, 627.8].map((x) => [668.5 - x, 3.3]), seed: 3, bloom: 0xd06a5a });
}

/** Black wooden porch over a pair of doors: thin turned posts, an open rail on its flat roof, wide steps in the middle. */
function twinporch(k: Kit, ax: number, az: number, bx: number, bz: number, w: number, z: number, o: { d?: number; doors?: [number, number]; bay?: number } = {}) {
  const p = k.wall(ax, az, bx, bz), D = p.draw, Y = 1.3, d = o.d ?? 2, bk = 0x23262a, [c1, c2] = o.doors ?? [0x4c2a20, 0x2c2523], T = Y + 2.95;
  stair(p, { z, w: 2.5, y: Y, d, wide: w, stone: 0x87898a, code: 0 });
  D.box(0.1, Y + 1.5, z, 0.22, 3, w - 0.3, 0xa29482, M.HEWN, 'kb'); for (const [s, c] of [[0.66, c1], [-0.66, c2]]) leaf(D, 0.2, Y, z + s, 0.98, 2.3, c, 0x35302b, 0.42);
  for (const s of [-1, -0.42, 0.42, 1]) { const u = z + s * (w / 2 - 0.14); D.cyl(d - 0.14, u, Y, T, 0.085, 0.07, 7, bk, 0, false); D.box(d - 0.14, Y + 0.16, u, 0.24, 0.32, 0.24, bk); D.box(d - 0.14, T - 0.12, u, 0.26, 0.16, 0.34, bk); p.post(d - 0.14, u, 0.1, Y, T); }
  D.box(d / 2 + 0.05, T + 0.15, z, d + 0.16, 0.36, w + 0.1, bk); D.box(d / 2 + 0.1, T + 0.36, z, d + 0.36, 0.1, w + 0.4, bk); p.bump(0, d + 0.2, z - w / 2, z + w / 2, T, T + 0.4);
  const y = T + 0.4; bars(D, [d, y, z + w / 2], [d, y, z - w / 2], 0.62, bk); for (const s of [1, -1]) bars(D, [0.05, y, z + (s * w) / 2], [d, y, z + (s * w) / 2], 0.62, bk);
}
/** 629 to 639 Surf Street, 1888 to 1891: six greystones in three pairs, each pair behind one porch. */
export function surfrow(k: Kit) {
  twinporch(k, 354.7, -1633.6, 350.9, -1633.6, 4.2, 0, { d: 2.1 });
  twinporch(k, 366.1, -1634.4, 359.4, -1634.4, 5, 0.3, { d: 1.9, doors: [0x2b2a2a, 0x2b2a2a] });
  twinporch(k, 378.3, -1634.3, 374.4, -1634.5, 4.3, 0, { d: 2.1, doors: [0x4c2320, 0x2f2726] });
  garden(k, [382.6, -1634.6], [347.2, -1633.2], { walks: [[6.2, 4.4], [19.9, 4.2], [29.8, 4.2]], seed: 5 });
}

/** A slanted bay of pressed metal with a window on every side of every floor: along the wall from a to b, its middle `at` metres from a. */
export function oriel(p: Place, a: XZ, b: XZ, at: number, w: number, y0: number, y1: number, floors: number, color: number, o: { d?: number; panel?: number; cap?: number; frame?: number } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), { d = 0.95, panel = color, cap = color, frame = INK } = o, h = (y1 - y0) / floors;
  bay(p, a, b, (at - w / 2) / l, (at + w / 2) / l, d, y0, y1, color, (S, n, i) => { for (let f = 0; f < floors; f++) { const y = y0 + f * h; win(S, 0.02, y + h * 0.3, 0, n - (i === 1 ? 0.34 : 0.4), h * 0.56, { cols: i === 1 && n > 1.6 ? 2 : 1, rows: 2, frame, trim: cap, sill: false }); S.box(0.06, y + h * 0.24, 0, 0.12, 0.1, n, cap, 0, 'k'); S.box(0.06, y + h * 0.92, 0, 0.12, 0.12, n, cap, 0, 'k'); S.box(0.04, y + h * 0.12, 0, 0.06, h * 0.16, n * 0.7, panel, 0, 'k'); } }, { code: 0, cap });
}

/** 2904 Broadway at Surf Street: a round tower of brown metal on the corner and slanted bays of the same along both streets, on white walls. */
export function surfcorner(k: Kit) {
  const br = 0x4a342b, lt = 0x6a4c3d, wh = 0xe2dfd5, p = k.wall(443.2, -1662.2, 466.3, -1662.8), D = p.draw, H = 14.9, A: XZ = [443.2, -1662.2], C: XZ = [466.3, -1662.8];
  const [x, , z] = p.local(467.6, 0, -1664), r = 2.15, n = 14, st = (H - 4.6) / 3;
  D.cyl(x, z, 4.1, 4.7, r - 0.5, r + 0.1, n, wh, CUT, false); for (let f = 0; f < 3; f++) { const y = 4.7 + f * st; D.cyl(x, z, y, y + 0.95, r, r, n, br, 0, false); D.cyl(x, z, y + 0.95, y + 2.75, r - 0.07, r - 0.07, n, 0x2c353b, M.GLASS, false); D.cyl(x, z, y + 2.75, y + st, r, r, n, br, 0, false); for (const v of [0.05, 0.95, 2.75]) D.cyl(x, z, y + v - 0.05, y + v + 0.07, r + 0.08, r + 0.08, n, lt, 0); for (let i = 0; i < 8; i++) { const a = (Math.PI * 2 * i) / 8 + 0.2; D.box(x + Math.cos(a) * (r - 0.02), y + 1.85, z + Math.sin(a) * (r - 0.02), 0.2, 1.85, 0.2, br, 0, 'tb'); } }
  D.cyl(x, z, H, H + 0.55, r + 0.05, r + 0.5, n, wh, CUT, false); D.cyl(x, z, H + 0.55, H + 0.8, r + 0.55, r + 0.55, n, wh, CUT, true); D.cyl(x, z, H + 0.8, H + 1.5, r - 0.1, r - 0.1, n, br, 0, true); p.bump(x - r, x + r, z - r, z + r, 4.2, H + 0.8);
  for (const at of [5.2, 12.4]) oriel(p, A, C, at, 3, 4.8, H - 0.6, 3, br, { cap: lt });
}

/** The long store on Broadway south of Surf Street: sand-colored panels with dark joints over red brick, a pier with crossed lines near its middle. */
export function longstore(k: Kit) {
  for (const [ax, az, bx, bz, pier] of [[468.1, -1641.4, 469.1, -1602, 1], [469.1, -1602, 457.5, -1569, 0], [457.5, -1569, 431.7, -1515, 0]] as const) {
    const p = k.wall(bx, bz, ax, az), D = p.draw, l = Math.hypot(bx - ax, bz - az), sd = 0xc9b08a, dk = 0x3a3632, rd = 0x9c5440;
    D.box(0.1, 8.15, 0, 0.26, 4.1, l + 0.2, sd, CUT, 'kb'); for (const y of [7, 8.2, 9.4]) D.box(0.24, y, 0, 0.03, 0.07, l, dk, 0, 'k'); D.box(0.12, 10.25, 0, 0.4, 0.18, l + 0.3, 0xd8ccb2, CUT); D.box(0.08, 5, 0, 0.24, 2.2, l + 0.1, rd, B, 'kb'); D.box(0.16, 3.85, 0, 0.2, 0.18, l, 0xcfc5ae, CUT, 'k');
    // Where the street bends: a long dark window in the panels round the corner, a brick pier at each end, one front of dark glass below (street photo of 2024).
    const e = bx === 469.1 ? 1 : ax === 469.1 ? -1 : 0; if (e) { const m = e * (l / 2 - 4); D.box(0.2, 7.7, m, 0.12, 1.9, 8, 0x23272b, 0, 'k'); for (let i = 0; i < 5; i++) D.quad([0.27, 6.85, m - 3.9 + i * 1.6 + 1.45], [0.27, 6.85, m - 3.9 + i * 1.6], [0.27, 8.55, m - 3.9 + i * 1.6], [0.27, 8.55, m - 3.9 + i * 1.6 + 1.45], 0x36424b, M.GLASS); const q = e * (l / 2 - 11.4); D.box(0.2, 5.6, q, 0.5, 11.4, 1.8, 0x8f5444, B, 'b'); D.box(0.2, 11.35, q, 0.62, 0.16, 1.94, 0xcfc5ae, CUT); }
    if (pier) { const z = 8.5; D.box(0.35, 5.7, z, 0.9, 11.8, 3.1, rd, B, 'b'); D.box(0.36, 11.7, z, 1.1, 0.2, 3.3, 0xcfc5ae, CUT); for (const s of [1, -1]) D.beam([0.83, 6.4, z + s * 1.2], [0.83, 10.4, z - s * 1.2], 0.09, 0xd9c8ad); for (const y of [6.3, 10.5]) D.box(0.82, y, z, 0.06, 0.12, 2.6, 0xd9c8ad, 0, 'k'); p.bump(0, 0.8, z - 1.55, z + 1.55, -0.4, 11.7); }
  }
}

/** A gable on the front of a house: from wall to wall at y0, its tip at y1, roof slopes back over `deep` metres. */
export function gablet(D: Shape, x: number, z: number, w: number, y0: number, y1: number, deep: number, face: number, code: number, roof: number, trim: number, over = 0.3) {
  const h = w / 2; D.quad([x, y0, z + h], [x, y0, z - h], [x, y1, z], [x, y1, z], face, code); D.quad([x - deep, y0, z - h], [x - deep, y0, z + h], [x - deep, y1, z], [x - deep, y1, z], face, code);
  const s = (y1 - y0) / h, e = h + over, lo = y0 - over * s, hi = y1 + 0.12, X = x + over, Q = x - deep - 0.05; for (const o of [1, -1]) { const a = [X, lo + 0.12, z + o * e], b = [Q, lo + 0.12, z + o * e], c = [Q, hi, z], d = [X, hi, z]; if (o > 0) D.quad(a, b, c, d, roof, M.SHINGLE); else D.quad(b, a, d, c, roof, M.SHINGLE); const u = (v: number[]) => [v[0], v[1] - 0.14, v[2]]; if (o > 0) D.quad(u(b), u(a), u(d), u(c), trim); else D.quad(u(a), u(b), u(c), u(d), trim); D.beam([X, lo + 0.04, z + o * e], [X, hi - 0.08, z], 0.2, trim); }
}
/** 634 and 636 Surf Street: the wooden cottage with its white gable hanging over a green ground floor, and its brick neighbor. */
export function cottages(k: Kit) {
  { const p = k.wall(351.5, -1665.5, 357.5, -1665.6), D = p.draw, wh = 0xe4e2d8, gn = 0x2f3f34; D.box(0.4, 5.05, -1, 0.8, 3.2, 4.05, wh, WOOD, 'kb'); D.box(0.42, 3.4, -1, 0.9, 0.2, 4.2, gn); gablet(D, 0.8, -1, 4.1, 6.6, 9.4, 9, wh, WOOD, 0x4a4641, wh, 0.4); p.slopes([0.8, -1], [-8.2, -1], 2.05, 6.6, 9.4); win(D, 0.8, 4.15, -1, 2.1, 1.9, { cols: 2, rows: 2, frame: INK, trim: gn, surround: 0.16 }); D.box(0.86, 6.9, -1, 0.1, 0.14, 3.2, gn, 0, 'k'); D.beam([0.9, 8, -1], [0.9, 9.2, -1], 0.12, gn);
    win(D, 0.06, 1.5, -1, 2.6, 1.6, { cols: 3, rows: 2, frame: INK, trim: wh, surround: 0.1 }); leaf(D, 0.05, 1, 2.05, 0.95, 2.2, 0x3a2f28, wh, 0.35); D.quad([1.5, 3.05, 3], [1.5, 3.05, 1.05], [0.05, 3.75, 1.05], [0.05, 3.75, 3], 0x55604e, M.SHINGLE, true); stair(p, { z: 2.05, w: 1.3, y: 1, d: 1.1, stone: 0x6f6a60 }); p.bump(0, 0.8, -3, 1, 3.4, 8.4); }
  { const p = k.wall(359.4, -1666.6, 365.3, -1666.7), D = p.draw, rd = 0x8b3e30, st = 0xc6b99f; gablet(D, 0.12, 0.7, 4.3, 7.1, 9.5, 7, rd, B, 0x5a4a44, rd, 0.12); D.box(0.2, 7.9, 0.7, 0.14, 0.5, 1.2, st, CUT, 'k'); D.box(0.14, 5.6, 0.7, 0.28, 3.2, 4, rd, B, 'kb'); win(D, 0.28, 4.6, 0.7, 2.5, 1.9, { cols: 3, rows: 2, frame: INK, trim: st, head: 0.22 });
    plainArch(D, 0.1, 1.3, 1, 2.2, 2.2, st, { t: 0.2 }); leaf(D, 0.05, 0.9, -1.9, 1, 2.2, 0x9a6a35, rd, 0.4); stair(p, { z: -1.9, w: 1.3, y: 0.9, d: 1.1 }); D.box(0.55, 3.95, -1.9, 1.1, 0.14, 2, INK); bars(D, [1.05, 4, -0.95], [1.05, 4, -2.85], 0.95); for (const s of [-0.95, -2.85]) bars(D, [0.05, 4, s], [1.05, 4, s], 0.95); win(D, 0.05, 4.05, -1.9, 1, 2.2, { cols: 1, rows: 2, frame: INK, trim: st, sill: false }); p.bump(0, 1.1, -2.9, -0.9, 3.85, 4.1); }
  garden(k, [351.5, -1665.5], [365.3, -1666.7], { walks: [[0.95, 2.9], [11, 2.7]], seed: 4 });
}
/** 622 Surf Street: flat stone piers from the first floor to the roof, a lamp beside each of the doors below. */
export function piers622(k: Kit) {
  const p = k.wall(395.6, -1660.7, 408.9, -1660.9), D = p.draw, st = 0xb5afa1; for (const z of [-6.3, -3.8, -1.3, 1.3, 3.8, 6.3]) { D.box(0.1, 7.2, z, 0.2, 7.9, 0.42, st, CUT, 'k'); D.box(0.16, 11.1, z, 0.32, 0.3, 0.6, st, CUT, 'k'); } D.box(0.14, 3.15, 0, 0.28, 0.22, 13.3, st, CUT, 'k'); D.box(0.16, 11.45, 0, 0.36, 0.3, 13.4, st, CUT);
  for (const z of [-5, -2.5, 2.5, 5]) { leaf(D, 0.02, 0.15, z, 1, 2.2, 0x25282b, st, 0.3); D.box(0.16, 2.3, z + 0.85, 0.2, 0.36, 0.18, INK); } leaf(D, 0.02, 0.15, 0, 1.6, 2.3, 0x25282b, st, 0.35);
}

/** 520 and 524 Oakdale Avenue: rough cream stone at the foot, bays to the roof, a carved doorway on one house and a porch on pairs of columns on the other. */
export function oakdalepair(k: Kit) {
  const cr = 0xd2c8b1, lt = 0xe0d8c4, br = 0x7a4840;
  { const p = k.wall(600.5, -1742.7, 603.4, -1742.9), D = p.draw; stair(p, { w: 1.9, y: 1.2, d: 1.1, stone: 0xb9b2a2 }); D.box(0.16, 2.75, 0, 0.34, 3.1, 2.8, cr, M.HEWN, 'kb'); plainArch(D, 0.34, 1.2, 0, 1.35, 2.75, lt, { t: 0.24 }); D.box(0.4, 2.2, 0, 0.06, 2, 1.1, 0x5a3a26, WOOD, 'kb'); for (const s of [1, -1]) { D.cyl(0.52, s * 1.12, 1.9, 3.6, 0.13, 0.11, 8, lt, CUT, false); D.box(0.5, 1.6, s * 1.12, 0.4, 0.7, 0.4, cr, CUT); D.box(0.5, 3.72, s * 1.12, 0.42, 0.24, 0.42, lt, CUT); }
    D.box(0.42, 4.05, 0, 0.7, 0.4, 3, cr, CUT); gablet(D, 0.62, 0, 2.7, 4.25, 5.15, 0.6, cr, CUT, lt, lt, 0.12); D.ball(0.66, 4.6, 0, 0.1, 0.24, 0.5, 7, lt, CUT); p.bump(0, 0.7, -1.5, 1.5, 3.9, 5); D.box(0.1, 11.7, 0, 0.6, 0.3, 3, cr, CUT); for (const y of [5.4, 8.6]) D.box(0.06, y - 0.4, 0, 0.12, 0.16, 2.9, lt, CUT, 'k'); }
  { const p = k.wall(593, -1742.5, 596.2, -1742.8), D = p.draw, Y = 1.2, d = 2.1, w = 3.3; stair(p, { w: 2, y: Y, d, wide: w, stone: 0xc3bba8 }); leaf(D, 0.05, Y, 0, 1.3, 2.4, 0x2e2823, lt, 0.5); for (const s of [1, -1]) for (const e of [0.16, 0.56]) { D.cyl(d - 0.25, s * (w / 2 - e), Y + 0.12, Y + 2.9, 0.15, 0.12, 9, lt, CUT, false); D.box(d - 0.25, Y + 0.1, s * (w / 2 - e), 0.36, 0.2, 0.36, lt, CUT); D.box(d - 0.25, Y + 2.96, s * (w / 2 - e), 0.34, 0.16, 0.36, lt, CUT); p.post(d - 0.25, s * (w / 2 - e), 0.15, Y, Y + 2.9); }
    const y = Y + 3.05; D.box(d / 2 + 0.05, y + 0.2, 0, d + 0.1, 0.42, w + 0.15, cr, CUT); D.box(d / 2 + 0.08, y + 0.47, 0, d + 0.36, 0.14, w + 0.4, lt, CUT); p.bump(0, d + 0.2, -w / 2, w / 2, y, y + 0.54); for (const s of [1, -1]) D.box(d - 0.12, y + 0.95, s * (w / 2 - 0.1), 0.34, 0.86, 0.34, lt, CUT); D.box(d - 0.12, y + 1.3, 0, 0.24, 0.12, w - 0.3, lt, CUT); for (let i = 0; i < 9; i++) D.cyl(d - 0.12, -w / 2 + 0.42 + i * 0.307, y + 0.54, y + 1.25, 0.09, 0.05, 5, lt, CUT, false);
    for (const s of [1, -1]) D.box(d / 2, y + 1.3, s * (w / 2 - 0.1), d - 0.3, 0.12, 0.2, lt, CUT); win(D, 0.04, 5.2, 0, 1.2, 2.3, { cols: 2, rows: 2, frame: 0x2c2a27, trim: lt, surround: 0.2 }); win(D, 0.04, 8.7, 0, 1.2, 1.8, { cols: 2, rows: 2, frame: 0x2c2a27, trim: lt, surround: 0.2 }); }
  void br; garden(k, [588.2, -1742.1], [607.3, -1742.8], { walks: [[6.4, 4], [13.8, 3]], seed: 8, fence: 'low' });
}
/** 549 Oakdale Avenue: two bays under steep gables of dark timber and pale plaster. */
export function gables549(k: Kit) {
  const br = 0x683d36, st = 0xb9ae98, pl = 0xcfc5ad, tm = 0x3c2b24; for (const [ax, az, bx, bz] of [[523.8, -1715, 519.3, -1714.9], [516.1, -1714.8, 512, -1714.6]]) { const p = k.wall(ax, az, bx, bz), D = p.draw, w = Math.hypot(bx - ax, bz - az); gablet(D, 0.1, 0, w + 0.1, 11.5, 14.1, 5, pl, 0, 0x4e4038, tm, 0.35); for (const z of [-1.1, 0, 1.1]) D.box(0.15, 12.1 + (z ? 0 : 0.5), z, 0.08, z ? 1.2 : 2.1, 0.13, tm, 0, 'kb'); D.box(0.15, 11.6, 0, 0.12, 0.2, w, tm, 0, 'k'); D.box(0.15, 12.6, 0, 0.08, 0.12, w * 0.55, tm, 0, 'k'); D.box(0.1, 1.2, 0, 0.24, 0.24, w + 0.1, st, CUT, 'k'); }
  const p = k.wall(519.3, -1712.7, 516.1, -1712.6), D = p.draw; stair(p, { w: 1.8, y: 1.2, d: 0.9, stone: 0xa59c8a }); D.box(0.2, 2.75, 0, 0.36, 3.1, 2.3, st, CUT, 'kb'); plainArch(D, 0.38, 1.2, 0, 1.3, 2.6, 0xd0c6b0, { t: 0.18 }); D.box(0.44, 2.2, 0, 0.06, 2, 1.1, 0x4a2c1e, WOOD, 'kb'); D.box(0.1, 11.6, 0, 0.5, 0.24, 3.2, st, CUT); void br; garden(k, [524.8, -1712.7], [510.6, -1712.4], { walks: [[7.1, 2.8]], seed: 9, fence: 'none' });
}

export interface Garden { /** Doors that a walk leads to: metres from a along the wall, and how far out the steps end. */ walks?: [at: number, from: number][]; /** Metres from the wall to the fence, if not to the sidewalk. */ out?: number; fence?: 'iron' | 'low' | 'none'; /** Fence at the ends as well. */ sides?: boolean; bloom?: number; seed?: number; hedge?: boolean; brick?: boolean; h?: number }
/** How far it is from the middle of a wall (map corners) to a hand's breadth before the sidewalk. */
export function reach(k: Kit, a: XZ, b: XZ) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (let e = 0.6; e < 14; e += 0.2) { const x = (a[0] + b[0]) / 2 + nx * e, z = (a[1] + b[1]) / 2 + nz * e, c = k.g.world.surface(x, z).cls; k.look(x, z); if (c >= 1 && c <= 7) return e - 0.25; } return 4;
}
/** Front garden along a wall from a to b (map corners, the reader's left first): iron fence at the sidewalk, a gate and a walk for every door, shrubs under the windows. */
export function garden(k: Kit, a: XZ, b: XZ, o: Garden = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: XZ = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: XZ = [-u[1], u[0]], { walks = [], fence = 'iron', sides = false, bloom = 0xe9e4da, seed = 1, hedge = false } = o, at = (t: number, e: number): XZ => [a[0] + u[0] * t + n[0] * e, a[1] + u[1] * t + n[1] * e];
  const far = o.out ?? reach(k, a, b);
  const p = k.wall(a[0], a[1], b[0], b[1]), S = p.draw, r = (i: number) => { const v = Math.sin((i + seed * 7.3) * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const m = Math.round(l / (hedge ? 0.75 : 1.15)), deep = Math.max(0.5, Math.min(1, far * 0.3)); for (let i = 0; i < m; i++) { const t = (l * (i + 0.5)) / m; if (walks.some(([w]) => Math.abs(w - t) < 1.75) || (!hedge && r(i) < 0.16)) continue; const [x, z] = at(t, hedge ? far - 0.55 : deep + r(i + 40) * 0.5), [X, , Z] = p.local(x, 0, z), h = hedge ? 0.8 : 0.5 + r(i + 80) * 0.55; shrub(S, X, p.under(X, Z), Z, 0.42 + r(i + 20) * 0.2, h, [0x4d7a3a, 0x3f6b34, 0x5b8540, 0x466f45][Math.floor(r(i + 60) * 4)], !hedge && r(i + 90) < 0.4 ? 4 : 0, bloom, i); }
  const D = p.frame().draw, foot = (t: number, e: number) => { const [x, z] = at(t, e), [X, , Z] = p.local(x, 0, z); return [X, k.ground(x, z) - p.y + 0.05, Z]; };
  for (const [t, from] of walks) { const e0 = from - 0.05, len = far + 0.3 - e0, m = Math.ceil(len / 0.7); if (len > 0.2) for (let i = 0; i < m; i++) for (const h of [-0.65, 0]) D.quad(foot(t + h + 0.65, e0 + (len * i) / m), foot(t + h, e0 + (len * i) / m), foot(t + h, e0 + (len * (i + 1)) / m), foot(t + h + 0.65, e0 + (len * (i + 1)) / m), o.brick ? 0x96584a : 0xc9c3b6, o.brick ? B : CUT, true); }
  if (fence !== 'none' && far > 0.8) { const line: XZ[] = sides ? [at(0, 0.1), at(0, far), at(l, far), at(l, 0.1)] : [at(0, far), at(l, far)]; ironFence(k, line, { h: o.h ?? (fence === 'low' ? 0.8 : 1.15), gap: 1.35, gates: walks.length ? walks.map(([t]) => at(t, far)) : false }); }
}
