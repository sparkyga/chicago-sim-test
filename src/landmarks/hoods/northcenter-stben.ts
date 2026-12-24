import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { fill, planks, ring } from '../exteriors/arches';
import { group, SERIF, box, write, type Kit } from '../exteriors/kit';
import { cross, flat, square, type XZ } from '../exteriors/roofs';
import { arc, course, CUT, ledge, mass, Q, sashes, sheet } from './northcenter-parts';

/** The schools of St. Benedict parish between Irving Park Road and Byron Street, after photos: the grade school on Leavitt Avenue, the high school at the corner of Byron, the gymnasium on Bell Avenue. */
const B = M.BRICK, st = 0xcfc7b6, black = 0x24282b;
const GRADE: XZ[] = [[-2816.55, -3673.19], [-2816.34, -3662.06], [-2813.44, -3662.04], [-2812.98, -3643.14], [-2816.03, -3643.17], [-2815.81, -3632.19], [-2811.85, -3632.16], [-2811.67, -3624.35], [-2795.14, -3624.71], [-2795.45, -3643.15], [-2794.23, -3643.15], [-2794.53, -3662.65], [-2796.06, -3662.66], [-2796.46, -3681.13], [-2812.83, -3680.75], [-2812.74, -3673.31]];
/** Red brick, three floors of black sashes, bands of stone, a green copper cornice under a brick parapet with small piers; in the middle a stone porch with a gable and, high up, a stone gable with a cross. */
function grade(k: Kit) {
  const red = 0x91594b, copper = 0x4d8a72, H = 13.7, F = [1.55, 5.6, 9.55];
  mass(k, GRADE, 5.74, H, red, (S, l, i, p) => {
    S.box(0.06, 0.2, 0, 0.14, 1.9, l + 0.12, st, CUT, 'kb'); course(S, 4.95, l, 0.24, 0.14, st); if (l > 2) for (const v of [F[1] - 0.12, F[2] - 0.12]) course(S, v, l, 0.16, 0.1, st);
    S.box(0.24, 12.65, 0, 0.5, 0.3, l + 0.5, copper, 0, 'k'); S.box(0.05, H + 0.02, 0, 0.42, 0.16, l + 0.1, st, CUT, 'k'); if (l < 3) return;
    const mid = i === 10, n = Math.max(1, Math.round(l / (mid ? 3.9 : 3.1))), c = l / n;
    for (let j = 0; j < n; j++) { const z = -l / 2 + c * (j + 0.5), door = mid && j === (n - 1) / 2, w = door ? 2.7 : Math.min(2.7, c - 0.8); F.forEach((y, f) => { if (door && !f) return; sashes(S, y, z, w, 2.55, 2, black, i * 5 + j * 3 + f); ledge(S, y + 2.7, z, w + 0.3, 0.26, 0.12, st); if (door) for (const s of [1, -1]) for (let e = 0; e < 4; e += 2) S.box(0.07, y + 0.35 + e * 0.62, z + s * 1.62, 0.14, 0.62, 0.5, st, CUT, 'k'); }); if (j) { S.box(0.05, H + 0.35, z - c / 2, 0.5, 0.75, 0.6, red, B, 'b'); S.box(0.05, H + 0.8, z - c / 2, 0.62, 0.16, 0.72, st, CUT); } }
    if (!mid) return;
    // The stone gable over the middle, with pinnacles and a cross.
    S.box(0.1, 13.9, 0, 0.5, 1.7, 4.2, st, CUT, 'b'); S.quad([0.35, 14.75, 2.1], [0.35, 14.75, -2.1], [0.35, 16, 0], [0.35, 16, 0], st, CUT, true); for (const s of [1, -1]) { S.quad([0.4, 14.7, s * 2.2], [-0.15, 14.7, s * 2.2], [-0.15, 16.1, 0], [0.4, 16.1, 0], st, CUT, true); S.box(0.12, 14.2, s * 2.55, 0.7, 2.7, 0.75, st, CUT, 'b'); square(S, 0.12, s * 2.55, 15.5, 16.6, 0.44, 0.04, st, CUT); } for (let e = -1.4; e <= 1.5; e += 0.7) fill(S, 0.37, 13.5, e, 0.2, 0.8, 0xa99f8d, CUT, 5); cross(S, 0.12, 0, 16, 1.2, st, CUT, Q);
    // The porch.
    const d = 0.75; for (const s of [1, -1]) { S.box(d / 2, 2.1, s * 2.05, d, 5.4, 0.9, red, B, 'kb'); S.box(d / 2, 4.2, s * 2.05, d + 0.16, 1.1, 1.06, st, CUT, 'k'); fill(S, d + 0.1, 3.85, s * 2.05, 0.2, 0.45, 0x8f8776, CUT, 5); square(S, d / 2, s * 2.05, 4.75, 5.5, 0.4, 0.4, st, CUT); square(S, d / 2, s * 2.05, 5.5, 6.4, 0.5, 0.03, st, CUT); S.cyl(d - 0.05, s * 1.4, 0.3, 2.45, 0.13, 0.13, 8, st, CUT); S.box(d - 0.05, 2.6, s * 1.4, 0.4, 0.34, 0.4, st, CUT, 'k'); S.box(d + 0.12, 2.3, s * 2.05, 0.2, 0.9, 0.2, 0xfff1d6, M.LAMP); S.beam([d, 4.75, s * 1.7], [d, 6.5, 0], 0.32, st, CUT); }
    S.quad([d - 0.1, 2.8, 1.62], [d - 0.1, 2.8, -1.62], [d - 0.1, 4.8, -1.62], [d - 0.1, 4.8, 1.62], red, B); S.quad([d - 0.1, 4.8, 1.62], [d - 0.1, 4.8, -1.62], [d - 0.1, 6.4, 0], [d - 0.1, 6.4, 0], red, B); p.bump(0, d, -2.5, 2.5, -0.5, 6);
    ring(S, d - 0.1, 2.75, 0, 1.2, 0.55, 0, 0.22, st, CUT, { n: 14, jambs: false }); fill(S, d - 0.04, 0.2, 0, 1.2, 2.55, 0x2a2421, 0, 12); planks(S, d - 0.03, 0.2, 0, 1.12, 2.4, 0x4a3a33); fill(S, d, 2.75, 0, 1.0, 0, 0x3d4c55, M.GLASS, 10); arc(S, d + 0.02, 2.75, 0, 0.45, 0.09, 0x2a2421, 0, 8); S.disc(d + 0.02, 5.25, 0, 0.36, 10, st, CUT);
    p.board(2.8, 1.45, (c2, w, h) => { c2.clearRect(0, 0, w, h); c2.fillStyle = '#4a4338'; c2.font = `700 ${h * 0.17}px ${SERIF}`; c2.textAlign = 'center'; const t = 'ST. BENEDICT’S SCHOOL', R = h * 0.98; for (let q = 0; q < t.length; q++) { const a = Math.PI * (1.12 + (0.76 * (q + 0.5)) / t.length); c2.save(); c2.translate(w / 2 + Math.cos(a) * R, h * 1.03 + Math.sin(a) * R); c2.rotate(a + Math.PI / 2); c2.lineWidth = h * 0.022; c2.strokeStyle = '#4a4338'; c2.strokeText(t[q], 0, 0); c2.fillText(t[q], 0, 0); c2.restore(); } }, d + 0.15, 2.75 + 0.73, 0, { on: true, px: 110, cut: true }); S.box(d + 0.5, 0.05, 0, 1.2, 0.5, 3, st, CUT, 'b');
  }, { low: 0.9 });
}
const HIGH: XZ[] = [[-2830.86, -3617.98], [-2830.57, -3597.71], [-2811.82, -3598.01], [-2811.84, -3595.74], [-2801.93, -3595.95], [-2801.91, -3597.33], [-2797.62, -3599.73], [-2796.38, -3603.07], [-2796.35, -3606.27], [-2796.67, -3624.72], [-2811.67, -3624.35], [-2811.51, -3616.92], [-2827.21, -3616.58], [-2827.2, -3618.1]];
/** Orange-brown brick with long rows of windows, 1950; at the corner a round front of smooth stone with the red door, and beside it a brick tower. */
function high(k: Kit) {
  const brick = 0x94604d, H = 13.4, F = [1.6, 5.75, 9.85], y0 = 5.63, C = { x: -2800.9, z: -3601.2, r: 4.35 }, stone = 0xcdc3b0;
  const { p } = mass(k, HIGH, y0, H, brick, (S, l, i) => {
    S.box(0.06, 0.1, 0, 0.14, 2.2, l + 0.1, stone, CUT, 'kb'); S.box(0.04, 12.5, 0, 0.1, 0.5, l + 0.06, stone, CUT, 'k'); S.box(-0.05, H, 0, 0.44, 0.2, l + 0.1, stone, CUT, 'k'); if (l < 4 || i === 5) return;
    const n = Math.max(1, Math.round(l / 5.4)), c = l / n, w = c - 1.3; for (let j = 0; j < n; j++) { const z = -l / 2 + c * (j + 0.5); F.forEach((y, f) => { sashes(S, y, z, w, 2.3, 4, black, i * 3 + j * 5 + f); ledge(S, y - 0.1, z, w + 0.24, 0.18, 0.16, stone); }); }
  }, { low: 0.6 });
  const [u, , v] = p.local(C.x, 0, C.z), D = p.draw, N = 14, P = (i: number, r: number, y: number) => { const a = (i / N) * Math.PI * 2; return [u + Math.cos(a) * r, y, v + Math.sin(a) * r]; }, T = 14.6;
  for (let i = 0; i < N; i++) { D.quad(P(i + 1, C.r, -0.6), P(i, C.r, -0.6), P(i, C.r, T), P(i + 1, C.r, T), stone, CUT); for (const [y, h] of [[0.5, 0.2], [T - 0.1, 0.3], [T - 1.5, 0.16]]) D.quad(P(i + 1, C.r + 0.08, y), P(i, C.r + 0.08, y), P(i, C.r + 0.08, y + h), P(i + 1, C.r + 0.08, y + h), 0xddd5c4, CUT); } const top: XZ[] = Array.from({ length: N }, (_, i) => { const q = P(-i, C.r, 0); return [q[0], q[2]]; }); flat(D, top, T, 0xa39d90, CUT); p.block(top, -0.6, T);
  for (const [t, mid] of [[-Math.PI / 4, true], [-Math.PI / 4 - 0.52, false], [-Math.PI / 4 + 0.52, false]] as const) { const S = p.frame(u, 0, v, t).draw, x = C.r - 0.02; for (const y of [5.75, 9.85]) { S.box(x, y + 1.2, 0, 0.16, 2.7, mid ? 2.1 : 1.1, 0xbdb29d, CUT, 'k'); sashes(S, y, 0, mid ? 1.8 : 0.85, 2.4, mid ? 2 : 1, black, y + t, x + 0.09); } if (!mid) { S.box(x, 2.2, 0, 0.16, 3.4, 1.1, 0xbdb29d, CUT, 'k'); sashes(S, 0.7, 0, 0.85, 3, 1, black, t, x + 0.09); continue; }
    S.box(x, 1.8, 0, 0.2, 4, 2.4, 0xbdb29d, CUT, 'k'); sheet(S, x + 0.12, 0.25, 3.7, -1.02, 1.02, black); sheet(S, x + 0.14, 2.75, 3.6, -0.95, 0.95, 0x4b5c66, M.WINDOW); for (const e of [-0.49, 0.49]) { S.box(x + 0.14, 1.5, e, 0.06, 2.35, 0.9, 0x7a2430, 0, 'k'); sheet(S, x + 0.19, 1.5, 2.4, e - 0.28, e + 0.28, 0x33424a, M.GLASS); } S.box(x + 0.6, 0.06, 0, 1.3, 0.4, 3.2, stone, CUT, 'b');
    S.box(x + 0.22, 4.72, 0, 0.3, 1.5, 2.5, 0x5d2028); p.board(2.36, 1.36, (c, w, h) => { box(c, 0, 0, w, h, '#eeeae0'); box(c, 0, 0, w, h * 0.62, '#e3a33a'); write(c, 'ST. BENEDICT', w / 2, h * 0.2, w * 0.84, h * 0.2, '#5a1c26', { font: SERIF, weight: 700 }); write(c, 'HIGH SCHOOL', w / 2, h * 0.45, w * 0.78, h * 0.17, '#5a1c26', { font: SERIF, weight: 700 }); }, x + 0.39, 4.72, 0, { on: true, px: 80 }); for (const s of [1, -1]) { S.cyl(x + 0.9, s * 2.4, -0.05, 0.75, 0.24, 0.42, 9, 0xb9b1a2, CUT); S.ball(x + 0.9, 0.7, s * 2.4, 0.34, 0.6, 0.34, 6, 0x4f7a43, M.FOLIAGE); p.frame(); const X = x + 0.9, Z = s * 2.4, c = Math.cos(t), n = Math.sin(t); p.post(u + c * X + n * Z, v - n * X + c * Z, 0.4, 0, 1); p.frame(u, 0, v, t); } }
  p.frame(); const [a, , b] = p.local(-2795.7, 0, -3604.7); p.box(a, 7.9, b, 3, 17, 3.7, brick, B, 'b'); D.box(a, 16.5, b, 3.2, 0.24, 3.9, stone, CUT); for (const y of [2.5, 6.2, 9.9]) D.box(a + 1.52, y + 0.9, b, 0.06, 1.8, 0.7, 0x33424a, M.GLASS, 'k');
}
/** The gymnasium on Bell Avenue: a wall of rough yellow stone, doors under glass blocks, a tall smooth stair tower with a strip of glass blocks. The long wing is drawn by its page. */
function gym(k: Kit) {
  const y0 = 5.5, w = k.wall(-2871.32, -3724.07, -2871.07, -3716.3, y0), v = k.wall(-2873.82, -3716.16, -2873.72, -3709.47, y0), t = k.wall(-2874.32, -3709.47, -2874.21, -3705.05, y0), con = 0xb9b1a3;
  { const D = w.frame().draw; for (const e of [-2.4, 0, 2.4]) { D.box(0.05, 4.5, e, 0.1, 4.6, 1.6, black, 0, 'k'); sheet(D, 0.11, 2.4, 6.6, e - 0.7, e + 0.7, 0x4a5a62, M.GLASS); } }
  { const D = v.frame().draw; D.box(0.08, 3.7, 0, 0.16, 8.6, 6.7, 0xcbbd98, M.STONE, 'kb'); D.box(0.1, 8.0, 0, 0.4, 0.2, 6.9, st, CUT, 'k'); v.board(5.2, 0.5, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'St. Benedict Gymnasium', W / 2, h / 2, W * 0.96, h * 0.8, '#2a2522', { font: SERIF, weight: 700, outline: '#2a2522' }); }, 0.19, 5.2, 0, { px: 120, cut: true }); }
  { const D = t.frame().draw; t.box(-0.9, 7, 0, 3.4, 15.4, 4.3, con, CUT, 'b'); D.box(-0.9, 14.75, 0, 3.6, 0.2, 4.5, 0xcfc8ba, CUT); D.box(0.83, 8.6, -0.9, 0.06, 9.6, 1.0, 0xa9c0c4, M.WINDOW, 'k'); for (let i = 1; i < 16; i++) D.box(0.87, 3.8 + i * 0.6, -0.9, 0.02, 0.05, 1, 0x7f9296, 0, 'k'); D.box(0.86, 3.4, 0, 0.3, 0.24, 4.4, st, CUT, 'k'); for (const e of [-1.25, 0, 1.25]) { D.box(0.84, 1.35, e, 0.08, 2.5, 1.1, 0x74262c, 0, 'k'); sheet(D, 0.89, 1.3, 2.3, e - 0.32, e + 0.32, 0x33424a, M.GLASS); } }
}
export function stBenedict(g: Game) {
  g.world.clearing([...GRADE], { cars: false, buildings: true, doors: true }); g.world.clearing([...HIGH], { cars: false, buildings: true, doors: true }); g.world.clearing([[-2803, -3600], [-2794, -3600], [-2794, -3589], [-2803, -3589]], { cars: false, furniture: false }); g.world.clearing([[-2880, -3725], [-2873, -3725], [-2873, -3703], [-2880, -3703]], { cars: false, furniture: false, doors: true });
  g.world.clearing([[-2794, -3658], [-2785, -3658], [-2785, -3648], [-2794, -3648]], { cars: false, furniture: false }); // the door is to be seen
  group(g, 'nc-stbengrade', -2805, -3652, 'chunk', grade); group(g, 'nc-stbenhigh', -2811, -3609, 'chunk', high); group(g, 'nc-stbengym', -2873, -3712, 'chunk', gym);
}
