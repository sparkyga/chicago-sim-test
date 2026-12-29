import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { box, label, write, type Kit } from '../exteriors/kit';
import { corbels, lancet, path } from '../exteriors/arches';
import { each, mine } from '../exteriors/facade';
import { lit, win } from './broadway-win';
import { flat, walls, type XZ } from '../exteriors/roofs';

const ST = M.STONE, CUT = M.CONCRETE, B = M.BRICK;

/** A plain arched window in a flat stone band, some 25 triangles: for the many small ones and for those high up. */
export function plainArch(S: Shape, x: number, y: number, z: number, w: number, h: number, trim: number, o: { glass?: number; t?: number; bar?: number } = {}) {
  const { glass = 0x2c353b, t = w * 0.16, bar } = o, r = w / 2, foot = h - r, N = 5, P = (e: number, i: number, d: number) => { const a = (Math.PI * i) / N; return [x + d, y + foot + Math.sin(a) * e, z + Math.cos(a) * e]; }, c = [x + 0.03, y + foot, z], m = lit(y, z, w) ? M.WINDOW : M.GLASS;
  S.quad([x + 0.03, y, z + r], [x + 0.03, y, z - r], [x + 0.03, y + foot, z - r], [x + 0.03, y + foot, z + r], glass, m); for (let i = 0; i < N; i++) { S.quad(c, c, P(r, i + 1, 0.03), P(r, i, 0.03), glass, m); S.quad(P(r, i, 0.07), P(r + t, i, 0.07), P(r + t, i + 1, 0.07), P(r, i + 1, 0.07), trim, CUT); }
  for (const s of [1, -1]) { const a = z + s * (r + (s > 0 ? t : 0)), b = z + s * (r + (s > 0 ? 0 : t)); S.quad([x + 0.07, y, a], [x + 0.07, y, b], [x + 0.07, y + foot, b], [x + 0.07, y + foot, a], trim, CUT); }
  if (bar !== undefined) { S.quad([x + 0.05, y, z + 0.04], [x + 0.05, y, z - 0.04], [x + 0.05, y + h, z - 0.04], [x + 0.05, y + h, z + 0.04], bar); for (const v of [y + h * 0.3, y + foot]) S.quad([x + 0.05, v - 0.04, z + r], [x + 0.05, v - 0.04, z - r], [x + 0.05, v + 0.04, z - r], [x + 0.05, v + 0.04, z + r], bar); }
}
/** Row of small arches on slim columns, `n` of them, `w` wide in all, with the sill at y. */
function arches(S: Shape, y: number, z: number, n: number, w: number, h: number, trim: number, x = 0) {
  const s = w / n; for (let i = 0; i < n; i++) { const u = z - w / 2 + s * (i + 0.5); plainArch(S, x, y, u, s * 0.72, h, trim); }
  for (let i = 0; i <= n; i++) S.cyl(x + 0.14, z - w / 2 + s * i, y, y + h - s * 0.4, s * 0.1, s * 0.09, 4, trim, CUT, false); S.box(x + 0.14, y - 0.12, z, 0.34, 0.24, w + 0.5, trim, CUT, 'k');
}

/** Opening with a pointed head, a flat pane of any colour in a stone frame. */
export function ogive(S: Shape, x: number, y: number, z: number, w: number, h: number, trim: number, fill: number, code: number = M.GLASS) {
  const r = w / 2, t = 0.2, N = 5, foot = h - w * 0.866, arc = (e: number): XZ[] => Array.from({ length: N + 1 }, (_, i) => { const b = Math.acos(r / (w + e)) * (i / N); return [(w + e) * Math.cos(b) - r, foot + (w + e) * Math.sin(b)]; }), inn: XZ[] = [[r, 0], ...arc(0)], out: XZ[] = [[r + t, 0], ...arc(t)], P = (d: number, [s, v]: XZ, m: number) => [x + d, y + v, z + s * m];
  for (let i = 0; i <= N; i++) { S.quad(P(0.03, inn[i], 1), P(0.03, inn[i], -1), P(0.03, inn[i + 1], -1), P(0.03, inn[i + 1], 1), fill, code); for (const m of [1, -1]) { const a = P(0.14, out[i], m), b = P(0.14, inn[i], m), c = P(0.14, inn[i + 1], m), d = P(0.14, out[i + 1], m), e = P(0, out[i], m), f = P(0, out[i + 1], m); if (m > 0) { S.quad(a, b, c, d, trim, CUT); S.quad(e, a, d, f, trim, CUT); } else { S.quad(b, a, d, c, trim, CUT); S.quad(a, e, f, d, trim, CUT); } } }
}

/** Temple Sholom on Lake Shore Drive, after photos of 1930: a low ring of dressed stone with the doors in it, an octagon with three tall arches to a side, a second
 *  one set back with small arches in threes, and a roof of eight slopes. */
export function temple(k: Kit) {
  const p = k.at(613, -2920.5, 0.435, 4.32), D = p.draw, st = 0xc9bda2, lt = 0xd9ceb5, dk = 0xb5a88d, roof = 0x6f6c66, LOW = 6.2, MID = 18.5, TOP = 25.2;
  const foot = mine(p, [[588.19, -2934.32], [607.22, -2893.47], [612.41, -2895.12], [613.77, -2892.82], [631.21, -2901.22], [632.29, -2902.57], [630.05, -2908.69], [633.64, -2918.87], [637.15, -2920.82], [628.47, -2939.95], [624.8, -2938.45], [614.16, -2942.19], [611.61, -2947.54], [610.24, -2947.71], [591.12, -2938.72], [592.32, -2936.27]]);
  // The ring at the street: courses of stone over the walls of the map.
  each(p, foot, (S, l, i) => {
    if (!i) return; // the back, two metres from the next house, stays as the map has it
    S.box(0.1, LOW / 2 - 0.4, 0, 0.3, LOW + 0.8, l + 0.12, st, ST, 'kb'); S.box(0.16, LOW, 0, 0.5, 0.34, l + 0.3, lt, CUT, 'k'); S.box(0.16, 0.3, 0, 0.34, 1, l + 0.2, dk, CUT, 'k');
    if (i === 8) { // three doors to the lake, a row of corbels over each
      S.box(0.5, 0.05, 0, 3.2, 0.24, 17, 0xc9c0ac, CUT, 'k');
      for (const s of [1, -1]) { S.box(0.4, 1.8, s * 8.3, 0.7, 4, 2.3, lt, CUT, 'kb'); S.box(0.42, 3.9, s * 8.3, 0.84, 0.24, 2.5, st, CUT, 'k'); }
      for (const z of [-5.6, 0, 5.6]) { S.box(0.3, 1.9, z, 0.3, 4, 3.2, lt, CUT, 'kb'); S.box(0.44, 1.65, z, 0.1, 3.1, 2.1, 0x3d2c20, M.BOARDS, 'kb'); S.box(0.5, 1.65, z, 0.05, 3.1, 0.06, 0x20160f); for (const e of [-0.2, 0.2]) S.box(0.54, 1.5, z + e, 0.06, 0.5, 0.05, 0xb08d4a, M.METAL); corbels(S, 0.25, 4.75, z - 1.8, z + 1.8, lt, CUT, { step: 0.6, h: 0.5, d: 0.3 }); }
    } else if (l > 9) { const n = l > 15 ? 7 : 2, w = l > 15 ? 9 : 2.6; if (l > 15) { arches(S, 1.7, -1.5, n, w, 2.7, lt, 0.25); S.box(0.3, 1.7, l / 2 - 2.6, 0.5, 4, 3.2, lt, CUT, 'kb'); lancet(S, 0.56, 0, l / 2 - 2.6, 1.9, 3.3, { trim: dk, glass: 0x3d2c20 }); } else { for (const e of [-0.75, 0.75]) win(S, 0.25, 0.3, e, 1.15, 3.1, { arch: true, cols: 2, rows: 3, frame: 0x3d2c20, trim: lt, sill: false, surround: 0.22 }); arches(S, 4.3, 0, 5, 2.2, 0.8, lt, 0.25); S.box(0.26, 2, -l / 2 + 1.8, 0.05, 1.6, 0.4, 0x23282c, M.GLASS, 'k'); } }
  });
  // The great octagon. Toward the alley its corners are square.
  const oct: XZ[] = [[-16.6, -18.8], [-16.6, 18.8], [10.2, 18.8], [18.2, 10.6], [18.2, -10.6], [10.2, -18.8]], up = (h: number) => h;
  walls(D, oct, LOW - 0.3, MID, st, ST); p.block(oct, 5, MID); flat(D, oct, MID - 0.1, 0x8d877b, CUT);
  each(p, oct, (S, l, i) => {
    if (!i) return;
    corbels(S, 0, MID - 1.25, -l / 2, l / 2, lt, CUT, { step: 1.25, h: 0.6, d: 0.26 }); S.box(0.16, MID - 0.3, 0, 0.5, 0.5, l + 0.4, lt, CUT, 'k'); for (const y of [9.2, 13.4]) S.box(0.03, y, 0, 0.1, 0.5, l + 0.05, lt, CUT, 'k');
    if (i === 1 || i === 3 || i === 5) { const c = i === 1 ? 1.6 : i === 5 ? -1.6 : 0; // three tall arches, a column between them
      for (const e of [-1, 0, 1]) win(S, 0, up(7.4), c + e * 3.05, 2.15, 8.1, { arch: true, cols: 3, rows: 5, frame: 0x2d2f2c, trim: lt, surround: 0.3, glass: 0x27323a, lit: true });
      for (const e of [-0.5, 0.5]) { S.cyl(0.3, c + e * 3.05, 7.6, 13.6, 0.26, 0.24, 10, lt, CUT); S.box(0.3, 13.8, c + e * 3.05, 0.7, 0.5, 0.75, lt, CUT); S.box(0.3, 7.4, c + e * 3.05, 0.7, 0.4, 0.75, lt, CUT); } S.box(0.2, 7.1, c, 0.5, 0.34, 10, lt, CUT, 'k'); }
  });
  const cx = 0.8, up2: XZ[] = [[-13.4, -7], [-13.4, 7], [-7, 14.6], [8.6, 14.6], [15, 8.2], [15, -8.2], [8.6, -14.6], [-7, -14.6]], C: XZ = [cx, 0];
  walls(D, up2, MID - 0.2, TOP, st, ST); p.block(up2, MID - 0.5, TOP);
  each(p, up2, (S, l, i) => { corbels(S, 0, TOP - 1.1, -l / 2, l / 2, lt, CUT, { step: 1.3, h: 0.55, d: 0.24 }); S.box(0.18, TOP - 0.2, 0, 0.56, 0.44, l + 0.4, lt, CUT, 'k'); S.box(0.03, MID + 1.2, 0, 0.1, 0.4, l, lt, CUT, 'k'); if (i) for (const e of l > 12 ? [-3.4, 3.4] : [0]) arches(S, MID + 2.1, e, 3, 3.6, 2.7, lt); });
  // Eight slopes of slate up to a small flat top.
  const eave = up2.map(([x, z]): XZ => [cx + (x - cx) * 1.035, z * 1.035]), cap = up2.map(([x, z]): XZ => [cx + (x - cx) * 0.13, z * 0.13]);
  eave.forEach((a, i) => { const b = eave[(i + 1) % 8], c = cap[(i + 1) % 8], d = cap[i]; D.quad([a[0], TOP, a[1]], [b[0], TOP, b[1]], [c[0], 32.6, c[1]], [d[0], 32.6, d[1]], i % 2 ? roof : 0x76736c, M.SHINGLE); D.beam([a[0], TOP + 0.05, a[1]], [d[0], 32.65, d[1]], 0.22, 0x5b5953); });
  flat(D, cap, 32.6, 0x5b5953); for (const [r, y] of [[0.75, 27], [0.5, 29.4], [0.26, 31.6]]) p.block(up2.map(([x, z]): XZ => [C[0] + (x - cx) * r, z * r]), TOP - 0.5, y);
  path(p, 22.1, 28, -8.6, 8.6, 0xc9c0ac); for (const s of [1, -1]) { D.cyl(24.6, s * 9.4, 0, 2.7, 0.09, 0.07, 8, 0x24282a); D.cyl(24.6, s * 9.4, 2.7, 3.3, 0.14, 0.24, 6, 0xffe6ac, M.LAMP, false); D.cyl(24.6, s * 9.4, 3.3, 3.55, 0.3, 0.04, 6, 0x24282a); p.post(24.6, s * 9.4, 0.12, 0, 3); for (let i = 0; i < 6; i++) D.ball(22.9 + (i % 2) * 0.4, 0.4, s * (10.2 + i * 0.75), 0.5, 0.5, 0.55, 6, i % 2 ? 0x44693a : 0x527a42, M.FOLIAGE); }
  // The name on a low stone at the corner of the lawn.
  p.box(24.2, 0.55, 13.4, 0.5, 1.5, 4.6, lt, CUT, 'b'); p.board(4.2, 0.8, label('TEMPLE SHOLOM', '#3a332a', '#cfc3a8', { pad: 0.14 }), 24.47, 0.72, 13.4, { px: 56 });
}

/** Anshe Sholom B'nai Israel on Melrose Street: a tall entrance of glass in a rounded frame of white plaster, between low walls of buff brick. */
export function anshe(k: Kit) {
  const p = k.wall(535.64, -2364.6, 559.57, -2365.32), D = p.draw, br = 0xa9917a, wh = 0xb9b5aa, H = 7.4, W = 6.6, z0 = 3.2, d = 2.2;
  const y0 = 0.62, half = W / 2, N = 8, rise = (t: number) => H - 1.0 + Math.cos(t * 1.05) * 1.0;
  p.bump(-0.3, d, z0 - half, z0 - half + 0.75, -0.5, H - 0.6).bump(-0.3, d, z0 + half - 0.75, z0 + half, -0.5, H - 0.6).bump(-4, d, z0 - half, z0 + half, H - 1.2, H).bump(-0.3, 0.25, z0 - half, z0 + half, -0.5, H - 0.6);
  for (const s of [1, -1]) D.box(d / 2 - 2, (H - 0.55) / 2 - 0.3, z0 + s * (half - 0.36), d + 4, H + 0.05, 0.72, wh, CUT, 'b');
  for (let i = 0; i < N; i++) { const a = -1 + (2 * i) / N, b = -1 + (2 * (i + 1)) / N, P = (t: number, x: number, o: number) => [x, rise(t) + o, z0 + t * half]; D.quad(P(b, d, -0.7), P(a, d, -0.7), P(a, d, 0), P(b, d, 0), wh, CUT); D.quad(P(b, d, 0), P(a, d, 0), P(a, -4, 0), P(b, -4, 0), 0x9a978e, CUT); D.quad(P(a, d, -0.7), P(b, d, -0.7), P(b, 0.3, -0.7), P(a, 0.3, -0.7), wh, CUT); }
  // Glass over the doors, white bars, four carved doors.
  const gx = 0.9, bar = 0xe9e6dc; D.quad([gx, 2.95, z0 + half - 0.7], [gx, 2.95, z0 - half + 0.7], [gx, H - 1.1, z0 - half + 0.7], [gx, H - 1.1, z0 + half - 0.7], 0x2c3a42, M.GLASS); D.quad([gx, H - 1.1, z0 + half - 0.7], [gx, H - 1.1, z0 - half + 0.7], [gx, H - 0.72, z0 - 1.4], [gx, H - 0.72, z0 + 1.4], 0x2c3a42, M.GLASS);
  for (const z of [-2.6, -1.25, 1.25, 2.6]) D.box(gx + 0.06, (2.9 + H - 0.9) / 2, z0 + z, 0.14, H - 3.8, 0.12, bar); for (const y of [2.95, 4.0, H - 1.6]) D.box(gx + 0.06, y, z0, 0.16, 0.14, W - 1.4, bar);
  D.box(gx - 0.05, y0 + 1.15, z0, 0.1, 2.4, W - 1.4, 0x3a2a20, 0, 'kb'); for (const z of [-1.95, -0.66, 0.66, 1.95]) { D.box(gx + 0.02, y0 + 1.12, z0 + z, 0.1, 2.24, 1.2, 0x96602f, M.BOARDS, 'kb'); for (const y of [0.45, 1.1, 1.75]) D.box(gx + 0.08, y0 + y, z0 + z, 0.05, 0.46, 0.86, 0x7d4d24, 0, 'k'); D.box(gx + 0.12, y0 + 1.1, z0 + z + (z > 0 === Math.abs(z) > 1 ? -0.48 : 0.48), 0.06, 0.34, 0.05, 0xb9a06a, M.METAL); } p.bump(-0.2, gx + 0.1, z0 - half, z0 + half, -0.3, H - 1);
  // Platform, three steps and rails.
  p.floor(0.2, z0 - half - 0.4, 3.6, z0 + half + 0.4, y0, 0xbdb6a8, CUT, y0 + 0.4); p.stairs(4.8, 0, z0 - 0.5, 3.55, y0, z0 - 0.5, 4.6, 0xbdb6a8, CUT); for (const z of [z0 - 2.9, z0 + 1.9]) { p.fence(3.6, z, 4.8, z, 0, y0 + 0.9); for (const [x, y] of [[3.6, y0], [4.8, 0]]) D.beam([x, y, z], [x, y + 0.95, z], 0.06, 0x23272a); D.beam([3.6, y0 + 0.95, z], [4.8, 0.95, z], 0.06, 0x23272a); }
  // The wall to the right in one piece, the name in bronze letters on a band, windows below it.
  D.box(0.1, 2.05, -6, 0.3, 4.7, 11.4, br, B, 'kb'); D.box(0.12, 4.42, -6, 0.44, 0.18, 11.5, wh, CUT, 'k');
  D.box(0.2, 3.72, -6, 0.2, 0.72, 11.4, wh, CUT, 'k'); p.board(9.6, 0.5, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, "ANSHE SHOLOM B'NAI ISRAEL", w / 2, h / 2, w * 0.98, h * 0.86, '#3b2f22', { weight: 700 }); }, 0.32, 3.72, -6, { px: 60, cut: true });
  for (const z of [-2.6, -5.4, -8.2, -10.6]) win(D, 0.25, 1.2, z, 1.7, 1.9, { cols: 2, rows: 2, frame: 0xe4e0d4, trim: wh }); D.box(0.07, 4.35, 9.2, 0.2, 0.3, 5.4, wh, CUT, 'k'); D.box(0.1, 2.05, (12 + z0 + half) / 2, 0.3, 4.7, 12 - z0 - half, br, B, 'kb');
}

/** St. Peter's Episcopal Church on Belmont Avenue: a square tower with battlements, a low porch with two red doors, a wide window in the gable behind it. */
export function peter(k: Kit) {
  const p = k.wall(410.55, -2215.63, 404.14, -2215.39, 5), D = p.draw, st = 0xa89e88, lt = 0xc2b8a2, dk = 0x857b68, red = 0xa8201c, T = 11.2, w = 6.5;
  const R: XZ[] = [[0.12, w / 2], [0.12, -w / 2], [-w, -w / 2], [-w, w / 2]];
  walls(D, R, -0.6, T, st, ST); flat(D, R, T - 0.2, 0x6d6a63); p.block(R, -0.5, T);
  each(p, R, (S, l, i) => {
    S.box(0.1, 0.3, 0, 0.26, 1.6, l + 0.3, dk, ST, 'kb'); for (const y of [4.7, 9.6]) S.box(0.08, y, 0, 0.24, 0.26, l + 0.24, lt, CUT, 'k');
    for (const s of [1, -1]) { S.box(0.3, 4.2, s * (l / 2 - 0.45), 0.6, 9.4, 0.95, st, ST, 'kb'); S.quad([0.6, 8.9, s * (l / 2 - 0.45) + 0.47], [0.6, 8.9, s * (l / 2 - 0.45) - 0.47], [0.02, 9.8, s * (l / 2 - 0.45) - 0.47], [0.02, 9.8, s * (l / 2 - 0.45) + 0.47], lt, CUT); }
    for (let j = 0; j < 4; j++) S.box(-0.18, T + 0.32, -l / 2 + 0.55 + (j * (l - 1.1)) / 3, 0.4, 0.85, 1.05, st, ST, 'b'); for (let j = 0; j < 4; j++) S.box(-0.18, T + 0.8, -l / 2 + 0.55 + (j * (l - 1.1)) / 3, 0.52, 0.14, 1.17, lt, CUT);
    if (i !== 2) for (const z of [-0.75, 0.75]) ogive(S, 0, 5.7, z, 0.8, 2.9, lt, 0x2a3036); if (!i) { for (const z of [-0.9, 0, 0.9]) win(S, 0, 1.9, z, 0.5, 0.95, { cols: 1, rows: 1, trim: lt, surround: 0.12, sill: false }); }
  });
  // Porch between the tower and the parish house, two doors under pointed arches, a parapet; the gable stands behind it.
  const q = k.wall(404.29, -2213.85, 392.09, -2213.5, 5), S = q.draw, L = 12.2, d = 1.5, H = 4.5;
  q.box(d / 2, H / 2 - 0.3, 0, d, H + 0.6, L, st, ST, 'b'); S.box(d / 2, H + 0.05, 0, d + 0.24, 0.26, L + 0.04, lt, CUT, 'k'); S.box(d / 2 + 0.03, 3.9, 0, d + 0.1, 0.16, L, lt, CUT, 'k');
  for (let j = 0; j < 7; j++) S.box(d - 0.25, H + 0.45, -L / 2 + 0.9 + (j * (L - 1.8)) / 6, 0.4, 0.6, 1, st, ST, 'b');
  for (const z of [2.6, -2.9]) {
    ogive(S, d, 0.62, z, 1.7, 2.75, lt, red, M.BOARDS); S.box(d + 0.07, 1.75, z, 0.05, 2.1, 0.05, 0x3a0d0b); for (const y of [1.2, 2.2]) for (const s of [1, -1]) S.box(d + 0.09, y, z + s * 0.45, 0.04, 0.09, 0.66, 0x1d1f21);
    q.stairs(d + 1.75, 0, z, d + 0.75, 0.62, z, 2.4, 0xa9a08e, CUT); q.floor(d, z - 1.2, d + 0.8, z + 1.2, 0.62, 0xa9a08e, CUT, 0.7); for (const s of [1, -1]) { S.box(d + 0.9, 0.55, z + s * 1.42, 1.8, 1.5, 0.42, st, ST, 'b'); S.box(d + 0.9, 1.35, z + s * 1.42, 1.95, 0.14, 0.54, lt, CUT); q.block([[d, z + s * 1.42 - 0.21], [d + 1.8, z + s * 1.42 - 0.21], [d + 1.8, z + s * 1.42 + 0.21], [d, z + s * 1.42 + 0.21]], -0.3, 1.4); }
  }
  S.box(d + 0.2, 2.6, 5.1, 0.35, 0.55, 0.3, 0x24282a); S.box(d + 0.2, 2.6, 5.1, 0.37, 0.36, 0.2, 0xffe3a6, M.LAMP);
  // Notice board of the church, and the gate of the old parish house: 19 flats since 2021, with only the number over the door.
  const h = k.wall(392.1, -2215.33, 379.15, -2215.12, 5), E = h.draw; E.box(0.12, 2.2, -1.2, 0.36, 5, 3.6, lt, CUT, 'kb'); ogive(E, 0.31, 0.3, -1.2, 2.2, 3.5, 0xc9bfa8, 0x1f3a30); E.box(0.38, 1.3, -1.2, 0.08, 2.1, 1.9, 0x54301f, M.BOARDS, 'kb'); E.box(0.43, 1.3, -1.2, 0.05, 2.1, 0.05, 0x24140c); h.board(0.7, 0.36, label('621', '#4a4234', '#b8ad96', { pad: 0.1 }), 0.32, 4.4, -1.2, { px: 90 });
  h.board(1.2, 1.5, (c, W, Hh) => { box(c, 0, 0, W, Hh, '#26356b'); box(c, W * 0.06, Hh * 0.05, W * 0.88, Hh * 0.9, '#f4f1e8'); write(c, "ST. PETER'S", W / 2, Hh * 0.24, W * 0.76, Hh * 0.14, '#26356b', { weight: 700 }); write(c, 'EPISCOPAL', W / 2, Hh * 0.42, W * 0.76, Hh * 0.12, '#26356b'); write(c, 'CHURCH', W / 2, Hh * 0.57, W * 0.76, Hh * 0.12, '#26356b'); write(c, 'ALL ARE WELCOME', W / 2, Hh * 0.8, W * 0.76, Hh * 0.09, '#a8201c'); }, 0.12, 2.2, 3.6, { px: 64 }); E.box(0.05, 2.2, 3.6, 0.1, 1.6, 1.3, 0x26356b);
}

/** The former Wellington Avenue church of 1911, now a Jewish community center, after two drawings of its new owners: a broad brick gable with stepped shoulders, a deep arch with five lancets, two porches, a long tiled roof. */
export function wellington(k: Kit) {
  const p = k.wall(433.8, -1820.9, 415.3, -1820.4), D = p.draw, br = 0x8a6357, dk = 0x6e4c44, lt = 0xc3b7a0, G = 0.3, tile = 0x6a4438;
  const half: XZ[] = [[9.25, 7.9], [8.1, 7.9], [8.1, 9.1], [6.9, 9.1], [6.9, 10.4], [5.6, 10.4], [5.6, 12.1], [4.2, 12.1], [4.2, 11.7], [0, 12.9]];
  const face = (a: XZ, b: XZ) => { // a on the reader's left
    if (a[0] - b[0] < 0.01) return; D.quad([G, -0.6, a[0]], [G, -0.6, b[0]], [G, b[1], b[0]], [G, a[1], a[0]], br, B); D.quad([-0.35, 7, b[0]], [-0.35, 7, a[0]], [-0.35, a[1], a[0]], [-0.35, b[1], b[0]], br, B);
    const m = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; if (Math.abs(a[1] - b[1]) < 0.01) D.box(0, y + 0.1, m, 0.85, 0.24, a[0] - b[0] + 0.12, lt, CUT);
    else { D.quad([0.42, a[1] - 0.1, a[0]], [0.42, b[1] - 0.1, b[0]], [0.42, b[1] + 0.2, b[0]], [0.42, a[1] + 0.2, a[0]], lt, CUT); D.quad([0.42, a[1] + 0.2, a[0]], [0.42, b[1] + 0.2, b[0]], [-0.42, b[1] + 0.2, b[0]], [-0.42, a[1] + 0.2, a[0]], lt, CUT); }
  };
  const all: XZ[] = [...half, ...half.slice(0, -1).reverse().map(([z, y]): XZ => [-z, y])]; for (let i = 0; i + 1 < all.length; i++) face(all[i], all[i + 1]);
  for (const s of [1, -1]) for (const [z, y0, y1] of [[8.1, 7.9, 9.1], [6.9, 9.1, 10.4], [5.6, 10.4, 12.1]]) { const a = [G, y0, s * z], b = [-0.35, y0, s * z], c = [-0.35, y1, s * z], d = [G, y1, s * z]; if (s > 0) D.quad(a, b, c, d, br, B); else D.quad(b, a, d, c, br, B); }
  for (const s of [1, -1]) { const a = [G, -0.6, s * 9.25], b = [-0.35, -0.6, s * 9.25], c = [-0.35, 7.9, s * 9.25], d = [G, 7.9, s * 9.25]; if (s > 0) D.quad(a, b, c, d, br, B); else D.quad(b, a, d, c, br, B); }
  p.bump(-0.35, 0.4, -9.25, 9.25, -0.5, 7.9);
  // The big arch: rings of darker brick, coloured glass in five lancets above a row of five windows.
  const r = 3.05, sp = 6.35, N = 10, arc = (e: number, i: number, x: number) => { const a = (Math.PI * i) / N; return [x, sp + Math.sin(a) * (r + e), Math.cos(a) * (r + e)]; };
  for (const [e0, e1, x, c] of [[0.35, 0.75, 0.5, br], [0, 0.35, 0.42, dk]]) { for (let i = 0; i < N; i++) { D.quad(arc(e0, i, x), arc(e1, i, x), arc(e1, i + 1, x), arc(e0, i + 1, x), c, B); D.quad(arc(e1, i, x), arc(e1, i, G), arc(e1, i + 1, G), arc(e1, i + 1, x), c, B); } for (const s of [1, -1]) D.box(x - 0.06, (2.95 + sp) / 2, s * (r + (e0 + e1) / 2), 0.12, sp - 2.95, e1 - e0, c, B, 'kb'); }
  for (let i = 0; i < N; i++) D.quad([0.33, sp, 0], [0.33, sp, 0], arc(0, i + 1, 0.33), arc(0, i, 0.33), dk, B); D.quad([0.33, 2.95, r], [0.33, 2.95, -r], [0.33, sp, -r], [0.33, sp, r], dk, B);
  for (let i = -2; i <= 2; i++) { const z = i * 1.16, h = [3.45, 3.0, 2.05][Math.abs(i)]; plainArch(D, 0.36, 5.3, z, 0.78, h, br, { glass: [0x7d3b55, 0x35537d, 0x8a5a34][Math.abs(i)] }); win(D, 0.36, 3.2, z, 0.82, 1.65, { cols: 1, rows: 1, frame: 0x3a2b26, trim: br, sill: false, glass: 0x6a4256 }); }
  D.box(0.44, 2.82, 0, 0.5, 0.26, 7.8, lt, CUT, 'k'); for (let i = -2; i <= 2; i++) win(D, G, 0.35, i * 1.35, 0.95, 1.2, { cols: 1, rows: 1, trim: lt });
  p.board(6.4, 0.95, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'CHABAD EAST LAKEVIEW', w / 2, h * 0.27, w * 0.98, h * 0.42, '#e9dfc8', { weight: 700 }); write(c, 'COMMUNITY CENTER', w / 2, h * 0.74, w * 0.74, h * 0.38, '#e9dfc8', { weight: 700 }); }, G + 0.03, 2.16, 0, { px: 60, cut: true });
  // Stone lines on the shoulders and tall slots of pale brick in the piers.
  for (const s of [1, -1]) { D.box(G + 0.05, 6.5, s * 6.75, 0.14, 0.2, 5, lt, CUT, 'k'); for (const [z, y, h] of [[4.9, 8.2, 3], [6.25, 7.4, 2.1], [7.5, 6.9, 1.4]]) { D.box(G + 0.03, y + h / 2, s * z, 0.08, h, 0.42, 0xb58a6c, B, 'k'); D.box(G + 0.06, y - 0.08, s * z, 0.16, 0.16, 0.62, lt, CUT, 'k'); } }
  // Porches: the main one on the right, a lower one on the left.
  for (const [z, w, d, e, t, dw, f] of [[-6.35, 3.5, 1.3, 4.1, 5.05, 1.9, 0.32], [7.1, 2.5, 0.8, 3.3, 4.05, 1.25, 0.32]] as const) {
    const x = G + d, a = z + w / 2, b = z - w / 2; D.box(G + d / 2, e / 2 - 0.3, z, d, e + 0.6, w, br, B, 'kb'); D.quad([x, e, a], [x, e, b], [x, t, z], [x, t, z], br, B); D.quad([x + 0.12, e, a + 0.15], [x + 0.12, t + 0.12, z], [G, t + 0.12, z], [G, e, a + 0.15], lt, CUT); D.quad([x + 0.12, t + 0.12, z], [x + 0.12, e, b - 0.15], [G, e, b - 0.15], [G, t + 0.12, z], lt, CUT);
    for (const [u, v] of [[a + 0.15, z], [z, b - 0.15]]) { const y0 = u === z ? t + 0.12 : e, y1 = v === z ? t + 0.12 : e; D.quad([x + 0.12, y0 - 0.24, u], [x + 0.12, y1 - 0.24, v], [x + 0.12, y1, v], [x + 0.12, y0, u], lt, CUT); }
    plainArch(D, x, f, z, dw, e - f - 0.35, dk, { glass: 0xe0b878, t: 0.38 }); D.box(x + 0.07, f + (e - f - 0.35 - dw / 2) / 2, z, 0.08, e - f - 0.35 - dw / 2, dw, 0x5a3b26, M.BOARDS, 'kb'); D.box(x + 0.13, f + 1, z, 0.04, 2, 0.05, 0x24170f);
    p.block([[0, a], [0, b], [x, b], [x, a]], -0.4, e); /* two low steps: the public walk is close */ p.floor(x, z - dw / 2 - 0.35, x + 0.35, z + dw / 2 + 0.35, f, 0xb5ada0, CUT, f + 0.4); p.stairs(x + 0.75, 0, z, x + 0.33, f, z, dw + 0.7, 0xb5ada0, CUT);
  }
  // The long roof over the nave and its gable at the back.
  const L = -26, e = 7.6, h = 12, w = 8.6; for (const s of [1, -1]) { const a = [-0.3, e, s * w], b = [L, e, s * w], c = [L, h, 0], d = [-0.3, h, 0]; if (s > 0) D.quad(a, b, c, d, tile, M.TILE); else D.quad(b, a, d, c, tile, M.TILE); } D.quad([L, e, -w], [L, e, w], [L, h, 0], [L, h, 0], br, B); D.box(L / 2, h + 0.05, 0, -L, 0.2, 0.35, dk);
}
