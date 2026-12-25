import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { glaze } from '../exteriors/facade';
import { strip } from '../exteriors/masonry';
import type { Kit } from '../exteriors/kit';

/** Division Street, north side, after the assessor's photos of 2008. In the frame of a front +x points out of the wall and z runs to the reader's left. */
const CUT = M.CONCRETE, B = M.BRICK, LIME = 0xcdbf9f, BLACK = 0x24262a, OAK = 0x7a5230;

/** 1726, 1900s: flat stone piers, a gable over each end, garlands on panels, and a crest that stands above the middle of the roof. */
export function n1726(k: Kit) {
  const p = k.wall(-1767.7, 1841.41, -1745.32, 1840.65), D = p.draw, w = 22.4, H = 14.4; for (const z of [10.9, 4.2, 1.6, -1.6, -4.2, -10.9]) { D.box(0.12, 8.8, z, 0.24, 9, 0.6, LIME, CUT, 'k'); D.box(0.18, 13.1, z, 0.36, 0.4, 0.8, 0xd8ccae, CUT, 'k'); } D.box(0.24, 13.5, 0, 0.5, 0.3, w, LIME, CUT, 'k'); D.box(0.16, 4.3, 0, 0.34, 0.3, w, LIME, CUT, 'k');
  for (const s of [1, -1]) { const z = s * 7.5; D.box(0.1, H - 0.35, z, 0.3, 0.9, 7.6, 0xc2b392, CUT); D.tri([0.26, H, z + 3.8], [0.26, H, z - 3.8], [0.26, H + 1.35, z], 0xc2b392, CUT); D.tri([-0.1, H, z - 3.8], [-0.1, H, z + 3.8], [-0.1, H + 1.35, z], 0xc2b392, CUT); for (const e of [1, -1]) D.beam([0.12, H + 0.02, z + e * 4], [0.12, H + 1.5, z], 0.34, 0xd8ccae, CUT); D.ball(0.28, H + 0.45, z, 0.12, 0.3, 0.5, 8, 0xd8ccae, CUT); for (const y of [8, 11.4]) for (const u of [-1.6, 1.6]) { D.box(0.12, y, z + u, 0.14, 0.5, 2, 0xc2b392, CUT, 'k'); D.ball(0.2, y, z + u, 0.08, 0.16, 0.5, 6, 0xd8ccae, CUT); } }
  D.box(0.06, H + 0.4, 0, 0.36, 2.2, 3.2, 0xc2b392, CUT); D.tube([[0.1, H + 1.5, 0], [0.1, H + 2.1, 0], [0.1, H + 2.7, 0], [0.1, H + 3.1, 0]], [0.75, 0.6, 0.3, 0.08], 8, 0xd8ccae, CUT); for (const s of [1, -1]) D.tube([[0.12, H + 1.5, s * 0.7], [0.12, H + 1.95, s * 1.2], [0.12, H + 1.6, s * 1.75]], [0.2, 0.18, 0.1], 6, 0xd8ccae, CUT);
}
/** 1932, once a garage: brick piers with stone caps, a parapet that rises to a low point, three glazed doors. */
export function n1932(k: Kit) {
  const p = k.wall(-2182.97, 1849.47, -2168.35, 1849.13), D = p.draw, w = 14.6, h = w / 2, R = 0x8a5c49, y = 5.5, top = 6.9; void p;
  for (const s of [1, -1]) { D.quad([0.22, y - 1.4, s > 0 ? h : 0], [0.22, y - 1.4, s > 0 ? 0 : -h], [0.22, s > 0 ? top : y, s > 0 ? 0 : -h], [0.22, s > 0 ? y : top, s > 0 ? h : 0], R, B); D.quad([-0.2, y - 0.3, s > 0 ? 0 : -h], [-0.2, y - 0.3, s > 0 ? h : 0], [-0.2, s > 0 ? y : top, s > 0 ? h : 0], [-0.2, s > 0 ? top : y, s > 0 ? 0 : -h], R, B); D.beam([0.02, y + 0.06, s * h], [0.02, top + 0.06, 0], 0.5, LIME, CUT); }
  for (const z of [h - 0.45, 2.5, -2.5, -h + 0.45]) { const end = Math.abs(z) > 3, t = end ? 6.1 : 4; D.box(0.16, t / 2, z, 0.34, t, 0.9, R, B, 'kb'); if (end) { D.box(0.18, t + 0.1, z, 0.46, 0.22, 1.1, LIME, CUT); D.box(0.36, 4.9, z, 0.08, 1.3, 0.36, LIME, CUT, 'k'); } else D.box(0.36, 3.7, z, 0.08, 0.5, 0.5, LIME, CUT, 'k'); }
  D.box(0.14, 3.95, 0, 0.3, 0.24, w, LIME, CUT, 'k'); for (const [a, b, i] of [[2.95, h - 0.9, 0], [-2.05, 2.05, 1], [-h + 0.9, -2.95, 2]] as const) { strip(D, 0.04, a, b, 0, 3.85, BLACK); glaze(D, 0.06, 0.4, 3.7, a + 0.1, b - 0.1, 5, 4, { glass: 0x4c585e, bar: BLACK, lit: 0.6, seed: i + 4, wide: 0.1 }); }
}
const chair = (D: Shape, x: number, z: number, y: number, s: number) => { D.box(x, y + 0.44, z, 0.4, 0.05, 0.4, BLACK); D.box(x, y + 0.7, z + s * 0.19, 0.38, 0.4, 0.04, BLACK); for (const a of [0.17, -0.17]) for (const b of [0.17, -0.17]) D.beam([x + a, y, z + b], [x + a, y + 0.44, z + b], 0.03, BLACK); };
/** Tables of a cafe on the wide sidewalk behind boxes of oak with grasses in them, open in the middle. `ax … bz` is the front of the house. */
export const tables = (ax: number, az: number, bx: number, bz: number, tint: number) => (k: Kit) => {
  const p = k.wall(ax, az, bx, bz), D = p.draw, w = Math.hypot(bx - ax, bz - az), X = 3.1, n = Math.max(2, Math.floor((w / 2 - 0.9) / 1.5));
  for (const s of [1, -1]) for (let i = 0; i < n; i++) {
    const z = s * (0.95 + 0.7 + i * 1.5), y = p.under(X, z); D.box(X, y + 0.34, z, 0.5, 0.7, 1.38, OAK, M.BOARDS, 'b'); D.box(X, y + 0.7, z, 0.42, 0.03, 1.28, 0x3f3226); for (let j = 0; j < 4; j++) D.ball(X, y + 0.84, z - 0.48 + j * 0.32, 0.16, 0.2, 0.17, 5, [0x5f8a45, 0x7a9c4e, tint, 0x4f7a3c][(j + i) % 4]);
    const u = p.under(1.7, z); D.cyl(1.7, z, u, u + 0.7, 0.04, 0.04, 6, BLACK); D.cyl(1.7, z, u, u + 0.03, 0.22, 0.22, 8, BLACK); D.cyl(1.7, z, u + 0.7, u + 0.74, 0.34, 0.34, 10, 0xb88a56, M.BOARDS); chair(D, 1.7, z + 0.55, u, 1); chair(D, 1.7, z - 0.55, u, -1); p.post(1.7, z, 0.36, u, u + 0.75); p.bump(X - 0.27, X + 0.27, z - 0.7, z + 0.7, y - 0.1, y + 0.75);
  }
};
