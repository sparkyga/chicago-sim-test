import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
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
