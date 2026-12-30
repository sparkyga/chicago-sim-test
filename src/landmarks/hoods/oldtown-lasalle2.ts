import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { win } from '../exteriors/facade';
import { box, group, SANS, write, type Kit } from '../exteriors/kit';
import { crown, door, front, garden, houses, stoop, yard, type Wall } from './oldtown-fronts';
import { lunette, oval, rib } from './oldtown-corner';

/** LaSalle Drive below Goethe Street and the row on Clark Street at Lincoln Avenue, after street photos of 2023 and 2024 (Mapillary). */
const B = M.BRICK, CUT = M.CONCRETE, COAL = 0x232527;

/** 1214: rough cream stone, one giant arch round a bay of dark green metal, a steep red-brown roof with an arched dormer. */
function l1214(k: Kit) {
  const ST = 0xc4b896, G = 0x26342f, { S, L } = front(k, [1398.48, 1736.11, 1398.37, 1731.24], { h: 9.2, wall: ST, code: M.HEWN, trim: 0xd2c7a6 }), z = 0.35;
  S.box(0.04, 3.9, z, 0.1, 5.6, 2.7, G, 0, 'k'); lunette(S, 0.1, 6.7, z, 1.35, 1.35, G); rib(S, 0.12, 6.7, z, 1.35, 1.35, 0.42, 0xd2c7a6, M.HEWN); for (const y of [1.5, 4.6]) { S.box(0.25, y + 1.05, z, 0.4, 2.7, 1.9, G); for (const e of [-0.62, 0, 0.62]) win(S, 0.46, y, z + e, 0.5, 2.0, { cols: 1, rows: 2, frame: 0x1b2421, trim: G, sill: false, lit: y < 2 }); } S.box(0.25, 4.1, z, 0.5, 0.5, 2.1, 0x31443d);
  door(S, 0.6, -1.85, 0x4a2f22, { w: 0.85, h: 2.1, trim: ST }); rib(S, 0.12, 2.9, -1.85, 0.5, 0.5, 0.25, 0xd2c7a6, M.HEWN); for (const e of [0.85, -0.15]) { oval(S, 0.05, 0.65, z + e, 0.32, 0.36, COAL); rib(S, 0.07, 0.65, z + e, 0.33, 0.36, 0.14, 0xd2c7a6, M.HEWN); }
  const R = 0x5a3a30; S.quad([0.35, 9.1, L], [0.35, 9.1, -L], [-2.4, 13.4, -L], [-2.4, 13.4, L], R, M.SHINGLE); for (const s of [1, -1]) S.tri([0.35, 9.1, s * L], [-2.4, 13.4, s * L], [-2.4, 9.1, s * L], R, M.SHINGLE); S.box(-1.0, 11.0, 0, 1.6, 1.9, 2.2, R, M.SHINGLE, 'b'); lunette(S, -0.18, 11.9, 0, 1.1, 0.9, R, M.SHINGLE); for (const e of [0.42, -0.42]) win(S, -0.17, 10.2, e, 0.6, 1.4, { arch: true, cols: 1, rows: 2, frame: COAL, trim: 0x6d4a3d }); S.box(0.3, 9.1, 0, 0.7, 0.24, L * 2, 0x3a2822);
}
/** The foot of 1212: a wall of cream stone with two gates edged in round bulbs, between them a gable of glass over the way in. */
function l1212(k: Kit) {
  const C = 0xd3c9b2, { p, S, L } = front(k, [1399.17, 1760.37, 1399.24, 1736.73], { h: 7.2, wall: C, code: CUT }), g = 0x9fb0b6; S.box(0.3, 6.95, 0, 0.8, 0.5, L * 2, 0xdcd4c0, CUT); S.box(0.15, 5.0, 0, 0.5, 0.3, L * 2, 0xdcd4c0, CUT);
  for (const z of [7.2, -7.2]) { S.box(0.05, 2.0, z, 0.1, 4.0, 7.4, 0x1d1c1b, 0, 'kb'); S.box(0.25, 4.3, z, 0.5, 0.6, 8.4, 0xdcd4c0, CUT); for (const s of [1, -1]) S.box(0.25, 2.0, z + s * 3.95, 0.5, 4.2, 0.5, 0xdcd4c0, CUT, 'b'); for (let i = 0; i < 16; i++) S.ball(0.54, 4.25, z - 3.75 + i * 0.5, 0.09, 0.09, 0.09, 6, 0xfff0cc, M.LAMP); }
  p.frame(); p.box(0.9, 6.2, 0, 1.8, 3.4, 5.4, 0xdfe4e4, M.GLASS, 'b'); p.frame(0.06); for (const s of [1, -1]) S.box(0.95, 2.2, s * 2.6, 1.9, 4.9, 0.35, C, CUT, 'b'); S.box(0.1, 2.0, 0, 0.1, 4.0, 4.8, COAL, 0, 'kb'); for (const e of [1.1, -1.1]) S.box(0.17, 1.3, e, 0.05, 2.5, 1.8, 0x57503f, M.WINDOW, 'k');
  S.tri([1.8, 7.9, 2.8], [1.8, 7.9, -2.8], [1.8, 10.9, 0], g, M.GLASS); for (const s of [1, -1]) { S.quad([1.95, 7.8, s * 2.95], [1.95, 11.0, 0], [-6, 11.0, 0], [-6, 7.8, s * 2.95], 0xe4e6e4, M.GLASS, true); S.beam([1.85, 7.85, s * 2.85], [1.85, 10.95, 0], 0.22, 0xe9e9e4); S.beam([1.85, 7.9, 0], [1.85, 9.4, s * 1.4], 0.1, 0xe9e9e4); } S.beam([1.85, 7.9, 2.8], [1.85, 7.9, -2.8], 0.22, 0xe9e9e4); for (const e of [1.8, 0.6, -0.6, -1.8]) S.box(1.84, 6.2, e, 0.08, 3.4, 0.08, 0xe9e9e4, 0, 'k');
}
/** 1235: a gym behind painted brick, one wide window of black steel over a black banner, slits beside it, clipped firs before it. */
function l1235(k: Kit) {
  const C = 0xd9cba9, { p, S, L } = front(k, [1430.45, 1668.23, 1431.3, 1698.51], { h: 7.6, wall: C }); S.box(0.06, 7.55, 0, 0.3, 0.2, L * 2, 0xb8aa88, CUT); const z = -4.2; p.frame(); p.box(0.0, 6.6, z, 0.9, 3.2, 10.6, 0x2a2a2a, 0); p.frame(0.06); S.box(0.46, 6.5, z, 0.04, 2.5, 10, 0x3f4a50, M.WINDOW, 'k'); for (let i = 0; i <= 6; i++) S.box(0.5, 6.5, z - 5 + (10 * i) / 6, 0.05, 2.5, 0.09, COAL, 0, 'k'); S.box(0.3, 8.25, z, 1.3, 0.18, 11.2, 0x5a5145);
  p.board(10, 2.3, (c, W, H) => { box(c, 0, 0, W, H, '#1b1c1e'); c.strokeStyle = '#e9e6dc'; c.lineWidth = H * 0.02; for (const r of [0.38, 0.27]) { c.beginPath(); c.arc(W * 0.14, H / 2, H * r, 0, 7); c.stroke(); } write(c, 'FFC', W * 0.14, H / 2, H * 0.4, H * 0.2, '#e9e6dc', { font: SANS }); write(c, 'Close To Home', W * 0.5, H * 0.34, W * 0.36, H * 0.24, '#f3f0e6', { font: SANS, weight: 600 }); write(c, 'Close To Work', W * 0.5, H * 0.64, W * 0.36, H * 0.24, '#f3f0e6', { font: SANS, weight: 600 }); }, 0.1, 3.4, z, { on: true, key: 'ffc' });
  for (const e of [5.6, 4.75, 3.9]) S.box(0.04, 4.8, e, 0.08, 2.9, 0.5, 0x2a2f32, M.WINDOW, 'k'); S.box(0.04, 5.6, 10.2, 0.08, 1.9, 2.6, 0x33383b, M.WINDOW, 'k'); S.box(0.04, 1.7, 13, 0.08, 3.4, 4, 0x1f1e1d, 0, 'kb'); p.frame(-0.6, 0, 2.4); S.cylZ(0.4, 8.4, 0, 1.35, 0.5, 20, 0x26282b); p.frame(0.06);
  garden(p, Array.from({ length: 19 }, (_, i): [number, number, number, number] => [1.5, 10 - i * 1.32, 0.32, i % 3 ? 0.8 : 1.25])); yard(k, p, L - 4.4, 2.3, 0, 0);
}
/** The foot of 1250: a row of large round arches under small square openings. */
function l1250(k: Kit) {
  const { S, L } = front(k, [1392.05, 1669.31, 1390.53, 1615.27], { h: 10.9, wall: 0xdedad0, code: CUT, deep: 0.4 }), n = 9, u = (L * 2) / n; for (let i = 0; i < n; i++) { const z = L - u * (i + 0.5), r = 2.25; S.box(0.03, 1.5, z, 0.08, 3.4, r * 2, 0x24282b, 0, 'kb'); lunette(S, 0.075, 3.2, z, r, r, 0x24282b); rib(S, 0.1, 3.2, z, r, r, 0.35, 0xc9c5ba, CUT, 14); S.box(0.09, 1.7, z, 0.04, 2.7, 3.9, 0x57564c, M.WINDOW, 'k'); for (let j = -2; j <= 2; j++) S.box(0.03, 7.4, z + j * 1.1, 0.08, 0.75, 0.75, 0x33383b, M.WINDOW, 'k'); S.box(0.03, 9.4, z, 0.08, 1.5, 3.6, 0x4a5c66, M.WINDOW, 'k'); }
  S.box(0.1, 6.4, 0, 0.3, 0.25, L * 2, 0xc9c5ba, CUT, 'k');
}
/** 1211, once a hotel: three floors in cream terra cotta with red panels under the plain brick, dark marble below. */
function l1211(k: Kit) {
  const T = 0xd6cab2, R = 0xa4614a, { S, L } = front(k, [1431.85, 1718.56, 1432.63, 1746.48], { h: 15.2, wall: T, code: CUT }), n = 6, u = (L * 2) / n; S.box(0.05, 1.9, 0, 0.14, 4.4, L * 2, 0x2a2826, M.GLOSS, 'kb'); S.box(0.16, 4.2, 0, 0.4, 0.3, L * 2, 0x3a3734, 0); S.box(0.2, 15.1, 0, 0.5, 0.5, L * 2, 0xe0d3b4, CUT); S.box(0.16, 5.0, 0, 0.3, 0.35, L * 2, 0xe0d3b4, CUT, 'k');
  for (let i = 0; i < n; i++) { const z = L - u * (i + 0.5); S.box(0.13, 1.7, z, 0.05, 2.9, u - 0.9, 0x4a463c, M.WINDOW, 'k'); for (const [e, w] of [[0.9, 1.7], [-1.0, 0.75]]) for (let f = 0; f < 3; f++) win(S, 0.03, 5.8 + f * 3.1, z + e, w, 1.9, { cols: w > 1 ? 2 : 1, rows: 2, frame: 0x3a3532, trim: 0xe0d3b4, lit: (i + f) % 4 === 0, bar: 0.08 }); }
  for (let i = 0; i <= n; i++) { const z = Math.max(-L + 0.4, Math.min(L - 0.4, L - u * i)); S.box(0.1, 9.9, z, 0.22, 9.4, 0.75, 0xe0d3b4, CUT, 'k'); for (let f = 0; f < 6; f++) S.box(0.22, 6.0 + f * 1.55, z, 0.04, 1.1, 0.32, R, CUT, 'k'); S.disc(0.32, 15.0, z, 0.4, 12, 0xc9b88f); }
  for (const z of [11, 4.6, -1.6, -7.8, -13]) S.box(0.3, 3.3, z, 0.12, 0.55, 0.16, 0xffd9b0, M.LAMP);
}
/** 1258, the corner of Goethe Street: a two-storey villa of rose brick under a low roof with wide eaves, white stone round every window, a blue door. */
function l1258(k: Kit) {
  const BR = 0xa35a48, W = 0xe4e0d4, sides: [Wall, number[], number][] = [[[1392.59, 1600.2, 1392.5, 1587.63], [4.6, 1.6, -1.6, -4.6], 1], [[1392.5, 1587.63, 1376.04, 1587.8], [6.4, 3.2, 0, -3.2, -6.4], 0]], y0 = k.wall(...sides[0][0]).y;
  for (const [w, Z, f] of sides) { const { p, S, L } = front(k, w, { h: 9.4, wall: BR, trim: W, bands: [[0.9, 0.3, W], [5.2, 0.24, W]] }, y0); S.box(-0.1, 0.3, 0, 0.36, 1.3, L * 2, 0xb0a48e, CUT, 'kb'); for (const y of [1.7, 6.0]) for (const z of Z) { if (f && y < 2 && z === -4.6) { door(S, 1.2, z, 0x2456a6, { w: 1.5, h: 2.5, trim: W }); stoop(p, z, 1.2, 2.0, 0xc4bca8); continue; } S.box(0.05, y + 1.1, z, 0.1, 2.9, 1.45, W, CUT, 'k'); win(S, 0.1, y, z, 0.95, 2.2, { cols: 2, rows: 2, frame: 0xe9e6dc, trim: W, lit: (z + y) % 3 < 1 }); S.box(0.16, y + 2.45, z, 0.3, 0.2, 1.7, W, CUT, 'k'); } crown(S, 9.2, L, W, { h: 0.55, d: 0.95, step: 0.8 }); S.quad([1.05, 9.7, L + 0.9], [1.05, 9.7, -L - 0.9], [-5.5, 11.2, -L + 5], [-5.5, 11.2, L - 5], 0x4a4744, M.SHINGLE); }
}
/** 1760 to 1766 N Clark, 1886: three red brick houses with wide bays under a slate mansard, each with another gable, and the doctor's house with a round tower at the corner under a dome of metal. */
const SL = 0x5d5a58, RED = 0x8e4a3b, ST = 0xc4b9a2, DK = 0x26282a;
function clarkHouse(w: Wall, gable: 'tri' | 'shell', bayAt: number) {
  return (k: Kit) => { const { p, S, L } = front(k, w, { h: 7.9, wall: RED, trim: ST, bands: [[1.3, 0.3, ST], [4.3, 0.4, ST], [7.2, 0.3, ST]] }), z = bayAt; S.box(0.03, 0.4, 0, 0.1, 1.6, L * 2, 0xb3a78f, M.HEWN, 'kb');
    const R: [number, number][] = [[0, z + 1.55], [0.95, z + 0.85], [0.95, z - 0.85], [0, z - 1.55]]; p.frame(); p.block(R, -0.3, 7.9); p.frame(0.06); for (let i = 0; i < 3; i++) { const a = R[i], b = R[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2 + 0.06, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); S.box(-0.1, 3.7, 0, 0.2, 8.6, l + 0.06, RED, B, 'kb'); for (const [y, h] of [[0.4, 1.7], [4.5, 0.4], [7.35, 0.3]]) S.box(0.0, y, 0, 0.12, h, l + 0.1, ST, y < 1 ? M.HEWN : CUT, 'k'); for (const y of [1.75, 4.95]) win(S, 0.01, y, 0, l * 0.66, 2.1, { cols: i === 1 ? 2 : 1, rows: 2, frame: DK, trim: ST, lit: (i + y) % 2 < 1 }); S.box(0.1, 7.9, 0, 0.6, 0.4, l + 0.5, DK, 0); } p.frame(0.06);
    door(S, 1.2, z > 0 ? -L + 0.95 : L - 0.95, 0x33261f, { trim: ST }); win(S, 0.02, 4.95, z > 0 ? -L + 0.95 : L - 0.95, 0.85, 2.1, { cols: 1, rows: 2, frame: DK, trim: ST }); stoop(p, z > 0 ? -L + 0.95 : L - 0.95, 1.2, 1.3, 0xb3a78f); S.box(0.15, 7.95, 0, 0.6, 0.45, L * 2, DK, 0, 'k');
    S.quad([0.2, 8.15, L], [0.2, 8.15, -L], [-0.9, 11.4, -L], [-0.9, 11.4, L], SL, M.SHINGLE); S.box(-0.85, 11.45, 0, 0.5, 0.2, L * 2, DK); S.box(0.1, 9.5, z, 1.4, 2.3, 2.2, SL, M.SHINGLE, 'b'); for (const e of [0.52, -0.52]) win(S, 0.81, 8.7, z + e, 0.85, 1.7, { cols: 1, rows: 2, frame: DK, trim: DK, sill: false }); S.box(0.3, 10.7, z, 1.5, 0.2, 2.7, DK); if (gable === 'tri') { S.tri([0.85, 10.8, z + 1.35], [0.85, 10.8, z - 1.35], [0.85, 11.9, z], DK); for (const s of [1, -1]) S.quad([0.95, 10.8, z + s * 1.45], [0.95, 12.0, z], [-1.2, 12.0, z], [-1.2, 10.8, z + s * 1.45], DK, 0, true); } else { lunette(S, 0.85, 10.8, z, 1.3, 1.15, 0x3a3d3f); for (let i = 1; i < 7; i++) { const a = (Math.PI * i) / 7; S.beam([0.88, 10.8, z], [0.88, 10.8 + Math.sin(a) * 1.1, z + Math.cos(a) * 1.25], 0.06, DK); } rib(S, 0.9, 10.8, z, 1.3, 1.15, 0.16, DK); }
  };
}
function clarkTower(k: Kit) {
  const { p, S, L } = front(k, [1323.6, 586.26, 1323.6, 581.2], { h: 7.9, wall: RED, trim: ST, bands: [[4.3, 0.4, ST]] }); S.box(0.02, 1.9, 0, 0.1, 4.6, L * 2, 0xb3a78f, M.HEWN, 'kb'); door(S, 1.2, 1.6, 0x33261f, { trim: ST }); stoop(p, 1.6, 1.2, 1.3, 0xb3a78f); win(S, 0.02, 4.95, 1.6, 0.9, 2.1, { cols: 1, rows: 2, frame: DK, trim: ST }); S.box(0.15, 7.95, 0, 0.6, 0.45, L * 2, DK, 0, 'k'); S.quad([0.2, 8.15, L], [0.2, 8.15, -L], [-0.9, 11.4, -L], [-0.9, 11.4, L], SL, M.SHINGLE);
  const q = k.at(1322.6, 582.4, Math.PI / 4, p.y), D = q.draw, r = 1.95, n = 14; q.block(Array.from({ length: 8 }, (_, i): [number, number] => [Math.cos((i / 8) * 6.283) * r, Math.sin((i / 8) * 6.283) * r]), -0.4, 11); D.cyl(0, 0, -0.5, 4.5, r + 0.06, r, n, 0xb3a78f, M.HEWN); D.cyl(0, 0, 4.5, 8.0, r, r, n, RED, B); for (const y of [4.6, 7.4]) D.cyl(0, 0, y, y + 0.35, r + 0.06, r + 0.06, n, ST, CUT); D.cyl(0, 0, 8.0, 8.5, r + 0.1, r + 0.5, n, DK); D.cyl(0, 0, 8.5, 8.65, r + 0.5, r + 0.2, n, DK); D.cyl(0, 0, 8.65, 10.7, r - 0.05, r - 0.05, n, DK); D.cyl(0, 0, 10.7, 10.95, r + 0.3, r + 0.3, n, DK);
  for (let i = 0; i < 7; i++) { const a = -1.35 + i * 0.45; q.frame(Math.cos(a) * r, 0, -Math.sin(a) * r, a); win(D, 0.0, 8.95, 0, 0.7, 1.6, { cols: 1, rows: 2, frame: 0x3a3d3f, trim: DK, sill: false, lit: i % 3 === 0 }); if (i % 2) for (const y of [1.6, 5.1]) win(D, 0.03, y, 0, 0.95, 2.0, { cols: 1, rows: 2, frame: DK, trim: ST }); } q.frame(); D.ball(0, 10.9, 0, r + 0.12, 1.9, r + 0.12, 14, 0x55595b, M.METAL, 0); D.cyl(0, 0, 12.6, 13.5, 0.12, 0.03, 6, DK);
}

export function lasalleClark(g: Game) {
  group(g, 'ot-lasalle1250foot', 1391, 1642, 260, l1250); group(g, 'ot-lasalle1211', 1432, 1732, 260, l1211);
  houses(1398, 1734, l1214); houses(1399, 1748, l1212); houses(1431, 1683, l1235); houses(1392, 1594, l1258);
  houses(1326, 592, clarkHouse([1326.48, 591.62, 1326.57, 586.28], 'tri', 0.6), clarkHouse([1327.54, 597.56, 1327.58, 592.53], 'shell', 0.6), clarkHouse([1330.54, 603.37, 1329.98, 597.57], 'tri', 0.6), clarkTower);
}
