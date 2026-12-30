import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, mine, win } from './facade';
import { LIME, house, plain, rnd, sash, words } from './townhouses';
import { box, write, type Kit, type Place } from './kit';
import { flat, type XZ } from './roofs';

/** Nettelhorst School at Broadway and Melrose, after photos: four storeys of red brick on a floor of yellow stone, a tall arched window over the entrance,
 *  corner bays under stone caps, a row of small arches toward Broadway; its yard with the picket fence that hangs full of rags, and the iron globe at the corner. */
const B = M.BRICK, CUT = M.CONCRETE, RED = 0xab5840, STONE = 0xd9c594, TILE = 0x8f4433, FRAME = 0x4a3227, FOOT = 4.2, STOREY = 4.25, H = 18.7, CAP = 17.1;
const RING: XZ[] = [[422.52, -2416.56], [422.36, -2378.15], [423.42, -2377.07], [434.4, -2377.3], [434.39, -2376.53], [438.81, -2376.65], [438.82, -2377.41], [449.33, -2377.63], [449.11, -2387.54], [450.63, -2387.68], [450.18, -2407.34], [448.5, -2407.21], [448.27, -2416.81], [438.36, -2416.58], [438.37, -2417.65], [431.66, -2417.55], [431.66, -2416.79]];

const pane = (S: Shape, y: number, z: number, w = 1.2, h = 2.35, seed = 0) => sash(S, y, z, w, h, seed, { trim: LIME, frame: FRAME, head: 0 });
/** Windows of one storey with a stone band under them and one over them. */
function row(S: Shape, floor: number, zs: number[], w = 1.2, bands = true) {
  const y = FOOT + STOREY * floor + 1.05, a = Math.min(...zs) - w / 2 - 0.3, b = Math.max(...zs) + w / 2 + 0.3;
  zs.forEach((z) => pane(S, y, z, w, 2.35, floor * 9 + z)); if (bands) for (const v of [y - 0.12, y + 2.5]) S.box(0.05, v, (a + b) / 2, 0.14, 0.22, b - a, LIME, CUT, 'k');
}
const low = (S: Shape, zs: number[], w = 1.25) => zs.forEach((z) => win(S, 0.05, 1.35, z, w, 1.8, { cols: 1, rows: 2, frame: FRAME, trim: LIME, lit: rnd(z * 3) > 0.4 }));

export function school(k: Kit) {
  const S0 = house(k, { ring: RING, y: 5.3, h: H, wall: RED, side: RED, to: [[0, 1], [1, 0]], parapet: 1, coping: LIME }, (S, l, i, p) => {
    S.quad([0, FOOT, l / 2], [0, FOOT, -l / 2], [0, CAP, -l / 2], [0, CAP, l / 2], RED, B); S.quad([0.05, -1, l / 2 + 0.05], [0.05, -1, -l / 2 - 0.05], [0.05, FOOT, -l / 2 - 0.05], [0.05, FOOT, l / 2 + 0.05], STONE, M.STONE); S.quad([-0.1, CAP, l / 2], [-0.1, CAP, -l / 2], [-0.02, H, -l / 2], [-0.02, H, l / 2], TILE, M.TILE);
    S.box(0.08, FOOT, 0, 0.26, 0.26, l + 0.1, LIME, CUT, 'k'); S.box(0.22, CAP, 0, 0.6, 0.34, l + 0.4, LIME, CUT, 'k'); S.box(0.1, CAP - 0.42, 0, 0.3, 0.44, l + 0.18, LIME, CUT, 'k'); S.box(0.08, 0.12, 0, 0.2, 0.7, l + 0.1, 0xb8a679, CUT, 'k');
    if (i === 2) { // left of the entrance: stairs behind a plain wall
      for (const [y, h] of [[FOOT - 1.6 + STOREY, 2.1], [FOOT - 1.4 + STOREY * 2, 2.1], [FOOT - 1.2 + STOREY * 3, 2]]) pane(S, y - 1.4, -l / 2 + 0.95, 0.95, h, y); pane(S, FOOT + STOREY * 2 + 1.05, l / 2 - 3, 1.1, 2.2, 8); S.box(0.05, FOOT + STOREY * 2 + 0.75, 0.6, 0.12, 0.16, l - 2.4, LIME, CUT, 'k'); low(S, [-l / 2 + 1, l / 2 - 1.6], 1); p.board(0.7, 0.5, (c, W, h) => { box(c, 0, 0, W, h, '#efe9da'); for (let j = 0; j < 4; j++) box(c, W * 0.12, h * (0.2 + j * 0.17), W * 0.76, h * 0.06, '#8d8577'); }, 0.09, 4.6, -1.5, { on: true, key: 'nplate', px: 60 });
    } else if (i === 4) entrance(S, p);
    else if (i === 6) { const zs = [l / 2 - 1.3, l / 2 - 3.2, l / 2 - 5.1]; for (const f of [0, 1, 2]) row(S, f, zs); row(S, 2, [-l / 2 + 1.7], 1.35, false); low(S, zs, 1.1); low(S, [-l / 2 + 1.8], 1.7); p.board(2.7, 0.62, (c, W, h) => { box(c, 0, 0, W, h, '#15171a'); write(c, 'READ TO SOMEBODY TODAY', W / 2, h / 2, W * 0.92, h * 0.5, '#ff4a3a', { lit: true, weight: 700 }); }, 1.25, 4.72, -l / 2 + 1.9, { on: true, px: 90 }); S.box(1.12, 4.72, -l / 2 + 1.9, 0.22, 0.72, 2.8, 0x15171a); }
    else if (i === 7) { for (const f of [0, 1, 2]) row(S, f, [-1.2, -3.4], 1.2, f < 2); low(S, [2.2, -1.2, -3.4]); }
    else if (i === 9) { // Broadway: nine small arches under the roof, a stone balcony below them
      const n = 9, w = 1.12; for (let j = 0; j < n; j++) { const z = (j - (n - 1) / 2) * 1.52; win(S, 0, FOOT + STOREY * 2 + 0.9, z, w, 2.7, { arch: true, cols: 1, rows: 2, frame: FRAME, trim: LIME, sill: false, surround: 0.12, lit: j % 3 !== 1 }); } for (let j = 0; j <= n; j++) S.cyl(0.14, (j - n / 2) * 1.52, FOOT + STOREY * 2 + 0.85, FOOT + STOREY * 2 + 2.8, 0.13, 0.11, 7, LIME, CUT); S.box(0.16, FOOT + STOREY * 2 + 0.7, 0, 0.46, 0.3, n * 1.52 + 0.7, LIME, CUT, 'k'); for (const s of [1, -1]) S.box(0.3, FOOT + STOREY * 2 + 0.25, s * 1.2, 0.5, 0.7, 0.3, LIME, CUT, 'k');
      for (const f of [0, 1]) for (const c of [-6.6, 0, 6.6]) row(S, f, [c - 1.55, c, c + 1.55], 1.15); low(S, [-8, -6, -2, 0, 2, 6, 8]);
    } else if (i === 11) { for (const f of [0, 1, 2]) row(S, f, [-2, 0, 2]); low(S, [-2, 0, 2]); }
  }), p = S0.p;
  // Corner bays from the second storey to the third, under a heavy stone cap.
  for (const [x, z, r] of [[448.35, -2378.65, 2.65], [424, -2378.6, 2.05]] as const) {
    const ring: XZ[] = Array.from({ length: 8 }, (_, i) => { const a = -(i + 0.5) * (Math.PI / 4); return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }), q = mine(p, ring), y0 = FOOT, y1 = FOOT + STOREY * 2 + 0.55; p.block(q, y0, y1);
    each(p, q, (S, l) => { S.quad([0, y0, l / 2], [0, y0, -l / 2], [0, y1, -l / 2], [0, y1, l / 2], RED, B); for (const f of [0, 1]) { pane(S, FOOT + STOREY * f + 1.05, 0, Math.min(1.25, l - 0.5), 2.35, f + x); for (const e of [0.93, 3.55]) S.box(0.05, FOOT + STOREY * f + e, 0, 0.14, 0.22, l + 0.05, LIME, CUT, 'k'); } S.box(0.12, y1 - 0.35, 0, 0.32, 0.4, l + 0.14, LIME, CUT, 'k'); S.box(0.3, y1, 0, 0.68, 0.36, l + 0.5, LIME, CUT, 'k'); });
    p.frame(); flat(p.draw, q, y1 + 0.18, LIME, CUT); flat(p.draw, q, y0 + 0.01, LIME, CUT);
  }
  annexe(k); yard(k);
}
/** Stone porch, the name on blue, three lights over it and the tall arch above those. */
function entrance(S: Shape, p: Place) {
  const y2 = FOOT + 1.2, y3 = FOOT + STOREY + 1.15; for (const s of [1, -1]) { S.box(0.35, 1.7, s * 1.75, 0.7, 4.4, 0.7, STONE, M.STONE, 'k'); S.cyl(0.75, s * 1.05, 0.9, 3.05, 0.17, 0.15, 10, 0xe6d8b2, CUT); S.box(0.7, 0.45, s * 1.05, 0.5, 0.95, 0.5, STONE, CUT); }
  S.box(0.5, 3.55, 0, 1, 0.95, 4.2, STONE, CUT, 'k'); S.box(0.56, 4.1, 0, 1.2, 0.2, 4.5, LIME, CUT, 'k'); S.box(0.35, 4.4, 0, 0.8, 0.45, 3.4, LIME, CUT, 'k'); words(p, 'NETTELHORST SCHOOL', 1.015, 3.6, 0, 2.7, 0.44, '#ffffff', '#27418a', { weight: 700 });
  S.quad([0.06, 0, 1.4], [0.06, 0, -1.4], [0.06, 3.1, -1.4], [0.06, 3.1, 1.4], 0x2a2623); win(S, 0.07, 0.1, 0, 1.9, 2.75, { cols: 2, rows: 2, frame: 0x3a5aa0, sill: false, lit: true }); S.box(0.6, 0.02, 0, 1.6, 0.24, 3.4, LIME, CUT, 'k');
  for (const u of [-0.95, 0, 0.95]) pane(S, y2, u, 0.8, 2.5, u); for (const v of [y2 - 0.12, y2 + 2.65]) S.box(0.05, v, 0, 0.16, 0.26, 3.5, LIME, CUT, 'k');
  const R = 1.4, sp = y3 + 3.3; win(S, 0, y3, 0, R * 2, sp + R - y3, { arch: true, cols: 3, rows: 4, frame: 0x7d5236, trim: LIME, lit: true }); S.box(0.07, sp - 0.1, 0, 0.08, 0.2, R * 2, 0x7d5236, 0, 'k'); S.box(0.05, y3 - 0.2, 0, 0.18, 0.4, 3.9, LIME, CUT, 'k');
  const N = 12, P = (t: number, e: number, d: number) => [d, sp + Math.sin(t) * e, Math.cos(t) * e]; for (let j = 0; j < N; j++) { const a = (Math.PI * j) / N, b = (Math.PI * (j + 1)) / N; S.quad(P(a, R + 0.1, 0.14), P(a, R + 0.42, 0.14), P(b, R + 0.42, 0.14), P(b, R + 0.1, 0.14), 0xc0674a, B); S.quad(P(a, R + 0.42, 0.14), P(a, R + 0.42, 0), P(b, R + 0.42, 0), P(b, R + 0.42, 0.14), LIME); } for (const s of [1, -1]) { S.cyl(0.14, s * (R + 0.26), y3, sp, 0.16, 0.14, 8, LIME, CUT); S.box(0.14, sp, s * (R + 0.26), 0.3, 0.22, 0.44, LIME, CUT, 'k'); }
}
/** The long wing on Aldine Avenue: the same brick, plain rows of windows. */
function annexe(k: Kit) {
  const ring: XZ[] = [[353.15, -2395.01], [353.35, -2381.9], [373.32, -2382.2], [373.21, -2387.23], [377.47, -2387.35], [378.01, -2358.54], [399.96, -2358.98], [399.5, -2377.57], [390.96, -2377.34], [390.73, -2386.94], [415.73, -2387.35], [415.83, -2380.18], [422.23, -2380.28], [422.25, -2414.43], [386.2, -2413.9], [386.1, -2396], [357.05, -2395.8], [356.76, -2407.64], [354.16, -2407.5], [354.26, -2400.8], [357.01, -2400.77], [357.11, -2394.99]];
  house(k, { ring, y: 5.2, h: 13.6, wall: 0xa95a42, side: 0xa95a42, to: [[1, 0], [-1, 0], [0, 1], [0, -1]], parapet: 0.8, coping: LIME }, (S, l) => { S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, 13.6, -l / 2], [0, 13.6, l / 2], 0xa95a42, B); for (const y of [4.1, 12.6]) S.box(0.04, y, 0, 0.12, 0.2, l + 0.04, LIME, CUT, 'k'); const n = Math.floor(l / 3); for (let f = 0; f < 3; f++) for (let j = 0; j < n; j++) plain(S, 1.3 + f * 4.1, -l / 2 + (l * (j + 0.5)) / n, 1.7, 1.9, rnd(j * 7 + f * 3 + l) > 0.5); });
}

/** The yard: a red court, a climbing frame, benches; the fence with its rags; and the globe of iron bands with a silver ball in it, on a rough stone. */
const RAGS = ['#d23c3a', '#ec7f33', '#f0b93a', '#e9dc9a', '#4f9a4b', '#2f7fbd', '#3f4fa3', '#7a4aa0', '#d94f93', '#e8e2d4', '#c9486a', '#2a9a93'];
function yard(k: Kit) {
  const p = k.at(446.5, -2353.5), S = p.draw, iron = 0x1d2022;
  const legs: [XZ, XZ][] = [[[0, -23.4], [0, 0]], [[0, 0], [-29.5, 0.6]]]; let n0 = 0;
  for (const [[ax, az], [bx, bz]] of legs) {
    const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 2.9), t = Math.atan2(bx - ax, bz - az), at = (e: number, h: number) => { const x = ax + (bx - ax) * e, z = az + (bz - az) * e; return [x, p.under(x, z) + h, z]; };
    for (let j = 0; j < n; j++, n0++) {
      const e0 = j / n, e1 = (j + 1) / n, a = at(e0, 0), b = at(e1, 0), m = Math.round((l / n) / 0.16), dx = ((bx - ax) / l) * 0.016, dz = ((bz - az) / l) * 0.016;
      S.box(a[0], a[1] + 0.68, a[2], 0.17, 1.5, 0.17, iron, 0, 'b'); S.cyl(a[0], a[2], a[1] + 1.43, a[1] + 1.6, 0.12, 0.01, 4, iron); if (j === n - 1) { S.box(b[0], b[1] + 0.68, b[2], 0.17, 1.5, 0.17, iron, 0, 'b'); S.cyl(b[0], b[2], b[1] + 1.43, b[1] + 1.6, 0.12, 0.01, 4, iron); }
      for (const h of [0.16, 1.12]) S.beam([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.045, iron); for (let i = 1; i < m; i++) { const q = at(e0 + ((e1 - e0) * i) / m, 0); S.quad([q[0] - dx, q[1] + 0.05, q[2] - dz], [q[0] + dx, q[1] + 0.05, q[2] + dz], [q[0] + dx, q[1] + 1.3, q[2] + dz], [q[0] - dx, q[1] + 1.3, q[2] - dz], iron); }
      // Every stretch belongs to one class and one colour.
      const c0 = RAGS[(n0 * 5) % 12], c1 = RAGS[(n0 * 5 + 1) % 12]; p.board(l / n - 0.2, 1, (c, W, Hh) => { c.clearRect(0, 0, W, Hh); const r = (q: number) => rnd(q + n0 * 37); for (let i = 0; i < 64; i++) { const x = W * r(i), w = W * (0.018 + r(i + 90) * 0.022), h = Hh * (0.35 + r(i + 200) * 0.55), y = Hh * r(i + 300) * 0.16; c.fillStyle = r(i + 400) < 0.72 ? c0 : r(i + 500) < 0.6 ? c1 : '#f3ede0'; c.save(); c.translate(x, y); c.rotate((r(i + 600) - 0.5) * 0.22); c.fillRect(-w / 2, 0, w, h); c.fillStyle = 'rgba(0,0,0,.13)'; c.fillRect(w * 0.18, 0, w * 0.3, h); c.restore(); } }, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.72, (a[2] + b[2]) / 2, { a: t, both: true, cut: true, key: `rag${n0 % 12}`, px: 90 });
      p.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.2, Math.max(a[1], b[1]) + 1.4);
    }
  }
  { const x = -2.1, z = -2.1, y = p.under(x, z); S.cyl(x, z, y - 0.1, y + 1.75, 0.42, 0.42, 14, 0x4a3530, M.GLOSS); const rock = (h: number, r: number) => [0, 1, 2, 3].map((i) => { const a = i * (Math.PI / 2) + 0.3; return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]; }), L = [rock(1.75, 0.5), rock(2.9, 0.44), rock(4, 0.47), rock(4.55, 0.4)]; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) S.quad(L[j][(i + 1) % 4], L[j][i], L[j + 1][i], L[j + 1][(i + 1) % 4], j % 2 ? 0xa87a4e : 0x9c6e44, M.ROCK); S.quad(L[3][0], L[3][3], L[3][2], L[3][1], 0xa87a4e, M.ROCK); p.post(x, z, 0.5, y, y + 4.6);
    const c = [x, y + 5.35, z], R = 0.88, band = (u: number[], v: number[]) => S.tube(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return [0, 1, 2].map((e) => c[e] + (u[e] * Math.cos(a) + v[e] * Math.sin(a)) * R); }), Array(17).fill(0.05), 5, 0x2f2b2a, M.GLOSS); for (const a of [0.2, 1.25, 2.3]) band([Math.cos(a), 0.18, Math.sin(a)], [0, 1, 0]); band([1, 0.12, 0], [0, -0.1, 1]); band([0.8, 0.6, 0], [0, 0.1, 1]); S.ball(c[0], c[1] + 0.35, c[2], 0.3, 0.3, 0.3, 12, 0xc9cdd0, M.GLOSS); }
  // Court, painted on the asphalt.
  const q = (x: number, z: number, h: number) => [x, p.under(x, z) + h, z], slab = (x0: number, z0: number, x1: number, z1: number, h: number, c: number) => { const m = Math.max(1, Math.round((x1 - x0) / 4)), e = Math.max(1, Math.round((z1 - z0) / 4)); for (let i = 0; i < m; i++) for (let j = 0; j < e; j++) { const u = (a: number) => x0 + ((x1 - x0) * a) / m, v = (a: number) => z0 + ((z1 - z0) * a) / e; S.quad(q(u(i), v(j + 1), h), q(u(i + 1), v(j + 1), h), q(u(i + 1), v(j), h), q(u(i), v(j), h), c, CUT); } };
  slab(-25, -17.5, -6, -5.5, 0.03, 0xa8524d); for (const [a, b, c, d] of [[-24.6, -17.1, -6.4, -17], [-24.6, -6, -6.4, -5.9], [-24.6, -17.1, -24.5, -5.9], [-6.5, -17.1, -6.4, -5.9], [-15.55, -17.1, -15.45, -5.9]]) slab(a, b, c, d, 0.045, 0xefe9da);
  // Climbing frame: two platforms, a slide, a bridge, a roof.
  { const x0 = -26, z0 = -20.4, y = p.under(x0, z0), green = 0x2f6b4a, tan = 0xc9a878, box_ = (x: number, h: number, z: number, a: number, b: number, c: number, col: number, m = 0) => S.box(x0 + x, y + h, z0 + z, a, b, c, col, m); for (const u of [0, 4.6]) { for (const a of [-0.7, 0.7]) for (const b of [-0.7, 0.7]) S.beam([x0 + u + a, y, z0 + b], [x0 + u + a, y + 2.9, z0 + b], 0.11, green); box_(u, 1.3, 0, 1.6, 0.1, 1.6, tan, M.BOARDS); p.box(x0 + u, y + 0.65, z0, 1.5, 1.3, 1.5, green, M.BOARDS, 'tb'); for (const s of [1, -1]) S.quad([x0 + u - 0.95, y + 2.75, z0 + s * 0.95], [x0 + u + 0.95, y + 2.75, z0 + s * 0.95], [x0 + u + 0.95, y + 3.5, z0], [x0 + u - 0.95, y + 3.5, z0], 0xc8453a, 0, true); }
    box_(2.3, 1.3, 0, 3, 0.08, 0.9, tan, M.BOARDS); for (const s of [1, -1]) S.beam([x0 + 0.8, y + 2.1, z0 + s * 0.45], [x0 + 3.8, y + 2.1, z0 + s * 0.45], 0.05, green); S.quad([x0 + 5.4, y + 1.35, z0 + 0.35], [x0 + 7.8, y + 0.2, z0 + 0.35], [x0 + 7.8, y + 0.2, z0 - 0.35], [x0 + 5.4, y + 1.35, z0 - 0.35], 0xf0b93a, M.GLOSS, true); for (const s of [1, -1]) S.beam([x0 + 5.4, y + 1.5, z0 + s * 0.38], [x0 + 7.8, y + 0.35, z0 + s * 0.38], 0.09, 0xe0a22a); }
  for (const x of [-12.5, -9.5]) { const y = p.under(x, -21.6); p.box(x, y + 0.42, -21.6, 1.8, 0.08, 0.45, 0x8a5a3a, M.BOARDS); for (const s of [1, -1]) S.box(x + s * 0.7, y + 0.2, -21.6, 0.08, 0.42, 0.4, iron, 0, 'b'); } for (const [x, c] of [[-15.4, 0x3a5aa0], [-6.6, 0x3a5aa0]] as const) { const y = p.under(x, -21.7); p.box(x, y + 0.3, -21.7, 1.5, 0.6, 0.8, c); S.box(x, y + 0.6, -21.7, 1.56, 0.1, 0.86, 0xb3432c); for (let i = 0; i < 4; i++) S.ball(x - 0.5 + i * 0.33, y + 0.78, -21.7, 0.22, 0.24, 0.24, 6, 0x4f8a43, M.FOLIAGE); }

}
