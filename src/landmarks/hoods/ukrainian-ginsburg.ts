import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, mine, win } from '../exteriors/facade';
import { SERIF, box, write, type Kit } from '../exteriors/kit';
import { strip } from '../exteriors/masonry';
import { flat, type XZ } from '../exteriors/roofs';
import * as P from './parts';

/** Ruth Bader Ginsburg Elementary School, Augusta and Leavitt, built in 1910 as the Columbus School: a block of three floors in dark red brick between bands of limestone under a wide pale
 *  cornice, low wings of tan brick with painted walls behind it, and the campus park of 2008 toward the east. Drawn whole after photographs from Augusta and from the yard; heights by laser. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS;
const RED = 0x8a4640, TAN = 0xb98d6c, STONE = 0xcdc3ae, PALE = 0xe2dac6, FRAME = 0xe6e2d6, H = 15.4, LOW = 5.55;
const BASE: XZ[] = [[-2639, 2236.15], [-2638.76, 2243.61], [-2636.16, 2243.63], [-2636.06, 2248.67], [-2633, 2248.53], [-2632.71, 2269.27], [-2598.72, 2268.63], [-2598.71, 2267.41], [-2593.68, 2267.3], [-2594.02, 2252.81], [-2584.42, 2252.74], [-2584.38, 2248.47], [-2576.77, 2248.38], [-2576.99, 2238.92], [-2572.27, 2238.82], [-2572.36, 2231.34], [-2572.5, 2230.12], [-2636.07, 2231.29], [-2635.95, 2236.17]];
const MAIN: XZ[] = [[-2632.98, 2250.5], [-2632.71, 2269.27], [-2598.72, 2268.63], [-2598.71, 2267.41], [-2593.68, 2267.3], [-2593.95, 2256], [-2598.3, 2256], [-2598.35, 2248], [-2625, 2247.5], [-2625, 2250.5]];

/** Pair of sashes with a post of stone between them. `n` floors high, with a panel where a floor lies. */
function pair(D: Shape, z: number, y: number, h: number, w = 2.3, o: { rows?: number; seed?: number; split?: number } = {}) {
  const { rows = 2, seed = 0, split } = o; for (const s of [1, -1]) { const c = z + (s * w) / 4, on = Math.sin(seed * 7.3 + s + z) > 0.1; win(D, 0, y, c, w / 2 - 0.16, h, { cols: 1, rows, frame: FRAME, trim: STONE, sill: false, lit: on }); if (on) strip(D, 0.04, c - w / 4 + 0.12, c + w / 4 - 0.12, y + h * 0.55, y + h - 0.08, 0xc9c5b6, M.WINDOW); if (split) D.box(0.06, split, c, 0.08, 0.62, w / 2 - 0.12, 0xb9b3a4, 0, 'k'); }
  D.box(0.08, y + h / 2, z, 0.16, h, 0.2, FRAME, 0, 'ktb'); D.box(0.1, y - 0.1, z, 0.24, 0.2, w + 0.24, STONE, CUT, 'k');
}
const band = (D: Shape, y: number, h: number, d: number, l: number, c = STONE) => D.box(d / 2, y + h / 2, 0, d, h, l + d * 2, c, CUT, 'k');

export function ginsburg(k: Kit) {
  const p = k.at(-2612, 2252, 0, 6.35), D = p.draw, base = mine(p, BASE), main = mine(p, MAIN); p.block(base, -0.6, LOW); p.block(main, 0, H);
  flat(D, base, LOW - 0.35, 0x9a958c, CUT); flat(D, main, H - 0.45, 0xa7a29a, CUT);
  each(p, base, (S, l, i) => { // the ground floor, wings included
    const old = i <= 6 || i >= 17, c = old ? RED : TAN; S.quad([0, -0.6, l / 2], [0, -0.6, -l / 2], [0, LOW, -l / 2], [0, LOW, l / 2], c, B); S.quad([-0.3, LOW - 0.4, -l / 2], [-0.3, LOW - 0.4, l / 2], [-0.3, LOW, l / 2], [-0.3, LOW, -l / 2], c, B);
    if (old && i !== 17) { S.box(0.07, 0.55, 0, 0.14, 2.3, l + 0.14, STONE, CUT, 'kb'); S.box(0.1, 1.68, 0, 0.2, 0.14, l + 0.2, PALE, CUT, 'k'); }
    if (i !== 5) { S.box(-0.05, LOW + 0.06, 0, 0.5, 0.16, l + 0.2, old ? PALE : STONE, CUT, 'k'); S.box(0.04, old ? 4.55 : LOW - 0.62, 0, 0.08, old ? 0.42 : 0.2, l + 0.05, STONE, CUT, 'k'); }
    if (i === 0 || i === 2) { win(S, 0, 2, 0, 1.7, 2.1, { cols: 1, rows: 2, frame: 0x3a3a36, trim: STONE, surround: 0.1 }); if (!i) win(S, 0, 2, 2.4, 1.3, 2.1, { cols: 1, rows: 2, frame: 0x3a3a36, trim: STONE, surround: 0.1 }); }
    if (i === 3) { S.box(0.06, 1.75, 0, 0.12, 2.6, 1.7, 0x6b7074, 0, 'k'); S.box(0.5, 0.2, 0, 1, 0.5, 2.4, 0xb9b3a6, CUT, 'kb'); }
    if (i === 4) for (const z of [2.6, 6.2]) win(S, 0, 2, z, 1.5, 2.4, { cols: 1, rows: 2, frame: 0x3a3a36, trim: STONE, surround: 0.1 });
    if (i >= 9 && i <= 13 && l > 3.5) { // low wings: small windows, and children's paintings along the yard
      const n = i === 11 || i === 12 ? 3 : 2; for (let j = 0; j < n; j++) win(S, 0, 2.3, (j - (n - 1) / 2) * 1.75 + (i === 9 ? 1.6 : 0), 0.95, 1.1, { cols: 1, rows: 2, frame: 0x6a5f50, trim: STONE, lit: j === 1 });
      p.board(Math.min(l - 0.3, 9), 1.9, mural(i), 0.045, 1.05, 0, { on: true, px: 40 });
    }
    if (i === 17) { for (let j = 0; j < 14; j++) { const z = -l / 2 + (l * (j + 0.5)) / 14; if (j % 5 === 4) { S.box(0.05, 1.3, z, 0.1, 2.6, 1.9, 0x6b7074, 0, 'k'); S.box(0.5, 2.85, z, 1, 0.12, 2.3, 0x55585a); } else win(S, 0, 1.6, z, 1.9, 2, { cols: 2, rows: 2, frame: 0x4a4d50, trim: STONE, lit: j % 3 === 0 }); } }
  });
  each(p, main, (S, l, i) => {
    const front = i === 1, red = i === 0 || front || i === 2 || i === 3, c = red ? RED : TAN, y0 = LOW - 0.45; S.quad([0, y0, l / 2], [0, y0, -l / 2], [0, H, -l / 2], [0, H, l / 2], c, B); S.quad([-0.35, H - 0.5, -l / 2], [-0.35, H - 0.5, l / 2], [-0.35, H, l / 2], [-0.35, H, -l / 2], c, B);
    if (red) { // frieze and the wide cornice
      band(S, 6.02, 0.24, 0.3, l, PALE); band(S, 13.55, 0.26, 0.16, l); band(S, 14.1, 0.2, 0.22, l, PALE); band(S, 14.3, 0.24, 0.5, l, PALE); band(S, 14.54, 0.2, 0.78, l, PALE); band(S, 14.74, 0.14, 0.92, l, 0xece5d3); band(S, 14.88, 0.62, 0.1, l, RED); band(S, 15.44, 0.16, 0.22, l, PALE);
    } else { S.box(-0.1, H + 0.02, 0, 0.6, 0.18, l + 0.2, STONE, CUT, 'k'); S.box(0.03, 11.2, 0, 0.06, 0.18, l, STONE, CUT, 'k'); }
    if (i === 0) for (const z of [-5.8, 0.6, 6.2]) { pair(S, z, 6.7, 2.5, 2.1, { seed: z }); pair(S, z, 10.5, 2.6, 2.1, { seed: z + 2 }); }
    if (front) {
      // Augusta Boulevard, places read from the photograph: three tall pairs, the plain bay with the name, three pairs on each floor, one in the corner.
      const at = (t: number) => l / 2 - t, tall = [2.85, 6.2, 9.5], rest = [18.2, 21.6, 25, 30.6];
      for (const t of [...tall, ...rest]) pair(S, at(t), 1.82, 3, 2.35, { seed: t }); for (const t of tall) pair(S, at(t), 6.42, 6.9, 2.2, { rows: 5, seed: t + 1, split: 9.7 }); for (const t of rest) { pair(S, at(t), 6.5, 2.75, 2.2, { seed: t + 3 }); pair(S, at(t), 10.5, 2.75, 2.2, { seed: t + 5 }); }
      S.box(0.05, 5.02, 0, 0.1, 0.62, l + 0.1, STONE, CUT, 'k'); p.board(9.6, 0.5, (c, w, h) => { box(c, 0, 0, w, h, '#c9bfaa'); write(c, 'RUTH BADER GINSBURG SCHOOL', w / 2, h / 2, w * 0.96, h * 0.72, '#34312d', { font: SERIF, weight: 700 }); }, 0.12, 5.03, 0, { on: true });
      for (const [a, b, y, h] of [[12.2, 16, 10.4, 2.8], [12.2, 16, 6.7, 2.5], [12.6, 15.6, 2.2, 2.2]]) { const z = at((a + b) / 2), w = b - a; for (const e of [y, y + h]) strip(S, 0.03, z - w / 2, z + w / 2, e - 0.06, e + 0.06, STONE); for (const e of [-w / 2, w / 2]) strip(S, 0.03, z + e - 0.06, z + e + 0.06, y, y + h, STONE); }
      for (const t of [27.6, 0.3, 33.7]) S.box(0.07, 10, at(t), 0.14, 7.6, 0.5, RED, B, 'ktb');
    }
    if (i === 4) { S.box(0.06, 1.35, -2.4, 0.12, 2.5, 2.1, 0x7c8184, 0, 'k'); S.box(0.13, 1.3, -2.4, 0.02, 2.4, 0.05, 0x3a3d3f); S.box(0.06, 2.85, -2.4, 0.3, 0.3, 2.7, STONE, CUT, 'k'); S.box(0.12, 4.1, -2.4, 0.24, 0.24, 0.4, 0xfff1cf, M.LAMP); }
    if (i === 7) for (let j = 0; j < 8; j++) for (const y of [6.7, 10.5]) win(S, 0, y, -l / 2 + (l * (j + 0.5)) / 8, 1.9, 2.4, { cols: 2, rows: 2, frame: FRAME, trim: STONE, lit: (j * 3 + y) % 2 > 1 });
  });
  // Two black flues behind the low wing.
  const [cx, , cz] = p.local(-2580, 0, 2240); for (const s of [0, 0.75]) { D.cyl(cx + s, cz, LOW - 0.4, 14.6, 0.27, 0.27, 9, 0x2d2b2a, G); D.cyl(cx + s, cz, 14.5, 14.75, 0.33, 0.33, 9, 0x2d2b2a, G); } p.post(cx + 0.4, cz, 0.7, LOW, 14.6);
}
/** Big round flowers and rolling hills in the colours of house paint. A design of our own. */
const mural = (seed: number) => (c: CanvasRenderingContext2D, w: number, h: number) => { c.clearRect(0, 0, w, h); const r = (n: number) => { const v = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); }, col = ['#6f9fc0', '#e0b54a', '#c9684f', '#7fa86a', '#b58ab0', '#e7dcc0']; c.fillStyle = '#86a9b8'; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 12; i++) c.lineTo((w * i) / 12, h * (0.5 + 0.22 * Math.sin(i * 0.9 + seed))); c.lineTo(w, h); c.fill(); for (let i = 0; i < 9; i++) { const x = w * r(i), y = h * (0.35 + 0.5 * r(i + 40)), q = h * (0.14 + 0.16 * r(i + 80)); for (let j = 3; j > 0; j--) { c.fillStyle = col[(i + j) % 6]; c.beginPath(); c.arc(x, y, (q * j) / 3, 0, 7); c.fill(); } } };

/** The yard: fences with gates, the green sign on its pole, the flag, racks, and the playground in blue and tan on its rubber ground. */
export function ginsburgYard(k: Kit) {
  P.ironFence(k, [[-2592.9, 2267.6], [-2519.6, 2266.2], [-2519.9, 2231]], { h: 1.6, gates: [[-2586, 2267.4], [-2530, 2266.4]] }); P.ironFence(k, [[-2648.4, 2268.9], [-2633.4, 2269.0]], { h: 1.6, gates: [[-2637, 2269]] });
  P.flagpole(k.at(-2645.9, 2264.6), { h: 10 }); for (const x of [-2583, -2577.5, -2571]) P.bikeRack(k.at(x, 2264.9, Math.PI / 2), { n: 4 });
  const s = k.at(-2556.5, 2265.2, 0), S = s.draw; S.box(0, 1.9, 0, 0.26, 4.2, 0.3, 0x3a2f2a, 0, 'b'); s.post(0, 0, 0.2, 0, 4); S.box(0, 4.6, 0, 0.5, 2.1, 3.2, 0x1f6a4a); for (const e of [0, Math.PI]) s.board(3, 1.95, (c, w, h) => { box(c, 0, 0, w, h, '#1f6a4a'); write(c, 'RUTH BADER GINSBURG', w / 2, h * 0.15, w * 0.92, h * 0.19, '#f2cf3e'); write(c, 'ELEMENTARY', w / 2, h * 0.36, w * 0.8, h * 0.17, '#f2cf3e'); box(c, w * 0.06, h * 0.49, w * 0.88, h * 0.45, '#ece9df'); ['WELCOME BACK', 'READ EVERY DAY'].forEach((t, i) => write(c, t, w / 2, h * (0.61 + i * 0.2), w * 0.78, h * 0.13, '#23262a', { weight: 700 })); }, Math.cos(e) * 0.27, 4.6, 0, { a: e, key: 'cabinet' });
  P.playground(k.at(-2560, 2246, Math.PI / 2), { size: 2, w: 20.5, d: 11.5, seed: 2, ground: 0x3f6d8a, tint: [0x2f4fa8, 0xc9a274, 0xc2a077, 0x2f4fa8] });
}
