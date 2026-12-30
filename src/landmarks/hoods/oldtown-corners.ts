import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';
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
  const h = k.at(999, 413, 0.02, 6.62), D = h.draw; D.box(0, y + 0.95, 0, 21, 1, 8, 0x3a464b, M.WINDOW, 'tb'); for (let i = 0; i <= 14; i++) for (const s of [1, -1]) D.box(-10.5 + i * 1.5, y + 0.95, s * 4, 0.12, 1, 0.12, METAL); D.box(0, y + 0.3, 0, 21.2, 0.5, 8.2, BR, M.BRICK, 'b'); D.box(0, y + 1.65, 0, 22, 0.45, 9, 0xc9cbc6, 0); h.block([[-11, -4.5], [11, -4.5], [11, 4.5], [-11, 4.5]], y - 0.2, y + 1.88);
  // The bell frame.
  const t = k.at(1003.4, 398.6, 0.1), T = t.draw, H = 10.5, r = 0.75, g = t.under(0, 0); for (const a of [1, -1]) for (const b of [1, -1]) { T.box(a * r, g + H / 2, b * r, 0.13, H, 0.13, STEEL); t.post(a * r, b * r, 0.1, g, g + H); } for (const v of [H, H - 1.6, H - 3.2]) for (const s of [1, -1]) { T.box(0, g + v, s * r, r * 2, 0.13, 0.13, STEEL); T.box(s * r, g + v, 0, 0.13, 0.13, r * 2, STEEL); }
  for (const s of [1, -1]) { T.box(s * r, g + H - 1.6, 0, 0.1, 3.2, 0.1, STEEL); T.box(0, g + H - 1.6, s * r, 0.1, 3.2, 0.1, STEEL); } T.cyl(0, 0, g + 5.4, g + 6.2, 0.46, 0.24, 12, 0x7a6a45, M.METAL); T.ball(0, g + 6.2, 0, 0.24, 0.18, 0.24, 8, 0x7a6a45, M.METAL); T.box(0, g + 6.45, 0, r * 2, 0.12, 0.14, STEEL); T.box(0, g + 0.2, 0, 2.3, 0.7, 2.3, BR, M.BRICK, 'b'); t.block([[-1.15, -1.15], [1.15, -1.15], [1.15, 1.15], [-1.15, 1.15]], g - 0.2, g + 0.55);
}
/** The Old Town Ale House, 219 West North Avenue, after photos: a front of dark green wood with small white-framed windows, a green awning, a sign on chains, above it two bays of pale green metal. */
export function alehouse(k: Kit) {
  k.cast = 60; const W = 7.6, p = k.wall(1201.9, 996.88, 1194.1, 996.98), S = p.draw, G = 0x2b3a33, PALE = 0x9db8a4, GOLD = 0xb9964e, H = 4.1;
  S.box(0.1, H / 2 - 0.1, 0, 0.2, H + 0.2, W, G, 0, 'k'); S.box(0.16, H + 0.1, 0, 0.42, 0.2, W + 0.1, 0x22302a, 0, 'k');
  const sash = (z: number, y: number, w: number, h: number) => win(S, 0.21, y, z, w, h, { cols: 1, rows: 1, frame: 0xe8e6dc, trim: G, sill: false, lit: true, bar: 0.055 });
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const z = s * (1.15 + i * 0.86); sash(z, 1.75, 0.66, 0.62); sash(z, 1.02, 0.66, 0.62); S.box(0.24, 0.5, z, 0.08, 0.62, 0.66, 0x34463d, 0, 'k'); }
  S.box(0.2, 1.2, 0, 0.06, 2.4, 1.05, 0x141a17, 0, 'k'); for (const z of [-3.65, -0.65, 0.65, 3.65]) S.box(0.26, H / 2, z, 0.16, H, 0.2, 0x34463d, 0, 'k');
  const T = p.thin, AW = 0x223a30; T.quad([0.2, 3.6, 3.6], [1.15, 2.8, 3.6], [1.15, 2.8, -3.6], [0.2, 3.6, -3.6], AW, M.FABRIC); T.quad([1.15, 2.42, 3.6], [1.15, 2.42, -3.6], [1.15, 2.75, -3.6], [1.15, 2.75, 3.6], AW, M.FABRIC); for (const z of [3.6, -3.6]) T.quad([0.2, 3.5, z], [0.2, 2.42, z], [1.15, 2.42, z], [1.15, 2.75, z], AW, M.FABRIC);
  p.board(6.6, 0.56, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'OLD TOWN ALE HOUSE', w * 0.54, h / 2, w * 0.84, h * 0.82, '#f2efe4'); write(c, '219', w * 0.05, h / 2, w * 0.08, h * 0.5, '#f2efe4'); }, 0.72, 3.24, 0, { lean: 0.87, cut: true, key: 'ale' });
  S.beam([0.1, 4.2, 2.9], [1.9, 4.2, 2.9], 0.06, 0x23282a); S.box(1.2, 3.62, 2.9, 1.15, 0.95, 0.1, G); for (const s of [1, -1]) { p.board(1.05, 0.85, (c, w, h) => { box(c, 0, 0, w, h, '#26332d'); write(c, 'ALE', w / 2, h * 0.32, w * 0.6, h * 0.32, '#e9efe6'); write(c, 'HOUSE', w / 2, h * 0.7, w * 0.78, h * 0.32, '#e9efe6'); }, 1.2, 3.62, 2.9 + s * 0.06, { a: s > 0 ? -Math.PI / 2 : Math.PI / 2, key: 'hang' }); S.beam([1.2 + s * 0.45, 4.1, 2.9], [1.2 + s * 0.45, 4.2, 2.9], 0.03, 0x23282a); }
  S.box(-0.02, 9.2, 0, 0.1, 9.8, W, 0x8c4a3b, M.BRICK, 'kb');
  { // a square bay over two floors at the left, single windows beside it and round-headed ones on the top floor
    const z = 2.2, w = 2.3, d = 0.75, y0 = 4.6, y1 = 11.0; p.block([[0, z + w / 2], [d, z + w / 2], [d, z - w / 2], [0, z - w / 2]], y0, y1); S.box(d / 2, (y0 + y1) / 2, z, d, y1 - y0, w, PALE); S.box(d / 2, y1 + 0.12, z, d + 0.3, 0.26, w + 0.3, 0x86a18f); S.box(d / 2, 7.75, z, d + 0.12, 0.2, w + 0.12, 0x86a18f); S.quad([d, y0, z + w / 2], [0, y0 - 0.7, z + w / 2 - 0.3], [0, y0 - 0.7, z - w / 2 + 0.3], [d, y0, z - w / 2], 0x86a18f, 0, true);
    for (const y of [5.2, 8.35]) { for (const e of [0.52, -0.52]) win(S, d + 0.01, y, z + e, 0.86, 1.95, { cols: 1, rows: 2, frame: 0xe8e6dc, trim: PALE, sill: false, lit: y < 6 }); S.box(d + 0.03, y - 0.38, z, 0.06, 0.16, 1.7, GOLD, M.GLOSS, 'k'); win(S, 0.03, y, -0.55, 0.95, 2.0, { cols: 1, rows: 2, frame: 0xe8e6dc, trim: 0xcfc3a8, head: 0.2 }); }
    for (const e of [2.65, 1.75, -0.55]) win(S, 0.03, 11.75, e, 0.75, 1.9, { arch: true, cols: 1, rows: 2, frame: 0xe8e6dc, trim: 0x984f40 }); for (const y of [4.55, 11.3]) S.box(0.06, y, 0, 0.12, 0.2, W, 0xcfc3a8, CUT, 'k');
  }
  // The tower on the corner of Wieland Street: three floors of pale green metal, their windows round, over the edge of the roof.
  const q = k.at(1194.7, 997.6, Math.PI * 0.75, p.y); P.cornerTurret(q, { r: 1.55, y0: 4.5, y1: 16.6, floors: 3, top: 'flat', rise: 0.9, wall: PALE, trim: 0x86a18f, finial: 'none' }); q.draw.cyl(0, 0, 3.5, 4.5, 0.5, 1.5, 10, 0x86a18f);
}
