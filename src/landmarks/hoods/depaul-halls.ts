import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { ring } from '../exteriors/arches';
import { canopy } from '../exteriors/facade';
import { box, SERIF, write, type Kit, type Place } from '../exteriors/kit';
import { bar, flat, inset, type XZ } from '../exteriors/roofs';
import { B, body, course, CUT, face, light, spots, ST, type Pane } from './depaul-parts';
import { goods, type Room } from './lincolneast-indoors';

/** Halls of the campus, each after its picture on the map pages of the university. The outlines are mapped; storeys are counted, heights follow from them. */
const LIMB = 0xd2c9b4, WHITE = 0xe2ddd0, FR = 0x2b3034, GL = 0x3b4c56;
export interface Row extends Pane { y: number; w: number; h: number; at?: number[] }
/** `n` bays with the same windows one over the other. */
export function bays(S: Shape, l: number, n: number, rows: Row[], o: { edge?: number; seed?: number; skip?: (z: number, j: number) => boolean; pier?: { w: number; d: number; h: number; c: number; code?: number; y?: number; cap?: number } } = {}) {
  const { edge = 0, seed = 0, skip, pier } = o, u = (l - edge * 2) / n;
  spots(l, n, edge).forEach((z, j) => { if (skip?.(z, j)) return; for (const { y, w, h, at = [0], ...p } of rows) for (const e of at) light(S, y, z + e, w, h, { seed: seed + j, ...p }); });
  if (pier) for (let j = 0; j <= n; j++) { const z = -l / 2 + edge + u * j; if (skip?.(z, -1)) continue; S.box(pier.d / 2, (pier.y ?? 0) + pier.h / 2, z, pier.d, pier.h, pier.w, pier.c, pier.code ?? B, 'k'); if (pier.cap !== undefined) S.box(pier.d / 2 + 0.04, (pier.y ?? 0) + pier.h, z, pier.d + 0.24, 0.4, pier.w + 0.24, pier.cap, CUT, 'k'); }
}
/** What stands behind a row of `bays`, one kind after the other: the same middles, foot, width and height as the windows. */
export const stock = (p: Place, l: number, n: number, y: number, w: number, h: number, kinds: (Room | null)[], x = 0) => spots(l, n).forEach((z, j) => { const t = kinds[j % kinds.length]; if (t) goods(p, t, x + 0.052, y + 0.05, y + h - 0.05, z - w / 2 + 0.05, z + w / 2 - 0.05, j % 4); });
export const brick = (S: Shape, l: number, H: number, c: number, code: number = B) => face(S, 0, -l / 2, l / 2, -1, H, c, code);
export const letters = (p: Place, t: string, x: number, y: number, z: number, w: number, h: number, ink = '#e9e4d6') => p.board(w, h, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, t, W / 2, H / 2, W * 0.98, H * 0.86, ink, { font: SERIF, weight: 700 }); }, x, y, z, { on: true, cut: true, px: Math.min(90, 640 / w) });
export const above = (p: Place, r: XZ[], d: number, y0: number, y1: number, c: number, code = 0, roof = 0xa7a59e) => { const q = inset(r, d); q.forEach((a, i) => { const b = q[(i + 1) % q.length]; p.draw.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c, code); }); flat(p.draw, q, y1, roof, CUT); p.block(q, y0, y1); };

/** Arts and Letters Hall: red brick with white bands, and two round corners all of glass that stand higher than the roof. */
export function arts(k: Kit) {
  const R: XZ[] = [[-387.26, -443.39], [-384.55, -440.77], [-381.72, -441.23], [-380.16, -443.32], [-380.22, -445.44], [-372.59, -445.66], [-371.57, -411.05], [-372.9, -411.02], [-374.78, -409.3], [-375.11, -407.08], [-372.52, -404.26], [-370.05, -404.48], [-368.06, -407.0], [-348.73, -407.42], [-350.64, -494.14], [-385.6, -493.38], [-384.61, -447.89], [-386.81, -446.3]], H = 18.8, br = 0x80503f;
  const { p } = body(k, { ring: R, y: k.ground(-388, -470), h: H, wall: br, parapet: 0.7, coping: WHITE }, (S, l, i) => {
    brick(S, l, H, br); course(S, 0.2, l, 1.1, LIMB, 0.1); for (const [y, h] of [[4.45, 0.4], [13.35, 0.4], [H - 0.2, 0.5]]) course(S, y, l, h, WHITE, 0.16);
    if (l < 4.5) { for (const y of [0.9, 5.2, 9.6, 14]) light(S, y, 0, l - 0.16, 3.2, { cols: Math.round(l / 1.1), rows: 3, frame: FR, glass: 0x44606e, lit: 0.6, sill: false, seed: i }); return; }
    const n = Math.max(1, Math.round(l / 5.2)), w = l / n - 1.7; bays(S, l, n, [{ y: 0.95, w, h: 2.7, cols: 4, rows: 2, head: 0.4 }, { y: 5.4, w, h: 2.7, cols: 4, rows: 2, head: 0.4 }, { y: 9.8, w, h: 2.7, cols: 4, rows: 2, head: 0.4 }, { y: 14.1, w: w * 0.92, h: 3.4, cols: 4, rows: 3, ring: 0.28 }].map((r) => ({ frame: FR, glass: GL, trim: WHITE, sill: r.y < 14, ...r })), { seed: i * 3, pier: { w: 0.75, d: 0.24, h: 17.6, c: br } });
  });
  for (const [x, z] of [[-383.6, -444.3], [-371.6, -407.6]]) { const [u, , v] = p.local(x, 0, z), D = p.draw; D.cyl(u, v, H - 0.4, H + 0.55, 3.75, 3.75, 16, 0x4c6470, M.GLASS); D.cyl(u, v, H + 0.55, H + 0.95, 4.0, 4.1, 16, LIMB, CUT); D.cyl(u, v, H - 0.45, H - 0.1, 3.95, 3.95, 16, LIMB, CUT, false); }
  { const q = k.wall(-372.59, -445.66, -371.57, -411.05, p.y), D = q.draw; D.box(3.4, 3.9, 3, 6.6, 0.3, 22, 0xd9d4c5, CUT); for (let i = 0; i < 12; i++) D.box(3.4, 4.12, -7 + i * 1.82, 6.8, 0.2, 0.22, 0xc4beae); for (const z of [-7, 0, 7, 13]) { q.box(6.2, 1.8, z, 0.6, 4, 0.6, br, B, 'b'); D.box(6.2, 0.3, z, 0.76, 0.9, 0.76, LIMB, CUT, 'b'); } light(D, 0.1, 3, 8, 3.1, { cols: 8, rows: 1, frame: FR, glass: 0x5a5443, lit: 1, sill: false, x: 0.26 }); letters(q, 'ARTS & LETTERS HALL', 6.75, 3.9, 3, 5.2, 0.3, '#5a5548'); D.box(6.72, 3.9, 3, 0.02, 0.4, 5.6, 0xd9d4c5); }
}

/** McGowan South: brick piers that pass the roof, a foot of stone, and in the middle of the long sides a stone front over red doors. */
export function mcgowanSouth(k: Kit) {
  const R: XZ[] = [[-581.33, -444.8], [-580.64, -404.37], [-512.5, -405.02], [-513.54, -445.78]], H = 18.4, br = 0x86553f;
  const { p, r } = body(k, { ring: R, y: k.ground(-547, -402), h: H, wall: br, parapet: 0.8, coping: LIMB }, (S, l, i, q) => {
    brick(S, l, H, br); face(S, 0.05, -l / 2, l / 2, -1, 4.3, LIMB, ST); for (const [y, h] of [[4.4, 0.4], [13.4, 0.45], [H - 0.3, 0.7]]) course(S, y, l, h, LIMB, 0.2);
    const n = Math.round(l / 5.7), mid = i % 2 ? 6 : 0; bays(S, l, n, [{ y: 0.9, w: 3.0, h: 2.6, cols: 3, rows: 2, x: 0.06, glass: 0x9aa3a0 }, { y: 5.4, w: 1.45, h: 3.0, at: [-0.85, 0.85], rows: 3 }, { y: 9.6, w: 1.45, h: 3.0, at: [-0.85, 0.85], rows: 3 }, { y: 14.4, w: 0.95, h: 2.1, at: [-0.7, 0.7] }].map((e) => ({ frame: FR, glass: GL, trim: LIMB, head: e.y > 1 ? 0.35 : 0, ...e })), { seed: i, skip: (z) => Math.abs(z) < mid, pier: { w: 1.0, d: 0.5, h: H + 0.5, c: br, cap: LIMB } });
    if (!mid) return; S.box(0.3, H / 2 + 0.4, 0, 0.6, H + 1.8, 8.8, LIMB, CUT, 'kb'); for (const s of [1, -1]) { S.box(0.55, H / 2 + 0.6, s * 5, 1.1, H + 2.2, 1.5, br, B, 'b'); S.box(0.55, H + 1.8, s * 5, 1.4, 0.4, 1.8, LIMB, CUT); }
    for (const y of [4.9, 9.3, 13.8]) light(S, y, 0, 7.4, 2.9, { cols: 6, rows: 2, frame: FR, glass: GL, x: 0.6, lit: 0.7, sill: false }); light(S, 0.1, 0, 5.6, 3.0, { cols: 6, rows: 1, frame: 0x7a2a26, glass: 0x3a3436, x: 0.6, lit: 1, sill: false }); S.box(1.7, 3.6, 0, 2.4, 0.2, 7.4, 0x3a3f42); for (const s of [1, -1]) S.beam([2.7, 3.7, s * 3.2], [0.6, 5.6, s * 3.2], 0.06, 0x3a3f42); q.bump(0, 1.1, -5.7, -4.3, -1, H); q.bump(0, 1.1, 4.3, 5.7, -1, H);
  });
  p.frame(); above(p, r, 6, H - 0.8, H + 3.4, 0xcac3b0, CUT);
}

/** McGowan North: brick in two storeys, grey metal over it, and at its head two brick pylons under a flat roof with glass between them. */
export function mcgowanNorth(k: Kit) {
  const R: XZ[] = [[-582.62, -483.6], [-581.95, -450.79], [-532.43, -451.77], [-532.41, -450.57], [-524.03, -450.74], [-513.08, -453.69], [-513.21, -459.62], [-512.22, -459.64], [-512.62, -477.62], [-514.19, -477.58], [-514.35, -484.65], [-524.18, -484.44], [-524.23, -486.52], [-533.22, -486.34], [-533.18, -484.57]], H = 9.4, br = 0x86533f, grey = 0x8b8c8b;
  const { p, r } = body(k, { ring: R, y: k.ground(-508, -468), h: H, wall: br, parapet: 0.3, coping: LIMB }, (S, l, i, q) => {
    brick(S, l, H, br); course(S, 0.1, l, 0.9, LIMB, 0.08); course(S, 4.5, l, 0.24, LIMB, 0.08); course(S, H - 0.6, l, 0.24, LIMB, 0.08); if (l < 5) return;
    if (i === 7) { for (const s of [1, -1]) { S.box(0.7, 6.2, s * 3.4, 1.8, 14, 2.4, br, B, 'b'); q.bump(-0.2, 1.6, s * 3.4 - 1.2, s * 3.4 + 1.2, -1, 13); for (const y of [0.9, 5.3]) light(S, y, s * 6.7, 2.2, 2.8, { cols: 3, rows: 3, frame: FR, glass: GL, trim: LIMB }); }
      S.box(0.5, 13.4, 0, 6.2, 0.5, 13.4, 0x6d6c67); S.box(0.7, 13.75, 0, 6.8, 0.22, 14, 0xb9b8b2); for (const [y, h] of [[0.1, 3.4], [4.4, 3.2], [8.2, 4.8]]) light(S, y, 0, 4.1, h, { cols: 3, rows: 2, frame: FR, glass: 0x6f8c98, lit: 0.9, sill: false, x: 0.4 }); S.box(0.44, 3.9, 0, 0.1, 0.5, 4.3, LIMB, CUT, 'k'); S.box(0.44, 7.9, 0, 0.1, 0.5, 4.3, LIMB, CUT, 'k'); p0(q); return; }
    const n = Math.max(1, Math.round(l / 5.6)); bays(S, l, n, [{ y: 0.8, w: 2.6, h: 3.0, cols: 4, rows: 3 }, { y: 5.2, w: 2.6, h: 2.9, cols: 4, rows: 3 }].map((e) => ({ frame: FR, glass: GL, trim: LIMB, ...e })), { seed: i });
  });
  p.frame(); above(p, r, 0.7, H - 0.3, H + 3.6, grey, 0); const q2 = inset(r, 0.7); q2.forEach((a, i) => { const b = q2[(i + 1) % q2.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 6) return; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); const n = Math.max(1, Math.round(l / 9)); for (const z of spots(l, n)) { p.draw.box(0.05, H + 1.8, z, 0.1, 1.2, 3.2, 0x4a4c4c, M.LOUVER, 'k'); } for (let j = 1; j < n * 3; j++) face(p.draw, 0.02, -l / 2 + (l * j) / (n * 3) - 0.03, -l / 2 + (l * j) / (n * 3) + 0.03, H, H + 3.5, 0x6f7070); course(p.draw, H + 3.6, l, 0.24, 0xb5b5b1, 0.16); }); p.frame();
}
const p0 = (q: Place) => letters(q, 'McGOWAN CENTER', 0.52, 7.9, 0, 3.6, 0.32, '#4a453c');

/** A pane pasted over with brown paper while somebody builds behind it, in strips that never quite meet, and on some a sheet that says what is coming. */
const papered = (q: Place, z: number, y: number, w: number, h: number, sheet: boolean) => q.board(w, h, (c, W, H) => {
  box(c, 0, 0, W, H, '#b39a72'); for (let i = 0; i < 5; i++) { box(c, (W * i) / 5, 0, W / 5 - 2, H, ['#b99f76', '#ad946c', '#bca47c'][i % 3]); box(c, (W * (i + 1)) / 5 - 2, 0, 2, H, '#5d5240'); } for (const v of [0.02, 0.96]) box(c, 0, H * v, W, H * 0.015, '#8fb0c4');
  if (sheet) { box(c, W * 0.24, H * 0.24, W * 0.52, H * 0.42, '#f1efe8'); box(c, W * 0.24, H * 0.24, W * 0.52, H * 0.07, '#33468a'); write(c, 'WELCOME', W / 2, H * 0.4, W * 0.42, H * 0.08, '#33468a', { weight: 800 }); write(c, 'CENTER', W / 2, H * 0.49, W * 0.36, H * 0.08, '#33468a', { weight: 800 }); write(c, 'UNDER CONSTRUCTION', W / 2, H * 0.59, W * 0.44, H * 0.04, '#6a665c', { weight: 700 }); }
}, 0.052, y + h / 2, z, { on: true, px: 40, key: `papered-${sheet}-${w.toFixed(1)}` });

/** Centennial Hall: plum brick with yellow fields under the windows, green awnings, and an eave like a hat over the corner of Fullerton and Sheffield. The food store on the ground floor closed in May 2022; since
 *  the summer of 2026 it is being made into the welcome center of the university (permits of July and November), so its panes are papered over and boards stand before the corner. */
export function centennial(k: Kit) {
  const R: XZ[] = [[-289.16, -583.09], [-288.1, -551.14], [-250.46, -551.99], [-251.06, -587.75], [-285.95, -586.89]], H = 21.2, br = 0x5f4447, tan = 0xc8b27e, cloth = 0x2f7f69;
  const { p } = body(k, { ring: R, y: k.ground(-291, -586), h: H, wall: br, parapet: 0.6, coping: LIMB }, (S, l, i, q) => {
    brick(S, l, H, br); const street = i === 0 || i === 3, corner = i === 4; for (const [y, h] of [[4.1, 0.4], [7.5, 0.3], [H - 0.2, 0.5]]) course(S, y, l, h, LIMB, 0.18);
    if (corner) { S.box(0.1, H / 2, 0, 0.2, H + 1, l, LIMB, CUT, 'kb'); S.box(0.3, 1.6, 0, 0.12, 3.3, 3.9, 0xb9955f, M.BOARDS, 'kb'); S.box(0.37, 1.1, -0.6, 0.05, 2.1, 1.0, 0xa27f4c, M.BOARDS, 'k'); for (const y of [4.9, 8.3, 11.6, 14.9, 18]) light(S, y, 0, 3.7, 2.1, { cols: 3, rows: 1, frame: FR, glass: 0x33485e, x: 0.2 }); S.box(0.7, 3.95, 0, 2.2, 0.35, l + 1, LIMB, CUT); return; }
    const n = Math.round(l / 5.2), u = l / n; bays(S, l, n, [{ y: street ? 0.3 : 1, w: u - 1.3, h: street ? 3.2 : 2, cols: 4, rows: 2, lit: 0.8 }, { y: 4.9, w: u - 1.6, h: 2.1, cols: 4, rows: 1 }, ...[8.2, 11.5, 14.8, 18.1].map((y) => ({ y, w: 1.5, h: 1.9, at: [-1.05, 1.05], cols: 2, rows: 1 }))].map((e) => ({ frame: e.y < 8 ? FR : 0xd9d5c8, glass: 0x2f4358, trim: LIMB, ...e })), { seed: i, pier: { w: 0.7, d: 0.22, h: H - 0.4, c: br } }); if (street) spots(l, n).forEach((z, j) => papered(q, z, 0.36, u - 1.42, 3.06, j % 3 === 1));
    for (const z of spots(l, n)) for (const y of [7.7, 11, 14.3, 17.6]) for (const e of [-1.05, 1.05]) S.box(0.05, y - 0.1 + 0.05, z + e, 0.1, 0.75, 1.7, tan, CUT, 'k'); if (street) for (const z of spots(l, n)) canopy(q, 0.05, z, u - 1.1, 5.9, 1.3, 1.5, cloth);
  });
  { const [a, , b] = p.local(-267, 0, -569); p.frame(); p.box(a, H + 1.9, b, 24, 5, 20, 0xb5a68c, CUT, 'b'); } // the plant room, tan and as big as a house, as one sees it from the platform
  const D = p.frame().draw, [u, , v] = p.local(-284.9, 0, -582.9); for (const [a, y0, y1, r0, r1] of [[0, H - 0.2, H + 1.1, 3.6, 6.2], [0, H + 1.1, H + 1.45, 6.3, 6.3], [0, H + 1.45, H + 2.6, 6.2, 1]]) D.cyl(u, v, y0, y1, r0 + a, r1, 8, y0 > H + 1.2 ? 0x8b8375 : 0xb9ad94, CUT);
}

/** 990 West Fullerton: a loft of red brick, a tall ground floor, three rows of green glass with stone over and under them, teeth of brick at the roof. */
export function loft(k: Kit) {
  const R: XZ[] = [[-290.74, -653.86], [-289.64, -608.59], [-247.44, -609.09], [-249.03, -654.61]], H = 18.8, br = 0x84503f;
  body(k, { ring: R, y: k.ground(-291.5, -607), h: H, wall: br, parapet: 0.8, coping: 0x6a4236 }, (S, l, i) => {
    brick(S, l, H, br); course(S, 0.2, l, 1.0, LIMB, 0.1); course(S, 6.1, l, 0.36, LIMB, 0.16); for (const [y, d] of [[H - 1.5, 0.12], [H - 0.95, 0.24], [H - 0.35, 0.42]]) course(S, y, l, 0.5, br, d); const n = Math.round(l / 4.5);
    bays(S, l, n, [{ y: 1.0, w: 3.0, h: 1.2, cols: 3, rows: 1, glass: 0xd8d2b8, sill: false }, { y: 2.35, w: 3.0, h: 3.0, cols: 3, rows: 2, glass: 0xd8d2b8, head: 0.36 }, ...[7.1, 10.7, 14.2].map((y) => ({ y, w: 2.9, h: 2.4, cols: 3, rows: 2, glass: 0x4d6c6b, head: 0.4 }))].map((e) => ({ frame: 0x5b6a60, trim: LIMB, ...e })), { seed: i, skip: (z) => i === 1 && Math.abs(z) < 1.5 });
    if (i === 1) { S.box(0.1, 1.9, 0, 0.2, 3.9, 3, LIMB, CUT, 'kb'); light(S, 0.1, 0, 2.1, 3.0, { cols: 2, rows: 1, frame: FR, glass: 0x4a4438, lit: 1, x: 0.2, sill: false }); for (const y of [7.1, 10.7, 14.2]) light(S, y, 0, 2.9, 2.4, { cols: 3, rows: 2, glass: 0x4d6c6b, head: 0.4, frame: 0x5b6a60, trim: LIMB }); }
  });
}

/** Seton Hall: a loft of white concrete, brick under its windows, blue awnings toward Sheffield. */
export function seton(k: Kit) {
  const R: XZ[] = [[-292.07, -695.05], [-291.38, -660.02], [-249.18, -660.89], [-250.05, -695.97]], H = 15.8, w0 = 0xd9d6cc;
  body(k, { ring: R, y: k.ground(-294, -678), h: H, wall: w0, code: CUT, parapet: 0.8, coping: w0 }, (S, l, i, q) => {
    brick(S, l, H, w0, CUT); const n = Math.round(l / 5.6), u = l / n; for (const z of spots(l, n)) for (const y of [4.1, 7.9, 11.6]) face(S, 0.05, z - u / 2 + 0.5, z + u / 2 - 0.5, y + 0.1, y + 1.0, 0x7d5443, B);
    for (const y of [4.0, 7.75, 11.45, H - 0.3]) course(S, y, l, 0.36, w0, 0.2); bays(S, l, n, [{ y: 0.5, w: u - 1.3, h: 2.9, cols: 3, rows: 2, lit: 0.7 }, ...[5.2, 9.0, 12.7].map((y) => ({ y, w: u - 1.2, h: 2.25, cols: 4, rows: 2 }))].map((e) => ({ frame: 0x3a322e, glass: 0x3a3c3e, trim: w0, ...e })), { seed: i, pier: { w: 0.85, d: 0.34, h: H + 0.45, c: w0, code: CUT } }); if (i === 0) stock(q, l, n, 0.5, u - 1.3, 2.9, ['office', 'office', 'office', 'shelves', 'clothes', 'shelves']);
    if (i === 0) spots(l, n).forEach((z, j) => { if (j === 2) return; canopy(q, 0.1, z, u - 1.1, 2.6, 0.95, 1.2, 0x2f5fc4); if (j > 3) letters(q, j === 4 ? 'CAMPUS STORE' : 'DEPAUL UNIVERSITY', 1.32, 2.48, z, 3.2, 0.2, '#f3f1ea'); });
  });
}

/** 935 W Fullerton beside the tracks, until June 2026 the DePaul Art Museum; the collection is still kept there: three tall storeys of brick, blind fields with stone lintels at the sides, a round arch of glass on Fullerton. */
export function museum(k: Kit) {
  const R: XZ[] = [[-216.33, -586.24], [-215.51, -555.31], [-202.02, -555.4], [-202.32, -572.77], [-198.7, -572.94], [-198.87, -576.29], [-202.49, -576.29], [-202.68, -586.24]], H = 14.6, br = 0x87543f, GR = 0xb9b4a8;
  const { p } = body(k, { ring: R, y: k.ground(-209, -589), h: H, wall: br, parapet: 0.5, coping: 0x5c3c30 }, (S, l, i, q) => {
    brick(S, l, H, br); face(S, 0.05, -l / 2, l / 2, -1, 0.6, 0x33302e); for (const [y, d] of [[H - 0.8, 0.14], [H - 0.35, 0.34], [H, 0.5]]) course(S, y, l, 0.4, 0x7a4b39, d); if (l < 9) return;
    if (i === 7) { for (const y of [4.7, 9.4]) course(S, y, l, 0.34, GR, 0.2); for (const s of [1, -1]) for (const e of [1.45, 3.9]) for (const y of [5.4, 10]) { light(S, y, s * e, 1.7, 3.1, { rows: 3, frame: 0x8d9290, glass: 0x7f8f96, trim: GR, head: 0.3 }); } for (const z of [-5.6, 0, 5.6]) S.box(0.14, 9.2, z, 0.28, 9.2, 0.8, br, B, 'k');
      S.box(0.05, 1.3, 0, 0.1, 2.6, 3.8, 0x4c5a60, 0, 'kb'); light(S, 0.2, 0, 3.6, 3.7, { arch: true, cols: 4, rows: 2, frame: FR, glass: 0x74868c, lit: 1, sill: false, x: 0.1 }); ring(S, 0.02, 0.2, 0, 1.85, 0.35, 1.85, 0.2, br, B, { n: 10 }); for (const s of [1, -1]) { light(S, 0.1, s * 4.4, 1.8, 3.3, { cols: 2, rows: 1, frame: FR, glass: 0x5d6d72, lit: 1, sill: false }); S.box(0.06, 3.75, s * 4.4, 0.12, 0.5, 2.0, FR, 0, 'k'); } letters(q, 'DEPAUL UNIVERSITY', 0.22, 5.25, 0, 8.6, 0.5, '#d9d4c6'); return; }
    const n = Math.round(l / 3.4); for (const y of [4.6, 9.3]) course(S, y, l, 0.26, GR, 0.12); spots(l, n).forEach((z, j) => { S.box(0.1, 6.8, z + l / n / 2, 0.2, 12.4, 0.7, br, B, 'k'); for (const [f, y] of [[0, 3.2], [1, 7.9], [2, 12.6]]) { S.box(0.04, y + 0.25, z, 0.08, 0.5, 1.9, GR, CUT, 'k'); if (i !== 1 && (j === 4 || j === 6)) light(S, y - 2.8, z, 1.0, 2.7, { rows: 3, frame: 0x8d9290, glass: 0x7f8f96, trim: GR, seed: f }); } });
  });
  const [u, , v] = p.frame().local(-209.4, 0, -569); p.box(u, H + 1.3, v, 8.4, 3.6, 17, 0x7d8286, M.CORRUGATED, 'b');
}

/** McCabe Hall: seven storeys of orange brick, a lift shaft higher than the roof, and at the end toward the tracks a wall painted from the ground to the roof. The picture is ours. */
export function mccabe(k: Kit) {
  const R: XZ[] = [[-140.58, -431.55], [-140.42, -423.97], [-134.63, -424.04], [-134.3, -414.13], [-120.89, -414.19], [-122.13, -468.76], [-135.34, -468.56], [-134.3, -431.67]], H = 20.8, br = 0x96593f;
  const { p } = body(k, { ring: R, y: k.ground(-128, -440), h: H, wall: br, parapet: 0.5, coping: LIMB }, (S, l, i, q) => {
    brick(S, l, H, br); course(S, 0, l, 0.8, 0xa9a396, 0.06); if (l < 9 || i < 3) return; const n = Math.round(l / 4.4), wall = i === 6; // toward the field
    bays(S, l, n, Array.from({ length: 7 }, (_, f) => ({ y: 0.9 + f * 2.86, w: 2.3, h: 1.45, cols: 3, rows: 1, frame: 0xe6e2d6, glass: GL, trim: LIMB })), { seed: i, skip: (z) => wall && z > l / 2 - 9.4 });
    if (wall) q.board(8.6, H - 0.8, painted, 0.06, H / 2 + 0.1, l / 2 - 4.5, { on: true, px: 40 });
  });
  const [u, , v] = p.frame().local(-131, 0, -423.2); p.box(u, H + 1.4, v, 9, 4.2, 10, br, B, 'b'); p.draw.box(u, H + 3.6, v, 9.3, 0.3, 10.3, LIMB, CUT); const [a, , b] = p.local(-137.6, 0, -427.8); p.box(a, H + 1.4, b, 5.9, 4.2, 7.4, br, B, 'b'); p.draw.box(a, H + 3.6, b, 6.2, 0.3, 7.7, LIMB, CUT);
}
/** Somebody reads by a window, in the colours of warm brick and paper: a large head bent over an open book, birds out of its pages. */
function painted(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e9c9a0'); g.addColorStop(0.6, '#e2ad7c'); g.addColorStop(1, '#c9794f'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#f3dfb9'; c.beginPath(); c.arc(w * 0.5, h * 0.3, w * 0.46, 0, 7); c.fill();
  const blob = (col: string, f: () => void) => { c.fillStyle = col; c.beginPath(); f(); c.closePath(); c.fill(); };
  blob('#8a4a35', () => { c.moveTo(0, h * 0.98); c.bezierCurveTo(w * 0.02, h * 0.6, w * 0.3, h * 0.52, w * 0.5, h * 0.52); c.bezierCurveTo(w * 0.75, h * 0.52, w * 0.98, h * 0.6, w, h * 0.98); }); blob('#c98a62', () => { c.ellipse(w * 0.5, h * 0.36, w * 0.25, h * 0.14, 0.12, 0, 7); }); blob('#c98a62', () => c.rect(w * 0.4, h * 0.44, w * 0.2, h * 0.1));
  blob('#4a2a22', () => { c.moveTo(w * 0.23, h * 0.38); c.bezierCurveTo(w * 0.16, h * 0.2, w * 0.4, h * 0.17, w * 0.54, h * 0.19); c.bezierCurveTo(w * 0.78, h * 0.2, w * 0.82, h * 0.3, w * 0.76, h * 0.38); c.bezierCurveTo(w * 0.72, h * 0.3, w * 0.6, h * 0.27, w * 0.46, h * 0.28); c.bezierCurveTo(w * 0.33, h * 0.28, w * 0.28, h * 0.32, w * 0.23, h * 0.38); });
  c.strokeStyle = '#6a3a2a'; c.lineWidth = w * 0.016; c.lineCap = 'round'; for (const [x, r] of [[0.4, 0.05], [0.6, 0.05]]) { c.beginPath(); c.arc(w * x, h * 0.352, w * r, 0.2, 2.9); c.stroke(); } c.beginPath(); c.moveTo(w * 0.5, h * 0.36); c.lineTo(w * 0.475, h * 0.405); c.lineTo(w * 0.515, h * 0.41); c.stroke(); c.beginPath(); c.arc(w * 0.5, h * 0.415, w * 0.085, 0.4, 2.7); c.stroke();
  blob('#f6eedb', () => { c.moveTo(w * 0.5, h * 0.72); c.bezierCurveTo(w * 0.35, h * 0.67, w * 0.18, h * 0.67, w * 0.08, h * 0.7); c.lineTo(w * 0.08, h * 0.84); c.bezierCurveTo(w * 0.2, h * 0.81, w * 0.36, h * 0.82, w * 0.5, h * 0.87); c.bezierCurveTo(w * 0.64, h * 0.82, w * 0.8, h * 0.81, w * 0.92, h * 0.84); c.lineTo(w * 0.92, h * 0.7); c.bezierCurveTo(w * 0.82, h * 0.67, w * 0.65, h * 0.67, w * 0.5, h * 0.72); }); c.strokeStyle = '#c9a77d'; c.lineWidth = w * 0.01; c.beginPath(); c.moveTo(w * 0.5, h * 0.72); c.lineTo(w * 0.5, h * 0.87); c.stroke(); for (let i = 0; i < 4; i++) for (const s of [0.14, 0.56]) { c.beginPath(); c.moveTo(w * s, h * (0.725 + i * 0.022)); c.lineTo(w * (s + 0.29), h * (0.735 + i * 0.022)); c.stroke(); }
  c.strokeStyle = '#f7f0df'; c.lineWidth = w * 0.022; for (const [x, y, r] of [[0.16, 0.6, 0.06], [0.84, 0.52, 0.07], [0.12, 0.42, 0.05], [0.88, 0.36, 0.05], [0.2, 0.12, 0.06], [0.76, 0.09, 0.08]]) { c.beginPath(); c.arc(w * (x - r), h * y, w * r, -2.6, -0.3); c.stroke(); c.beginPath(); c.arc(w * (x + r), h * y, w * r, -2.8, -0.5); c.stroke(); }
}

/** 1150 West Fullerton, the branch library: a factory of red brick with stone shields, a curved gable and green doors under a smaller one. */
export function branch(k: Kit) {
  const R: XZ[] = [[-692.12, -644.55], [-691.11, -598.82], [-659.41, -599.63], [-659.52, -604.21], [-655.56, -604.17], [-655.79, -613.01], [-659.75, -612.89], [-660.42, -645.21]], H = 12.4, br = 0x84493a, w0 = 0xddd8ca, green = 0x2c5a50;
  body(k, { ring: R, y: k.ground(-676, -596.5), h: H, wall: br, parapet: 0.8, coping: w0 }, (S, l, i, q) => {
    brick(S, l, H, br); course(S, 0.95, l, 0.3, w0, 0.1); course(S, H - 0.9, l, 0.2, w0, 0.1); if (l < 7) return;
    const win = [{ y: 1.4, w: 2.7, h: 2.2 }, { y: 5.0, w: 2.7, h: 2.3 }, { y: 8.6, w: 2.7, h: 2.2 }].map((e) => ({ cols: 4, rows: 2, frame: 0x20302e, glass: 0x5f757c, trim: w0, head: 0.3, ...e })), front = i === 1; bays(S, l, Math.round(l / 4.6), win, { seed: i, skip: (z) => front && Math.abs(z) < 5.6, pier: { w: 0.8, d: 0.16, h: H - 0.3, c: br } }); for (const z of spots(l, Math.round(l / 4.6))) for (const e of [-1.5, 1.5]) if (!front || Math.abs(z) > 5.6) S.box(0.1, 11.2, z + e, 0.1, 0.36, 0.36, w0, CUT, 'k');
    if (!front) return; S.box(0.25, H / 2 + 0.2, 0, 0.5, H + 2.2, 10.8, br, B, 'kb'); const N = 10, top = (t: number) => H + 1.0 + 1.7 * Math.max(0, Math.cos((t * Math.PI) / 2)) ** 0.7; for (let j = 0; j < N; j++) { const a = -1 + (2 * j) / N, b = -1 + (2 * (j + 1)) / N; S.quad([0.5, H, b * 3.6], [0.5, H, a * 3.6], [0.5, top(a), a * 3.6], [0.5, top(b), b * 3.6], br, B); S.quad([-0.3, H, a * 3.6], [-0.3, H, b * 3.6], [-0.3, top(b), b * 3.6], [-0.3, top(a), a * 3.6], br, B); bar(S, [0.1, top(a), a * 3.6], [0.1, top(b), b * 3.6], 0.34, w0, CUT); } for (const s of [1, -1]) S.box(0.1, H + 1.3, s * 4.5, 0.9, 0.24, 1.9, w0, CUT);
    light(S, 8.2, 0, 2.6, 3.1, { arch: true, cols: 4, rows: 2, frame: 0x20302e, glass: 0x5f757c, trim: w0, ring: 0.2, x: 0.5 }); light(S, 4.9, 0, 2.6, 2.3, { ...win[1], x: 0.5 }); for (const s of [1, -1]) { for (const y of [1.4, 5, 8.6]) light(S, y, s * 3.9, 1.9, 2.2, { ...win[0], cols: 3, x: 0.5 }); shield(S, 0.5, 11.3, s * 2.4, w0); } S.ball(0.5, H + 1.9, 0, 0.12, 0.32, 0.55, 8, w0, CUT);
    S.box(0.87, 1.95, 0, 0.96, 4.7, 5.6, br, B, 'kb'); S.quad([1.35, 4.3, 2.8], [1.35, 4.3, -2.8], [1.35, 5.1, 0], [1.35, 5.1, 0], br, B); for (const s of [1, -1]) { bar(S, [0.87, 4.35, s * 2.9], [0.87, 5.2, 0], 0.3, w0, CUT); S.quad([0.5, 4.4, s * 2.8], [1.35, 4.4, s * 2.8], [1.35, 5.1, 0], [0.5, 5.1, 0], 0x8a8478, 0, true); } light(S, 0.1, 0, 3.9, 2.7, { cols: 4, rows: 1, frame: green, glass: 0x4f6664, lit: 1, x: 1.35, sill: false }); S.box(1.39, 3.2, 0, 0.1, 0.7, 4.1, green, 0, 'k'); q.bump(0.5, 1.35, -2.8, 2.8, -1, 4.6); letters(q, 'LINCOLN PARK BRANCH LIBRARY', 1.45, 3.2, 0, 3.9, 0.3);
  });
}
const shield = (S: Shape, x: number, y: number, z: number, c: number) => { S.box(x + 0.08, y + 0.15, z, 0.16, 0.7, 0.8, c, CUT, 'k'); S.quad([x + 0.16, y - 0.2, z + 0.4], [x + 0.16, y - 0.65, z], [x + 0.16, y - 0.65, z], [x + 0.16, y - 0.2, z - 0.4], c, CUT, true); };

