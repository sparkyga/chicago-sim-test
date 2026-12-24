import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import { glaze, win } from '../exteriors/facade';
import { rect } from '../exteriors/churches';
import { sash, words } from '../exteriors/townhouses';
import { stage } from '../exteriors/roofs';

const B = M.BRICK, CUT = M.CONCRETE, LIME = 0xd6cbb0, STEP = 0xb9b4a8, WHITE = 0xe9ebe8;

/** Francis W. Parker School: the entrance in the corner of the court, after a photo: wide round steps, two thin white roofs at different heights on red posts, a
 *  brick pier and a box of glass beside the doors. */
export function parker(k: Kit) {
  const p = k.at(1003, -294.35, -Math.PI / 2), S = p.draw, H = 1.26, POST = 0x8a3238; // +x is south, -z is east
  for (let i = 0; i < 7; i++) { const h = H - i * 0.18, r = 5 + i * 0.42, n = 7, ring: [number, number][] = [[0, -0.1], ...Array.from({ length: n + 1 }, (_, j): [number, number] => { const a = (j / n) * (Math.PI / 2); return [Math.cos(a) * r * 1.02, -0.1 - Math.sin(a) * (r + 1.6)]; })];
    p.block(ring, -0.6, h); const m = ring.length; S.quad([0, h, 0], [0, h, 0], [0, h, 0], [0, h, 0], STEP); for (let j = 1; j < m - 1; j++) { const a = ring[j], b = ring[j + 1]; S.quad([0, h, -0.1], [0, h, -0.1], [a[0], h, a[1]], [b[0], h, b[1]], STEP, CUT, true); S.quad([a[0], h - 0.4, a[1]], [b[0], h - 0.4, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], 0xa8a396, CUT, true); } }
  // Doors, the glass box, the pier.
  glaze(S, 0.08, H, H + 2.9, -5.1, -0.7, 4, 2, { bar: 0x4a4e50, lit: 0.8 }); S.box(1.2, H + 2.2, -6.9, 2.3, 4.2, 2.4, 0x9fb0b2, M.GLASS); p.block(rect(0, 2.4, -8.1, -5.7), 0, 5); for (const y of [H + 0.1, H + 1.6, H + 3, H + 4.3]) S.box(1.2, y, -6.9, 2.42, 0.1, 2.52, WHITE); for (const x of [0, 1.2, 2.38]) for (const z of [-5.68, -8.12]) S.box(x, H + 2.2, z, 0.1, 4.2, 0.1, WHITE); for (const z of [-6.5, -7.3]) S.box(2.4, H + 2.2, z, 0.08, 4.2, 0.08, WHITE);
  S.box(3.7, 1.5, -5.6, 0.9, 3.4, 0.9, 0xa67463, B, 'b'); S.box(3.7, 3.28, -5.6, 1.1, 0.22, 1.1, LIME, CUT); p.block(rect(3.25, 4.15, -6.05, -5.15), -1, 3.4);
  // The hall on the left has no windows, only ribs and a band of stone; the wing on the right carries a pale top floor.
  S.quad([0, -0.4, -0.1], [31.4, -0.4, -0.1], [31.4, 14.55, -0.1], [0, 14.55, -0.1], 0xa67463, B, true); for (const x of [6.5, 14.5, 22.5, 30.6]) S.box(x, 7, -0.16, 0.45, 15, 0.14, LIME, CUT); S.box(15.7, 12.2, -0.17, 31.4, 0.4, 0.14, LIME, CUT); S.box(15.7, 14.6, -0.17, 31.4, 0.3, 0.2, LIME, CUT);
  S.quad([0.08, 11.2, -0.15], [0.08, 11.2, -19.7], [0.08, 14.65, -19.7], [0.08, 14.65, -0.15], 0xd5d8d4); S.box(0.15, 11.2, -9.9, 0.3, 0.2, 19.6, WHITE); S.box(0.25, 14.65, -9.9, 0.6, 0.2, 19.7, WHITE); for (let i = 0; i < 4; i++) glaze(S, 0.1, 11.7, 14, -4.6 - i * 4.8, -1 - i * 4.8, 3, 2, { bar: 0xe9ebe8, lit: 0.5, seed: i });
  // Roofs.
  for (const [x, y, z, a, b] of [[2.6, 4.7, -2.7, 5.6, 5.2], [2.9, 6.15, -6, 6.2, 5.4]]) { S.box(x, y, z, a, 0.42, b, WHITE); S.box(x, y - 0.24, z, a - 0.3, 0.06, b - 0.3, 0xf4f1e6, M.LAMP); p.block(rect(x - a / 2, x + a / 2, z - b / 2, z + b / 2), y - 0.25, y + 0.21); }
  for (const [x, z, y] of [[4.6, -0.7, 4.5], [4.6, -4.4, 4.5], [3.7, -5.6, 5.95], [5.4, -8.2, 5.95]]) p.column(x, z, 0, y, 0.11, POST, 0, 8);
  words(p, 'FRANCIS W. PARKER SCHOOL', 5.42, 4.7, -2.7, 4.9, 0.32, '#3a4045', '#e9ebe8', { weight: 700 });
  for (const z of [-1.4, -3.6]) { const y = (x: number) => H - Math.max(0, x - 4.4) * 0.42 + 0.95; S.beam([4.2, y(4.2), z], [7.2, y(7.2), z], 0.06, 0x24282a); for (const x of [4.4, 5.8, 7.2]) S.beam([x, y(x) - 1, z], [x, y(x), z], 0.05, 0x24282a); }
}

/** Lincoln Elementary School on Kemper Place: the middle rises one floor over the rest, with a stone portal and the name; a flagpole on the lawn, as the map has it. */
export function lincoln(k: Kit) {
  const p = k.wall(432.86, -501.44, 411.12, -500.92), S = p.draw, L = 21.75, T = 13.4, H = 17.2, W = 0.06, RED = 0xb06a52;
  // The raised middle stands on the roof of the page.
  S.box(-6, (T + H) / 2, 0, 12.1, H - T, L + 0.06, RED, B, 'b'); p.block(rect(-12, 0, -L / 2, L / 2), T, H); S.box(-6, H + 0.1, 0, 12.4, 0.24, L + 0.36, LIME, CUT, 'b'); S.box(0.1, T + 0.15, 0, 0.2, 0.3, L + 0.1, LIME, CUT, 'k');
  for (const z of [-7.6, -3.8, 0, 3.8, 7.6]) for (const e of [-0.72, 0.72]) sash(S, T + 0.85, z + e, 1.2, 2.1, z + e, { frame: 0x3a342c, trim: LIME, head: 0.2 });
  // Portal of two floors.
  S.quad([W, 0, 2.7], [W, 0, -2.7], [W, 8.8, -2.7], [W, 8.8, 2.7], LIME, CUT); for (const s of [1, -1]) { S.box(0.3, 4.3, s * 2.35, 0.6, 9.4, 0.75, LIME, CUT, 'kb'); S.box(0.34, 9.1, s * 2.35, 0.7, 0.3, 0.95, 0xe4dac0, CUT, 'k'); } S.box(0.3, 9.15, 0, 0.62, 0.7, 5.4, LIME, CUT, 'k'); S.box(0.34, 9.6, 0, 0.8, 0.24, 6, 0xe4dac0, CUT, 'k');
  win(S, W + 0.02, 0.25, 0, 3.4, 2.9, { cols: 4, rows: 3, frame: 0x3a4a3c, sill: false, lit: true }); S.box(0.28, 3.65, 0, 0.5, 0.85, 4, LIME, CUT, 'k'); words(p, 'LINCOLN SCHOOL', 0.55, 3.66, 0, 3.5, 0.5, '#5a5140', '#d6cbb0', { weight: 700 }); win(S, W + 0.02, 5, 0, 3.4, 3.2, { cols: 4, rows: 4, frame: 0x3a342c, trim: LIME, lit: true });
  p.box(0.95, 0.06, 0, 1.9, 0.28, 5.6, STEP, CUT); 
  // Flagpole and name board on the lawn.
  const [u, , v] = p.local(440.9, 0, -503.6), y = p.under(u, v); S.cyl(u, v, y, y + 10, 0.08, 0.05, 8, 0xd8dad8); S.ball(u, y + 10.1, v, 0.12, 0.12, 0.12, 8, 0xc9a24a, M.METAL); p.post(u, v, 0.11, y, y + 10);
  const [a, , b] = p.local(405, 0, -503.8), h = p.under(a, b); S.box(a, h + 0.45, b, 0.5, 1.1, 3.6, RED, B, 'b'); S.box(a, h + 1.06, b, 0.62, 0.16, 3.8, LIME, CUT); p.block(rect(a - 0.25, a + 0.25, b - 1.8, b + 1.8), h, h + 1.1); words(p, 'LINCOLN ELEMENTARY SCHOOL', a + 0.28, h + 0.62, b, 3.1, 0.42, '#f1ead8', '#5b2c22', { weight: 700 });
}

/** 440 W Belden: two slate points over the bays, chimneys, an arch over the door. */
export function belden(k: Kit) {
  const p = k.wall(764.6, -437, 777.2, -437), S = p.draw, SLATE = 0x54504e, H = 9.2;
  for (const s of [1, -1]) { stage(S, -1.5, s * 3.85, H, H + 0.7, 2.6, 2.75, 8, 0xc9a98a, CUT, { turn: Math.PI / 8 }); stage(S, -1.5, s * 3.85, H + 0.65, H + 4.1, 2.85, 0.05, 8, SLATE, M.SHINGLE, { turn: Math.PI / 8 }); S.box(-3.4, H + 2, s * 5.7, 1.5, 4, 0.8, 0xb87050, B, 'b'); S.box(-3.4, H + 4.05, s * 5.7, 1.7, 0.2, 1, 0xc9a98a, CUT); }
  // The deep arch over the door, and the iron rail on the ledge above it.
  const N = 12, R = 1.9, y0 = 3.1; for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, P = (t: number, r: number, x: number) => [x, y0 + Math.sin(t) * r * 0.75, Math.cos(t) * r]; S.quad(P(a, R, 0.12), P(a, R + 0.42, 0.12), P(b, R + 0.42, 0.12), P(b, R, 0.12), 0xa55f44, B); S.quad(P(a, R + 0.42, 0.12), P(a, R + 0.42, 0), P(b, R + 0.42, 0), P(b, R + 0.42, 0.12), 0xc9a98a, CUT); }
  S.box(0.2, 5.15, 0, 0.4, 0.18, 4.8, 0xc9a98a, CUT, 'k'); S.beam([0.34, 5.85, 2.3], [0.34, 5.85, -2.3], 0.05, 0x24282a); for (let i = 0; i <= 10; i++) S.beam([0.34, 5.24, -2.3 + i * 0.46], [0.34, 5.85, -2.3 + i * 0.46], 0.035, 0x24282a);
  S.box(-3, H + 0.7, 0, 1.2, 1.5, 1, 0xd8cdb8, 0, 'b'); S.quad([-2.38, H + 0.3, 0.32], [-2.38, H + 0.3, -0.32], [-2.38, H + 1.2, -0.32], [-2.38, H + 1.2, 0.32], 0x2f3a40, M.GLASS); stage(S, -3, 0, H + 1.45, H + 2.2, 0.9, 0.05, 4, SLATE, M.SHINGLE, { turn: Math.PI / 4 });
}
