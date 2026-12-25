import { M } from '../../game/art';
import { write } from '../exteriors/kit';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { clear, clearWall, group, type Kit } from '../exteriors/kit';
import { cross, roofed, stage } from '../exteriors/roofs';
import { light } from '../exteriors/windows';
import * as P from './parts';
import { inside } from './northcenter-shops';

const Q = Math.PI / 2, WHITE = 0xf0eee8, CUT = M.CONCRETE;
const face = (S: Shape, x: number, z0: number, z1: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
/** A flat shape with a pointed head: `w` wide, straight from y0 to `foot`. */
function point(S: Shape, x: number, z: number, w: number, y0: number, foot: number, c: number, m = 0) { const r = w / 2, N = 5, C = [x, foot, z]; face(S, x, z - r, z + r, y0, foot, c, m); for (const s of [1, -1]) for (let i = 0; i < N; i++) { const q = (j: number) => { const a = (Math.PI / 3) * (j / N); return [x, foot + w * Math.sin(a), z + s * (w * Math.cos(a) - r)]; }, a = q(i), b = q(i + 1); if (s > 0) S.quad(C, C, b, a, c, m); else S.quad(C, C, a, b, c, m); } }

/** Covenant church of 1901 at Byron Street, 3901 North Marshfield Avenue, after eight photos: gray clapboards on a foot of red brick, a gable with one wide pointed window, a corner tower with an eight-sided belfry,
 *  a red door under a white rosette; beside it the brick hall with two tall piers and a cross between them. */
function covenant(k: Kit) {
  const p = k.wall(-1664.6, -3627.6, -1664.4, -3614.9), S = p.draw, SIDE = 0xb9afa0, RED = 0x7a3529, c = 0.35, half = 6, E = 6.8, L = 22, T = 11.8, tz = -4.1, w = 4.8, BO = M.BOARDS;
  // The nave.
  S.box(-L / 2, 2.9, c, L, 7.8, half * 2, SIDE, BO, 'tb'); S.box(-L / 2, 0.15, c, L + 0.12, 2.3, half * 2 + 0.12, RED, M.BRICK, 'b'); p.block([[-L, c - half], [0, c - half], [0, c + half], [-L, c + half]], -1, E); roofed(p, [-L, c], [0, c], half, E, 12.8, 0x6d655e, M.SHINGLE, { wall: SIDE, wallCode: BO, over: 0.4 });
  for (const s of [1, -1]) S.beam([0.3, E - 0.15, c + s * (half + 0.15)], [0.3, 12.7, c], 0.28, WHITE);
  { const z = 1.25, W = 3.5, y = 3, f = 5.2, G = 0x6f6242; point(S, 0.03, z, W + 0.5, y - 0.2, f, WHITE); point(S, 0.06, z, W, y, f, G, M.TAIL); S.box(0.1, f - 0.05, z, 0.12, 0.42, W, WHITE, 0, 'k'); S.box(0.1, y + 1.15, z, 0.1, 0.07, W, WHITE, 0, 'k'); for (const u of [-1.05, -0.35, 0.35, 1.05]) S.box(0.1, (y + f) / 2, z + u, 0.1, f - y, 0.09, WHITE, 0, 'k');
    const H = f + W * 0.866; for (const s of [1, -1]) { S.beam([0.1, f, z], [0.1, f + 1.5, z + s * 0.72], 0.09, WHITE); S.beam([0.1, f + 1.5, z + s * 0.72], [0.1, f + 1.85, z + s * 1.05], 0.09, WHITE); S.beam([0.1, f, z + s * 1.05], [0.1, f + 1.5, z + s * 0.45], 0.07, WHITE); S.beam([0.1, f + 1.5, z + s * 0.45], [0.1, H - 0.2, z], 0.07, WHITE); } }
  light(S, 0.02, 3, 4.95, 0.9, 3, { pointed: true, trim: WHITE, plain: 0x6a5f45 }); S.disc(0.03, 9.9, c, 0.66, 18, WHITE); S.disc(0.06, 9.9, c, 0.52, 18, 0x6f6242, M.TAIL); for (const z of [2.9, 0.4]) win(S, 0.07, 0.35, z, 1.2, 0.75, { cols: 2, rows: 1, frame: WHITE, sill: false });
  // Along Byron Street and at the back.
  p.frame(-13.6, 0, c - half, Q); for (const u of [-6.8, -3.4, 0, 3.4, 6.8]) { light(S, 0.02, 3, u, 0.9, 3, { pointed: true, trim: WHITE, plain: 0x6a5f45 }); win(S, 0.07, 0.35, u, 1.2, 0.75, { cols: 2, rows: 1, frame: WHITE, sill: false }); } S.box(0.25, E - 0.12, 0, 0.3, 0.2, 16.6, WHITE, 0, 'k'); p.frame();
  // The tower: two small windows on both streets, the belfry of shingles, the spire with its flared foot.
  const x = -w / 2 + 0.15; S.box(x, T / 2 - 0.5, tz, w, T + 1, w, SIDE, BO, 'tb'); S.box(x, 0.15, tz, w + 0.14, 2.3, w + 0.14, RED, M.BRICK, 'b'); p.block([[x - w / 2, tz - w / 2], [x + w / 2, tz - w / 2], [x + w / 2, tz + w / 2], [x - w / 2, tz + w / 2]], -1, T); S.box(x, T, tz, w + 0.4, 0.24, w + 0.4, 0x3d5448);
  for (const a of [0, Q]) { p.frame(x + (Math.cos(a) * w) / 2, 0, tz - (Math.sin(a) * w) / 2, a); for (const u of [-0.7, 0.7]) light(S, 0.02, 7.5, u, 0.75, 1.3, { pointed: true, trim: WHITE, plain: 0x6a5f45 }); if (a) light(S, 0.02, 3, 0, 0.9, 3, { pointed: true, trim: WHITE, plain: 0x6a5f45 }); } p.frame();
  const BL = 0xc3ab9c, t = Math.PI / 8, R = 2.2, ap = R * Math.cos(t); stage(S, x, tz, T + 0.1, 14.6, R, R, 8, BL, M.SHINGLE, { turn: t }); stage(S, x, tz, 14.4, 15.2, R + 0.6, R - 0.35, 8, 0xa3826e, M.SHINGLE, { turn: t }); stage(S, x, tz, 15.2, 18.9, R - 0.35, 0.05, 8, 0xa3826e, M.SHINGLE, { turn: t }); p.bump(x - 1.9, x + 1.9, tz - 1.9, tz + 1.9, T, 16);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.frame(x + Math.cos(a) * ap, 0, tz - Math.sin(a) * ap, a); win(S, 0.02, 12.3, 0, 0.85, 1.75, { arch: true, cols: 1, rows: 5, frame: 0x6b5a4c, trim: BL, glass: 0x3a332c, sill: false }); } p.frame();
  // The red door.
  { const X = 0.15; point(S, X + 0.03, tz, 2.95, 0.2, 3.5, WHITE); point(S, X + 0.07, tz, 2.35, 3.55, 3.58, 0xdedbd2); S.disc(X + 0.1, 4.4, tz, 0.78, 18, WHITE); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Q; S.disc(X + 0.13, 4.4 + Math.sin(a) * 0.45, tz + Math.cos(a) * 0.45, 0.24, 8, 0xc9c5ba); } face(S, X + 0.08, tz - 1.1, tz + 1.1, 2.75, 3.4, 0x4c4432, M.TAIL); face(S, X + 0.08, tz - 1.1, tz + 1.1, 0.35, 2.65, 0xb51a22); S.box(X + 0.1, 1.5, tz, 0.05, 2.3, 0.05, 0x7a1016, 0, 'k'); for (const s of [1, -1]) S.box(X + 0.16, 2.6, tz + s * 1.75, 0.2, 0.4, 0.2, 0x22252a);
    S.box(X + 0.75, -0.1, tz, 1.5, 0.84, 3.5, 0xa79c8b, CUT, 'b'); S.box(X + 1.65, -0.2, tz, 0.4, 0.74, 3.5, 0xa79c8b, CUT, 'b'); p.bump(X, X + 1.5, tz - 1.75, tz + 1.75, -0.6, 0.32); p.bump(X + 1.5, X + 1.85, tz - 1.75, tz + 1.75, -0.6, 0.17); S.box(X + 0.02, 0.95, tz - 1.95, 0.06, 0.9, 0.7, 0xcfc3a4, CUT, 'k'); }
  // The hall beside it.
  const A = 1.55, z0 = 6.4, z1 = 15.45, h = 4.7, BR = 0x80594d, W = z1 - z0, m = (z0 + z1) / 2; S.box((A - 23) / 2, h / 2 - 0.5, m, 23 + A, h + 1, W, BR, M.BRICK, 'tb'); S.box((A - 23) / 2, h - 0.4, m, 23 + A + 0.16, 1, W + 0.16, 0x9b9081, CUT, 'b'); p.block([[-23, z0], [A, z0], [A, z1], [-23, z1]], -1, h + 0.1);
  face(S, A + 0.03, 6.7, 10.3, 0.9, 3.75, 0x1f2326); win(S, A + 0.04, 0.92, 8.5, 3.5, 2.75, { cols: 4, rows: 1, frame: 0x2b2826, sill: false, glass: 0x1b2024 }); win(S, A + 0.03, 2.1, 14.35, 1.3, 1.3, { cols: 1, rows: 2, frame: 0xd8d4c8 });
  for (let i = 0; i < 5; i++) { const y = 0.9 - i * 0.18, x0 = A, x1 = A + 1.1 + i * 0.32; S.box((x0 + x1) / 2, y / 2 - 0.3, 8.5, x1 - x0, y + 0.6, 3.6, 0xb0a695, CUT, 'kb'); p.bump(x0, x1, 6.7, 10.3, -0.6, y); }
  for (const z of [10.75, 12.65]) { S.box(A + 0.75, 4.6, z, 1.5, 11.2, 0.5, BR, M.BRICK, 'b'); p.bump(A, A + 1.5, z - 0.25, z + 0.25, -1, 10.2); } S.box(A + 0.75, 9.1, 11.7, 1.7, 0.7, 3, 0x6d4a40, M.BRICK); for (const s of [1, -1]) S.beam([A + 0.75, 4.8, 11.7 - s * 0.7], [A + 0.75, 8.7, 11.7 + s * 0.7], 0.05, 0x2a2826); cross(S, A + 0.75, 11.7, 9.4, 3, 0xd6d8d8, M.METAL, Q);
}

/** The Burrito House, 3547 North Lincoln Avenue, after three photos: a stepped gable of yellow brick with a half-round window, a white bay, and one green roof of tin over the windows of both houses. */
function burrito(k: Kit) {
  const p = k.wall(-1929.8, -2940.2, -1923.1, -2927.2), S = p.draw, X = 0.3, BR = 0xa67b52, ST = 0xe3d6bb, c = -4, RED = 0x7c3d2e, G = 0x2f8f63;
  S.box(X / 2, 3.6, c, X, 9.2, 6.66, BR, M.BRICK, 'b'); [3.33, 2.6, 1.95, 1.3, 0.65].forEach((r, i) => { const y = 8.2 + i * 0.82; if (i) S.box(X / 2, y - 0.41, c, X, 0.82, r * 2, BR, M.BRICK, 'b'); S.box(X / 2, y + 0.06, c, X + 0.24, 0.14, r * 2 + 0.16, ST, CUT); }); p.bump(0, X, c - 3.33, c + 3.33, -1, 8.2);
  S.box(X + 0.12, 7.5, c, 0.3, 0.34, 6.8, ST, CUT, 'k'); S.box(X + 0.06, 7.2, c, 0.16, 0.2, 6.7, ST, CUT, 'k');
  { const y = 8.75, N = 10, q = (r: number, i: number, d: number) => [X + d, y + Math.sin((Math.PI * i) / N) * r, c + Math.cos((Math.PI * i) / N) * r], C = [X + 0.06, y, c]; for (let i = 0; i < N; i++) { S.quad(q(0.7, i, 0.03), q(1.2, i, 0.03), q(1.2, i + 1, 0.03), q(0.7, i + 1, 0.03), ST, CUT); S.quad(C, C, q(0.7, i + 1, 0.06), q(0.7, i, 0.06), 0x2c353b, M.GLASS); } S.box(X + 0.08, y - 0.07, c, 0.2, 0.16, 2.5, ST, CUT, 'k'); }
  win(S, X + 0.02, 4.75, -2.2, 1.05, 1.85, { cols: 1, rows: 2, frame: WHITE, trim: ST, surround: 0.26, head: 0.26, lit: true });
  // The bay.
  { const z = -5.35, a = 1.5, b = 0.85, d = 0.9, y0 = 3.8, y1 = 8.15, q: [number, number][] = [[X, a], [X + d, b], [X + d, -b], [X, -a]]; for (let i = 0; i < 3; i++) S.quad([q[i][0], y0, z + q[i][1]], [q[i + 1][0], y0, z + q[i + 1][1]], [q[i + 1][0], y1, z + q[i + 1][1]], [q[i][0], y1, z + q[i][1]], WHITE, 0, true); S.quad([X, y1, z - a], [X, y1, z + a], [X + d, y1, z + b], [X + d, y1, z - b], 0xd9d5ca, 0, true); S.quad([X, y0, z + a], [X, y0, z - a], [X + d, y0, z - b], [X + d, y0, z + b], 0xd9d5ca, 0, true); p.bump(X, X + d, z - 1.1, z + 1.1, y0, y1);
    const t = Math.atan2(a - b, d), an = Q - t, len = Math.hypot(d, a - b); for (const s of [0, 1, -1]) { p.frame(X + (s ? d / 2 : d), 0, z + (s * (a + b)) / 2, -s * an); const w = s ? len : b * 2; win(S, 0.03, 4.75, 0, s ? 0.62 : 1.1, 1.75, { cols: 1, rows: 2, frame: 0x6f7470, trim: WHITE, lit: s === 0 }); for (const y of [y1 - 0.12, 7.35, 6.75]) S.box(0.06, y, 0, 0.16, 0.12, w + 0.08, WHITE, 0, 'k'); } p.frame(); }
  // Shop windows between posts of brick, the green roof over them, the name on it.
  S.box(X / 2, 3.4, 3.4, X, 1.2, 7.8, BR, M.BRICK, 'b'); S.box(X / 2, 1.2, 3.4, X, 3.4, 7.8, 0x2e2c2a, 0, 'b'); face(S, X + 0.01, -7.3, 7.3, -0.4, 3, 0x33302d); p.bump(0, X, -0.7, 7.3, -1, 4);
  for (const z of [7.05, -0.45, -7.05]) S.box(X + 0.1, 1.3, z, 0.24, 3.4, 0.5, RED, M.BRICK, 'k'); S.box(X + 0.05, 0.2, 0, 0.12, 0.9, 14.5, 0x9a9890, M.TILE, 'k'); win(S, X + 0.04, 0.7, 2.75, 5.6, 1.95, { cols: 5, rows: 1, frame: 0xc9ccca, sill: false, lit: true }); win(S, X + 0.04, 0.7, -4, 3.7, 1.95, { cols: 3, rows: 1, frame: 0xc9ccca, sill: false, lit: true }); inside(p, 'cafe', X + 0.072, 0.72, 2.63, -0.05, 5.55); inside(p, 'cafe', X + 0.072, 0.72, 2.63, -5.85, -2.15, 1); for (const z of [6.2, -1.3, -6.35]) { face(S, X + 0.13, z - 0.5, z + 0.5, 0.02, 2.5, 0xe8e8e4); win(S, X + 0.13, 0.5, z, 0.74, 1.8, { cols: 1, rows: 1, frame: 0xe8e8e4, sill: false, lit: true }); }
  const l = 7.35, x1 = X + 0.95; S.quad([x1, 3, l], [x1, 3, -l], [X, 4.05, -l], [X, 4.05, l], G, M.SHINGLE); face(S, x1, -l, l, 2.75, 3, 0x9c8a2e); S.quad([X, 2.75, l], [X, 2.75, -l], [x1, 2.75, -l], [x1, 2.75, l], 0x4b4a44, 0, true); for (const s of [1, -1]) S.quad([X, 2.75, s * l], [x1, 2.75, s * l], [x1, 3, s * l], [X, 4.05, s * l], G, 0, true);
  p.board(7.2, 1.05, (g, w, h) => { g.clearRect(0, 0, w, h); write(g, 'BURRITO HOUSE', w / 2, h / 2, w * 0.98, h * 0.92, '#f6f5ef', { lit: true, weight: 900, outline: '#23312a' }); }, x1 + 0.02, 3.5, 2.3, { cut: true, px: 80 });
}

export function corner(g: Game) {
  g.world.clearing([[-1668.5, -3638], [-1640, -3638], [-1640, -3613.6], [-1668.5, -3613.6]], { trees: false, furniture: false, cars: false, buildings: true, doors: true }); group(g, 'covenantchurch', -1656, -3624, 'chunk', covenant); clear(g, -1668.2, -3622.5, 1.5); group(g, 'covenantsign', -1668, -3622.5, 160, (k) => P.parishSign(k.at(-1668.2, -3622.5, Math.PI), { name: 'RESURRECTION', lines: ['COVENANT CHURCH', 'FOUNDED 1897'] }));
  clearWall(g, -1929.8, -2940.2, -1923.1, -2927.2, 3); group(g, 'burritohouse', -1926.5, -2933.7, 'chunk', burrito);
}
