import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { portal } from './churches';
import { person } from './figures';
import { blade, box, front, label, lamplight, marquee, plinth, railing, SERIF, warm, windows, write, type Draw, type Kit, type Place } from './kit';
import { fascia, ground } from './lakeview';
import { bar, flat, inset, pitched, skirt, stage, walls, type XZ } from './roofs';
import { cut } from './statues';
import { light, sash } from './windows';

const G = M.GLOSS, B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, ROOF = M.SHINGLE, Q = Math.PI / 2;
/** World outline to the frame of a place. */
const mine = (p: Place, ring: XZ[]) => ring.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
/** Go along the walls of an outline: the drawing frame has +x out of the wall and its middle at the origin. */
function each(p: Place, ring: XZ[], f: (D: Shape, l: number, i: number) => void) {
  ring.forEach((q, i) => { const r = ring[(i + 1) % ring.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); p.frame((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, Math.atan2(-(r[0] - q[0]), -(r[1] - q[1]))); f(p.draw, l, i); });
  p.frame();
}

/** Four arches with heads between them, saved from a theatre by Adler and Sullivan, at the door of the comedy club. */
export function secondCity(k: Kit) {
  const p = k.wall(1253.6, 946.4, 1253.1, 910), D = p.draw, clay = 0xd9c6a0, css = '#d9c6a0', z0 = 3.4;
  p.box(0.4, 3.5, z0, 0.8, 7.6, 17.2, clay, CUT, 'kb'); D.box(0.5, 7.4, z0, 1.2, 0.4, 17.8, 0xe8d9b8);
  p.board(16.8, 6.8, (c, W, H) => {
    box(c, 0, 0, W, H, css);
    for (let i = 0; i < 4; i++) {
      const x = W * (0.125 + i * 0.25), r = W * 0.094, y = H * 0.44;
      for (const [q, col] of [[r * 1.2, '#b99f6d'], [r * 1.12, css], [r * 1.05, '#b99f6d']] as [number, string][]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - q, H); c.lineTo(x - q, y); c.arc(x, y, q, Math.PI, 0); c.lineTo(x + q, H); c.fill(); }
      c.save(); c.beginPath(); c.moveTo(x - r, H); c.lineTo(x - r, y); c.arc(x, y, r, Math.PI, 0); c.lineTo(x + r, H); c.clip(); lamplight(c, x - r, y - r, r * 2, H, '#33302c'); box(c, x - r, H * 0.5, r * 2, H * 0.02, '#2a211a'); box(c, x - r * 0.04, H * 0.5, r * 0.08, H, '#2a211a'); for (const s of [1, -1]) box(c, x + s * r * 0.94 - r * 0.06, y, r * 0.12, H, '#2a211a'); c.restore();
      for (let e = 0; e < 11; e++) { const a = Math.PI * (e + 0.5) / 11; c.fillStyle = '#a88d5b'; c.beginPath(); c.arc(x - Math.cos(a) * r * 1.16, y - Math.sin(a) * r * 1.16, r * 0.05, 0, 7); c.fill(); }
    }
    for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? '#c7b184' : '#b99f6d'; c.fillRect((W * i) / 60, H * 0.035, W / 60 - 2, H * 0.05); }
  }, 0.815, 3.4, z0, { px: 60 });
  for (let i = 0; i < 5; i++) { const z = z0 - 8.2 + i * 4.1; D.tube([[0.8, 6.1, z], [0.95, 6.1, z]], [0.52, 0.46], 14, 0xc7b184); D.ball(1.02, 6.12, z, 0.24, 0.32, 0.25, 10, 0xe8d9b8, CUT); D.ball(1.08, 5.96, z, 0.2, 0.18, 0.2, 8, i % 2 ? 0xb99f6d : 0xe8d9b8, CUT); }
  fascia(p, 'THE SECOND CITY', z0, 9, 15.4, 1.9, '#ffffff', '#b3271f', { lit: true, out: 0.45, border: '#1b1a19' });
  blade(p, 'SECOND CITY', { z: -9.5, y: 6.6, h: 9.6, d: 1.5, body: 0x1b1a19, css: '#1b1a19', color: '#ffd977', edge: 0xb3271f });
}

export function zanies(k: Kit) {
  const p = k.wall(1257.6, 1054.7, 1257.5, 1047.7), C = ['#ff5a4d', '#ffb02e', '#ffe45c', '#63d471', '#54b6ff', '#c986ff'];
  ground(p, 0, 7, 3.4, 'pdp', { wall: '#1a1a1c', frame: '#0c0c0d', base: '#2a2a2c', solid: 0x1a1a1c, posters: ['#c0392b', '#2f6fb0'] });
  p.draw.box(0.2, 4.75, 0, 0.4, 2, 6.9, 0x141416, 0, 'k');
  p.board(6.8, 1.9, (c, W, H) => { box(c, 0, 0, W, H, '#141416'); [...'ZANIES'].forEach((t, i) => write(c, t, W * (0.13 + i * 0.148), H * 0.42, W * 0.13, H * 0.6, C[i], { lit: true })); write(c, 'COMEDY NIGHT CLUB', W / 2, H * 0.85, W * 0.6, H * 0.16, '#f4f1e8', { lit: true, weight: 700 }); }, 0.42, 4.75, 0, { px: 110 });
  marquee(p, { w: 4.6, d: 1.5, y: 2.75, h: 0.85, name: '', lines: ['TWO SHOWS TONIGHT'], body: 0x141416, css: '#141416', gold: 0xc0392b, rods: false });
}

/** The old front on the park side has a portico, the new one on Clark Street a glass hall in a white frame. */
export function history(k: Kit) {
  const p = k.wall(1573.9, 902.1, 1563.4, 879.5), D = p.draw, st = 0xe8dfca, X = 4.6;
  p.floor(0, -7.4, X + 0.6, 7.4, 1.02, st, CUT, 1.2); p.stairs(X + 2.6, 0, 0, X + 0.6, 1.02, 0, 14.4, st, CUT);
  for (const z of [-6.6, -4, -1.4, 1.4, 4, 6.6]) { p.column(X, z, 1, 9.6, 0.46, st, CUT, 16); D.box(X, 1.12, z, 1.15, 0.3, 1.15, st); D.box(X, 9.7, z, 1.15, 0.3, 1.15, st); } for (const s of [1, -1]) D.box(0.12, 5.4, s * 6.6, 0.3, 8.8, 0.9, st, CUT, 'kb');
  p.box(X / 2 + 0.2, 10.5, 0, X + 1.2, 1.4, 14.8, st, CUT); pitched(D, [X + 0.8, 0], [-0.4, 0], 7.6, 11.2, 14.2, 0x6c7468, ROOF, { wall: st, wallCode: CUT, over: 0.3 }); D.disc(X + 0.84, 12.3, 0, 0.7, 18, 0xcdbf9f);
  p.frame(0, 1.02, 0); portal(p, 0, 0, 2.4, 5.2, st, { d: 0.35 }); for (const z of [-4.6, 4.6]) light(D, 0, 1.6, z, 1.9, 4.6, { trim: st, plain: 0x2b343b }); p.frame();
  const c = k.wall(1487.7, 864.2, 1521.3, 936.9), E = c.draw; c.block([[0, -40], [0.2, -40], [0.2, 40], [0, 40]], -0.4, 3.6);
  c.box(0.35, 5.2, -6, 0.7, 11, 17, 0xf0eee6, 0, 'kb'); c.board(16, 9.4, (q, W, H) => { box(q, 0, 0, W, H, '#f0eee6'); for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) lamplight(q, (W * (i + 0.05)) / 8, (H * (j + 0.05)) / 5, (W * 0.9) / 8, (H * 0.9) / 5, '#4a606b'); box(q, W * 0.375, H * 0.72, W * 0.25, H * 0.28, '#2a2d2f'); for (const i of [0, 1]) lamplight(q, W * (0.385 + i * 0.122), H * 0.74, W * 0.108, H * 0.25, '#3a4146'); }, 0.715, 4.8, -6, { px: 44 });
  fascia(c, 'CHICAGO HISTORY MUSEUM', 18, 10.4, 30, 2, '#ffffff', '#7a3a2c', { lit: true, out: 0.15 }); E.box(1.7, 3.4, -6, 2.2, 0.22, 9, 0xf0eee6);
  // Plain brick with tall windows along the sidewalk, where the map has shops.
  for (const [z, w] of [[21.4, 37], [-27.23, 25.3]]) { E.box(0.06, 2, z, 0.12, 4.9, w, 0x966a58, M.BRICK, 'kb'); E.box(0.1, 4.5, z, 0.24, 0.2, w + 0.04, 0xe8dfca, CUT, 'k'); E.box(0.09, 0.2, z, 0.18, 1, w + 0.04, 0xb9ae99, CUT, 'kb'); for (let i = 0, n = Math.round(w / 4.2); i < n; i++) { const u = z - w / 2 + (w * (i + 0.5)) / n; E.box(0.14, 2.5, u, 0.06, 2.9, 1.9, 0xe8dfca, 0, 'k'); E.box(0.18, 2.5, u, 0.05, 2.6, 1.6, i % 3 ? 0x2b343b : 0x8a7446, i % 3 ? M.GLASS : M.SIGN, 'k'); E.box(0.21, 2.5, u, 0.03, 2.6, 0.08, 0xe8dfca, 0, 'ktb'); } }
  // Glass in the rounded south corner.
  for (const [ax, az, bx, bz] of [[1521.3, 936.9, 1525.6, 940.7], [1525.6, 940.7, 1530.3, 941.2], [1530.3, 941.2, 1532.7, 940.1], [1532.7, 940.1, 1536.1, 935.9]]) { const g = k.wall(ax, az, bx, bz, c.y), l = Math.hypot(bx - ax, bz - az); g.draw.box(0.05, 6, 0, 0.1, 12.6, l, 0xf0eee6, 0, 'kb'); g.board(l, 12, (q, W, H) => { box(q, 0, 0, W, H, '#f0eee6'); const n = Math.max(2, Math.round(l / 1.6)); for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) lamplight(q, (W * (i + 0.05)) / n, (H * (j + 0.04)) / 6, (W * 0.9) / n, (H * 0.92) / 6, '#4a606b'); }, 0.115, 6, 0, { px: 30 }); }
}

/** Brick and limestone, a slate mansard with dormers, and an iron fence. */
export function playboy(k: Kit) {
  const p = k.wall(1744.8, 1443.4, 1744.4, 1418.9), D = p.draw, st = 0xddd3bd, css = '#ddd3bd', H = 17.8;
  p.box(0.12, 2.1, 0, 0.24, 4.6, 24.5, st, ST, 'k'); D.box(0.25, 4.5, 0, 0.6, 0.35, 24.9, 0xe9e1cf, CUT, 'k');
  p.board(23.6, 3.7, windows(9, { wall: css, trim: '#cdbf9f', arch: true, lit: 0.6, w: 0.5, top: 0.12, foot: 0.86 }), 0.25, 2.25, 0, { px: 44 });
  p.box(0.75, 2.2, 0, 1.5, 4.8, 4.4, st, CUT, 'kb'); D.box(0.85, 4.75, 0, 2, 0.4, 5, 0xe9e1cf); D.box(1.53, 1.35, 0, 0.08, 2.8, 2, 0x1d2420); for (const s of [1, -1]) { D.box(1.58, 1.35, s * 0.48, 0.06, 2.6, 0.88, 0x2c3a32); D.box(1.62, 1.2, s * 0.1, 0.05, 0.22, 0.06, 0xd9b45a, G); p.column(1.75, s * 1.65, -0.1, 4.5, 0.2, st, CUT, 12); } D.box(1.63, 1.85, -0.48, 0.03, 0.26, 0.5, 0xd9b45a, G);
  for (let i = 0; i < 9; i++) D.cyl(1.6, -2.1 + i * 0.525, 4.95, 5.7, 0.07, 0.05, 6, st); D.box(1.6, 5.75, 0, 0.24, 0.14, 4.6, 0xe9e1cf);
  // The front range only: the roof behind is flat.
  const R: XZ[] = [[-9.5, 12.2], [-9.5, -12.2], [0.1, -12.2], [0.1, 12.2]].reverse() as XZ[]; const slate = 0x55606a;
  skirt(D, inset(R, 0.2), H - 0.1, H + 3.6, 1.5, slate, ROOF, 0x6b7074); D.box(0.12, H, 0, 0.7, 0.5, 24.8, 0xe9e1cf, CUT);
  for (const z of [-9.2, -4.6, 0, 4.6, 9.2]) { D.box(-1, H + 1.6, z, 1.7, 2.1, 1.5, st, CUT, 'b'); p.board(1, 1.5, (c, W, h) => { box(c, 0, 0, W, h, css); lamplight(c, W * 0.12, h * 0.1, W * 0.76, h * 0.82); box(c, W * 0.47, 0, W * 0.06, h, css); box(c, 0, h * 0.5, W, h * 0.05, css); }, -0.13, H + 1.6, z, { key: 'dorm' }); pitched(D, [0, z], [-1.9, z], 0.95, H + 2.65, H + 3.4, slate, ROOF, { wall: st, over: 0.1 }); }
  p.block([[1.4, -1.1], [1.66, -1.1], [1.66, 1.1], [1.4, 1.1]], -0.2, 2.8); for (const s of [1, -1]) p.post(1.75, s * 1.65, 0.2, 0, 4.4);
  railing(p, [[4.6, 13], [4.6, 2.2]], 1.5, 0x1d2420); railing(p, [[4.6, -2.2], [4.6, -13]], 1.5, 0x1d2420); for (const s of [1, -1]) { p.box(4.6, 0.8, s * 2.2, 0.6, 2.1, 0.6, st, CUT, 'b'); D.ball(4.6, 2.1, s * 2.2, 0.28, 0.28, 0.28, 10, st); }
}

/** The Archbishop's House: red brick and sandstone with steep roofs, and exactly nineteen chimneys. */
export const CHIMNEYS: XZ[] = [[1780.2, 1006.2], [1780.4, 1012.4], [1780.6, 1019.8], [1786.2, 1004.6], [1785.6, 1021.6], [1789.6, 1011.2], [1791.8, 998.4], [1792.6, 1017], [1796.4, 1005], [1796.2, 1021], [1798.4, 1011.6], [1801.2, 1017.4], [1802.8, 1005.4], [1803.6, 1021.2], [1805.2, 1011.8], [1807.4, 1006.8], [1807.2, 1016.4], [1809.4, 1012.6], [1787.8, 1016.4]];
export function archbishop(k: Kit) {
  const p = k.at(1795, 1012, 0, 6.45), D = p.draw, b = 0x98594a, st = 0xb98c6a, slate = 0x5b6468, E = 9.4;
  const R = mine(p, [[1777.9, 1003.6], [1778.2, 1023.2], [1788.9, 1023], [1789.9, 1024.4], [1791.8, 1025.2], [1793.9, 1024.4], [1794.7, 1022.9], [1807.9, 1022.6], [1807.8, 1017.7], [1810.5, 1017.7], [1810.5, 1013.7], [1811.7, 1012.8], [1811.5, 1006.6], [1807.4, 1003], [1794.6, 1003.2], [1794.5, 995.7], [1788.8, 995.9], [1788.9, 1000], [1785.4, 1000.1], [1783.7, 1001.8], [1783.7, 1003.4]]);
  walls(D, R, -0.6, E, b, B); p.block(R, -0.6, E + 1); p.block([[-15.5, -7], [15, -7], [15, 9], [-15.5, 9]], E, E + 4.5);
  each(p, R, (S, l, i) => {
    S.box(0.06, 0.35, 0, 0.12, 1.5, l + 0.1, st, ST, 'kb'); for (const [y, h] of [[4.55, 0.24], [E - 0.2, 0.5]]) S.box(0.09, y, 0, 0.22, h, l + 0.16, st, CUT, 'k');
    if (l < 1.8) return;
    const n = Math.max(1, Math.round(l / 2.5)); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; if (i === 14 && l < 6 && j === 0) { continue; } if (i === 15) continue; for (const y of [1.5, 5.4]) sash(S, 0, y, z, Math.min(1.2, l * 0.4), 2.2, st, (i * 3 + j * 5 + Math.round(y)) % 5 === 0); }
  });
  // Roofs: a slope all round, gables over the bays.
  skirt(D, mine(p, [[1777.9, 1003.6], [1778.1, 1023.1], [1807.9, 1022.7], [1811.6, 1013.4], [1811.5, 1006.6], [1807.4, 1003.1]]), E, E + 4.4, 3.1, slate, ROOF, 0x565d60);
  const gab = (x: number, z: number, a: number, w: number, h: number, back: number) => { const c = Math.cos(a), s = Math.sin(a); pitched(D, [x, z], [x - c * back, z + s * back], w / 2, E, E + h, slate, ROOF, { wall: b, wallCode: B, over: 0.2 }); p.frame(x, 0, z, a); sash(D, 0.02, E + h * 0.2, 0, w * 0.24, h * 0.36, st, true); for (const e of [1, -1]) bar(D, [0.06, E, e * (w / 2 + 0.2)], [0.06, E + h + 0.16, 0], 0.28, st, CUT); p.frame(); };
  for (const [x, z, a, w, h, d] of [[1778, 1007.4, Math.PI, 6.6, 5.6, 9], [1778.15, 1018.4, Math.PI, 7, 6, 9], [1801, 1003, Q, 7, 5.6, 8], [1784, 1023.2, -Q, 6.4, 5.4, 8], [1801.4, 1022.8, -Q, 7, 5.6, 8], [1811.6, 1009.6, 0, 5.6, 4.8, 7]]) gab(x - 795 - 1000, z - 1012, a, w, h, d);
  // The entrance hall on North Avenue, and the round bay to the south.
  const [px, , pz] = p.local(1791.65, 0, 995.8); pitched(D, [px, pz], [px, pz + 7], 3, E, E + 3.8, slate, ROOF, { wall: b, wallCode: B, over: 0.2 }); p.frame(px, 0, pz, Q); portal(p, 0, 0, 2.1, 4.2, st, { d: 0.5, gable: 1.6 }); light(D, 0, 5.8, 0, 1.7, 2.8, { trim: st }); p.frame();
  const [qx, , qz] = p.local(1791.8, 0, 1022.6); stage(D, qx, qz, E - 0.3, E + 0.3, 3.1, 3.1, 10, st, CUT); stage(D, qx, qz, E + 0.3, E + 6.4, 3, 0.06, 10, slate, ROOF); D.ball(qx, E + 6.5, qz, 0.18, 0.3, 0.18, 8, 0xc9a24a, G);
  for (const [x, z] of CHIMNEYS) { const [u, , v] = p.local(x, 0, z), t = E + 7.7; D.box(u, (E + t) / 2, v, 1, t - E, 0.8, b, B, 'tb'); D.box(u, t - 0.55, v, 1.14, 0.16, 0.94, st, 0, ''); D.box(u, t, v, 1.24, 0.3, 1.04, st, CUT, ''); for (const e of [0.24, -0.24]) D.cyl(u + e, v, t + 0.12, t + 0.62, 0.14, 0.11, 7, 0xa3553a); p.block([[u - 0.5, v - 0.4], [u + 0.5, v - 0.4], [u + 0.5, v + 0.4], [u - 0.5, v + 0.4]], E, t + 0.6); }
}

/** A villa from Versailles on the lake shore, full of bone saws. */
export function surgical(k: Kit) {
  const p = k.wall(1948.4, 1085.5, 1948.6, 1067.4), D = p.draw, st = 0xe4dcc8, css = '#e4dcc8', H = 15.8;
  p.box(0.15, 2.2, 0, 0.3, 4.8, 18, st, ST, 'k'); D.box(0.3, 4.75, 0, 0.7, 0.35, 18.3, 0xefe8d8, CUT, 'k');
  p.board(17.6, 4, windows(5, { wall: css, trim: '#cfc5ad', arch: true, lit: 0.6, w: 0.42, top: 0.14, foot: 0.98 }), 0.31, 2.2, 0, { px: 56 }); D.box(0.36, 1.3, 0, 0.1, 2.7, 1.5, 0x2f3b35); for (const s of [1, -1]) D.box(0.43, 1.3, s * 0.36, 0.06, 2.5, 0.66, 0x3f5147);
  p.board(17.6, 8.6, (c, W, h) => { box(c, 0, 0, W, h, css); for (let i = 0; i < 5; i++) { const x = W * (0.1 + i * 0.2), w = W * 0.085; for (const [y, t] of [[0.06, 0.24], [0.42, 0.5]]) { box(c, x - w * 0.62, h * (y - 0.02), w * 1.24, h * (t + 0.05), '#cfc5ad'); lamplight(c, x - w / 2, h * y, w, h * t, i % 2 ? '#39424a' : '#2f3940'); box(c, x - w * 0.02, h * y, w * 0.04, h * t, css); for (let j = 1; j < 4; j++) box(c, x - w / 2, h * (y + (t * j) / 4), w, h * 0.008, css); } } }, 0.06, 9.4, 0, { px: 50 });
  for (const z of [-8.6, -5.35, -1.8, 1.8, 5.35, 8.6]) { const c = Math.abs(z) < 6; if (c) { D.cyl(0.62, z, 5, 13.4, 0.42, 0.36, 14, st, CUT); D.box(0.62, 5.05, z, 1, 0.3, 1, st); D.box(0.62, 13.5, z, 0.95, 0.42, 0.95, st, CUT); } else { D.box(0.2, 9.2, z, 0.4, 8.6, 0.8, st, CUT, 'k'); } }
  D.box(0.6, 14.1, 0, 1.4, 0.9, 18.3, st, CUT, 'k'); D.box(0.7, 14.65, 0, 1.75, 0.25, 18.6, 0xefe8d8); D.box(0.35, 15.2, 0, 0.7, 1.1, 18.2, st, CUT, 'kb'); for (let i = 0; i < 27; i++) if ((i + 1) % 9) D.cyl(0.5, -8.6 + i * 0.66, H - 0.2, H + 0.75, 0.13, 0.1, 6, st); for (const z of [-8.8, -2.95, 2.95, 8.8]) { D.box(0.5, H + 0.25, z, 0.7, 1.3, 0.7, st, CUT, 'b'); D.ball(0.5, H + 1.25, z, 0.3, 0.42, 0.3, 8, st, CUT); } D.box(0.5, H + 0.85, 0, 0.5, 0.2, 18, 0xefe8d8);
  cut(p, 'MUSEUM OF SURGICAL SCIENCE', 14, 0.5, 1.315, 14.1, 0, '#e4dcc8');
  // Out in front, a doctor who holds up a patient.
  const s = k.at(1957.5, 1076.4, 0), S = s.draw; plinth(s, 0, 0, 1.4, 1.4, 1.2, 0xb9b1a2); s.frame(0, 1.2, 0); person(S, { k: 1.25, rh: [0.3, 1.1, 0.2], lh: [0.3, 1.0, -0.2], look: [0.25, 0.1], rf: [0.08, 0, 0.12], lf: [-0.06, 0, -0.1] }, { skin: 0xd9d2c2, cloth: 0xd9d2c2, code: CUT, hem: 0.5, flare: 1.05, long: true }); s.post(0.15, 0, 0.45, 1, 3.4); s.frame(0.42, 1.2, 0, Math.PI); person(S, { k: 0.95, rh: [0.1, 0.9, 0.24], lh: [0.12, 0.9, -0.24], look: [0.3, 0], rf: [0.02, 0, 0.09], lf: [-0.04, 0, -0.09] }, { skin: 0xd9d2c2, cloth: 0xd9d2c2, code: CUT, hem: 0.4, flare: 1.1 }); s.frame();
}

/** Long thin bricks on a stone foot, a flat top, and a wooden loggia over the door. */
export function charnley(k: Kit) {
  const p = k.at(1863.9, 1369.8, 0.19 - Math.PI, 5.25), D = p.draw, b = 0xb87b52, st = 0xd3c8b0, wood = 0x6a4a32, H = 11.2;
  const R = mine(p, [[1858.1, 1360.3], [1859.4, 1366.4], [1860.6, 1373.6], [1861.7, 1380], [1863.7, 1380.9], [1870, 1379.1], [1866, 1358.8]]);
  walls(D, R, -0.6, H, b, B); flat(D, R, H + 0.14, 0x77766f); p.block(R, -0.6, H + 0.4); p.block(inset(R, -0.15), -0.6, 2.8);
  each(p, R, (S, l, i) => {
    S.box(0.07, 1.1, 0, 0.14, 3.4, l + 0.12, st, ST, 'kb'); S.box(0.3, H + 0.05, 0, 0.8, 0.34, l + 0.8, 0x5f7f6c, G); S.box(0.15, H - 0.35, 0, 0.4, 0.4, l + 0.4, st, CUT, 'k');
    if (l < 3.5) return; const n = i < 3 ? 1 : Math.round(l / 3.6); if (i < 3) { if (i !== 1) for (const y of [4.1, 8]) sash(S, 0, y, 0, i ? 1.1 : 1.3, y > 5 ? 1.3 : 2, st); if (i !== 1) sash(S, 0.14, 0.9, 0, 1, 1.4, st); return; }
    for (let j = 0; j < n; j++) for (const y of [0.9, 4.2, 8]) sash(S, y < 2 ? 0.14 : 0, y, -l / 2 + (l * (j + 0.5)) / n, 1, y > 5 ? 1.3 : 1.7, st, (i + j) % 3 === 0 && y > 3);
  });
  // The middle of the Astor Street side.
  const a = R[1], c = R[2], t = Math.atan2(-(c[0] - a[0]), -(c[1] - a[1])), mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2, q = (u: number, v: number): XZ => [mx + Math.cos(t) * u + Math.sin(t) * v, mz - Math.sin(t) * u + Math.cos(t) * v];
  p.frame(mx, 0, mz, t); p.bump(0, 0.3, -1.1, 1.1, -0.4, 3);
  D.box(0.12, 1.4, 0, 0.26, 3.2, 2.2, st, CUT, 'kb'); D.box(0.28, 1.2, 0, 0.08, 2.5, 1.2, wood, M.BOARDS); D.box(0.33, 1.6, 0, 0.05, 1.2, 0.7, 0x2b343b, M.GLASS); for (const s of [1, -1]) D.box(0.27, 1.5, s * 0.88, 0.05, 1.5, 0.26, 0x2b343b, M.GLASS);
  D.box(0.65, 4.1, 0, 1.3, 0.4, 6.2, wood, M.BOARDS); D.box(0.7, 4.36, 0, 1.5, 0.12, 6.5, 0x7c593e); D.box(1.2, 4.9, 0, 0.14, 0.9, 6.1, wood, M.BOARDS); D.box(1.2, 5.4, 0, 0.26, 0.12, 6.3, 0x7c593e); for (const s of [1, -1]) D.box(0.65, 4.9, s * 3, 1.1, 0.9, 0.14, wood, M.BOARDS);
  for (const z of [-2.8, -0.95, 0.95, 2.8]) D.cyl(1.05, z, 5.4, 7.5, 0.14, 0.12, 10, 0x8a6547); D.box(0.65, 7.7, 0, 1.4, 0.4, 6.4, wood, M.BOARDS); D.box(0.7, 7.95, 0, 1.75, 0.14, 6.8, 0x7c593e); D.box(0.04, 6.2, 0, 0.08, 2.4, 5.4, 0x2b343b, M.GLASS, 'k');
  p.frame(); p.block([q(0, -3.1), q(1.3, -3.1), q(1.3, 3.1), q(0, 3.1)], 3.9, 8);
}

export function ambassador(k: Kit) {
  const p = k.wall(1779.3, 1532.8, 1779.9, 1565.7), D = p.draw, st = 0xddd3bd, T = p.thin, g = 0x1f3d33;
  p.box(0.12, 2.4, 0, 0.24, 5.4, 32.6, st, ST, 'k'); D.box(0.25, 5.1, 0, 0.6, 0.35, 32.9, 0xe9e1cf, CUT, 'k');
  p.board(31.6, 4.4, front('wwwwdddwwww', { wall: '#ddd3bd', frame: '#2a2622', base: '#b3a88f' }), 0.25, 2.25, 0, { px: 32 });
  // A cloth canopy on brass posts, out to the kerb.
  const N = 6, L = 4.8, r = 1.9, Y = 2.7, q = (i: number, x: number) => { const a = (Math.PI * i) / N; return [x, Y + Math.sin(a) * 0.95, -Math.cos(a) * r]; };
  for (let i = 0; i < N; i++) T.quad(q(i, 0.25), q(i + 1, 0.25), q(i + 1, L), q(i, L), g, M.FABRIC); for (const s of [1, -1]) T.quad([0.25, Y - 0.42, s * r], [L, Y - 0.42, s * r], [L, Y, s * r], [0.25, Y, s * r], g, M.FABRIC);
  for (let i = 0; i < N; i++) T.quad([L, Y, 0], [L, Y, 0], q(i, L), q(i + 1, L), g, M.FABRIC); T.quad([L, Y - 0.42, r], [L, Y - 0.42, -r], [L, Y, -r], [L, Y, r], g, M.FABRIC);
  for (const s of [1, -1]) for (const x of [2.6, L - 0.1]) { D.cyl(x, s * (r - 0.05), 0, Y, 0.05, 0.05, 8, 0xd9b45a, G); p.post(x, s * (r - 0.05), 0.08, 0, Y); }
  p.board(3.4, 0.36, label('AMBASSADOR', '#f0dfae', '#1f3d33', { lit: true, font: SERIF, weight: 700 }), L + 0.03, Y - 0.21, 0, { px: 150 }); for (const s of [1, -1]) p.board(3.4, 0.36, label('AMBASSADOR', '#f0dfae', '#1f3d33', { lit: true, font: SERIF, weight: 700 }), 2.6, Y - 0.21, s * (r + 0.03), { a: -s * Q, px: 150, key: 'amb' });
  p.board(2.2, 0.5, label('PUMP ROOM', '#f0dfae', '#16241f', { lit: true, font: SERIF, weight: 700, border: '#d9b45a' }), 0.3, 3.7, -7.2, { px: 140 }); D.box(0.27, 3.7, -7.2, 0.06, 0.56, 2.26, 0x16241f);
  fascia(p, 'THE AMBASSADOR', 0, 4.5, 8, 0.72, '#3a3226', '#e6ddc9', { font: SERIF, weight: 700, out: 0.3 });
}

/** A streamlined front of limestone, and a tall fin with the name in red. */
export function esquire(k: Kit) {
  const p = k.wall(1974.7, 2121.5, 2011.2, 2121.1), D = p.draw, st = 0xe2dac6;
  p.box(0.25, 13.2, 0, 0.5, 17, 36, st, ST, 'k'); for (const y of [6, 6.7, 7.4]) D.box(0.55, y, 0, 0.3, 0.22, 36.2, 0xf0e9d8, 0, 'k'); D.box(0.4, 21.9, 0, 1, 0.5, 36.4, 0xf0e9d8, CUT);
  for (const s of [1, -1]) { p.board(11.6, 9.4, (c, W, H) => { box(c, 0, 0, W, H, '#e2dac6'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { lamplight(c, W * (0.02 + i * 0.25), H * (0.03 + j * 0.335), W * 0.21, H * 0.27, '#39464e'); box(c, W * (0.12 + i * 0.25), H * (0.03 + j * 0.335), W * 0.008, H * 0.27, '#e2dac6'); } }, 0.515, 14.4, s * 10.4, { px: 34, key: 'esqw' }); }
  ground(p, 0, 35.6, 4.8, 'wwwwwdwwwwwdwwwww', { wall: '#3a3532', frame: '#1d1b1a', base: '#262322', solid: 0x3a3532 }); p.box(0.95, 5.2, 0, 1.9, 0.3, 35.6, 0xf0e9d8); for (let i = 0; i < 12; i++) D.box(1, 5.03, -16.5 + i * 3, 0.3, 0.05, 0.3, 0xfff1cf, M.LAMP);
  // The fin.
  p.box(1.5, 16.6, 0, 3, 23, 1.1, st, CUT); D.tube([[3, 5.1, 0], [3, 28.1, 0]], [0.55, 0.55], 16, st, CUT); for (const y of [27.2, 27.6, 28]) D.box(1.5, y, 0, 3.6, 0.12, 1.5, 0xb3271f);
  const art: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#e2dac6'); [...'ESQUIRE'].forEach((t, i) => write(c, t, W / 2, H * ((i + 0.5) / 7), W * 0.84, H * 0.108, '#e02d22', { lit: true, weight: 900 })); };
  for (const s of [1, -1]) p.board(2.7, 19, art, 1.45, 17, s * 0.585, { a: -s * Q, key: 'esq', px: 56 });
}

/** Parasols and a lifeguard's chair, in the warm half of the year. */
export function oakBeach(k: Kit) {
  if (!warm()) return;
  const C = [0xd8443a, 0x2f86c5, 0xf2c93a, 0xf4f1e8, 0x3f9d6b]; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, W = k.g.world, sand = W.classAt(2250, 1891);
  let n = 0;
  for (let i = 0; i < 400 && n < 16; i++) {
    const x = 2190 + rnd() * 120, z = 1815 + rnd() * 120; k.look(x, z); if ([[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].some(([a, b]) => W.classAt(x + a, z + b) !== sand)) continue;
    n++; const p = k.at(x, z, rnd() * 6), D = p.draw, T = p.thin, c = C[n % 5], tilt = 0.25;
    D.beam([0, -0.2, 0], [tilt, 2.55, 0], 0.045, 0xe9e4d6); for (let e = 0; e < 8; e++) { const a = (e / 8) * Math.PI * 2, b = ((e + 1) / 8) * Math.PI * 2, r = 1.15, v = (t: number) => [tilt * 0.86 + Math.cos(t) * r, 2.2 - Math.cos(t) * 0.12, Math.sin(t) * r]; T.quad([tilt, 2.57, 0], [tilt, 2.57, 0], v(b), v(a), e % 2 ? 0xf4f1e8 : c, M.FABRIC); } p.post(0.05, 0, 0.08, 0, 2);
    for (const s of [1, -1]) if (rnd() < 0.8) { p.draw.box(0.9, 0.03, s * 0.75, 1.9, 0.05, 0.8, C[Math.floor(rnd() * 5)], M.FABRIC, 'b'); }
  }
  const q = k.at(2268, 1868, 0.6), D = q.draw; if (W.classAt(2268, 1868) !== sand) return;
  for (const [x, z] of [[0.6, 0.6], [0.6, -0.6], [-0.6, 0.6], [-0.6, -0.6]]) D.beam([x, -0.3, z], [x * 0.7, 2.1, z * 0.8], 0.11, 0xf4f1e8, M.BOARDS); for (const y of [0.5, 1, 1.5]) D.box(0.55, y, 0, 0.08, 0.1, 1.1, 0xf4f1e8, M.BOARDS); D.box(0, 2.15, 0, 1.05, 0.1, 1.1, 0xf4f1e8, M.BOARDS); D.box(-0.45, 2.65, 0, 0.1, 0.95, 1.1, 0xd8443a, M.BOARDS); for (const s of [1, -1]) D.box(0, 2.55, s * 0.55, 0.95, 0.08, 0.1, 0xf4f1e8, M.BOARDS); q.block([[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]], 0, 2.6);
}
