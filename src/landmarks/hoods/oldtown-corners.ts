import { M } from '../../game/art';
import { write, type Kit } from '../exteriors/kit';
import * as P from './parts';

const CUT = M.CONCRETE;
/** Yondorf Hall, North Avenue and Halsted: gables along the roof, a heavy block over the corner, white terra cotta around the corner shop. */
export function yondorf(k: Kit) {
  k.cast = 160; const RED = 0x86443c, CREAM = 0xdccfb4, SLATE = 0x565f66, y = 19.2;
  const w = k.wall(152.1, 960.2, 152.8, 997.8), s = k.wall(152.8, 997.8, 170.4, 997.8);
  for (const [p, L, zs] of [[w, 37.6, [-17.2, -1.6, 7.6]], [s, 17.6, [0.8, -7.2]]] as const) {
    p.frame(); const S = p.draw; for (const z of zs) { P.parapet(p, { y, z, w: 2.6, h: 2.6, shape: 'gable', wall: RED, trim: CREAM, x: 0.05 }); S.beam([0.25, y + 2.5, z], [0.25, y + 3.3, z], 0.14, RED); }
    const e = L / 2 - 0.3; S.quad([-0.2, y, e], [-0.2, y, -e], [-1.5, y + 1.9, -e], [-1.5, y + 1.9, e], SLATE, M.SHINGLE, true); // slates behind the edge
    for (let i = 0, n = Math.round(L / 4.4); i <= n; i++) S.box(0.05, y + 0.5, -L / 2 + 0.4 + ((L - 0.8) * i) / n, 0.5, 1.1, 0.5, RED, M.BRICK, 'b');
  }
  // West: the wide arch in the middle of the roof line.
  w.frame(); P.parapet(w, { y, z: 3, w: 5, h: 2.3, shape: 'curved', wall: RED, trim: CREAM, x: 0.05 });
  const c = k.at(152.75, 997.75, 0, w.y), D = c.draw; D.box(2, y + 1.1, -2, 4.4, 2.6, 4.4, RED, M.BRICK, 'b'); D.box(2, y + 2.45, -2, 4.7, 0.2, 4.7, CREAM, CUT); D.box(2, y + 0.4, -2, 4.6, 0.25, 4.6, CREAM, CUT, 'b');
  c.block([[-0.2, -4.2], [4.2, -4.2], [4.2, 0.2], [-0.2, 0.2]], y - 0.5, y + 2.5);
  for (const [p, a, b] of [[w, -18.8, -11], [s, -8.8, 8.8]] as const) { p.frame(); const S = p.draw, m = (a + b) / 2, l = b - a; S.box(0.14, 4.25, m, 0.28, 0.95, l, 0xe6e2d8, CUT, 'k'); S.box(0.2, 4.78, m, 0.42, 0.16, l + 0.1, 0xe6e2d8, CUT, 'k'); for (let i = 0, n = Math.round(l / 0.55); i < n; i++) S.disc(0.3, 4.25, a + (l * (i + 0.5)) / n, 0.17, 8, 0xc9c3b4); for (const z of [a + 0.35, b - 0.35]) S.box(0.14, 1.9, z, 0.28, 3.9, 0.7, 0xe6e2d8, CUT, 'k'); }
}
/** Wells and Willow: a round bay of grey metal hangs over the corner, under it an iron column before the door. */
export function willow(k: Kit) {
  k.cast = 90; const p = k.at(1248.2, 643.2, -Math.PI / 4), G = 0x77716c; P.cornerTurret(p, { r: 1.85, y0: 4, y1: 11.9, floors: 2, top: 'flat', rise: 0.5, wall: G, code: M.GLOSS, trim: 0x8b857f, finial: 'none' });
  const D = p.draw; D.cyl(1.35, 0, 0, 0.5, 0.26, 0.22, 10, 0x4b3a30); D.cyl(1.35, 0, 0.5, 3.3, 0.13, 0.12, 10, 0x5a463a); D.cyl(1.35, 0, 3.05, 3.4, 0.14, 0.27, 10, 0x4b3a30); p.post(1.35, 0, 0.2, 0, 3.3);
}
/** Church of the Three Crosses, after a photo of 1974: a brick fin that slopes down to the roof, a band of high windows under metal, and a slim steel frame with crosses in it that holds a bell. */
export function threecrosses(k: Kit) {
  k.cast = 120; const BR = 0x9a7663, STEEL = 0x4a3a32, METAL = 0x6b6660, y = 5.6, p = k.wall(1014.1, 400, 1006.93, 400.23, 6.62), S = p.draw;
  S.quad([0.06, -0.5, 3.6], [0.06, -0.5, -3.6], [0.06, y + 0.1, -3.6], [0.06, y + 0.1, 3.6], BR, M.BRICK); // no windows behind the letters
  p.board(6.3, 0.62, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'CHURCH OF THE THREE CROSSES', W / 2, H / 2, W * 0.98, H * 0.86, '#2e2622'); }, 0.12, 3.4, 0, { cut: true, key: 'three', px: 64 });
  // The fin at the end of that wall: high toward the street, down to the roof behind.
  const z = -3.75, w = 0.55, F = [[0.5, -0.4], [0.5, 8.6], [-1.2, 8.6], [-7.5, y + 0.2], [-7.5, -0.4]]; for (const s of [1, -1]) for (let i = 1; i < 4; i++) { const a = [F[0][0], F[0][1], z + s * w], b = [F[i][0], F[i][1], z + s * w], c = [F[i + 1][0], F[i + 1][1], z + s * w]; if (s > 0) S.tri(a, b, c, BR, M.BRICK); else S.tri(a, c, b, BR, M.BRICK); }
  for (let i = 0; i < 3; i++) { const [a, b] = [F[i], F[i + 1]]; S.quad([a[0], a[1], z + w], [a[0], a[1], z - w], [b[0], b[1], z - w], [b[0], b[1], z + w], BR, M.BRICK, true); } p.block([[-7.5, z - w], [0.5, z - w], [0.5, z + w], [-7.5, z + w]], -0.4, y + 0.6);
  // High windows over the hall, a metal roof on them.
  const h = k.at(999, 413, 0.02, 6.62), D = h.draw; D.box(0, y + 0.95, 0, 21, 1, 8, 0x3a464b, M.WINDOW, 'tb'); for (let i = 0; i <= 14; i++) for (const s of [1, -1]) D.box(-10.5 + i * 1.5, y + 0.95, s * 4, 0.12, 1, 0.12, METAL); D.box(0, y + 0.3, 0, 21.2, 0.5, 8.2, BR, M.BRICK, 'b'); D.box(0, y + 1.65, 0, 22, 0.45, 9, METAL, M.CORRUGATED); h.block([[-11, -4.5], [11, -4.5], [11, 4.5], [-11, 4.5]], y - 0.2, y + 1.88);
  // The bell frame.
  const t = k.at(1003.4, 398.6, 0.1), T = t.draw, H = 10.5, r = 0.75, g = t.under(0, 0); for (const a of [1, -1]) for (const b of [1, -1]) { T.box(a * r, g + H / 2, b * r, 0.13, H, 0.13, STEEL); t.post(a * r, b * r, 0.1, g, g + H); } for (const v of [H, H - 1.6, H - 3.2]) for (const s of [1, -1]) { T.box(0, g + v, s * r, r * 2, 0.13, 0.13, STEEL); T.box(s * r, g + v, 0, 0.13, 0.13, r * 2, STEEL); }
  for (const s of [1, -1]) { T.box(s * r, g + H - 1.6, 0, 0.1, 3.2, 0.1, STEEL); T.box(0, g + H - 1.6, s * r, 0.1, 3.2, 0.1, STEEL); } T.cyl(0, 0, g + 5.4, g + 6.2, 0.46, 0.24, 12, 0x7a6a45, M.METAL); T.ball(0, g + 6.2, 0, 0.24, 0.18, 0.24, 8, 0x7a6a45, M.METAL); T.box(0, g + 6.45, 0, r * 2, 0.12, 0.14, STEEL); T.box(0, g + 0.2, 0, 2.3, 0.7, 2.3, BR, M.BRICK, 'b'); t.block([[-1.15, -1.15], [1.15, -1.15], [1.15, 1.15], [-1.15, 1.15]], g - 0.2, g + 0.55);
}
