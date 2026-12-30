import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { awning, box, label, railing, write, type Kit, type Place } from '../exteriors/kit';
import { path } from '../exteriors/arches';
import { win } from './broadway-win';
import { plainArch } from './broadway-worship';
import * as P from './parts';
import { pitched, stage, type XZ } from '../exteriors/roofs';
import { inside } from './northcenter-shops';

/** The Chicago City Day School, the apartment hotels round Surf Street and Pine Grove Avenue, and the theatres on Clark Street and Broadway, after photos. */
const CUT = M.CONCRETE, B = M.BRICK, ST = M.STONE, G = M.GLOSS, IRON = 0x1f2224, CREAM = 0xd9cfb6;

/** Chicago City Day School on Hawthorne Place: a wall of grey stone with the name cut in it, a slim clock tower of zinc, a pavilion at the door, a long zinc eave over the
 *  windows of the west wing. The rest is the brick school of 1970. */
export function cityday(k: Kit) {
  const st = 0xc0bbab, lt = 0xccc7b8, zinc = 0x7d8791, fr = 0x2b3034, Y = 4.4, H = 11.1;
  const skin = (p: Place, l: number, h = H) => { const D = p.draw; D.box(0.1, h / 2 - 0.4, 0, 0.36, h + 0.8, l, st, CUT, 'b'); for (let y = 1.1; y < h - 0.3; y += 1.1) D.box(0.29, y, 0, 0.03, 0.06, l, 0x8e8978, 0, 'k'); D.box(0.1, h + 0.05, 0, 0.5, 0.16, l + 0.06, lt, CUT); p.block([[-0.1, l / 2], [0.28, l / 2], [0.28, -l / 2], [-0.1, -l / 2]], -0.5, h); };
  const pane = (D: Shape, y: number, z: number, w: number, h: number, cols = 1) => win(D, 0.28, y, z, w, h, { cols, rows: 1, frame: fr, trim: lt, sill: false, glass: 0x2a3640 });
  { // East part: name, a ribbon of small windows, tall ones below.
    const p = k.wall(601.98, -2690.88, 582.55, -2686.41, Y), D = p.draw, l = 20.5; skin(p, l); p.board(11.5, 0.62, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'CHICAGO CITY DAY SCHOOL', w / 2, h / 2, w * 0.98, h * 0.82, '#4d4a40', { weight: 600 }); }, 0.31, 9.3, 0.4, { px: 60, cut: true });
    for (const z of [8.2, 6.2]) pane(D, 5.9, z, 1.5, 1.7); for (let i = 0; i < 5; i++) pane(D, 6.6, 1.2 - i * 1.5, 1.05, 1.05); for (const z of [3.4, 0.9, -1.6, -4.1, -6.6]) pane(D, 1.3, z, 1.9, 2.3, 2);
    path(p, 0.3, 25.5, 4.9, 9.5, 0xb9ab95); for (const x of [8, 13, 18, 23]) for (const z of [4.6, 9.8]) { const y = p.under(x, z); D.cyl(x, z, y - 0.1, y + 0.9, 0.09, 0.09, 8, 0x202225); D.cyl(x, z, y + 0.72, y + 0.86, 0.1, 0.1, 8, 0xffe6ac, M.LAMP, false); }
    // Pavilion with a zinc hat in two steps, over glass doors.
    const z0 = 7.2, x1 = 4.4; for (const s of [1, -1]) for (const x of [0.8, x1 - 0.35]) { D.box(x, 1.5, z0 + s * 2.3, 0.55, 3.6, 0.55, st, CUT, 'b'); p.post(x, z0 + s * 2.3, 0.35, -0.3, 3); } D.box(x1 / 2 + 0.2, 3.35, z0, x1 + 0.5, 0.5, 5.7, zinc, G); D.box(0.36, 1.45, z0, 0.06, 2.9, 3.9, 0x2a3640, M.WINDOW, 'kb'); for (const z of [-1.95, -0.65, 0.65, 1.95]) D.box(0.4, 1.45, z0 + z, 0.1, 2.9, 0.1, fr, 0, 'kb'); D.box(0.4, 2.3, z0, 0.1, 0.1, 3.9, fr);
    const q = (y: number, r: number): number[][] => { const cx = x1 / 2 + 0.2, a = r * 0.48, b = r * 0.56; return [[cx - a, y, z0 + b], [cx + a, y, z0 + b], [cx + a, y, z0 - b], [cx - a, y, z0 - b]]; }, hat = (y0: number, r0: number, y1: number, r1: number) => { const a = q(y0, r0), b = q(y1, r1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; D.quad(a[i], a[j], b[j], b[i], i % 2 ? zinc : 0x8a949e, G); } }; hat(3.6, 5.1, 4.5, 3); hat(4.5, 3, 4.75, 2.9); hat(4.75, 2.9, 5.6, 0.2); p.block([[0, z0 - 2.8], [x1 + 0.4, z0 - 2.8], [x1 + 0.4, z0 + 2.8], [0, z0 + 2.8]], 3.1, 4.6);
    for (const [x, z] of [[6.4, 3.2], [6.8, -1], [6.4, -5.2]]) { const y = p.under(x, z); D.cyl(x, z, y, y + 0.14, 0.28, 0.3, 12, 0x202225); D.cyl(x, z, y + 0.14, y + 0.75, 0.32, 0.66, 14, 0x202225, G); D.ball(x, y + 0.95, z, 0.72, 0.42, 0.72, 9, 0x6f9a3c, M.FOLIAGE); for (let i = 0; i < 6; i++) { const a = i * 1.05; D.ball(x + Math.cos(a) * 0.42, y + 1.22, z + Math.sin(a) * 0.42, 0.14, 0.14, 0.14, 4, i % 2 ? 0xc8322c : 0xe9b43a); } p.post(x, z, 0.62, y, y + 1.1); }
  }
  { const c = k.at(582.2, -2685.75, 0.23, Y); c.draw.box(0, H / 2 - 0.4, 0, 1.15, H + 0.9, 1.9, st, CUT, 'b'); }
  { // The tower: stone below, folded zinc above, cut off at a slant, a clock on two sides.
    skin(k.wall(582.55, -2686.41, 582.23, -2683.82, Y), 3.3); skin(k.wall(572.61, -2681.77, 573.2, -2679.17, Y), 3.3); const p = k.wall(582.23, -2683.82, 572.61, -2681.77, Y), D = p.draw; skin(p, 9.85); const z = 3.1, w = 3, d = 2.7, a = -0.3; D.box(a + d / 2, 5.2, z, d, 11.2, w, st, CUT, 'b'); p.block([[a, z - w / 2], [a + d, z - w / 2], [a + d, z + w / 2], [a, z + w / 2]], -0.5, 13);
    for (const y of [1.4, 6.6]) win(D, a + d, y, z, 1.2, 1.2, { cols: 1, rows: 1, frame: fr, trim: lt, sill: false }); const y0 = 9.4, F = [[a + d + 0.05, z + w / 2 + 0.05], [a + d + 0.05, z - w / 2 - 0.05], [a, z - w / 2 - 0.05], [a, z + w / 2 + 0.05]], top = [18.4, 15.4, 15.4, 18.4], P = (i: number, y: number, e = 1) => { const [x, v] = F[i % 4], cx = a + d / 2; return [cx + (x - cx) * e, y, z + (v - z) * e]; };
    for (let i = 0; i < 4; i++) D.quad(P(i, y0), P(i + 1, y0), P(i + 1, top[(i + 1) % 4], 0.72), P(i, top[i], 0.72), i % 2 ? 0x707a84 : zinc, G); D.quad(P(0, top[0], 0.72), P(1, top[1], 0.72), P(2, top[2], 0.72), P(3, top[3], 0.72), 0x5d666f, G); for (let i = 1; i < 6; i++) { const e = -0.5 + i / 6, u = z + e * w; D.beam([a + d + 0.07, y0, u], [a + d * 0.86 + 0.06, 15.4 + (0.5 + e) * 3, z + e * w * 0.72], 0.05, 0x68727b); }
    p.board(1.5, 1.5, (c, W, h) => { c.clearRect(0, 0, W, h); const r = W / 2; c.translate(r, h / 2); c.fillStyle = '#23282c'; c.beginPath(); c.arc(0, 0, r * 0.98, 0, 7); c.fill(); c.fillStyle = '#f3efe2'; c.beginPath(); c.arc(0, 0, r * 0.86, 0, 7); c.fill(); c.strokeStyle = '#23282c'; for (let i = 0; i < 12; i++) { c.lineWidth = r * (i % 3 ? 0.05 : 0.09); c.beginPath(); c.moveTo(Math.sin(i * 0.5236) * r * 0.66, -Math.cos(i * 0.5236) * r * 0.66); c.lineTo(Math.sin(i * 0.5236) * r * 0.8, -Math.cos(i * 0.5236) * r * 0.8); c.stroke(); } c.lineWidth = r * 0.08; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.36, -r * 0.26); c.moveTo(0, 0); c.lineTo(r * 0.3, -r * 0.6); c.stroke(); }, a + d + 0.02, 12.6, z, { px: 64, cut: true, lean: 0.08 });
    for (const y of [1.3, 6.2]) for (const u of [-0.2, -2.8]) pane(D, y, u, 1.8, 2, 2);
  }
  { // West wing: two rows of windows, the zinc eave between them.
    const p = k.wall(573.2, -2679.17, 540.34, -2671.81, Y), l = 24; p.frame(0, 0, 4.8); const S = p.draw; S.box(0.1, H / 2 - 0.4, 0, 0.36, H + 0.8, l, st, CUT, 'b'); S.box(0.1, H + 0.05, 0, 0.5, 0.16, l + 0.06, lt, CUT); for (let y = 1.1; y < H - 0.3; y += 1.1) S.box(0.29, y, 0, 0.03, 0.06, l, 0x8e8978, 0, 'k'); p.bump(-0.1, 0.28, -l / 2, l / 2, -0.5, H);
    for (let i = 0; i < 7; i++) { const z = l / 2 - 2 - i * 3.35; pane(S, 1.2, z, 2, 2.2, 2); pane(S, 6.6, z, 1.5, 2, 1); } S.quad([2.3, 4.1, l / 2 + 0.4], [2.3, 4.1, -l / 2 - 0.4], [0.28, 5.2, -l / 2 - 0.4], [0.28, 5.2, l / 2 + 0.4], zinc, G, true); S.box(2.3, 4.06, 0, 0.14, 0.2, l + 0.8, 0x5d666f, G); for (let i = 0; i < 4; i++) { const z = l / 2 - 1 - (i * (l - 2)) / 3; S.cyl(2.15, z, -0.2, 4.05, 0.07, 0.07, 8, 0x5d666f, G, false); p.post(2.15, z + 4.8, 0.12, -0.2, 4); } p.frame();
  }
}

/** Pine Grove Apartments: a ground floor of cream terra cotta with green windows under arches, round turrets with red cones on the four corners, and the little domed
 *  hall that fills the court. */
export function pinegrove(k: Kit) {
  const p = k.at(690.8, -1511, 0.02, 5.1), D = p.draw, gr = 0x24483a, red = 0x9b3527, br = 0xad8a58;
  const face = (e: [number, number, number, number], n: number, first = false) => { const q = k.wall(...e, 5.1), S = q.draw, l = Math.hypot(e[2] - e[0], e[3] - e[1]); S.box(0.06, 2.3, 0, 0.24, 5.4, l, CREAM, CUT, 'kb'); S.box(0.16, 4.85, 0, 0.44, 0.34, l + 0.1, 0xcabfa4, CUT, 'k'); if (first) S.box(0.14, 0.4, 0, 0.3, 1, l, 0xbfb496, CUT, 'k'); for (let i = 0; i < n; i++) plainArch(S, 0.19, 0.95, -l / 2 + (l * (i + 0.5)) / n, 1.5, 3.1, 0xe6dec8, { bar: gr }); };
  face([704.4, -1490, 660.8, -1490.34], 0); // toward the alley: plain
  face([703.44, -1504.63, 690.83, -1504.66], 4); face([690.83, -1504.66, 690.56, -1517.56], 2); face([690.56, -1517.56, 703.85, -1517.58], 4); face([705.77, -1491.04, 705.71, -1502.94], 2); face([705.08, -1518.94, 704.86, -1530.53], 2);
  p.frame();
  for (const [x, z] of [[705, -1492], [705, -1503.6], [704.4, -1518.8], [704.2, -1530.6]]) {
    const [u, , v] = p.local(x, 0, z), r = 1.75, N = 14; p.post(u, v, r, -0.5, 24); D.cyl(u, v, -0.5, 4.7, r, r, N, CREAM, CUT, false); D.cyl(u, v, 4.7, 5.1, r + 0.22, r + 0.22, N, 0xe6dec8, CUT); D.cyl(u, v, 5.1, 23.4, r - 0.05, r - 0.05, N, br, B, false); D.cyl(u, v, 18.3, 18.65, r + 0.35, r + 0.35, N, 0xe6dec8, CUT); D.cyl(u, v, 23.4, 23.8, r + 0.16, r + 0.16, N, 0xe6dec8, CUT); stage(D, u, v, 23.8, 28.6, r + 0.05, 0.22, 8, red, M.SHINGLE); D.ball(u, 28.9, v, 0.28, 0.5, 0.28, 7, 0x3a2a26); for (let i = 0; i < 8; i += 2) { const a = (i / 8) * Math.PI * 2; D.beam([u + Math.cos(a) * (r + 0.07), 23.8, v + Math.sin(a) * (r + 0.07)], [u + Math.cos(a) * 0.22, 28.6, v + Math.sin(a) * 0.22], 0.08, 0x5c2a22); }
    for (const a of [-0.9, 0, 0.9]) { p.frame(u + Math.cos(a) * r * 0.97, 0, v - Math.sin(a) * r * 0.97, a); plainArch(D, 0.03, 1, 0, 0.95, 3, 0xe6dec8, { bar: gr }); for (let f = 0; f < 5; f++) win(D, 0.02, 5.85 + f * 3.4, 0, 1.0, 1.9, { cols: 1, rows: 2, frame: gr, trim: 0xe6dec8, sill: false }); } p.frame();
  }
  // The hall in the court: eight sides, three arches with green doors, urns on the corners, a flat dome.
  const cx = 4.4, R = 4.1, t = Math.PI / 8, N = 8; stage(D, cx, 0, -0.4, 4.7, R, R, N, 0xd2c8b0, CUT, { turn: t }); stage(D, cx, 0, 4.7, 5.05, R + 0.35, R + 0.35, N, 0xe6dec8, CUT, { turn: t, cap: true }); stage(D, cx, 0, 5.05, 5.7, R + 0.05, R + 0.05, N, 0xd2c8b0, CUT, { turn: t, cap: true }); for (const [r0, r1, y0, y1] of [[3.7, 3.1, 5.7, 6.3], [3.1, 1.9, 6.3, 6.8], [1.9, 0.1, 6.8, 7.05]]) stage(D, cx, 0, y0, y1, r0, r1, 16, 0xb9b3a4, CUT); p.block(Array.from({ length: 8 }, (_, i): XZ => [cx + Math.cos(t + i * Math.PI / 4) * R, Math.sin(t + i * Math.PI / 4) * R]), -0.4, 5.7);
  for (let i = 0; i < 8; i++) { const a = t + (i * Math.PI) / 4, x = cx + Math.cos(a) * R, z = Math.sin(a) * R; D.cyl(x, z, -0.3, 4.6, 0.26, 0.24, 8, 0xe6dec8, CUT, false); D.box(x, 5.75, z, 0.5, 0.3, 0.5, 0xe6dec8, CUT); D.ball(x, 6.35, z, 0.32, 0.5, 0.32, 8, 0xe6dec8, CUT); D.ball(x, 6.95, z, 0.12, 0.2, 0.12, 5, 0xe6dec8, CUT); }
  const ap = R * Math.cos(t); for (const a of [-Math.PI / 4, 0, Math.PI / 4]) { p.frame(cx + Math.cos(a) * ap, 0, -Math.sin(a) * ap, a); win(D, 0.02, 0.1, 0, 2, 3.7, { arch: true, cols: 2, rows: 3, frame: gr, trim: 0xe6dec8, sill: false, surround: 0.3, lit: true, bar: 0.1 }); D.ball(0.2, 4.35, 0, 0.2, 0.3, 0.5, 7, 0xe6dec8, CUT); if (!a) { D.box(0.1, 1.2, 0, 0.08, 2.4, 1.3, gr, 0, 'kb'); D.box(0.15, 1.3, 0, 0.04, 1.9, 0.9, 0x33443f, M.WINDOW, 'k'); D.box(0.12, 2.75, 0, 0.14, 0.4, 1.9, gr, 0, 'k'); p.board(0.9, 0.3, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, '2828', w / 2, h / 2, w * 0.9, h * 0.9, '#e8c66a', { weight: 700 }); }, 0.21, 2.75, 0, { on: true, px: 90, cut: true }); } for (const s of [1, -1]) if (!a) { D.box(0.25, 2.5, s * 1.35, 0.2, 0.5, 0.2, IRON); D.box(0.25, 2.5, s * 1.35, 0.22, 0.34, 0.12, 0xffdf9a, M.LAMP); } } p.frame();
  // The court is paved, with an island of box in it behind a low rail.
  path(p, 0.4, 19, -6.3, 6.3, 0xbdb5a6); { const x = 11.6, y = p.under(x, 0), n = 18; for (let i = 0; i < 9; i++) D.ball(x + Math.cos(i * 0.7) * 1.1, y + 0.5, Math.sin(i * 0.7) * 1.7, 0.75, 0.6, 0.85, 7, i % 2 ? 0x3f6a3a : 0x4b7741, M.FOLIAGE); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, P = (t: number, h: number) => [x + Math.cos(t) * 2.1, y + h, Math.sin(t) * 2.8]; D.beam(P(a, 0), P(a, 0.75), 0.04, IRON); D.beam(P(a, 0.72), P(b, 0.72), 0.04, IRON); D.beam(P(a, 0.2), P(b, 0.2), 0.03, IRON); } p.block(Array.from({ length: 10 }, (_, i): XZ => [x + Math.cos(i * 0.628) * 2.1, Math.sin(i * 0.628) * 2.8]), -0.3, y + 0.75); }
  for (const s of [1, -1]) { const x = 5.6, z = s * 5.6; p.box(x, 0.3, z, 0.6, 0.7, 1.5, 0xd2c8b0, CUT); D.ball(x, 0.95, z, 0.6, 0.6, 0.6, 7, 0x4b7741, M.FOLIAGE); }
}

/** The Willows: white terra cotta, arches on twisted columns at the street, a loggia under a roof of tiles, a round black awning at the door. */
export function willows(k: Kit) {
  const p = k.wall(536.93, -1570.27, 528.25, -1570.19, 5.1), D = p.draw, w = 8.75, wh = 0xe4dfd1, sh = 0xcbc4b2, tile = 0x8d5a42;
  D.box(0.06, 6.2, 0, 0.24, 13.2, w, wh, CUT, 'kb');
  const row = (y: number, zs: number[], r: number, h: number, glass: number, col = true) => { for (const z of zs) { win(D, 0.18, y, z, r * 2, h, { arch: true, cols: 1, rows: 2, frame: 0x24282a, trim: sh, sill: false, surround: 0.18, glass }); } if (col) for (let i = 0; i <= zs.length; i++) { const z = (i ? zs[i - 1] : zs[0] + (zs[0] - zs[1])) + (i ? (zs[1] - zs[0]) / 2 : (zs[1] - zs[0]) / 2); for (let j = 0; j < 6; j++) D.cyl(0.32, z, y + (j * (h - r)) / 6, y + ((j + 1) * (h - r)) / 6, 0.15, 0.1, 6, j % 2 ? wh : sh, CUT, false); D.box(0.32, y + h - r + 0.1, z, 0.42, 0.24, 0.42, wh, CUT); } };
  row(0.5, [3.1, 1.2, -0.7], 0.66, 2.6, 0x26343c); row(9.75, [3.2, 1.07, -1.07, -3.2], 0.72, 2.3, 0x2f4f86);
  for (const [y, d] of [[3.55, 0.9], [12.7, 1.1]]) { D.quad([d + 0.1, y, w / 2 + 0.2], [d + 0.1, y, -w / 2 - 0.2], [0.18, y + 0.42, -w / 2 - 0.2], [0.18, y + 0.42, w / 2 + 0.2], tile, M.SHINGLE); D.box(d * 0.5 + 0.1, y - 0.05, 0, d, 0.12, w + 0.4, 0x6b4231); for (let i = 0; i < 12; i++) D.box(d * 0.45, y - 0.2, -w / 2 + (w * (i + 0.5)) / 12, d * 0.8, 0.2, 0.16, sh, 0, 'k'); }
  for (const y of [4.25, 7]) for (const z of [3.2, 1.07, -1.07, -3.2]) { win(D, 0.18, y + 0.2, z, 1.25, 2.1, { cols: 2, rows: 3, frame: 0x24282a, trim: sh, sill: false }); if (y < 5) { D.beam([0.6, y + 0.95, z - 0.75], [0.6, y + 0.95, z + 0.75], 0.05, IRON); D.box(0.4, y + 0.1, z, 0.5, 0.1, 1.5, sh, CUT); for (let i = 0; i <= 8; i++) D.box(0.6, y + 0.52, z - 0.75 + i * 0.1875, 0.03, 0.85, 0.03, IRON); } }
  D.box(0.24, 9.3, 0, 0.36, 0.24, w, sh, CUT, 'k'); D.box(0.24, 1.55, -3, 0.14, 3.1, 1.6, 0x1d2022, 0, 'kb'); D.box(0.33, 1.4, -3, 0.06, 2.4, 0.9, 0x34424a, M.WINDOW, 'k');
  // Awning: half a barrel, on two poles.
  const T = p.thin, r = 1.05, L = 2.5, N = 8; for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, P = (t: number, x: number) => [x, 2.55 + Math.sin(t) * r, -3 + Math.cos(t) * r]; T.quad(P(a, L), P(b, L), P(b, 0.2), P(a, 0.2), 0x1f2b29, M.FABRIC); T.quad([L, 2.55, -3], [L, 2.55, -3], P(b, L), P(a, L), 0x1f2b29, M.FABRIC); } for (const s of [1, -1]) { D.cyl(L - 0.08, -3 + s * (r - 0.05), 0, 2.55, 0.03, 0.03, 6, 0x8d8f8c, G, false); p.post(L - 0.08, -3 + s * (r - 0.05), 0.06, 0, 2.5); T.quad([L, 2.3, -3 + s * r], [0.2, 2.3, -3 + s * r], [0.2, 2.56, -3 + s * r], [L, 2.56, -3 + s * r], 0x1f2b29, M.FABRIC); } p.board(0.9, 0.42, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, '555', W / 2, h / 2, W * 0.9, h * 0.95, '#f2efe4', { weight: 600 }); }, L + 0.03, 2.95, -3, { px: 80, cut: true });
  for (const [x, z] of [[0.75, 1.9], [0.75, -0.9]]) { p.box(x, 0.28, z, 0.7, 0.6, 1.1, 0xc9c0ac, CUT); D.ball(x, 0.75, z, 0.42, 0.36, 0.62, 8, 0x7fae3e, M.FOLIAGE); D.ball(x + 0.1, 0.92, z - 0.2, 0.26, 0.24, 0.3, 7, 0x4a2f4a, M.FOLIAGE); }
}

/** Fences of the two old houses at Broadway and Surf Street, with the stone posts of their gates; the way in stays open. */
export function surfgates(k: Kit) {
  path(k.wall(514.44, -1636.29, 523.89, -1636.52), 1.4, 44.5, -1.5, 1.5, 0xc4bdae); path(k.wall(511.94, -1552.03, 496.85, -1551.38), 1.4, 22.5, -1.5, 1.5, 0xc4bdae);
  for (const [ax, az, bx, bz] of [[512.4, -1594.6, 526.4, -1595], [496.8, -1571.4, 511.2, -1571.6]] as const) {
    const m = (ax + bx) / 2, z = (az + bz) / 2, y = k.ground(m, z), g = 1.7, p = k.at(m, z, 0, y); railing(p, [[ax - m, az - z], [-g - 0.4, 0]], 1.9, IRON); railing(p, [[g + 0.4, 0], [bx - m, bz - z]], 1.9, IRON);
    for (const s of [1, -1]) { const x = s * (g + 0.4), D = p.draw, u = p.under(x, 0); p.box(x, u + 1.2, 0, 0.8, 2.9, 0.8, 0x857866, ST, 'b'); D.box(x, u + 0.2, 0, 1, 0.7, 1, 0x776b5a, ST, 'b'); D.box(x, u + 2.72, 0, 1.05, 0.24, 1.05, 0xa3967f, CUT); D.cyl(x, 0, u + 2.8, u + 3.1, 0.12, 0.07, 8, IRON); D.cyl(x, 0, u + 3.1, u + 3.6, 0.13, 0.22, 6, 0xffe6ac, M.LAMP, false); D.cyl(x, 0, u + 3.6, u + 3.85, 0.27, 0.03, 6, IRON); }
  }
}

/** Hotel Versey: the sign on its frame over the corner, limestone on the corner piers, a clock and a blade sign over the door. */
export function versey(k: Kit) {
  const p = k.wall(404.15, -1431.42, 405.23, -1433.85, 6.6), D = p.draw, teal = 0x1f8f86, H = 13.6;
  const st = 0xcabfa7; D.box(0.08, 4 + (H - 4) / 2, 0, 0.3, H - 3.8, 2.7, 0x8c5f49, B, 'k'); for (const y of [5.3, 8.4, 11.2]) win(D, 0.23, y - 0.3, 0, 1.4, 1.7, { cols: 1, rows: 2, frame: 0x24282a, trim: st, head: 0.28 }); D.box(0.2, 7.9, 0, 0.2, 0.7, 1.9, st, CUT, 'k'); D.box(0.1, H + 0.25, 0, 0.7, 1.6, 2.9, st, CUT, 'b'); D.box(0.12, H + 1.1, 0, 0.8, 0.2, 3.1, 0xb6ab93, CUT); for (const s of [1, -1]) D.box(0.12, 9.6, s * 1.4, 0.42, 7.6, 0.4, st, CUT, 'k');
  D.box(0.35, 3.9, 0, 0.5, 0.7, 2.8, 0x33201c, 0, 'k'); p.board(1.2, 1.2, (c, W, h) => { c.clearRect(0, 0, W, h); const r = W / 2; c.translate(r, h / 2); c.fillStyle = '#2b211d'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.fillStyle = '#f5efdc'; c.beginPath(); c.arc(0, 0, r * 0.84, 0, 7); c.fill(); c.strokeStyle = '#2b211d'; c.lineWidth = r * 0.09; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(Math.sin(i * 0.5236) * r * 0.64, -Math.cos(i * 0.5236) * r * 0.64); c.lineTo(Math.sin(i * 0.5236) * r * 0.76, -Math.cos(i * 0.5236) * r * 0.76); c.stroke(); } c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.3, -r * 0.3); c.moveTo(0, 0); c.lineTo(-r * 0.1, -r * 0.6); c.stroke(); }, 0.63, 4.4, 0, { px: 80, cut: true });
  // The sign: a board with a round top on a frame of steel, seen from both sides.
  const x = -2.6, y = H + 2.2, w = 5.4, h = 2.3; D.box(x, y + h / 2, 0, 0.36, h, w, teal, G); D.tube([[x - 0.18, y + h - 0.5, 0], [x + 0.18, y + h - 0.5, 0]], [1.75, 1.75], 20, teal, G); for (const s of [1, -1]) { p.board(w - 0.3, h - 0.2, (c, W, Hh) => { box(c, 0, 0, W, Hh, '#1f8f86'); write(c, 'HOTEL', W * 0.24, Hh * 0.24, W * 0.3, Hh * 0.22, '#f4fbf9', { lit: true, weight: 700 }); write(c, 'VERSEY', W / 2, Hh * 0.62, W * 0.88, Hh * 0.52, '#f4fbf9', { lit: true, weight: 600 }); }, x + s * 0.2, y + h / 2, 0, { a: s > 0 ? 0 : Math.PI, px: 56, key: 'versey' }); }
  for (const z of [-2.2, -0.75, 0.75, 2.2]) { D.beam([x, H, z], [x, y, z], 0.12, 0x2a2e30); D.beam([x - 1.7, H, z], [x, y + 0.9, z], 0.09, 0x2a2e30); } D.beam([x, H + 0.2, -2.2], [x, y, -0.75], 0.07, 0x2a2e30); D.beam([x, H + 0.2, 2.2], [x, y, 0.75], 0.07, 0x2a2e30);
}

/** Surf Shore: the middle bay in a frame of white terra cotta with twisted columns, white arches along the street. */
export function surfshore(k: Kit) {
  const wh = 0xddd6c4, sh = 0xc4bba6, H = 28, w = 10.86, fr = 0x24282a, br = 0x70513f, p = k.wall(781.63, -1600.93, 792.45, -1601.15, 5), D = p.draw;
  const foot = (q: Place, l: number, zs: number[]) => { const S = q.draw; S.box(0.1, 2.2, 0, 0.3, 5.2, l, wh, CUT, 'kb'); S.box(0.18, 4.75, 0, 0.5, 0.34, l + 0.1, sh, CUT, 'k'); for (const z of zs) win(S, 0.25, 0.9, z, 1.6, 3, { arch: true, cols: 2, rows: 3, frame: fr, trim: sh, surround: 0.24 }); };
  foot(p, w, [-3.7, 3.7]); foot(k.wall(775.84, -1601.43, 781.64, -1601.69, 5), 5.8, [-1.4, 1.4]); foot(k.wall(792.46, -1602.07, 798.25, -1602.17, 5), 5.8, [-1.4, 1.4]); p.frame();
  D.box(0.3, 1.9, 0, 0.4, 4.2, 4.2, sh, CUT, 'kb'); win(D, 0.51, 0.1, 0, 2.4, 3.5, { arch: true, cols: 2, rows: 3, frame: fr, trim: wh, surround: 0.34, sill: false, lit: true });
  D.box(0.1, (H + 4.9) / 2, 0, 0.32, H - 4.9, w - 0.1, br, B, 'k'); for (let f = 0; f < 7; f++) for (const z of [-3.05, 0, 3.05]) { win(D, 0.26, 5.6 + f * 3.25, z, 2, 2, { cols: 2, rows: 2, frame: fr, trim: sh }); D.box(0.28, 5.02 + f * 3.25, z, 0.1, 0.5, 2.1, wh, CUT, 'k'); }
  for (const s of [1, -1]) { D.box(0.2, (H + 4.9) / 2, s * 4.95, 0.5, H - 4.9, 0.85, wh, CUT, 'k'); for (let j = 0; j < 11; j++) D.box(0.47, 5.7 + j * 2.06, s * 4.95, 0.1, 0.9, 0.55, sh, CUT, 'k'); for (let j = 0; j < 15; j++) D.cyl(0.34, s * 1.52, 5 + j * 1.5, 6.5 + j * 1.5, 0.25, 0.18, 6, j % 2 ? sh : wh, CUT, false); }
  D.box(0.12, H + 0.4, 0, 0.8, 1.7, w + 0.3, wh, CUT, 'b'); D.box(0.16, H + 1.3, 0, 1, 0.24, w + 0.6, sh, CUT); for (const z of [-4.95, 0, 4.95]) D.ball(0.2, H + 1.8, z, 0.26, 0.45, 0.26, 7, wh, CUT);
}

/** The door of the Majestic: a small gable of carved stone between two arches, a black awning. */
export function majestic(k: Kit) {
  const p = k.wall(477.6, -3043, 494, -3050.7, 4.4), D = p.draw, st = 0xb7ad99; D.box(0.1, 1.9, 0, 0.4, 4.6, 9.6, st, CUT, 'kb'); D.box(0.2, 4.2, 0, 0.5, 0.26, 9.8, 0xcdc4b0, CUT, 'k'); pitched(D, [0.55, 0], [0, 0], 2, 4.2, 5.7, st, CUT, { wall: st, wallCode: CUT }); D.ball(0.6, 4.85, 0, 0.16, 0.4, 0.34, 7, 0xcdc4b0, CUT);
  for (const z of [-3.3, 3.3]) win(D, 0.3, 0.9, z, 1.9, 2.8, { arch: true, cols: 2, rows: 2, frame: 0x24282a, trim: 0xcdc4b0, surround: 0.3 }); win(D, 0.3, 0.05, 0, 2, 3.3, { arch: true, cols: 2, rows: 2, frame: 0x54301f, trim: 0xcdc4b0, surround: 0.34, sill: false, lit: true, bar: 0.12 });
  awning(p, 0, 2.7, 2.75, 1.5, 0x1b1d1f); p.board(0.9, 0.26, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, '528', W / 2, h / 2, W * 0.9, h * 0.95, '#f2efe4', { weight: 600 }); }, 1.53, 2.61, 0, { px: 80, cut: true }); for (const s of [1, -1]) { D.box(0.45, 2.3, s * 1.75, 0.22, 0.5, 0.22, IRON); D.box(0.45, 2.3, s * 1.75, 0.24, 0.34, 0.14, 0xffdf9a, M.LAMP); p.board(1.1, 0.9, label('MAJESTIC', '#e9e2cf', '#1b1d1f', { pad: 0.16 }), 0.33, 2, s * 5.6 * 0.94, { px: 48, key: 'maj' }); }
}

/** Evergreen Park on Belmont Avenue, a playground between two houses: rubber ground in tan and green, a fence with a gate to the street and one to the alley. */
export function evergreen(k: Kit) {
  P.playground(k.at(358.4, -2199, Math.PI / 2), { size: 1, seed: 3 }); P.parkSign(k.at(362.8, -2214.9, Math.PI / 2), { name: 'EVERGREEN PARK', lines: ['CHICAGO PARK DISTRICT'] });
  P.ironFence(k, [[351.2, -2214.2], [365.2, -2214.2]], { gates: [[357, -2214.2]] }); P.ironFence(k, [[351, -2177], [365, -2177]], { gates: [[358, -2177]] });
  P.bench(k.at(352.3, -2205.5, 0), {}); P.bench(k.at(352.3, -2186, 0), {}); P.drinkingFountain(k.at(362.6, -2208)); P.bikeRack(k.at(353.6, -2212, 0), { n: 3 });
}
/** The store and gym at 3030 N Broadway: panels of white metal over a storey of glass, ribbons of windows set at different lengths, a thin red line of light. */
export function market(k: Kit) {
  const wh = 0xe2e4e2, gy = 0xb9bfc1, H = 26.8;
  const f = k.wall(463.1, -1874, 460.8, -1959.4, 4.8), D = f.draw, l = 85.2;
  D.box(0.12, (H + 5.4) / 2, 0, 0.36, H - 5.4, l, wh, G, 'k'); D.box(0.2, H + 0.1, 0, 0.6, 0.3, l + 0.2, gy, G); D.box(0.36, 5.55, 0, 0.7, 0.34, l + 0.1, gy, G, 'k'); D.box(0.72, 5.3, 0, 0.06, 0.14, l, 0xd8362e, M.LAMP); for (let y = 9.6; y < H - 1; y += 4.25) D.box(0.31, y, 0, 0.03, 0.08, l, gy, 0, 'k'); for (let i = 1; i < l / 7.1; i++) D.box(0.31, (H + 5.4) / 2, -l / 2 + i * 7.1, 0.03, H - 5.6, 0.06, gy, 0, 'k');
  for (let r = 0; r < 4; r++) { let z = -l / 2 + 2 + ((r * 3) % 5); while (z < l / 2 - 5) { const w = Math.min(l / 2 - 2 - z, 7 + ((r * 7 + Math.round(Math.abs(z))) % 4) * 4); if (z < 11 && z + w > -13.5) { z += w + 2.6; continue; } win(D, 0.3, 6.7 + r * 4.9 + (r > 1 ? 0.3 : 0), z + w / 2, w, 2.3, { cols: Math.round(w / 1.8), rows: 1, frame: 0x4a5156, trim: gy, sill: false, glass: 0x33434d, lit: r === 3 }); z += w + 2.6 + (r % 2) * 2; } }
  const m = Math.round(l / 5.2); for (let i = 0; i < m; i++) { const z = -l / 2 + (l * (i + 0.5)) / m, w = l / m - 0.7; D.box(0.1, 2.5, z, 0.12, 5, w, 0x2b3840, i % 4 === 1 ? M.GLASS : M.WINDOW, 'kb'); D.box(0.18, 2.4, z + l / m / 2, 0.36, 5.4, 0.6, gy, G, 'kb'); for (const s of [-0.25, 0.25]) D.box(0.18, 2.5, z + s * w, 0.06, 5, 0.07, 0x4a5156, 0, 'kb'); D.box(0.18, 3.4, z, 0.06, 0.08, w, 0x4a5156, 0, 'k'); if (i % 4 !== 1) inside(f, z > 4 ? (i % 2 ? 'cafe' : 'blinds') : i % 4 === 3 ? 'cafe' : i % 3 ? 'shelves' : 'plants', 0.17, 0.15, 3.36, z - w / 2 + 0.05, z + w / 2 - 0.05, i % 3); }
  // The middle, after a street photo of 2023: a field of pale stone, two open decks for cars above it, beside them a wall of blue glass over the whole height, the way in for cars between round columns below.
  { const z0 = -2.6, z1 = 10.6, zm = (z0 + z1) / 2, w = z1 - z0; D.box(0.2, 9.2, zm, 0.5, 7, w, 0xd3cbb8, G, 'k'); D.quad([0.46, 9.3, z1 - 1], [0.46, 9.3, z0 + 1], [0.46, 9.42, z0 + 1], [0.46, 9.42, z1 - 1], 0xb8b0a0); for (const y of [14.6, 18.6]) { D.box(0.32, y, zm, 0.12, 2.3, w, 0x2b2d2f, 0, 'k'); D.box(0.4, y - 1.45, zm, 0.5, 0.9, w, wh, G, 'k'); for (let i = 0; i <= 3; i++) D.box(0.42, y, z0 + (w * i) / 3, 0.3, 2.4, 0.5, 0xcfcbc2, CUT, 'k'); }
    D.box(0.26, 13.2, -7.8, 0.4, 25.6, 9.8, 0x4a7fa6, 0, 'kb'); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const y = 0.5 + i * 2.85, z = -12.6 + j * 1.95; D.quad([0.48, y, z + 1.85], [0.48, y, z], [0.48, y + 2.7, z], [0.48, y + 2.7, z + 1.85], [0x3c6c92, 0x457a9f, 0x34607f][(i * 2 + j) % 3], (i * 5 + j * 3) % 7 === 0 ? M.WINDOW : G); }
    D.box(0.24, 2.4, zm, 0.2, 5, w, 0x1f2224, 0, 'kb'); for (const z of [z0 + 0.7, zm + 1.6, z1 - 0.7]) { D.cyl(0.75, z, -0.2, 5.3, 0.45, 0.45, 10, 0xdedcd6, CUT, false); f.post(0.75, z, 0.45, -0.2, 5); } }
  for (const z of [-19, 16]) { D.box(1.3, 3.5, z, 2.4, 0.2, 5, gy, G); f.board(4.4, 0.62, label(z < 0 ? 'MARKET' : 'FITNESS', '#ffffff', '#b32a26', { lit: true, weight: 700 }), 2.52, 3.55, z, { px: 56 }); f.bump(0, 2.5, z - 2.5, z + 2.5, 3.3, 3.7); }
}
/** A plate beside the door of the Mary Meyer School. */
export function names(k: Kit) {
  k.cast = 0; const p = k.wall(732.6, -1496.3, 732.9, -1489.9, 5.4); p.board(1.9, 0.62, label('MARY MEYER SCHOOL', '#f5efdf', '#2f5a4a', { border: '#f5efdf', pad: 0.12 }), 0.3, 1.5, 2, { px: 64 }); p.draw.box(0.24, 1.5, 2, 0.08, 0.68, 1.96, 0x2f5a4a);
}

/** The old Diversey Theatre on Clark Street: six tall arches between twisted columns, rosettes over them, a row of finials; at the south end a bay of its own with
 *  a round window and a curved gable. */
export function century(k: Kit) {
  const A: XZ = [382.8, -1470.1], C: XZ = [350.8, -1525], p = k.wall(...A, ...C, 6.6), D = p.draw, c1 = 0xcfc3a6, c2 = 0xb8ab8c, c3 = 0xe0d6bc, H = 23.6, z1 = 21.5, W = 34, a = z1 - 0.2, b = a - W;
  D.box(0.12, H / 2 + 1.9, (a + b) / 2, 0.36, H - 4, W, c1, CUT, 'kb'); D.box(0.2, H, (a + b) / 2, 0.8, 0.5, W + 0.3, c3, CUT); D.box(0.2, 4.4, (a + b) / 2, 0.7, 0.6, W + 0.3, c3, CUT); D.box(0.16, 17.9, (a + b) / 2, 0.44, 0.34, W, c3, CUT, 'k'); D.box(0.1, 12.4, (b - 31.7) / 2, 0.3, 24.2, b + 31.7, 0xa28c6c, B, 'kb'); D.box(0.14, 24.3, (b - 31.7) / 2, 0.5, 0.3, b + 31.7, c2, CUT); D.box(0.16, 6.4, (a + b) / 2, 0.44, 0.3, W, c3, CUT, 'k');
  const n = 6, s = W / n; for (let i = 0; i < n; i++) { const z = a - s * (i + 0.5); win(D, 0.3, 7, z, 2.9, 9.4, { arch: true, cols: 4, rows: 7, frame: 0x57503f, trim: c3, surround: 0.42, glass: 0x27303a }); D.ball(0.42, 16.9, z, 0.24, 0.5, 0.7, 8, c3, CUT); for (const e of [-1.2, 0, 1.2]) D.ball(0.4, 19.3, z + e, 0.16, 0.5, 0.42, 7, e ? c2 : c3, CUT); D.box(0.32, 21.4, z, 0.1, 1.7, 3.4, c2, CUT, 'k'); D.box(0.36, 5.5, z, 0.2, 0.9, 3.2, c2, CUT, 'k'); }
  for (let i = 0; i <= n; i++) { const z = a - s * i; for (let j = 0; j < 8; j++) D.cyl(0.5, z, 6.6 + j * 1.375, 6.6 + (j + 1) * 1.375, 0.42, 0.32, 7, j % 2 ? c2 : c3, CUT, false); D.box(0.5, 6.2, z, 1.1, 0.9, 1.1, c3, CUT); D.box(0.5, 17.8, z, 1.1, 0.7, 1.1, c3, CUT); D.box(0.3, 20.9, z, 0.6, 5.6, 0.7, c2, CUT, 'k'); D.cyl(0.3, z, H + 0.2, H + 1.2, 0.36, 0.24, 8, c3, CUT); D.ball(0.3, H + 1.55, z, 0.3, 0.42, 0.3, 7, c3, CUT); }
  for (let i = 0; i < 17; i++) D.box(0.4, H + 0.55, a - 1 - i * 2, 0.4, 0.6, 1, c1, CUT);
  { const w = 8.6, z = z1 + w / 2; D.box(0.2, H / 2 + 2.2, z, 0.56, H - 3.4, w, c1, CUT, 'kb'); for (const e of [1, -1]) { D.box(0.34, H / 2 + 2.2, z + e * (w / 2 - 0.55), 0.6, H - 3.4, 1, c3, CUT, 'kb'); D.cyl(0.4, z + e * (w / 2 - 0.55), H + 0.5, H + 2, 0.42, 0.2, 8, c3, CUT); D.ball(0.4, H + 2.3, z + e * (w / 2 - 0.55), 0.34, 0.45, 0.34, 7, c3, CUT); } win(D, 0.48, 6.4, z, 3.1, 5.2, { arch: true, cols: 3, rows: 4, frame: 0x57503f, trim: c3, surround: 0.5 }); D.tube([[0.4, 15.2, z], [0.7, 15.2, z]], [2, 2], 20, c3, CUT); D.disc(0.72, 15.2, z, 1.45, 20, 0x27303a, M.GLASS); for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; D.ball(0.68, 15.2 + Math.sin(t) * 1.95, z + Math.cos(t) * 1.95, 0.2, 0.34, 0.34, 6, c2, CUT); } D.box(0.3, H + 0.1, z, 0.9, 0.5, w + 0.5, c3, CUT); D.tube([[0, H + 0.2, z], [0.62, H + 0.2, z]], [3, 3], 24, c1, CUT); D.tube([[0.1, H + 0.25, z], [0.75, H + 0.25, z]], [1.5, 1.5], 18, c3, CUT); D.ball(0.4, H + 3.4, z, 0.4, 0.55, 0.4, 7, c3, CUT); }
  // The rest of the front is plain and new: glass at the street under a metal canopy, the name in letters of light.
  D.box(1.1, 4, (a + b) / 2 + 4, 2.2, 0.36, W + 8.6, 0x4a4f54, G); p.bump(0, 2.2, b, a + 8.6, 3.8, 4.2); for (let i = 0; i < 17; i++) { const z = a + 8 - 1.3 - i * 2.5; D.box(0.14, 1.9, z, 0.1, 3.4, 2.2, 0x2a3640, i % 3 ? M.WINDOW : M.GLASS, 'kb'); D.box(0.22, 1.9, z + 1.25, 0.16, 3.6, 0.16, 0x2c3034, 0, 'kb'); }
  p.board(9, 1.1, (c, w, h) => { box(c, 0, 0, w, h, '#23272b'); write(c, 'CENTURY', w / 2, h / 2, w * 0.9, h * 0.74, '#ffe3a8', { lit: true, weight: 700 }); }, 2.26, 4.55, (a + b) / 2, { px: 56 }); D.box(2.1, 4.55, (a + b) / 2, 0.26, 1.2, 9.2, 0x23272b);
}

/** The Lake Shore Theatre, a comedy club today: the cream frame round the middle windows, and a marquee. */
export function lakeshore(k: Kit) {
  const p = k.wall(474.4, -2215.4, 475.4, -2170.8, 5), D = p.draw, cr = 0xdcd3bb, z = 9.5, w = 6.4; for (const s of [1, -1]) D.box(0.14, 8.6, z + s * (w / 2 - 0.3), 0.36, 7.4, 0.6, cr, CUT, 'k'); for (const y of [4.95, 8.35, 12.1]) D.box(0.16, y, z, 0.42, 0.46, w, cr, CUT, 'k'); for (const e of [-1, 1]) D.box(0.12, 8.6, z + e, 0.3, 7, 0.24, cr, CUT, 'k'); D.box(0.12, 8.55, z, 0.24, 1.1, w - 1, 0xcbc1a6, CUT, 'k'); for (const y of [5.35, 9.2]) for (const e of [-1.95, 0, 1.95]) win(D, 0.1, y, z + e, 1.5, 2.4, { cols: 1, rows: 3, frame: 0xe9e4d6, trim: cr, sill: false });
  D.box(0.12, 1.7, z, 0.16, 3.4, w, 0x1c1d20, 0, 'kb'); for (const e of [-1.5, 0, 1.5]) { D.box(0.24, 1.3, z + e, 0.08, 2.5, 1.2, 0x33424b, M.WINDOW, 'kb'); D.box(0.27, 1.2, z + e, 0.06, 0.06, 1.1, 0xb9a06a, M.METAL); }
  const d = 2.4, y = 3.7, h = 1.35, red = 0x9c1f24; D.box(d / 2 + 0.05, y + h / 2, z, d, h, w - 0.4, red, G); D.box(d / 2 + 0.05, y - 0.05, z, d + 0.12, 0.14, w - 0.2, 0xe8c25a, M.LAMP); D.box(d / 2 + 0.05, y + h + 0.05, z, d + 0.12, 0.14, w - 0.2, 0xe8c25a, M.LAMP); p.bump(0, d, z - w / 2 + 0.2, z + w / 2 - 0.2, y, y + h);
  p.board(w - 0.9, h - 0.3, (c, W, H) => { box(c, 0, 0, W, H, '#9c1f24'); write(c, 'LAUGH FACTORY', W / 2, H / 2, W * 0.94, H * 0.62, '#ffeebf', { lit: true, weight: 700 }); }, d + 0.08, y + h / 2, z, { px: 64 }); for (const s of [1, -1]) p.board(d - 0.3, h - 0.3, (c, W, H) => { box(c, 0, 0, W, H, '#f4efdf'); write(c, 'STAND-UP', W / 2, H * 0.3, W * 0.86, H * 0.3, '#22252a', { lit: true }); write(c, 'EVERY NIGHT', W / 2, H * 0.7, W * 0.86, H * 0.3, '#9c1f24', { lit: true }); }, d / 2 + 0.05, y + h / 2, z + s * (w / 2 - 0.17), { a: (-s * Math.PI) / 2, px: 64, key: 'lfside' });
}

/** The point where Clark Street and Broadway meet Diversey: a corner of white metal round two storeys of green glass. */
export function point(k: Kit) {
  const y = 7, H = 11.9, wh = 0xdfe1df, gl = 0x4e6f68; for (const [e, first] of [[[411.9, -1461.6, 420.3, -1463], true], [[405.2, -1472.7, 411.9, -1461.6], false], [[420.3, -1463, 422.4, -1473], false]] as const) {
    const p = k.wall(e[0], e[1], e[2], e[3], y), D = p.draw, l = Math.hypot(e[2] - e[0], e[3] - e[1]), g = first ? l - 0.8 : l * 0.55, z = first ? 0 : (e[0] < 410 ? -1 : 1) * (l / 2 - g / 2 - 0.4);
    D.box(0.1, H / 2, 0, 0.3, H, l + 0.2, wh, G, 'kb'); D.box(0.16, H + 0.1, 0, 0.5, 0.3, l + 0.3, 0xeceeec, G); D.quad([0.27, 0.2, z + g / 2], [0.27, 0.2, z - g / 2], [0.27, 8.7, z - g / 2], [0.27, 8.7, z + g / 2], gl, M.GLASS); const n = Math.max(2, Math.round(g / 1.5)); for (let i = 0; i <= n; i++) D.box(0.31, 4.45, z - g / 2 + (g * i) / n, 0.08, 8.5, 0.1, 0xc9cfcc, G, 'k'); for (const h of [0.2, 3.2, 4.6, 6.6, 8.7]) D.box(0.31, h, z, 0.09, 0.12, g, 0xc9cfcc, G, 'k');
    if (first) { D.box(1.1, 3.9, 0, 2.2, 0.22, l + 1.4, 0xc9cfcc, G); p.bump(0, 2.2, -l / 2 - 0.6, l / 2 + 0.6, 3.7, 4.1); for (const s of [1, -1]) D.cyl(1.9, s * (l / 2 - 0.4), 0, 3.8, 0.08, 0.08, 8, 0xc9cfcc, G, false); for (const s of [1, -1]) p.post(1.9, s * (l / 2 - 0.4), 0.12, 0, 3.8); }
  }
}
