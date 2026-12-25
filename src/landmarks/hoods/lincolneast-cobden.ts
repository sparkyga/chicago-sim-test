import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { pitched, stage, type XZ } from '../exteriors/roofs';
import { house, plain, rnd } from '../exteriors/townhouses';
import { goods, type Room } from './lincolneast-indoors';
import { cornerTurret } from './parts';

/** The Cobden at Clark and Belden, 1892, after a photo: red brick over a ground floor of rough brown stone, a round corner, boxes of windows under small copper roofs, a
 *  row of arches on top, and on Belden Avenue a stepped gable between two turrets with cones of stone. */
const B = M.BRICK, CUT = M.CONCRETE, RED = 0xa4503f, DEEP = 0x8c4034, ROCK = 0x927060, COPPER = 0x7fa38c, CONE = 0xa9a596, FRAME = 0x3a2a26, H = 17.4, G0 = 4.5;
export const COBDEN: XZ[] = [[818.23, -437.05], [818.5, -432.63], [819.56, -431.55], [819.52, -427.74], [837.51, -427.9], [838.28, -428.81], [843.75, -428.15], [846.05, -429.05], [849.39, -428.11], [863.68, -428.85], [867.34, -431.25], [855.98, -454.55], [848.51, -451.12], [849.5, -441.5], [842.5, -444.7], [837.2, -443.6], [830, -440], [825.7, -440.65]];
const up = (S: Shape, x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);
function shell(S: Shape, l: number) {
  up(S, 0, -l / 2, l / 2, G0, H, RED, B); up(S, 0.04, -l / 2, l / 2, -1, G0, ROCK, M.HEWN); S.box(0.12, G0, 0, 0.3, 0.3, l + 0.1, 0xa58472, CUT, 'k'); S.box(0.12, 15.5, 0, 0.26, 0.34, l + 0.1, DEEP, B, 'k'); S.box(0.26, 16.05, 0, 0.55, 0.26, l + 0.3, DEEP, B, 'k'); S.box(0.1, H - 0.1, 0, 0.36, 0.3, l + 0.1, DEEP, B, 'k');
  const n = Math.floor(l / 0.8); for (let i = 0; i < n; i++) S.box(0.2, 15.8, -l / 2 + (l * (i + 0.5)) / n, 0.34, 0.28, 0.3, DEEP, 0, 'ktb');
}
/** Round-headed window for the row under the roof, flat: brick moulding, glass, two bars. */
function round(S: Shape, y: number, z: number, w: number, h: number, lit: boolean) {
  for (const [x, e, c, m] of [[0.03, 0.15, DEEP, CUT], [0.05, 0, 0x2f3a40, lit ? M.WINDOW : M.GLASS]] as const) { const r = w / 2 + e, s = y + h - w / 2; up(S, x, z - r, z + r, y, s, c, m); S.disc(x, s, z, r, 10, c, m); }
  up(S, 0.07, z - w / 2, z + w / 2, y + h * 0.5 - 0.04, y + h * 0.5 + 0.04, FRAME); S.box(0.08, y - 0.08, z, 0.16, 0.16, w + 0.4, DEEP, CUT, 'k');
}
/** A pair of windows on each floor, rounded on the top one. */
const pair = (S: Shape, z: number, i: number, wide = 1.05) => { for (const e of [0.75, -0.75]) { for (const y of [5.6, 9.1]) win(S, 0, y, z + e, wide, 2.25, { cols: 1, rows: 2, frame: FRAME, trim: DEEP, head: 0.24, lit: rnd(i * 7 + y + e) > 0.5 }); round(S, 12.5, z + e, wide, 2.35, rnd(i * 3 + e) > 0.6); } };
/** The same as a box that stands out from the wall over two floors, under a slope of copper. */
function oriel(S: Shape, z: number, i: number) {
  S.box(0.45, 8.35, z, 0.9, 6.7, 2.7, RED, B, 'kt'); S.quad([0, 12.4, z + 1.5], [1.1, 11.65, z + 1.5], [1.1, 11.65, z - 1.5], [0, 12.4, z - 1.5], COPPER, 0, true); S.box(0.5, 11.68, z, 1.1, 0.12, 2.95, DEEP); S.box(0.46, 8.45, z, 0.98, 0.7, 2.76, DEEP, B, 'k'); for (const e of [0.68, -0.68]) for (const y of [5.6, 9.1]) win(S, 0.9, y, z + e, 0.98, 2.2, { cols: 1, rows: 2, frame: FRAME, trim: DEEP, lit: rnd(i * 5 + y + e) > 0.5 }); for (const e of [0.75, -0.75]) round(S, 12.7, z + e, 1, 2.2, e > 0);
}
const store = (S: Shape, z: number, w: number, p: Place, kind: Room) => { up(S, 0.08, z - w / 2, z + w / 2, 0.2, 3.7, 0x2b2422); up(S, 0.11, z - w / 2 + 0.15, z + w / 2 - 0.15, 0.7, 2.9, 0x33403f, M.WINDOW); goods(p, kind, 0.12, 0.7, 2.9, z - w / 2 + 0.15, z + w / 2 - 0.15, Math.abs(Math.round(z)) % 4); up(S, 0.11, z - w / 2 + 0.15, z + w / 2 - 0.15, 3.05, 3.55, 0x6e2f2a); for (const e of [-1, 0, 1]) up(S, 0.13, z + (e * w) / 3.2 - 0.04, z + (e * w) / 3.2 + 0.04, 0.7, 2.9, 0x2b2422); };
export function cobden(k: Kit) {
  const { p } = house(k, { ring: COBDEN, y: 7.95, h: H, wall: RED, side: 0x8f6a5a, to: [[0, 1], [0.91, 0.4]], parapet: 0.9, coping: DEEP, roof: 0x8a857c }, (S, l, i, q) => {
    shell(S, l); if (l < 3) return;
    if (i === 3) { for (const z of [-6.8, -2.2, 6.6]) pair(S, z, i + z); oriel(S, 2.4, 3); for (const z of [-7, -3.6, 0, 3.6, 7]) win(S, 0.05, 1, z, 1.3, 2.6, { arch: true, cols: 1, rows: 2, frame: FRAME, trim: 0xa58472, surround: 0.2 }); }
    else if (i === 8) { for (const z of [6.2, 2]) pair(S, z, i + z); oriel(S, -4.4, 5); for (const z of [6, 2.4]) win(S, 0.05, 1, z, 1.3, 2.6, { arch: true, cols: 1, rows: 2, frame: FRAME, trim: 0xa58472, surround: 0.2 }); store(S, -3.4, 4.2, q, 'cafe'); }
    else if (i === 10) { for (const z of [10.4, 2.7, -4.6, -11.6]) oriel(S, z, z); for (const z of [6.6, -0.9, -8.1]) pair(S, z, z); for (const [j, z] of [9.4, 3.2, -3, -9.4].entries()) store(S, z, 4.6, q, (['cafe', 'cafe', 'shelves', 'clothes'] as const)[j]); }
    else if (l > 3) for (const y of [5.6, 9.1, 12.6]) plain(S, y, 0, Math.min(1.8, l * 0.5), 2.3, y > 9);
  }), S = p.draw, at = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; };
  // The round corner with its door.
  { const [x, z] = at(863.68, -432.85), r = 4; for (const [y0, y1, c, m, e] of [[-1, G0, ROCK, M.HEWN, 0.05], [G0, H, RED, B, 0], [G0 - 0.15, G0 + 0.15, 0xa58472, CUT, 0.24], [15.9, 16.2, DEEP, B, 0.5], [H - 0.25, H + 0.06, DEEP, B, 0.2]] as const) S.cyl(x, z, y0, y1, r + e, r + e, 22, c, m); p.block(Array.from({ length: 12 }, (_, i): XZ => [x + Math.cos(i * 0.5236) * r, z + Math.sin(i * 0.5236) * r]), -1, H);
    const a = -0.99; p.frame(x + Math.cos(a) * (r - 0.08), 0, z - Math.sin(a) * (r - 0.08), a); for (const y of [5.6, 9.1]) win(S, 0.1, y, 0, 1.7, 2.3, { cols: 1, rows: 2, frame: FRAME, trim: DEEP, head: 0.24, lit: y > 6 }); win(S, 0.1, 12.5, 0, 1.7, 2.4, { arch: true, cols: 1, rows: 2, frame: FRAME, trim: DEEP, surround: 0.2 }); win(S, 0.14, 0.15, 0, 1.6, 3.2, { arch: true, cols: 2, rows: 3, frame: 0x4a3026, trim: 0xa58472, surround: 0.28, sill: false, lit: true }); p.frame(); }
  // Belden Avenue: the gable with its steps, a chimney behind its top, the roof, the turrets.
  const [gx, gz] = at(843.7, -428.35); p.frame(gx, 0, gz, -Math.PI / 2); up(S, 0.06, -4.6, 4.6, 4.6, 17, RED, B);
  [4.4, 3.7, 3, 2.3, 1.6, 0.95].forEach((w, i) => { const y = 16.9 + i * 1.08; S.box(-0.15, y + 0.54, 0, 0.6, 1.08, w * 2, RED, B, 'b'); for (const s of [1, -1]) S.box(-0.15, y + 1.14, s * (w - 0.3), 0.74, 0.14, 0.7, DEEP, CUT); }); S.box(-0.4, 24, 0, 0.9, 1.4, 1.7, DEEP, B, 'b'); S.box(-0.4, 24.75, 0, 1.1, 0.2, 1.95, DEEP, CUT);
  pitched(S, [-0.5, 0], [-11, 0], 4.3, 17, 22, 0x59636b, M.SHINGLE, { hipB: 3 }); for (const e of [-2.2, -0.75, 0.75, 2.2]) win(S, 0.16, 17.4, e, 0.8, 1.5, { cols: 1, rows: 2, frame: FRAME, trim: DEEP }); for (const e of [-0.7, 0.7]) win(S, 0.16, 19.8, e, 0.7, 1.2, { cols: 1, rows: 1, frame: FRAME, trim: DEEP });
  for (const y of [5.6, 9.1, 12.6]) for (const e of [-2.4, -0.8, 0.8, 2.4]) win(S, 0.06, y, e, 1.05, 2.25, { cols: 1, rows: 2, frame: FRAME, trim: DEEP, head: 0.22, lit: rnd(e * y) > 0.5 }); S.box(0.14, 11.95, 0, 0.3, 0.3, 9.2, DEEP, B, 'k'); win(S, 0.08, 0.2, 0, 2.2, 3.4, { arch: true, cols: 2, rows: 3, frame: 0x4a3026, trim: 0xa58472, surround: 0.4, sill: false, lit: true });
  for (const s of [1, -1]) { const z = s * 5.1; stage(S, 0.1, z, 8, 9.2, 0.3, 1.25, 8, DEEP, B, { turn: 0.39 }); stage(S, 0.1, z, 9.2, 18.4, 1.25, 1.25, 8, RED, B, { turn: 0.39 }); stage(S, 0.1, z, 18.4, 18.65, 1.45, 1.45, 8, DEEP, CUT, { turn: 0.39 }); stage(S, 0.1, z, 18.65, 22.2, 1.5, 0.05, 8, CONE, CUT, { turn: 0.39 }); for (const y of [12.6, 16.4]) win(S, 1.24, y, z, 0.6, 1.6, { cols: 1, rows: 2, frame: FRAME, trim: DEEP }); }
  p.frame();
}

/** Belden Centre, 2301 N Clark, 1992: white concrete caps on the three round towers of its winding front. */
export function beldenCentre(k: Kit) {
  const p = k.at(911, -463, 0, 7.95), S = p.draw, WHITE = 0xd8d6cc; for (const [X, Z, r] of [[884.4, -450, 5.5], [908.4, -436.2, 6.1], [932.4, -435.4, 5.6]]) { const [x, , z] = p.local(X, 0, Z); S.cyl(x, z, 19.6, 22.6, r - 0.25, r - 0.25, 22, 0xb0624a, B); S.cyl(x, z, 22, 22.35, r - 0.05, r - 0.05, 22, WHITE, CUT); S.cyl(x, z, 22.35, 23.4, r, r + 0.1, 22, WHITE, CUT); p.block(Array.from({ length: 12 }, (_, i): XZ => [x + Math.cos(i * 0.5236) * r, z + Math.sin(i * 0.5236) * r]), 19, 23.4); }
}
/** Corner turrets on two houses of flats: 609 W Belden, 1889, flat stone top over brick; 2348-2354 N Cleveland at Fullerton, 1890, a dark metal bay from the second floor up. */
export function belden609(k: Kit) { cornerTurret(k.at(499.6, -400.6, Math.PI / 4), { r: 2, y0: 4.6, y1: 16.6, floors: 4, top: 'flat', rise: 0.9, wall: 0xb05f48, trim: 0xd6cbb2 }); }
export function cleveland2348(k: Kit) { cornerTurret(k.at(697, -607.6, Math.PI / 4), { r: 2.1, y0: 5, y1: 15, floors: 3, top: 'flat', rise: 0.7, wall: 0x565d60, code: 0, trim: 0x3f4548 }); }
