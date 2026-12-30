import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { mine, volume, win } from '../exteriors/facade';
import type { Draw, Kit } from '../exteriors/kit';
import { flat, inset, type XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';

/** Where Ashland and North Avenue meet the expressway: the loft with the painted walls and the tank on its roof, and two showrooms of grey metal and glass. After photographs. */
const B = M.BRICK, CUT = M.CONCRETE, ALL: XZ[] = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const wall = (S: Shape, l: number, y0: number, y1: number, c: number, code: number = B, x = 0, z = 0) => S.quad([x, y0, z + l / 2], [x, y0, z - l / 2], [x, y1, z - l / 2], [x, y1, z + l / 2], c, code);

/* ---- The painted loft, 1735 N Ashland ---- */
export const LOFT: XZ[] = [[-1459.31, 692.5], [-1458.69, 722.92], [-1435.76, 722.45], [-1436.37, 692.04]];
/** People shoulder to shoulder before bands of colour, each in one flat tint: an own picture, like the ones that change on these walls every few years. */
const crowd = (seed: number): Draw => (c, W, H) => {
  const C = ['#b3258f', '#2f6fc4', '#e8b52c', '#23a38f', '#5b2f91', '#e2553a', '#8fbf3a', '#1f3f7a', '#f08fb0'], n = 13; for (let i = 0; i < n; i++) { c.fillStyle = C[Math.floor(rnd(i * 3 + seed) * C.length)]; c.fillRect((W * i) / n, 0, W / n + 1, H); if (rnd(i + seed * 5) > 0.5) { c.fillStyle = C[Math.floor(rnd(i * 7 + seed) * C.length)]; for (let y = 0; y < 7; y++) c.fillRect((W * (i + 0.3)) / n, H * (0.04 + y * 0.14), (W / n) * 0.4, H * 0.07); } }
  for (let i = 0; i < 6; i++) { const x = W * (0.08 + i * 0.168 + rnd(i + seed) * 0.02), s = H * (0.24 + rnd(i * 5 + seed) * 0.1), y = H * 0.94 - s * 1.55, body = C[(i * 4 + seed) % C.length], skin = ['#5a3324', '#8c5638', '#c98f66', '#3f2620', '#a86c48', '#e0b28a'][(i + seed) % 6]; c.fillStyle = body; c.beginPath(); c.ellipse(x, H * 1.03, s * 0.95, s * 0.95, 0, Math.PI, 0); c.fill(); c.fillStyle = skin; c.fillRect(x - s * 0.15, y + s * 0.3, s * 0.3, s * 0.5); c.beginPath(); c.ellipse(x, y, s * 0.35, s * 0.46, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = C[(i * 2 + 1 + seed) % C.length]; c.beginPath(); c.ellipse(x, y - s * 0.16, s * 0.4, s * 0.38, 0, Math.PI, 0); c.fill(); if (i % 2) c.fillRect(x, y - s * 0.2, s * 0.56, s * 0.08); c.globalAlpha = 0.25; c.fillStyle = '#1a1030'; c.beginPath(); c.ellipse(x + s * 0.12, y + s * 0.04, s * 0.23, s * 0.42, 0, -Math.PI / 2, Math.PI / 2); c.fill(); c.globalAlpha = 1; }
};
export function paintedLoft(k: Kit) {
  const PINK = 0xb07662, STONE = 0xd8cdb8, FRAME = 0x55585c, H = 18.6, F = [0.9, 5.4, 9.8, 14.1];
  house(k, { ring: LOFT, y: 4.7, h: H, wall: PINK, side: PINK, to: ALL, parapet: 0.9, coping: STONE }, (S, l, i, p) => {
    wall(S, l, -1, H, PINK); if (i === 0) {
      const s = (l - 0.8) / 5; for (let j = 0; j < 5; j++) { const z = l / 2 - 0.4 - s * (j + 0.5); F.forEach((y, f) => { if (!f && j === 2) { win(S, 0.02, 0.05, z, 2.4, 3, { cols: 2, rows: 2, frame: FRAME, sill: false, lit: true, trim: STONE }); S.box(0.7, 3.4, z, 1.4, 0.18, 3.4, 0x3a3d40); return; } S.box(0.06, y - 0.14, z, 0.18, 0.26, s - 1.4, STONE, CUT, 'k'); S.quad([0.02, y, z + (s - 1.5) / 2], [0.02, y, z - (s - 1.5) / 2], [0.02, y + 2.9, z - (s - 1.5) / 2], [0.02, y + 2.9, z + (s - 1.5) / 2], 0x5c6a74, rnd(j + f * 3) > 0.5 ? M.WINDOW : M.GLASS); for (let e = 0; e <= 6; e++) { const u = z - (s - 1.5) / 2 + ((s - 1.5) * e) / 6, t = e % 2 ? 0.03 : 0.07; S.quad([0.05, y, u + t], [0.05, y, u - t], [0.05, y + 2.9, u - t], [0.05, y + 2.9, u + t], FRAME); } S.quad([0.055, y + 1.8, z + s / 2 - 0.75], [0.055, y + 1.8, z - s / 2 + 0.75], [0.055, y + 1.92, z - s / 2 + 0.75], [0.055, y + 1.92, z + s / 2 - 0.75], FRAME); }); }
      for (let j = 0; j <= 5; j++) { const z = l / 2 - 0.4 - s * j; S.box(0.14, 8.2, z, 0.28, 18.4, 0.9, PINK, B, 'kb'); S.box(0.16, 17.5, z, 0.36, 0.22, 1, STONE, CUT, 'k'); } for (let j = 0; j < 22; j++) S.box(0.09, 17.9, -l / 2 + (l * (j + 0.5)) / 22, 0.18, 0.2, 0.4, STONE, CUT, 'k'); return;
    }
    S.box(0.05, 10.9, 0, 0.1, 12.6, l - 0.5, 0x26232c, 0, 'k'); p.board(l - 0.9, 12.2, crowd(i * 4), 0.12, 10.9, 0, { on: true, px: 22 });
  });
  // Stair tower at the back with the tank on it, painted like the flag of the city.
  const p = k.at(-1440.2, 696.6, 0.0202, 4.7), S = p.draw, R: XZ[] = [[-3, -3], [-3, 3], [3, 3], [3, -3]]; volume(p, R, H - 1, 24.6, 0xb98a72, B, { roof: 0x8f897e, parapet: 0.4 }); for (const [z, w] of [[0, 4.6]]) S.quad([-3.05, 19.6, z - w / 2], [-3.05, 19.6, z + w / 2], [-3.05, 23.8, z + w / 2], [-3.05, 23.8, z - w / 2], 0xa87a62, B);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, b = ((i + 1) / 8) * Math.PI * 2, q = (t: number, y: number) => [Math.cos(t) * 2.9, y, Math.sin(t) * 2.9]; S.beam(q(a, 24.6), q(a, 25.7), 0.05, 0x2b2f31); S.beam(q(a, 25.7), q(b, 25.7), 0.05, 0x2b2f31); } const y0 = 25, r = 1.95, rows: [number, number][] = [[0, 0xe9e8e2], [0.75, 0x7fc0de], [1.55, 0xe9e8e2], [3.05, 0x7fc0de], [3.85, 0xe9e8e2], [4.6, 0]];
  S.cyl(0, 0, 24.3, y0, 1.4, 1.4, 8, 0x5a4a40); rows.slice(0, 5).forEach(([a, c], i) => S.cyl(0, 0, y0 + a, y0 + rows[i + 1][0], r, r, 16, c, 0, false)); S.cyl(0, 0, y0 + 4.6, y0 + 5.7, r + 0.15, 0.08, 16, 0x5a5d5f); S.beam([0, y0 + 5.6, 0], [0, y0 + 6.3, 0], 0.08, 0x3a3d3f);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), m = r + 0.05, y = y0 + 2.3, at = (e: number, q: number) => [c * m - s * Math.sin(e) * q, y + Math.cos(e) * q, s * m + c * Math.sin(e) * q]; for (let j = 0; j < 6; j++) { const e = (j / 6) * Math.PI * 2, d = Math.PI / 6; S.quad([c * m, y, s * m], at(e - d, 0.2), at(e, 0.48), at(e + d, 0.2), 0xc0392f, 0, true); } }
}

/** A band of glass with slanted ends in a wall of panels: z from a to b at its foot, moved by `ta` and `tb` at the top. */
function slot(S: Shape, a: number, b: number, y0: number, y1: number, ta: number, tb: number, x = 0.03) {
  S.quad([x, y0, b], [x, y0, a], [x, y1, a + ta], [x, y1, b + tb], 0x74909a, M.WINDOW); const n = Math.max(2, Math.round((b - a) / 1.7)); for (let i = 1; i < n; i++) { const z = a + ((b - a) * i) / n, lo = z < a + ta ? y0 + ((y1 - y0) * (z - a)) / ta : z > b ? y1 : y0, hi = ta < 0 || z > a + ta ? (z > b + tb ? y0 + ((y1 - y0) * (b - z)) / -tb : y1) : lo; if (hi - lo > 0.2) S.quad([x + 0.03, Math.min(lo, y0), z + 0.04], [x + 0.03, Math.min(lo, y0), z - 0.04], [x + 0.03, hi, z - 0.04], [x + 0.03, hi, z + 0.04], 0xd4d8d8); }
  for (const [p, q] of [[[a, y0], [b, y0]], [[a + ta, y1], [b + tb, y1]], [[a, y0], [a + ta, y1]], [[b, y0], [b + tb, y1]]]) S.beam([x + 0.02, p[1], p[0]], [x + 0.02, q[1], q[0]], 0.14, 0xe2e4e3);
}
const seams = (S: Shape, l: number, y0: number, y1: number, step: number, c: number, x = 0.012) => { for (let y = y0 + step; y < y1 - 0.1; y += step) S.quad([x, y - 0.02, l / 2], [x, y - 0.02, -l / 2], [x, y + 0.02, -l / 2], [x, y + 0.02, l / 2], c); };

/** Bars of a wide pane. */
const bars = (S: Shape, a: number, b: number, y0: number, y1: number) => { const n = Math.max(1, Math.round((b - a) / 2.2)); for (let i = 0; i <= n; i++) S.box(0.1, (y0 + y1) / 2, a + ((b - a) * i) / n, 0.08, y1 - y0, 0.12, 0x2b2e31, 0, 'ktb'); };
/** Showroom south of North Avenue: a box of fine grey slats with bands of glass whose ends are cut aslant. */
export const SLATS: XZ[] = [[-1356.48, 1048.25], [-1355.07, 1082.81], [-1288.32, 1081.83], [-1307.43, 1047.69]];
export function slats(k: Kit) {
  const GREY = 0xa3a5a4, SEAM = 0x7a7e7d, H = 17.6; house(k, { ring: SLATS, y: 4.75, h: H, wall: GREY, side: GREY, code: 0, to: ALL.concat([[0.87, -0.5]]), parapet: 0.8, coping: 0xb9bbba }, (S, l, i) => {
    wall(S, l, -1, H, GREY, 0); seams(S, l, 3.4, H, 0.55, SEAM); const L = l / 2; if (i === 1) { for (const z of [-20, 0, 20]) slot(S, z - 5, z + 5, 7, 9.4, 0, 0); return; } if (i === 0) { slot(S, -9, 6, 7, 10.6, 1.5, -1.5); slot(S, -L + 9, L - 1, 0.2, 3.1, 0, 0); bars(S, -L + 9, L - 1, 0.2, 3.1); S.box(0.5, 3.3, 4, 1, 0.2, l - 9, 0xb9bbba); S.box(0.06, 1.15, -L + 4, 0.1, 2.5, 3.6, 0x5d6162, 0, 'k'); return; } // glass of the showroom goes round the corner, a gate at the back
    slot(S, -L * 0.2, L - 0.3, 0.2, 3, 0, 0); slot(S, -L * 0.62, L - 0.2, 6.6, 10.8, 1.3, 0); slot(S, L * 0.22, L * 0.83, 12, 15, 0, -1.6); slot(S, -L + 0.2, -L * 0.36, 11.9, 14.6, 0, -1.4); slot(S, -L * 0.8, -L * 0.08, 16, H - 0.1, 0.6, -0.8); S.box(0.5, 3.3, L * 0.4, 1, 0.2, L * 1.1, 0xb9bbba);
  });
}

/** Showroom north of it: a round hall of glass under a broad disc of concrete, a long house of silver plates behind, a wall of concrete that stands up between them. */
export const SILVER: XZ[] = [[-1367.34, 922.04], [-1366.05, 1002.58], [-1364.45, 1002.6], [-1364.36, 1016.03], [-1353.45, 1014.17], [-1342.03, 1007.72], [-1338.78, 1004.83], [-1335.37, 1000.07], [-1339.8, 989.53], [-1329.57, 985.13], [-1360.08, 918.82]];
export function silver(k: Kit) {
  const PLATE = 0xc3c7c8, SEAM = 0x9da2a4, STONE = 0xb7b0a2, MAIN: XZ[] = [SILVER[0], SILVER[1], [-1345.5, 992], SILVER[9], SILVER[10]], ROUND: XZ[] = [[-1364.5, 1001.8], ...SILVER.slice(3, 8), [-1340.2, 990]];
  house(k, { ring: MAIN, y: 5.1, h: 13, wall: PLATE, side: PLATE, code: 0, to: ALL.concat([[0.9, -0.4], [0.4, 0.9]]), parapet: 0.8, coping: 0xd3d6d6 }, (S, l, i) => {
    wall(S, l, -1, 13, PLATE, 0); seams(S, l, 0, 13, 0.9, SEAM); const L = l / 2; if (l < 14) { slot(S, -L + 1.2, L - 1.2, 4.6, 11.4, 0, 0); return; }
    if (i === 3) { slot(S, L - 14, L - 1.4, 3.8, 11.6, 0, 0); slot(S, -L + 13, L - 17, 7.4, 10.8, 0, 0); slot(S, -L + 13, L - 17, 3, 5.4, 0, 0); S.quad([0.4, 2, -L + 9.4], [0.4, 2, -L + 7.6], [0.4, 14.2, -L + 5.8], [0.4, 14.2, -L + 8.2], 0xa9afb1, 0, true); slot(S, -L + 0.4, -L + 7, 2, 11, 0, 0); return; }
    slot(S, -L + 3, L - 3, 7.4, 10.4, 0, 0); if (i !== 2) for (const z of [-0.6, -0.2, 0.2, 0.6]) { slot(S, z * L - 3.4, z * L + 3.4, 0.25, 3.35, 0, 0); bars(S, z * L - 3.4, z * L + 3.4, 0.25, 3.35); }
  });
  const p = k.at(-1351, 1003, 0, 5.1), S = p.draw, R = mine(p, ROUND), O = inset(R, -3.2); p.block(R, -1, 7); for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); S.box(0.05, -0.3, 0, 0.1, 0.8, l, 0x3a3d40, 0, 'k'); slot(S, -l / 2 + 0.05, l / 2 - 0.05, 0.1, 6.2, 0, 0); S.quad([0.07, 3.1, l / 2], [0.07, 3.1, -l / 2], [0.07, 3.25, -l / 2], [0.07, 3.25, l / 2], 0x3a3d40); S.cyl(1.9, l / 2, -0.3, 6.2, 0.16, 0.16, 8, 0x2b2e31); }
  p.frame(); flat(S, O, 7, STONE, CUT); for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length], c = R[i], d = R[(i + 1) % O.length]; S.quad([a[0], 6.45, a[1]], [b[0], 6.45, b[1]], [b[0], 7, b[1]], [a[0], 7, a[1]], STONE, CUT, true); S.quad([a[0], 6.45, a[1]], [b[0], 6.45, b[1]], [d[0], 6.1, d[1]], [c[0], 6.1, c[1]], 0xa39c8e, CUT, true); }
  // The concrete wall between them, and the dark slab at the street.
  const q = k.at(-1341.5, 991.2, 0.42, 5.1); q.box(0, 7, 0, 9, 15.6, 0.9, STONE, CUT); const t = k.at(-1366.6, 1012.5, 0, 5.1); t.box(0.35, 5.4, 1.9, 0.5, 12, 2.4, 0x23272d);
}
