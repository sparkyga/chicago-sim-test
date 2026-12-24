import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { fill, opening, pave } from './arches';
import { floods } from './floods';
import { box, railing, SERIF, write, type Kit } from './kit';
import { flat, inset, walls, type XZ } from './roofs';
import { potted } from './trees';

const G = M.GLOSS, B = M.BRICK, CUT = M.CONCRETE, brick = 0xcb9a5e, st = 0xddd0b2, hi = 0xe8dec6, dark = 0x33241d, wood = 0x6d4a34, pale = 0xb28f72, copper = 0x2f4a42, patina = 0x7fa694;
/** Under the eaves; the top of the stone foot; the floor of the loggia. */
const H = 11.0, FOOT = 2.5, LOGE = 4.6;

/** Eaves on a wall `l` long that faces +x: a dark soffit and a thin edge of copper with a chain of small arches in it. `a` and `b` are how far they run past the ends. */
function eaves(S: Shape, l: number, a: number, b: number, y: number, d = 0.68) {
  const m = (a - b) / 2, w = l + a + b; S.box(d / 2, y + 0.05, m, d, 0.1, w, dark, 0, 'k'); S.box(d / 2 + 0.02, y + 0.25, m, d + 0.04, 0.3, w, copper, 0, 'k'); S.box(d / 2 + 0.05, y + 0.42, m, d + 0.12, 0.05, w, patina, 0, 'k');
  const n = Math.max(1, Math.round(w / 0.26)); for (let i = 0; i < n; i++) { const z = m - w / 2 + (w * (i + 0.5)) / n; S.box(d + 0.045, y + 0.3, z, 0.03, 0.1, 0.13, patina, 0, 'k'); S.box(d + 0.045, y + 0.17, z + 0.065, 0.03, 0.09, 0.05, 0x5f8576, 0, 'k'); }
}

/** The Charnley house of 1892: long thin yellow bricks over a foot of plain stone, windows cut in without a frame, and above the door, between two wings that stand forward, a wooden loggia. Measured from a photo of the Astor Street side. */
export function charnley(k: Kit) {
  const p = k.at(1863.9, 1369.8, 0.19 - Math.PI, 5.25), D = p.draw, R = ([[1858.1, 1360.3], [1861.7, 1380], [1863.7, 1380.9], [1870, 1379.1], [1866, 1358.8]] as XZ[]).map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
  const [a, c] = R, t = Math.atan2(-(c[0] - a[0]), -(c[1] - a[1])), mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2, q = (u: number, v: number): XZ => [mx + Math.cos(t) * u + Math.sin(t) * v, mz - Math.sin(t) * u + Math.cos(t) * v], N = 3.75, S0 = -3.5, back = -1.35, L = Math.hypot(c[0] - a[0], c[1] - a[1]) / 2;
  // Above the ground floor the middle steps back between the wings.
  const U: XZ[] = [a, q(0, N), q(back, N), q(back, S0), q(0, S0), ...R.slice(1)];
  walls(D, R, -0.6, LOGE, brick, B); walls(D, U, LOGE, H + 0.1, brick, B); flat(D, U, H + 0.4, 0x77766f); p.block(R, -0.6, LOGE); p.block(U, LOGE, H + 0.4); p.block(inset(R, -0.15), -0.6, FOOT);
  R.forEach((s, i) => { const r = R[(i + 1) % R.length], l = Math.hypot(r[0] - s[0], r[1] - s[1]); p.frame((s[0] + r[0]) / 2, 0, (s[1] + r[1]) / 2, Math.atan2(-(r[0] - s[0]), -(r[1] - s[1]))); D.box(0.07, FOOT / 2 - 0.3, 0, 0.14, FOOT + 0.6, l + 0.14, st, CUT, 'kb'); D.box(0.1, FOOT, 0, 0.2, 0.08, l + 0.2, hi, 0, 'k'); });
  U.forEach((s, i) => {
    const r = U[(i + 1) % U.length], l = Math.hypot(r[0] - s[0], r[1] - s[1]), T = p.draw; p.frame((s[0] + r[0]) / 2, 0, (s[1] + r[1]) / 2, Math.atan2(-(r[0] - s[0]), -(r[1] - s[1]))); eaves(T, l, i === 3 || i === 2 || i === 4 ? 0 : 0.68, i === 1 || i === 2 ? 0 : 0.68, H); T.box(0.05, 9.42, 0, 0.1, 0.16, l + 0.1, hi, 0, 'k'); T.box(0.03, H - 0.12, 0, 0.06, 0.2, l + 0.06, hi, 0, 'k');
    if (i < 6 || l < 3) return; const n = Math.round(l / 3.8); for (let j = 0; j < n; j++) for (const [y, h] of [[0.5, 0.9], [2.6, 1.7], [6.2, 1.8], [9.5, 0.95]]) opening(T, y < 2 ? 0.14 : 0, y, -l / 2 + (l * (j + 0.5)) / n, 1.05, h, { frame: dark, ny: 1, on: (i + j) % 3 === 0 && y > 2 && y < 7 });
  });
  p.frame(mx, 0, mz, t);
  /** Window without a surround, set deep: a dark reveal, a brown frame, one bar. */
  const cut = (y: number, z: number, w: number, h: number, nx: number, on = false, x = 0) => { D.box(x + 0.01, y + h / 2, z, 0.02, h + 0.06, w + 0.06, 0x1f1712, 0, 'k'); opening(D, x + 0.005, y, z, w - 0.06, h - 0.04, { frame: wood, ny: 1, nx, on, glass: 0x2b3538 }); };
  // The left wing, four small windows with iron flowers in the foot.
  cut(2.58, 6.2, 1.65, 1.62, 1, true); cut(6.2, 6.2, 1.65, 1.8, 1); for (const z of [7.0, 6.1, 5.2]) cut(9.52, z, 0.72, 1.0, 1, z < 6);
  for (const z of [8.15, 6.85, 5.6, 4.4]) { D.box(0.15, 0.95, z, 0.02, 0.95, 0.78, 0x15110f, 0, 'k'); for (const e of [-0.3, -0.1, 0.1, 0.3]) D.box(0.17, 0.95, z + e, 0.03, 0.9, 0.025, 0x2a2724, 0, 'k'); const n = 10; for (const r of [0.13, 0.25]) for (let i = 0; i < n; i++) { const b = (i / n) * 6.2832, e = ((i + 1) / n) * 6.2832; D.beam([0.185, 1.0 + Math.sin(b) * r, z + Math.cos(b) * r], [0.185, 1.0 + Math.sin(e) * r, z + Math.cos(e) * r], 0.025, 0x3a3632); } }
  // The right wing.
  cut(2.58, -6.9, 0.95, 1.6, 1); cut(6.2, -6.9, 0.9, 1.7, 1, true); cut(9.52, -6.3, 0.7, 0.8, 1);
  // The middle: smooth stone up to the loggia, two leaded windows, the door in a slab of its own with plants on both sides.
  const w = N - S0, m = (N + S0) / 2; D.box(0.16, 1.85, m, 0.32, 4.9, w, st, CUT, 'kb'); for (const s of [1, -1]) { const z = m + s * 2.42; D.box(0.33, 3.14, z, 0.03, 1.36, 1.9, 0xc9bb9b, 0, 'k'); D.box(0.345, 3.14, z, 0.02, 1.2, 1.74, wood, 0, 'k'); for (const e of [0.43, -0.43]) { D.box(0.355, 3.14, z + e, 0.02, 1.06, 0.76, s > 0 ? 0x4b4a3c : 0x3a4442, s > 0 ? M.WINDOW : G, 'k'); for (let i = 1; i < 6; i++) D.box(0.368, 2.61 + i * 0.177, z + e, 0.01, 0.02, 0.76, 0x1d1b18, 0, 'k'); for (let i = 1; i < 5; i++) D.box(0.368, 3.14, z + e - 0.38 + i * 0.152, 0.01, 1.06, 0.02, 0x1d1b18, 0, 'k'); } D.box(0.33, 0.85, m + s * 2.15, 0.02, 0.62, 0.26, 0x1f1712, 0, 'k'); }
  D.box(0.4, 1.85, m, 0.2, 4.2, 2.75, hi, CUT, 'kb'); D.box(0.51, 1.55, m, 0.03, 2.9, 1.12, 0xb9ab8a, 0, 'k'); D.box(0.53, 1.5, m, 0.03, 2.5, 0.92, 0x9a5a30, M.BOARDS, 'k'); D.box(0.55, 1.75, m, 0.02, 1.55, 0.5, 0x3c3a30, M.WINDOW, 'k'); fill(D, 0.565, 1.35, m, 0.17, 0.62, 0x7a4a2a, 0, 8); D.box(0.57, 1.25, m - 0.36, 0.05, 0.28, 0.05, 0xc9a24a, G);
  for (const s of [1, -1]) p.board(0.42, 0.34, (g, W, h) => { box(g, 0, 0, W, h, '#6f5a34'); write(g, s > 0 ? 'ADLER & SULLIVAN' : 'CHARNLEY-PERSKY', W / 2, h * 0.34, W * 0.88, h * 0.2, '#ead9a8', { font: SERIF, weight: 700 }); write(g, s > 0 ? '1892' : 'HOUSE', W / 2, h * 0.68, W * 0.5, h * 0.24, '#ead9a8', { font: SERIF, weight: 700 }); }, ...((e: XZ): [number, number, number] => [e[0], 1.55, e[1]])(q(0.52, m + s * 0.98)), { a: t, px: 230 });
  for (const s of [1, -1]) { const z = m + s * 1.55; D.box(0.95, 0.3, z, 0.95, 0.85, 0.95, st, CUT, 'b'); D.box(0.95, 0.74, z, 1.05, 0.08, 1.05, hi, 0); for (let i = 0; i < 9; i++) D.ball(0.95 + Math.cos(i * 2.4) * 0.28, 0.95 + (i % 3) * 0.13, z + Math.sin(i * 2.4) * 0.28, 0.23, 0.2, 0.23, 7, i % 3 ? 0x7f9a55 : 0xb9b27a, M.FOLIAGE); } for (const [e, h] of [[1.25, 0.12], [0.9, 0.24]]) D.box(0.5 + e / 2, h / 2 - 0.1, m, e, h + 0.2, 1.9, st, CUT, 'kb');

  // The loggia: beam ends, a parapet of sawn boards, eight slim columns, a roof with the same edge as the big one.
  const X = 0.95, W = w + 0.5; for (let i = 0; i < 9; i++) D.box(X / 2 + 0.1, 4.32, m - w / 2 + 0.3 + (i * (w - 0.6)) / 8, X + 0.35, 0.22, 0.2, pale, M.BOARDS); D.box((X + back) / 2, 4.55, m, X - back, 0.22, W, wood, M.BOARDS);
  D.box(X - 0.02, 5.2, m, 0.16, 1.1, W, pale, M.BOARDS); D.box(X, 5.78, m, 0.3, 0.1, W + 0.16, wood); D.box(X + 0.07, 4.78, m, 0.05, 0.12, W, wood, 0, 'k'); for (let i = 0; i < 21; i++) { const z = m - W / 2 + (W * (i + 0.5)) / 21; D.box(X + 0.065, 5.22, z, 0.02, 0.5, 0.16, 0x9a785c, 0, 'k'); D.disc(X + 0.08, 5.22, z, 0.055, 8, 0x7a5a42); }
  for (const s of [1, -1]) { D.box(X / 2, 5.2, m + s * (W / 2 - 0.06), X, 1.1, 0.12, pale, M.BOARDS); D.box(X / 2, 5.78, m + s * (W / 2 - 0.06), X, 0.1, 0.28, wood); }
  for (let i = 0; i < 8; i++) { const z = m - W / 2 + 0.2 + (i * (W - 0.4)) / 7; D.cyl(X, z, 5.8, 7.32, 0.12, 0.09, 10, 0xc2a48c); D.box(X, 7.36, z, 0.3, 0.09, 0.3, 0xc2a48c); D.beam([X, 7.55, z], [back, 7.55, z], 0.12, wood); } D.box(X, 7.55, m, 0.24, 0.3, W + 0.1, pale, M.BOARDS); D.box((X + back) / 2, 7.74, m, X - back + 0.1, 0.08, W + 0.3, wood);
  D.quad([X + 0.6, 8.2, m + W / 2 + 0.5], [X + 0.6, 8.2, m - W / 2 - 0.5], [back, 8.5, m - W / 2 - 0.5], [back, 8.5, m + W / 2 + 0.5], 0x4a5450); p.frame(...((e: XZ): [number, number, number] => [e[0], 0, e[1]])(q(X - 0.08, m)), t); eaves(D, W, 0.5, 0.5, 7.75); for (const s of [1, -1]) { p.frame(...((e: XZ): [number, number, number] => [e[0], 0, e[1]])(q(X / 2 - 0.05, m + s * (W / 2 - 0.1))), t - (s * Math.PI) / 2); eaves(D, X + 0.1, 0.1, 0.1, 7.75, 0.58); }
  p.frame(...((e: XZ): [number, number, number] => [e[0], 0, e[1]])(q(back, m)), t); D.box(0.02, 6.6, 0, 0.04, 1.75, w - 0.4, 0x5a3d2c, B, 'k'); for (const z of [-2.3, 0, 2.3]) opening(D, 0.04, 5.0, z, 1.3, 2.3, { frame: dark, ny: 1, nx: 2, on: z === 0 }); p.frame();
  p.block([q(0, S0 - 0.25), q(X + 0.1, S0 - 0.25), q(X + 0.1, N + 0.25), q(0, N + 0.25)], 4.35, 8.4); p.block([q(0, S0), q(0.36, S0), q(0.36, N), q(0, N)], -0.5, LOGE); for (const s of [1, -1]) p.block([q(0.48, m + s * 1.55 - 0.48), q(1.43, m + s * 1.55 - 0.48), q(1.43, m + s * 1.55 + 0.48), q(0.48, m + s * 1.55 + 0.48)], -0.4, 0.8);
  // A patch of leaves behind a low iron fence, where the street tree stands.
  const g = ([[2.35, 9.0], [4.1, 9.0], [4.1, 4.3], [2.35, 4.3]] as XZ[]).map(([u, v]) => q(u, v)); railing(p, g, 0.72, 0x1d1f20, true); for (let i = 0; i < 26; i++) { const [x, z] = q(2.6 + ((i * 7) % 10) * 0.135, 4.6 + i * 0.165); D.ball(x, p.under(x, z) + 0.08, z, 0.22, 0.12, 0.22, 6, potted([0xc9a93a, 0x6f8f45, 0x6f8f45])[i % 3], M.FOLIAGE); }
  floods(k, p, [{ x: q(0.75, m)[0], z: q(0.75, m)[1], y: 1.9, w: 3.4, h: 4.2, a: t, round: true, c: 0x6a5030 }, { x: q(1.05, m)[0], z: q(1.05, m)[1], y: 6.6, w: 9, h: 3, a: t, round: true, c: 0x4a3520 }]);
  pave(k, ([[2.3, L], [0.05, L], [0.05, -L], [2.3, -L]] as XZ[]).map(([u, v]): XZ => { const [x, z] = q(u, v), [X, , Z] = p.world(x, 0, z); return [X, Z]; }), 0xcfc7b6);
}
