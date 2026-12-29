import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { mine } from '../exteriors/facade';
import { write, type Kit, type Place } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';
import { house, rnd, type House } from '../exteriors/townhouses';
import { goods, type Room } from './lincolneast-indoors';

/** Parts that several places of the Near North Side share. In the frame of a wall +x points out of it and z runs to the reader's left. */
export const B = M.BRICK, CUT = M.CONCRETE, ALL: XZ[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Flat piece of a wall, `x` out from it. */
export const sheet = (S: Shape, a: number, b: number, y0: number, y1: number, color: number, code = 0, x = 0) => S.quad([x, y0, b], [x, y0, a], [x, y1, a], [x, y1, b], color, code);
/** A building drawn whole, every wall by `front`. */
export const whole = (k: Kit, o: Omit<House, 'to'>, front: (S: Shape, l: number, i: number, p: Place) => void) => house(k, { ...o, to: ALL }, front);

/** A window of `n` panes side by side in a slim frame, six triangles and two more for every bar. */
export function strip(S: Shape, z: number, y: number, w: number, h: number, n: number, o: { frame?: number; glass?: number; lit?: number; seed?: number; rail?: number; x?: number } = {}) {
  const { frame = 0x3a3d40, glass = 0x33424c, lit = 0.35, seed = 1, rail = 0, x = 0 } = o, r = w / 2;
  sheet(S, z - r - 0.07, z + r + 0.07, y - 0.07, y + h + 0.07, frame, 0, x + 0.02);
  sheet(S, z - r, z + r, y, y + h, glass, rnd(seed * 7.3 + z * 1.7 + y) < lit ? M.WINDOW : M.GLASS, x + 0.035);
  for (let i = 1; i < n; i++) { const u = z - r + (w * i) / n; sheet(S, u - 0.035, u + 0.035, y, y + h, frame, 0, x + 0.05); }
  if (rail) sheet(S, z - r, z + r, y + h * rail - 0.035, y + h * rail + 0.035, frame, 0, x + 0.05);
}
/** Middles of `n` equal parts between a and b. */
export const parts = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

/** A block that stands on or against a building: its walls by `f`, a flat roof, solid from y0 to y1. */
export function block(p: Place, ring: XZ[], y0: number, y1: number, roof: number, f: (S: Shape, l: number, i: number) => void, under?: number) {
  const r = mine(p, ring), n = r.length;
  r.forEach((q, i) => { const e = r[(i + 1) % n]; p.frame((q[0] + e[0]) / 2, 0, (q[1] + e[1]) / 2, Math.atan2(-(e[0] - q[0]), -(e[1] - q[1]))); f(p.draw, Math.hypot(e[0] - q[0], e[1] - q[1]), i); });
  p.frame(); lid(p, r, y1, roof); if (under !== undefined) lid(p, r, y0, under); p.block(r, y0, y1); return r;
}
const lid = (p: Place, r: XZ[], y: number, color: number) => flat(p.draw, r, y, color, CUT);

/** Flagpole with a flag that hangs still. Solid. */
export function pole(p: Place, x: number, z: number, h: number, flag: 'us' | 'city' | 'state' = 'us') {
  const y = p.under(x, z), D = p.draw; D.cyl(x, z, y - 0.1, y + h, 0.07, 0.045, 7, 0xd6d9da, M.GLOSS); D.cyl(x, z, y - 0.1, y + 0.25, 0.2, 0.16, 8, 0x9a9a94, CUT); D.ball(x, y + h + 0.08, z, 0.1, 0.1, 0.1, 6, 0xc9a24a, M.METAL); p.post(x, z, 0.12, y, y + h);
  p.board(1.5, 0.9, (c, W, H) => {
    const r = (a: number, b: number, w: number, v: number, f: string) => { c.fillStyle = f; c.fillRect(a * W, b * H, w * W, v * H); };
    if (flag === 'us') { for (let i = 0; i < 13; i++) r(0, i / 13, 1, 1 / 13 + 0.01, i % 2 ? '#f4f1e8' : '#b22a35'); r(0, 0, 0.42, 7 / 13, '#2c3a68'); c.fillStyle = '#f4f1e8'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) c.fillRect(W * (0.04 + i * 0.075), H * (0.05 + j * 0.12), W * 0.022, H * 0.04); }
    else if (flag === 'city') { r(0, 0, 1, 1, '#f4f1e8'); r(0, 0.17, 1, 0.16, '#8fc3e0'); r(0, 0.67, 1, 0.16, '#8fc3e0'); c.fillStyle = '#c8303c'; for (let i = 0; i < 4; i++) { c.beginPath(); for (let j = 0; j < 12; j++) { const a = (j * Math.PI) / 6, e = (j % 2 ? 0.045 : 0.095) * W; c.lineTo(W * (0.2 + i * 0.2) + Math.sin(a) * e, H * 0.5 - Math.cos(a) * e); } c.fill(); } }
    else { r(0, 0, 1, 1, '#f4f1e8'); c.fillStyle = '#7a5a3a'; c.beginPath(); c.arc(W / 2, H / 2, H * 0.24, 0, 7); c.fill(); }
  }, x + 0.78, y + h - 0.6, z, { a: Math.PI / 2, both: true, key: `flag${flag}`, px: 64 });
}

/** Two posts and a board between them, read from both sides: the sign at the entrance of a school or a park. Faces local +x turned by `a`. */
export function board(p: Place, x: number, z: number, a: number, lines: string[], o: { w?: number; h?: number; bg?: string; fg?: string; post?: number; foot?: number } = {}) {
  const { w = 2.6, h = 1.15, bg = '#27483a', fg = '#f2ead6', post = 0x3a3d3a, foot = 0.65 } = o, y = p.under(x, z); p.frame(x, y, z, a);
  for (const s of [1, -1]) p.draw.box(0, (foot + h) / 2 - 0.1, s * (w / 2 + 0.06), 0.12, foot + h + 0.35, 0.12, post); p.draw.box(0, foot + h / 2, 0, 0.1, h, w, post); p.bump(-0.08, 0.08, -w / 2 - 0.1, w / 2 + 0.1, 0, foot + h);
  for (const s of [0, Math.PI]) p.board(w - 0.04, h - 0.04, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 2; c.strokeRect(W * 0.03, H * 0.06, W * 0.94, H * 0.88); lines.forEach((t, i) => write(c, t, W / 2, (H * (i + 0.62)) / (lines.length + 0.24), W * 0.86, (H / (lines.length + 0.24)) * (i ? 0.42 : 0.6), fg, { weight: 700 })); }, s ? -0.065 : 0.065, foot + h / 2, 0, { on: true, a: s, px: 80, key: `bd${lines[0]}` });
  p.frame();
}

/** The ground floor of a new building, one bay from z0 to z1: posts that stand out, a low panel, a bar over the doors, rooms behind the glass that are lit in the evening. `door` puts a pair of
 *  doors in the middle under a slab. Dark bars on dark glass look like one blank panel from across the street, so the posts are paler than the glass. */
export function walkIn(S: Shape, p: Place | null, z0: number, z1: number, y1: number, room: Room, seed: number, o: { bar?: number; x?: number; y0?: number; door?: boolean; slab?: number; sign?: string; board?: number; ink?: string } = {}) {
  const { bar = 0x8b9092, x = 0.04, y0 = 0.05, door = false, slab = 0xd6d3ca, sign, board = 0x2b2f32, ink = '#eee9dc' } = o, w = z1 - z0, m = (z0 + z1) / 2, n = Math.max(2, Math.round(w / 1.5)), top = sign ? y1 - 0.62 : y1, over = Math.min(2.65, top - 0.35);
  sheet(S, z0, z1, y0, top, 0x2f3c44, seed % 5 ? M.WINDOW : M.GLASS, x); if (p && w > 1.2) goods(p, room, x + 0.02, y0 + 0.4, top - 0.05, z0 + 0.05, z1 - 0.05, Math.abs(seed) % 3);
  for (let i = 0; i <= n; i++) { const z = z0 + (w * i) / n; if (door && Math.abs(z - m) < 1.2 && i && i < n) continue; S.box(x + 0.07, (y0 + top) / 2, z, 0.14, top - y0, 0.1, bar, 0, 'kt'); }
  for (const [a, b] of door ? [[z0, m - 1.1], [m + 1.1, z1]] : [[z0, z1]]) if (b - a > 0.1) S.box(x + 0.08, y0 + 0.2, (a + b) / 2, 0.16, 0.42, b - a, 0x5b5f61, 0, 'kb');
  S.box(x + 0.06, over, m, 0.12, 0.09, w, bar, 0, 'k'); S.box(x + 0.08, top, m, 0.16, 0.14, w + 0.1, bar, 0, 'k');
  if (door) { for (const e of [-1.1, 0, 1.1]) S.box(x + 0.09, (y0 + over) / 2, m + e, 0.18, over - y0, e ? 0.14 : 0.07, bar, 0, 'kt'); for (const e of [-1, 1]) { sheet(S, m + e * 0.55 - 0.42, m + e * 0.55 + 0.42, y0 + 0.02, over - 0.08, 0x3d4a50, M.GLASS, x + 0.05); S.box(x + 0.14, 1.1, m + e * 0.16, 0.06, 0.9, 0.05, 0xd8dcdc, M.GLOSS); } S.box(0.85, over + 0.32, m, 1.7, 0.18, 3.4, slab, 0); S.box(0.85, over + 0.215, m, 1.3, 0.03, 2.6, 0xfff0d0, M.LAMP); }
  if (sign && p) { S.box(x + 0.06, y1 - 0.26, m, 0.12, 0.6, w, board, 0, 'k'); const h = 0.36, W = Math.min(w - 0.4, sign.length * h * 0.75 + 0.4); p.board(W, h, (c, a, b) => { c.fillStyle = `#${board.toString(16).padStart(6, '0')}`; c.fillRect(0, 0, a, b); write(c, sign, a / 2, b * 0.52, a * 0.96, b * 0.9, ink, { weight: 700 }); }, x + 0.13, y1 - 0.27, m, { on: true, px: 48, key: `nn-${sign}-${board}` }); }
}
