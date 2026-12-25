import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { fill, lantern, opening, path, Q, ring } from './arches';
import { person } from './figures';
import { floods } from './floods';
import { warm, box, front, label, plinth, railing, SERIF, write, type Kit, type Place } from './kit';
import { bar, flat, inset, pitched, skirt, walls, type XZ } from './roofs';
import { skin } from './stages';
import { cut } from './statues';
import { redMaple } from './trees';

const G = M.GLOSS, B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, ROOF = M.SHINGLE, IRON = 0x1d2420;
const mine = (p: Place, ring: XZ[]) => ring.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
/** Stone rail on little pillars along z, its foot at y. */
const balusters = (D: Shape, x: number, y: number, z0: number, z1: number, c: number, h = 0.85, step = 0.36) => { const n = Math.max(1, Math.round((z1 - z0) / step)), m = (z0 + z1) / 2, l = z1 - z0; D.box(x, y + 0.07, m, 0.3, 0.14, l, c); D.box(x, y + h, m, 0.34, 0.14, l, c); for (let i = 0; i < n; i++) D.cyl(x, z0 + (l * (i + 0.5)) / n, y + 0.14, y + h - 0.06, 0.09, 0.06, 6, c, 0, false); };

/** The mansion on State Parkway, measured from a photo of its front: seven windows across, each in a stone strip that runs up through both main floors, a hipped slate roof with three brick dormers, and two tall chimneys. */
export function playboy(k: Kit) {
  const p = k.wall(1744.83, 1443.35, 1744.4, 1418.86), D = p.draw, st = 0xd9d2c1, hi = 0xe6dfcf, dim = 0xc4bcaa, brick = 0x9c5647, L = 12.25, slate = 0x7b7d84, F = 0x1f2224, AX = [9.76, 7.2, 4.65, 0, -4.65, -7.2, -9.76];
  skin(p, -L, L, 3.6, 11.3, brick); D.box(0.1, 7.6, 0, 0.36, 7.6, 5.2, brick, B, 'k'); const s1 = k.wall(1729.24, 1443.54, 1744.83, 1443.35, p.y), s2 = k.wall(1744.4, 1418.86, 1726.39, 1419.3, p.y);
  for (const [q, l] of [[s1, 7.8], [s2, 9]] as [Place, number][]) { const E = q.frame().draw; skin(q, -l, l, -0.4, 11.3, brick); E.box(0.12, 1.6, 0, 0.24, 4.2, l * 2, st, CUT, 'k'); E.box(0.2, 3.75, 0, 0.34, 0.2, l * 2 + 0.3, hi, CUT, 'k'); E.box(0.4, 11.5, 0, 0.8, 0.46, l * 2 + 0.6, hi, CUT); E.box(0.12, 12.05, 0, 0.34, 0.75, l * 2 + 0.1, st, CUT); const n = Math.round(l / 2.3); for (let i = 0; i < n; i++) { const z = -l + (l * 2 * (i + 0.5)) / n; for (const [y, h] of [[1.7, 1.35], [4.65, 2.1], [8.2, 1.9]]) opening(E, y < 3 ? 0.24 : 0.14, y, z, 1.1, h, { sill: st, frame: F, on: (i + y) % 3 < 1 }); } }
  p.frame();
  // Stone ground floor with small plain windows, a course of brick between two of stone.
  D.box(0.14, 1.6, 0, 0.28, 4.1, L * 2, st, ST, 'k'); D.box(0.2, 0.2, 0, 0.4, 1.1, L * 2 + 0.1, dim, CUT, 'kb'); D.box(0.26, 3.75, 0, 0.44, 0.2, L * 2 + 0.2, hi, CUT, 'k'); D.box(0.2, 4.45, 0, 0.3, 0.2, L * 2 + 0.1, hi, CUT, 'k'); for (const z of AX) if (z) { opening(D, 0.28, 1.7, z, 1.0, 1.36, { frame: F, nx: 2, ny: 2, on: z === 4.65 }); D.box(0.31, 1.6, z, 0.12, 0.12, 1.2, hi, 0, 'k'); }
  AX.forEach((z, i) => {
    const x = z ? 0.14 : 0.28, P = (y: number, h: number, w: number, d: number, c = st) => D.box(x + d / 2, y + h / 2, z, d, h, w, c, CUT, 'k');
    P(4.5, 6.3, 1.95, 0.1); for (const s of [1, -1]) D.box(x + 0.1, 7.65, z + s * 0.8, 0.12, 6.3, 0.32, hi, 0, 'k');
    // Tall window, a panel with a garland, the upper window with plants in a box.
    opening(D, x + 0.1, 4.65, z, 1.24, 2.15, { frame: F, nx: i % 2 ? 2 : 1, ny: 2, on: i === 1 || i === 4 }); opening(D, x + 0.1, 8.15, z, 1.24, 2.0, { frame: F, ny: 2, on: i === 3 || i === 6 });
    P(6.95, 0.28, 1.95, 0.24, hi); P(7.3, 0.62, 1.2, 0.15); P(7.98, 0.14, 1.85, 0.26, hi); P(10.22, 0.34, 1.4, 0.18, hi); P(10.22, 0.46, 0.34, 0.26, hi); for (let j = 0; j < 5; j++) { const u = (j - 2) / 2; D.box(x + 0.17, 7.66 - (1 - u * u) * 0.16, z + u * 0.36, 0.05, 0.1, 0.14, hi, 0, 'k'); }
    if (z) for (let j = 0; j < 5; j++) D.ball(x + 0.26, 8.32 + (j % 2) * 0.05, z - 0.5 + j * 0.25, 0.16, 0.15, 0.17, 6, j % 2 ? 0x55803f : 0x46703a, M.FOLIAGE);
  });
  // Frieze of brick and stone, a deep cornice, the attic with its urns.
  for (const z of AX) D.box(0.26, 10.94, z, 0.3, 0.42, 1.5, st, CUT, 'k'); for (const z of [11.6, 8.5, 5.9, 2.35, 1.4, -1.4, -2.35, -5.9, -8.5, -11.6]) D.box(0.24, 10.94, z, 0.26, 0.42, 0.42, st, CUT, 'k'); D.box(0.24, 10.66, 0, 0.3, 0.12, L * 2 + 0.1, hi, 0, 'k');
  D.box(0.42, 11.28, 0, 0.72, 0.2, L * 2 + 0.6, hi, CUT); for (let i = 0; i < 62; i++) D.box(0.72, 11.22, -12.3 + i * 0.4035, 0.16, 0.14, 0.18, hi, 0, 'k'); D.box(0.56, 11.52, 0, 1.14, 0.3, L * 2 + 1.4, hi, CUT); D.box(0.12, 12.05, 0, 0.44, 0.78, L * 2 + 0.1, st, CUT, 'b'); D.box(0.14, 12.42, 0, 0.56, 0.1, L * 2 + 0.2, hi, CUT); for (const z of [10.6, 5.2, 3.4, -3.4, -5.2, -10.6]) D.box(0.35, 12.02, z, 0.03, 0.44, 1.5, dim, 0, 'k');
  for (const z of [8.7, 1.9, -1.9, -8.7]) { D.box(0.15, 12.55, z, 0.5, 0.26, 0.5, hi, CUT); D.tube([[0.15, 12.66, z], [0.15, 12.9, z], [0.15, 13.2, z], [0.15, 13.4, z], [0.15, 13.62, z]], [0.1, 0.12, 0.26, 0.2, 0.03], 9, st, CUT); } balusters(D, 0.36, 11.7, -1.1, 1.1, hi, 0.62, 0.24);
  // The roof, hipped on all sides, with a dark band along its flat top.
  const R = mine(p, [[1744.83, 1443.35], [1744.4, 1418.86], [1726.39, 1419.3], [1726.6, 1443.5]]); skirt(D, inset(R, 0.2), 12.35, 17.5, 5, slate, ROOF, 0x55585c); const T = inset(R, 5.2); T.forEach((q, i) => { const r = T[(i + 1) % 4]; bar(D, [q[0], 17.5, q[1]], [r[0], 17.5, r[1]], 0.3, 0x3d4347, G); }); p.block(inset(R, 2.4), 12, 15.2); p.block(inset(R, 5), 15, 17.5);
  for (const z of [7.1, 0, -7.1]) {
    D.box(-1.2, 13.7, z, 2.3, 2.7, 2.3, brick, B, 'b'); for (const s of [1, -1]) { D.box(-0.02, 13.6, z + s * 0.92, 0.14, 2.2, 0.36, st, CUT, 'k'); D.box(0.0, 14.62, z + s * 0.92, 0.24, 0.3, 0.46, hi); } D.box(-0.02, 14.6, z, 0.12, 0.44, 0.44, hi, 0, 'k'); opening(D, -0.05, 12.6, z, 1.15, 1.75, { frame: F, nx: 2, ny: 1, on: z > 5 });
    D.box(-1.15, 14.95, z, 2.7, 0.24, 2.9, hi, CUT); pitched(D, [0.16, z], [-3.6, z], 1.45, 15.05, 15.85, slate, ROOF, { wall: st, wallCode: CUT }); for (const s of [1, -1]) bar(D, [0.2, 15.08, z + s * 1.5], [0.2, 15.95, z], 0.2, hi, CUT); D.disc(0.18, 15.36, z, 0.2, 10, hi);
  }
  for (const z of [2.15, -2.15]) { D.box(-5.6, 17.4, z, 0.85, 5, 0.95, brick, B, 'b'); D.box(-5.6, 19.0, z, 1.0, 0.16, 1.1, st, CUT); D.box(-5.6, 19.95, z, 1.12, 0.3, 1.22, brick, B); D.box(-5.6, 20.2, z, 1.24, 0.2, 1.34, st, CUT); }
  // Three balconies with iron rails and boxes of green, the middle one on the two columns of the door.
  for (const z of [7.2, 0, -7.2]) {
    const X = z ? 1.05 : 1.6, w = 3.2; D.box(X / 2 + 0.1, z ? 4.32 : 4.0, z, X, z ? 0.2 : 0.18, w, hi, CUT); const y = z ? 4.42 : 4.09; if (z) for (const s of [1, -1]) { D.box(0.5, 4.0, z + s * 1.4, 0.7, 0.44, 0.3, st, CUT); D.box(0.36, 3.6, z + s * 1.4, 0.36, 0.5, 0.26, st, CUT); }
    for (let i = 0; i <= 16; i++) D.box(X + 0.04, y + 0.36, z - w / 2 + 0.05 + (i * (w - 0.1)) / 16, 0.03, 0.72, 0.03, IRON, 0, 'tb'); for (const e of [0.06, 0.52, 0.72]) { D.box(X + 0.04, y + e, z, 0.05, 0.04, w, IRON); for (const s of [1, -1]) D.box(X / 2 + 0.1, y + e, z + s * (w / 2 - 0.03), X, 0.04, 0.04, IRON); } for (let i = 0; i < 9; i++) D.ball(X - 0.18, y + 0.3 + (i % 3) * 0.06, z - 1.35 + i * 0.34, 0.2, 0.26, 0.22, 6, i % 2 ? 0x4c7a3d : 0x3f6a36, M.FOLIAGE);
  }
  for (const s of [1, -1]) { D.box(1.2, 0.92, s * 1.32, 0.5, 0.2, 0.5, hi, CUT); p.column(1.2, s * 1.32, 0.95, 3.45, 0.2, st, CUT, 14); D.box(1.2, 3.52, s * 1.32, 0.5, 0.16, 0.5, hi); D.box(0.36, 2.2, s * 1.32, 0.2, 2.6, 0.42, st, CUT, 'k'); } D.box(0.85, 3.76, 0, 1.6, 0.34, 3.3, st, CUT); D.box(0.3, 2.1, 0, 0.1, 2.8, 2.1, hi, CUT, 'k');
  D.box(0.34, 1.98, 0, 0.08, 2.2, 1.56, F, 0, 'k'); for (const s of [1, -1]) { D.box(0.4, 1.95, s * 0.38, 0.05, 1.95, 0.66, 0x2c3338, G, 'k'); D.box(0.43, 2.0, s * 0.38, 0.03, 1.5, 0.42, 0x4a4438, M.WINDOW, 'k'); D.box(0.46, 1.8, s * 0.08, 0.04, 0.34, 0.04, 0xd9b45a, G); lantern(D, 0.4, 2.7, s * 0.86, 0.75); }
  p.floor(0, -1.7, 1.6, 1.7, 0.86, dim, CUT, 1.1); p.stairs(3.1, 0, 0, 1.6, 0.86, 0, 2.5, dim, CUT); for (const s of [1, -1]) { p.box(2.35, 0.4, s * 1.45, 1.5, 1.1, 0.32, st, CUT, 'b'); D.tube([[2.9, 0.95, s * 1.45], [2.9, 1.15, s * 1.45], [2.9, 1.4, s * 1.45]], [0.1, 0.12, 0.3], 10, hi, CUT); for (let i = 0; i < 6; i++) D.ball(2.9 + Math.cos(i) * 0.16, 1.5 + (i % 2) * 0.1, s * 1.45 + Math.sin(i) * 0.16, 0.13, 0.13, 0.13, 6, [0xd9627a, 0x5d8a44, 0xe9b23f][i % 3], M.FOLIAGE); }
  for (const z of [12.0, 2.75, -2.75, -12.0]) { D.box(0.42, 7.4, z, 0.14, 7.6, 0.14, 0x3a3836, G); D.box(0.44, 10.7, z, 0.26, 0.4, 0.3, 0x3a3836, G); }
  p.board(0.7, 0.3, (c, W, h) => { box(c, 0, 0, W, h, '#a8894a'); write(c, 'CONDOS SINCE 1993', W / 2, h * 0.32, W * 0.86, h * 0.24, '#2b2416', { font: SERIF, weight: 700 }); write(c, 'The bell is for residents.', W / 2, h * 0.7, W * 0.84, h * 0.24, '#2b2416', { font: SERIF, weight: 700 }); }, 0.3, 2.0, -2.25, { px: 260 });
  D.beam([0.3, 2.5, 2.2], [1.5, 3.5, 2.2], 0.05, 0xe9e4d8); p.board(1.2, 0.72, (c, W, h) => { for (let i = 0; i < 13; i++) box(c, 0, (h * i) / 13, W, h / 13 + 1, i % 2 ? '#f4f1e8' : '#b22234'); box(c, 0, 0, W * 0.42, h * 0.54, '#2f3a66'); c.fillStyle = '#f4f1e8'; for (let i = 0; i < 20; i++) c.fillRect(W * (0.04 + (i % 5) * 0.078), h * (0.07 + Math.floor(i / 5) * 0.125), 3, 3); }, 1.18, 2.72, 2.2, { a: -Q, both: true, px: 90, key: 'usflag' });
  path(p, 3.0, 6.2, -1.3, 1.3, 0xb98a74, B);
  // Garden behind the iron fence: clipped bushes, a red maple, tulips, an open gate between two iron posts.
  const X = 4.6; for (const s of [1, -1]) { railing(p, [[X, s * 12.6], [X, s * 2.0]], 1.65, IRON); const y = p.under(X, s * 1.85); for (const [a, b] of [[0.2, 0.2], [0.2, -0.2], [-0.2, 0.2], [-0.2, -0.2]]) D.box(X + a, y + 1.05, s * 1.85 + b, 0.05, 2.1, 0.05, IRON); for (let i = 0; i < 6; i++) D.box(X, y + 0.3 + i * 0.34, s * 1.85, 0.42, 0.04, 0.42, IRON); D.box(X, y + 2.16, s * 1.85, 0.54, 0.08, 0.54, IRON); D.ball(X, y + 2.36, s * 1.85, 0.14, 0.18, 0.14, 8, IRON); p.post(X, s * 1.85, 0.26, y, y + 2.2); railing(p, [[X, s * 1.6], [X - 1.4, s * 1.75]], 1.5, IRON);
    for (let i = 0; i < 7; i++) { const z = s * (3.3 + i * 1.4), g = p.under(2.6, z); D.ball(2.7 + (i % 2) * 0.5, g + 0.42, z, 0.75, 0.62, 0.78, 9, i % 2 ? 0x6f9a45 : 0x5c8a42, M.FOLIAGE); } if (warm()) for (let i = 0; i < 16; i++) { const z = s * (2.7 + i * 0.6); D.ball(X - 0.55, p.under(X - 0.55, z) + 0.26, z, 0.1, 0.13, 0.1, 5, i % 3 ? 0xe8923a : 0xd9503c, M.FOLIAGE); } }
  redMaple(p, 2.5, 7.6, 0.86, [0xb4506a, 0xa04660]);
}

/** A copy of the Petit Trianon on Lake Shore Drive: fluted pilasters over a plain stone foot, a rail against the sky, and a board with the hours. */
export function surgical(k: Kit) {
  const p = k.wall(1948.4, 1085.5, 1948.6, 1067.4), D = p.draw, st = 0xe0d8c6, hi = 0xece5d6, dim = 0xc9c0ac, H = 15.8, L = 9.05, F = 0x2a2c2c;
  skin(p, -L, L, -0.4, H, st, ST, 0.16); D.box(0.2, 1.75, 0, 0.4, 4.3, 18.3, st, CUT, 'kb'); for (let i = 0; i < 6; i++) D.box(0.41, 0.45 + i * 0.58, 0, 0.02, 0.05, 18.2, 0xb3aa96, 0, 'k'); D.box(0.34, 4.0, 0, 0.75, 0.3, 18.6, hi, CUT, 'k');
  const Z = [7.1, 3.55, 0, -3.55, -7.1];
  for (const z of Z) {
    if (z) { opening(D, 0.4, 1.2, z, 1.1, 1.9, { frame: F, sill: hi, nx: 2 }); for (let i = 0; i < 6; i++) D.box(0.52, 2.15, z - 0.45 + i * 0.18, 0.03, 1.9, 0.03, F, 0, 'k'); }
    // Tall windows, each with a head of its own and a piece of balustrade at its foot.
    D.box(0.22, 6.7, z, 0.18, 4.3, 1.95, hi, CUT, 'k'); opening(D, 0.3, 4.95, z, 1.3, 3.55, { frame: F, nx: 2, ny: 4, on: z === 3.55 || z === -7.1 }); D.box(0.4, 8.95, z, 0.55, 0.2, 2.35, hi); D.box(0.3, 8.72, z, 0.3, 0.26, 2.05, hi); balusters(D, 0.55, 4.15, z - 0.95, z + 0.95, hi, 0.78, 0.27);
    D.box(0.2, 10.85, z, 0.12, 2.1, 1.6, hi, CUT, 'k'); opening(D, 0.25, 9.95, z, 1.2, 1.75, { frame: F, nx: 2, ny: 2, on: z === 0 });
  }
  // Four fluted pilasters in the middle, plain ones at the corners.
  for (const z of [5.32, 1.78, -1.78, -5.32]) { D.box(0.42, 4.6, z, 0.72, 0.95, 1.15, st, CUT, 'k'); D.box(0.4, 5.2, z, 0.66, 0.26, 1.08, hi, 0, 'k'); D.box(0.32, 8.75, z, 0.46, 6.9, 0.88, st, 0, 'k'); for (let i = 0; i < 6; i++) D.box(0.56, 8.75, z - 0.35 + i * 0.14, 0.06, 6.6, 0.075, hi, 0, 'ktb'); D.box(0.4, 12.35, z, 0.66, 0.5, 1.05, hi, CUT, 'k'); for (const s of [1, -1]) { D.cylZ(0.72, 12.42, z + s * 0.42, 0.17, 0.12, 9, hi); } D.box(0.42, 12.65, z, 0.76, 0.16, 1.16, hi, 0, 'k'); }
  for (const s of [1, -1]) D.box(0.24, 8.4, s * 8.75, 0.26, 8.5, 0.55, hi, CUT, 'k');
  D.box(0.42, 13.15, 0, 0.72, 0.85, 18.4, st, CUT, 'k'); D.box(0.62, 13.72, 0, 1.2, 0.3, 18.8, hi, CUT); for (let i = 0; i < 40; i++) D.box(0.95, 13.5, -8.9 + i * 0.456, 0.34, 0.16, 0.2, hi, 0, 'k');
  D.box(0.2, 14.35, 0, 0.5, 1, 18.2, st, CUT, 'kb'); for (const z of Z) balusters(D, 0.35, 14.85, z - 1.35, z + 1.35, hi, 0.9, 0.3); for (const z of [8.8, 5.32, 1.78, -1.78, -5.32, -8.8]) D.box(0.35, 15.35, z, 0.5, 1.15, 0.7, hi, CUT, 'b'); for (const s of [1, -1]) { D.cyl(0.35, s * 8.8, 15.9, 16.4, 0.12, 0.3, 10, hi); D.ball(0.35, 16.55, s * 8.8, 0.26, 0.3, 0.26, 9, hi); }
  cut(p, 'INTERNATIONAL MUSEUM OF SURGICAL SCIENCE', 14.5, 0.42, 0.795, 13.2, 0, '#e0d8c6');
  // Door.
  D.box(0.46, 1.65, 0, 0.16, 3.5, 2.5, hi, CUT, 'kb'); D.box(0.55, 1.4, 0, 0.06, 2.8, 1.6, F, 0, 'kb'); for (const s of [1, -1]) { D.box(0.6, 1.25, s * 0.38, 0.05, 2.3, 0.7, 0x3a4a43, 0, 'k'); D.box(0.635, 1.6, s * 0.38, 0.03, 1.2, 0.46, 0x4a4438, M.WINDOW, 'k'); D.box(0.65, 1.2, s * 0.08, 0.04, 0.3, 0.04, 0xc9a24a, G); lantern(D, 0.42, 2.3, s * 1.6, 1.1); } D.box(0.8, 3.4, 0, 0.9, 0.2, 2.9, hi); p.floor(0.3, -1.6, 1.5, 1.6, 0.14, dim, CUT, 0.4); p.block([[0, -9.1], [0.42, -9.1], [0.42, 9.1], [0, 9.1]], -0.4, 4);
  // The free side in the same stone, and the ground floors of the neighbours, which are mansions too and not shops.
  for (const [q, l] of [[k.wall(1948.6, 1067.4, 1911.1, 1067.4, p.y), 18.75]] as [Place, number][]) { const E = q.draw; skin(q, -l, l, -0.4, H, st, ST); E.box(0.12, 1.75, 0, 0.24, 4.3, l * 2, st, CUT, 'k'); E.box(0.2, 4, 0, 0.4, 0.3, l * 2, hi, CUT, 'k'); E.box(0.3, 13.72, 0, 0.6, 0.3, l * 2 + 0.2, hi, CUT); E.box(0.1, 15.3, 0, 0.3, 1.1, l * 2, hi, CUT, 'b'); const n = Math.round(l / 2); for (let i = 0; i < n; i++) for (const [y, h] of [[1.2, 1.9], [5.1, 3.2], [9.95, 1.75]]) opening(E, y < 4 ? 0.24 : 0.14, y, -l + (l * 2 * (i + 0.5)) / n, 1.15, h, { frame: F, sill: hi, nx: 2, on: (i * 5 + Math.round(y)) % 7 === 0 }); }
  southHouse(k, p.y);
  for (const w of NEXT) { const q = k.wall(...w), E = q.draw, l = Math.hypot(w[2] - w[0], w[3] - w[1]) / 2; E.box(0.1, 1.9, 0, 0.2, 4.6, l * 2, 0xd6cdb9, CUT, 'kb'); E.box(0.2, 4.25, 0, 0.4, 0.26, l * 2 + 0.1, hi, CUT, 'k'); for (let i = 0; i < 6; i++) E.box(0.21, 0.4 + i * 0.6, 0, 0.02, 0.05, l * 2, 0xaaa18d, 0, 'k'); const n = Math.max(3, Math.round(l / 1.7) | 1); for (let i = 0; i < n; i++) { const z = -l + (l * 2 * (i + 0.5)) / n; if (i === n >> 1) { E.box(0.24, 1.5, z, 0.1, 3.2, 2, hi, CUT, 'k'); E.box(0.3, 1.3, z, 0.05, 2.7, 1.3, 0x3a2c22, 0, 'k'); E.box(0.33, 1.7, z, 0.03, 1.3, 0.8, 0x4a4438, M.WINDOW, 'k'); } else opening(E, 0.2, 1.05, z, 1.15, 2.3, { frame: F, sill: hi, nx: 2, on: i % 3 === 0 }); } }
  floods(k, p, [{ x: 0.95, y: 2.3, z: 1.6, w: 2.2, h: 3, round: true, c: 0x6a5636 }, { x: 0.95, y: 2.3, z: -1.6, w: 2.2, h: 3, round: true, c: 0x6a5636 }, ...[7.1, 3.55, 0, -3.55, -7.1].map((z) => ({ x: 0.95, y: 8.6, z, w: 3.4, h: 8.6, up: true, c: 0x4a3f2c }))]);
  // Out on the lawn a surgeon holds up a patient. The board says when one may come in.
  const s = k.at(1956.8, 1087.6, 0), S = s.draw; plinth(s, 0, 0, 1.7, 1.7, 1.3, 0xc4bcab); s.board(1.3, 0.2, label('HOPE AND HELP', '#6b6455', '#c4bcab', { font: SERIF, weight: 700 }), 0.87, 1.06, 0, { px: 120 });
  const f = 0xd9d3c5; s.frame(-0.1, 1.3, -0.1); person(S, { k: 1.45, rh: [0.42, 1.0, 0.28], lh: [0.34, 1.12, -0.16], look: [0.3, -0.35], rf: [0.1, 0, 0.12], lf: [-0.06, 0, -0.12] }, { skin: f, cloth: f, code: CUT, hem: 0.18, flare: 1.18, long: true }); s.frame(0.42, 1.3, 0.18, 0.4); person(S, { k: 1.0, rh: [0.16, 0.5, 0.28], lh: [0.14, 0.52, -0.24], look: [-0.5, 0.4], rf: [0.3, 0, 0.12], lf: [-0.14, 0, -0.12] }, { skin: f, cloth: f, code: CUT, hem: 0.5, flare: 1.15, bare: true, sleeve: 0 }); s.frame(); s.post(0.15, 0, 0.6, 1, 4);
  const o = k.at(1959.8, 1080.6, 0.25), O = o.draw; for (const e of [1.25, -1.25]) { O.box(0, 0.5, e, 0.14, 1.5, 0.14, 0x4f7a6c, 0, 'b'); o.post(0, e, 0.1, 0, 2.3); } O.box(0, 1.65, 0, 0.16, 1.6, 2.7, 0x4f7a6c); for (const a of [0, Math.PI]) o.board(2.5, 1.42, (c, W, h) => { box(c, 0, 0, W, h, '#1d1f20'); const t = (x: string, y: number, w: number, v: number) => write(c, x, W / 2, h * y, W * w, h * v, '#f1efe8', { font: SERIF, weight: 700 }); t('INTERNATIONAL MUSEUM', 0.13, 0.8, 0.085); t('OF SURGICAL SCIENCE', 0.25, 0.8, 0.085); t('Four floors of saws, stones and good intentions', 0.45, 0.84, 0.07); t('Tuesday to Sunday from 10', 0.63, 0.6, 0.07); t('Closed on Mondays', 0.77, 0.5, 0.07); t('No appointments', 0.9, 0.4, 0.06); }, a ? -0.095 : 0.095, 1.65, 0, { a, key: 'imss', px: 150 }); o.block([[-0.1, -1.35], [0.1, -1.35], [0.1, 1.35], [-0.1, 1.35]], 0.85, 2.45);
}
/** Street fronts of the houses to its left and right. */
const NEXT: [number, number, number, number][] = [[1949.6, 1063.1, 1948.9, 1049.9]];
/** The mansion to the south, in the same pale stone: windows in round niches with a diamond over each, balconies, two bands of teeth, a rail against the sky. */
function southHouse(k: Kit, y: number) {
  const q = k.wall(1948.2, 1101.7, 1948.4, 1085.5, y), D = q.draw, st = 0xdcd4c2, hi = 0xe9e2d2, L = 8.1, F = 0x2a2c2c, H = 17.2; skin(q, -L, L, -0.4, H, st, ST, 0.14); D.box(0.16, 1.85, 0, 0.32, 4.5, L * 2 + 0.1, st, CUT, 'kb'); for (let i = 0; i < 6; i++) D.box(0.33, 0.4 + i * 0.6, 0, 0.02, 0.05, L * 2, 0xaaa18d, 0, 'k'); D.box(0.24, 4.15, 0, 0.48, 0.26, L * 2 + 0.2, hi, CUT, 'k');
  for (const [e, d, h] of [[9.55, 0.36, 0.24], [13.1, 0.3, 0.2], [15.9, 0.75, 0.34]]) { D.box(d / 2, e, 0, d, h, L * 2 + d, hi, CUT, 'k'); if (e !== 13.1) for (let i = 0; i < 46; i++) D.box(d * 0.75, e - h / 2 - 0.08, -L + 0.18 + (i * (L * 2 - 0.36)) / 45, d * 0.4, 0.16, 0.18, hi, 0, 'k'); }
  [6.4, 3.2, 0, -3.2, -6.4].forEach((z, i) => {
    if (i === 2) { D.box(0.4, 1.7, z, 0.2, 3.7, 2.3, hi, CUT, 'kb'); D.box(0.51, 1.3, z, 0.04, 2.6, 1.4, 0x33261d, M.BOARDS, 'k'); D.box(0.54, 1.75, z, 0.03, 1.2, 0.8, 0x4a4438, M.WINDOW, 'k'); D.box(0.55, 3.25, z, 0.7, 0.18, 2.7, hi); } else { opening(D, 0.32, 1.05, z, 1.15, 2.1, { frame: F, sill: hi, nx: 2, on: i === 1 }); for (let j = 0; j < 6; j++) D.box(0.44, 2.05, z - 0.45 + j * 0.18, 0.03, 2.0, 0.03, F, 0, 'k'); }
    ring(D, 0.12, 5.0, z, 0.82, 0.2, 2.75, 0.12, hi, CUT, { n: 14 }); fill(D, 0.15, 5.0, z, 0.82, 2.75, 0xc9c0ac, CUT, 14); opening(D, 0.16, 5.0, z, 1.16, 2.5, { frame: F, nx: 2, ny: 3, on: i % 3 === 0 }); { const y0 = 8.0; D.quad([0.2, y0, z + 0.2], [0.2, y0 - 0.26, z], [0.2, y0, z - 0.2], [0.2, y0 + 0.26, z], 0xf4efe2); } balusters(D, 0.42, 4.25, z - 0.85, z + 0.85, hi, 0.78, 0.27);
    opening(D, 0.14, 10.2, z, 1.15, 2.1, { frame: F, nx: 2, ny: 2, sill: hi, on: i === 3 }); D.box(0.2, 12.5, z, 0.16, 0.24, 1.6, hi, 0, 'k'); opening(D, 0.14, 13.7, z, 1.0, 1.3, { frame: F, nx: 2, ny: 1, sill: hi, on: i === 0 });
  });
  for (const s of [1, -1]) D.box(0.2, 9.0, s * (L - 0.28), 0.18, 9.4, 0.5, hi, CUT, 'k'); D.box(0.15, 16.35, 0, 0.4, 0.6, L * 2, st, CUT, 'kb'); for (const z of [6.0, 2.0, -2.0, -6.0]) balusters(D, 0.3, 16.6, z - 1.7, z + 1.7, hi, 0.85, 0.3); for (const z of [8, 4, 0, -4, -8]) D.box(0.3, 17.05, z, 0.42, 1.1, 0.5, hi, CUT, 'b'); D.box(0.42, 5, -L + 0.1, 0.12, 9.4, 0.12, 0x6b6a66, G); q.block([[0, -L], [0.35, -L], [0.35, L], [0, L]], -0.4, 4);
}

/** Outline of the hotel above its shoulders, in the map. */
const TOP: XZ[] = [[1779.3, 1532.8], [1779.85, 1562.8], [1787.3, 1562.8], [1787.3, 1565.6], [1812.8, 1565.1], [1812.8, 1561.8], [1819.05, 1561.8], [1818.8, 1546.8], [1796.7, 1547.3], [1796.5, 1536.3], [1794.3, 1536.3], [1794.4, 1532.6]];
/** The same block as it shows from far off, with the engine room on its roof: into a shape in map coordinates. `y` is the street. */
export function hotelTop(S: Shape, y = 6.21) { S.at(0, y, 0); walls(S, TOP, 42, 56.6, 0x73493f, M.BRICK); flat(S, TOP, 56.5, 0x8d8880); S.box(1795.5, 58.6, 1553.5, 9.5, 4.4, 8.5, 0x7d5246, M.BRICK, 'b'); S.box(1795.5, 60.9, 1553.5, 9.9, 0.25, 8.9, 0xcfc7ba); S.at(0, 0, 0); }

/** Fifteen floors of dark brick on a stone foot, set back in shoulders over the twelfth, with black awnings, clipped hedges and lamps like bunches of grapes. The shoulders and the top are where the laser survey and a photo from the Hancock have them. */
export function ambassador(k: Kit) {
  const p = k.wall(1779.3, 1532.8, 1779.9, 1565.7), D = p.draw, st = 0xd6cdba, hi = 0xe4dccb, b = 0x73493f, T = p.thin, H = 56.4, SH = 42.9, cloth = 0x22262a, W = (ax: number, az: number, bx: number, bz: number) => k.wall(ax, az, bx, bz, p.y);
  /** A wall from z0 to z1 between two heights, with a window every so often in rows 3.3 m apart. */
  const face = (q: Place, z0: number, z1: number, y0: number, y1: number, n: number, seed: number) => {
    const E = q.frame().draw, l = z1 - z0, m = (z0 + z1) / 2; E.box(0.07, (y0 + y1) / 2, m, 0.14, y1 - y0, l, b, B, 'kb'); E.box(0.16, y1 + 0.05, m, 0.5, 0.42, l + 0.3, st, CUT); E.box(0.06, y1 + 0.4, m, 0.3, 0.3, l + 0.1, b, B);
    for (let r = Math.ceil((y0 - 7.2) / 3.3); 7.2 + r * 3.3 < y1 - 2.2; r++) for (let i = 0; i < n; i++) { const y = 7.2 + r * 3.3, z = z0 + (l * (i + 0.5)) / n; E.box(0.16, y - 0.1, z, 0.14, 0.14, 1.45, st, 0, 'k'); E.box(0.155, y + 0.95, z, 0.03, 1.9, 1.15, 0xe2dccf, 0, 'k'); E.box(0.175, y + 0.95, z, 0.03, 1.76, 1.0, 0x33404a, (i * 7 + r * 5 + seed * 3) % 11 < 4 ? M.WINDOW : M.GLASS, 'ktblr'); E.box(0.195, y + 0.95, z, 0.02, 0.07, 1.05, 0xe2dccf, 0, 'klrtb'); if ((i * 5 + r * 3 + seed) % 7 < 2) E.box(0.193, y + 1.5, z, 0.02, 0.6, 0.94, 0xcfcabd, 0, 'ktblr'); }
  };
  const south = W(1779.9, 1565.7, 1819.1, 1565), north = W(1794.4, 1532.6, 1779.3, 1532.8), east = W(1819.1, 1565, 1818.8, 1546.8);
  face(p, -16.45, 16.45, 6.2, SH, 12, 0); face(p, -13.55, 16.45, SH, H, 11, 0); face(south, -19.6, 19.6, 6.2, SH, 14, 1); face(south, -13.3, 12.2, SH, H, 9, 1); face(north, -7.55, 7.55, 6.2, H, 5, 2); face(east, -9.1, 9.1, 6.2, SH, 6, 3); face(east, -9.1, 5.9, SH, H, 5, 3);
  for (const [q, l] of [[p, 32.9], [south, 39.2], [north, 15.1], [east, 18.2]] as [Place, number][]) { const E = q.frame().draw; for (const [y, h, d] of [[6.3, 0.5, 0.45], [9.9, 0.18, 0.2]]) E.box(d / 2, y, 0, d, h, l + d, st, CUT, 'k'); if (q !== p) E.box(0.1, 3, 0, 0.2, 6.6, l, q === south ? st : b, q === south ? CUT : B, 'k'); }
  { const E = south.frame().draw; for (let i = 0; i < 9; i++) opening(E, 0.2, 1.1, -19.6 + (39.2 * (i + 0.5)) / 9, 1.7, 3.4, { nx: 2, ny: 3, on: i % 3 === 0 });
    // Two tall frames of stone where the middle rises between its shoulders.
    for (const z of [10.8, -11.9]) for (const e of [0.82, -0.82]) E.box(0.24, SH + 3.4, z + e, 0.2, 6.4, 0.3, hi, CUT, 'k'); for (const z of [10.8, -11.9]) for (const y of [SH + 0.3, SH + 3.4, SH + 6.6]) E.box(0.24, y, z, 0.24, 0.3, 1.9, hi, CUT, 'k'); }
  // The inner walls over the two roof terraces, and some green up there. The mapped building ends at the shoulders; what stands above them is the block of `hotelTop`.
  for (const [q, z0, z1, n] of [[W(1779.6, 1562.8, 1787.3, 1562.8), -3.85, 3.85, 3], [W(1787.3, 1562.8, 1787.3, 1565.6), -1.4, 1.4, 1], [W(1812.8, 1561.8, 1819, 1561.8), -3.1, 3.1, 2], [W(1812.8, 1565.2, 1812.8, 1561.8), -1.7, 1.7, 1], [W(1818.8, 1546.8, 1796.7, 1547.3), -11, 11, 7], [W(1796.7, 1547.3, 1796.5, 1536.3), -5.5, 5.5, 3]] as [Place, number, number, number][]) face(q, z0, z1, SH - 0.4, H, n, 5);
  p.frame().block(TOP.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }), SH, H + 0.4);
  p.frame(); for (const [x, z] of [[1781, 1564.6], [1783.2, 1564.9], [1785.2, 1564.7], [1814.2, 1564], [1816.4, 1563.8], [1818, 1563.6]]) { const [u, , v] = p.local(x, 0, z); D.box(u, SH + 0.2, v, 0.7, 0.6, 0.7, 0x9a5a40, CUT, 'b'); D.ball(u, SH + 0.95, v, 0.55, 0.6, 0.55, 8, 0x4f7a3f, M.FOLIAGE); }
  p.frame();
  // Stone foot with tall piers, windows between them, and an awning over each pair.
  D.box(0.12, 3, 0, 0.24, 6.6, 32.9, st, CUT, 'k'); D.box(0.2, 0.35, 0, 0.4, 1.3, 33, 0x9a948a, CUT, 'kb'); for (let i = 0; i <= 8; i++) { const z = -16.1 + i * 4.025; if (i === 4) continue; D.box(0.3, 3.3, z, 0.36, 5.4, 0.85, hi, CUT, 'k'); D.box(0.34, 5.75, z, 0.5, 0.3, 1.05, hi, 0, 'k'); }
  for (const s of [1, -1]) for (const e of [14.1, 10.05, 6.05]) { const z = s * e; opening(D, 0.24, 1.15, z, 2.5, 3.6, { nx: 3, ny: 3, on: e < 14 }); const r = 1.45, N = 5; for (let i = 0; i < N; i++) { const a0 = (Q * i) / N, a1 = (Q * (i + 1)) / N, P = (a: number, v: number) => [0.26 + Math.cos(a) * 1.25, 3.75 + Math.sin(a) * 1.35, v]; T.quad(P(a0, z + r), P(a0, z - r), P(a1, z - r), P(a1, z + r), cloth, M.FABRIC); for (const v of [z + r, z - r]) T.quad([0.26, 3.75, v], [0.26, 3.75, v], P(a0, v), P(a1, v), cloth, M.FABRIC); } T.quad([1.51, 3.5, z + r], [1.51, 3.5, z - r], [1.51, 3.75, z - r], [1.51, 3.75, z + r], cloth, M.FABRIC); }
  // Hedge and low fence on both sides of the way in.
  for (const s of [1, -1]) { for (let i = 0; i < 11; i++) D.box(1.75, 0.42, s * (3.9 + i * 1.18), 0.85, 1.05, 1.2, i % 2 ? 0x4a6e3c : 0x527843, M.FOLIAGE, 'b'); for (const e of [3.6, 9.9, 16]) D.cyl(1.75, s * e, 0.4, 2.1, 0.42, 0.05, 9, 0x3f6636, M.FOLIAGE); p.block([[1.2, s * 3.3], [2.3, s * 3.3], [2.3, s * 16.4], [1.2, s * 16.4]], -0.4, 1); railing(p, [[2.55, s * 16.4], [2.55, s * 3.3]], 0.8, IRON); }
  // Black canopy out to the kerb.
  const X = 4.8, r = 1.75, Y = 2.75; for (const s of [1, -1]) { T.quad([0.25, Y, s * r], [X, Y, s * r], [X, Y + 0.75, s * r], [0.25, Y + 0.75, s * r], cloth, M.FABRIC); T.quad([0.25, Y + 0.75, s * r], [X, Y + 0.75, s * r], [X, Y + 1.25, 0], [0.25, Y + 1.25, 0], cloth, M.FABRIC); for (const x of [2.7, X - 0.1]) { D.cyl(x, s * (r - 0.05), 0, Y + 0.1, 0.05, 0.05, 8, 0xd9b45a, G); p.post(x, s * (r - 0.05), 0.08, 0, Y); } p.board(3.4, 0.5, label('AMBASSADOR', '#f3ead2', '#22262a', { lit: true, font: SERIF, weight: 700 }), 2.6, Y + 0.38, s * (r + 0.03), { a: -s * Q, px: 140, key: 'amb' }); }
  T.quad([X, Y, r], [X, Y, -r], [X, Y + 0.75, -r], [X, Y + 0.75, r], cloth, M.FABRIC); T.quad([X, Y + 0.75, r], [X, Y + 0.75, -r], [X, Y + 1.25, 0], [X, Y + 1.25, 0], cloth, M.FABRIC); p.board(3.2, 0.56, label('AMBASSADOR', '#f3ead2', '#22262a', { lit: true, font: SERIF, weight: 700 }), X + 0.03, Y + 0.38, 0, { px: 150 }); for (const x of [1.4, 3.4]) D.box(x, Y + 0.7, 0, 0.3, 0.06, 0.3, 0xffe3ad, M.LAMP);
  p.board(3.6, 3.2, front('ddd', { wall: '#d6cdba', frame: '#2a2622', base: '#9a948a' }), 0.27, 1.6, 0, { px: 80 }); D.box(0.24, 4.7, 0, 0.3, 0.6, 5.6, 0x2a2622); p.board(5.4, 0.5, label('THE AMBASSADOR', '#e9cf8c', '#2a2622', { lit: true, font: SERIF, weight: 700 }), 0.41, 4.7, 0, { px: 120 });
  p.board(1.15, 0.8, (c, W, h) => { box(c, 0, 0, W, h, '#5a4726'); box(c, 5, 5, W - 10, h - 10, '#1f2a26'); write(c, 'AMBASSADOR ROOM', W / 2, h * 0.3, W * 0.84, h * 0.17, '#e9cf8c', { font: SERIF, weight: 700 }); write(c, 'The Pump Room until 2017.', W / 2, h * 0.56, W * 0.8, h * 0.12, '#e9cf8c', { font: SERIF }); write(c, 'Booth One is still there.', W / 2, h * 0.76, W * 0.74, h * 0.12, '#e9cf8c', { font: SERIF }); }, 0.5, 1.75, -4.0, { px: 200 });
  // Lamps: five globes on an iron post.
  for (const s of [1, -1]) { const z = s * 2.75, x = 3.6; D.cyl(x, z, 0, 0.5, 0.2, 0.12, 8, IRON); D.cyl(x, z, 0.5, 2.9, 0.07, 0.05, 8, IRON); for (let i = 0; i < 4; i++) { const a = i * Q + 0.785; D.beam([x, 2.55, z], [x + Math.cos(a) * 0.36, 2.7, z + Math.sin(a) * 0.36], 0.04, IRON); D.ball(x + Math.cos(a) * 0.36, 2.9, z + Math.sin(a) * 0.36, 0.17, 0.17, 0.17, 9, 0xfff0d2, M.LAMP); } D.ball(x, 3.1, z, 0.2, 0.2, 0.2, 9, 0xfff0d2, M.LAMP); p.post(x, z, 0.15, 0, 3); }
}
