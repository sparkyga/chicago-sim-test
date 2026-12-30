import { M } from '../../game/art';
import { box, type Kit } from '../exteriors/kit';
import { flat, stage, walls, type XZ } from '../exteriors/roofs';
import { goods } from './lincolneast-indoors';
import { CUT, mass, sheet } from './northcenter-parts';

const WHITE = 0xe4e1da, SLATE = 0x4b4e52, DRUM = 0xa3988a, PANE = 0x3d5f7c, DARK = 0x25282b;
/** 1646 N Halsted, the round theater of Steppenwolf of 2021: a drum of pale metal behind two floors of glass, a white band that climbs from the south end to the terrace at the old house, a dark tower of slate at the drive.
 *  Outline and drum after the aerial photo of 2025, the front after street photos of October 2022. */
export function ensemble(k: Kit) {
  const y = k.ground(131, 855), none = () => {};
  // What stands behind: offices toward the alley, the wing at the old theater, the coolers over the drive.
  mass(k, [[91.3, 842], [91.3, 876.8], [99, 876.8], [99, 842]], y, 10, 0xb9b3a8, none, { code: CUT, low: 0.5 });
  mass(k, [[99, 837.2], [99, 844], [127.2, 844], [127.2, 837.2]], y, 15.6, WHITE, (S, l, i) => { if (i === 1) { sheet(S, 0.04, 13, 14.7, l / 2 - 13, l / 2 - 0.5, PANE, M.GLASS); for (let j = 0; j < 8; j++) sheet(S, 0.07, 13, 14.7, l / 2 - 13 + j * 1.75, l / 2 - 12.93 + j * 1.75, DARK); } if (i === 2) { sheet(S, 0.04, 13, 14.7, -2.6, 2.9, PANE, M.GLASS); for (const z of [-0.8, 1.05]) sheet(S, 0.07, 13, 14.7, z, z + 0.08, DARK); } }, { code: CUT, low: 0.6 });
  mass(k, [[93.6, 876.8], [93.6, 884.4], [102.9, 884.4], [102.9, 876.8]], y, 9, 0x5b5e61, (S, l) => { for (let i = 0; i < 9; i++) sheet(S, 0.04, 5.2 + i * 0.4, 5.32 + i * 0.4, -l / 2 + 0.3, l / 2 - 0.3, 0x3c3f42); }, { code: 0, low: 1 });
  mass(k, [[99, 872], [99, 876.6], [122, 876.6], [122, 872]], y, 11.4, WHITE, none, { code: CUT, low: 0.5 });
  // The roof between the offices and the drum; the drum is round, the lot is not.
  mass(k, [[99, 844], [99, 872], [112, 872], [112, 844]], y, 9.5, 0xb9b3a8, none, { code: CUT, low: 0 });
  // The drum: an oval turned a little, in tall panels, its rim brighter.
  const p = k.at(111.6, 859.6, 0, y), S = p.draw, n = 28, a0 = 0.45, R = (e: number): XZ[] => Array.from({ length: n }, (_, i): XZ => { const t = -(i * 2 * Math.PI) / n, c = Math.cos(t), s = Math.sin(t), q = (Math.abs(c) ** 2.7 + Math.abs(s) ** 2.7) ** (-1 / 2.7), u = c * q * (12.2 + e), v = s * q * (14 + e); return [u * Math.cos(a0) - v * Math.sin(a0), u * Math.sin(a0) + v * Math.cos(a0)]; }), ring = R(0);
  ring.forEach((a, i) => { const b = ring[(i + 1) % n], c = [DRUM, 0x9c9183, 0xaaa092][(i * 5) % 3]; S.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 17, b[1]], [a[0], 17, a[1]], c, 0); }); flat(S, ring, 16.6, 0xc5b79c, CUT); walls(S, R(0.06), 16.7, 17.1, 0xb8aea0, 0); p.block(ring, 0, 16.7);
  // The corners beside it toward the street are full up to the roof over the glass: nobody falls in behind it.
  { const q = (x: number, z: number): XZ => { const v = p.local(x, 0, z); return [v[0], v[2]]; }; p.block([q(111.5, 844), q(111.5, 852), q(121, 852), q(121, 844)], 0, 10.9); p.block([q(111.5, 864), q(111.5, 872.2), q(121, 872.2), q(121, 864)], 0, 7.4); }
  for (const [x, z, w, d, h] of [[2, -3.5, 13, 9, 0.15], [7, 4, 3.2, 5, 2.2], [-3.4, 1.6, 3, 5, 2.4], [-6, 5, 2, 8, 1.6], [2.5, 6, 10, 1.7, 1.6]]) { p.frame(x, 16.6, z, -0.45); S.box(0, h / 2, 0, w, h, d, 0xdadad6, 0, 'b'); } p.frame();
  // The tower at the drive leans at its shoulder.
  const t = k.at(123.1, 874, 0, y), T = t.draw, h = [14.8, 12.4], q: XZ[] = [[-2.4, -2.1], [-2.4, 2.3], [2.3, 2.3], [2.3, -2.1]], top = (v: XZ) => (v[1] > 0 ? h[0] : h[1]); q.forEach((a, i) => { const b = q[(i + 1) % 4]; T.quad([a[0], -0.8, a[1]], [b[0], -0.8, b[1]], [b[0], top(b), b[1]], [a[0], top(a), a[1]], i % 2 ? SLATE : 0x44474b, CUT); }); T.quad([-2.4, h[0], 2.3], [2.3, h[0], 2.3], [2.3, h[1], -2.1], [-2.4, h[1], -2.1], 0x5a5d60, CUT); for (const v of [3, 6, 9, 12]) { sheet(T, 2.32, v, v + 0.05, -2.1, 2.3, 0x34373a); } t.block(q, -0.8, h[1]);
  // Glass along the street, cut off at the corner of the drive; people stand behind it.
  const line: XZ[] = [[124.6, 872], [128.3, 869], [128.3, 846.6]];
  { p.frame(); const up = ([x, z]: XZ) => { const Z = p.world(x, 0, z)[2]; return Z > 864 ? 7.5 : Z < 848.4 ? 11 : 11 - ((Z - 848.4) / 15.6) * 3.5; }; for (const [a, b] of [[872, 864], [864, 848.4], [848.4, 837.2]]) { const [A, C] = [a, b].map((z) => p.local(128.3, 0, z)), [D, E] = [a, b].map((z) => p.local(112, 0, z)); S.quad([D[0], up([D[0], D[2]]), D[2]], [a === 872 ? A[0] - 3.7 : A[0], up([A[0], A[2]]), A[2]], [C[0], up([C[0], C[2]]), C[2]], [E[0], up([E[0], E[2]]), E[2]], 0xc9bda6, CUT, true); } }
  line.slice(1).forEach((b, i) => { const a = line[i], w = k.wall(a[0], a[1], b[0], b[1], y), W = w.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(2, Math.round(l / 1.6)), roof = (z: number) => { const Z = i ? 869 - (l / 2 - z) : 870; return Z > 864 ? 7.4 : Z < 848.4 ? 10.9 : 10.9 - ((Z - 848.4) / 15.6) * 3.5; };
    for (let j = 0; j < m; j++) { const z0 = l / 2 - (l * j) / m, z1 = l / 2 - (l * (j + 1)) / m, lit = (j * 5 + i) % 3 > 0; W.quad([-0.3, 0, z0], [-0.3, 0, z1], [-0.3, roof(z1), z1], [-0.3, roof(z0), z0], PANE, lit ? M.WINDOW : M.GLASS); W.quad([-0.24, 0, z1 + 0.04], [-0.24, 0, z1 - 0.04], [-0.24, roof(z1), z1 - 0.04], [-0.24, roof(z1), z1 + 0.04], 0x20262b); if (i && j < 6 && j % 2 === 0) goods(w, (['cafe', 'art', 'cafe'] as const)[(j / 2) % 3], -0.28, 0.15, 2.9, z1 + 0.15, z0 - 0.15, j); } W.box(-0.22, 4.9, 0, 0.1, 0.12, l, 0x20262b, 0, 'k'); w.block([[-1, -l / 2], [-0.3, -l / 2], [-0.3, l / 2], [-1, l / 2]], -0.5, 7.4); });
  // The white band: level, up, level again as the edge of the terrace.
  const f = k.wall(128.5, 872, 128.5, 837, y), F = f.draw, Z = (z: number) => z - 854.5, slab = (za: number, zb: number, a: [number, number], b: [number, number], x = 0.35, back = -1.2) => { const A = Z(za), C = Z(zb); F.quad([x, a[0], A], [x, b[0], C], [x, b[1], C], [x, a[1], A], WHITE, CUT); F.quad([back, a[0], A], [back, b[0], C], [x, b[0], C], [x, a[0], A], 0xcfccc5, CUT); F.quad([x, a[1], A], [x, b[1], C], [back, b[1], C], [back, a[1], A], WHITE, CUT); for (const [z, e, s] of [[A, a, 1], [C, b, -1]] as const) { const v = [[back, e[0], z], [x, e[0], z], [x, e[1], z], [back, e[1], z]]; if (s < 0) v.reverse(); F.quad(v[0], v[1], v[2], v[3], WHITE, CUT); } };
  slab(869, 864, [7.2, 8.6], [7.2, 8.6]); slab(864, 848.4, [7.2, 8.6], [10.9, 12]); slab(848.4, 837.1, [10.9, 12], [10.9, 12], 0.35, -5);
  { const c = k.wall(124.6, 872.2, 128.5, 869, y), C = c.draw; C.box(-0.4, 7.9, 0, 1.5, 1.4, 5.1, WHITE, CUT); C.box(-0.2, 3.6, 2.1, 0.7, 7.4, 0.6, WHITE, CUT); f.frame(); }
  // The low white wall before the glass, cut at a slant, and what it says.
  const pts: [number, number][] = [[859.4, 4.9], [859.4, 3.4], [855.6, -0.4], [845.6, -0.4], [845.6, 4.9]], w3 = ([z, v]: [number, number], x: number) => [x, v, Z(z)]; for (const [x, s] of [[0.45, 1], [0.1, -1]]) for (const t3 of [[0, 1, 2], [0, 2, 4], [2, 3, 4]]) { const v = t3.map((i) => w3(pts[i], x)); if (s > 0) F.tri(v[0], v[1], v[2], WHITE, CUT); else F.tri(v[2], v[1], v[0], WHITE, CUT); } pts.forEach((a, i) => { const b = pts[(i + 1) % 5]; F.quad(w3(a, 0.1), w3(b, 0.1), w3(b, 0.45), w3(a, 0.45), WHITE, CUT, true); }); f.block([[0.1, Z(845.6)], [0.45, Z(845.6)], [0.45, Z(857)], [0.1, Z(857)]], -0.4, 4.9);
  f.board(4.4, 0.62, (c, W, H) => { box(c, 0, 0, W, H, '#e4e1da'); c.fillStyle = '#4a4d50'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `600 ${H * 0.36}px sans-serif`; c.fillText('ROUND THEATER', W * 0.02, H * 0.28, W * 0.94); c.fillText('ARTS AND EDUCATION CENTER', W * 0.02, H * 0.74, W * 0.96); }, 0.47, 3.9, Z(848.2), { px: 70, key: 'ensemble' });
  // The way in: doors far back under a canopy with bulbs, open floors above it with glass rails, one post.
  sheet(F, -2.6, 0, 11, Z(837.2), Z(845.6), 0x3a4a55, M.GLASS); for (let i = 0; i <= 6; i++) sheet(F, -2.55, 0, 11, Z(837.2) + i * 1.4 - 0.04, Z(837.2) + i * 1.4 + 0.04, DARK); F.quad([-2.6, 0, Z(845.6)], [0, 0, Z(845.6)], [0, 11, Z(845.6)], [-2.6, 11, Z(845.6)], WHITE, CUT, true);
  F.box(-0.6, 4.65, Z(841.6), 4.6, 1.1, 9.6, WHITE, CUT); F.box(-1.1, 8.35, Z(840.8), 3, 0.8, 7.4, WHITE, CUT); F.box(-0.1, 9.9, Z(842.2), 0.7, 2.2, 0.8, WHITE, CUT); for (let i = 0; i < 7; i++) for (const x of [0.4, 1.3]) F.ball(x, 4.06, Z(837.9) + i * 1.2, 0.07, 0.07, 0.07, 5, 0xfff1cf, M.LAMP);
  for (const [v, a, b] of [[5.2, 837.2, 845.6], [8.75, 837.2, 844.2], [12, 837.2, 848]]) { sheet(F, v > 11 ? 0.2 : 0.3, v, v + 1.05, Z(a), Z(b), 0x9fc0cc, M.GLASS); F.box(v > 11 ? 0.2 : 0.3, v + 1.07, (Z(a) + Z(b)) / 2, 0.05, 0.05, b - a, 0xb9c4c8, 0, 'k'); }
  f.block([[-8, Z(872)], [-1.4, Z(872)], [-1.4, Z(837)], [-8, Z(837)]], -0.4, 7.2); f.block([[-2.9, Z(845.6)], [-1.6, Z(845.6)], [-1.6, Z(837)], [-2.9, Z(837)]], -0.4, 4.1); stage(F, 1.2, Z(853), -0.2, 0.45, 0, 0, 4, WHITE);
  // Dark gate of the drive, and the mosaic on the wall of the garage beyond it: two trees and rings in ochre, blue and cream.
  const g = k.wall(119.5, 877, 119.5, 884.6, y); for (let i = 0; i < 26; i++) g.draw.box(0, 1.25, -3.6 + i * 0.29, 0.05, 2.5, 0.05, DARK, 0, 'b'); for (const v of [0.2, 2.45]) g.draw.box(0, v, 0, 0.07, 0.09, 7.4, DARK, 0, 'k'); g.fence(0, -3.7, 0, 3.7, -0.3, 2.5);
}
/** The mosaic on the north wall of the garage of 1624, over the drive. */
export function mosaic(k: Kit) {
  const p = k.wall(128.4, 884.9, 116, 884.9, k.ground(131, 880)); p.board(12, 2.5, (c, W, H) => {
    box(c, 0, 0, W, H, '#b9a06a'); const dot = (x: number, y: number, r: number, s: string) => { c.fillStyle = s; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    for (const [x, s] of [[0.13, '#4d5a3a'], [0.9, '#5a4636']] as const) { c.strokeStyle = s; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.12 + i * 0.127); c.lineWidth = H * 0.05; c.beginPath(); c.moveTo(W * x, H * 0.95); c.quadraticCurveTo(W * x, H * 0.55, W * x + Math.cos(a) * H * 0.62, H * 0.6 + Math.sin(a) * H * 0.5); c.stroke(); dot(W * x + Math.cos(a) * H * 0.62, H * 0.6 + Math.sin(a) * H * 0.5, H * 0.07, i % 2 ? '#e8d9a6' : '#6c7f4a'); } }
    box(c, W * 0.28, 0, W * 0.24, H, '#d8c9a0'); for (let r = 6; r > 0; r--) dot(W * 0.4, H * 0.5, H * 0.075 * r, ['#6b4a5c', '#e2d3a8', '#8c5a44', '#cdb27a', '#4a5f74', '#e9dcb8'][r - 1]);
    for (let i = 0; i < 46; i++) dot(W * (0.54 + ((i * 37) % 29) / 100), H * (0.08 + ((i * 53) % 85) / 100), H * (0.03 + (i % 4) * 0.018), ['#e6c04c', '#3f5a72', '#efe4c4', '#7a4a34', '#d08a3a'][i % 5]);
  }, 0.06, 4.55, 0, { px: 40, key: 'step-mosaic' });
}
