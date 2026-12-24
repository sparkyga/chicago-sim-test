import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { Kit, Place } from '../exteriors/kit';
import { cornice } from '../exteriors/facade';
import { win } from './broadway-win';
import { pitched, roofed, stage } from '../exteriors/roofs';

/** Roofs, porches and dormers of the houses on Hawthorne Place and of the Hill House, after photos of 2010 to 2022. The walls with their windows are pages of world/book/broadway.ts. */
const CUT = M.CONCRETE, B = M.BRICK, SH = M.SHINGLE, WOOD = M.BOARDS;
type E = [number, number, number, number];

interface Porch { w: number; d: number; z?: number; h?: number; at?: number; post: number; brick?: number; roof: number; trim: number; n?: number; step?: number; flat?: boolean; base?: number }
/** Porch along a wall that faces +x: a floor at the height of the front door, posts or brick piers, a parapet or a rail, a lean-to roof, steps in front of the door. */
export function porch(p: Place, o: Porch) {
  const { w, d, z = 0, h = 3.5, at = z, post, brick, roof, trim, n = 4, step = 2.6, flat, base = 0.9 } = o, D = p.draw, a = z - w / 2, b = z + w / 2, wall = brick ?? 0x6d675c;
  p.floor(0.02, a, d, b, base, brick ? 0xb8ae9a : 0x8a8478, brick ? CUT : WOOD, 0.16); D.box(d - 0.12, base / 2 - 0.35, z, 0.16, base + 0.5, w, wall, brick ? B : CUT, 'b'); for (const s of [a + 0.08, b - 0.08]) D.box(d / 2, base / 2 - 0.35, s, d, base + 0.5, 0.16, wall, brick ? B : CUT, 'b');
  for (let i = 0; i < n; i++) { const u = a + 0.3 + ((w - 0.6) * i) / (n - 1); if (Math.abs(u - at) < step / 2 - 0.1) continue; if (brick) { p.box(d - 0.35, (base + h) / 2, u, 0.62, h - base, 0.62, brick, B, 'b'); D.box(d - 0.35, h - 0.25, u, 0.78, 0.28, 0.78, trim, CUT); } else { D.cyl(d - 0.3, u, base, h, 0.17, 0.14, 9, post); D.box(d - 0.3, base + 0.12, u, 0.46, 0.24, 0.46, post); D.box(d - 0.3, h - 0.1, u, 0.46, 0.2, 0.46, post); p.post(d - 0.3, u, 0.2, base, h); } }
  // Rail or low wall, open at the steps.
  const rail = (x0: number, z0: number, x1: number, z1: number) => { const l = Math.hypot(x1 - x0, z1 - z0); if (l < 0.4) return; const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, X = Math.abs(x1 - x0) > 0.1; if (brick) { D.box(mx, base + 0.4, mz, X ? l : 0.3, 0.8, X ? 0.3 : l, brick, B, 'b'); D.box(mx, base + 0.85, mz, X ? l : 0.42, 0.12, X ? 0.42 : l, trim, CUT); } else { D.box(mx, base + 0.9, mz, X ? l : 0.1, 0.08, X ? 0.1 : l, trim); D.box(mx, base + 0.14, mz, X ? l : 0.07, 0.06, X ? 0.07 : l, trim); const m = Math.round(l / 0.24); for (let i = 1; i < m; i++) { const e = i / m, x = x0 + (x1 - x0) * e, q = z0 + (z1 - z0) * e, r = 0.025; D.quad([x - (X ? r : 0), base + 0.14, q + (X ? 0 : r)], [x + (X ? r : 0), base + 0.14, q - (X ? 0 : r)], [x + (X ? r : 0), base + 0.9, q - (X ? 0 : r)], [x - (X ? r : 0), base + 0.9, q + (X ? 0 : r)], trim, 0, true); } } p.fence(x0, z0, x1, z1, base - 0.2, base + 0.95); };
  rail(d - 0.3, a + 0.2, d - 0.3, at - step / 2); rail(d - 0.3, at + step / 2, d - 0.3, b - 0.2); rail(0.1, a + 0.15, d - 0.3, a + 0.15); rail(0.1, b - 0.15, d - 0.3, b - 0.15);
  p.stairs(d + 1.5, 0, at, d, base, at, step - 0.2, 0xb9b2a4, CUT); for (const s of [1, -1]) D.box(d + 0.55, 0.42, at + s * (step / 2 + 0.12), 1.3, 1.1, 0.34, brick ?? 0xb9b2a4, brick ? B : CUT, 'b');
  D.box(d / 2 + 0.05, h + 0.14, z, d + 0.1, 0.3, w + 0.1, trim);
  if (flat) { D.box(d / 2 + 0.1, h + 0.36, z, d + 0.4, 0.16, w + 0.5, trim); p.bump(0, d + 0.3, a - 0.2, b + 0.2, h, h + 0.44); return; }
  const y = h + 0.3, t = y + d * 0.38, x = d + 0.55; D.quad([x, y, b + 0.55], [x, y, a - 0.55], [0.02, t, a + 0.4], [0.02, t, b - 0.4], roof, SH); D.quad([x, y, a - 0.55], [0.02, y, a - 0.55], [0.02, t, a + 0.4], [0.02, t, a + 0.4], roof, SH); D.quad([0.02, y, b + 0.55], [x, y, b + 0.55], [0.02, t, b - 0.4], [0.02, t, b - 0.4], roof, SH); D.quad([0.02, y - 0.02, b + 0.55], [0.02, y - 0.02, a - 0.55], [x, y - 0.02, a - 0.55], [x, y - 0.02, b + 0.55], trim); D.box(x - 0.03, y, z, 0.08, 0.18, w + 1.1, trim); p.bump(0, d + 0.4, a, b, h, h + 0.5);
}
/** Hipped roof with wide eaves over the block behind a front `w` wide and `dep` deep, its eaves `over` metres out. */
export function hipped(p: Place, w: number, dep: number, y0: number, y1: number, over: number, color: number, trim: number) {
  const D = p.draw, along = dep >= w, half = Math.min(w, dep) / 2, run = Math.min(half, Math.max(w, dep) / 2 - 0.4);
  roofed(p, along ? [0, 0] : [-dep / 2, w / 2], along ? [-dep, 0] : [-dep / 2, -w / 2], half, y0, y1, color, SH, { hipA: run, hipB: run, over }); const e = y0 - (over * (y1 - y0)) / half;
  D.box(-dep / 2, e - 0.02, 0, dep + over * 2 - 0.05, 0.14, w + over * 2 - 0.05, trim); // the soffit, seen from below
}
/** Dormer that looks out along +x: its face at x, `w` wide, from y0 to y1, with a roof that runs back into the big one. */
export function dormer(D: Shape, x: number, z: number, w: number, y0: number, y1: number, back: number, o: { wall: number; code?: number; roof: number; trim: number; n?: number; hip?: boolean }) {
  D.box(x - back / 2, (y0 + y1) / 2, z, back, y1 - y0, w, o.wall, o.code ?? WOOD, 'b'); const n = o.n ?? 1, s = (w - 0.2) / n; for (let i = 0; i < n; i++) win(D, x, y0 + 0.35, z - w / 2 + 0.1 + s * (i + 0.5), s - 0.22, y1 - y0 - 0.6, { cols: 1, rows: 2, trim: o.trim, frame: o.trim, sill: false });
  if (o.hip) { const e = 0.35, h = y1 + 0.75; D.quad([x + e, y1, z + w / 2 + e], [x + e, y1, z - w / 2 - e], [x - back * 0.5, h, z - w * 0.1], [x - back * 0.5, h, z + w * 0.1], o.roof, SH); for (const q of [1, -1]) { const a = [x + e, y1, z + q * (w / 2 + e)], b = [x - back, y1, z + q * (w / 2 + e)], c = [x - back, h, z + q * w * 0.1], d = [x - back * 0.5, h, z + q * w * 0.1]; if (q > 0) D.quad(b, a, d, c, o.roof, SH); else D.quad(a, b, c, d, o.roof, SH); } D.box(x - back / 2 + 0.17, y1 - 0.03, z, back + 0.35, 0.1, w + 0.7, o.trim); }
  else pitched(D, [x + 0.25, z], [x - back, z], w / 2 + 0.25, y1, y1 + w * 0.42, o.roof, SH, { wall: o.wall, wallCode: o.code ?? WOOD, over: 0.12 });
}
export const chimney = (p: Place, x: number, z: number, y0: number, y1: number, c: number, w = 0.9, d = 0.7) => { p.box(x, (y0 + y1) / 2, z, w, y1 - y0, d, c, B, 'b'); p.draw.box(x, y1 - 0.08, z, w + 0.2, 0.22, d + 0.2, 0xb5ab98, CUT); };
const wall = (k: Kit, e: E, y: number) => k.wall(...e, y);

/** 538: yellow brick, a long hipped roof, a low wide dormer, a deep porch. */
export function h538(k: Kit) { const p = wall(k, [580, -2745.3, 593.9, -2749.4], 4.4), w = 14.4; hipped(p, w, 25, 7.2, 11.6, 1.25, 0x5d5147, 0x6b4a2e); dormer(p.draw, -2.6, 0, 4.6, 8.2, 9.8, 4, { wall: 0xb08d5a, roof: 0x5d5147, trim: 0x2f6a5c, n: 4, hip: true }); porch(p, { w: 13.4, d: 3, post: 0xb08d5a, brick: 0xb08d5a, roof: 0x5d5147, trim: 0x6b4a2e, n: 4, step: 3.4 }); chimney(p, -9, w / 2 - 0.7, 7, 13, 0xb08d5a, 1.3); chimney(p, -9, -w / 2 + 0.7, 7, 13, 0xb08d5a, 1.3); }
/** 546: red brick and stone bands; a gable with a round-headed window in the middle, a wider one to the right, white columns at the door. */
export function h546(k: Kit) {
  const p = wall(k, [546.4, -2741.4, 559.2, -2744.2], 4.3), D = p.draw, r = 0xa04a35, st = 0xcabd9f, sl = 0x55585a; hipped(p, 13, 16.4, 8.6, 13.4, 0.5, sl, st);
  D.box(-0.6, 9.9, 0.6, 1.7, 2.9, 3, r, B, 'b'); pitched(D, [0.25, 0.6], [-4, 0.6], 1.6, 11.3, 12.9, sl, SH, { wall: r, wallCode: B, over: 0.1 }); win(D, 0.25, 9, 0.6, 1.5, 2.5, { arch: true, cols: 2, rows: 2, frame: 0xe9e4d6, trim: st, surround: 0.28 }); D.box(0.3, 8.7, 0.6, 0.2, 0.28, 3.1, st, CUT, 'k');
  p.box(0.35, 4.1, -4.3, 0.9, 9, 3.8, r, B, 'b'); pitched(D, [0.8, -4.3], [-5, -4.3], 1.95, 8.6, 11.7, sl, SH, { wall: r, wallCode: B, over: 0.12 }); for (const y of [1.6, 5.2]) win(D, 0.8, y, -4.3, 2, 2.4, { cols: 2, rows: 2, frame: 0xe9e4d6, trim: st, head: 0.34 }); win(D, 0.8, 9.1, -4.3, 0.9, 1.3, { arch: true, cols: 1, rows: 2, frame: 0xe9e4d6, trim: st, surround: 0.2 }); for (const y of [1.3, 4.5, 8.2]) D.box(0.85, y, -4.3, 0.16, 0.26, 3.9, st, CUT, 'k');
  porch(p, { w: 5.2, d: 2.4, z: 0.6, post: 0xece8dc, roof: sl, trim: 0xece8dc, n: 4, step: 2.6, flat: true, h: 3.7 }); chimney(p, -3, 6.1, 8, 14.6, r, 1.4, 0.8);
}
/** 552: dark Georgian brick, five green dormers over a stone cornice, a stone door. */
export function h552(k: Kit) { const p = wall(k, [530.4, -2735.4, 540.8, -2737.9], 4.4), D = p.draw; hipped(p, 10.5, 17, 7.7, 10.4, 0.3, 0x4f5558, 0xcabd9f); for (const z of [-3.2, 0, 3.2]) dormer(D, -0.8, z, 1.2, 8, 9.4, 2.4, { wall: 0x6f9a8c, roof: 0x5f8a7c, trim: 0xdfe4da }); D.box(0.1, 1.6, 0, 0.3, 3.6, 2.2, 0xcabd9f, CUT, 'kb'); D.box(0.27, 1.35, 0, 0.06, 2.5, 1.2, 0x23303a, WOOD, 'kb'); D.box(0.2, 3.5, 0, 0.6, 0.26, 2.8, 0xcabd9f, CUT, 'k'); chimney(p, -8, 4.9, 7, 12.6, 0x7c4337, 1.6, 0.8); }
/** 560: tan brick, wide eaves, a broad dormer, porch with piers and stone balusters. */
export function h560(k: Kit) { const p = wall(k, [515.2, -2728.9, 525.6, -2731.2], 4.8), t = 0xa48c62; hipped(p, 10.6, 22.5, 7.2, 10.6, 1.3, 0x5c5a5a, 0x6e6658); dormer(p.draw, -2.4, 0, 3.6, 8.1, 9.3, 3.4, { wall: 0x6e6658, roof: 0x5c5a5a, trim: 0x4a4238, n: 4, hip: true }); porch(p, { w: 10.4, d: 2.9, post: t, brick: t, roof: 0x5c5a5a, trim: 0xcfc4aa, n: 3, at: 2.4, step: 3 }); }
/** 568: green shingles, a gable to the street, white trim, the porch that runs round the corner. */
export function h568(k: Kit) {
  const p = wall(k, [485.2, -2723, 499.5, -2726.1], 4.6), D = p.draw, g = 0x6f8474, wh = 0xe6e6de, rf = 0x8a5a45; roofed(p, [-3, 1.6], [-33, 1.6], 4.6, 6.6, 10.4, rf, SH, { wall: g, wallCode: SH, over: 0.4 }); pitched(D, [-14, -7.4], [-14, 1.6], 4.4, 6.6, 9.9, rf, SH, { wall: g, wallCode: SH, over: 0.4 });
  D.box(-3.4, 3.2, 1.6, 0.9, 6.9, 9.2, g, SH, 'b'); for (const z of [-0.2, 3.4]) { win(D, -2.95, 4.2, z, 1.9, 1.9, { cols: 2, rows: 2, frame: wh, trim: wh, surround: 0.14 }); win(D, -2.95, 1.2, z, 1.7, 2.1, { cols: 2, rows: 2, frame: wh, trim: wh, surround: 0.14 }); } win(D, -2.96, 7.5, 1.6, 1.4, 1.4, { cols: 2, rows: 2, frame: wh, trim: wh, surround: 0.12 });
  porch(p, { w: 14, d: 2.4, z: 0, post: wh, roof: rf, trim: wh, n: 7, at: 0, step: 2.6, h: 3.4 }); chimney(p, -16, 1.6, 9, 12.4, 0x9a4c3a, 1.1, 1.1);
}
/** 574: white clapboard, a small temple front over the door, dormers in a dark roof. */
export function h574(k: Kit) {
  const p = wall(k, [467, -2719.9, 477.2, -2722.9], 4.8), D = p.draw, wh = 0xe9e8e0, sl = 0x4c4f52; hipped(p, 10.6, 13.6, 7.4, 11.4, 0.55, sl, wh); dormer(D, -1.6, 0, 2, 8, 9.5, 3, { wall: wh, roof: sl, trim: wh }); for (const z of [3.2]) dormer(D, -1.9, z, 1.4, 8.1, 9.3, 2.4, { wall: wh, roof: sl, trim: wh });
  p.floor(0.02, -1.5, 1.5, 1.5, 0.9, 0xb9b2a4, CUT, 1.1); p.stairs(3, 0, 0, 1.5, 0.9, 0, 2.4, 0xd5d2c6, CUT); for (const s of [1, -1]) { D.beam([1.5, 1.85, s * 1.3], [3, 0.95, s * 1.3], 0.07, wh); D.beam([3, 0, s * 1.3], [3, 0.95, s * 1.3], 0.08, wh); p.fence(0, s * 1.4, 3, s * 1.4, 0, 1.8); D.box(0.12, 2.3, s * 0.95, 0.24, 2.8, 0.3, wh, 0, 'kb'); }
  D.box(0.06, 2.1, 0, 0.12, 2.4, 1.1, 0x2b3330, WOOD, 'kb'); D.box(0.25, 3.75, 0, 0.6, 0.24, 2.6, wh); pitched(D, [0.55, 0], [0, 0], 1.35, 3.87, 4.7, sl, SH, { wall: wh, over: 0.05 }); win(D, 0.02, 4.9, 0, 1.3, 2.1, { arch: true, cols: 2, rows: 3, frame: wh, trim: wh, surround: 0.2 }); chimney(p, -4.6, 5, 7, 13, 0xd9d8d0, 1.5, 0.8);
}
/** 585: a white square house, columns across the front. */
export function h585(k: Kit) { const p = wall(k, [460.1, -2677.3, 452.6, -2675.6], 5.1), wh = 0xe0e0d8; hipped(p, 8.4, 16, 7.6, 11, 0.7, 0x55585a, wh); dormer(p.draw, -1.7, 0, 2.2, 8.4, 9.7, 2.8, { wall: wh, roof: 0x55585a, trim: wh, n: 2, hip: true }); porch(p, { w: 8.8, d: 2.4, post: wh, roof: 0x55585a, trim: wh, n: 5, at: -2, step: 2.4 }); }
/** 577: red brick with deep eaves and a brick porch under a flat roof. */
export function h577(k: Kit) { const p = wall(k, [490.3, -2684.2, 479.8, -2682.2], 5.1), r = 0x8c3f2e; hipped(p, 10.7, 18.6, 7.8, 11.6, 0.9, 0x5a5f63, 0x4c4740); dormer(p.draw, -2.2, 0.4, 3.2, 8.7, 10.2, 3.2, { wall: 0x6a6f72, roof: 0x5a5f63, trim: 0xe4e0d4, n: 3, hip: true }); porch(p, { w: 9.8, d: 2.9, post: r, brick: r, roof: 0x5a5f63, trim: 0x4c4740, n: 4, at: -2.8, step: 2.8 }); chimney(p, -5, 4.9, 7.5, 13.2, r, 1.2, 0.8); }
/** 567: grey shingles, a round tower to the right of the door, a round room at the other end, a steep gable and a tall chimney between them. */
export function h567(k: Kit) {
  const p = wall(k, [522.2, -2691.3, 512, -2688.9], 4.9), D = p.draw, g = 0x8d9184, wh = 0xd9d5c4, sl = 0x4e5254, N = 16; roofed(p, [0, 0.6], [-18.6, 0.6], 4.7, 7, 11.6, sl, SH, { wall: g, wallCode: SH, over: 0.45 }); pitched(D, [-8, 5.6], [-8, -5.6], 4.2, 7, 11.2, sl, SH, { wall: g, wallCode: SH, over: 0.4 });
  win(D, 0.02, 7.9, 0.6, 1.7, 1.5, { cols: 2, rows: 2, frame: wh, trim: wh, surround: 0.14 }); chimney(p, -3.2, 2.6, 9, 13.6, 0x8b8577, 1.1, 1.5);
  const tower = (x: number, z: number, r: number, h: number, floors: number[], top: number) => { D.cyl(x, z, -0.5, 1, r + 0.08, r + 0.08, N, 0x7c776b, M.STONE, false); D.cyl(x, z, 1, h, r, r, N, g, SH, false); stage(D, x, z, h, h + 0.35, r + 0.3, r + 0.35, N, wh, 0, { turn: 0 }); if (top > h + 1) stage(D, x, z, h + 0.35, top, r + 0.45, 0.06, N, sl, SH); else stage(D, x, z, h + 0.35, top, r + 0.4, r * 0.3, N, sl, SH, { cap: true }); p.post(x, z, r, -0.5, h + 0.4); for (const y of floors) { for (const a of [-1.15, -0.4, 0.4, 1.15]) { p.frame(x + Math.cos(a) * r * 0.985, 0, z - Math.sin(a) * r * 0.985, a); win(D, 0.03, y, 0, 1.0, 1.75, { cols: 1, rows: 2, frame: wh, trim: wh, surround: 0.1 }); } p.frame(); D.cyl(x, z, y - 0.5, y - 0.3, r + 0.09, r + 0.09, N, wh, 0, false); } };
  tower(-0.4, -3.4, 2.45, 9.7, [1.6, 4.4, 7.4], 12.4); tower(-8.5, 5.6, 2.3, 3.9, [1.5], 4.9);
  porch(p, { w: 7.2, d: 2.6, z: 2.6, post: wh, roof: sl, trim: wh, n: 5, at: 1.4, step: 2.4, h: 3.4 });
}
/** Daniel O. Hill House on Barry Avenue: orange Roman brick, eaves two metres wide, piers with carved capitals, broad steps between urns, a dormer of carved stone. */
export function hill(k: Kit) {
  const p = wall(k, [707.1, -1982.8, 720.5, -1983.2], 5.5), D = p.draw, o = 0xb98d68, st = 0xcfc6b2, rf = 0x8a8680, br = 0x6b4a38; hipped(p, 13.4, 22, 8.2, 13, 1.5, rf, br); chimney(p, -6, 6.2, 8, 13.8, 0xb06a48, 1.6, 0.9); chimney(p, -6, -6.2, 8, 13.8, 0xb06a48, 1.6, 0.9);
  const d = 3.6, y = 1.2, h = 4.3, w = 15.2; p.floor(0.02, -w / 2, d, w / 2, y, 0xbab2a2, CUT, 0.16); D.box(d - 0.14, y / 2 - 0.3, 0, 0.2, y + 0.55, w, o, B, 'b'); for (const s of [1, -1]) D.box(d / 2, y / 2 - 0.3, s * (w / 2 - 0.1), d, y + 0.55, 0.2, o, B, 'b');
  for (const z of [-7.2, -2.7, 2.7, 7.2]) { p.box(d - 0.5, (y + h) / 2, z, 0.9, h - y, 0.95, o, B, 'b'); D.box(d - 0.5, h - 0.35, z, 1.1, 0.7, 1.15, st, CUT); D.box(d + 0.02, h - 0.75, z, 0.3, 0.9, 0.6, st, CUT); D.ball(d + 0.18, h - 0.45, z, 0.2, 0.26, 0.3, 7, st); }
  for (const s of [1, -1]) { D.box(d - 0.3, y + 0.42, s * 4.95, 0.34, 0.85, 3.6, o, B, 'b'); D.box(d - 0.3, y + 0.9, s * 4.95, 0.5, 0.14, 3.7, st, CUT); p.fence(d - 0.3, s * 3.1, d - 0.3, s * 6.8, y - 0.2, y + 0.95); D.box(d / 2, y + 0.42, s * 7.4, d - 0.9, 0.85, 0.34, o, B, 'b'); D.box(d / 2, y + 0.9, s * 7.4, d - 0.8, 0.14, 0.5, st, CUT); p.fence(0, s * 7.4, d, s * 7.4, y - 0.2, y + 0.95); p.box(d + 1.1, 0.6, s * 2.5, 2.2, 1.7, 0.9, o, B, 'b'); D.box(d + 1.1, 1.52, s * 2.5, 2.4, 0.16, 1.1, st, CUT); D.cyl(d + 1.3, s * 2.5, 1.6, 1.8, 0.2, 0.15, 10, st, CUT); D.cyl(d + 1.3, s * 2.5, 1.8, 2.25, 0.18, 0.48, 12, st, CUT); D.ball(d + 1.3, 2.35, s * 2.5, 0.42, 0.3, 0.42, 8, 0x5b7a45, M.FOLIAGE); }
  p.stairs(d + 2.3, 0, 0, d, y, 0, 3.9, 0xc4bcab, CUT); D.beam([d + 2.2, 0, 0], [d + 2.2, 0.95, 0], 0.05, 0x2a2c2c); D.beam([d, y, 0], [d, y + 0.95, 0], 0.05, 0x2a2c2c); D.beam([d + 2.2, 0.95, 0], [d, y + 0.95, 0], 0.05, 0x2a2c2c);
  D.box(d / 2 + 0.1, h + 0.16, 0, d + 0.4, 0.34, w + 0.6, br); D.box(d / 2 + 0.4, h + 0.42, 0, d + 1.6, 0.18, w + 2.2, br); D.quad([d + 1.2, h + 0.51, w / 2 + 1.1], [d + 1.2, h + 0.51, -w / 2 - 1.1], [0.02, h + 1.3, -w / 2 - 0.2], [0.02, h + 1.3, w / 2 + 0.2], rf, SH); for (const s of [1, -1]) D.quad([s > 0 ? 0.02 : d + 1.2, h + 0.51, s * (w / 2 + 1.1)], [s > 0 ? d + 1.2 : 0.02, h + 0.51, s * (w / 2 + 1.1)], [0.02, h + 1.3, s * (w / 2 + 0.2)], [0.02, h + 1.3, s * (w / 2 + 0.2)], rf, SH); p.bump(0, d + 1, -w / 2 - 0.8, w / 2 + 0.8, h, h + 0.55);
  // Carved dormer: scrolls at its foot, a round head, a shell on top; the little window with the wreath under it.
  D.box(-1, 10.3, 0, 2.6, 2.8, 2.5, st, CUT, 'b'); win(D, 0.32, 9.3, 0, 1.3, 2.3, { arch: true, cols: 2, rows: 3, frame: 0x8d959a, trim: 0xb9b09c, surround: 0.24 }); for (let i = 0; i < 9; i++) { const a = (Math.PI * i) / 8; D.ball(0.2, 11.6 + Math.sin(a) * 1.05, Math.cos(a) * 1.25, 0.24, 0.26, 0.26, 6, st, CUT); } D.tube([[-2.4, 11.6, 0], [0.24, 11.6, 0]], [1.2, 1.2], 14, st, CUT); D.ball(0.3, 12.95, 0, 0.26, 0.36, 0.5, 8, st, CUT); for (const s of [1, -1]) D.ball(0.2, 9.1, s * 1.55, 0.26, 0.5, 0.42, 7, st, CUT);
  win(D, 0.04, 6.1, 0, 0.8, 1.3, { cols: 1, rows: 2, frame: 0xd9d3c4, trim: st, surround: 0.3 }); D.ball(0.12, 7.9, 0, 0.18, 0.3, 0.5, 7, st, CUT); cornice(D, 0.02, 7.3, 0, 13.2, 0.35, 0.4, br, { ends: 0 });
}
