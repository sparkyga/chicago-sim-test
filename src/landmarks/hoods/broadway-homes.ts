import { M } from '../../game/art';
import { awning, box, write, type Kit, type Place } from '../exteriors/kit';
import { win } from '../exteriors/facade';
import { pitched } from '../exteriors/roofs';

/** Town houses near the park and the Chesterfield on Broadway, after photos. Their walls are pages of world/book/broadway.ts. */
const CUT = M.CONCRETE, B = M.BRICK, LEAF = M.FOLIAGE;

/** The Chesterfield, Broadway and Oakdale: a slope of green tiles along both streets, white stone between the windows, a raised corner with a carved shield, a red awning. */
export function chesterfield(k: Kit) {
  const wh = 0xddd5c2, br = 0x764438, tile = 0x5f7058, H = 11.4;
  const side = (p: Place, l: number, corner: 1 | -1, piers: number[]) => {
    const D = p.draw, e = corner * l / 2, c = 5.2, a = Math.min(-corner * l / 2, e - corner * c), b = Math.max(-corner * l / 2, e - corner * c), m = (a + b) / 2, w = b - a;
    D.box(0.1, H + 0.02, 0, 0.44, 0.36, l + 0.2, wh, CUT); D.quad([0.42, H + 0.15, b], [0.42, H + 0.15, a], [-1.3, H + 1.75, a], [-1.3, H + 1.75, b], tile, M.SHINGLE); D.quad([-1.3, H + 1.75, b], [-1.3, H + 1.75, a], [-1.34, H, a], [-1.34, H, b], 0x4f5b49); for (let i = 0; i <= Math.round(w / 1.1); i++) { const z = a + (w * i) / Math.round(w / 1.1); D.beam([0.44, H + 0.2, z], [-1.28, H + 1.79, z], 0.09, 0x53644d); } D.box(-1.3, H + 1.78, m, 0.24, 0.16, w, 0x4f5b49);
    D.box(-0.1, H + 0.95, e - corner * (c / 2), 0.5, 1.6, c, br, B, 'b'); D.box(-0.08, H + 1.8, e - corner * (c / 2), 0.66, 0.2, c + 0.2, wh, CUT);
    for (const z of piers) { D.box(0.1, 7.7, z, 0.2, 7.2, 0.4, wh, CUT, 'k'); D.box(0.12, H + 0.95, z, 0.5, 1.5, 1.2, wh, CUT); D.ball(0.32, H + 1.05, z, 0.12, 0.42, 0.34, 7, 0xc8bfaa, CUT); }
  };
  const p = k.wall(509.72, -1713.29, 488.23, -1712.7, 5.2); side(p, 21.5, -1, [2.5, 8]); awning(p, -7.4, 6, 3.1, 1.5, 0xb12a34); const q = k.wall(488.23, -1712.7, 489.47, -1658.12, 5.2); side(q, 54.6, 1, [19, 5.5, -9, -21]); awning(q, 24, 6, 3.1, 1.5, 0xb12a34); for (const [z, c] of [[12.4, 0x1f2224], [3, 0x25594a], [-14, 0x1f2224]]) awning(q, z, 5, 3, 1.2, c);
  p.frame(); const D = p.draw; D.ball(0.1, H + 2.3, -10.7, 0.5, 0.95, 0.5, 9, wh, CUT); D.ball(0.1, H + 3.2, -10.7, 0.28, 0.24, 0.28, 7, wh, CUT);
}

/** 325 W Wellington: brick arches along the ground floor, ivy between the windows, an iron fence round beds of flowers, two urns. */
export function w325(k: Kit) {
  const p = k.wall(1002.44, -1828.08, 986.28, -1827.76, 5.2), D = p.draw, w = 16.1, br = 0x73503f; D.box(0.1, 1.7, 0, 0.32, 4.3, w, br, B, 'kb'); D.box(0.16, 3.85, 0, 0.44, 0.22, w + 0.1, 0x8a6650, B, 'k');
  for (let i = 0; i < 6; i++) { const z = w / 2 - 1.5 - i * 2.62; if (i === 5) { win(D, 0.27, 0.05, z, 1.5, 3, { arch: true, cols: 2, rows: 3, frame: 0x1f2224, trim: 0x8a6650, surround: 0.24, sill: false }); D.box(0.36, 0.95, z, 0.06, 1.9, 1.2, 0x2a3a34, M.BOARDS, 'kb'); } else win(D, 0.27, 0.5, z, 1.6, 2.6, { arch: true, cols: 3, rows: 4, frame: 0x1f2224, trim: 0x8a6650, surround: 0.24, sill: false }); }
  const n = (i: number) => { const v = Math.sin(i * 78.23) * 4375.85; return v - Math.floor(v); }; for (let i = 0; i < 5; i++) { const z = w / 2 - 2.85 - i * 2.62; for (let j = 0; j < 12; j++) { const y = 0.6 + j * 0.92 + n(i * 20 + j) * 0.3, r = 0.55 - j * 0.02 + n(i + j * 7) * 0.2; D.ball(0.24, y, z + (n(i * 9 + j * 3) - 0.5) * 0.7, 0.16, r, r * 0.9, 6, j % 3 ? 0x4d6b3a : 0x5b7a42, LEAF); } }
  for (const z of [3.4, -3]) { D.box(3.2, 0.1, z, 1.7, 0.24, 4.2, 0xa9a08e, CUT); D.box(3.2, 0.22, z, 1.5, 0.1, 4, 0x4a3b2c); for (let i = 0; i < 10; i++) D.ball(2.8 + (i % 2) * 0.8, 0.36, z - 1.7 + i * 0.38, 0.26, 0.2, 0.26, 5, [0xe8e4d8, 0x6f9a4a, 0xb24a7a][i % 3], LEAF); }
  for (const z of [6.2, -5.4]) { D.cyl(2.2, z, -0.1, 0.9, 0.24, 0.16, 10, 0x6a4a3a); D.cyl(2.2, z, 0.9, 1.35, 0.2, 0.5, 12, 0x6a4a3a); D.ball(2.2, 1.5, z, 0.56, 0.36, 0.56, 8, 0xa8447e, LEAF); p.post(2.2, z, 0.4, -0.1, 1.6); }
}

/** 344 W Wellington: five French windows in frames of white stone with a shell over each, boxes full of flowers under the windows above. */
export function w344(k: Kit) {
  const p = k.wall(921.46, -1859.06, 934.11, -1859.56, 5.2), D = p.draw, w = 12.6, br = 0xa0543c, st = 0xd2cbb8; D.box(0.1, 5.2, 0, 0.3, 11.4, w, br, B, 'kb'); D.box(0.16, 4.35, 0, 0.36, 0.16, w + 0.05, 0x8a4632, B, 'k');
  for (let i = 0; i < 5; i++) { const z = -w / 2 + 1.35 + i * 2.48; win(D, 0.25, 0.5, z, 1.25, 2.4, { cols: 2, rows: 4, frame: 0xcfc7ad, trim: st, surround: 0.24, sill: false }); D.box(0.32, 0.4, z, 0.3, 0.2, 1.9, st, CUT); D.tube([[0.2, 3.2, z], [0.36, 3.2, z]], [0.86, 0.86], 14, st, CUT, true, [0, Math.PI * 2]); D.box(0.31, 3.08, z, 0.2, 0.22, 1.85, st, CUT); D.disc(0.38, 3.45, z, 0.36, 12, 0xb9b19c, CUT);
    for (const [y, h] of [[5, 2], [8.1, 1.9]]) win(D, 0.25, y, z, 1.15, h, { cols: 2, rows: 4, frame: 0xe6e1d2, trim: st, head: 0.16 });
    D.box(0.42, 4.72, z, 0.36, 0.26, 1.3, 0x3f4a3a); for (let j = 0; j < 6; j++) { D.ball(0.5, 4.95 - (j % 2) * 0.08, z - 0.55 + j * 0.22, 0.22, 0.24, 0.2, 5, j % 3 ? 0x5f8a42 : 0x7a6cb4, LEAF); if (j % 2) D.ball(0.58, 4.4 - n2(i * 5 + j) * 0.4, z - 0.5 + j * 0.2, 0.09, 0.42, 0.13, 5, 0x6d9a4c, LEAF); } }
}
const n2 = (i: number) => { const v = Math.sin(i * 12.989 + 4.1) * 43758.5; return v - Math.floor(v); };

/** 340 W Oakdale: the slate roof over the side door on a brick pier, stone balusters, and the pier at the drive with the number. */
export function o340(k: Kit) {
  const p = k.wall(949.07, -1748.35, 952.43, -1748.47, 5.2), D = p.draw, br = 0x92452f, st = 0xbdb39c; pitched(D, [2.1, 0], [0, 0], 1.75, 3.1, 4.7, 0x5a545c, M.SHINGLE, { wall: 0x3a2c26, over: 0.25 }); D.box(1.0, 3.04, 0, 2.1, 0.16, 3.4, 0x3a2c26); for (const s of [1, -1]) { p.box(1.75, 1.75, s * 1.4, 0.6, 2.6, 0.6, br, B, 'b'); D.box(1.75, 0.5, s * 1.4, 0.72, 0.24, 0.72, st, CUT); D.box(1.75, 2.75, s * 1.4, 0.7, 0.2, 0.7, st, CUT); } p.floor(0, -1.5, 2, 1.5, 0.6, st, CUT, 0.7); p.stairs(3.1, 0, 0, 2, 0.6, 0, 2.2, st, CUT); D.box(0.08, 1.7, 0, 0.12, 2.2, 1.2, 0x5a3420, M.BOARDS, 'kb');
  const g = k.at(955.4, -1741.6, -Math.PI / 2), E = g.draw; g.box(0, 0.8, 0, 0.8, 2, 0.8, st, M.STONE, 'b'); E.box(0, 1.86, 0, 1.02, 0.2, 1.02, 0xa49a86, CUT); for (const y of [0.35, 1.5]) E.box(0.41, y, 0, 0.04, 0.4, 0.5, br, B, 'k'); g.board(0.62, 0.3, (c, W, h) => { box(c, 0, 0, W, h, '#bdb39c'); write(c, '340', W / 2, h / 2, W * 0.9, h * 0.95, '#1f2022', { weight: 700 }); }, 0.42, 0.93, 0, { px: 90 });
}
