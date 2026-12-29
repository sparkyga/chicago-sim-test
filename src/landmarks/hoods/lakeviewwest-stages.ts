import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { volume } from '../exteriors/facade';
import { blade, box, write, type Draw, type Kit } from '../exteriors/kit';
import { rnd } from '../exteriors/townhouses';
import { scroll } from './lakeviewwest-gable';
import * as P from './parts';
import { win } from './lakeviewwest-win';
import { inside } from './northcenter-shops';

/** Around the crossing of Lincoln, Ashland and Belmont, after photos: what is left of two theaters, a tower of brick, and a corner of glass. */
const lots = (n: number) => { let t = n * 7919 + 13; return () => (t = (t * 16807) % 2147483647) / 2147483647; };
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLASS, DARK = 0x2b2927, TERRA = 0xd3c7ac, SHADE = 0xb5a686;
const face = (S: Shape, x: number, z0: number, z1: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
const urn = (S: Shape, x: number, y: number, z: number, h: number) => { S.box(x, y + h * 0.12, z, h * 0.34, h * 0.24, h * 0.34, TERRA, CUT, 'b'); S.cyl(x, z, y + h * 0.24, y + h * 0.6, h * 0.08, h * 0.19, 8, TERRA, CUT); S.ball(x, y + h * 0.66, z, h * 0.17, h * 0.13, h * 0.17, 7, SHADE, CUT); S.cyl(x, z, y + h * 0.74, y + h, h * 0.07, h * 0.02, 6, TERRA, CUT); };

/** The front of the Belmont Theatre, 1635 West Belmont Avenue, Walter W. Ahlschlager, 1925: cream terracotta, twisted columns before three rows of windows, a tall blind arch under a crest at each end,
 *  urns along the balustrade. The house behind it was built in 1996. */
export function belmont(k: Kit) {
  const p = k.wall(-1644.01, -2176.02, -1686.65, -2175.11), S = p.draw, L = 21.3, foot = 4.7, sp = 15.2, H = 17.3, pav = 7;
  // Ground floor: pale stone, shops, a dark canopy.
  face(S, 0.08, -L, L, -1, foot, 0xc6bda8, CUT); for (let i = 0; i < 9; i++) { const z = -L + 2.4 + i * 4.72; if (i === 5) { P.canopy(p, { z, w: 3.8, d: 1.6, y: 2.9 }); win(S, 0.1, 0.1, z, 2.6, 2.7, { cols: 2, rows: 2, frame: DARK, sill: false, lit: true }); } else win(S, 0.1, 0.65, z, 3.5, 2.9, { cols: 3, rows: 2, frame: DARK, sill: false, lit: i % 3 > 0 }); }
  S.box(0.25, foot, 0, 0.5, 0.36, L * 2, TERRA, CUT, 'k'); S.box(0.16, foot - 0.4, 0, 0.32, 0.2, L * 2, SHADE, CUT, 'k');
  const m = L - pav, n = 8, w = (m * 2) / n; face(S, 0.06, -m, m, foot, sp, 0x4a4742, CUT);
  for (let i = 0; i < n; i++) { const z = -m + w * (i + 0.5); for (let f = 0; f < 3; f++) { win(S, 0.08, foot + 0.55 + f * 3.4, z, w - 0.9, 2.75, { cols: 2, rows: 2, frame: 0x2a2d30, sill: false, lit: (i * 3 + f) % 5 > 1 }); if (f) S.disc(0.11, foot + 0.05 + f * 3.4, z, 0.36, 10, TERRA, CUT); } }
  for (let i = 0; i <= n; i++) { const z = -m + w * i, x = 0.5; S.box(x, foot + 0.5, z, 1, 0.7, 1, TERRA, CUT, 'b'); S.cyl(x, z, foot + 0.85, sp - 0.9, 0.36, 0.33, 9, TERRA, CUT, false); for (let j = 0; j < 11; j++) { const y = foot + 1.1 + j * 0.8, a = j * 0.9; S.beam([x + Math.cos(a) * 0.36, y, z + Math.sin(a) * 0.36], [x + Math.cos(a + 1.5) * 0.36, y + 0.62, z + Math.sin(a + 1.5) * 0.36], 0.13, SHADE, CUT); S.beam([x + Math.cos(a + 3.1) * 0.36, y, z + Math.sin(a + 3.1) * 0.36], [x + Math.cos(a + 4.6) * 0.36, y + 0.62, z + Math.sin(a + 4.6) * 0.36], 0.13, SHADE, CUT); } S.cyl(x, z, sp - 0.95, sp - 0.35, 0.27, 0.46, 9, 0xc9a77a, CUT); S.box(x, sp - 0.2, z, 0.85, 0.3, 0.85, TERRA, CUT); urn(S, 0.5, H + 0.75, z, 1.7); }
  for (const s of [1, -1]) { const z = s * (L - pav / 2), r = 1.75, y0 = foot + 1, ys = 10.1, N = 10, q = (t: number, e: number, d: number) => [d, ys + Math.sin(t) * e, z + Math.cos(t) * e]; S.box(0.12, (foot + sp) / 2, z, 0.5, sp - foot, pav, 0xb7a382, B, 'k'); for (const e of [1, -1]) for (let j = 0; j < 13; j++) S.box(0.2, foot + 0.6 + j * 0.8, z + e * (pav / 2 - 0.45), 0.42, 0.66, j % 2 ? 0.95 : 0.65, TERRA, CUT, 'k');
    // The arch: a lattice of cream in a carved frame, a crest over it, a balcony on brackets below.
    face(S, 0.4, z - r, z + r, y0, ys, 0xb9ab8c, CUT); for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, c = [0.4, ys, z]; S.quad(c, c, q(b, r, 0.4), q(a, r, 0.4), 0xb9ab8c, CUT); S.quad(q(a, r, 0.56), q(a, r + 0.55, 0.56), q(b, r + 0.55, 0.56), q(b, r, 0.56), TERRA, CUT); S.quad(q(a, r + 0.55, 0.56), q(a, r + 0.55, 0.36), q(b, r + 0.55, 0.36), q(b, r + 0.55, 0.56), TERRA, CUT); }
    for (let i = -2; i <= 2; i++) S.box(0.44, (y0 + ys) / 2 + 0.5 * (2 - Math.abs(i)), z + i * 0.58, 0.07, ys - y0 + (2 - Math.abs(i)), 0.13, 0xe0d6bf, CUT, 'k'); for (let j = 0; j < 7; j++) S.box(0.43, y0 + 0.5 + j * 0.72, z, 0.06, 0.12, r * 2, 0xe0d6bf, CUT, 'k');
    for (const e of [1, -1]) { S.box(0.5, (y0 + ys) / 2, z + e * (r + 0.32), 0.36, ys - y0, 0.6, TERRA, CUT, 'k'); for (let j = 0; j < 6; j++) S.box(0.7, y0 + 0.5 + j * 0.8, z + e * (r + 0.32), 0.1, 0.4, 0.4, SHADE, CUT, 'k'); }
    S.box(0.62, y0 - 0.1, z, 0.9, 0.24, 5, TERRA, CUT, 'k'); for (const e of [1.9, 0.65, -0.65, -1.9]) S.box(0.5, y0 - 0.45, z + e, 0.6, 0.5, 0.3, SHADE, CUT, 'k');
    S.ball(0.42, 13.4, z, 0.3, 1.05, 0.85, 9, TERRA, CUT); S.ball(0.6, 13.4, z, 0.22, 0.65, 0.5, 8, SHADE, CUT); for (const e of [1, -1]) { S.ball(0.4, 12.8, z + e * 1.05, 0.22, 0.42, 0.5, 7, TERRA, CUT); S.ball(0.4, 14.1, z + e * 0.8, 0.2, 0.35, 0.36, 7, TERRA, CUT); } for (const e of [-2.9, -1, 1, 2.9]) urn(S, 0.5, H + 0.75, z + e, Math.abs(e) > 2 ? 2.6 : 1.9); }
  // Entablature, cornice, balustrade.
  S.box(0.35, sp + 0.35, 0, 0.7, 0.7, L * 2, TERRA, CUT, 'k'); S.box(0.3, sp + 1, 0, 0.6, 0.6, L * 2, SHADE, CUT, 'k'); S.box(0.6, H - 0.65, 0, 1.2, 0.4, L * 2 + 0.3, TERRA, CUT, 'k'); S.box(0.5, H - 0.25, 0, 0.8, 0.5, L * 2, TERRA, CUT, 'k'); S.box(0.5, H + 0.72, 0, 0.34, 0.16, L * 2, TERRA, CUT); for (let i = 0; i < 76; i++) { const z = -L + 0.3 + i * 0.56; S.quad([0.5, H, z + 0.12], [0.5, H, z - 0.12], [0.5, H + 0.66, z - 0.12], [0.5, H + 0.66, z + 0.12], TERRA, CUT, true); }
  // The upper floors of the new house stand back from the front.
  { const q = [[-1682, -2162], [-1680.4, -2096], [-1645, -2097], [-1646.4, -2163]].map(([x, z]) => { const [u, , v] = p.local(x, 0, z); return [u, v] as [number, number]; }).reverse(); volume(p, q, 16.6, 23.6, 0xb8ab92, 0); }
}

/** The Lincoln Theatre building of 1912 at the point between Lincoln and Ashland: new floors on its roof, stairs of iron on the Ashland side, a tall sign on Lincoln. The walls come from the book. */
export function lincoln(k: Kit) {
  const p = k.wall(-1531.91, -2147, -1530.14, -2084.04), S = p.draw, x = 0.04; // toward Ashland: +z is the end at the corner
  const iron = 0x2f3336; for (const y of [5.4, 9, 12.4]) { S.box(0.65, y, 19.5, 1.25, 0.1, 6.2, iron, M.CHECKER); for (const [q, r] of [[[1.27, y, 22.6], [1.27, y, 16.4]], [[0, y, 22.6], [1.27, y, 22.6]], [[1.27, y, 16.4], [0, y, 16.4]]]) { p.thin.quad(q, r, [r[0], y + 1, r[2]], [q[0], y + 1, q[2]], iron, 40); S.beam([q[0], y + 1, q[2]], [r[0], y + 1, r[2]], 0.07, iron); } for (const e of [17, 22]) S.beam([0.05, y - 0.9, e], [1.1, y - 0.05, e], 0.08, iron); }
  for (const [a, b, u, v] of [[5.45, 9, 17.4, 21.6], [9.05, 12.4, 21.6, 17.4]]) { for (const d of [0.45, 1.05]) S.beam([d, a, u], [d, b, v], 0.14, iron); for (let j = 1; j < 14; j++) S.box(0.75, a + ((b - a) * j) / 14, u + ((v - u) * j) / 14, 0.6, 0.04, 0.26, iron); } S.beam([0.75, 2.6, 17.2], [0.75, 5.4, 17.2], 0.07, iron); S.beam([0.3, 2.6, 17.2], [0.3, 5.4, 17.2], 0.07, iron); for (let j = 0; j < 8; j++) S.box(0.52, 2.8 + j * 0.34, 17.2, 0.45, 0.04, 0.05, iron);
  p.bump(0, 1.25, 16.5, 22.5, 5.2, 5.45);
  // The hall of the theater: tall piers of stone with glass between them.
  const n = 8, a = 11, w = 4.7; face(S, x, a - n * w - 0.6, a + 0.6, 4.7, 14.2, 0x3a3f42, G); for (let j = 0; j <= n; j++) S.box(0.22, 9.4, a - j * w, 0.44, 9.6, 1.5, 0xbcb39f, CUT, 'k'); for (const y of [7.6, 10.8]) S.box(0.1, y, a - (n * w) / 2, 0.14, 0.5, n * w, 0x5b5247, 0, 'k');
  // New floors, set back.
  const at = (q: number[][]) => q.map(([X, Z]) => { const [u, , v] = p.local(X, 0, Z); return [u, v] as [number, number]; }); volume(p, at([[-1527, -2137], [-1525.6, -2093], [-1514, -2093.5], [-1499, -2108], [-1521, -2137]]), 14.6, 18.2, 0xc9c5b8, 0, { parapet: 0.2 }); volume(p, at([[-1526.7, -2136], [-1526.2, -2122], [-1512, -2122], [-1519, -2136]]), 18, 21.2, 0xc9c5b8, 0, { parapet: 0.2 });
  // The map has a light shaft in the roof here, half under the new floors: a lid on it, or people fall in and stay there.
  volume(p, at([[-1527, -2107.1], [-1524.9, -2108.7], [-1526.4, -2111.7], [-1528.7, -2110]]), 11.4, 15.42, 0xc9c5b8, 0, { parapet: 0 });
  const s = k.wall(-1488.6, -2113.58, -1526.11, -2149.38); blade(s, 'LOFTS', { z: 14, y: 5.6, h: 5.4, d: 1.9, body: 0x2a2724, css: '#efe9da', color: '#8c2420' });
}

/** The loft building north of School Street with its tower of brick: windows in pairs, a band of stone, a blind arch on every side under a curved edge. */
export function tower(k: Kit) {
  const p = k.wall(-1621.6, -2349.18, -1566.72, -2349.97), S = p.draw, z = -6.6, w = 4.3, x0 = -8.2, x1 = 0.45, R = 31, T = 43.4, TOP = 49.6, BR = 0x9a7d5c, STONE = 0xc9bda2, cx = (x0 + x1) / 2;
  p.box(cx, T / 2, z, x1 - x0, T, w * 2, BR, B, 'tb'); p.block([[x0, z - w], [x1, z - w], [x1, z + w], [x0, z + w]], T, TOP);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, r = i % 2 ? w : (x1 - x0) / 2, l = i % 2 ? (x1 - x0) / 2 : w; p.frame(cx + Math.cos(a) * r, 0, z - Math.sin(a) * r, a);
    if (i === 0) for (let f = 0; f < 7; f++) for (const u of [-1.35, 1.35]) win(S, 0.02, 1.3 + f * 4.4, u, 2, 2.6, { cols: 2, rows: 2, frame: 0xd8d2c2, trim: STONE, head: 0.2, lit: (f + u) % 2 > 0 });
    for (let f = 0; f < 3; f++) for (const u of [-1, 1]) win(S, 0.02, R + 1.4 + f * 3.8, u, 1.15, 1.9, { cols: 1, rows: 2, frame: DARK, trim: STONE, head: 0.2, lit: f === 1 }); for (const e of [1, -1]) S.box(0.12, (R + T) / 2, e * (l - 0.55), 0.24, T - R, 1.1, BR, B, 'k');
    S.box(0.25, T, 0, 0.6, 0.55, l * 2 + 0.7, STONE, CUT, 'k'); S.box(0.12, T - 0.7, 0, 0.3, 0.3, l * 2 + 0.3, STONE, CUT, 'k');
    // The head: a wall whose edge rises in a bow, and a sunk arch in it.
    const N = 12, m = l - 0.25, e = (u: number) => TOP - 1.1 + 1.1 * Math.max(0, 1 - ((u / (m * 0.72)) ** 2)), ar = m * 0.66, ay = T + 2.1; for (let j = 0; j < N; j++) { const u0 = -m + (m * 2 * j) / N, u1 = -m + (m * 2 * (j + 1)) / N; S.quad([-0.2, T, u1], [-0.2, T, u0], [-0.2, e(u0), u0], [-0.2, e(u1), u1], BR, B); S.quad([-0.75, e(u0), u0], [-0.75, e(u1), u1], [0.02, e(u1) + 0.02, u1], [0.02, e(u0) + 0.02, u0], STONE, CUT, true); S.quad([-0.75, T, u0], [-0.75, T, u1], [-0.75, e(u1), u1], [-0.75, e(u0), u0], BR, B); S.quad([0.02, e(u1) - 0.25, u1], [0.02, e(u1), u1], [0.02, e(u0), u0], [0.02, e(u0) - 0.25, u0], STONE, CUT, true);
      const t0 = (Math.PI * j) / N, t1 = (Math.PI * (j + 1)) / N, q = (t: number, r2: number, d: number) => [d, ay + Math.sin(t) * r2, Math.cos(t) * r2], c = [-0.17, ay, 0]; S.quad(c, c, q(t1, ar, -0.17), q(t0, ar, -0.17), 0x7c6047, B); S.quad(q(t0, ar, 0), q(t0, ar + 0.4, 0), q(t1, ar + 0.4, 0), q(t1, ar, 0), 0xb0926c, B); S.quad(q(t0, ar + 0.4, 0), q(t0, ar + 0.4, -0.2), q(t1, ar + 0.4, -0.2), q(t1, ar + 0.4, 0), 0xb0926c, B); }
    for (const [d, s] of [[-0.24, 1], [-0.7, -1]]) S.quad([d, T, m * s], [d, T, -m * s], [d, TOP - 1.15, -m * s], [d, TOP - 1.15, m * s], BR, B); // one large face behind the narrow strips, which are left out from afar
    face(S, -0.17, -ar, ar, T + 0.3, ay, 0x7c6047, B); for (const s of [1, -1]) S.box(-0.1, T + 1.2, s * (ar + 0.2), 0.2, 1.8, 0.4, 0xb0926c, B, 'k'); }
  p.frame(); S.quad([x0, TOP - 1.6, z + w], [x1, TOP - 1.6, z + w], [x1, TOP - 1.6, z - w], [x0, TOP - 1.6, z - w], 0x6f675b, CUT);
  // Balconies of black iron on the side toward Belmont.
  for (let f = 1; f < 6; f++) for (const u of [-25, -19.5, -14, 1.5, 7, 13, 19, 25]) { if (Math.abs(u - z) < w + 1.4) continue; const y = 1.2 + f * 4.4; S.box(0.6, y, u, 1.2, 0.12, 2.8, 0x24282a); S.box(1.17, y + 1, u, 0.05, 0.06, 2.8, 0x24282a); for (let j = 0; j < 9; j++) S.quad([1.17, y, u - 1.38 + j * 0.345 + 0.02], [1.17, y, u - 1.38 + j * 0.345 - 0.02], [1.17, y + 1, u - 1.38 + j * 0.345 - 0.02], [1.17, y + 1, u - 1.38 + j * 0.345 + 0.02], 0x24282a, 0, true); for (const e of [-1.38, 1.38]) S.box(0.6, y + 1, u + e, 1.15, 0.05, 0.05, 0x24282a); win(S, 0.03, y + 0.15, u, 2.2, 2.7, { cols: 2, rows: 1, frame: DARK, sill: false, lit: (f + u) % 3 > 1 }); }
}

/** Whole Foods at Belmont and Ashland, 2017: the corner is glass from the ground to the roof, the doors stand in a dark frame, the name over them. */
export function wholefoods(k: Kit) {
  for (const [a, b, c, d, door] of [[-1531.75, -2228.23, -1533.03, -2216.03, 0], [-1533.03, -2216.03, -1524.11, -2198.99, 1], [-1524.11, -2198.99, -1516.71, -2203.11, 0], [-1516.11, -2199.84, -1497, -2200.1, 0]]) {
    const p = k.wall(a, b, c, d), S = p.draw, l = Math.hypot(c - a, d - b), H = 12.7, n = Math.max(2, Math.round(l / 2.1)); p.box(0.1, H / 2, 0, 0.3, H, l + 0.15, 0x6f8787, G); for (let i = 0; i <= n; i++) S.box(0.3, H / 2, -l / 2 + (l * i) / n, 0.12, H, 0.07, 0xb7bfc0, 0, 'ktb'); for (let j = 0; j <= 6; j++) S.box(0.29, (H * j) / 6, 0, 0.1, 0.08, l, 0xb7bfc0, 0, 'k'); S.box(0.2, H + 0.1, 0, 0.6, 0.34, l + 0.3, 0xd5d8d6); { const m = Math.max(1, Math.round(l / 5)), w = l / m; for (let j = 0; j < m; j++) { const z = l / 2 - w * (j + 0.5); if (!door) inside(p, 'shelves', 0.262, 0.3, 3.9, z - w / 2 + 0.1, z + w / 2 - 0.1, j % 2); inside(p, 'cafe', 0.262, 6.5, 10.4, z - w / 2 + 0.1, z + w / 2 - 0.1, j % 2); } }
    if (door) { p.box(0.75, 1.9, -2.6, 1.3, 3.8, 7, 0x2f3436, 0, 'b'); win(S, 1.42, 0.1, -2.6, 5.4, 2.9, { cols: 5, rows: 1, frame: 0xa7aeb0, sill: false, lit: true }); p.board(9.6, 4.2, (g, w, h) => { g.clearRect(0, 0, w, h); write(g, 'WHOLE', w / 2, h * 0.36, w * 0.94, h * 0.42, '#eef0ec', { lit: true, weight: 800, outline: '#6f7a78' }); write(g, 'FOODS', w / 2, h * 0.74, w * 0.94, h * 0.42, '#eef0ec', { lit: true, weight: 800, outline: '#6f7a78' }); }, 0.62, 8.2, -1.2, { cut: true, px: 60 }); } }
  // Farther along Belmont Avenue the wall is planted, in patches of green, purple and brown, and hides the garage. Described in the news of 2017; where the patches sit is a guess.
  const q = k.wall(-1496.6, -2200.06, -1454, -2200.72), D = q.draw; D.box(0.1, 6.3, 0, 0.2, 12.5, 42.4, 0xc3c4be, CUT, 'k'); for (let z = -21; z < 21; z += 6) D.box(0.21, 6.3, z, 0.03, 12.5, 0.08, 0x9da09b, 0, 'k'); D.box(0.24, 0.5, 0, 0.1, 1.1, 42.4, 0x8f918c, CUT, 'k');
  for (const [z, w, y, H] of [[17.6, 5.6, 3.6, 7.6], [10.9, 6.2, 5.4, 5.8], [3.4, 7.2, 3.6, 7.6], [-5.2, 8.2, 4.8, 6.4], [-14.6, 8.6, 3.6, 7.6]]) { D.box(0.3, y + H / 2, z, 0.2, H + 0.2, w + 0.2, 0x5a5f58, 0, 'k'); q.board(w, H, (g, W, h) => { const r = lots(Math.round(z * 7) + 200), C = ['#4f6f3c', '#6d8a4a', '#83a05c', '#6b4a63', '#7d5a72', '#7a5c40', '#5a7a52']; box(g, 0, 0, W, h, '#4a5a38'); for (let i = 0; i < 300; i++) { const x = r() * W, u = r() * h; g.fillStyle = C[Math.floor(Math.abs(Math.sin(x / W * 3 + z * 0.7) + Math.cos(u / h * 3 + x / W * 2 + z)) * 3 + r()) % 7]; g.beginPath(); g.ellipse(x, u, h * (0.03 + r() * 0.035), h * 0.028, r() * 3, 0, 7); g.fill(); } }, 0.42, y + H / 2, z, { px: 26, key: `lwplant${z}` }); }
  for (const z of [7.2, -9.8]) { D.box(0.24, 1.6, z, 0.12, 3.1, 5.2, 0x6d7174, M.LOUVER, 'k'); }
  // Toward Ashland Avenue and Melrose Street: panels in two greys, windows of the store below, a row of glass above.
  for (const [a, b, c, d, shop] of [[-1534.4, -2279.7, -1533.9, -2228.3, 1], [-1454.3, -2281.45, -1517.2, -2280.65, 0], [-1517.2, -2280.65, -1534.4, -2279.75, 2]]) {
    const p = k.wall(a, b, c, d), S = p.draw, l = Math.hypot(c - a, d - b) - 0.2, n = Math.round(l / 8.4), w = l / n; S.box(0.1, 6.3, 0, 0.2, 12.6, l, 0xc6c7c1, CUT, 'k'); S.box(0.2, 0.45, 0, 0.12, 1, l, 0x7f827e, CUT, 'k'); S.box(0.18, 12.5, 0, 0.5, 0.3, l + 0.1, 0xd5d8d6);
    for (let i = 0; i < n; i++) { const z = l / 2 - w * (i + 0.5), open = shop ? i % 3 !== 1 : i % 4 === 2; if (i % 2) S.box(0.24, 6.8, z, 0.08, 11.2, w - 0.1, 0xaeb1ac, CUT, 'k'); S.box(0.3, 6.3, z + w / 2, 0.1, 12.4, 0.14, 0x8c908c, 0, 'k');
      S.box(0.32, 2.3, z, 0.1, 3.0, w - 2.2, 0x33383a, 0, 'k'); if (open) inside(p, 'shelves', 0.39, 0.95, 3.7, z - w / 2 + 1.25, z + w / 2 - 1.25, i); else S.box(0.36, 2.3, z, 0.06, 2.7, w - 2.6, shop ? 0x46555c : 0x7d8184, shop ? G : M.LOUVER, 'k'); for (const e of [-1, 0, 1]) S.box(0.41, 2.3, z + (e * (w - 2.4)) / 4, 0.05, 2.8, 0.07, 0x33383a, 0, 'k');
      S.box(0.32, 8.4, z, 0.1, 2.1, w - 1.6, 0xb7bfc0, 0, 'k'); for (const e of [-1.5, -0.5, 0.5, 1.5]) S.box(0.36, 8.4, z + (e * (w - 1.8)) / 4, 0.06, 1.8, (w - 1.8) / 4 - 0.12, 0x50656c, (i + e) % 2 > 0.6 ? M.WINDOW : G, 'k'); }
  }
}
/** The YMCA on Marshfield Avenue, after a postcard of 1928: a ground floor of pale stone with round-headed windows, four flat columns in the middle, stone round the windows of both ends,
 *  a deep band under the top floor, and today's upright sign. The sidewalk of the map runs over the front steps: higher ones and people walk off their side into the air. */
export function ymca(k: Kit) {
  const p = k.wall(-1645.46, -2528.14, -1644, -2462.9), S = p.draw, L = 32.6, STONE = 0xcbc1ab, g = 4.7; face(S, 0.12, -L, L, -1, g, STONE, CUT); for (let j = 0; j < 5; j++) face(S, 0.135, -L, L, 0.7 + j * 0.8, 0.74 + j * 0.8, 0x9f957f);
  for (let i = 0; i < 17; i++) { const z = -L + 2.2 + i * 3.85; if (Math.abs(z) < 2.4 || Math.abs(z - 27) < 2) continue; const end = Math.abs(z) > 24; win(S, 0.14, 1.15, z, end ? 1.8 : 1.3, end ? 2.7 : 2.3, { arch: !end, cols: 2, rows: 2, frame: 0x3b3a36, trim: 0xd8cfba, surround: 0.16, lit: i % 3 > 0 }); }
  for (const [y, h, d] of [[g, 0.4, 0.5], [16.3, 0.9, 0.4], [17.1, 0.3, 0.7]]) S.box(d / 2, y, 0, d, h, L * 2 + 0.1, STONE, CUT, 'k');
  // The middle: a panel of brick between four columns, a balcony of stone at their feet.
  face(S, 0.1, -5.6, 5.6, g, 15.9, 0x8d4d3d, B); for (const z of [-5.1, -1.7, 1.7, 5.1]) { S.box(0.32, 10.4, z, 0.6, 11, 0.95, STONE, CUT, 'k'); S.box(0.4, 15.7, z, 0.8, 0.5, 1.25, STONE, CUT, 'k'); S.box(0.4, 5.2, z, 0.8, 0.5, 1.2, STONE, CUT, 'k'); } for (const z of [-3.4, 0, 3.4]) for (let f = 0; f < 3; f++) win(S, 0.12, 6 + f * 3.4, z, 1.5, 2.3, { cols: 2, rows: 2, frame: 0xe4dfd2, trim: STONE, head: 0.3, lit: (f + z) % 2 > 0 });
  for (const s of [1, -1]) for (const z of [s * 28.3]) for (let f = 0; f < 3; f++) for (const u of [-2, 2]) { win(S, 0.05, 6 + f * 3.4, z + u, 1.35, 2.2, { cols: 1, rows: 2, frame: 0xe4dfd2, trim: STONE, surround: 0.24, lit: f % 2 > 0 }); S.box(0.16, 8.6 + f * 3.4, z + u, 0.32, 0.26, 2.3, STONE, CUT, 'k'); }
  P.portal(p, { doors: 2, x: 0.14, z: 0, name: 'YOUNG MENS CHRISTIAN ASSOCIATION', trim: P.SAND, arch: 'round', steps: 0.3 }); P.portal(p, { doors: 1, x: 0.14, z: 27, trim: P.SAND, arch: 'flat', steps: 0.3 }); blade(p, 'YMCA', { z: 23.4, y: 6.6, h: 6.4, d: 1.7, body: 0x9e2a26, css: '#a82c27', color: '#fff4e4', edge: 0xd9d2c2 });
}
/** Target: the wall toward its parking lot. */
export function target(k: Kit) {
  const t = k.wall(-1643.18, -2399.5, -1600.83, -2400.03); t.board(16, 1.5, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'Welcome to Lake View', w / 2, h / 2, w * 0.96, h * 0.8, '#4a4d50', { italic: true, font: 'Georgia, serif', weight: 700 }); }, 0.05, 9.2, 7, { cut: true, px: 50 }); t.board(7, 1.3, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'TARGET', w / 2, h / 2, w * 0.96, h * 0.86, '#b3201f', { lit: true, weight: 900 }); }, 0.05, 6, -10, { cut: true, px: 60 });
}
/** 1600 West Belmont Avenue, Leichenko & Esser, 1936: black glazed tiles with white ornament, all of it painted. Drawn by the builder of the main streets; the page of the house is in book/streetsnorth.ts. */
export function deco(k: Kit) {
  const BLACK = '#23262e', WHITE = '#e9e8e0', H0 = 4.05, H1 = 9.15;
  const art = (l: number, seed: number): Draw => (c, W, H) => {
    const u = W / l, y = (m: number) => (H1 - m) * u; box(c, 0, 0, W, H, BLACK);
    c.strokeStyle = 'rgba(150,160,180,.22)'; c.lineWidth = 1; for (let m = H0; m < H1; m += 0.42) { c.beginPath(); c.moveTo(0, y(m)); c.lineTo(W, y(m)); c.stroke(); } for (let x = 0; x < l; x += 0.78) { c.beginPath(); c.moveTo(x * u, 0); c.lineTo(x * u, H); c.stroke(); }
    const flower = (x: number, m: number, r: number) => { c.fillStyle = WHITE; for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.5, m + Math.sin(a) * r * 0.5, r * 0.5, r * 0.3, a, 0, 7); c.fill(); } c.fillStyle = BLACK; c.beginPath(); c.arc(x, m, r * 0.16, 0, 7); c.fill(); };
    // The large band at the top: arrows from both sides toward flowers and pairs of shells.
    const n = Math.max(2, Math.round(l / 1.5)), s = W / n, t = y(8.95), b = y(8.12), mid = (t + b) / 2, h = b - t;
    box(c, 0, y(9.08), W, h * 0.07, WHITE); box(c, 0, y(8.06), W, h * 0.07, WHITE);
    for (let i = 0; i < n; i++) {
      const x = s * i; c.strokeStyle = WHITE; c.lineWidth = Math.max(2, u * 0.05);
      for (let e = 0; e < 5; e++) for (const q of [1, -1]) { const v = x + s / 2 + q * s * (0.16 + e * 0.066); c.beginPath(); c.moveTo(v + q * s * 0.035, t + h * 0.06); c.lineTo(v, mid); c.lineTo(v + q * s * 0.035, b - h * 0.06); c.stroke(); }
      if (i % 2) flower(x + s / 2, mid, h * 0.34); else { c.fillStyle = WHITE; for (const q of [1, -1]) { c.beginPath(); c.ellipse(x + s / 2, mid + q * h * 0.24, s * 0.1, h * 0.23, 0, 0, 7); c.fill(); } }
    }
    // Scallops over the windows and small fans under them.
    for (const [m, r, up] of [[7.02, 0.16, 1], [4.42, 0.19, 1]] as const) { box(c, 0, y(m) + 1, W, u * 0.06, WHITE); const q = Math.round(l / (r * 2.4)), w = W / q; for (let i = 0; i < q; i++) { c.fillStyle = WHITE; c.beginPath(); c.moveTo(w * (i + 0.12), y(m)); c.quadraticCurveTo(w * (i + 0.5), y(m) - r * u * 2.3 * up, w * (i + 0.88), y(m)); c.fill(); c.fillStyle = BLACK; c.beginPath(); c.moveTo(w * (i + 0.36), y(m)); c.quadraticCurveTo(w * (i + 0.5), y(m) - r * u * 1.1, w * (i + 0.64), y(m)); c.fill(); } }
    const cols = Math.max(1, Math.round(l / 1.75)), w = W / cols;
    for (let i = 0; i < cols; i++) {
      const x = w * (i + 0.5), a = w * 0.33; box(c, x - a - u * 0.07, y(6.72), a * 2 + u * 0.14, u * 1.96, '#5b5f66');
      const on = rnd(seed + i) > 0.55; c.save(); c.globalAlpha = on ? 0.62 : 1; if (on) c.clearRect(x - a, y(6.66), a * 2, u * 1.84); c.fillStyle = on ? '#b3aa92' : '#7f888e'; c.fillRect(x - a, y(6.66), a * 2, u * 1.84); c.restore(); box(c, x - a, y(5.76), a * 2, u * 0.06, '#4a4e55');
    }
    for (let i = 0; i <= cols; i++) for (let j = 0; j < 4; j++) { const x = w * i, a = u * 0.23; box(c, x - a, y(6.62 - j * 0.48), a * 2, u * 0.26, WHITE); c.fillStyle = BLACK; c.beginPath(); c.arc(x, y(6.49 - j * 0.48), u * 0.06, 0, 7); c.fill(); }
  };
  const F: [number, number, number, number][] = [[-1586.4, -2198.1, -1572.3, -2198.6], [-1572.3, -2198.6, -1572.8, -2214.4], [-1572.8, -2214.4, -1574.6, -2217.6]];
  F.forEach((q, i) => {
    const p = k.wall(...q, 6.27), l = Math.hypot(q[2] - q[0], q[3] - q[1]), S = p.draw;
    p.board(l, H1 - H0, art(l, i * 11), 0.07, (H0 + H1) / 2, 0, { px: 62 });
    S.box(0.02, H1 + 0.06, 0, 0.3, 0.14, l + 0.1, 0xd9d8d0, CUT, 'k'); S.box(0.1, H0 - 0.08, 0, 0.24, 0.14, l + 0.08, 0xd9d8d0, CUT, 'k'); S.box(0.09, 7.86, 0, 0.12, 0.08, l + 0.06, 0xd9d8d0, 0, 'k');
  });
}
/** Dinkel's bakery, 3329 North Lincoln Avenue, closed since 2022: its upright sign, and paper behind the glass of the shop. A house of seven floors behind the old front has its permit since May 2026,
 *  but in that spring nobody had asked to tear anything down. How the ground floor is divided is guessed. */
export function dinkels(k: Kit) {
  const p = k.wall(-1697.08, -2496.4, -1690.02, -2482.93), S = p.draw, l = Math.hypot(7.06, 13.47), cream = 0xd9d2bf, dark = 0x24282a, y0 = Math.min(p.under(0.3, l / 2), p.under(0.3, -l / 2));
  p.box(0.07, (3.85 + y0) / 2 - 0.1, 0, 0.14, 3.85 - y0 + 0.2, l - 0.1, cream, CUT, 'kb'); S.box(0.12, 3.9, 0, 0.3, 0.14, l - 0.1, 0xc4bca6, CUT, 'k'); S.box(0.1, y0 + 0.25, 0, 0.14, 0.7, l - 0.06, 0x3c5a50, M.TILE, 'kb');
  for (const [z, w] of [[4.55, 4.9], [-4.55, 4.9], [0.95, 1.1], [-0.95, 1.1]] as const) { const top = 3.1, foot = w > 2 ? 0.75 : 0.62; S.box(0.17, (top + foot) / 2, z, 0.06, top - foot, w, dark, M.GLOSS, 'kb'); for (let i = 0, n = w > 2 ? 5 : 1; i < n; i++) { const u = z - w / 2 + (w * (i + 0.5)) / n; S.box(0.205, (top + foot) / 2, u, 0.02, top - foot - 0.14, w / n - 0.06, i % 2 ? 0xb39f7c : 0xbcaa88, 0, 'k'); } }
  S.box(0.18, 1.62, 0, 0.08, 2.4, 0.76, 0x3a4a44, M.GLOSS, 'kb'); S.box(0.23, 1.5, 0.26, 0.06, 0.4, 0.04, 0xc9c4b2, M.GLOSS); p.board(0.5, 0.66, (c, w, h) => { box(c, 0, 0, w, h, '#f4f2e8'); write(c, 'BUILDING', w / 2, h * 0.2, w * 0.8, h * 0.12, '#2a3036', { weight: 700 }); write(c, 'PERMIT', w / 2, h * 0.36, w * 0.8, h * 0.12, '#2a3036', { weight: 700 }); for (let i = 0; i < 4; i++) box(c, w * 0.14, h * (0.52 + i * 0.1), w * (i % 2 ? 0.56 : 0.7), h * 0.03, '#8a8f92'); }, 0.225, 1.9, 0.98, { px: 110 });
  blade(p, "DINKEL'S", { z: 1.4, y: 3.9, h: 6.4, d: 1.35, body: 0x2f6e5c, css: '#1f5a48', color: '#ffb35a', edge: 0x9fb8ac });
}
const ARCADE = [[-1177.38, -1816.13, -1193.99, -1832.14, 2], [-1193.99, -1832.14, -1215.52, -1852.62, 3]] as const;
/** The long front across from St. Alphonsus, 3008 to 3032 North Lincoln Avenue, after photos of 2018: cream terracotta over shops, round windows between flat columns with wreaths over them, gables of a low curve along the edge. */
export function arches(k: Kit) {
  const CREAM = 0xd6caa9, SH = 0xb9ab88;
  for (const [a, b, c, d, m] of ARCADE) { const p = k.wall(a, b, c, d), S = p.draw, l = Math.hypot(c - a, d - b), n = Math.max(3, Math.round(l / 2.95)), w = l / n, y0 = 4.3, H = 9.5; p.draw.box(0.1, (y0 + H) / 2, 0, 0.24, H - y0, l, CREAM, CUT, 'k');
    S.box(0.2, y0, 0, 0.5, 0.36, l, CREAM, CUT, 'k'); S.box(0.2, y0 + 0.85, 0, 0.36, 0.16, l, SH, CUT, 'k'); S.box(0.24, 8.35, 0, 0.44, 0.26, l, SH, CUT, 'k'); S.box(0.42, 9.2, 0, 0.9, 0.24, l, CREAM, CUT, 'k'); S.box(0.3, 9.45, 0, 0.6, 0.3, l, CREAM, CUT, 'k'); for (let i = 0; i < n * 5; i++) S.box(0.42, 8.98, -l / 2 + (l * (i + 0.5)) / (n * 5), 0.5, 0.16, 0.2, SH, 0, 'kt');
    for (let i = 0; i < n; i++) { const z = -l / 2 + w * (i + 0.5); win(S, 0.24, y0 + 0.95, z, 1.75, 2.95, { arch: true, cols: 2, rows: 1, frame: 0x3a322c, trim: CREAM, surround: 0.26, sill: false, lit: i % 3 > 0 }); S.box(0.4, y0 + 4.1, z, 0.24, 0.42, 0.26, SH, CUT, 'k'); for (const s of [1, -1]) { S.disc(0.25, 7.95, z + s * (w / 2 - 0.42), 0.25, 9, SH, CUT); S.disc(0.265, 7.95, z + s * (w / 2 - 0.42), 0.14, 8, CREAM, CUT); } }
    for (let i = 0; i <= n; i++) { const z = Math.max(-l / 2 + 0.2, Math.min(l / 2 - 0.2, -l / 2 + w * i)); S.box(0.32, 6.6, z, 0.28, 3.3, 0.36, CREAM, CUT, 'k'); S.box(0.36, 8.1, z, 0.4, 0.3, 0.52, SH, CUT, 'k'); }
    for (let i = 0; i < m; i++) { const z = -l / 2 + (l * (i + 0.5)) / m, r = Math.min(3.6, l / m / 2 - 0.5); scroll(S, 0.3, 9.58, z, r, (u) => 1.5 * (0.18 + 0.82 * Math.max(0, Math.cos((u / r) * 1.62))), CREAM, CUT, SH, 0.5, 14, 0.2); S.disc(0.34, 10.15, z, 0.36, 10, SH, CUT); }
    for (const [z, t] of [[l / 2 - 3, 'LINCOLN TAP ROOM']] as const) if (m === 2) p.board(5.4, 1.1, (g, W, h) => { g.fillStyle = '#e3cf8e'; g.fillRect(0, 0, W, h); write(g, t, W / 2, h * 0.36, W * 0.9, h * 0.36, '#3a2c20', { weight: 800 }); write(g, 'WINE  BEER  LIQUORS', W / 2, h * 0.76, W * 0.8, h * 0.2, '#3a2c20', { weight: 700 }); }, 0.36, 3.55, z, { px: 80 }); }
  // Newer flats on the roof, set back behind terraces.
  const p = k.at(-1217.8, -1828.7); volume(p, [[-1240.4, -1825.3], [-1220.4, -1806], [-1202, -1825.4], [-1222.4, -1844.6]].map(([x, z]) => { const [u, , v] = p.local(x, 0, z); return [u, v] as [number, number]; }), 9, 13.6, 0xc9b78e, 0, { parapet: 0.2 });
}
/** The bank at 3335 North Ashland Avenue: its corner is a drum of sea-green glass in steel ribs on a foot of red granite, the doors in the middle of it. */
export function drum(k: Kit) {
  const p = k.at(-1534.6, -2508, 0), S = p.draw, R = 6, H = 12.4, N = 22, G0 = 0x4f9a98, q = (a: number, r: number, y: number) => [Math.cos(a) * r, y, -Math.sin(a) * r];
  p.block(Array.from({ length: 16 }, (_, i): [number, number] => { const a = (i / 16) * Math.PI * 2; return [Math.cos(a) * R, Math.sin(a) * R]; }), -1, H);
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2; S.quad(q(a, R, 0.8), q(b, R, 0.8), q(b, R, H), q(a, R, H), i % 4 === 1 ? 0x79bab4 : G0, G); S.quad(q(a, R + 0.16, -1), q(b, R + 0.16, -1), q(b, R + 0.16, 0.8), q(a, R + 0.16, 0.8), 0x9a6455, CUT); S.quad(q(a, R + 0.16, 0.8), q(b, R + 0.16, 0.8), q(b, R, 0.8), q(a, R, 0.8), 0xa87565, CUT); S.beam(q(a, R + 0.07, 0.8), q(a, R + 0.07, H), i % 2 ? 0.1 : 0.17, i % 2 ? 0xa9c4c2 : 0x2f6e6c); for (const y of [3.4, 6.2, 9, 11.4]) S.quad(q(a, R + 0.06, y), q(b, R + 0.06, y), q(b, R + 0.06, y + 0.13), q(a, R + 0.06, y + 0.13), 0xa9c4c2); }
  S.cyl(0, 0, H, H + 0.5, R + 0.5, R + 0.5, N, 0xc9c6ba, CUT); const a = 2.4; p.frame(Math.cos(a) * (R - 0.1), 0, -Math.sin(a) * (R - 0.1), a); S.box(0.35, 1.4, 0, 0.9, 2.8, 3.2, 0x7d8c8c, 0, 'b'); win(S, 0.82, 0.08, 0, 2.7, 2.4, { cols: 3, rows: 1, frame: 0xb7c2c2, sill: false, lit: true }); p.frame();
}
/** Artis at 3535 North Ashland Avenue, the block at its south corner after a photo: pale panels in a wide frame of blue gray, brown brick below, balconies cut into the side toward the avenue. */
export function artis(k: Kit) {
  const H = 17.4, PALE = 0xcfc8b9, BAND = 0x96a2ae, BROWN = 0x67504a; for (const [a, b, c, d, w] of [[-1545.44, -2876.71, -1545.55, -2861.88, 1], [-1545.55, -2861.88, -1534.85, -2862.7, 0]]) {
    const p = k.wall(a, b, c, d), S = p.draw, l = Math.hypot(c - a, d - b), near = w ? -1 : 1, z0 = near * (l / 2); // z0: the corner of the house
    S.box(0.1, (H + 4) / 2, 0, 0.24, H - 4, l + 0.2, PALE, 0, 'k'); S.box(0.12, 1.6, 0, 0.28, 5, l + 0.24, BROWN, B, 'k'); S.box(0.1, H + 0.2, 0, 0.4, 0.5, l + 0.3, 0xa6a5a2); for (const y of [4.3, 13.5, H - 1.3]) S.box(0.34, y, 0, 0.4, 0.75, l + 0.6, BAND, 0, 'k'); S.box(0.34, (H + 3) / 2, -z0 + near * 0.4, 0.4, H - 5, 0.8, BAND, 0, 'ktb'); face(S, 0.24, -l / 2, l / 2, H - 0.9, H + 0.1, 0xa6a5a2);
    for (let f = 0; f < 4; f++) { const y = 5.3 + f * 3.05 + (f === 3 ? 0.4 : 0); for (const u of [2.4, 5.7]) win(S, 0.24, y, z0 - near * u, 1.9, 1.95, { cols: 2, rows: 2, frame: 0x34383b, sill: false, glass: 0x35607c, lit: (f + u) % 2 > 1 }); if (w) { const z = z0 - near * 10.6; face(S, 0.24, z - 2, z + 2, y - 0.5, y + 2.2, 0x77736a); win(S, 0.25, y - 0.45, z, 2.2, 2.4, { cols: 2, rows: 1, frame: 0x34383b, sill: false }); S.box(0.42, y + 0.55, z, 0.06, 0.07, 4, 0xaab2b8); for (let j = 0; j < 12; j++) S.quad([0.42, y - 0.5, z - 1.9 + j * 0.345 + 0.02], [0.42, y - 0.5, z - 1.9 + j * 0.345 - 0.02], [0.42, y + 0.55, z - 1.9 + j * 0.345 - 0.02], [0.42, y + 0.55, z - 1.9 + j * 0.345 + 0.02], 0xaab2b8, 0, true); } }
    for (let j = 0; j < (w ? 4 : 2); j++) win(S, 0.27, 0.4, z0 - near * (2.4 + j * 3.3), 2.1, 2.6, { cols: 2, rows: 2, frame: 0x34383b, trim: 0xcdbfa6, head: 0.36, sill: false, lit: true }); }
}
