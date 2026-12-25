import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, mine, win } from '../exteriors/facade';
import { clocks, dial } from '../exteriors/clock';
import { railing, warm, write, type Kit, type Place } from '../exteriors/kit';
import { Meadow } from '../exteriors/meadow';
import { inRing } from '../../world/collision';
import { bar, flat, pitched, type XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';
import * as Y from './parts';
import { B, board, CUT, parts, sheet, strip, whole } from './nearnorth-kit';

const Q = Math.PI / 2, IRON = 0x1f2224;

// ------------------------------------------------------ Seward Park fieldhouse ----
/** Dwight Perkins, 1908, after photos: dark red brick between piers, five bays between two wings, wide windows under low arches, a slate roof with deep white eaves on brackets, a
 *  tall chimney, the name in white letters over the door. */
const HOUSE: XZ[] = [[936.9, 1918.1], [936.9, 1933.4], [960.6, 1933.4], [960.65, 1935.6], [974.65, 1935.5], [974.65, 1933.7], [989.65, 1933.6], [989.65, 1935.4], [1003.6, 1935.2], [1003.55, 1932.8], [1027.1, 1932.5], [1027, 1916.6], [1003.4, 1916.8], [1003.35, 1914.7], [989.3, 1914.9], [989.3, 1917.05], [974.35, 1917.2], [974.3, 1915.5], [960.4, 1915.6], [960.4, 1917.8]];
export function seward(k: Kit) {
  const RED = 0x86493a, TRIM = 0xe8e3d4, SLATE = 0x6a6d70, EA = 7.7, y = 5.1, p = k.at(982, 1925, 0, y), D = p.draw, r = mine(p, HOUSE);
  const lower = (S: Shape, z: number, w: number, s: number) => { const n = 5, top = 3.35, rise = 0.55; sheet(S, z - w / 2 - 0.12, z + w / 2 + 0.12, 1.3, 1.45, 0xb9ac94, CUT, 0.06); strip(S, z, 1.5, w, 1.75, 4, { frame: TRIM, seed: s, rail: 0.55, x: 0.01 }); for (let i = 0; i < n; i++) { const a = z - w / 2 + (w * i) / n, b = a + w / n, h = (v: number) => top + rise * (1 - ((v - z) / (w / 2)) ** 2); S.quad([0.03, top, b], [0.03, top, a], [0.03, h(a), a], [0.03, h(b), b], 0xb89f86, CUT); S.quad([0.05, h(b), b], [0.05, h(a), a], [0.05, h(a) + 0.26, a], [0.05, h(b) + 0.26, b], 0x6f3a2e, B); } };
  each(p, r, (S, l, i) => {
    const L = l / 2; sheet(S, -L, L, -1, EA, RED, B); if (l < 5) return; sheet(S, -L, L, -1, 1.2, 0x74402f, B, 0.05); S.box(0.06, 1.2, 0, 0.16, 0.12, l, 0x9d8b78, CUT, 'k'); S.box(0.05, 4.75, 0, 0.14, 0.16, l, 0x9d8b78, CUT, 'k');
    const mid = i === 5 || i === 15, wing = i === 3 || i === 7 || i === 13 || i === 17, n = mid ? 5 : wing ? 3 : l > 18 ? 5 : 3, w = l / n;
    for (let j = 0; j <= n; j++) S.box(0.12, EA / 2 - 0.3, Math.max(-L + 0.32, Math.min(L - 0.32, -L + w * j)), 0.26, EA - 0.6, 0.62, RED, B, 'kb');
    for (let j = 0; j < n; j++) { const z = -L + w * (j + 0.5), door = mid && j === 2; if (!door) lower(S, z, Math.min(2.35, w - 0.8), i * 7 + j); if (!wing || j !== 1) strip(S, z, 5.0, Math.min(2.35, w - 0.75), 1.35, 3, { frame: TRIM, seed: i * 5 + j, rail: 0.7 }); else { sheet(S, z - 0.5, z + 0.5, 5.6, 5.7, 0x9d8b78); sheet(S, z - 0.36, z + 0.36, 5.3, 6, 0x6f3a2e, 0, 0.02); } if (!door && rnd(i + j * 3) > 0.72) S.box(0.24, 1.75, z + 0.3, 0.4, 0.42, 0.66, 0xd4d2c8); }
    if (mid) { win(S, 0.02, 0.62, 0, 1.75, 3, { arch: true, cols: 2, rows: 2, frame: 0x1f2224, sill: false, lit: true, glass: 0x262b2e }); for (const s of [1, -1]) S.box(0.16, 2, s * 1.12, 0.36, 2.9, 0.34, RED, B, 'kb');
      p.board(3.2, 0.42, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'SEWARD PARK', W / 2, H / 2, W * 0.98, H * 0.84, '#f0ede4', { weight: 700 }); }, 0.24, 4.38, 0, { on: true, cut: true, key: 'sew' }); }
  });
  p.frame(); p.block(r, -1, EA);
  // Roofs: one long hip, and a lower one across each wing. White boards all round under the eaves, brackets on the piers.
  pitched(D, [-45, 0.2], [45, 0.2], 8.35, EA, 11.3, SLATE, M.SHINGLE, { hipA: 8, hipB: 8, over: 1.15 }); p.slopes([-45, 0.2], [45, 0.2], 8.35, EA, 11.3, 8);
  for (const x of [-14.6, 14.4]) pitched(D, [x, -10.2], [x, 10.6], 7, EA, 10.6, SLATE, M.SHINGLE, { hipA: 6, hipB: 6, over: 1.15 });
  each(p, r, (S, l, i) => { const L = l / 2; S.box(0.55, EA - 0.32, 0, 1.25, 0.1, l + (l > 5 ? 2.2 : 0), TRIM, 0); S.box(1.16, EA - 0.24, 0, 0.12, 0.26, l + (l > 5 ? 2.3 : 0), TRIM, 0); if (l < 5) return; const n = Math.max(2, Math.round(l / 3)); for (let j = 0; j <= n; j++) S.beam([0.1, EA - 1.1, -L + 0.3 + ((l - 0.6) * j) / n], [0.95, EA - 0.38, -L + 0.3 + ((l - 0.6) * j) / n], 0.13, TRIM); void i; }); p.frame();
  p.box(9.6, 9.6, -3.4, 1.35, 9, 1.35, RED, B, 'b'); D.box(9.6, 13.9, -3.4, 1.6, 0.35, 1.6, 0x74402f, B); D.box(9.6, 14.2, -3.4, 1, 0.3, 1, 0x4a3a34);
  // In front of the door on Elm Street: a landing with a ramp and steps, iron rails, pots with small trees, loops for bicycles. The same door on the side of the courts.
  for (const [a, b, c, d, ramp] of [[989.3, 1917.05, 974.35, 1917.2, 1], [974.65, 1933.7, 989.65, 1933.6, 0]] as const) {
    const q = k.wall(a, b, c, d, y), S = q.draw, h = 0.6, st = 0xc4bba8; q.floor(0.05, -1.7, 2.1, 1.7, h, st, CUT, 0.9); for (const [x0, z0, x1, z1] of [[2.1, 0.3, 2.1, 1.7]] as const) { S.box((x0 + x1) / 2, h + 0.95, (z0 + z1) / 2, 0.05, 0.05, Math.abs(z1 - z0), IRON); q.fence(x0, z0, x1, z1, h - 0.3, h + 1); }
    if (ramp) { const [ax, ay, az] = q.world(1.2, 0, 9.2), [bx, by, bz] = q.world(1.2, h, 1.7); q.floors.ramp(ax, ay, az, bx, by, bz, 1.7); S.quad([0.35, 0.02, 9.2], [2.05, 0.02, 9.2], [2.05, h, 1.7], [0.35, h, 1.7], st, CUT); S.quad([2.05, -0.3, 9.2], [2.05, -0.3, 1.7], [2.05, h, 1.7], [2.05, 0.02, 9.2], st, CUT); for (const x of [0.4, 2.05]) { S.beam([x, 0.98, 9.2], [x, h + 0.95, 1.7], 0.055, IRON); S.beam([x, 0.18, 9.2], [x, h + 0.12, 1.7], 0.045, IRON); for (let j = 0; j <= 24; j++) { const z = 9.2 - (7.5 * j) / 24, v = (h * j) / 24; S.beam([x, v + 0.05, z], [x, v + 0.97, z], j % 6 ? 0.022 : 0.05, IRON); } } q.fence(2.05, 9.2, 2.05, 1.7, -0.3, h + 1); }
    q.stairs(3.1, -0.05, -0.75, 2.1, h, -0.75, 1.8, st, CUT);
    for (const z of [2.9, -2.6]) { const x = ramp && z > 0 ? 3 : 2.9; S.cyl(x, z, -0.05, 0.62, 0.27, 0.4, 12, 0xb2613f, CUT); S.cyl(x, z, 0.6, 1.1, 0.04, 0.03, 5, 0x6a4f38); S.ball(x, 1.5, z, 0.42, 0.62, 0.42, 7, 0x4e7f3e, M.FOLIAGE); q.post(x, z, 0.36, 0, 1.2); }
    for (const z of [-5.2, -6.3]) { S.tube(Array.from({ length: 9 }, (_, i) => [2.6, 0.02 + Math.sin((Math.PI * i) / 8) * 0.9, z + Math.cos((Math.PI * i) / 8) * 0.38]), Array(9).fill(0.035), 5, IRON); }
  }
  // Mosaic of a design of our own on the end of the east wing, in a black frame.
  { const q = k.wall(1003.35, 1914.7, 989.3, 1914.9, y); mosaic(q, 0.42, 3.15, 0); }
}
function mosaic(q: Place, x: number, y: number, z: number) { q.draw.box(x - 0.05, y, z, 0.12, 2.9, 1.65, 0x1c1d1f); q.board(1.45, 2.7, (c, W, H) => { const C = ['#e7b93a', '#d9632f', '#c23a34', '#f0dca0'], b = ['#5f86a8', '#7fa7bb', '#8c7fae', '#6fa58f', '#a9bcc4']; const n = 22, m = 41; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = (i + 0.5) / n - 0.5, v = (j + 0.5) / m, flame = Math.abs(u - 0.1 * Math.sin(v * 9)) < 0.34 * Math.sin(Math.PI * Math.min(1, v * 1.08)) * (0.45 + v * 0.6), e = rnd(i * 13 + j * 7); c.fillStyle = flame ? C[Math.floor((v * 2.2 + e) % 4)] : b[Math.floor(e * 5)]; c.fillRect((i * W) / n + 0.6, (j * H) / m + 0.6, W / n - 1.1, H / m - 1.1); } }, x + 0.02, y, z, { key: 'mos', px: 90 }); }

/** The playground: a globe of steel hoops full of blue net, a tower with two slides, swings under an arch. */
export function sewardPlay(k: Kit) {
  const p = k.at(922.7, 1884.8), S = p.draw, ST = 0xc3c6c4, TEAL = 0x1f8a94, NAVY = 0x23598a;
  { const x = 8.9, z = 5.8, y = p.under(x, z) + 2.35, R = 2.35, P = (a: number, e: number, r = R) => [x + Math.cos(a) * Math.cos(e) * r, y + Math.sin(e) * r, z + Math.sin(a) * Math.cos(e) * r];
    for (let i = 0; i < 5; i++) { const a = (i * Math.PI) / 5; S.tube(Array.from({ length: 25 }, (_, j) => P(a, (j / 24) * Math.PI * 2)), Array(25).fill(0.055), 5, ST, M.GLOSS); } for (const e of [-0.5, 0.35]) S.tube(Array.from({ length: 21 }, (_, j) => P((j / 20) * Math.PI * 2, e)), Array(21).fill(0.05), 5, ST, M.GLOSS);
    for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5; S.ball(...(P(a, 0.35) as [number, number, number]), 0.13, 0.13, 0.13, 6, TEAL, M.GLOSS); for (const e of [-0.9, -0.5, 0, 0.35, 0.9]) S.beam(P(a, e), P(a + 0.3, e * 0.5, 0.5), 0.03, 0x3a7fb0); for (const f of [0.45, 0.72]) S.beam(P(a, 0.2, R * f), P(a + Math.PI / 5, 0.2, R * f), 0.03, 0x3a7fb0); for (const f of [0.5, 0.78]) S.beam(P(a, -0.35, R * f), P(a + Math.PI / 5, -0.35, R * f), 0.03, 0x3a7fb0); }
    S.cyl(x, z, y - 2.35, y + 2.35, 0.07, 0.07, 8, ST, M.GLOSS); p.block(Array.from({ length: 8 }, (_, i): XZ => [x + Math.cos(i * 0.785) * 1.7, z + Math.sin(i * 0.785) * 1.7]), y - 2.4, y + 1.6); }
  { const x = 0.5, z = 0, y = p.under(x, z), w = 1.15; for (const a of [1, -1]) for (const b of [1, -1]) S.beam([x + a * w, y - 0.1, z + b * w], [x + a * w * 0.7, y + 5.6, z + b * w * 0.7], 0.12, ST, M.GLOSS);
    for (const h of [1.5, 3]) S.box(x, y + h, z, w * 1.9, 0.1, w * 1.9, 0x5a6266, M.CHECKER); for (let i = 0; i < 4; i++) { p.frame(x, y, z, i * Q); for (let j = 0; j < 7; j++) if (i !== 1) S.box(w * 0.88, 3.7, -0.8 + j * 0.27, 0.06, 1.3, 0.1, 0x2f9fb4); S.quad([w * 0.72, 5.55, 0.82], [w * 0.72, 5.55, -0.82], [0, 6.5, -0.3], [0, 6.5, 0.3], 0x2f9fb4, M.GLOSS, true); if (i > 1) for (let j = 0; j < 5; j++) S.box(w * 0.97, 2.2, -0.8 + j * 0.4, 0.05, 1.1, 0.2, 0x4a5560); } p.frame(); p.box(x, y + 0.75, z, w * 1.7, 1.5, w * 1.7, 0x4a5560, M.PUNCHED, 'tb');
    const slide = (pts: number[][], c: number) => { for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), ux = (-dz / l) * 0.34, uz = (dx / l) * 0.34; S.quad([a[0] + ux, a[1], a[2] + uz], [b[0] + ux, b[1], b[2] + uz], [b[0] - ux, b[1], b[2] - uz], [a[0] - ux, a[1], a[2] - uz], c, M.GLOSS, true); for (const s of [1, -1]) S.beam([a[0] + ux * s, a[1] + 0.12, a[2] + uz * s], [b[0] + ux * s, b[1] + 0.12, b[2] + uz * s], 0.13, c, M.GLOSS); } };
    slide([[x + w, y + 1.55, z], [x + 2.4, y + 0.9, z + 0.1], [x + 3.7, y + 0.3, z + 0.2]], NAVY); slide(Array.from({ length: 13 }, (_, i) => { const a = -Q + (i / 12) * 4.7; return [x - 0.1 + Math.cos(a) * 1.25 * (i ? 1 : 0.8), y + 3.05 - (i / 12) * 2.75, z - w - 1.25 + Math.sin(a) * -1.25]; }), 0x2c7fb8); }
  { const x = -6.3, z = -9, y = p.under(x, z); p.frame(x, y, z, 0.06); for (const s of [1, -1]) { S.tube(Array.from({ length: 13 }, (_, i) => [s * 0.9 * Math.cos((Math.PI * i) / 24) * (1 - i / 14), Math.sin((Math.PI * i) / 24) * 2.7, 2.9 * Math.cos((Math.PI * i) / 12)]), Array(13).fill(0.05), 5, 0x59b8c4, M.GLOSS); } S.beam([0, 2.68, -2.2], [0, 2.68, 2.2], 0.09, 0x59b8c4, M.GLOSS); for (const u of [-1.1, 1.1]) { for (const e of [0.22, -0.22]) S.beam([0, 2.65, u + e], [0, 0.55, u + e], 0.025, 0x8f9698); S.box(0, 0.52, u, 0.2, 0.05, 0.5, 0x1f2224); } p.frame(); for (const s of [1, -1]) p.post(x + Math.sin(-0.72) * 2.9 * s, z + Math.cos(0.72) * 2.9 * s, 0.15, y, y + 2); }
}
/** Brick piers with a stone cap and an iron fence between them where Elm Street ends at the park, and the sign with the name. */
export function sewardGate(k: Kit) {
  const p = k.at(906.2, 1909.6), S = p.draw; for (const z of [-2.6, 2.6, -9.6, 9.6]) { const y = p.under(0, z); p.box(0, y + 1, z, 0.75, 2.2, 0.75, 0x8a4a3a, B, 'tb'); S.box(0, y + 2.17, z, 0.95, 0.18, 0.95, 0xc9bfa9, CUT); S.box(0, y + 0.2, z, 0.86, 0.5, 0.86, 0xc9bfa9, CUT, 'b'); }
  railing(p, [[0, -3], [0, -9.2]], 1.15, IRON); railing(p, [[0, 3], [0, 9.2]], 1.15, IRON); board(p, 2.6, -5.8, Math.PI, ['SEWARD PARK', 'CHICAGO PARK DISTRICT']);
}

// --------------------------------------------------------------- Stanton Park ----
/** The natatorium of 1964, after a photo: low walls of tan block, black steel and a sloping roof over the pool, the name in raised letters over the doors. */
export function natatorium(k: Kit) {
  const TAN = 0xc7b591, BLACK = 0x202326, ring: XZ[] = [[453.92, 1538.99], [455.01, 1597.83], [477.26, 1597.42], [476.17, 1538.58]], H = 3.7;
  const { p } = whole(k, { ring, y: 5.35, h: H, wall: TAN, coping: 0xb7a98a, roof: 0xb9b3a6, parapet: 0.3 }, (S, l, i, q) => {
    const L = l / 2; sheet(S, -L, L, -1, H, TAN, CUT); for (let y = 0.6; y < H; y += 0.62) sheet(S, -L, L, y - 0.015, y + 0.015, 0xa3936f, 0, 0.015); S.box(0.06, H - 0.22, 0, 0.2, 0.46, l + 0.16, 0xd2c4a4, CUT, 'k');
    if (i === 0) { // toward the courts: the pool to the left, the doors to the right
      for (const z of parts(L - 33, L - 1, 6)) { strip(S, z, 0.5, 4.3, 2.5, 3, { frame: BLACK, seed: z }); S.box(0.12, H / 2, z + 2.66, 0.3, H + 0.6, 0.24, BLACK, 0, 'kb'); }
      sheet(S, -L + 5, -L + 14, -0.1, 2.75, 0xd9cdb2, CUT, 0.02); strip(S, -L + 7, 0.03, 2, 2.45, 2, { frame: BLACK, lit: 1, x: 0.04 }); strip(S, -L + 12, 0.03, 2, 2.45, 2, { frame: BLACK, lit: 1, x: 0.04 }); for (const z of [-L + 8.8, -L + 9.7, -L + 10.6]) sheet(S, z - 0.32, z + 0.32, 1.3, 2.1, 0xb39a52, 0, 0.04); S.box(0.7, 2.86, -L + 9.5, 1.4, 0.2, 10, 0xd2c4a4, CUT); strip(S, L - 36.5, 0.03, 1.1, 2.3, 1, { frame: BLACK });
      q.board(9.4, 0.5, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'STANTON PARK NATATORIUM', W / 2, h / 2, W * 0.99, h * 0.86, '#75653f', { weight: 700 }); }, 0.19, H - 0.22, -L + 9.5, { on: true, cut: true, px: 80 });
    } else if (i === 2) for (const z of parts(-L + 1, L - 1, 9)) strip(S, z, 1.9, 3.4, 1.1, 3, { frame: BLACK, seed: z });
  });
  // Over the pool the roof slopes up to the east on frames of black steel, with a band of glass under it.
  const x0 = 455.2, x1 = 475.4, z0 = 1540, z1 = 1571.5, V = (x: number, y: number, z: number) => { const [u, , v] = p.local(x, 0, z); return [u, y, v]; }, S = p.draw, lo = 4.5, hi = 6.6, n = 6, W = 0xe9e7df;
  S.quad(V(x0 - 0.9, lo, z1 + 0.7), V(x1 + 0.7, hi, z1 + 0.7), V(x1 + 0.7, hi, z0 - 0.7), V(x0 - 0.9, lo, z0 - 0.7), W, CUT, true); S.quad(V(x0, 3.4, z0), V(x0, 3.4, z1), V(x0, lo, z1), V(x0, lo, z0), 0x35434a, M.GLASS); S.quad(V(x1, 3.4, z1), V(x1, 3.4, z0), V(x1, hi, z0), V(x1, hi, z1), 0x35434a, M.GLASS); S.quad(V(x0, 3.4, z1), V(x1, 3.4, z1), V(x1, hi, z1), V(x0, lo, z1), 0x35434a, M.WINDOW); S.quad(V(x1, 3.4, z0), V(x0, 3.4, z0), V(x0, lo, z0), V(x1, hi, z0), 0x35434a, M.WINDOW);
  for (let i = 0; i <= n; i++) { const z = z0 + ((z1 - z0) * i) / n; bar(S, V(x0 - 0.9, lo + 0.05, z), V(x1 + 0.7, hi + 0.05, z), 0.26, BLACK); for (const [x, h] of [[x0, lo], [x1, hi]]) bar(S, V(x, 3.3, z), V(x, h, z), 0.22, BLACK); } for (const [x, h] of [[x0 - 0.9, lo], [x1 + 0.7, hi]]) bar(S, V(x, h, z0 - 0.7), V(x, h, z1 + 0.7), 0.24, BLACK); for (const z of [z0, z1]) for (let i = 1; i < 6; i++) { const x = x0 + ((x1 - x0) * i) / 6; bar(S, V(x, 3.4, z), V(x, lo + ((hi - lo) * i) / 6, z), 0.12, BLACK); }
  p.block(mine(p, [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]), 3, 5.4); { const [u, , v] = p.local(466, 0, 1577); p.box(u, 4.6, v, 1.4, 2.8, 1.4, 0xc7b591, B, 'b'); }
  for (const z of [1577.5, 1597]) { const [u, , v] = p.local(452.6, 0, z), y = p.under(u, v); S.tube(Array.from({ length: 9 }, (_, i) => [u, y + Math.sin((Math.PI * i) / 8) * 0.85, v + Math.cos((Math.PI * i) / 8) * 0.4]), Array(9).fill(0.035), 5, BLACK); }
}
export function stantonGate(k: Kit) { const p = k.at(505.2, 1620, 0); board(p, 0, 0, 0, ['STANTON PARK', 'CHICAGO PARK DISTRICT']); }

// ----------------------------------------------------------------- City Farm ----
/** City Farm at Division and Larrabee, its beds as they lay in the photo from the air of spring 2025: rows of greens, beds of bare earth, black sheets that warm the ground, a white tunnel, sheds
 *  and the stand where vegetables are sold. */
export function farm(k: Kit) {
  const p = k.at(618, 1748, 0), S = p.draw, T = p.thin, X = (x: number) => x - 618, Z = (z: number) => z - 1748, at = (x: number, z: number, h: number) => [X(x), p.under(X(x), Z(z)) + h, Z(z)], G = [0x5b8f3c, 0x78a83f, 0x3f7a45, 0x8a4a6a, 0x9fb552, 0x4d8a58];
  const bed = (x0: number, x1: number, z0: number, z1: number, kind: 'rows' | 'earth' | 'sheet', c = 0) => {
    const n = Math.max(1, Math.round((x1 - x0) / 5)); for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n; S.quad(at(a, z1, 0.05), at(b, z1, 0.05), at(b, z0, 0.05), at(a, z0, 0.05), kind === 'sheet' ? 0x2c3036 : 0x6a4c38, kind === 'sheet' ? 0 : M.ROCK); }
    if (kind === 'sheet') { for (let x = x0 + 2; x < x1; x += 4) S.box(X(x), p.under(X(x), Z(z0)) + 0.08, Z((z0 + z1) / 2), 0.22, 0.16, z1 - z0, 0xb9b2a4, CUT); return; }
    for (let z = z0 + 0.7, j = 0; z < z1; z += 1.5, j++) for (let x = x0 + 1.6, i = 0; x < x1; x += 3.2, i++) { const y = p.under(X(x), Z(z)); if (kind === 'earth') { S.box(X(x), y + 0.06, Z(z), 3.1, 0.2, 0.7, 0x7a5940, M.ROCK); continue; } if ((i * 7 + j * 3) % 11 === 0) continue; S.box(X(x), y + 0.16, Z(z), 2.9, 0.34 + ((j * 5) % 3) * 0.1, 0.6, G[(j + c) % 6], M.FOLIAGE); }
  };
  bed(573, 582.8, 1730.4, 1736.1, 'earth'); bed(590.3, 599.5, 1716.8, 1735.4, 'rows', 3); bed(573, 587, 1737.2, 1757.3, 'rows', 0); bed(588.4, 596.7, 1741.5, 1750.6, 'earth'); bed(588, 602, 1751.4, 1757, 'earth'); bed(603.4, 619.4, 1757, 1766, 'sheet'); bed(639, 663.5, 1735.2, 1744.8, 'sheet'); bed(653, 662.6, 1746.2, 1755, 'sheet');
  bed(636.8, 649.6, 1750, 1763.4, 'rows', 1); bed(637.6, 650.5, 1764.6, 1778, 'rows', 4); bed(653, 662.6, 1755.8, 1761.5, 'rows', 2); bed(652.5, 664.5, 1763, 1776.8, 'earth'); bed(637.6, 651.6, 1780.2, 1792, 'earth'); bed(653, 661.7, 1781.6, 1791.6, 'rows', 5);
  // The tunnel of white cloth, two sheds, boxes.
  { const R = 1.9, m = 7, y = p.under(X(611), Z(1744)) - 0.05, P = (i: number, x: number) => { const t = (Math.PI * i) / m; return [X(x), y + Math.sin(t) * R, Z(1743.9) + Math.cos(t) * R]; }; for (let i = 0; i < m; i++) T.quad(P(i, 607), P(i, 615.2), P(i + 1, 615.2), P(i + 1, 607), 0xe9ece6, M.FABRIC); for (let j = 0; j <= 4; j++) for (let i = 0; i < m; i++) S.beam(P(i, 607 + 2.05 * j), P(i + 1, 607 + 2.05 * j), 0.05, 0x9aa0a0); p.block([[X(607), Z(1742.1)], [X(615.2), Z(1742.1)], [X(615.2), Z(1745.7)], [X(607), Z(1745.7)]], -0.2, 1.6); }
  for (const [x, z, w, d, h, c] of [[605, 1729.5, 3.4, 2.6, 2.4, 0x8a6a4a], [622.8, 1782, 3.6, 3.4, 2.5, 0xa8402f], [600.5, 1739, 1.6, 1.6, 1, 0x4f7a5a], [616, 1783, 2.4, 8, 2.5, 0xb9b4a8], [631, 1746, 1.4, 2.4, 1, 0x9a7f5b]]) { const y = p.under(X(x), Z(z)); S.box(X(x), y + h / 2, Z(z), w, h, d, c, 0, 'b'); if (h > 2) S.box(X(x), y + h + 0.06, Z(z), w + 0.4, 0.12, d + 0.4, 0x5b5f60, 0); p.block([[X(x - w / 2), Z(z - d / 2)], [X(x + w / 2), Z(z - d / 2)], [X(x + w / 2), Z(z + d / 2)], [X(x - w / 2), Z(z + d / 2)]], y - 0.2, y + h); }
  { const x = X(575), z = Z(1723), y = p.under(x, z); for (const a of [1, -1]) for (const b of [1, -1]) S.beam([x + a * 1.6, y, z + b * 1.1], [x + a * 1.6, y + 2.3, z + b * 1.1], 0.09, 0xa98a5f); T.quad([x - 1.9, y + 2.3, z + 1.4], [x + 1.9, y + 2.3, z + 1.4], [x + 1.9, y + 2.8, z], [x - 1.9, y + 2.8, z], 0x3f7a45, M.FABRIC); T.quad([x + 1.9, y + 2.3, z - 1.4], [x - 1.9, y + 2.3, z - 1.4], [x - 1.9, y + 2.8, z], [x + 1.9, y + 2.8, z], 0x3f7a45, M.FABRIC); S.box(x, y + 0.45, z, 2.6, 0.9, 0.8, 0x9a7f5b, 0, 'b'); for (let i = 0; i < 5; i++) S.box(x - 1 + i * 0.5, y + 0.98, z, 0.4, 0.16, 0.6, [0xc8453a, 0xe2b13c, 0x78a83f, 0xd97a2e, 0x8a4a6a][i], 0); p.block([[x - 1.3, z - 0.4], [x + 1.3, z - 0.4], [x + 1.3, z + 0.4], [x - 1.3, z + 0.4]], y - 0.1, y + 0.95); }
}

/** The clock of Seward Park at Division and Sedgwick, after a photo: a tapering shaft of green metal with panels of gold, four white dials, and a roof of slats that reaches far out. */
export function sewardClock(k: Kit) {
  const p = k.at(900.9, 1827.5, 0.1), S = p.draw, G = 0x1f6b4a, D2 = 0x174f38, GOLD = 0xd8b95a, H = 9.2, w0 = 0.92, w1 = 0.62;
  p.box(0, 0.35, 0, 2.5, 0.9, 2.5, D2, M.GLOSS); S.box(0, 0.95, 0, 2.15, 0.35, 2.15, G, M.GLOSS); p.block([[-0.95, -0.95], [0.95, -0.95], [0.95, 0.95], [-0.95, 0.95]], 0, 9);
  for (let i = 0; i < 4; i++) { const a = i * Q; p.frame(0, 0, 0, a); const hw = (y: number) => w0 + ((w1 - w0) * (y - 1.1)) / 6.6, f = (y0: number, y1: number, in0: number, in1: number, d: number, c: number, m: number = M.GLOSS) => S.quad([hw(y0) + d, y0, hw(y0) - in0], [hw(y0) + d, y0, in0 - hw(y0)], [hw(y1) + d, y1, in1 - hw(y1)], [hw(y1) + d, y1, hw(y1) - in1], c, m);
    f(1.1, 7.2, 0, 0, 0, G); f(1.45, 5, 0.34, 0.24, 0.03, D2); f(1.55, 4.9, 0.42, 0.32, 0.05, GOLD); f(1.55, 4.6, 0.62, 0.52, 0.07, G); f(1.55, 4.3, 0.72, 0.62, 0.09, GOLD);
    S.box(0.8, 6.55, 0, 0.12, 0.62, 0.7, D2, M.GLOSS); for (const e of [0.22, 0.12]) S.box(0.88, 6.55, 0, 0.05, e * 2, e * 2, e > 0.2 ? GOLD : D2);
    S.box(0.72, 7.95, 0, 0.36, 1.6, 1.8, G, M.GLOSS, 'k'); S.disc(0.93, 7.95, 0, 0.72, 20, D2); p.board(1.26, 1.26, dial(false, '#f4f2ea'), 0.96, 7.95, 0, { on: true, cut: true, px: 90, key: 'sdial' });
    p.board(1.1, 0.62, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'SEWARD', W / 2, h * 0.27, W * 0.96, h * 0.4, '#d8b95a', { weight: 800 }); write(c, 'PARK', W / 2, h * 0.75, W * 0.7, h * 0.4, '#d8b95a', { weight: 800 }); }, 0.78, 5.6, 0, { on: true, cut: true, px: 90, key: 'sname' });
    for (const s of [1, -1]) S.beam([0.8, 8.6, s * 0.6], [1.75, 9.35, s * 1], 0.12, G, M.GLOSS); }
  p.frame(); S.box(0, 8.9, 0, 1.9, 0.3, 1.9, D2, M.GLOSS); for (const s of [1, -1]) S.box(0, H + 0.12, s * 1.15, 4.2, 0.24, 0.16, G, M.GLOSS); for (let i = 0; i < 15; i++) S.box(-2 + (i * 4) / 14, H + 0.36, 0, 0.09, 0.26, 4.2, G, M.GLOSS);
  const [, Y] = p.world(0, 7.95, 0); clocks(k, [0, 1, 2, 3].map((i) => { const a = i * Q, [x, , z] = p.world(Math.cos(a) * 0.97, 0, -Math.sin(a) * 0.97); return { x, y: Y, z, a: p.a + a, r: 0.6 }; }));
}
/** The round fountain at Division and Orleans: a low rim of stone, three bowls, jets when it is warm. How it looks is a guess, the map only knows its circle. */
export function sewardFountain(k: Kit) {
  const p = k.at(1016, 1829), S = p.draw, st = 0xc6bca5, y = p.under(0, 0), n = 20, R = 4.3; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, P = (t: number, r: number, h: number) => [Math.cos(t) * r, y + h, Math.sin(t) * r]; S.quad(P(b, R, -0.3), P(a, R, -0.3), P(a, R, 0.5), P(b, R, 0.5), st, CUT); S.quad(P(b, R, 0.5), P(a, R, 0.5), P(a, R - 0.55, 0.5), P(b, R - 0.55, 0.5), 0xd6cdb8, CUT); S.quad(P(a, R - 0.55, 0), P(b, R - 0.55, 0), P(b, R - 0.55, 0.5), P(a, R - 0.55, 0.5), st, CUT); }
  S.cyl(0, 0, y + 0.3, y + 0.34, R - 0.5, R - 0.5, n, warm() ? 0x6fa3ad : 0x9a948a, warm() ? M.POOL : CUT); S.cyl(0, 0, y, y + 1.1, 0.55, 0.4, 12, st, CUT); S.cyl(0, 0, y + 1, y + 1.35, 0.5, 1.5, 16, st, CUT); S.cyl(0, 0, y + 1.3, y + 2.1, 0.28, 0.2, 10, st, CUT); S.cyl(0, 0, y + 2, y + 2.25, 0.25, 0.75, 14, st, CUT);
  p.block(Array.from({ length: 12 }, (_, i): XZ => [Math.cos(i * 0.5236) * R, Math.sin(i * 0.5236) * R]), y - 0.3, y + 0.5); p.post(0, 0, 0.9, y, y + 2.2);
  if (warm()) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.thin.tube([[Math.cos(a) * 3.3, y + 0.35, Math.sin(a) * 3.3], [Math.cos(a) * 2.6, y + 1.7, Math.sin(a) * 2.6], [Math.cos(a) * 1.7, y + 1.5, Math.sin(a) * 1.7]], [0.03, 0.045, 0.03], 4, 0xdfeef2, M.GLOSS); }
}
/** Iron fence between brick piers with stone bowls along Orleans Street, open at every path, and the lamps with white globes. */
export function sewardFence(k: Kit) {
  const p = k.at(1030, 1862), S = p.draw, line = (z: number) => -0.4 + ((z + 24) / 60) * 6.2; for (const [a, b] of [[-22, -9], [-5, 9], [13, 28]] as const) { railing(p, [[line(a), a], [line(b), b]], 1.2, IRON); for (const z of [a, b]) { const x = line(z), y = p.under(x, z); p.box(x, y + 0.95, z, 0.8, 2.1, 0.8, 0x8a4a3a, B, 'tb'); S.box(x, y + 2.05, z, 1, 0.16, 1, 0xcfc6b0, CUT); S.cyl(x, z, y + 2.1, y + 2.25, 0.18, 0.16, 9, 0xcfc6b0, CUT); S.cyl(x, z, y + 2.25, y + 2.6, 0.22, 0.62, 12, 0xcfc6b0, CUT); S.ball(x, y + 2.62, z, 0.5, 0.3, 0.5, 7, 0x5b8a3f, M.FOLIAGE); } for (let z = a + 1.6; z < b - 1; z += 1.7) S.ball(line(z) - 0.9, p.under(line(z) - 0.9, z) + 0.25, z, 0.75, 0.5, 0.8, 6, 0x4c7a3a, M.FOLIAGE); }
}

/** What stands on the rubber ground of Stanton Park: two climbing towers with slides and swings, a round spray pool, benches in the shade; and the small one behind the school. */
export function stantonPlay(k: Kit) {
  Y.playground(k.at(404.6, 1611.2), { size: 1, seed: 1, ground: false, w: 14, d: 9 });
  Y.drinkingFountain(k.at(399.5, 1566, 1.2));
  for (const [x, z, a] of [[401.5, 1557, Math.PI], [394.5, 1550, -Math.PI / 2]]) Y.bench(k.at(x, z, a));
}
/** Backstop, plate, bags and a bench for each side. `x`, `z` is home plate, the field opens along the turn `a`. */
export const diamond = (x: number, z: number, a: number) => (k: Kit) => {
  const u = Math.cos(a), v = -Math.sin(a), w = 0xf2efe6; Y.backstop(k.at(x - u * 4.2, z - v * 4.2, a)); const p = k.at(x, z, a), S = p.draw, q = (e: number, f: number, s: number) => { const y = p.under(e, f); S.box(e, y + 0.05, f, s, 0.1, s, w, 0, 'b'); }; q(0, 0, 0.45); const d = 18.3 * Math.SQRT1_2; q(d, d, 0.4); q(d, -d, 0.4); q(2 * d, 0, 0.4); { const y = p.under(12.8, 0); S.box(12.8, y + 0.07, 0, 0.2, 0.08, 0.6, w); }
  for (const s of [1, -1]) { const e = 3.5, f = s * 8.5; Y.bench(k.at(...at2(p, e, f), a + s * 0.78), { w: 3.4, color: 0x9aa1a3 }); }
};
const at2 = (p: Place, e: number, f: number): [number, number] => { const [X, , Z] = p.world(e, 0, f); return [X, Z]; };

// ---------------------------------------------------------------- Wild Mile ----
/** The floating gardens on both sides of the boardwalk in the canal, after photos: rafts with an edge of timber, waist-high prairie, reeds along the water, goldenrod and mallow. */
const RAFTS: XZ[][] = [
  [[-182, 1433.3], [-181, 1440], [-177.6, 1445.4], [-172.5, 1449.5], [-170.9, 1448.6], [-171.6, 1444], [-175.2, 1437.2], [-180.9, 1432.7]],
  [[-170.6, 1451], [-165.8, 1454.8], [-157, 1469.5], [-153.6, 1467.4], [-165.5, 1448]],
  [[-156.7, 1470], [-155.6, 1471.9], [-154.4, 1478.9], [-152.4, 1482.2], [-149.6, 1477.8], [-154.9, 1468.9]], [[-149.6, 1491.6], [-146.8, 1496.2], [-142.1, 1493.5], [-130.5, 1512.2], [-129.3, 1511.5], [-141.8, 1490.6]],
  [[-149.4, 1496.7], [-151.9, 1492.9], [-153.2, 1485.3], [-156.4, 1479.7], [-157.4, 1473.3], [-160.5, 1467.8], [-165.1, 1470.4], [-168.5, 1464.7], [-164.1, 1462.1], [-167.3, 1456.3], [-172.5, 1452.3], [-175.2, 1453.9], [-166.3, 1473.2], [-165.9, 1479.5], [-157.8, 1489.5]],
  [[-142.8, 1507.3], [-134, 1516.6], [-131.7, 1514.8], [-138.1, 1504.3]], [[-190.7, 1415.9], [-187.2, 1428.6], [-180.8, 1424.7], [-186.6, 1414.2]], [[-186.2, 1430.4], [-186.1, 1435.5], [-184.4, 1440.3], [-179.4, 1449.2], [-177, 1451.9], [-174.6, 1450.5], [-179.7, 1446.6], [-183, 1440.8], [-183.9, 1434.3]],
];
export function wildmile(k: Kit) {
  const W = k.g.world, y = W.surface(-172, 1470).y + 0.02, p = k.at(k.x, k.z, 0, y), S = p.draw, near = W.lite ? 38 : 62, wet = (x: number, z: number) => W.surface(x, z).water && W.floor(x, z, y + 1.5).kind === 'water';
  for (const r of RAFTS) { const q = mine(p, r); flat(S, q, 0.1, 0x5d6b3a, M.FOLIAGE); q.forEach((a, i) => { const b = q[(i + 1) % q.length]; S.beam([a[0], 0.08, a[1]], [b[0], 0.08, b[1]], 0.2, 0x8a7a5e, M.BOARDS); }); }
  for (const fine of [true, false]) {
    const P = new Meadow(k.x, k.y, k.z, 64, !fine), st = fine ? (W.lite ? 1.35 : 1.05) : 2.1, big = fine ? 1.05 : 1.7;
    for (const r of RAFTS) { const X = r.map((q) => q[0]), Z = r.map((q) => q[1]), R = new Float32Array(r.flat()); let n = 0; for (let x = Math.min(...X); x < Math.max(...X); x += st) for (let z = Math.min(...Z); z < Math.max(...Z); z += st) { n++; const a = x + rnd(x * 3 + z) * st * 0.8, b = z + rnd(z * 5 + x) * st * 0.8; if (!inRing(R, a, b) || !wet(a, b)) continue; const e = rnd(a * 1.7 + b * 2.3 + n), h = y + 0.08; if (e < 0.3) P.grass(a, h, b, big); else if (e < 0.48) P.reeds(a, h, b, big * 0.8); else if (e < 0.72) P.mound(a, h, b, 0.62 * big, 0.6, [0x4d7a38, 0x5f8f3f, 0x6f9a48], { flowers: e < 0.6 ? [0xe6b8c8, 0xf0ece0] : undefined }); else P.bloom(a, h, b, Math.floor(e * 40), big); } }
    k.patch(P.mesh(), fine ? 0 : near, fine ? near : 260);
  }
}

/** The yard of the power company on Crosby Street, after photos from the air of 2025: transformers with cooling fins, green cabinets in rows, posts with insulators, and the frame of the switch
 *  house that is going up since the end of 2025. */
export function switchyard(k: Kit) {
  const p = k.at(275, 1880, 0), S = p.draw, G = 0x5f7568, GREY = 0xa3a9a8, y = (x: number, z: number) => p.under(x, z);
  for (const [x, z] of [[-8, 4], [2, 7], [12, 10], [-18, 14], [-6, 17], [6, 20]]) { const v = y(x, z); S.box(x, v + 1.3, z, 3, 2.5, 2.2, GREY, 0, 'b'); for (let i = 0; i < 5; i++) S.box(x - 1.2 + i * 0.6, v + 1.3, z + 1.35, 0.1, 1.9, 0.5, 0x8a908f, 0); for (const e of [-0.8, 0, 0.8]) { S.cyl(x + e, z, v + 2.5, v + 3.5, 0.13, 0.08, 6, 0x7a4a3a, 0); } p.block([[x - 1.5, z - 1.1], [x + 1.5, z - 1.1], [x + 1.5, z + 1.6], [x - 1.5, z + 1.6]], v - 0.2, v + 2.55); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = -34 + i * 2.7, z = 8 + j * 6.5, v = y(x, z); S.box(x, v + 1, z, 2, 2, 1.3, i % 3 ? G : 0xd9dbd6, 0, 'b'); p.block([[x - 1, z - 0.65], [x + 1, z - 0.65], [x + 1, z + 0.65], [x - 1, z + 0.65]], v - 0.2, v + 2.05); }
  for (const z of [1, 25]) { for (const x of [-14, 0, 14]) { const v = y(x, z); S.box(x, v + 3.4, z, 0.28, 6.8, 0.28, 0x8d9392, M.METAL); p.post(x, z, 0.2, v - 0.2, v + 6.8); } S.box(0, y(0, z) + 6.7, z, 28.4, 0.35, 0.35, 0x8d9392, M.METAL); }
  for (const x of [-12, -4, 4, 12]) S.beam([x, y(x, 1) + 6.5, 1], [x, y(x, 25) + 6.5, 25], 0.04, 0x2b2d30);
  // Steel frame of the new house beside the old one: three floors, no walls yet.
  const q = k.at(293, 1853, 0.38), F = q.draw, R = 0x9a4a38, v = q.under(0, 0); for (const f of [0, 1, 2]) { for (const x of [-9, -3, 3, 9]) for (const z of [-5, 5]) F.box(x, v + f * 4 + 2, z, 0.3, 4, 0.3, R, 0); for (const z of [-5, 5]) F.box(0, v + f * 4 + 4, z, 18.3, 0.32, 0.26, R, 0); for (const x of [-9, -3, 3, 9]) F.box(x, v + f * 4 + 4, 0, 0.26, 0.32, 10, R, 0); if (f < 2) F.box(0, v + f * 4 + 4.2, 0, 18.6, 0.16, 10.4, 0xb5b2aa, 0); }
  q.block([[-9.3, -5.2], [9.3, -5.2], [9.3, 5.2], [-9.3, 5.2]], v + 3.9, v + 8.3); for (const x of [-9, -3, 3, 9]) for (const z of [-5, 5]) q.post(x, z, 0.22, v - 0.2, v + 4);
}

/** The play lot beside 542 W Elm, new in 2026, after the drawing of its architects: towers of wood on blue and sand-coloured rubber, black iron with two gates, benches. */
export function elmPlay(k: Kit) {
  const p = k.at(627, 1899, 0); Y.playground(p, { size: 2, w: 20, d: 14, seed: 2, tint: [0xb98a55, 0xe0a63a, 0xb98a55, 0xd65a30], ground: 0x4f8a99 });
  for (const [x, z, a] of [[614.5, 1893, 0], [614.5, 1901, 0], [639, 1899, Math.PI]]) Y.bench(k.at(x, z, a));
  Y.ironFence(k, [[612.4, 1888], [612.8, 1911.5], [640.8, 1910.8], [640.2, 1887.4], [612.4, 1888]], { h: 1.2, gates: [[612.6, 1899.5], [627, 1911.1]] });
}
