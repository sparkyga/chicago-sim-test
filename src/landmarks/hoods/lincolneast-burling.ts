import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import { bar, stage, type XZ } from '../exteriors/roofs';
import { ironFence } from './parts';
import { house, iron, LIME as SILL } from '../exteriors/townhouses';

/** The limestone palace on the 1900 block of Burling Street, 2010, after photos: grooved ground floor, tall round-headed windows with iron balconies over it, a middle
 *  of three bays under a gable, a balustrade round the roof, and toward the street an iron fence between stone piers. */
const CUT = M.CONCRETE, LIME = 0xe2d8c0, PALE = 0xeee6d2, LINE = 0xb3a88f, FRAME = 0xf0ebdd;
export const PALACE: XZ[] = [[187.76, 311.74], [188.22, 344.91], [205.83, 344.66], [205.7, 334.88], [213.08, 334.77], [212.75, 311.4]];
const skin = (S: Shape, x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);

/** One bay from the ground to the cornice, on a wall that stands at `x`. */
function bay(S: Shape, x: number, z: number, i: number, door: boolean, long: boolean) {
  if (door) { win(S, x, 0.55, z, 1.25, 2.9, { arch: true, cols: 2, rows: 3, frame: 0x24262a, trim: PALE, surround: 0.16, sill: false, glass: 0x2c3033 }); }
  else win(S, x, 0.75, z, 1.2, 2.75, { cols: 2, rows: 4, frame: FRAME, trim: PALE, head: 0.16, lit: i % 3 === 0 });
  S.box(x + 0.1, 3.75, z, 0.24, 0.42, 0.34, PALE, CUT, 'k');
  win(S, x, 5.1, z, 1.35, 3.55, { arch: true, cols: 2, rows: 4, frame: FRAME, trim: PALE, surround: 0.2, sill: false, lit: i % 2 === 0 }); S.box(x + 0.16, 8.85, z, 0.34, 0.5, 0.42, PALE, CUT, 'k');
  if (!long) { S.box(x + 0.28, 4.92, z, 0.56, 0.16, 1.95, PALE, CUT, 'k'); iron(S, x + 0.5, z - 0.92, z + 0.92, 5, 0.95, 0x1f2326, 0.36); }
  win(S, x, 9.95, z, 1.15, 2.2, { cols: 2, rows: 3, frame: FRAME, trim: PALE, head: 0.16, lit: i % 4 === 1 }); iron(S, x + 0.16, z - 0.62, z + 0.62, 10, 0.72, 0x1f2326, 0.32);
}
/** The same bay for the sides and the garden: panes and stone as flat sheets. */
function flat_(S: Shape, z: number, i: number) {
  for (const [y, w, h] of [[0.75, 1.2, 2.75], [5.1, 1.35, 3.4], [9.95, 1.15, 2.2]] as const) { skin(S, 0.03, z - w / 2 - 0.16, z + w / 2 + 0.16, y - 0.12, y + h + 0.16, PALE); skin(S, 0.05, z - w / 2, z + w / 2, y, y + h, 0x2c353b, (i + y) % 3 < 1 ? M.WINDOW : M.GLASS); skin(S, 0.06, z - 0.035, z + 0.035, y, y + h, FRAME); for (const f of [0.33, 0.66]) skin(S, 0.06, z - w / 2, z + w / 2, y + h * f - 0.03, y + h * f + 0.03, FRAME); }
  S.box(0.2, 4.92, z, 0.4, 0.14, 1.8, PALE, CUT, 'k'); S.beam([0.36, 5.9, z - 0.85], [0.36, 5.9, z + 0.85], 0.05, 0x1f2326);
}
export function palace(k: Kit) {
  const H = 14.9, { p } = house(k, { ring: PALACE, y: 5.7, h: H, wall: LIME, side: LIME, code: CUT, to: [[1, 0], [-1, 0], [0, 1], [0, -1]], parapet: 1.15, coping: PALE, roof: 0xb9b2a2 }, (S, l, i, q) => {
    skin(S, 0, -l / 2, l / 2, -1, H, LIME, CUT); for (let y = 0.55; y < 4.3; y += 0.52) skin(S, 0.015, -l / 2, l / 2, y - 0.03, y + 0.03, LINE); S.box(0.1, 0.2, 0, 0.2, 0.9, l + 0.1, SILL, CUT, 'k');
    const band = (y: number, h: number, d: number, c = PALE) => S.box(d / 2, y + h / 2, 0, d, h, l + d * 1.6, c, CUT, 'k'); band(4.35, 0.3, 0.22); band(9.45, 0.2, 0.12); band(12.75, 0.35, 0.16); band(13.1, 0.22, 0.4, LIME); band(13.32, 0.2, 0.62);
    if (i === 4) for (const s of [1, -1]) for (let y = 4.75; y < 12.6; y += 0.62) S.box(0.05, y + 0.26, s * (l / 2 - 0.4), 0.1, 0.5, 0.8, PALE, CUT, 'k');
    const slots = i === 4 ? Math.floor(l / 0.4) : 0; for (let j = 0; j < slots; j++) { const z = -l / 2 + (l * (j + 0.5)) / slots; if (j % 9) skin(S, 0.02, z - 0.055, z + 0.055, 13.8, 14.55, 0x8d8573); }
    if (i !== 4) { const n = Math.max(1, Math.round(l / 3)); if (l > 3) for (let j = 0; j < n; j++) flat_(S, -l / 2 + (l * (j + 0.5)) / n, i * 5 + j); return; }
    // Burling Street: three bays, three under the gable, three more.
    const w = l / 9, D = 0.55, W = w * 3 + 0.1; for (let j = 0; j < 9; j++) if (j < 3 || j > 5) bay(S, 0, -l / 2 + w * (j + 0.5), j, false, false);
    S.box(D / 2, 6.6, 0, D, 14.2, W, LIME, CUT, 'kb'); for (let y = 0.55; y < 4.3; y += 0.52) skin(S, D + 0.015, -W / 2, W / 2, y - 0.03, y + 0.03, LINE); for (const j of [-1, 0, 1]) bay(S, D, j * w, j + 2, true, true);
    for (const y of [12.75, 13.2]) S.box(D / 2 + 0.2, y + 0.16, 0, D + 0.4 + (y > 13 ? 0.35 : 0), 0.32, W + (y > 13 ? 0.9 : 0.3), PALE, CUT, 'k'); S.quad([D + 0.1, 13.5, W / 2], [D + 0.1, 13.5, -W / 2], [D + 0.1, 15.35, 0], [D + 0.1, 15.35, 0], LIME, CUT); for (const s of [1, -1]) bar(S, [D + 0.05, 13.5, s * (W / 2 + 0.4)], [D + 0.05, 15.5, 0], 0.42, PALE, CUT); S.disc(D + 0.14, 14.15, 0, 0.42, 12, PALE, CUT);
    S.box(D + 0.55, 4.72, 0, 1.1, 0.24, W - 0.1, PALE, CUT, 'k'); iron(S, D + 1.02, -W / 2 + 0.1, W / 2 - 0.1, 4.84, 1, 0x1f2326, 0.24); for (const j of [-1.45, -0.5, 0.5, 1.45]) { S.box(D + 0.4, 4.35, j * w, 0.8, 0.5, 0.3, PALE, CUT, 'k'); S.box(D + 0.2, 3.95, j * w, 0.4, 0.4, 0.26, PALE, CUT, 'k'); }
    for (const [d, h] of [[1.9, 0.34], [2.3, 0.17]]) { S.box(D + d / 2, h / 2 - 0.1, 0, d, h + 0.2, W + d * 0.6, 0xd2cbbb, CUT, 'kb'); q.bump(D, D + d, -(W + d * 0.6) / 2, (W + d * 0.6) / 2, -0.5, h); }
  });
  // Fence with a gate, hedges behind it; it ends short of the corners of the house.
  const at = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }, X = 217.6;
  for (const [a, b] of [[312.6, 321.3], [324.9, 333.6]]) { ironFence(k, [[X, a + 0.4], [X, b - 0.4]], { h: 1.5, gates: false }); p.frame(); const [u, v] = at(X - 1.1, (a + b) / 2), y = p.under(u, v); p.box(u, y + 0.35, v, 0.8, 0.75, b - a - 1, 0x4c7038, M.FOLIAGE); for (const z of [a, b]) { const [c, d] = at(X, z), g = p.under(c, d); p.box(c, g + 0.95, d, 0.62, 2.1, 0.62, LIME, CUT, 'b'); p.draw.box(c, g + 2.05, d, 0.82, 0.16, 0.82, PALE, CUT); p.draw.box(c, g + 2.2, d, 0.5, 0.18, 0.5, PALE, CUT); } }
}

/** Burling Place, 1725 N Burling at Willow Street, 2007, after a photo: stone tips on every pier of its brown brick and two steep gables on the street sides. */
export function burlingPlace(k: Kit) {
  const TIP = 0xd9d3c4, BROWN = 0x7a4f4c; // walls of the mapped house: north on Willow, west on Burling
  const p = k.at(253.5, 703.5, 0, 5.3), S = p.draw, H = 17.6, x0 = 246.9 - 253.5, x1 = 260 - 253.5, z0 = 692.2 - 703.5, z1 = 721.8 - 703.5;
  const pin = (x: number, z: number, y: number) => { S.box(x, y + 0.45, z, 0.62, 1.7, 0.62, BROWN, M.BRICK, 'b'); S.box(x, y + 1.36, z, 0.82, 0.18, 0.82, TIP, CUT); stage(S, x, z, y + 1.42, y + 2.7, 0.34, 0.03, 4, TIP, CUT); for (const h of [1.75, 2.1]) S.box(x, y + h, z, 0.42 - (h - 1.7) * 0.4, 0.08, 0.42 - (h - 1.7) * 0.4, TIP, CUT); };
  for (const x of [x0 + 0.3, -3.4, 3.2, x1 - 0.3]) pin(x, z0 + 0.3, H - 0.6); for (const z of [-7.6, -2.6, 2.6, 7.6]) pin(x0 + 0.3, z, H - 0.6); pin(x0 + 0.3, z1 - 0.3, H + 1.6);
  const gable = (x: number, z: number, a: number, w: number, y: number, r: number) => { p.frame(x, 0, z, a); S.quad([0.05, y, w / 2], [0.05, y, -w / 2], [0.05, y + r, -0.35], [0.05, y + r, 0.35], BROWN, M.BRICK); S.quad([-0.3, y, -w / 2], [-0.3, y, w / 2], [-0.3, y + r, 0.35], [-0.3, y + r, -0.35], BROWN, M.BRICK); for (const s of [1, -1]) S.beam([-0.12, y, s * w / 2], [-0.12, y + r, s * 0.35], 0.42, TIP, CUT); S.box(-0.12, y + r + 0.05, 0, 0.5, 0.24, 1, TIP, CUT); for (const e of [-0.9, 0, 0.9]) S.box(0.1, y + r * 0.35, e, 0.1, r * (e ? 0.55 : 1.1), 0.14, TIP, CUT, 'k'); p.frame(); };
  gable(0, z0, Math.PI / 2, 3.6, H, 2.9); gable(x0, 0, Math.PI, 4, H, 3.1);
}
