import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { Q } from './arches';
import { box, column, DISP, glow, lamplight, SANS, write, type Draw, type Kit } from './kit';
import type { XZ } from './roofs';

const B = M.BRICK, G = M.GLOSS, TAN = 0xd2b27e, RUST = 0xa8402a, WHITE = 0xf4f1e8, ALU = 0xc6cacb, GRAN = 0x6a5b57, GOLD = 0xffc01a;

/** Polished granite with swirls of pink and black, `n` by `m` slabs with metal strips between the columns. */
const granite = (n: number, m: number, seed: number, strip = '#a9a39a'): Draw => (c, W, H) => {
  let q = seed; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, u = rnd() * 9, flow = (x: number, y: number) => 2.6 * Math.sin(x * 0.021 + u + 1.3 * Math.sin(y * 0.017)) + 1.9 * Math.cos(y * 0.031 - u + Math.sin(x * 0.013)); box(c, 0, 0, W, H, '#5b4f4d'); c.lineCap = c.lineJoin = 'round';
  // Every stroke follows the same currents, so that they bend together like the grain of the stone.
  for (let i = 0, k = Math.round((W * H) / 330); i < k; i++) { let x = rnd() * W, y = rnd() * H; c.strokeStyle = ['#37343a', '#8a6d64', '#77605a', '#443f44', '#a88474', '#6b5752', '#94776c'][Math.floor(rnd() * 7)]; c.globalAlpha = 0.3 + rnd() * 0.35; c.lineWidth = 2 + rnd() * 5; c.beginPath(); c.moveTo(x, y); for (let j = 0, l = 4 + rnd() * 5; j < 8; j++) { const t = flow(x, y); x += Math.cos(t) * l; y += Math.sin(t) * l * 0.7; c.lineTo(x, y); } c.stroke(); }
  c.globalAlpha = 1; for (let i = 1; i < m; i++) box(c, 0, (H * i) / m - 0.7, W, 1.4, '#2f2b2c'); for (let i = 1; i < n; i++) box(c, (W * i) / n - 1.2, 0, 2.4, H, strip);
};

const bow = (x: number, y: number, rx: number, ry: number, a: number, b: number, n = 9): XZ[] => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; });
/** The letters of the marquee as strokes in a box of some width and height 1. */
const GLYPH: Record<string, [number, XZ[][]]> = {
  E: [0.6, [[[0.09, 0], [0.09, 1]], [[0.02, 0.91], [0.6, 0.91]], [[0.02, 0.5], [0.53, 0.5]], [[0.02, 0.09], [0.6, 0.09]]]],
  S: [0.72, [[...bow(0.36, 0.71, 0.27, 0.2, 0.5, Q * 2.55), ...bow(0.36, 0.29, 0.27, 0.2, Q * 0.75, -Q * 1.75)]]],
  Q: [0.9, [bow(0.45, 0.5, 0.36, 0.41, 0, Math.PI * 2, 18), [[0.5, 0.36], [0.84, 0.02]]]],
  U: [0.78, [[[0.09, 1], [0.09, 0.42], ...bow(0.39, 0.38, 0.3, 0.29, Math.PI, Math.PI * 2, 8), [0.69, 0.42], [0.69, 1]]]],
  I: [0.18, [[[0.09, 0], [0.09, 1]]]],
  R: [0.72, [[[0.09, 0], [0.09, 1]], [[0.02, 0.91], [0.38, 0.91], ...bow(0.38, 0.7, 0.24, 0.21, Q, -Q, 7), [0.02, 0.49]], [[0.34, 0.5], [0.64, 0]]]],
};
/** One of them standing free on a wall that faces +x: white face at x1, red sides back to x0, its middle at z and its foot at y. */
function letter(D: Shape, t: string, x0: number, x1: number, z: number, y: number, h: number, w: number) {
  const [wide, strokes] = GLYPH[t], P = ([a, b]: XZ, x: number) => [x, y + b * h, z + (wide / 2 - a) * h];
  for (const s of strokes) {
    const side = (i: number, k: number): XZ => { const a = s[Math.max(0, i - 1)], b = s[i], c = s[Math.min(s.length - 1, i + 1)], u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(c[1] - b[1], c[0] - b[0]), m = i === 0 ? v : i === s.length - 1 ? u : u + Math.atan2(Math.sin(v - u), Math.cos(v - u)) / 2; return [b[0] - Math.sin(m) * k * w, b[1] + Math.cos(m) * k * w]; };
    for (let i = 0; i + 1 < s.length; i++) { const a = side(i, 0.5), b = side(i + 1, 0.5), c = side(i + 1, -0.5), d = side(i, -0.5); D.quad(P(a, x1), P(b, x1), P(c, x1), P(d, x1), 0xfffdf5, M.SIGN); D.quad(P(a, x0), P(b, x0), P(b, x1), P(a, x1), RUST); D.quad(P(d, x0), P(c, x0), P(c, x1), P(d, x1), RUST); }
    for (const i of [0, s.length - 1]) { const a = side(i, 0.5), d = side(i, -0.5); D.quad(P(a, x0), P(d, x0), P(d, x1), P(a, x1), RUST); }
  }
}

/** The Esquire of 1938, as it stood until 2011: a slab of rainbow granite, a wall of tan brick in round flutes, an upright sign on a steel lattice, and a marquee as long as two buses. */
export function esquire(k: Kit) {
  const p = k.wall(1974.7, 2121.53, 2011.22, 2121.06), D = p.draw, L = 18.25, z = (s: number) => L - s, mid = (a: number, b: number) => z((a + b) / 2), top = 16.8;
  // Brick above, granite below. The plain part on the left goes up to the edge, the flutes stand under a band of granite.
  D.box(0.12, (3 + top) / 2, 0, 0.24, top - 3, L * 2, TAN, B, 'k'); D.box(0.05, top + 0.05, mid(0, 9.6), 0.5, 0.12, 9.6, 0x8a8f91, G); p.block([[0, -L], [0.35, -L], [0.35, L], [0, L]], -0.4, top);
  const n = 13, w = (L * 2 - 9.6) / n;
  for (let i = 0; i < n; i++) {
    const c = z(9.6 + w * (i + 0.5)), y0 = 9.6 + w * i < 21.5 ? 13.3 : 3.2, N = 6, at = (j: number, y: number) => { const a = (Math.PI * j) / N; return [0.24 + Math.sin(a) * 0.42, y, c + (Math.cos(a) * w) / 2]; }; for (let j = 0; j < N; j++) D.quad(at(j, y0), at(j + 1, y0), at(j + 1, 15.15), at(j, 15.15), TAN, B);
    D.box(0.67, 14.5, c, 0.03, 0.2, 0.2, 0x3a3430, 0, 'k');
  }
  D.box(0.42, (15.1 + top) / 2, mid(9.6, L * 2), 0.84, top - 15.1, L * 2 - 9.6, GRAN, G); p.board(L * 2 - 9.6, top - 15.1, granite(11, 1, 91), 0.86, (15.1 + top) / 2, mid(9.6, L * 2), { px: 36 }); D.box(0.42, top + 0.06, mid(9.6, L * 2), 0.96, 0.12, L * 2 - 9.5, 0x8a8f91, G);
  D.box(0.3, 8.35, mid(0.9, 23.2), 0.36, 10, 22.3, GRAN, G, 'k'); p.board(22.3, 9.95, granite(9, 5, 7), 0.5, 8.35, mid(0.9, 23.2), { px: 42 }); D.box(0.32, 13.4, mid(0.9, 23.2), 0.46, 0.1, 22.4, ALU, G, 'k'); D.box(0.32, 8.35, z(23.24), 0.46, 10.1, 0.08, ALU, G, 'k');
  p.box(0.4, 6.7, z(0.5), 0.8, 14.2, 1, 0x4d4442, G); D.box(0.4, 13.85, z(0.5), 0.9, 0.12, 1.1, 0x8a8f91, G);

  // Under the marquee: granite, two rows of aluminum doors, the box office with its round corner.
  D.box(0.15, 1.5, mid(1, L * 2), 0.3, 3.8, L * 2 - 1, GRAN, G, 'kb'); for (let i = 0; i < 9; i++) p.board(3.9, 3.35, granite(3, 2, 33, '#3a3435'), 0.315, 1.65, z(2.95 + i * 3.9), { px: 42, key: 'esq-gran' });
  const doors: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#c6cacb'); const q = 5; for (let i = 0; i < q; i++) { const x = (W * i) / q, u = W / q; for (let j = 0; j < 4; j++) lamplight(c, x + u * 0.08, H * (0.03 + j * 0.205), u * 0.84, H * 0.185, '#454d4f'); box(c, x + u * 0.08, H * 0.86, u * 0.84, H * 0.11, '#aab0b2'); box(c, x + u * (i % 2 ? 0.1 : 0.82), H * 0.43, u * 0.07, H * 0.17, '#d9b45a'); } };
  for (const s of [4.6, 11.3]) { D.box(0.36, 1.32, z(s), 0.08, 2.8, 5.2, ALU, G, 'kb'); p.board(5.1, 2.62, doors, 0.415, 1.32, z(s), { px: 84, key: 'esq-doors' }); }
  D.cyl(0.34, z(7.95), -0.2, 1.05, 0.72, 0.72, 18, 0x4d4442, G); D.cyl(0.34, z(7.95), 1.05, 2.3, 0.68, 0.68, 18, 0x23282b, G, false); D.cyl(0.34, z(7.95), 2.3, 3.3, 0.74, 0.74, 18, GRAN, G); for (const y of [1.08, 1.3, 2.28]) D.cyl(0.34, z(7.95), y, y + 0.05, 0.75, 0.75, 18, ALU, G); for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) D.ball(0.34 + Math.cos(a) * 0.73, 1.2, z(7.95) + Math.sin(a) * 0.73, 0.07, 0.09, 0.09, 8, 0xfff3d8, M.SIGN); p.post(0.34, z(7.95), 0.74, -0.2, 3.3);
  const bill = (s: number, a: string, b: string, col: string) => { D.box(0.35, 1.55, z(s), 0.08, 1.7, 1.15, ALU, G, 'k'); p.board(1.0, 1.55, (c, W, H) => { glow(c, 0, 0, W, H, '#efe8d8'); box(c, W * 0.06, H * 0.04, W * 0.88, H * 0.68, col); c.fillStyle = '#f0dfae'; c.beginPath(); c.arc(W * 0.5, H * 0.36, W * 0.24, 0, 7); c.fill(); write(c, a, W / 2, H * 0.8, W * 0.86, H * 0.08, '#2b2826', { weight: 800 }); write(c, b, W / 2, H * 0.9, W * 0.86, H * 0.05, '#2b2826', { weight: 700 }); }, 0.4, 1.55, z(s), { px: 90 }); };
  bill(1.35, 'OPENED', 'February 1938', '#23405e'); bill(14.95, 'CLOSED', 'in 2006', '#8c2f3c');
  D.box(0.35, 1.55, mid(16.2, 21.2), 0.1, 3.3, 5, 0x1b1c1f, G, 'kb'); for (const y of [0.9, 1.05, 2.6]) D.box(0.43, y, mid(16.2, 21.2), 0.05, 0.05, 5, ALU, G, 'k'); for (let i = 0; i < 7; i++) D.disc(0.44, 0.98, z(16.7 + i * 0.68), 0.11, 12, 0xfff3d8, M.SIGN); p.board(4.6, 1.3, (c, W, H) => { lamplight(c, 0, 0, W, H, '#2a3034'); for (let i = 1; i < 4; i++) box(c, (W * i) / 4, 0, 2, H, '#c6cacb'); }, 0.42, 1.82, mid(16.2, 21.2), { px: 60 });
  // Shops on the right, under a thin roof.
  p.box(0.75, 3.42, mid(24.4, L * 2), 1.5, 0.18, L * 2 - 24.4, WHITE); D.box(1.5, 3.42, mid(24.4, L * 2), 0.06, 0.08, L * 2 - 24.4, RUST); for (const [s, t] of [[26.4, 'w'], [29.9, 'd'], [33.6, 'w']] as [number, string][]) { D.box(0.36, 1.45, z(s), 0.08, 2.9, 3, ALU, G, 'kb'); p.board(2.86, 2.72, (c, W, H) => { box(c, 0, 0, W, H, '#c6cacb'); if (t === 'd') { for (const [x, u] of [[0.02, 0.27], [0.31, 0.38], [0.71, 0.27]]) lamplight(c, W * x, H * 0.03, W * u, H * 0.92, '#4a5256'); box(c, W * 0.6, H * 0.42, W * 0.02, H * 0.2, '#6d7476'); } else { lamplight(c, W * 0.02, H * 0.03, W * 0.96, H * 0.8, '#4a5256'); for (const [x, col] of [[0.24, '#23405e'], [0.5, '#c9b27a'], [0.76, '#8c2f3c']] as [number, string][]) { c.fillStyle = col; c.beginPath(); c.moveTo(W * (x - 0.05), H * 0.36); c.lineTo(W * (x + 0.05), H * 0.36); c.lineTo(W * (x + 0.075), H * 0.7); c.lineTo(W * (x - 0.075), H * 0.7); c.fill(); box(c, W * (x - 0.004), H * 0.7, W * 0.008, H * 0.1, '#2b2826'); } } }, 0.415, 1.4, z(s), { px: 80, key: `esq-shop${t}` }); }

  // The marquee.
  const a = 1.5, b = 24.4, len = b - a, m = mid(a, b), d = 3.8, y0 = 3.35, h = 2.4; p.box(d / 2, y0 + h / 2, m, d, h, len, WHITE); D.quad([0.35, y0 - 0.015, m - len / 2], [d, y0 - 0.015, m - len / 2], [d, y0 - 0.015, m + len / 2], [0.35, y0 - 0.015, m + len / 2], 0xe4e0d6);
  p.board(len, h, (c, W, H) => { glow(c, 0, 0, W, H, '#ddd3bd'); }, d + 0.015, y0 + h / 2, m, { px: 8 });
  for (const y of [0.42, 0.88, 1.34, 1.8]) D.box(d / 2, y0 + y, m, d + 0.14, 0.07, len + 0.14, RUST, 0, 'tb'); D.box(d / 2, y0 + 0.03, m, d + 0.2, 0.1, len + 0.2, RUST); D.box(d / 2, y0 + 0.2, m, d + 0.12, 0.24, len + 0.12, WHITE, 0, 'tb'); D.box(d / 2, y0 + h + 0.02, m, d + 0.3, 0.26, len + 0.3, GOLD);
  for (const s of [1, -1]) { const e = m + (s * len) / 2; D.box(d - 0.42, y0 + 1.32, e - s * 0.42, 1.02, 2.1, 1.02, GOLD); p.board(2.6, 1.86, (c, W, H) => { glow(c, 0, 0, W, H, '#f6f3ea'); ['THE MARQUEE', 'CAME DOWN IN 2011', 'NOT THIS ONE'].forEach((t, i) => { box(c, 0, (H * i) / 3 - 1, W, 2, '#a8402a'); write(c, t, W / 2, (H * (i + 0.52)) / 3, W * 0.88, H * 0.19, '#1c1a18', { font: SANS, weight: 800 }); }); }, 1.52, y0 + 1.36, e + s * 0.09, { a: -s * Q, key: 'esq-bill', px: 100 }); }
  [...'ESQUIRE'].forEach((t, i) => letter(D, t, d + 0.12, d + 0.52, z(4.55 + i * 2.95), y0 + 0.42, 1.8, 0.17));
  for (let i = 0; i < 36; i++) for (let j = 0; j < 6; j++) { const x = 0.55 + j * 0.6, u = m - len / 2 + (len * (i + 0.5)) / 36, r = 0.06; D.quad([x - r, y0 - 0.05, u - r], [x + r, y0 - 0.05, u - r], [x + r, y0 - 0.05, u + r], [x - r, y0 - 0.05, u + r], 0xffd9a0, M.SIGN); }

  // The upright sign. The laser survey took it for a tree, 23 m high and 3 m out from the wall.
  const v = z(2.85), x0 = 2.0, x1 = 3.65, s0 = 12, s1 = 23.1, mx = (x0 + x1) / 2, sy = (s0 + s1) / 2; D.box(mx, sy, v, x1 - x0, s1 - s0, 0.86, RUST);
  for (const s of [1, -1]) { for (const x of [x0 + 0.04, x1 - 0.04]) D.box(x, sy, v + s * 0.44, 0.1, s1 - s0, 0.06, WHITE); for (const y of [s0 + 0.05, s1 - 0.05]) D.box(mx, y, v + s * 0.44, x1 - x0, 0.1, 0.06, WHITE); p.board(x1 - x0 - 0.2, s1 - s0 - 0.3, (c, W, H) => { box(c, 0, 0, W, H, '#a8402a'); column(c, 'ESQUIRE', W / 2, H * 0.015, W * 0.72, H * 0.97, '#fff6e2', { lit: true, font: DISP, weight: 800, outline: '#e2703a' }); }, mx, sy, v + s * 0.47, { a: -s * Q, key: 'esq-up', px: 60 }); }
  for (const e of [0.3, 0.1, -0.1, -0.3]) D.cyl(x1 + 0.02, v + e, s0 + 0.1, s1 - 1.5, 0.1, 0.1, 6, ALU, G); D.box(x1 - 0.32, s1 - 0.25, v, 0.9, 2.5, 0.98, ALU, M.LOUVER); p.block([[x0, v - 0.45], [x1 + 0.1, v - 0.45], [x1 + 0.1, v + 0.45], [x0, v + 0.45]], s0, s1 + 1);
  const bar = (xa: number, ya: number, xb: number, yb: number, c: number, t = 0.2) => D.box((xa + xb) / 2, (ya + yb) / 2, v, Math.abs(xb - xa) + t, Math.abs(yb - ya) + t, 0.24, c);
  bar(-4.4, 20.4, x0, 20.4, RUST, 0.3); bar(-4.4, 17.2, -4.4, 20.4, RUST, 0.3); bar(-4.4, 17.2, x0, 17.2, RUST, 0.3); bar(0.6, 14.2, x0, 14.2, RUST, 0.3); bar(0.6, 14.2, 0.6, 17.2, RUST, 0.26); bar(-4.4, 18.8, x0, 18.8, WHITE, 0.16); for (const x of [-2.3, -0.2]) bar(x, 17.2, x, 20.4, WHITE, 0.16); bar(0.6, 15.7, x0, 15.7, WHITE, 0.16);
}
