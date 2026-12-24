import { M } from '../../game/art';
import { opening, Q } from './arches';
import { floods, type Pool } from './floods';
import { box, SANS, write, type Kit } from './kit';
import { bar, flat, walls, type XZ } from './roofs';

const CUT = M.CONCRETE, B = M.BRICK, RED = 0xb8323a, WHITE = '#ffffff';

/** Ways down to the Red Line at Clark and Division: place, and the way one walks down (1 is south). The trains below are not part of the map, so a chain hangs across. */
const STAIRS: [number, number, 1 | -1][] = [[1531.1, 1805.1, 1], [1548.6, 1805, 1], [1547.6, 1769.3, -1], [1530.4, 1770.1, -1]];
export const HOLES = STAIRS.map(([x, z]) => [x, z] as const);
export function clarkDivision(k: Kit) {
  for (const [x, z, s] of STAIRS) {
    // +x is the way down.
    const p = k.at(x, z, s > 0 ? -Q : Q), D = p.draw, L = 2.5, W = 0.95, st = 0xb0a08c;
    for (const e of [1, -1]) { D.box(0, 0.12, e * (W + 0.12), L * 2, 0.6, 0.24, st, CUT, 'b'); D.cyl(-L, e * (W + 0.12), -0.2, 0.46, 0.2, 0.2, 10, st, CUT); } D.box(L + 0.1, 0.12, 0, 0.24, 0.6, W * 2 + 0.5, st, CUT, 'b'); D.box(-L - 0.15, 0.03, 0, 0.7, 0.1, W * 2, 0xa5503c, M.TILE, 'b');
    // The steps are painted: each one darker than the last, and a lamp far below.
    p.board(W * 2, L * 2 - 0.1, (c, w, h) => { const n = 11; for (let i = 0; i < n; i++) { const y = h * (1 - Math.pow(i / n, 0.8)), y1 = h * (1 - Math.pow((i + 1) / n, 0.8)), v = Math.max(8, 120 - i * 13), m = w * 0.02 * i; box(c, 0, y1, w, y - y1 + 1, `rgb(${v * 0.6 | 0},${v * 0.55 | 0},${v * 0.45 | 0})`); box(c, m, y1, w - m * 2, (y - y1) * 0.75, `rgb(${v},${v * 0.95 | 0},${v * 0.88 | 0})`); box(c, m, y1 + (y - y1) * 0.62, w - m * 2, (y - y1) * 0.12, `rgb(${v * 1.3 | 0},${v * 1.1 | 0},${v * 0.5 | 0})`); } box(c, 0, 0, w, h * 0.12, '#0c0b0a'); box(c, w * 0.24, h * 0.05, w * 0.52, h * 0.025, '#f2f6d8'); }, 0, 0.045, 0, { a: Math.PI, lean: Q, px: 90, key: 'steps' });
    // Red pipes round three sides.
    const rail = (a: number[], b: number[]) => { for (const y of [0.78, 1.12]) bar(D, [a[0], y, a[1]], [b[0], y, b[1]], 0.075, RED); };
    for (const e of [1, -1]) { rail([-L, e * (W + 0.12)], [L + 0.1, e * (W + 0.12)]); for (let i = 0; i < 5; i++) D.beam([-L + i * 1.29, 0.3, e * (W + 0.12)], [-L + i * 1.29, 1.14, e * (W + 0.12)], 0.075, RED); bar(D, [-L - 0.3, 0.92, e * (W - 0.06)], [L * 0.2, 0.1, e * (W - 0.06)], 0.05, RED); p.block([[-L - 0.2, e * (W + 0.12) - 0.13], [L + 0.2, e * (W + 0.12) - 0.13], [L + 0.2, e * (W + 0.12) + 0.13], [-L - 0.2, e * (W + 0.12) + 0.13]], -0.4, 1.15); } rail([L + 0.1, -W - 0.12], [L + 0.1, W + 0.12]); p.block([[-L, -W], [L + 0.2, -W], [L + 0.2, W], [-L, W]], -0.4, 1.15);
    for (let i = 0; i < 8; i++) { const a = -W + (i * W * 2) / 8, y = (t: number) => 0.62 + 0.9 * (t / W) * (t / W) * 0.3; D.beam([-L + 0.05, y(a), a], [-L + 0.05, y(a + W / 4), a + W / 4], 0.035, 0xd8d2c0); }
    // The pylon at the far end, with a panel to be read from both sides.
    const X = L + 0.42; p.box(X, 0.9, 0, 0.3, 2.2, 0.5, RED, 0, 'b'); D.box(X, 2.55, 0, 0.32, 1.5, 1.55, RED); D.box(X, 3.35, 0, 0.36, 0.12, 1.62, 0x2a2c2e);
    for (const a of [0, Math.PI]) p.board(1.45, 1.4, (c, w, h) => { box(c, 0, 0, w, h * 0.27, '#b8323a'); c.fillStyle = WHITE; c.beginPath(); c.roundRect(w * 0.05, h * 0.05, w * 0.12, h * 0.15, 4); c.fill(); box(c, w * 0.075, h * 0.075, w * 0.07, h * 0.055, '#b8323a'); write(c, 'Clark/Division', w * 0.58, h * 0.14, w * 0.74, h * 0.14, WHITE, { font: SANS, weight: 800 }); box(c, 0, h * 0.27, w, h * 0.17, WHITE); write(c, 'cta Red Line', w * 0.7, h * 0.36, w * 0.46, h * 0.09, '#1c1f22', { font: SANS, weight: 700 }); box(c, 0, h * 0.44, w, h * 0.56, '#e8dcc0'); write(c, 'NO TRAINS HERE TODAY', w / 2, h * 0.6, w * 0.84, h * 0.1, '#1c1f22', { font: SANS, weight: 800 }); write(c, 'They are down there. We are up here.', w / 2, h * 0.76, w * 0.86, h * 0.07, '#1c1f22', { font: SANS, weight: 600 }); write(c, 'Sedgwick is six blocks northwest.', w / 2, h * 0.88, w * 0.72, h * 0.07, '#1c1f22', { font: SANS, weight: 600 }); }, X + (a ? -0.175 : 0.175), 2.55, 0, { a, key: 'cdiv', px: 150 });
  }
}

/** The station house at North and Clybourn: a wedge of tan brick with a bowed front to the plaza, white letters and a red edge. */
export function northClybourn(k: Kit) {
  const front: XZ[] = [[87.9, 1040.8], [91.1, 1037], [93.6, 1032.6], [95.1, 1028.6], [95.9, 1024.5], [96.2, 1019.7]], rest: XZ[] = [[72.5, 1020], [72.4, 1021.7], [70.9, 1024.7]], ring = [...front, ...rest], y0 = k.ground(98.5, 1029), H = 4.8, tan = 0xb48655, band = 0xcdb58e;
  const p = k.at(85, 1027, 0, y0), D = p.draw, R = ring.map(([x, z]): XZ => [x - 85, z - 1027]); walls(D, R, -0.7, H, tan, B); flat(D, R, H, 0x77766f); p.block(R, -0.7, H);
  const len = front.slice(1).map((q, i) => Math.hypot(q[0] - front[i][0], q[1] - front[i][1])), all = len.reduce((a, b) => a + b, 0); let at = 0;
  R.forEach((a, i) => {
    const b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, bowed = i < 5;
    p.frame(mx, 0, mz, t); D.box(0.08, 4.25, 0, 0.16, 1.3, l + 0.12, band, B, 'k'); D.box(0.12, H + 0.08, 0, 0.42, 0.22, l + 0.3, 0xe2dccd); D.box(0.06, 0.2, 0, 0.12, 0.9, l + 0.1, 0x8a8478, CUT, 'kb');
    D.box(bowed ? 0.5 : 0.2, 3.52, 0, bowed ? 1 : 0.4, 0.14, l + (bowed ? 0.35 : 0.3), 0xc8202f); if (bowed) D.box(0.5, 3.43, 0, 0.9, 0.04, l, 0xe2dccd);
    if (l > 3) { const n = bowed ? 1 : Math.round(l / 4.2); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n, w = l / n - 1.35, door = bowed && i > 0 && i < 4; opening(D, 0, door ? 0.02 : 0.7, z, w, door ? 3.3 : 2.6, { frame: 0x9aa0a2, nx: door ? 2 : 3, ny: door ? 1 : 2, on: true, glass: 0x55636a }); if (door) { D.box(0.1, 2.45, z, 0.06, 0.1, w, 0x9aa0a2, 0, 'k'); for (const s of [1, -1]) D.beam([0.12, 0.9, z + s * 0.12], [0.12, 1.5, z + s * 0.12], 0.035, 0xdde0e0); } D.box(0.08, 1.7, z + w / 2 + 0.35, 0.16, 3.5, 0.55, 0xa87a4c, B, 'kb'); D.box(0.08, 1.7, z - w / 2 - 0.35, 0.16, 3.5, 0.55, 0xa87a4c, B, 'kb'); if (bowed) for (const s of [1, -1]) { D.box(0.24, 2.3, z + s * (w / 2 + 0.35), 0.14, 0.34, 0.14, 0x3a3d3f); D.box(0.24, 2.09, z + s * (w / 2 + 0.35), 0.11, 0.06, 0.11, 0xffc98a, M.LAMP); D.box(0.24, 2.51, z + s * (w / 2 + 0.35), 0.11, 0.06, 0.11, 0xffc98a, M.LAMP); } } }
    p.frame();
    if (bowed) { const from = at, c = Math.cos(t), s = Math.sin(t); at += l; p.board(l, 0.7, (q, w, h) => { box(q, 0, 0, w, h, '#cdb58e'); const u = w / l; const T = 'NORTH/CLYBOURN STATION', g = all / (T.length + 2); [...T].forEach((ch, e) => { const x = (g * (e + 1.5) - from) * u; if (ch !== ' ' && x > -h && x < w + h) { write(q, ch, x + 2, h * 0.53 + 2, g * u, h * 0.66, '#7a6646', { font: SANS, weight: 800 }); write(q, ch, x, h * 0.53, g * u, h * 0.66, WHITE, { font: SANS, weight: 800, lit: true }); } }); }, mx + c * 0.19, 4.25, mz - s * 0.19, { a: t, px: 100 }); }
  });
  // Light of the sconces on the piers, up and down.
  floods(k, p, R.slice(0, 5).flatMap((a, i): Pool[] => { const b = R[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), w = l - 1.35, c = Math.cos(t), s = Math.sin(t); return [1, -1].flatMap((e): Pool[] => { const z = e * (w / 2 + 0.35), x = (a[0] + b[0]) / 2 + c * 0.3 + s * z, v = (a[1] + b[1]) / 2 - s * 0.3 + c * z; return [{ x, z: v, y: 2.95, w: 0.95, h: 1.1, a: t, up: true, c: 0xa8702c }, { x, z: v, y: 1.25, w: 1.05, h: 1.75, a: t, c: 0xa8702c }]; }); }));
  // Two lamps on the plaza, tall posts with a pair of flat heads.
  for (const [x, z] of [[104.2, 1034.6], [101.6, 1023.4]]) { const t = k.at(x, z, 0.5), T = t.draw; if (Math.abs(t.y - y0) > 0.5) continue; T.box(0, 2.6, 0, 0.16, 5.4, 0.2, 0x6f7476); T.box(0, 5.32, 0, 0.12, 0.08, 1.9, 0x6f7476); for (const s of [1, -1]) T.box(0, 5.26, s * 0.62, 0.2, 0.05, 0.62, 0xeef3ff, M.LAMP); t.post(0, 0, 0.16, 0, 5.2); }
  // A round sign on the wall towards Clybourn Avenue, for those who come from there.
  const q = k.wall(70.9, 1024.7, 87.9, 1040.8, y0); for (const z of [-6]) q.board(1.6, 0.8, (c, w, h) => { box(c, 0, 0, w, h * 0.55, '#b8323a'); write(c, 'North/Clybourn', w / 2, h * 0.28, w * 0.86, h * 0.3, WHITE, { font: SANS, weight: 800 }); box(c, 0, h * 0.55, w, h * 0.45, WHITE); write(c, 'cta Red Line', w * 0.62, h * 0.78, w * 0.6, h * 0.22, '#1c1f22', { font: SANS, weight: 700 }); }, 0.2, 2.6, z, { px: 130 });
  // Tables and wire chairs on the plaza.
  for (const [x, z, a] of [[101.5, 1027.5, 0.4], [100.5, 1033.5, 1.3], [104.5, 1031, 2.2]]) { const t = k.at(x, z, a), T = t.draw; if (Math.abs(t.y - y0) > 0.4) continue; T.cyl(0, 0, 0.02, 0.05, 0.28, 0.26, 12, 0x8b9093); T.cyl(0, 0, 0.05, 0.72, 0.04, 0.04, 8, 0x8b9093); T.cyl(0, 0, 0.7, 0.75, 0.48, 0.48, 18, 0x9ea3a5); t.post(0, 0, 0.45, 0, 0.8); for (const s of [1, -1]) { T.box(s * 0.85, 0.45, 0, 0.44, 0.03, 0.46, 0xeceae2); T.box(s * 1.08, 0.7, 0, 0.03, 0.46, 0.46, 0xeceae2); for (const [u, v] of [[0.66, 0.2], [0.66, -0.2], [1.05, 0.2], [1.05, -0.2]]) T.beam([s * u, 0, v], [s * u, 0.45, v], 0.025, 0xeceae2); t.post(s * 0.88, 0, 0.24, 0, 0.8); } }
}
