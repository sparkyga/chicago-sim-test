import { M } from '../../game/art';
import { portal } from './churches';
import { box, lamplight, warm, write, type Draw, type Kit } from './kit';
import { fascia, ground } from './lakeview';
import { pitched } from './roofs';
import { light } from './windows';

const ST = M.STONE, CUT = M.CONCRETE, ROOF = M.SHINGLE, Q = Math.PI / 2;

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
