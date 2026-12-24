import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { cornice, win, type Win } from '../exteriors/facade';
import { SERIF, write, type Kit, type Place } from '../exteriors/kit';
import { roofed, type XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';

/** Other houses of West Town that stand in photographs, drawn whole on their mapped outlines. +x points out of a wall, z runs to the reader's left. */
const B = M.BRICK, CUT = M.CONCRETE, DARK = 0x26292b, ALL: XZ[] = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const wall = (S: Shape, l: number, y0: number, y1: number, c: number, code: number = B, x = 0, z = 0) => S.quad([x, y0, z + l / 2], [x, y0, z - l / 2], [x, y1, z - l / 2], [x, y1, z + l / 2], c, code);
const band = (S: Shape, l: number, y: number, h: number, d: number, c: number, code: number = CUT, z = 0) => S.box(d / 2, y + h / 2, z, d, h, l + d * 2, c, code, 'k');
const letters = (p: Place, t: string, x: number, y: number, z: number, w: number, h: number, c: string, font = SERIF) => p.board(w, h, (q, W, H) => { q.clearRect(0, 0, W, H); write(q, t, W / 2, H / 2, W * 0.98, H * 0.9, c, { font, weight: 700 }); }, x, y, z, { on: true, cut: true, px: 60 });
const pane = (S: Shape, x: number, y: number, z: number, w: number, h: number, seed: number, o: Win = {}) => { win(S, x, y, z, w, h, { cols: w > 1.7 ? 2 : 1, rows: 2, frame: DARK, lit: rnd(seed) > 0.55, ...o }); if (rnd(seed * 3 + 1) > 0.62) S.quad([x + 0.035, y + h * 0.6, z + w / 2 - 0.06], [x + 0.035, y + h * 0.6, z - w / 2 + 0.06], [x + 0.035, y + h - 0.05, z - w / 2 + 0.06], [x + 0.035, y + h - 0.05, z + w / 2 - 0.06], 0xd6d0bc); };
/** Segment of an arch over a window or a door: `r` half its width, `up` how high it rises over y. */
function hoop(S: Shape, x: number, y: number, z: number, r: number, up: number, t: number, d: number, color: number, code: number = B, n = 12) { const P = (i: number, k: number, u: number) => { const a = (Math.PI * i) / n; return [u, y + Math.sin(a) * (up + k), z + Math.cos(a) * (r + k)]; }; for (let i = 0; i < n; i++) { S.quad(P(i, 0, x + d), P(i, t, x + d), P(i + 1, t, x + d), P(i + 1, 0, x + d), color, code, true); S.quad(P(i, t, x + d), P(i, t, x), P(i + 1, t, x), P(i + 1, t, x + d), color, code, true); } }

/* ---- Northwestern University Settlement House, 1400 W Augusta ---- */
export const SETTLEMENT: XZ[] = [[-1087.87, 2197.26], [-1087.04, 2233.09], [-1072.22, 2232.75], [-1072.33, 2228.19], [-1048.59, 2227.64], [-1049.3, 2196.96], [-1070.11, 2197.28], [-1072.77, 2197.5], [-1072.75, 2198.59], [-1078.09, 2198.71], [-1078.12, 2197.04]];
/** 1901, by Pond and Pond: orange brick, tall windows with stone posts below, lozenges of pale brick around the top storey, a stepped gable in the middle and
 *  a deep white vault on two piers before the door. The plainer brown part at its left holds the hall. */
export function settlement(k: Kit) {
  const ORANGE = 0xb05f43, DEEP = 0x8a4a38, PALE = 0xc58a63, STONE = 0xd2c8b1, WHITE = 0xeceadf, H = 13.2, BROWN = 0x8a5c48;
  house(k, { ring: SETTLEMENT, y: 5.35, h: H, wall: ORANGE, side: BROWN, to: ALL, parapet: 0.6, coping: 0x35322f }, (S, l, i, p) => {
    if (i < 2 || i > 5) { // the hall
      wall(S, l, -1, 4.2, 0xb8afa0, CUT, 0.05); wall(S, l, 4.2, H, BROWN); band(S, l, H - 0.3, 0.3, 0.12, STONE); if (l < 8) return; const n = Math.floor(l / 3.6); for (const y of [5.4, 9.2]) for (let j = 0; j < n; j++) pane(S, 0.02, y, -l / 2 + (l * (j + 0.5)) / n, 2.2, 2, j + y, { trim: STONE, cols: 2, rows: 2, frame: 0x3f5a50 });
      if (i === 1) { S.box(0.1, 1.2, 4.6, 0.2, 3, 2.4, 0x3f4a45); win(S, 0.21, 0.1, 4.6, 1.9, 2.4, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true }); S.box(0.7, 3, 4.6, 1.4, 0.16, 3, 0x3f4a45); } return;
    }
    wall(S, l, -1, H, ORANGE); wall(S, l, -1, 0.7, DEEP, B, 0.1); band(S, l, 9.15, 0.14, 0.12, DEEP, 0); band(S, l, 9.65, 0.2, 0.3, 0x4a3029, 0); for (let j = 0, m = Math.round(l / 0.42); j < m; j++) S.box(0.13, 9.45, -l / 2 + (l * (j + 0.5)) / m, 0.24, 0.26, 0.2, DEEP, 0, 'k');
    band(S, l, H - 0.35, 0.35, 0.6, 0x33302d, 0); if (l < 6) return;
    // Lozenges of pale brick between the windows of the top storey.
    const net = Math.round(l / 1.05), y0 = 9.95, y1 = 12.7; for (let j = 0; j < net; j++) { const z = -l / 2 + (l * j) / net, w = l / net, t = 0.05; for (const [a, b] of [[y0, y1], [y1, y0]]) S.quad([0.02, a - t, z], [0.02, a + t, z], [0.02, b + t, z + w * 1.0], [0.02, b - t, z + w * 1.0], PALE, 0, true); }
    const front = i === 3, xs = front ? [9.9, 6.7, -6.7, -9.9] : Array.from({ length: Math.floor(l / 3.4) }, (_, j) => -l / 2 + (l * (j + 0.5)) / Math.floor(l / 3.4));
    xs.forEach((z, j) => {
      // Four tall lights between posts of stone, wide and narrow windows over them, small ones on top.
      for (const e of [-1.05, -0.35, 0.35, 1.05]) win(S, 0.02, 1.4, z + e, 0.56, 2.9, { cols: 1, rows: 3, frame: DARK, sill: false, lit: (j + e) % 2 > 0 }); for (const e of [-1.4, -0.7, 0, 0.7, 1.4]) S.box(0.06, 2.85, z + e, 0.16, 3, 0.13, STONE, CUT, 'k'); S.box(0.1, 1.28, z, 0.24, 0.24, 3.1, STONE, CUT, 'k');
      if (j % 2 === 0) pane(S, 0.02, 6.1, z, 2, 1.9, j + 3, { trim: STONE, cols: 3, rows: 2 }); else { pane(S, 0.02, 6.1, z, 0.95, 1.9, j + 5, { trim: STONE }); hoop(S, 0, 7.95, z, 0.5, 0.25, 0.24, 0.06, DEEP); }
      S.box(0.03, 11.2, z, 0.05, 1.9, 1.5, ORANGE, B, 'k'); pane(S, 0.05, 10.5, z, 1.15, 1.45, j + 8, { trim: STONE, frame: 0x3b4a44 });
    });
    if (!front) return;
    // Middle: a flat bay that ends in a stepped and curved gable, over the porch.
    const g: [number, number][] = [[4.4, H - 0.6], [4.4, H + 0.35], [3.5, H + 0.5], [3.3, H + 1.05], [2.3, H + 1.2], [2.1, H + 1.7], [1.3, H + 1.85], [1.0, H + 2.5], [0, H + 2.7]]; S.box(0.1, 6.4, 0, 0.2, 14.6, 8.8, ORANGE, B, 'kb'); for (let j = 0; j + 1 < g.length; j++) for (const s of [1, -1]) { const [a, b] = [g[j], g[j + 1]]; if (a[0] === b[0]) continue; S.quad([0.21, H - 0.6, s * a[0]], [0.21, H - 0.6, s * b[0]], [0.21, b[1], s * b[0]], [0.21, a[1], s * a[0]], ORANGE, B, true); S.quad([-0.3, H - 0.6, s * a[0]], [-0.3, H - 0.6, s * b[0]], [-0.3, b[1], s * b[0]], [-0.3, a[1], s * a[0]], ORANGE, B, true); S.quad([-0.35, a[1], s * a[0]], [0.3, a[1], s * a[0]], [0.3, b[1], s * b[0]], [-0.35, b[1], s * b[0]], DEEP, 0, true); S.beam([0.26, a[1], s * a[0]], [0.26, b[1], s * b[0]], 0.16, DEEP); }
    win(S, 0.22, 10.2, 0, 2.2, 1.7, { cols: 3, rows: 2, frame: WHITE, trim: STONE, lit: true }); hoop(S, 0.2, 11.9, 0, 1.3, 0.75, 0.3, 0.12, DEEP); for (const s of [1, -1]) for (let j = 0; j < 4; j++) S.box(0.26, 9.5 + j * 0.28, s * (2.1 + j * 0.24), 0.16, 0.18, 0.9, DEEP, 0, 'k');
    const d = 3.2, W = 3.3, sp = 4.5, N = 12; for (const s of [1, -1]) { S.box(d / 2, 2, s * (W + 0.45), d, 5, 0.9, 0x7d5a55, B, 'b'); S.box(d / 2, sp + 0.05, s * (W + 0.45), d + 0.3, 0.26, 1.2, WHITE, CUT); p.bump(0, d, s * (W + 0.45) - 0.45, s * (W + 0.45) + 0.45, -1, sp); S.box(1.9, 0.9, s * 6, 2.6, 0.24, 2.4, STONE, CUT); S.box(1.9, 0.2, s * 6, 2.4, 1.4, 2.2, 0x7d5a55, B, 'b'); p.bump(0.7, 3.1, s * 6 - 1.1, s * 6 + 1.1, -1, 1); }
    for (let j = 0; j < N; j++) { const a = (Math.PI * j) / N, b = a + Math.PI / N, P = (t: number, r: number, x: number) => [x, sp + 0.15 + Math.sin(t) * r * 0.78, Math.cos(t) * r]; S.quad(P(a, W, 0.2), P(a, W, d), P(b, W, d), P(b, W, 0.2), WHITE, 0, true); S.quad(P(a, W, d + 0.15), P(a, W + 0.75, d + 0.15), P(b, W + 0.75, d + 0.15), P(b, W, d + 0.15), WHITE, 0, true); S.quad(P(a, W + 0.75, 0.2), P(a, W + 0.75, d + 0.15), P(b, W + 0.75, d + 0.15), P(b, W + 0.75, 0.2), 0xd8d6cb, 0, true); }
    // The door in a round arch, white, with a lantern.
    hoop(S, 0.2, 3, 0, 1.45, 1.45, 0.5, 0.1, 0x8f4b3c); for (let j = 0; j < N; j++) { const a = (Math.PI * j) / N, b = a + Math.PI / N; S.quad([0.24, 3, 0], [0.24, 3, 0], [0.24, 3 + Math.sin(b) * 1.45, Math.cos(b) * 1.45], [0.24, 3 + Math.sin(a) * 1.45, Math.cos(a) * 1.45], WHITE, 0, true); } S.quad([0.24, 0.4, 1.45], [0.24, 0.4, -1.45], [0.24, 3, -1.45], [0.24, 3, 1.45], WHITE); win(S, 0.25, 0.5, 0, 2.2, 2.35, { cols: 4, rows: 4, frame: WHITE, sill: false, lit: true }); S.box(d / 2 + 0.4, sp + 1.2, 0, 0.3, 0.45, 0.3, 0xffe2a6, M.LAMP);
    S.box(1.9, 0.1, 0, 3.8, 0.5, W * 2, STONE, CUT, 'b'); p.bump(0.2, 3.8, -W, W, -1, 0.35); S.box(4, -0.05, 0, 0.7, 0.3, W * 2, STONE, CUT, 'b'); letters(p, 'NORTHWESTERN UNIVERSITY SETTLEMENT', 0.32, 8.45, 0, 6.6, 0.42, '#efe6d0');
    S.beam([0.3, 12.6, -3.6], [3, 14, -3.9], 0.09, 0xd8d4c8); for (let j = 0; j < 7; j++) p.thin.quad([1.3, 13.1 - 0.2 * j, -3.72], [2.9, 13.95 - 0.2 * j, -3.9], [2.9, 13.75 - 0.2 * j, -3.9], [1.3, 12.9 - 0.2 * j, -3.72], j % 2 ? 0xe9e6de : 0xb5303a, M.FABRIC);
  });
}

/* ---- Milwaukee Avenue at Haddon: three neighbours, and one round the corner ---- */
export const PLACE: XZ[] = [[-1336.73, 1934.66], [-1330.13, 1940.23], [-1307.32, 1913.42], [-1313.92, 1907.84]];
/** Wicker Park Place, 2025: grey stone in thin courses, dark blue lines drawn round groups of black windows. */
export function wickerPlace(k: Kit) {
  const GREY = 0xa3a4a8, BLUE = 0x3a4a86, H = 13.8; house(k, { ring: PLACE, y: 5.25, h: H, wall: GREY, side: GREY, code: M.STONE, to: ALL, parapet: 0.8, coping: BLUE }, (S, l, i, p) => {
    wall(S, l, -1, H, i === 3 ? 0x9a9389 : GREY, i === 3 ? B : M.STONE); if (i === 3) return; band(S, l, H - 0.3, 0.34, 0.14, BLUE, 0); band(S, l, 3.75, 0.3, 0.12, BLUE, 0); const line = (z: number, y0: number, y1: number) => S.box(0.06, (y0 + y1) / 2, z, 0.12, y1 - y0, 0.28, BLUE, 0, 'k');
    const n = i === 1 ? 8 : 2, s = (l - 1) / n; for (let j = 0; j < n; j++) { const z = l / 2 - 0.5 - s * (j + 0.5), wide = i !== 1 || j % 3 !== 2; for (const y of [4.7, 7.7, 10.7]) pane(S, 0.02, y, z, wide ? 2.5 : 1.2, 2.1, j + y, { cols: wide ? 4 : 2, rows: 3, trim: GREY, sill: false }); if (i === 1 && j < 5) { if (j % 2) pane(S, 0.02, 1.4, z, 1.3, 1.6, j, { trim: GREY }); } else win(S, 0.02, 0.35, z, i === 1 ? 2.6 : 3, 2.9, { cols: 3, rows: 1, frame: DARK, sill: false, lit: true, trim: GREY }); }
    if (i === 1) { for (const [a, b] of [[-l / 2 + 0.15, l * 0.02], [l * 0.06, l / 2 - 0.4]]) { line(a, 4, H - 0.4); line(b, a < -5 ? 4 : 7, H - 0.4); } } else for (const z of [l / 2 - 0.2, -l / 2 + 0.2]) line(z, 4, H - 0.3); if (i === 2) letters(p, 'WICKER PARK PLACE', 0.13, 3.9, 0, 3.6, 0.22, '#e8e8ec', 'Overpass, Arial, sans-serif');
  });
}
export const RED: XZ[] = [[-1344.41, 1930.97], [-1338.39, 1936.61], [-1313.92, 1907.84], [-1320.23, 1902.59]];
/** The red house between them: a narrow window at the left, wide ones at the right, a great arch in the top storey. */
export function redHouse(k: Kit) {
  const C = 0x9a4a38, STONE = 0xc8b999, H = 14.7; house(k, { ring: RED, y: 5.3, h: H, wall: C, to: [0.77, -0.64], parapet: 0.8, coping: STONE }, (S, l) => {
    wall(S, l, -1, H, C); S.box(0.1, 1.9, 0, 0.2, 4, l, 0x2c3d44, 0, 'k'); win(S, 0.21, 0.6, -0.9, 4.6, 2.3, { cols: 3, rows: 1, frame: DARK, trim: 0x2c3d44, lit: true }); win(S, 0.21, 0.1, 2.9, 1, 2.6, { cols: 1, rows: 2, frame: DARK, sill: false, lit: false }); band(S, l, 3.75, 0.3, 0.3, 0x24333a, 0);
    const a = 2.6, b = -1.2; for (const y of [4.9, 8.2]) { pane(S, 0.02, y, a, 1.05, 2, y, { trim: STONE, head: 0.24 }); for (const e of [-1.05, 0, 1.05]) pane(S, 0.02, y, b + e, 0.95, 2.1, y + e, { trim: STONE }); S.box(0.06, y + 2.25, b, 0.14, 0.26, 3.4, STONE, CUT, 'k'); } for (const y of [7.6, 10.9]) band(S, l, y, 0.14, 0.08, 0xb0705a, 0);
    win(S, 0.02, 11.4, b, 2.9, 1.95, { arch: true, cols: 3, rows: 1, frame: DARK, trim: STONE, lit: true }); hoop(S, 0, 11.9, b, 1.5, 1.45, 0.4, 0.14, 0xb0705a); win(S, 0.02, 11.4, a, 1, 1.7, { arch: true, cols: 1, rows: 1, frame: DARK, trim: STONE }); hoop(S, 0, 12.55, a, 0.55, 0.5, 0.25, 0.1, 0xb0705a); cornice(S, 0, H - 0.75, 0, l, 0.35, 0.6, 0x8a4031, { step: 0.5, ends: 0 });
  });
}
export const LEWIS: XZ[] = [[-1355.68, 1921.44], [-1344.41, 1930.97], [-1320.23, 1902.59], [-1331.52, 1893.06]];
/** Lewis Towers, 1170 N Milwaukee: seven storeys of buff brick, brown below, round windows under a row of little arches at the top. */
export function lewis(k: Kit) {
  const BUFF = 0xcab488, LOW = 0xa07a50, STONE = 0xd9ceb2, H = 23.6; house(k, { ring: LEWIS, y: 5.3, h: H, wall: BUFF, side: 0xc9b99a, to: [0.77, -0.64], parapet: 1, coping: STONE }, (S, l, _i, p) => {
    wall(S, l, -1, 7.4, LOW); wall(S, l, 7.4, H, BUFF); cornice(S, 0, 7.3, 0, l, 0.5, 0.6, STONE, { step: 0.7, code: CUT, ends: 0 }); band(S, l, 3.9, 0.3, 0.16, STONE); const n = 6, s = l / n;
    for (let j = 0; j < n; j++) { const z = l / 2 - s * (j + 0.5); pane(S, 0.02, 4.8, z, 1.25, 1.9, j, { trim: STONE }); for (const [f, y] of [8.7, 11.7, 14.7, 17.7].entries()) pane(S, 0.02, y, z, 1.25, 2, j * 3 + f, { trim: STONE, head: 0.2 }); win(S, 0.02, 20.2, z, 1.25, 1.75, { arch: true, cols: 1, rows: 2, frame: DARK, trim: STONE, lit: j % 2 === 0 }); hoop(S, 0, 21.33, z, 0.68, 0.62, 0.26, 0.08, STONE, CUT, 8); if (j) S.box(0.07, 14, z + s / 2, 0.14, 12.6, 0.42, BUFF, B, 'kb'); }
    for (let j = 0; j < 22; j++) hoop(S, 0, 22.55, -l / 2 + (l * (j + 0.5)) / 22, 0.22, 0.22, 0.11, 0.26, STONE, 0, 4); band(S, l, 22.95, 0.7, 0.28, BUFF, B); for (let j = 0; j < 3; j++) { const z = l / 2 - (l / 3) * (j + 0.5); win(S, 0.02, 0.5, z, 3.7, 2.9, { cols: 3, rows: 2, frame: 0x2f4138, sill: false, lit: true, trim: STONE }); for (const e of [2.2, -2.2]) if (Math.abs(z + e) < l / 2 - 0.2) { S.box(0.18, 3.3, z + e, 0.3, 0.08, 0.08, DARK); S.ball(0.4, 3.45, z + e, 0.2, 0.2, 0.2, 8, 0xfff3d6, M.LAMP); } } letters(p, 'LEWIS TOWERS', 0.18, 3.65, 0, 3.8, 0.34, '#4a3a22');
  });
}
export const HADDON: XZ[] = [[-1352.65, 1959.42], [-1351.72, 1996.76], [-1331.91, 1996.31], [-1332.48, 1971.77], [-1330.8, 1971.78], [-1331.15, 1958.82]];
/** 1521 W Haddon: once St. Stanislaus College: four storeys of yellow brick with balconies in the middle and a long low gable over a stone frieze. */
export function haddon(k: Kit) {
  const Y = 0xd0b477, STONE = 0xe0d6b8, H = 15.4, IRON = 0x24282a; house(k, { ring: HADDON, y: 5.05, h: H, wall: Y, side: 0xb49a78, to: [0, -1], parapet: 0.9, coping: STONE }, (S, l) => {
    wall(S, l, -1, H, Y); band(S, l, 3.7, 0.3, 0.16, STONE); band(S, l, 14.1, 0.24, 0.2, STONE); wall(S, l, -1, 0.8, STONE, CUT, 0.08); const n = 6, s = l / n; for (let f = 0; f < 4; f++) for (let j = 0; j < n; j++) { const z = l / 2 - s * (j + 0.5), y = 0.95 + f * 3.45, mid = j === 2 || j === 3; pane(S, 0.02, mid ? y - 0.5 : y, z, mid ? 1.7 : 2.1, mid ? 2.6 : 2.1, f * 7 + j, { cols: mid ? 2 : 3, rows: 2, trim: STONE, head: 0.2 }); if (f && mid) { S.box(0.65, y - 0.65, z, 1.3, 0.12, 2.6, IRON); for (let e = 0; e <= 8; e++) S.box(1.27, y - 0.1, z - 1.27 + e * 0.317, 0.035, 1, 0.035, IRON, 0, 'tb'); S.box(1.27, y + 0.4, z, 0.06, 0.06, 2.6, IRON); for (const q of [1.28, -1.28]) S.box(0.65, y + 0.4, z + q, 1.3, 0.05, 0.05, IRON); } }
    // One long low gable with a frieze of cut stone over the middle, a flourish at either end.
    const g: [number, number][] = [[l / 2, H], [6.2, H + 0.05], [4.4, H + 0.75], [1.4, H + 1], [0.9, H + 1.45], [0, H + 1.6]]; for (const e of [1, -1]) for (let j = 0; j + 1 < g.length; j++) { const [u, v] = [g[j], g[j + 1]]; S.quad([0.02, H - 0.1, e * u[0]], [0.02, H - 0.1, e * v[0]], [0.02, v[1], e * v[0]], [0.02, u[1], e * u[0]], Y, B, true); S.beam([0, u[1], e * u[0]], [0, v[1], e * v[0]], 0.2, STONE); } S.box(0.04, H - 0.35, 0, 0.1, 0.5, 9.4, 0xb8ad96, CUT, 'k'); S.box(0.08, H + 0.65, 0, 0.16, 0.9, 0.9, STONE, CUT, 'k'); for (const e of [1, -1]) { S.box(0.05, H - 0.5, e * (l / 2 - 1.2), 0.12, 0.24, 1.7, 0xb8ad96, CUT, 'k'); S.box(0.05, H - 0.95, e * (l / 2 - 1.2), 0.12, 0.8, 0.24, 0xb8ad96, CUT, 'k'); } S.box(0.9, 3.1, 0, 1.6, 0.16, 3, IRON);
  });
}

/* ---- Engine Company 30, 1125 N Ashland ---- */
export const ENGINE: XZ[] = [[-1434.04, 1961.22], [-1433.91, 1968.02], [-1409.04, 1967.56], [-1409.1, 1964.03], [-1412.08, 1964.08], [-1412.13, 1960.82]];
/** The oldest firehouse still at work in the city, from 1881: one gate, a broad window over it and the word in stone between the two, a red door at the right. */
export function engine30(k: Kit) {
  const RED = 0x9a4543, STONE = 0xc4b8a3, GATE = 0xb12a2a, H = 9.1; house(k, { ring: ENGINE, y: 5.35, h: H, wall: RED, side: 0x94605a, to: [-1, 0], parapet: 0.6, coping: STONE }, (S, l, _i, p) => {
    wall(S, l, -1, H, RED); band(S, l, H - 0.12, 0.2, 0.12, STONE); for (const s of [1, -0.62]) S.box(0.05, H + 0.16, s * (l / 2 - 0.9), 0.4, 0.34, 0.5, STONE, CUT); band(S, l, -0.3, 0.75, 0.1, STONE);
    win(S, 0.02, 4.9, 0, 2.9, 2.2, { cols: 3, rows: 2, frame: 0x1f2123, trim: STONE, lit: true }); for (const z of [-0.95, 0, 0.95]) S.quad([0.04, 6.0, z + 0.42], [0.04, 6.0, z - 0.42], [0.04, 7.0, z - 0.42], [0.04, 7.0, z + 0.42], 0xe2e0d8);
    S.box(0.05, 4.05, 0, 0.1, 0.55, 2.6, STONE, CUT, 'k'); letters(p, 'FIRE DEPARTMENT', 0.12, 4.05, 0, 2.4, 0.36, '#6f6552'); // the gate is up by a hand, one sees the chrome behind it
    S.quad([0.03, 0, 1.55], [0.03, 0, -1.55], [0.03, 3.3, -1.55], [0.03, 3.3, 1.55], 0x191a1b); for (let j = 0; j < 5; j++) { S.box(0.06, 0.95 + j * 0.58, 0, 0.06, 0.54, 3.06, GATE, 0, 'k'); if (j === 2) for (const z of [-1.05, -0.35, 0.35, 1.05]) S.quad([0.1, 1.95, z + 0.27], [0.1, 1.95, z - 0.27], [0.1, 2.3, z - 0.27], [0.1, 2.3, z + 0.27], 0x2b3136, M.WINDOW); } S.box(0.05, 0.35, 0, 0.05, 0.5, 2.5, 0xc7cbce, M.METAL, 'k');
    win(S, 0.02, 1.2, 2.45, 0.8, 2.1, { cols: 1, rows: 2, frame: 0x1f2123, trim: STONE, lit: true }); S.box(0.05, 1.05, -2.45, 0.08, 2.4, 0.95, GATE, 0, 'k'); S.box(0.05, 2.75, -2.45, 0.08, 0.9, 0.95, 0xc23a36, 0, 'k'); for (const [z, c] of [[1.95, 0x57c06a], [-1.85, 0xe0453a]]) S.ball(0.14, 2.5, z, 0.1, 0.12, 0.1, 6, c, M.LAMP);
    S.box(0.45, 0.42, 2.5, 0.45, 0.07, 1.5, 0x6a5a48, M.BOARDS); for (const z of [1.9, 3.1]) S.box(0.45, 0.2, z, 0.4, 0.4, 0.07, DARK, 0, 'b'); p.bump(0.2, 0.7, 1.75, 3.25, 0, 0.45);
  });
}

/* ---- The priory of St. Stanislaus Kostka, behind the church ---- */
export const PRIORY: XZ[] = [[-978.72, 1550.65], [-978.3, 1565.92], [-956.19, 1565.31], [-956.09, 1568.54], [-949.32, 1568.36], [-949.89, 1547.63], [-956.09, 1547.8], [-956.03, 1550.02]];
/** Brown brick with corners of cut stone under steep roofs: a gable with a saint in a niche toward the expressway, a second gable, a dormer, and a stone porch with battlements. */
export function priory(k: Kit) {
  const BROWN = 0x8b5a49, STONE = 0xd3c8b2, SLATE = 0x5f5b58, E = 8.8, T = 13.6, p = k.at(-964, 1558, 0.0276, 4.2), D = p.draw;
  const main: XZ[] = [[-14.5, -7.6], [-14.5, 7.6], [7.9, 7.6], [7.9, -7.6]], wing: XZ[] = [[7.9, -10], [7.9, 10.4], [14.4, 10.4], [14.4, -10]]; for (const r of [main, wing]) p.block(r, -1, E);
  const side = (x: number, z: number, a: number, l: number, f: (S: Shape) => void) => { p.frame(x, 0, z, a); wall(D, l, -1, E, BROWN); wall(D, l, -1, 0.6, STONE, CUT, 0.08); band(D, l, 4.05, 0.16, 0.08, STONE); f(D); }, Q = Math.PI / 2;
  const light = (S: Shape, z: number, y: number, n: number, h = 1.8) => { for (let i = 0; i < n; i++) pane(S, 0.02, y, z + (i - (n - 1) / 2) * 0.95, 0.82, h, z + y + i, { trim: STONE, sill: false }); for (const v of [y - 0.1, y + h + 0.1]) S.box(0.05, v, z, 0.12, 0.2, n * 0.95 + 0.5, STONE, CUT, 'k'); for (const s of [1, -1]) for (let j = 0; j < 3; j++) S.box(0.03, y + 0.3 + j * 0.62, z + s * (n * 0.475 + 0.12), 0.08, 0.3, j % 2 ? 0.24 : 0.44, STONE, CUT, 'k'); };
  const gable = (S: Shape, z: number, w: number, y0: number, y1: number, d = 0) => { S.quad([d, y0, z + w], [d, y0, z - w], [d, y1, z], [d, y1, z], BROWN, B); for (const s of [1, -1]) S.beam([d + 0.05, y0 - 0.1, z + s * (w + 0.15)], [d + 0.05, y1 + 0.15, z], 0.34, STONE, CUT); S.box(d + 0.05, y1 + 0.5, z, 0.3, 0.7, 0.3, STONE, CUT); };
  for (const s of [-1, 1] as const) { // toward Evergreen Avenue, and the same toward the yard
    const a = s < 0 ? Q : -Q, u = (x: number) => (s < 0 ? x : -x); side(-3.3, s * 7.6, a, 22.4, (S) => {
      const z = (x: number) => u(x + 3.3); for (const [x, n] of [[-12.4, 2], [-8.2, 3], [-3.4, 2], [0.2, 2]]) { light(S, z(x), 1.1, n); light(S, z(x), 4.9, n); } gable(S, z(-9.6), 3.1, E, E + 4.1, 0.03); light(S, z(-9.6), E + 0.7, 2, 1.5); S.box(0.1, E + 2.95, z(-9.6), 0.2, 0.8, 0.4, STONE, CUT, 'k');
      for (const x of [-3.2]) { S.box(-0.7, E + 0.9, z(x), 1.6, 1.8, 1.7, BROWN, B, 'kb'); gable(S, z(x), 1, E + 1.8, E + 2.9, 0.1); pane(S, 0.11, E + 0.35, z(x), 0.85, 1.3, 3, { trim: STONE }); }
      // The porch in the corner: a pointed door in stone, battlements, a small gable with a cross.
      if (s < 0) { const c = z(5.4); S.box(0.75, 1.6, c, 1.5, 5.2, 3.6, STONE, CUT, 'kb'); for (const e of [-1.5, -0.5, 0.5, 1.5]) S.box(1.35, 4.45, c + e, 0.3, 0.5, 0.55, STONE, CUT, 'b'); S.quad([1.53, 0.1, c + 0.85], [1.53, 0.1, c - 0.85], [1.53, 2.1, c - 0.85], [1.53, 2.1, c + 0.85], 0x4a3021, M.BOARDS); S.quad([1.53, 2.1, c + 0.85], [1.53, 2.1, c - 0.85], [1.53, 2.9, c - 0.3], [1.53, 2.9, c + 0.3], 0x4a3021, M.BOARDS); hoop(S, 1.5, 2.1, c, 0.95, 0.85, 0.25, 0.08, 0xb9ad95, CUT, 8); S.box(1.4, 5.1, c, 0.16, 0.9, 0.16, STONE, CUT); S.box(1.4, 5.3, c, 0.16, 0.16, 0.55, STONE, CUT); p.bump(0, 1.5, c - 1.8, c + 1.8, -1, 4.4); S.box(1.8, -0.1, c, 0.7, 0.3, 2.4, STONE, CUT, 'kb'); light(S, c, 5.4, 1, 1.5); } });
    side(11.15, s < 0 ? -10 : 10.4, a, 6.5, (S) => { gable(S, 0, 3.25, E, T, 0); light(S, 0, 1.1, 2, 2); light(S, 0, 4.9, 2, 1.9); S.box(0.03, E + 1.6, 0, 0.1, 2.3, 1.2, 0x5d4038, 0, 'k'); hoop(S, 0, E + 2.5, 0, 0.6, 0.75, 0.2, 0.14, STONE, CUT, 8); S.box(0.2, E + 0.4, 0, 0.45, 0.2, 1.3, STONE, CUT); S.cyl(0.24, 0, E + 0.5, E + 1.9, 0.27, 0.16, 8, 0xeae5d8, CUT); S.ball(0.24, E + 2.08, 0, 0.16, 0.19, 0.16, 7, 0xeae5d8, CUT); for (const e of [1, -1]) S.beam([0.26, E + 1.75, e * 0.14], [0.36, E + 1.2, e * 0.42], 0.13, 0xeae5d8, CUT); });
  }
  side(14.4, 0.2, 0, 20.4, (S) => { for (const z of [-7.4, -2.6, 2.6, 7.4]) { light(S, z, 1.1, 2); light(S, z, 4.9, 2); } }); side(-14.5, 0, Math.PI, 15.2, (S) => { gable(S, 0, 7.6, E, T - 0.3, 0); for (const z of [-4, 4]) { light(S, z, 1.1, 2); light(S, z, 4.9, 2); } }); p.frame(7.9, 0, -8.8, Math.PI); wall(D, 2.4, -1, E, BROWN); p.frame(7.9, 0, 9, Math.PI); wall(D, 2.8, -1, E, BROWN); p.frame();
  roofed(p, [-14.4, 0], [11.1, 0], 7.6, E, T - 0.3, SLATE, M.SHINGLE, { wall: BROWN, wallCode: B, over: 0.3 }); roofed(p, [11.15, -9.95], [11.15, 10.35], 3.25, E, T, SLATE, M.SHINGLE, { wall: BROWN, wallCode: B, over: 0.2 }); D.box(-2, T, 2.6, 1.2, 2.6, 0.9, BROWN, B, 'b'); D.box(-2, T + 1.35, 2.6, 1.4, 0.16, 1.1, STONE, CUT);
}
