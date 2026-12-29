import { walkIn } from './nearnorth-kit';
import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { rect } from '../exteriors/churches';
import { each, mine, Q, win } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { railing } from '../exteriors/kit';
import { flat, roofed, type XZ } from '../exteriors/roofs';

/** Lincoln Common, where the Children's Memorial Hospital was until 2012, after an aerial photo of the architects: the survey is older than its south tower and than
 *  The Orchard, and measured only their first floors. Both are drawn here, with the white steel trees on the square between the towers. */
const WHITE = 0xe9ebea, GLASS = 0x5d7684, CUT = M.CONCRETE, STONE = 0xcfcabd;
export const ORCHARD: XZ[] = [[272.81, -594.91], [274.74, -515.92], [295.19, -516.42], [293.29, -594.51], [288.96, -594.41], [288.84, -599.2], [276.6, -598.9], [276.69, -595.01]], SOUTH: XZ[] = [[236.79, -492.59], [295.08, -439.08], [296.92, -440.39], [295.27, -478.46], [257.71, -514.87]];
const up = (S: Shape, x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);

/** A slab of glass from x0 to x1 and z0 to z1: dark floors, on `rib` sides white uprights. */
function slab(p: Place, x0: number, x1: number, z0: number, z1: number, y0: number, h: number, rib: number[]) {
  const S = p.draw, F = 3.5; p.block(rect(x0, x1, z0, z1), y0, h);
  each(p, [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], (D, l, i) => {
    up(D, 0, -l / 2, l / 2, y0, h, GLASS, M.GLASS); for (let y = y0 + F; y < h - 1; y += F) up(D, 0.05, -l / 2, l / 2, y - 0.16, y + 0.16, rib.includes(i) ? WHITE : 0x3c4a52); up(D, 0.06, -l / 2, l / 2, h - 1.1, h, WHITE);
    const n = Math.round(l / (rib.includes(i) ? 3 : 6)); for (let j = 1; j < n; j++) { const z = -l / 2 + (l * j) / n; if (rib.includes(i)) D.box(0.14, (y0 + h) / 2, z, 0.28, h - y0, 0.34, WHITE, 0, 'ktb'); else up(D, 0.05, z - 0.08, z + 0.08, y0, h, 0x3c4a52); }
    for (const s of [1, -1]) D.box(0.12, (y0 + h) / 2, s * (l / 2 - 0.25), 0.3, h - y0, 0.7, WHITE, 0, 'ktb');
  });
  S.quad([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], 0xc9cac6, CUT);
}
export function southTower(k: Kit) {
  const p = k.at(247.25, -503.73, Math.atan2(0.685, -0.73), 6.1), S = p.draw, r = mine(p, SOUTH); // +x looks at the square, -z at Lincoln Avenue
  slab(p, -46, -0.6, -0.4, 14.2, 0, 76, [1]); slab(p, -46, -0.6, -13.6, -0.4, 0, 68.5, [3]); S.box(-23, 79, 7, 26, 6, 8, WHITE, 0, 'b'); S.box(-0.5, 38, -0.4, 0.8, 76, 0.7, WHITE); S.box(-46.1, 38, -0.4, 0.8, 76, 0.7, WHITE);
  // The terrace with its pool on the lower half.
  S.quad([-34, 68.55, -4], [-14, 68.55, -4], [-14, 68.55, -9], [-34, 68.55, -9], 0x4fb0cf, M.POOL); 
  // Shops on two floors; the side to the avenue is in lincolneast-lincoln.ts.
  each(p, r, (D, l, i) => { if (!i) return; up(D, 0.02, -l / 2, l / 2, -0.5, 8.4, 0xa89c8b, CUT); if (l > 5) { const n = Math.round(l / 5); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; walkIn(D, p, z - 2.1, z + 2.1, 4, (['cafe', 'clothes', 'gym', 'office'] as const)[(i + j) % 4], i + j, { bar: 0xb9b6ac, door: j % 3 === 1 }); up(D, 0.06, z - 2, z + 2, 5, 7.4, 0x3a474e, M.GLASS); } } D.box(0.1, 8.4, 0, 0.4, 0.3, l + 0.2, WHITE, 0, 'k'); }); p.frame(); flat(S, r, 8.4, 0x8f9a6a, CUT); p.block(r, -1, 8.4);
}
export function orchard(k: Kit) {
  const p = k.at(284, -557, 0, 6.4), S = p.draw, r = mine(p, ORCHARD), H = 26.4, F = 3.6;
  each(p, r, (D, l, i) => {
    up(D, 0, -l / 2, l / 2, -1, H, STONE, CUT); for (const y of [4.2, H - 0.5]) D.box(0.1, y, 0, 0.24, 0.35, l + 0.1, 0xdcd8cc, CUT, 'k'); const n = Math.max(1, Math.round(l / 4.4));
    for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n, w = Math.min(3, (l / n) * 0.68); walkIn(D, p, z - w / 2 - 0.3, z + w / 2 + 0.3, 3.7, (['blinds', 'plants', 'office'] as const)[(i + j) % 3], i + j, { bar: 0xb9b6ac, door: l > 20 && j === n >> 1, slab: 0x7a6a5a }); for (let f = 0; f < 6; f++) { const y = 4.9 + f * F; up(D, 0.05, z - w / 2, z + w / 2, y, y + 2.5, 0x2b3338, (i * 5 + j * 3 + f * 7) % 5 ? M.GLASS : M.WINDOW); up(D, 0.07, z - 0.05, z + 0.05, y, y + 2.5, 0x4a5054); if (j % 3 === 1 && l > 12) D.box(0.45, y - 0.3, z, 0.9, 0.12, w, 0x9a9c98); } }
  }); p.frame(); flat(S, r, H, 0xb7b4aa, CUT); p.block(r, -1, H);
  // A floor set back, and a green roof.
  const q: XZ[] = [[-6.5, -33], [-6.5, 32], [6.5, 32], [6.5, -33]]; each(p, q, (D, l) => { up(D, 0, -l / 2, l / 2, H, H + 3.6, 0x7a6a5a, CUT); up(D, 0.04, -l / 2 + 0.6, l / 2 - 0.6, H + 0.5, H + 3, 0x2f393e, M.GLASS); }); p.frame(); flat(S, q, H + 3.6, 0x9aa06e, CUT); p.block(q, H, H + 3.6);
}
/** White trees of steel pipe: ribs that rise from two feet, bend outwards and carry a lattice. */
export function canopy(k: Kit) {
  const p = k.at(240, -522, Math.atan2(0.685, -0.73)), S = p.draw, T = 9; // z runs from tower to tower
  for (const z of [-6.4, 6.4]) {
    const N = 14, P = (i: number, r: number, y: number) => [Math.cos((i / N) * Math.PI * 2) * r, y, z + Math.sin((i / N) * Math.PI * 2) * r];
    for (let i = 0; i < N; i++) { const c = [P(i, 0.55, 0), P(i, 0.6, 4), P(i, 1.4, 6.6), P(i, 3.3, 8.4), P(i, 6.1, T)]; for (let j = 0; j < 4; j++) S.beam(c[j], c[j + 1], 0.15, WHITE); for (const [r, y] of [[1.4, 6.6], [3.3, 8.4], [6.1, T]]) S.beam(P(i, r, y), P(i + 1, r, y), 0.1, WHITE); S.beam(P(i, 3.3, 8.4), P(i + 1, 6.1, T), 0.08, WHITE); S.beam(P(i + 1, 3.3, 8.4), P(i, 6.1, T), 0.08, WHITE); }
    S.cyl(0, z, 0, 0.45, 1.5, 1.4, 14, 0xc9c5ba, CUT); p.post(0, z, 1.4, -0.5, 0.5); p.post(0, z, 0.7, 0, 7);
  }
  for (const x of [-6.6, 6.6]) S.beam([x, T, -13], [x, T, 13], 0.18, WHITE); for (const z of [-13, 0, 13]) S.beam([-6.6, T, z], [6.6, T, z], 0.18, WHITE); for (let i = 0; i < 12; i++) { const z = -13 + i * 2.17; S.beam([-6.6, T, z], [-4.4, T, z + 2.17], 0.07, WHITE); S.beam([6.6, T, z], [4.4, T, z + 2.17], 0.07, WHITE); }
}

/** Bellinger's Cottage, 2121 N Hudson, one of the few houses in the path of the fire of 1871 that stood afterwards, after photos of its restoration: cream boards on a tall
 *  basement, a gable with pairs of brackets, hooded windows, wooden steps to a porch at the left with a railing on its roof. */
export function bellinger(k: Kit) {
  const CREAM = 0xf0e6c8, SAGE = 0xa9a68e, PLUM = 0x8a4a52, ROOF = 0x6e6a60, W = M.BOARDS, p = k.wall(839.5, -95.1, 839.5, -86.5), S = p.draw, h = 4.3, F = 1.9, E = 7.35; // +z is north, the porch side
  // Body: the front half with the gable, a plain part behind it.
  p.block(rect(-17, 0, -h, 2), -1, E); p.block(rect(-15, -1.4, 2, h), -1, 5.6); up(S, 0, -h, 2, -1, F, 0xb9b09a, M.BRICK); up(S, 0, -h, 2, F, E, CREAM, W); S.quad([0, E, 2], [0, E, -h], [0, 8.85, -1.15], [0, 8.85, -1.15], CREAM, W);
  for (const [x, z, a, l, top] of [[-8.5, -h, Q, 17, E], [-8.5, 2, -Q, 17, E], [-17, -1.15, Math.PI, 6.3, E], [-8.2, h, -Q, 13.6, 5.6], [-1.4, 3.15, 0, 2.3, 5.6], [-15, 3.15, Math.PI, 2.3, 5.6]] as const) { p.frame(x, 0, z, a); up(S, 0, -l / 2, l / 2, -1, F, 0xb9b09a, M.BRICK); up(S, 0, -l / 2, l / 2, F, top, CREAM, W); if (l > 8) for (const u of [-4.5, 0, 4.5]) win(S, 0.02, F + 1, u, 0.95, 1.9, { trim: SAGE, frame: PLUM, surround: 0.12, cols: 1 }); } p.frame();
  roofed(p, [0.75, -1.15], [-17.4, -1.15], 3.6, E - 0.15, 9.15, ROOF, M.SHINGLE, { over: 0.35, wall: CREAM, wallCode: W }); S.quad([-0.9, 5.55, h + 0.3], [-15.2, 5.55, h + 0.3], [-15.2, 6.5, 1.9], [-0.9, 6.5, 1.9], ROOF, M.SHINGLE, true);
  // Boards along the gable, brackets in pairs, a band between the floors.
  for (const s of [1, -1]) { S.beam([0.78, E - 0.38, -1.15 + s * 3.95], [0.78, 9.15, -1.15], 0.26, SAGE); for (const f of [0.82, 0.12]) for (const e of [-0.16, 0.16]) { const z = -1.15 + s * (3.15 * f) + e, y = 8.95 - 3.15 * f * 0.48; S.box(0.34, y - 0.3, z, 0.6, 0.18, 0.12, CREAM); S.box(0.16, y - 0.62, z, 0.26, 0.5, 0.12, PLUM); } } S.box(0.05, 5.45, -1.15, 0.12, 0.2, 6.3, SAGE, 0, 'k'); S.box(0.05, F, -1.15, 0.12, 0.22, 6.3, SAGE, 0, 'k');
  const hood = (y: number, z: number, w: number, t: number) => { win(S, 0.02, y, z, w, t, { arch: true, cols: 1, rows: 2, trim: SAGE, frame: PLUM, surround: 0.16, lit: true }); for (let i = 0; i < 6; i++) { const a = (Math.PI * (i + 0.5)) / 6, r = w / 2 + 0.24; S.box(0.12, y + t - w / 2 + Math.sin(a) * r * 0.95, z + Math.cos(a) * r, 0.24, 0.14, 0.3, SAGE); } };
  hood(F + 0.75, -2.9, 1, 2.2); hood(F + 0.75, -0.35, 1, 2.2); hood(5.95, -1.15, 0.72, 1.45); up(S, 0.03, -3.3, -2.5, 0.3, 1.3, 0x2f3a40, M.GLASS); up(S, 0.03, -0.75, 0.05, 0.3, 1.3, 0x2f3a40, M.GLASS);
  // Porch.
  const c = 3.25, px = 1.5; p.floor(-1.4, 2.05, px, 4.45, F, SAGE, M.PLANKS, 0.2); S.box(0.05, F / 2 - 0.2, c, px * 1.9, F, 2.3, 0xcfc8b0, W, 'tb'); p.block(rect(-1.4, px, 2.05, 4.45), -1, F - 0.05); p.frame(-1.4, 0, c, 0); up(S, 0.05, -0.75, 0.75, F, F + 2.75, SAGE); win(S, 0.07, F + 0.06, 0, 1.15, 2.1, { cols: 2, rows: 2, frame: 0x23282b, sill: false, glass: 0x30383c, lit: true }); win(S, 0.07, F + 2.2, 0, 1.15, 0.45, { cols: 1, rows: 1, frame: PLUM, sill: false, lit: true }); p.frame();
  for (const z of [2.2, 4.3]) { p.column(px - 0.15, z, F, F + 3, 0.12, CREAM, 0, 10); S.cyl(px - 0.15, z, F + 2.82, F + 3.02, 0.13, 0.24, 10, PLUM); S.box(px - 0.15, F + 0.1, z, 0.34, 0.2, 0.34, SAGE); } S.box(0.1, F + 3.2, c, 3.6, 0.4, 2.8, SAGE); S.box(0.1, F + 3.44, c, 3.9, 0.12, 3.05, CREAM); p.block(rect(-1.6, 1.9, 1.9, 4.6), F + 3, F + 3.5);
  for (const [a, b] of [[[1.7, 1.95], [1.7, 4.5]], [[1.7, 1.95], [0, 1.95]], [[1.7, 4.5], [-1.4, 4.5]]] as XZ[][]) { S.beam([a[0], F + 4.2, a[1]], [b[0], F + 4.2, b[1]], 0.1, CREAM); const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2); for (let i = 0; i <= n; i++) S.beam([a[0] + ((b[0] - a[0]) * i) / n, F + 3.5, a[1] + ((b[1] - a[1]) * i) / n], [a[0] + ((b[0] - a[0]) * i) / n, F + 4.2, a[1] + ((b[1] - a[1]) * i) / n], 0.05, CREAM); }
  p.stairs(px + 3.1, 0, c, px, F, c, 1.9, CREAM); for (const z of [2.2, 4.3]) { S.beam([px + 3.1, 0.95, z], [px, F + 0.95, z], 0.12, CREAM); for (let i = 0; i < 12; i++) { const f = (i + 0.5) / 12; S.beam([px + 3.1 * (1 - f), F * f, z], [px + 3.1 * (1 - f), F * f + 0.95, z], 0.06, CREAM); } S.box(px + 3.15, 0.55, z, 0.32, 1.3, 0.32, CREAM); p.fence(px + 3.1, z, px, z, 0, F + 0.95); }
  railing(p, [[5.2, 1.6], [5.2, -4.4]], 0.95); 
}
