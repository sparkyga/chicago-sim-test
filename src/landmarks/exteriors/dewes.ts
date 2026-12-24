import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { body, Clay, curls, face, type V } from './clay';
import { arch, dentils, pane } from './facades';
import { edges } from './houses';
import type { Kit, Place } from './kit';
import { flat, inset, type XZ } from './roofs';

// The house of the brewer Francis Dewes, Cudell and Hercz 1896, after photos in colour and those of the historic buildings survey. The outline is the measured one: a pavilion
// on the corner, a bay and a domed tower along Hampden Court, and the way in from Wrightwood Avenue between two figures who carry the balcony.
const G = M.GLOSS, CUT = M.CONCRETE, WALL = 0xe0dcd0, PALE = 0xefebe0, ROUGH = 0xcbc6b8, LINE = 0xb9b3a4, SLATE = 0x5d646b, COPPER = 0x86a896, SASH = 0x86a39a, IRON = 0x202325, GLASS = 0x33404a, STONE = 0xf2eee3;
/** Main floor, upper floor, underside and top of the cornice, top of the steep roof; all above the lawn. */
const B = 2.0, S = 6.35, C = 10.75, H = 11.5, TOP = 14.7;

/** Leaves and scrolls in relief: `w` wide, `h` high, a shell or a shield in the middle. */
function carved(D: Shape, x: number, y: number, z: number, w: number, h: number) {
  D.ball(x + 0.03, y, z, 0.08, h * 0.42, w * 0.14, 8, STONE); for (const s of [1, -1]) { D.tube([[x + 0.03, y + h * 0.1, z + s * w * 0.12], [x + 0.06, y + h * 0.38, z + s * w * 0.27], [x + 0.03, y + h * 0.05, z + s * w * 0.42], [x + 0.02, y - h * 0.2, z + s * w * 0.32]], [0.05, 0.06, 0.05, 0.03], 5, STONE); D.ball(x + 0.02, y - h * 0.18, z + s * w * 0.18, 0.06, h * 0.16, w * 0.07, 6, STONE); D.ball(x + 0.03, y + h * 0.05, z + s * w * 0.46, 0.05, 0.07, 0.07, 6, STONE); }
}
/** Low window of the cellar behind bars. */
function cellar(D: Shape, z: number, w = 1.15) { D.box(0.27, 0.95, z, 0.03, 0.74, w, 0x23282b, 0, 'k'); arch(D, 0.2, 0.33, 1.2, z, w * 0.48, 0.13, PALE, 0.62, CUT, 7); for (let i = 1; i < 6; i++) D.box(0.31, 0.95, z - w / 2 + (w * i) / 6, 0.03, 0.72, 0.035, IRON, 0, 'k'); }
/** Main floor: straight, a cross bar high up, a carved panel above. */
function low(D: Shape, z: number, w: number, on: boolean) {
  const y = B + 0.72, h = 2.45; D.box(0.1, y + h / 2, z, 0.12, h + 0.2, w + 0.44, PALE, CUT, 'k'); D.box(0.17, y + h / 2, z, 0.03, h, w, GLASS, on ? M.WINDOW : M.GLASS, 'ktb'); D.box(0.2, y + h * 0.72, z, 0.05, 0.12, w, SASH, 0, 'k'); D.box(0.2, y + h * 0.36, z, 0.04, 0.07, w, SASH, 0, 'k'); for (const s of [1, -1]) D.box(0.2, y + h / 2, z + s * (w / 2 - 0.05), 0.05, h, 0.1, SASH, 0, 'ktb');
  D.box(0.22, y - 0.16, z, 0.3, 0.16, w + 0.66, PALE, 0, 'k'); D.box(0.1, y + h + 0.52, z, 0.1, 0.72, w + 0.36, ROUGH, 0, 'k'); carved(D, 0.15, y + h + 0.52, z, w + 0.3, 0.62);
}
/** Upper floor: round arch, a crown of leaves on it, a small iron balcony. */
function high(D: Shape, z: number, w: number, on: boolean, iron = true) {
  const y = S + 0.62, r = w / 2, a = y + 2.35; pane(D, 0.12, a, z, r, 2.35, GLASS, on ? M.WINDOW : M.GLASS, 9); arch(D, 0.05, 0.2, a, z, r, 0.2, PALE, 2.35, CUT, 9); D.box(0.16, a - 0.1, z, 0.05, 0.1, w, SASH, 0, 'k'); D.box(0.16, (y + a) / 2, z, 0.05, a - y, 0.07, SASH, 0, 'ktb'); D.box(0.2, y - 0.12, z, 0.34, 0.16, w + 0.6, PALE, 0, 'k');
  D.box(0.28, a + r + 0.5, z, 0.46, 0.14, w + 0.75, PALE, 0, 'k'); carved(D, 0.2, a + r + 0.28, z, w + 0.7, 0.5); D.ball(0.3, a + r + 0.68, z, 0.13, 0.2, 0.26, 7, STONE); for (const s of [1, -1]) D.box(0.16, a + 0.1, z + s * (r + 0.36), 0.2, 0.9, 0.16, PALE, 0, 'k');
  if (iron) grate(D, 0.26, y - 0.04, z, w + 0.5, 0.78);
}
/** Iron panel of scrolls. */
function grate(D: Shape, x: number, y: number, z: number, w: number, h: number) { for (const e of [0.04, h]) D.box(x, y + e, z, 0.05, 0.05, w, IRON); const n = Math.max(2, Math.round(w / 0.36)); for (let i = 0; i <= n; i++) D.box(x, y + h / 2, z - w / 2 + (w * i) / n, 0.035, h, 0.035, IRON, 0, 'tb'); for (let i = 0; i < n; i++) { const c = z - w / 2 + (w * (i + 0.5)) / n, r = Math.min(w / n, h) * 0.36; for (const [m, q] of [[0.3, 1], [0.68, -1]]) for (let e = 0; e < 6; e++) { const a = (e * Math.PI) / 3.6 * q, b = ((e + 1) * Math.PI) / 3.6 * q; D.beam([x, y + h * m + Math.sin(a) * r, c + Math.cos(a) * r], [x, y + h * m + Math.sin(b) * r, c + Math.cos(b) * r], 0.028, IRON); } } }
/** Oval window in the steep roof, in a frame of stone. */
function ox(D: Shape, x: number, y: number, z: number, on: boolean, s = 1) {
  const N = 14, q = (r: number, X: number, i: number) => [X, y + Math.sin((i / N) * Math.PI * 2) * 0.78 * r * s, z + Math.cos((i / N) * Math.PI * 2) * 0.58 * r * s];
  D.box(x - 0.55, y - 0.05, z, 1.1, 1.75 * s, 1.36 * s, PALE, CUT, 'k'); D.tube(Array.from({ length: N + 1 }, (_, i) => q(1, x + 0.03, i)), Array(N + 1).fill(0.17 * s), 6, STONE, 0, false); for (let i = 0; i < N; i++) D.quad([x + 0.02, y, z], [x + 0.02, y, z], q(0.95, x + 0.02, i + 1), q(0.95, x + 0.02, i), GLASS, on ? M.WINDOW : M.GLASS);
  D.box(x + 0.05, y, z, 0.03, 1.4 * s, 0.05, SASH, 0, 'k'); D.box(x + 0.05, y, z, 0.03, 0.05, 1.05 * s, SASH, 0, 'k'); carved(D, x + 0.08, y + 1.0 * s, z, 1.2 * s, 0.42); for (const e of [1, -1]) D.tube([[x + 0.02, y + 0.5 * s, z + e * 0.74 * s], [x + 0.06, y - 0.3 * s, z + e * 0.86 * s], [x + 0.03, y - 0.82 * s, z + e * 0.6 * s]], [0.07, 0.11, 0.06], 6, STONE);
}
/** Joints between the blocks of the main floor. */
const joints = (D: Shape, l: number) => { for (let h = B + 0.62; h < S - 0.3; h += 0.56) D.box(0.064, h, 0, 0.012, 0.045, l, LINE, 0, 'k'); };

export function dewes(k: Kit) {
  const y = k.ground(695, -1163.5);
  const R: XZ[] = [[691.25, -1159.99], [699.47, -1140.56], [713.24, -1146.4], [711.73, -1149.92], [710.21, -1149.32], [708.27, -1153.9], [708.73, -1155.43], [707.98, -1157.26], [706.47, -1157.58], [704.67, -1162.01], [705.6, -1164.6], [701.65, -1166.31], [701.03, -1164.18]];
  edges(k, R, y, (p, l, i) => {
    const D = p.draw, E = l + 0.04, front = i > 1;
    D.box(0.1, B / 2 - 0.4, 0, 0.32, B + 0.8, E + 0.24, ROUGH, M.STONE, 'kb'); D.box(0.2, 0.28, 0, 0.3, 0.7, E + 0.4, ROUGH, CUT, 'kb'); D.box(0, (B + C) / 2, 0, 0.12, C - B, E, front ? WALL : 0xcfc6b4, front ? CUT : M.BRICK, 'kbt');
    D.box(0.17, B + 0.02, 0, 0.42, 0.22, E + 0.34, PALE, 0, 'k'); D.box(0.12, S - 0.32, 0, 0.26, 0.26, E + 0.2, PALE, CUT, 'k'); D.box(0.22, S - 0.1, 0, 0.5, 0.18, E + 0.44, PALE, 0, 'k'); if (front) joints(D, E);
    D.box(0.12, C + 0.12, 0, 0.24, 0.3, E + 0.18, PALE, CUT, 'k'); if (l > 1.4) dentils(D, 0.32, C + 0.36, -l / 2, l / 2, PALE, 0.62, 0.3); D.box(0.3, H - 0.24, 0, 0.72, 0.2, E + 0.7, PALE, 0, 'k'); D.box(0.42, H - 0.06, 0, 0.96, 0.18, E + 0.94, STONE, 0, 'k');
    if (i === 0) return;
    const on = i % 3 === 0;
    if (i === 1) { for (const z of [-4.6, -1.5, 1.6, 4.7]) { low(D, z, 1.1, z > 4); high(D, z, 1.0, z < -4, false); cellar(D, z, 0.9); } }
    else if (i === 2) { cellar(D, 0); low(D, 0, 1.2, true); high(D, 0, 1.15, false); }
    else if (i === 4) { cellar(D, 0.6); low(D, 0.5, 1.2, false); high(D, 0.5, 1.15, true); D.box(0.09, S + 2.2, -1.65, 0.05, 0.75, 0.75, PALE, 0, 'k'); }
    else if (i === 8) { cellar(D, 0.1); low(D, 0.1, 1.25, true); high(D, 0.1, 1.15, false); D.box(0.09, S + 2.2, 1.7, 0.05, 0.7, 0.7, PALE, 0, 'k'); }
    else if (i === 6) { D.box(0.2, 0.95, 0, 0.1, 1.5, 1.2, PALE, CUT, 'k'); D.box(0.28, 0.9, 0, 0.03, 1.36, 0.9, 0x23282b, 0, 'k'); for (const z of [-0.3, -0.1, 0.1, 0.3]) D.box(0.31, 0.9, z, 0.03, 1.36, 0.04, IRON, 0, 'k'); low(D, 0, 1.1, false); high(D, 0, 1.0, true); }
    else if (i === 5 || i === 7) { low(D, 0, 0.82, i === 7); D.box(0.12, S + 1.9, 0, 0.12, 2.7, 1.1, PALE, CUT, 'k'); D.box(0.19, S + 1.85, 0, 0.03, 2.4, 0.78, GLASS, i === 5 ? M.WINDOW : M.GLASS, 'k'); D.box(0.22, S + 2.3, 0, 0.04, 0.08, 0.78, SASH, 0, 'k'); D.box(0.2, S + 3.4, 0, 0.36, 0.14, 1.3, PALE, 0, 'k'); }
    else if (i === 9) { low(D, 0, 0.9, on); high(D, 0, 0.85, false, false); }
    else if (i === 10) { // the corner pavilion: the largest window of the house and a shell above it
      cellar(D, 0, 1.5); D.box(0.12, B + 1.95, 0, 0.14, 2.7, 2.3, PALE, CUT, 'k'); pane(D, 0.2, B + 2.65, 0, 0.92, 1.95, GLASS, M.WINDOW, 9); arch(D, 0.1, 0.3, B + 2.65, 0, 0.92, 0.2, PALE, 1.95, CUT, 9); D.box(0.24, B + 2.55, 0, 0.05, 0.1, 1.84, SASH, 0, 'k'); D.box(0.24, B + 1.6, 0, 0.05, 1.9, 0.08, SASH, 0, 'k'); D.box(0.24, B + 0.6, 0, 0.36, 0.18, 2.5, PALE, 0, 'k');
      for (let e = 0; e < 7; e++) { const a = (Math.PI * (e + 0.5)) / 7; D.tube([[0.14, B + 3.72, 0], [0.24, B + 3.72 + Math.sin(a) * 0.42, Math.cos(a) * 0.62]], [0.04, 0.11], 5, STONE); } high(D, 0, 1.35, true); for (const s of [1, -1]) { D.box(0.09, S + 2.2, s * 1.62, 0.18, 4.2, 0.5, WALL, CUT, 'k'); carved(D, 0.2, C - 0.62, s * 1.62, 0.62, 0.9); }
    } else if (i === 12) for (const z of [3.95, -3.95]) { cellar(D, z); low(D, z, 1.25, z > 0); high(D, z, 1.1, z < 0); }
  });

  // Steep slate roof, laid in a pattern, with a roll of copper along its upper edge.
  const q = k.at(701, -1153, 0, y), D0 = q.draw, L = R.map(([a, b]): XZ => [a - 701, b + 1153]); q.block(L, -1, H); const foot = inset(L, 0.05), mid = inset(L, 0.5), top = inset(L, 0.82);
  L.forEach((_, i) => { const n = (i + 1) % L.length, v = (r: XZ[], j: number, h: number) => [r[j][0], h, r[j][1]]; D0.quad(v(foot, i, H), v(foot, n, H), v(mid, n, H + 1.7), v(mid, i, H + 1.7), SLATE, M.SHINGLE); D0.quad(v(mid, i, H + 1.7), v(mid, n, H + 1.7), v(top, n, TOP), v(top, i, TOP), SLATE, M.SHINGLE); D0.beam(v(top, i, TOP + 0.05), v(top, n, TOP + 0.05), 0.24, COPPER, G); D0.beam(v(mid, i, H + 1.66), v(mid, n, H + 1.66), 0.07, 0x7a8289); });
  flat(D0, top, TOP, 0x8d8f8c); q.block(top, H, TOP);
  edges(k, R, y, (p, _l, i) => { const D = p.draw; if (i === 4) ox(D, -0.25, H + 1.55, 0.4, true, 0.9); if (i === 8) ox(D, -0.25, H + 1.55, 0.1, false, 0.95); if (i === 10) ox(D, -0.2, H + 1.65, 0, true, 1.1); if (i === 12) for (const z of [3.9, -3.9]) ox(D, -0.25, H + 1.6, z, z > 0); if (i === 6) { D.box(-0.3, H + 0.95, 0, 0.6, 1.9, 1.7, PALE, CUT, 'kb'); arch(D, -0.1, 0.24, H + 1.6, 0, 0.55, 0.3, PALE, 0.9, CUT, 9); carved(D, 0.06, H + 1.2, 0, 1.3, 1.1); D.ball(0.1, H + 2.45, 0, 0.15, 0.2, 0.3, 7, STONE); } });

  // The tower in the south, a floor higher, under a bell of copper.
  { const t = k.wall(713.24, -1146.4, 711.73, -1149.92, y), D = t.draw, w = 3.9, c = -1.95, up = 14.35; for (const [a, dx, dz] of [[0, 0, 0], [Math.PI / 2, c, -w / 2], [-Math.PI / 2, c, w / 2], [Math.PI, -w, 0]]) { t.frame(dx, 0, dz, a); D.box(-0.02, (H + up) / 2 - 0.2, 0, 0.12, up - H + 0.4, w, WALL, CUT, 'kb'); D.box(0.1, up - 0.35, 0, 0.3, 0.26, w + 0.3, PALE, CUT, 'k'); D.box(0.22, up, 0, 0.6, 0.26, w + 0.7, STONE, 0, 'k'); ox(D, 0.05, H + 1.35, 0, a === 0, 0.82); } t.frame();
    t.block([[0.1, w / 2], [0.1, -w / 2], [-w, -w / 2], [-w, w / 2]], H, up); D.box(c, up + 0.16, 0, w + 0.3, 0.14, w + 0.3, PALE); const prof: [number, number][] = [[1.98, 0.2], [1.95, 0.55], [1.78, 1.05], [1.38, 1.55], [0.82, 1.92], [0.42, 2.1], [0.36, 2.35]]; for (let i = 0; i + 1 < prof.length; i++) D.cyl(c, 0, up + prof[i][1], up + prof[i + 1][1], prof[i][0], prof[i + 1][0], 12, i % 2 ? COPPER : 0x7d9f8d, G, false); D.ball(c, up + 2.62, 0, 0.34, 0.3, 0.34, 9, COPPER, G); D.cyl(c, 0, up + 2.85, up + 3.7, 0.1, 0.02, 7, COPPER, G, false); t.block([[c + 1.6, 1.6], [c + 1.6, -1.6], [c - 1.6, -1.6], [c - 1.6, 1.6]], up, up + 1.7); }

  door(k, y);
}

/** The way in: nine steps between iron railings, a man and a woman of stone, their balcony, and the great window with a shell above it. */
function door(k: Kit, y: number) {
  const d = k.wall(701.03, -1164.18, 691.25, -1159.99, y), D = d.draw;
  for (const s of [1, -1]) { D.box(0.22, (B + C) / 2, s * 2.55, 0.44, C - B, 0.62, WALL, CUT, 'k'); for (let h = B + 0.62; h < S - 0.3; h += 0.56) D.box(0.45, h, s * 2.55, 0.03, 0.05, 0.62, LINE, 0, 'k'); carved(D, 0.46, C - 0.75, s * 2.55, 0.62, 1.2); D.box(0.3, S - 0.1, s * 2.55, 0.62, 0.2, 0.86, PALE, 0, 'k'); } D.box(0.1, B + 2.1, 0, 0.2, 4.2, 4.5, WALL, CUT, 'k');
  pane(D, 0.21, B + 2.55, 0, 0.92, 2.55, 0x2f1f17, 0, 10); arch(D, 0.12, 0.36, B + 2.55, 0, 0.92, 0.3, PALE, 2.55, CUT, 10); for (const s of [1, -1]) { D.box(0.25, B + 1.2, s * 0.44, 0.05, 2.3, 0.78, 0x5a3b27, M.BOARDS, 'k'); D.box(0.29, B + 1.55, s * 0.44, 0.03, 1.15, 0.46, GLASS, M.WINDOW, 'k'); D.box(0.31, B + 1.1, s * 0.12, 0.05, 0.3, 0.05, 0xc9a85a, G); } D.box(0.27, B + 2.5, 0, 0.06, 0.14, 1.8, 0x5a3b27); D.box(0.25, B + 2.95, 0, 0.03, 0.62, 1.1, GLASS, M.WINDOW, 'k'); carved(D, 0.3, B + 3.72, 0, 1.6, 0.6);
  // Steps, landing, blocks for the figures.
  const g = d.under(4.9, 0) + 0.02; d.box(0.95, B / 2 - 0.35, 0, 1.9, B + 0.7, 2.9, ROUGH, M.STONE, 'kb'); D.box(0.95, B + 0.01, 0, 2.0, 0.04, 2.9, PALE, CUT, 'k'); d.stairs(4.75, g, 0, 1.9, B, 0, 2.5, PALE, CUT); D.quad([1.9, -0.6, 1.3], [4.7, -0.6, 1.3], [4.7, g + 0.1, 1.3], [1.9, B, 1.3], ROUGH, M.STONE, true); D.quad([4.7, -0.6, -1.3], [1.9, -0.6, -1.3], [1.9, B, -1.3], [4.7, g + 0.1, -1.3], ROUGH, M.STONE, true);
  for (const s of [1, -1]) {
    d.box(1.05, B / 2 - 0.3, s * 1.98, 1.25, B + 0.6, 1.06, ROUGH, M.STONE, 'b'); D.box(1.05, B + 0.06, s * 1.98, 1.36, 0.16, 1.16, PALE); d.box(1.05, B + 0.62, s * 1.98, 0.92, 1.0, 0.84, PALE, CUT, 'b'); D.box(1.05, B + 1.14, s * 1.98, 1.04, 0.12, 0.96, STONE); carved(D, 1.5, B + 0.6, s * 1.98, 0.7, 0.6);
    // Railing with a net of scrolls, and a post with a bowl at the foot.
    const a = [2.0, B, s * 1.18], b = [4.75, g, s * 1.18], at = (t: number, h: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2]]; D.beam(at(0, 0.95), at(1, 0.95), 0.07, IRON); D.beam(at(0, 0.12), at(1, 0.12), 0.05, IRON); for (let i = 0; i < 9; i++) { D.beam(at(i / 9, 0.12), at((i + 1) / 9, 0.95), 0.03, IRON); D.beam(at((i + 1) / 9, 0.12), at(i / 9, 0.95), 0.03, IRON); if (i % 3 === 0) D.beam(at(i / 9, 0), at(i / 9, 0.95), 0.05, IRON); } d.fence(a[0], a[2], b[0], b[2], g - 0.2, B + 1);
    d.box(5.05, g + 0.6, s * 1.4, 0.62, 1.5, 0.62, PALE, CUT, 'b'); D.box(5.05, g + 1.4, s * 1.4, 0.78, 0.14, 0.78, STONE); D.cyl(5.05, s * 1.4, g + 1.47, g + 1.62, 0.16, 0.2, 9, STONE); D.cyl(5.05, s * 1.4, g + 1.62, g + 1.88, 0.24, 0.5, 11, STONE, CUT); D.cyl(5.05, s * 1.4, g + 1.88, g + 1.95, 0.52, 0.5, 11, STONE); D.ball(5.05, g + 1.98, s * 1.4, 0.4, 0.14, 0.4, 7, 0x6f8f4a, M.IVY);
  }
  D.ball(1.0, S - 1.0, 0, 0.17, 0.19, 0.17, 10, 0xfdf3dc, M.LAMP); D.beam([1.0, S - 0.8, 0], [1.0, S - 0.35, 0], 0.03, IRON);
  // Balcony, bellied, with urns on two posts.
  const N = 14, r = (i: number, m: number, h: number) => { const a = Math.PI * (i / N - 0.5); return [0.2 + Math.cos(a) * 1.75 * m, h, -Math.sin(a) * 2.75 * m]; }; const y0 = S - 0.3, y1 = S + 0.05;
  d.block(Array.from({ length: N + 1 }, (_, i): XZ => { const v = r(i, 1, 0); return [v[0], v[2]]; }), y0, y1);
  for (let i = 0; i < N; i++) { D.quad([0.2, y1, 0], [0.2, y1, 0], r(i, 1.03, y1), r(i + 1, 1.03, y1), PALE, CUT); D.quad([0.2, y0, 0], [0.2, y0, 0], r(i + 1, 0.88, y0), r(i, 0.88, y0), ROUGH); D.quad(r(i + 1, 0.88, y0), r(i, 0.88, y0), r(i, 1.03, y1 - 0.1), r(i + 1, 1.03, y1 - 0.1), PALE, CUT, true); D.quad(r(i + 1, 1.03, y1 - 0.1), r(i, 1.03, y1 - 0.1), r(i, 1.03, y1), r(i + 1, 1.03, y1), STONE, 0, true);
    for (const h of [0.08, 0.95]) D.beam(r(i, 0.97, y1 + h), r(i + 1, 0.97, y1 + h), 0.055, IRON); const m = (t: number, b: number, h: number) => r(i + t, b, y1 + h); for (const t of [0, 0.5]) { D.beam(m(t, 0.97, 0.08), m(t, 1.05, 0.42), 0.032, IRON); D.beam(m(t, 1.05, 0.42), m(t, 0.97, 0.95), 0.032, IRON); } D.beam(m(0, 1.03, 0.3), m(0.5, 1.02, 0.7), 0.028, IRON); D.beam(m(0.5, 1.02, 0.7), m(1, 1.03, 0.3), 0.028, IRON); const [a, b] = [r(i, 0.97, 0), r(i + 1, 0.97, 0)]; d.fence(a[0], a[2], b[0], b[2], y1, y1 + 1); }
  for (const s of [1, -1]) { const x = 1.42, z = s * 1.98; D.box(x, y1 + 0.55, z, 0.42, 1.15, 0.42, PALE, CUT, 'b'); D.box(x, y1 + 1.15, z, 0.52, 0.1, 0.52, STONE); D.cyl(x, z, y1 + 1.2, y1 + 1.32, 0.1, 0.12, 8, STONE); D.ball(x, y1 + 1.5, z, 0.24, 0.22, 0.24, 9, STONE); D.ball(x, y1 + 1.74, z, 0.15, 0.12, 0.15, 7, STONE); }
  // The great window: two columns on either side, a shell in the arch, and a gable of scrolls that breaks through the cornice.
  const a0 = S + 3.05; pane(D, 0.18, S + 2.75, 0, 0.7, 2.7, GLASS, M.WINDOW, 9); D.box(0.22, S + 2.65, 0, 0.05, 0.12, 1.4, SASH, 0, 'k'); D.box(0.22, S + 1.4, 0, 0.05, 2.7, 0.08, SASH, 0, 'k'); for (const s of [1, -1]) for (const z of [0.98, 1.42]) { D.cyl(0.42, s * z, S + 0.1, S + 0.4, 0.17, 0.15, 10, STONE); D.cyl(0.42, s * z, S + 0.4, a0 - 0.45, 0.13, 0.115, 10, STONE, CUT, false); D.cyl(0.42, s * z, a0 - 0.45, a0 - 0.12, 0.12, 0.22, 10, STONE, 0, false); D.box(0.42, a0 - 0.05, s * z, 0.42, 0.14, 0.42, STONE); }
  for (let i = 0; i < 9; i++) { const a = (Math.PI * (i + 0.5)) / 9; D.tube([[0.2, a0 + 0.12, 0], [0.16, a0 + 0.12 + Math.sin(a) * 0.55, Math.cos(a) * 0.55], [0.3, a0 + 0.12 + Math.sin(a) * 1.05, Math.cos(a) * 1.05]], [0.05, 0.12, 0.2], 6, STONE); } arch(D, 0.1, 0.42, a0 + 0.1, 0, 1.25, 0.34, PALE, 0, CUT, 14); arch(D, 0.1, 0.55, a0 + 0.1, 0, 1.55, 0.12, STONE, 0, 0, 14);
  D.box(-0.35, H + 0.7, 0, 1.1, 2.9, 3.5, PALE, CUT, 'kb'); for (let i = 0; i < 10; i++) { const a = (Math.PI * i) / 10, b = (Math.PI * (i + 1)) / 10, P = (t: number, m: number, x: number) => [x, H + 2.1 + Math.sin(t) * m * 0.75, Math.cos(t) * m]; D.quad(P(b, 1.75, 0.2), P(a, 1.75, 0.2), P(a, 1.75, -0.95), P(b, 1.75, -0.95), PALE, CUT, true); D.quad([0.2, H + 2.1, 0], [0.2, H + 2.1, 0], P(a, 1.75, 0.2), P(b, 1.75, 0.2), PALE, CUT); D.beam(P(a, 1.86, 0.22), P(b, 1.86, 0.22), 0.26, STONE); }
  carved(D, 0.26, H + 1.75, 0, 2.3, 1.9); D.ball(0.3, H + 1.85, 0, 0.14, 0.62, 0.46, 9, STONE); for (const s of [1, -1]) D.tube([[0.1, H + 2.0, s * 1.8], [0.2, H + 1.3, s * 2.15], [0.2, H + 0.5, s * 2.05], [0.2, H + 0.15, s * 2.45], [0.2, H + 0.3, s * 2.75]], [0.14, 0.2, 0.2, 0.22, 0.14], 7, STONE, CUT); D.ball(0.05, H + 3.6, 0, 0.2, 0.34, 0.34, 8, STONE);
  porters(k, d);
}

/** He carries the balcony with both hands and looks down, she steadies it with one and holds her robe with the other. */
function porters(k: Kit, d: Place) {
  k.slow('dewes', d, function* (p) {
    const D = p.draw, K = 1.26, col = 0xf3efe4, Q = (x: number, y: number, z: number): V => [x * K, y * K, z * K], T = { deep: 0.45 }, y0 = B + 1.2;
    p.frame(1.05, y0, 1.98, 0); { const c = new Clay(0.036, 0.04), j = body(c, K, { bulk: 1.18, hips: [0.03, 0.95, 0], chest: [0.0, 1.43, -0.02], twist: 0.15, look: [-0.5, 0.35], rf: [0.12, 0, 0.09], lf: [-0.07, 0, -0.1], rh: [0.05, 1.9, 0.14], lh: [0.02, 1.9, -0.2], re: [0.2, -0.2, 1], le: [0.2, -0.2, -1] });
      c.limb([Q(0.12, 0.98, -0.12), Q(0.14, 0.95, 0.05), Q(0.0, 0.97, 0.19), Q(-0.14, 0.99, 0.05), Q(-0.1, 1.0, -0.15), Q(0.12, 0.98, -0.12)], [0.07, 0.075, 0.075, 0.07, 0.07, 0.07], 0.03); c.cloth([[Q(0.14, 0.93, -0.12), Q(0.17, 0.93, 0.03), Q(0.08, 0.93, 0.18), Q(-0.1, 0.93, 0.16)], [Q(0.18, 0.7, -0.13), Q(0.22, 0.68, 0.04), Q(0.14, 0.68, 0.2), Q(-0.1, 0.68, 0.17)], [Q(0.16, 0.5, -0.14), Q(0.22, 0.42, 0.05), Q(0.15, 0.34, 0.21), Q(-0.1, 0.44, 0.18)]], 0.06, 0.03);
      for (const [z, e] of [[0.02, 0.44], [0.1, 0.4], [0.17, 0.36]]) c.bar(Q(0.19 - z * 0.3, 0.9, z), Q(0.22 - z * 0.3, e, z + 0.01), 0.035, 0.045, 0.012); c.egg(Q(0.02, 1.98, -0.03), [0.24, 0.1, 0.34]); yield* c.skin(D, col, CUT, T); yield* face(D, K, j, col, CUT, curls(40, 0.022, true), { deep: 0.5, cell: 0.0115 }); }
    p.frame(1.05, y0, -1.98, 0); { const c = new Clay(0.036, 0.04), j = body(c, K, { woman: true, hips: [0.03, 0.95, 0.02], chest: [0.0, 1.42, 0.02], twist: -0.2, look: [0.45, 0.25], rf: [-0.06, 0, 0.1], lf: [0.13, 0, -0.07], lh: [0.04, 1.86, -0.16], le: [0.3, 0, -1], rh: [0.17, 1.2, 0.02], re: [-0.2, -0.4, 1] });
      const rows: V[][] = []; for (const [h, r] of [[1.02, 0.15], [0.86, 0.19], [0.55, 0.2], [0.2, 0.2], [0.05, 0.23]]) rows.push(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2, w = r * (1 + (h < 0.95 ? 0.1 * (i % 2 ? 1 : -1) : 0)); return Q(0.02 + Math.cos(a) * w * 0.9, h, 0.01 + Math.sin(a) * w); })); c.cloth(rows, 0.06, 0.015); c.limb([Q(0.13, 1.04, 0.1), Q(0.17, 1.0, -0.06), Q(0.05, 1.06, -0.18), Q(-0.12, 1.1, -0.06), Q(-0.05, 1.05, 0.17), Q(0.13, 1.04, 0.1)], [0.06, 0.07, 0.06, 0.06, 0.06, 0.06], 0.03); c.limb([Q(0.17, 1.2, 0.02), Q(0.2, 1.0, 0.06), Q(0.19, 0.7, 0.1)], [0.05, 0.06, 0.04], 0.03); c.egg(Q(0.02, 1.95, -0.1), [0.24, 0.1, 0.32]);
      yield* c.skin(D, col, CUT, T); yield* face(D, K, j, col, CUT, (f, a, q) => { f.egg(a(-0.03, 0.045, 0), [0.108 * q, 0.1 * q, 0.095 * q], { k: 0.02 * q }); f.egg(a(-0.11, 0.05, 0), [0.05 * q, 0.05 * q, 0.055 * q], { k: 0.012 * q }); for (const s of [1, -1]) f.limb([a(0.055, 0.085, s * 0.03), a(0.02, 0.03, s * 0.085), a(-0.05, -0.02, s * 0.08), a(0.0, -0.17, s * 0.09)], [0.026 * q, 0.03 * q, 0.028 * q, 0.016 * q], 0.01 * q); }, { woman: true, deep: 0.5, cell: 0.0115 }); }
  });
  for (const s of [1, -1]) d.post(1.05, s * 1.98, 0.42, B + 1, S - 0.3);
}
