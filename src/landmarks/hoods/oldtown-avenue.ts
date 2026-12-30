import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { win } from '../exteriors/facade';
import { box, clear, group, SANS, type Kit } from '../exteriors/kit';
import { cloth, front, houses, pane, type Wall } from './oldtown-fronts';
import { letters } from './oldtown-corner';

/** North Avenue from the river to LaSalle Drive and three houses of Wells Street, after street photos of 2022 to 2024 (Mapillary): the two gas stations at Moody Church, the shops at Halsted Street and at Sheffield Avenue. */
const B = M.BRICK, CUT = M.CONCRETE, COAL = 0x232527, WHITE = 0xe9e7e0;
type XZ = [number, number];

/** The station between Clark and LaSalle, 1971: one sweeping roof of white concrete with a green stripe, whose two arms bend down to the ground at the northern tip. */
const ROOF: XZ[] = [[1413.58, 827.29], [1419.16, 839.65], [1434.93, 837.14], [1435.53, 822.64], [1429.6, 809.4], [1423.3, 796.17], [1423.03, 796.29], [1424.44, 799.52], [1425.03, 805.45], [1423.99, 807.18], [1422.4, 808.24], [1420.1, 808.46], [1418.27, 808.18], [1416.24, 806.43], [1414.99, 801.23], [1414.8, 797.85], [1414.0, 797.84]];
function station(k: Kit) {
  k.cast = 90; const p = k.at(1422, 818, 0), S = p.draw, Q = ROOF.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }), lo = 4.75, hi = 5.75, G = 0x1f7a45;
  // The slab in triangles around its broad part, and the two arms beside the round opening.
  const T: [number, number, number][] = [[0, 1, 2], [0, 2, 3], [0, 3, 10], [3, 4, 10], [4, 9, 10], [4, 5, 9], [5, 8, 9], [5, 7, 8], [5, 6, 7], [0, 10, 11], [0, 11, 12], [0, 12, 13], [0, 13, 14], [0, 14, 16], [14, 15, 16]];
  for (const [a, b, d] of T) { const v = (i: number, y: number) => [Q[i][0], y, Q[i][1]], up = (Q[b][0] - Q[a][0]) * (Q[d][1] - Q[a][1]) - (Q[b][1] - Q[a][1]) * (Q[d][0] - Q[a][0]) < 0; if (up) { S.tri(v(a, hi), v(b, hi), v(d, hi), 0xd9d7cf, CUT); S.tri(v(a, lo), v(d, lo), v(b, lo), 0xe0dccd, CUT); } else { S.tri(v(a, hi), v(d, hi), v(b, hi), 0xd9d7cf, CUT); S.tri(v(a, lo), v(b, lo), v(d, lo), 0xe0dccd, CUT); } }
  Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length]; for (const [y0, y1, col] of [[lo, 5.05, WHITE], [5.05, 5.42, G], [5.42, hi, WHITE]] as const) S.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col, 0, true); });
  for (const [x, z, s] of [[1414.4, 797.9, -0.5], [1423.2, 796.3, 0.9]] as const) { const [u, , v] = p.local(x, 0, z), y0 = p.under(u + s * 2.2, v - 4.6), P = [[u, 5.25, v + 1.2], [u + s * 0.3, 5.1, v - 0.6], [u + s * 0.8, 4.3, v - 1.7], [u + s * 1.2, 3.0, v - 2.5], [u + s * 1.6, 1.4, v - 3.3], [u + s * 2.2, y0 - 0.1, v - 4.8]]; S.tube(P, [0.3, 0.38, 0.42, 0.45, 0.52, 0.75], 8, WHITE); p.post(u + s * 1.9, v - 3.9, 0.8, y0, 2.4); }
  for (const [x, z] of [[1418.6, 816.5], [1428.4, 816.5], [1419.4, 829.5], [1431, 829.5]]) { const [u, , v] = p.local(x, 0, z), y = p.under(u, v); S.cyl(u, v, y, lo, 0.17, 0.17, 8, WHITE); S.cyl(u, v, 3.4, lo, 0.2, 0.2, 8, G, 0, false); p.post(u, v, 0.2, y, lo); }
  for (const [x, z, a] of [[1413.72, 816, Math.PI], [1427.0, 803.6, -0.44]] as const) { const [u, , v] = p.local(x, 0, z); p.frame(u, 0, v, a); S.disc(0.12, 5.25, 0, 0.62, 16, 0x7ab648); S.disc(0.14, 5.25, 0, 0.36, 14, 0xf2e34c); p.frame(); }
}
/** The station at North Avenue: a flat roof with a yellow edge over a red line, a low white shop with a yellow band. */
function shell(k: Kit) {
  k.cast = 60; const Y = 0xf0c238, R = 0xc8372c, p = k.at(1428.86, 961.4, 0.02), S = p.draw; S.box(0, 5.0, 0, 10.4, 0.9, 14, 0xe6e2d6, 0); for (const [a, l, d] of [[0, 14, 5.2], [Math.PI, 14, 5.2], [Math.PI / 2, 10.4, 7], [-Math.PI / 2, 10.4, 7]]) { p.frame(Math.cos(a) * d, 0, -Math.sin(a) * d, a); S.box(0.05, 5.1, 0, 0.12, 0.8, l + 0.2, Y, 0); S.box(0.07, 4.62, 0, 0.14, 0.18, l + 0.2, R, 0); letters(p, 'SHELL', 0.13, 5.1, l / 2 - 2.2, 2.6, 0.62, '#c8372c', { font: SANS }); } p.frame();
  for (const z of [3.4, -3.4]) { const y = p.under(0, z); p.box(0, (y + 4.6) / 2, z, 0.75, 4.6 - y, 0.75, 0xdcd8cc, 0, 'tb'); }
  for (const [w, d] of [[[1425.5, 953.16, 1444.07, 952.74], 1], [[1425.28, 943.72, 1425.5, 953.16], 0]] as [Wall, number][]) { const q = front(k, w, { h: 4.0, wall: WHITE, code: 0 }), D = q.S, L = q.L; D.box(0.1, 3.75, 0, 0.3, 0.7, L * 2 + 0.2, 0xdddbd4, 0); D.box(0.16, 2.95, 0, 0.3, 0.62, L * 2, d ? Y : R, 0, 'k'); if (d) { pane(q.p, 1.45, 1.6, 12.4, 2.1, 0x9da2a4, { kind: 'goods', seed: 12, step: 1.5 }); D.box(0.1, 1.2, -5.8, 0.08, 2.4, 1.8, 0x55503f, M.WINDOW, 'k'); } else pane(q.p, 1.6, -2.4, 3.4, 1.8, 0x9da2a4, { kind: 'goods', seed: 14 }); }
}
/** An oil change at the bridge: red panels, three gates, a slim pylon, white letters. */
function jiffy(k: Kit) {
  const R = 0xb02a30, { p, S, L } = front(k, [-418.25, 1036.73, -441.43, 1037.37], { h: 4.4, wall: R, code: 0 }); S.box(0.1, 4.35, 0, 0.4, 0.2, L * 2 + 0.2, 0xd9d6ce, 0); for (const z of [9, 4.4, -0.2]) { S.box(0.04, 1.75, z, 0.08, 3.5, 3.6, 0x2a2b2d, 0, 'kb'); S.box(0.06, 3.1, z, 0.06, 0.7, 3.5, 0x8f9496, M.CORRUGATED, 'k'); }
  S.box(0.25, 2.9, -3.6, 0.9, 6.4, 1.0, 0x7d2026, 0, 'b'); p.block([[0, -4.1], [0.7, -4.1], [0.7, -3.1], [0, -3.1]], -0.4, 6); pane(p, 1.75, -8.8, 2.2, 1.4, 0xe9e7e0, { kind: 'bare', seed: 2 }); S.box(0.06, 1.15, -6.0, 0.06, 2.3, 1.0, 0x55503f, M.WINDOW, 'kb'); letters(p, 'jiffy lube', 0.1, 3.6, -7.9, 4.4, 0.7, '#f3efe6', { font: SANS, weight: 700 });
}
/** 1001: showrooms of white painted brick with black steel windows, a higher block at the corner of the lot and a black front between. */
function white1001(k: Kit) {
  const { p, S, L } = front(k, [-288.01, 1028.03, -319.55, 1028.08], { h: 5.2, wall: WHITE }), K = 0x1f2123; p.frame(); p.box(-5, 7.0, L - 3.9, 10, 4.6, 7.8, WHITE, B, 'b'); S.box(-4.9, 9.4, L - 3.9, 10.4, 0.2, 8.2, K); p.frame(0.06); S.box(0.03, 6.7, L - 3.9, 0.05, 5.4, 7.8, WHITE, B, 'kb');
  const steel = (y: number, z: number, w: number, h: number, c: number, r: number) => { S.box(0.05, y + h / 2, z, 0.06, h, w, 0x39464c, M.WINDOW, 'k'); for (let i = 0; i <= c; i++) S.box(0.09, y + h / 2, z - w / 2 + (w * i) / c, 0.06, h, 0.08, K, 0, 'k'); for (let i = 0; i <= r; i++) S.box(0.09, y + (h * i) / r, z, 0.06, 0.08, w, K, 0, 'k'); };
  steel(5.9, L - 3.7, 4.4, 2.5, 4, 3); S.box(0.2, 5.0, L - 3.9, 0.5, 0.14, 7.9, K); for (const [z, w] of [[L - 4.0, 4.6], [L - 9.9, 3.2], [-L + 2.0, 1.7], [-L + 4.6, 1.7], [-L + 7.2, 1.7]]) { steel(0.5, z, w, 2.9, Math.round(w / 1.1), 3); cloth(p, z - w / 2 - 0.15, z + w / 2 + 0.15, 3.35, 0.8, K, { rise: 0.55, skirt: 0.15 }); }
  letters(p, 'BATH  TILE', 0.5, 5.35, L - 3.9, 4.6, 0.55, '#1f2123', { font: SANS, weight: 500 }); S.box(0.04, 2.55, -2.6, 0.06, 5.5, 11.5, K, 0, 'kb'); steel(0.7, -2.6, 10.6, 3.2, 9, 4);
}
/** The corner of Halsted Street: bands of dark ribbed metal swing round it, further on a frame of grey concrete with wide panes. */
const RIB = 0x55575b;
function halsted(k: Kit) {
  const R: XZ[] = [[180.6, 1019.34], [164.36, 1019.5], [160.95, 1020.24], [158.27, 1022.47], [156.55, 1024.75], [155.58, 1027.57], [155.33, 1031.93], [155.72, 1046.2]], y0 = k.wall(...R[0], ...R[1]).y;
  for (let i = 0; i + 1 < R.length; i++) { const p = k.wall(...R[i], ...R[i + 1], y0), S = p.draw, l = Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]), big = l > 10; p.frame(0.05); S.box(-0.1, 5.3, 0, 0.2, 11, l + 0.05, 0x3a3d40, 0, 'kb'); for (const [y, h] of [[9.3, 2.9], [4.55, 1.9]]) { S.box(0.18, y, 0, 0.45, h, l + 0.12, RIB, M.CORRUGATED); for (let j = 1; j < h / 0.28; j++) S.box(0.42, y - h / 2 + j * 0.28, 0, 0.03, 0.05, l + 0.12, 0x3f4145, 0, 'k'); }
    const n = Math.max(1, Math.round(l / 3.3)); for (let j = 0; j < n; j++) { const z = l / 2 - (l * (j + 0.5)) / n, w = l / n - (big ? 0.7 : 0.25); S.box(0.03, 6.65, z, 0.06, 2.1, w, 0x3f4c53, M.WINDOW, 'k'); if (j % 3 === 2 && big) S.box(0.04, 1.8, z, 0.1, 3.7, w, WHITE, 0, 'kb'); else pane(p, 1.75, z, w, 3.3, COAL, { kind: 'bare', seed: i + j }); } }
  { const q = k.wall(155.33, 1031.93, 155.72, 1046.2, y0); q.frame(0.05); letters(q, 'DESIGN WITHIN REACH', 0.45, 11.2, 0, 13.4, 0.85, '#d9dadb', { font: SANS, weight: 600 }); const c = k.wall(158.27, 1022.47, 156.55, 1024.75, y0); c.box(0.6, 9.6, 0, 0.5, 2.6, 2.6, 0xc22f2f, 0); }
  const h = k.wall(155.72, 1046.2, 156.82, 1086.53, y0), S = h.draw, L = 20.17, n = 6, u = (L * 2) / n, F = 0x5a5d61; h.frame(0.05); S.box(-0.05, 5.1, 0, 0.1, 10.8, L * 2, 0x34373a, 0, 'kb'); for (let i = 0; i <= n; i++) S.box(0.2, 5.1, L - u * i + (i ? (i === n ? 0.35 : 0) : -0.35), 0.45, 10.8, 0.7, F, CUT, 'b'); for (const [y, t] of [[10.2, 0.8], [5.05, 0.5], [3.95, 0.25]]) S.box(0.18, y, 0, 0.42, t, L * 2, F, CUT, 'k');
  const N: [string, string][] = [['JOYBIRD', '#1f9aa8'], ["CARTER'S", '#2b57a8'], ['', ''], ['HAY', '#2a2c2e'], ['', ''], ['', '']]; for (let i = 0; i < n; i++) { const z = L - u * (i + 0.5); S.box(0.03, 7.6, z, 0.06, 3.6, u - 1.6, 0x47555d, M.WINDOW, 'k'); S.box(0.08, 7.6, z, 0.04, 3.6, 0.08, COAL, 0, 'k'); S.box(0.1, 4.45, z, 0.14, 0.75, u - 0.7, WHITE, 0, 'k'); if (N[i][0]) letters(h, N[i][0], 0.2, 4.45, z, 3.6, 0.6, N[i][1], { font: SANS }); pane(h, 1.95, z - 0.6, u - 2.1, 3.3, WHITE, { kind: i % 2 ? 'goods' : 'bare', seed: i + 40, rows: 4, step: 2 }); S.box(0.06, 1.3, z + u / 2 - 1.05, 0.08, 2.6, 1.1, 0x55503f, M.WINDOW, 'kb'); }
}
function vet(k: Kit) { // the plain metal wall on North Avenue and a frame of grey concrete with the animal hospital
  const { p, S, L } = front(k, [196.95, 1019.18, 180.6, 1019.34], { h: 10.6, wall: 0x505358, code: M.CORRUGATED }); S.box(0.05, 1.1, L - 1.6, 0.06, 2.2, 1.0, 0xd9d6ce, 0, 'kb'); S.box(0.1, 5.2, -4.2, 0.25, 10.8, 7.8, 0x4a4c50, CUT, 'kb'); S.box(0.24, 7.2, -4.4, 0.06, 2.8, 6.2, 0x3f4c53, M.WINDOW, 'k'); S.box(0.04, 7.0, 0.7, 0.06, 3.2, 1.5, 0x2c3236, M.WINDOW, 'k'); S.box(0.26, 4.6, -4.2, 0.1, 0.8, 7.6, 0x3a3c40, 0, 'k'); letters(p, 'VETERINARY EMERGENCY', 0.33, 4.6, -4.4, 6.8, 0.5, '#e6e4de', { font: SANS }); pane(p, 1.7, -4.2, 6.4, 3.2, COAL, { x: 0.25, kind: 'bare', seed: 3 }); for (const e of [0.6, -0.6]) S.box(0.36, 1.35, -4.2 + e, 0.04, 2.5, 1.0, 0xb8342b, 0, 'kb');
}
/** 1400 N Wells, as painted in 2023: sky blue over a band of black and white waves over pink, a black corner with a bay window, a low fence of pink pickets. */
function blue1400(k: Kit) {
  const BL = 0x67a3d2, PK = 0xcf6480, W: [Wall, number][] = [[[1235.01, 1364.63, 1263.22, 1363.94], 1], [[1263.22, 1363.94, 1264.9, 1362.74], 2], [[1264.9, 1362.74, 1264.79, 1357.25], 0]], y0 = k.wall(...W[0][0]).y;
  for (const [w, e] of W) {
    const { p, S, L } = front(k, w, { h: 7.5, wall: BL }, y0); S.box(0.02, 1.0, 0, 0.06, 2.4, L * 2, PK, B, 'kb'); S.box(0.0, 7.6, 0, 0.3, 0.24, L * 2, 0x5a8fba, B);
    p.board(L * 2, 1.6, (c, X, Y) => { box(c, 0, 0, X, Y, '#1d1e20'); c.strokeStyle = '#ece9e0'; c.lineWidth = Y * 0.09; for (let j = -1; j < 5; j++) { c.beginPath(); for (let i = 0; i <= 60; i++) { const t = (X * i) / 60; c[i ? 'lineTo' : 'moveTo'](t, Y * (j * 0.3 + 0.1) + Math.sin(t / (Y * 0.34) + j * 1.7) * Y * 0.16); } c.stroke(); } }, 0.04, 3.0, 0, { on: true, key: `waves${e}` });
    if (e === 1) { p.board(17, 5.2, (c, X, Y) => { box(c, 0, 0, X, Y, '#dfe9ec'); const C = ['#7cc0c8', '#e8c24a', '#e98a4a', '#8fbf7a', '#cf6480', '#67a3d2']; for (let i = 0; i < 26; i++) { const x = (X * ((i * 37) % 100)) / 100, y = (Y * ((i * 53) % 90)) / 90, r = Y * (0.12 + (i % 4) * 0.05); c.fillStyle = C[i % 6]; c.beginPath(); c.ellipse(x, y, r * 1.5, r, i, 0, 7); c.fill(); c.strokeStyle = '#2b2d30'; c.lineWidth = 2; c.stroke(); } }, 0.05, 4.7, L - 8.8, { on: true, key: 'wall1400' }); for (const z of [-3, -7.5]) win(S, 0.05, 4.6, z, 1.1, 1.8, { cols: 1, rows: 2, frame: COAL, trim: COAL }); pane(p, 1.6, -L + 3.2, 4.0, 2.3, COAL, { kind: 'bar', seed: 4 }); }
    if (e === 2) { p.box(0.35, 5.6, 0, 1.2, 2.2, 2.6, COAL, 0); S.box(0.98, 5.6, 0, 0.04, 1.7, 2.1, 0x3f4c53, M.WINDOW, 'k'); S.box(0.06, 1.3, 0, 0.08, 2.7, 1.2, 0x55503f, M.WINDOW, 'kb'); }
    if (e === 0) { S.box(0.06, 1.7, 0.6, 0.08, 3.6, 3.2, COAL, 0, 'kb'); pane(p, 1.4, 0.6, 2.8, 2.2, COAL, { x: 0.11, kind: 'bar', seed: 6 }); letters(p, "WINNIE'S", 0.14, 3.0, 0.6, 2.6, 0.5, '#ece9e0', {}); S.box(0.06, 1.15, -1.9, 0.08, 2.3, 1.0, 0xd87a92, 0, 'kb'); S.box(0.06, 5.4, 0.3, 0.06, 2.0, 0.9, 0x3a5a78, 0, 'k'); p.frame(); const f = 2.3; for (let i = 0; i < 12; i++) { const z = 2.7 - i * 0.48; S.box(f, p.under(f, z) + 0.45, z, 0.06, 0.8, 0.34, PK, 0, 'b'); } S.box(f, 1.0, 0.05, 0.1, 0.08, 5.8, 0x3fa3a0); p.fence(f, 2.9, f, -2.8, 0, 1); }
  }
}
/** 1448 and 1450, a rib house: beside a low front of dark slate a gable of glass in a frame of blue-black timber, a grey cloth roof over the way to the door. */
export function ribs(k: Kit) {
  const SL = 0x4b5057, T = 0x2c3440, { p, S, L } = front(k, [1260.59, 1215.17, 1260.34, 1207.86], { h: 6.9, wall: SL, code: CUT }); S.box(0.03, 6.95, 0, 0.4, 0.14, L * 2, 0x33373c); win(S, 0.04, 5.4, 1.4, 2.2, 0.8, { cols: 1, rows: 1, frame: 0x6a4a34, trim: SL, sill: false, lit: true }); pane(p, 1.7, 1.3, 4.2, 2.6, COAL, { kind: 'bar', seed: 8, rows: 4 }); S.box(0.05, 1.2, -2.4, 0.06, 2.4, 1.0, 0x1c1e20, 0, 'kb');
  const q = k.wall(1261.28, 1205.73, 1261.02, 1199.47, p.y), D = q.draw, m = 3.13, e = 8.1, t = 10.0; q.frame(0.06); D.box(-0.05, 3.9, 0, 0.12, 8.4, m * 2, T, 0, 'kb'); for (const [z, w, c] of [[0.9, 3.4, 1], [-2.1, 1.6, 0]]) { D.box(0.03, 5.4, z, 0.05, 2.6, w, 0x46545c, M.WINDOW, 'k'); for (let i = 1; i < (c ? 6 : 3); i++) D.box(0.06, 4.1 + (2.6 * i) / (c ? 6 : 3), z, 0.05, 0.05, w, T, 0, 'k'); D.box(0.03, 7.35, z, 0.05, 0.7, w, 0x46545c, M.WINDOW, 'k'); D.box(0.03, 3.6, z, 0.05, 0.45, w, 0x46545c, M.WINDOW, 'k'); pane(q, 1.65, z, w, 2.6, COAL, { kind: 'table', seed: 9, rows: 3 }); }
  for (const z of [m - 0.15, -1.0, -m + 0.15]) D.box(0.1, 3.9, z, 0.2, 8.4, 0.3, T, 0, 'b'); D.tri([0.0, e, m], [0.0, e, -m], [0.0, t, 0], 0x5a6a70, M.WINDOW); for (const s of [1, -1]) { D.beam([0.08, e, s * (m + 0.2)], [0.08, t + 0.05, 0], 0.26, T); D.beam([0.08, e, s * 0.1], [0.08, e + 1.0, s * 1.4], 0.16, T); D.quad([0.3, e - 0.05, s * (m + 0.25)], [0.3, t + 0.15, 0], [-8, t + 0.15, 0], [-8, e - 0.05, s * (m + 0.25)], 0x3a3d42, M.SHINGLE, true); } D.beam([0.08, e, m], [0.08, e, -m], 0.24, T); D.beam([0.08, e, 0], [0.08, t, 0], 0.16, T); D.quad([-8, e, m], [-8, t, 0], [-8, e, -m], [-8, e, -m], T, 0, true);
  // The cloth over the walk to the door.
  q.frame(); const C = 0x6c7278, a = -0.2, b = -3.0, x = 3.2, U = q.thin; U.quad([0.1, 2.7, a], [x, 2.7, a], [x, 3.35, (a + b) / 2], [0.1, 3.35, (a + b) / 2], C, M.FABRIC); U.quad([0.1, 3.35, (a + b) / 2], [x, 3.35, (a + b) / 2], [x, 2.7, b], [0.1, 2.7, b], C, M.FABRIC); for (const z of [a, b]) { U.quad([0.1, 2.3, z], [x, 2.3, z], [x, 2.7, z], [0.1, 2.7, z], C, M.FABRIC); const y = q.under(x - 0.1, z); D.cyl(x - 0.1, z, y, 2.7, 0.04, 0.04, 6, 0xc9ccce); q.post(x - 0.1, z, 0.05, y, 2.7); } U.tri([x, 2.3, a], [x, 2.3, b], [x, 3.35, (a + b) / 2], C, M.FABRIC); letters(q, 'FIREPLACE INN', x + 0.04, 2.55, (a + b) / 2, 2.5, 0.34, '#e9e6de', { font: SANS });
}
/** Names and an entrance on 1550: letters of silver over the shop. */
function updown(k: Kit) { const q = k.wall(1257.5, 1047, 1257.4, 1038.9); letters(q, 'UP DOWN CIGAR', 1.56, 4.35, -0.2, 7.3, 0.8, '#eceeea', { font: SANS, weight: 900 }); }
/** The shop of 403 and the one of 407: dark boards over brown wood. */
function wax403(k: Kit) { const { p, S, L } = front(k, [926.4, 1001.74, 921.36, 1001.85], { h: 3.9, wall: 0x7a4a32, code: M.BOARDS }); S.box(0.12, 3.55, 0, 0.3, 0.75, L * 2, COAL, 0, 'k'); letters(p, 'EUROPEAN WAX CENTER', 0.29, 3.55, 0, L * 2 - 0.4, 0.42, '#c9b48a', {}); pane(p, 1.7, 1.0, 2.4, 2.2, 0x8a5636, { kind: 'bare', seed: 5 }); S.box(0.06, 1.2, -1.2, 0.08, 2.4, 1.1, 0x55503f, M.WINDOW, 'kb'); }

export function avenue(g: Game) {
  clear(g, 1424, 818, 13, { buildings: true, trees: false, posts: true }); clear(g, 1428.8, 961.4, 4, { buildings: true, trees: false, posts: true });
  group(g, 'ot-station', 1422, 816, 420, station); group(g, 'ot-shell', 1430, 956, 300, shell);
  houses(-430, 1037, jiffy); houses(-303, 1028, white1001); houses(170, 1026, halsted); houses(189, 1019, vet); houses(1262, 1360, blue1400); houses(1261, 1206, ribs); houses(1258, 1043, updown); houses(924, 1002, wax403);
}
