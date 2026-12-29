import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { pitched, stage, type XZ } from '../exteriors/roofs';
import { house, rnd, words } from '../exteriors/townhouses';

const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, G = M.GLOSS, ROOF = M.SHINGLE;
/** Plain wall over the whole width, `x` out from the frame. */
const sheet = (S: Shape, x: number, a: number, b: number, lo: number, hi: number, c: number, m: number) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);
const band = (S: Shape, y: number, l: number, c: number, h = 0.26, d = 0.2, z = 0) => S.box(d / 2 - 0.02, y, z, d, h, l, c, CUT, 'k');

// ----------------------------------------------------------- De Diego ----
/** José de Diego Academy, once Tuley High School, on Claremont between Hirsch and Potomac: 1918 and 1939, after photos of 2015. The assembly hall on the north end has five
 *  great arches between two corner towers, whose top floors are eight-sided under slate caps; over the classrooms stand steep gables; the old stone doorway of 1891 was kept. */
const RED = 0xb06f5a, PALE = 0xcdbf9f, IRON = 0x2c2a29, SLATE = 0x55585c, DEEP = 0x95513f;
const NW: XZ[] = [[-2969.6, 1487.9], [-2969.6, 1493.6], [-2957.1, 1493.6], [-2957.1, 1487.8]];
const HALL: XZ[] = [[-2968.65, 1493.6], [-2968.58, 1520.9], [-2930.1, 1520.9], [-2930.68, 1487.2], [-2941.66, 1487.57], [-2941.69, 1492.45], [-2957.1, 1492.8]];
const ROOMS: XZ[] = [[-2966.76, 1520.9], [-2966.09, 1570.43], [-2967.17, 1570.45], [-2967.18, 1575.45], [-2966.13, 1575.47], [-2965.6, 1605.19], [-2966.54, 1605.25], [-2966.5, 1609.88], [-2962.75, 1609.78], [-2961.59, 1656.43], [-2965.1, 1656.6], [-2965.05, 1669.35], [-2927.56, 1669.19], [-2927.96, 1642.67], [-2935.88, 1642.91], [-2935.85, 1638.34], [-2928.07, 1638.4], [-2930.1, 1520.9]];
/** Three floors of classroom windows over a stone basement. */
function rooms(S: Shape, l: number, seed: number, h: number, plain = false) {
  sheet(S, 0, -l / 2, l / 2, 1.7, h, RED, B); S.box(0.07, 0.75, 0, 0.18, 2.1, l, PALE, ST, 'kb'); const n = Math.max(1, Math.round(l / 4.3)), s = l / n, w = Math.min(3, s - 1);
  for (let i = 0; i < n; i++) { const z = -l / 2 + s * (i + 0.5); for (let f = 0; f < 3; f++) if (plain) { const y = 2.7 + f * 4.25; sheet(S, 0.03, z - w / 2, z + w / 2, y, y + 2.65, 0x2c353b, rnd(seed + i + f * 5) > 0.6 ? M.WINDOW : M.GLASS); for (const [a, b] of [[-w / 2, -w / 2 + 0.14], [-0.07, 0.07], [w / 2 - 0.14, w / 2]]) sheet(S, 0.05, z + a, z + b, y, y + 2.65, 0x4a433c, 0); sheet(S, 0.05, z - w / 2, z + w / 2, y + 1.25, y + 1.4, 0x4a433c, 0); sheet(S, 0.05, z - w / 2 - 0.15, z + w / 2 + 0.15, y - 0.3, y, PALE, CUT); } else { const y = 2.7 + f * 4.25, r = rnd(seed + i * 3 + f * 7); win(S, 0, y, z, w, 2.65, { cols: 2, rows: 2, frame: 0x4a433c, trim: PALE, head: 0.34, bar: 0.13, lit: r > 0.6 }); if (r < 0.75) sheet(S, 0.03, z - w / 2 + 0.05, z + w / 2 - 0.05, y + 0.1 + r * 0.9, y + 1.3, 0xcfc6ac, M.FABRIC); } if (!plain) sheet(S, 0.18, z - w * 0.4, z + w * 0.4, 0.5, 1.4, 0x2b343b, M.GLASS); }
  if (!plain) { band(S, 10.55, l, PALE, 0.7, 0.16); S.box(0.16, 11.02, 0, 0.36, 0.24, l, IRON, 0, 'k'); } band(S, h - 0.9, l, PALE, 0.2, 0.12); S.box(0.16, h - 0.1, 0, 0.42, 0.3, l + 0.1, IRON, 0, 'k');
}
/** A steep brick gable that stands up over the edge of the roof, with shoulders of iron and a small window. */
function gable(S: Shape, z: number, w: number, y0: number, y1: number) {
  pitched(S, [0.12, z], [-7, z], w / 2, y0, y1 - 0.3, SLATE, ROOF, { wall: RED, wallCode: B }); S.quad([0.14, y0 - 0.6, z + w / 2], [0.14, y0 - 0.6, z - w / 2], [0.14, y0, z - w / 2], [0.14, y0, z + w / 2], RED, B);
  for (const s of [1, -1]) { S.beam([0.12, y0 - 0.05, z + s * (w / 2 + 0.05)], [0.12, y1, z], 0.34, DEEP); S.box(0.16, y0 - 0.2, z + s * (w / 2 + 0.05), 0.5, 0.7, 0.42, DEEP); } S.box(0.12, y1 + 0.25, z, 0.26, 0.6, 0.26, DEEP); win(S, 0.14, y0 + 0.6, z, 1, 1.25, { cols: 1, rows: 2, trim: PALE, frame: 0x4a433c, head: 0.22 });
}
/** Raised brick lozenges on a wall. */
const lozenges = (S: Shape, x: number, a: number, b: number, lo: number, hi: number) => { sheet(S, x, a, b, lo, hi, DEEP, B); const h = hi - lo, n = Math.max(1, Math.round((b - a) / (h * 0.8))), s = (b - a) / n; for (let i = 0; i < n; i++) for (const d of [1, -1]) for (const e of [-0.5, 0, 0.5]) { const z = a + s * (i + 0.5 + e * 0.98); if (z - s / 2 < a - 0.01 || z + s / 2 > b + 0.01) continue; S.quad([x + 0.05, lo, z - d * s / 2 + 0.09], [x + 0.05, lo, z - d * s / 2 - 0.09], [x + 0.05, hi, z + d * s / 2 - 0.09], [x + 0.05, hi, z + d * s / 2 + 0.09], 0xb7654e, 0, true); } };
/** The eight-sided top of a corner tower on its stone corbel. */
function turret(p: Place, x: number, z: number, r: number, y: number) {
  const D = p.draw, o = { turn: Math.PI / 8 }; stage(D, x, z, y - 0.1, y + 0.8, r * 0.82, r, 8, PALE, CUT, o); stage(D, x, z, y + 0.8, y + 4.7, r, r, 8, RED, B, o); stage(D, x, z, y + 2.95, y + 3.15, r + 0.06, r + 0.06, 8, PALE, CUT, o); stage(D, x, z, y + 4.7, y + 5.1, r + 0.3, r + 0.42, 8, IRON, 0, o); stage(D, x, z, y + 5.1, y + 8.1, r + 0.36, 0.12, 8, SLATE, ROOF, o); D.box(x, y + 8.2, z, 0.2, 0.7, 0.2, IRON);
  p.block(Array.from({ length: 8 }, (_, i): XZ => { const a = -(i + 0.5) * (Math.PI / 4); return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }), y, y + 6); const q = r * Math.cos(Math.PI / 8);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.frame(x + Math.cos(a) * q, 0, z - Math.sin(a) * q, a); win(D, 0, y + 1.1, 0, 1.15, 1.75, { cols: 1, rows: 2, trim: PALE, frame: 0x4a433c, lit: i === 5 }); arch(D, y + 3.15, 0, 0.62, 0.16, 0.06, DEEP); } p.frame();
}
/** A round arch of stone on a wall: its inner radius `r`, `t` wide, filled with `fill`. */
function arch(S: Shape, y: number, z: number, r: number, t: number, d: number, fill: number, c = PALE, n = 8) {
  const P = (i: number, e: number, x: number) => { const a = (Math.PI * i) / n; return [x, y + Math.sin(a) * e, z + Math.cos(a) * e]; };
  for (let i = 0; i < n; i++) { S.quad([d * 0.4, y, z], [d * 0.4, y, z], P(i + 1, r, d * 0.4), P(i, r, d * 0.4), fill, B); S.quad(P(i, r, d), P(i, r + t, d), P(i + 1, r + t, d), P(i + 1, r, d), c, CUT); S.quad(P(i, r + t, d), P(i, r + t, 0), P(i + 1, r + t, 0), P(i + 1, r + t, d), c, CUT); }
}
/** Floor by floor up a corner tower: a stone foot, small windows, bands. */
function shaft(S: Shape, l: number, door: boolean) {
  sheet(S, 0, -l / 2, l / 2, -0.8, 12, RED, B); S.box(0.08, 1.2, 0, 0.2, 3.2, l + 0.3, PALE, ST, 'kb'); band(S, 12 - 0.55, l + 0.2, PALE, 0.5, 0.16);
  if (door) { arch(S, 1.9, 0, 0.95, 0.35, 0.24, 0xa8352c); S.box(0.14, 0.75, 0, 0.12, 2.3, 1.9, 0xa8352c, 0, 'kb'); S.quad([0.24, 2.9, 1.5], [0.24, 2.9, -1.5], [0.24, 5.2, 0], [0.24, 5.2, 0], PALE, CUT); S.box(0.1, 3.05, 0, 0.3, 0.3, 3.4, PALE, CUT, 'k'); }
  for (const [y, h] of [[5.4, 1.2], [7.5, 2]]) win(S, 0, y, 0, 1.15, h, { cols: 1, rows: 2, trim: PALE, frame: 0x4a433c, head: 0.24 }); arch(S, 9.6, 0, 0.7, 0.2, 0.1, DEEP); for (const y of [4.7, 9.5]) band(S, y, l + 0.1, PALE, 0.22, 0.12);
}
/** The walls of the hall on Hirsch Street, between the corner tower and the alley. The photos show only their west end: the stone foot, the bands and the iron cap go on round the corner,
 *  the windows are those of the tower and of the classrooms. */
function hirsch(S: Shape, l: number, seed: number) {
  sheet(S, 0, -l / 2, l / 2, -0.8, 14.3, RED, B); S.box(0.08, 1.1, 0, 0.2, 3.8, l, PALE, ST, 'kb'); for (const y of [4.7, 9.5]) band(S, y, l, PALE, 0.22, 0.12); band(S, 11.45, l, PALE, 0.5, 0.16); S.box(0.16, 14.2, 0, 0.42, 0.3, l, IRON, 0, 'k');
  const n = Math.max(1, Math.round(l / 3.6)), s = l / n; for (let i = 0; i < n; i++) { const z = -l / 2 + s * (i + 0.5), w = l < 6 ? 1.1 : 1.7; for (const [y, h] of [[1.0, 1.5], [5.3, 2.4], [12.05, 1.35]]) win(S, 0.04 + (y < 3 ? 0.14 : 0), y, z, w, h, { cols: 2, rows: 2, trim: PALE, frame: 0x4a433c, head: 0.24, lit: rnd(seed + i * 5 + y) > 0.6 }); arch(S, 9.62, z, w * 0.62, 0.24, 0.12, 0xbb7a63); win(S, 0, 7.95, z, w * 0.8, 1.35, { cols: 2, rows: 1, trim: PALE, frame: 0x4a433c }); }
  for (let i = 0; i <= n; i++) if (l > 6) S.box(0.1, 8.6, -l / 2 + s * i + (i ? i < n ? 0 : -0.25 : 0.25), 0.22, 11.2, 0.5, RED, B, 'kb');
}
export function deDiego(k: Kit) {
  const y = k.ground(-2972, 1530);
  const back = { side: 0x8d5444, coping: IRON };
  const cap = (S: Shape, l: number) => { S.box(0.2, 12.05, 0, 0.62, 0.42, l + 0.6, IRON, 0); };
  { const { p, T } = house(k, { ring: NW, y, h: 12.3, wall: RED, parapet: 0.3, to: [[-1, 0], [0, -1]], ...back }, (S, l, i) => { shaft(S, l, i === 0); if (i) { for (const z of [-3.6, 3.4]) win(S, 0, 7.5, z, 1.1, 2, { cols: 1, rows: 2, trim: PALE, frame: 0x4a433c, head: 0.24 }); } cap(S, l); }); const [x, , z] = p.local(-2966.6, 0, 1490.9); turret(p, x, z, 3, T); }
  house(k, { ring: HALL, y, h: 14.3, wall: RED, parapet: 0.6, to: [[-1, 0], [0, -1]], ...back }, (S, l, i0, p) => {
    if (i0) { hirsch(S, l, i0); return; } const here = at(p, 0, 0);
    // Reader's right, the south, is -z. The second tower takes the last five metres.
    const e = -l / 2, t = 5.2, a = e + t, b = l / 2, n = 5, s = (b - a) / n; sheet(S, 0, a, b, -0.8, 12, RED, B); S.box(0.08, 1.1, (a + b) / 2, 0.24, 3.8, b - a, PALE, ST, 'kb');
    for (let i = 0; i < n; i++) { const z = a + s * (i + 0.5); S.box(0.2, 1.3, z, 0.1, 2.5, s * 0.52, 0x7a4032, M.BOARDS, 'kb'); for (const d of [-0.4, 0.4]) S.box(0.26, 1.7, z + d, 0.04, 0.8, 0.12, 0x2b343b, M.GLASS, 'k'); S.quad([0.24, 4, z + s * 0.44], [0.24, 4, z - s * 0.44], [0.24, 4.65, z], [0.24, 4.65, z], PALE, CUT); S.box(0.12, 3.75, z, 0.3, 0.5, s * 0.86, PALE, CUT, 'k'); win(S, 0.02, 4.8, z, s * 0.66, 2.5, { cols: 2, rows: 2, trim: PALE, frame: 0x4a433c, bar: 0.13, lit: i % 2 === 0 }); arch(S, 8.3, z, s * 0.34, 0.42, 0.2, 0xbb7a63, PALE, 12); S.box(0.06, 7.85, z, 0.1, 0.9, s * 0.68, 0xbb7a63, B, 'k'); }
    for (let i = 0; i <= n; i++) S.box(0.16, 8.1, a + s * i, 0.34, 0.5, 0.5, PALE, CUT); for (let i = 0; i < 16; i++) S.box(0.14, 11, a + ((b - a) * (i + 0.5)) / 16, 0.3, 0.3, 0.3, PALE, CUT, 'k'); band(S, 11.45, b - a, PALE, 0.5, 0.18, (a + b) / 2); S.box(0.2, 12.05, 0, 0.62, 0.42, l, IRON, 0, 'k');
    // The floor under the roof: lozenges of brick, with gables between them.
    const G2 = [b - s * 1.5, b - s * 3.7]; lozenges(S, 0, a, b, 12.2, 14.3); for (const z of G2) { gable(S, z, s * 1.15, 14.2, 18.1); sheet(S, 0.1, z - s * 0.57, z + s * 0.57, 12.2, 14.3, RED, B); for (const d of [-1.3, 0, 1.3]) S.box(0.13, 13.2, z + d, 0.04, 1.6, 0.8, DEEP, B, 'k'); }
    words(p, 'ASSEMBLY HALL', 0.29, 3.76, a + s * 2.5, 2.9, 0.34, '#5d5442', '#cdbf9f', { weight: 700 });
    p.frame(...at(p, 0.1, a - t / 2)); shaft(S, t, true); p.frame(...here);
  });
  { const p = k.at(-2966.2, 1518, 0, y); turret(p, 0, 0, 2.7, 12); }
  house(k, { ring: ROOMS, y, h: 15.2, wall: RED, parapet: 0.9, to: [[-1, 0], [0, 1], [1, 0]], ...back }, (S, l, i, p) => {
    if (l < 4) { sheet(S, 0, -l / 2, l / 2, -0.8, 15.2, RED, B); return; }
    if (i === 2 || i === 6) { doorway(S, p, l, i === 6); return; }
    rooms(S, l, i * 11, 15.2, i > 7);
    if (i === 0) { for (const z of [13.5, 5.6]) gable(S, z, 6.4, 15.2, 20); words(p, 'MURRAY F. TULEY HIGH SCHOOL', 0.17, 10.56, 9.5, 13, 0.6, '#5d5442', '#cdbf9f', { weight: 700 }); gable(S, -15, 6.4, 15.2, 20); }
    if (i === 4) for (const z of [8.5, -8.5]) gable(S, z, 6.4, 15.2, 20);
  });
  // The ventilator, a small iron pagoda, and the sign on the corner.
  { const p = k.at(-2952, 1548, 0, y), D = p.draw, r = 0xb5a184, c = 0x7a3a28; stage(D, 0, 0, 14.2, 17.2, 1.7, 1.7, 8, r, CUT); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; D.cyl(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 15.6, 17.6, 0.14, 0.14, 6, r); } stage(D, 0, 0, 15.8, 17.4, 1.5, 1.5, 8, 0x8d979c, G); for (let i = 0; i < 5; i++) stage(D, 0, 0, 17.4 + i * 0.6, 18.05 + i * 0.6, 2.7 - i * 0.5, 2.35 - i * 0.5, 8, c, G, { cap: true }); D.ball(0, 20.9, 0, 0.34, 0.34, 0.34, 8, 0xd8d2c4); p.block([[-1.7, -1.7], [1.7, -1.7], [1.7, 1.7], [-1.7, 1.7]], 14, 20); }
  { const p = k.at(-2971.8, 1614, Math.PI), D = p.draw; D.box(0, 0.7, 0, 0.5, 1.8, 2, 0x7a1a24, 0, 'b'); D.box(0, 2.7, 0, 0.6, 2.3, 3.6, 0x9d1c2b); p.block([[-0.35, -1.8], [0.35, -1.8], [0.35, 1.8], [-0.35, 1.8]], -0.3, 3.9); p.board(3.3, 2.05, (c, W, H) => { box(c, 0, 0, W, H, '#9d1c2b'); write(c, 'JOSE DE DIEGO', W / 2, H * 0.17, W * 0.86, H * 0.2, '#fff'); write(c, 'COMMUNITY ACADEMY', W / 2, H * 0.37, W * 0.88, H * 0.13, '#fff'); box(c, W * 0.03, H * 0.48, W * 0.94, H * 0.48, '#2a1214'); write(c, 'WELCOME', W / 2, H * 0.72, W * 0.7, H * 0.2, '#ff6a4a', { lit: true }); }, 0.32, 2.7, 0, { both: false, px: 60, key: 'dediego' }); }
}
/** A point of the wall that is being drawn, for a frame of its own on the same wall. */
const at = (p: Place, x: number, z: number): [number, number, number, number] => { const [X, Y, Z, A] = (p as unknown as { turned: number[] }).turned, c = Math.cos(A), s = Math.sin(A); return [X + c * x + s * z, Y, Z - s * x + c * z, A]; };
/** The stair towers with the stone doorways; one is the old portal of the North West Division High School. */
function doorway(S: Shape, p: Place, l: number, old: boolean) {
  sheet(S, 0, -l / 2, l / 2, -0.8, 16.4, RED, B); S.box(-0.6, 16.4, 0, 1.6, 0.36, l + 0.5, IRON, 0); S.box(-1, 15.9, 0, 2, 1, l, RED, B, 'k');
  for (const s of [1, -1]) S.box(0.3, 1.4, s * 1.8, 0.62, 4.4, 1.05, 0xd8ceb8, ST, 'kb'); S.box(0.3, 4.15, 0, 0.6, 1.3, 4.7, 0xd8ceb8, CUT, 'k'); S.box(0.34, 4.9, 0, 0.84, 0.26, 5, PALE, CUT); S.box(0.24, 5.55, 0, 0.5, 1.1, 4.3, 0xd8ceb8, CUT, 'k'); S.box(0.3, 6.2, 0, 0.7, 0.24, 4.6, PALE, CUT); S.box(0.12, 1.35, 0, 0.12, 3.2, 2.6, 0x8f4a3e, M.BOARDS, 'kb'); arch(S, 2.75, 0, 1.3, 0.4, 0.66, 0x8f4a3e, PALE); S.box(0.2, 1.3, 0, 0.03, 2.9, 0.06, 0x5d2c25, 0, 'k');
  if (old) { words(p, 'NORTH WEST DIVISION HIGH SCHOOL', 0.51, 5.56, 0, 3.9, 0.5, '#5d5442', '#d8ceb8', { weight: 700 }); S.disc(0.08, 8.1, 0, 0.75, 18, PALE, CUT); S.disc(0.12, 8.1, 0, 0.55, 14, 0xb5a88c, CUT); } else words(p, 'A.D. 1918', 0.51, 5.56, 0, 1.9, 0.5, '#5d5442', '#d8ceb8', { weight: 700 });
  for (const y of old ? [10.4, 13] : [7.4, 10.4, 13]) win(S, 0, y, 0, 1.5, 1.8, { cols: 2, rows: 2, trim: PALE, frame: 0x4a433c, head: 0.26 });
}
