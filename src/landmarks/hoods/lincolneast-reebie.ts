import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { box, clearWall, write, type Draw, type Kit } from '../exteriors/kit';
import { win } from '../exteriors/facade';
import { words } from '../exteriors/townhouses';
import type { Game } from '../../game/game';

/** Reebie Storage Warehouse, 2325-2333 North Clark Street, 1922, after photos: a cream front like a temple by the Nile, with six columns that open like lotus
 *  flowers, winged suns on a fluted band and a pharaoh on each side of the door; above it a blind wall with four files of small windows. The drawings are our own. */
const CUT = M.CONCRETE, G = M.GLOSS, CREAM = 0xe4d8ba, PALE = 0xefe6cd, GOLD = 0xc9a03c, GREEN = 0x3f8f6b, BLUE = 0x3a6ba5, RED = 0xb04a4e, TEAL = 0x1f5a55, DARK = 0x23282b, ROW = 6.6, TOP = 25.7;
export const FRONT = [845.86, -523.63, 858.02, -496.68] as const;

const SUN: Draw = (c, W, H) => { // a sun with two wings
  c.clearRect(0, 0, W, H); const m = W / 2, y = H * 0.5;
  for (const s of [1, -1]) for (let r = 0; r < 3; r++) { c.fillStyle = ['#3a6ba5', '#3f8f6b', '#c9a03c'][r]; for (let i = 0; i < 9; i++) { const a = m + s * (H * 0.42 + i * W * 0.042 * (1 - r * 0.16)), h = H * (0.62 - i * 0.03 - r * 0.17); c.beginPath(); c.moveTo(a, H * 0.16 + i * H * 0.012); c.lineTo(a + s * W * 0.038, H * 0.17 + i * H * 0.012); c.lineTo(a + s * W * 0.03, H * 0.16 + h); c.lineTo(a - s * W * 0.004, H * 0.13 + h); c.closePath(); c.fill(); } }
  c.fillStyle = '#e9c65a'; c.beginPath(); c.arc(m, y, H * 0.36, 0, 7); c.fill(); c.fillStyle = '#c8702f'; c.beginPath(); c.arc(m, y, H * 0.27, 0, 7); c.fill();
};
const LOTUS: Draw = (c, W, H) => { // buds on tall stems, for the feet of the columns and the panels under the windows
  box(c, 0, 0, W, H, '#efe6cd'); const n = Math.max(3, Math.round(W / H / 0.42));
  for (let i = 0; i < n; i++) { const x = (W * (i + 0.5)) / n, t = i % 2 ? 0.42 : 0.16, w = (W / n) * 0.42; c.fillStyle = '#2f6d7d'; c.fillRect(x - w * 0.1, H * (t + 0.2), w * 0.2, H); c.fillStyle = '#4f9a78'; c.beginPath(); c.moveTo(x, H * (t + 0.36)); c.lineTo(x - w, H * t); c.lineTo(x + w, H * t); c.fill(); c.fillStyle = '#b8505c'; c.beginPath(); c.moveTo(x, H * (t + 0.26)); c.lineTo(x - w * 0.5, H * (t - 0.03)); c.lineTo(x + w * 0.5, H * (t - 0.03)); c.fill(); }
  box(c, 0, H * 0.92, W, H * 0.08, '#3a5a94');
};
/** A king with crossed arms, twice as tall as people, in gold and blue. */
function pharaoh(S: Shape, x: number, z: number, y: number) {
  const SKIN = 0xc49a45, CLOTH = 0xb8873a; S.box(x, y + 0.45, z, 0.75, 0.9, 0.8, TEAL, G, 'kb'); const f = y + 0.9;
  for (const s of [1, -1]) { S.cyl(x + 0.05, z + s * 0.13, f, f + 0.95, 0.09, 0.12, 8, SKIN, G, false); S.box(x + 0.14, f + 0.05, z + s * 0.13, 0.3, 0.1, 0.15, SKIN, G, 'b'); }
  S.cyl(x, z, f + 0.7, f + 1.45, 0.3, 0.22, 10, CLOTH, G, false); S.box(x + 0.24, f + 1.02, z, 0.08, 0.62, 0.2, BLUE, G); S.cyl(x, z, f + 1.42, f + 1.54, 0.24, 0.24, 10, BLUE, G, false); S.tube([[x, f + 1.5, z], [x, f + 1.8, z], [x, f + 2.15, z], [x, f + 2.3, z]], [[0.2, 0.17], [0.26, 0.2], [0.34, 0.21], [0.16, 0.12]], 10, SKIN, G);
  for (const s of [1, -1]) { S.tube([[x, f + 2.12, z + s * 0.33], [x + 0.08, f + 1.76, z + s * 0.36], [x + 0.26, f + 1.92, z - s * 0.12]], [0.085, 0.075, 0.06], 7, SKIN, G); S.beam([x + 0.3, f + 1.78, z + s * 0.1], [x + 0.26, f + 2.24, z - s * 0.26], 0.045, s > 0 ? GOLD : BLUE, G); }
  S.ball(x + 0.03, f + 2.5, z, 0.15, 0.19, 0.14, 10, SKIN, G); S.box(x + 0.17, f + 2.29, z, 0.05, 0.16, 0.06, BLUE, G); S.tube([[x - 0.04, f + 2.1, z], [x - 0.05, f + 2.45, z], [x - 0.03, f + 2.68, z], [x - 0.02, f + 2.78, z]], [[0.33, 0.1], [0.25, 0.14], [0.17, 0.15], [0.04, 0.04]], 10, GOLD, G); for (const s of [1, -1]) for (let i = 0; i < 3; i++) S.box(x + 0.09, f + 2.14 + i * 0.13, z + s * 0.23, 0.05, 0.05, 0.13, BLUE, G); S.box(x + 0.15, f + 2.7, z, 0.05, 0.14, 0.05, BLUE, G);
}
export function reebie(k: Kit) {
  const p = k.wall(...FRONT), S = p.draw, L = 29.56, W = 0.1, up = (x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);
  up(W, -L / 2, L / 2, ROW, TOP, CREAM, M.BRICK); up(W, -L / 2, L / 2, -1, ROW, 0x6d6557); S.box(0.25, TOP + 0.15, 0, 0.7, 0.34, L + 0.3, PALE, CUT); S.box(0.2, TOP - 0.55, 0, 0.3, 0.3, L + 0.1, PALE, CUT, 'k'); S.box(0.18, TOP - 0.95, 0, 0.2, 0.2, L, BLUE, G, 'k'); for (const s of [1, -1]) S.quad([W, -1, s * L / 2], [W, TOP, s * L / 2], [0, TOP, s * L / 2], [0, -1, s * L / 2], CREAM, 0, true);
  // Ground floor: a pier at each end, six columns, glass far behind them.
  const cols = [10.6, 6.2, 1.95, -1.95, -6.2, -10.6];
  for (const s of [1, -1]) { S.box(0.36, 2.4, s * (L / 2 - 0.75), 0.6, 6.8, 1.5, PALE, CUT, 'kt'); S.box(0.36, 2.4, s * (L / 2 - 3.6), 0.6, 6.8, 0.9, PALE, CUT, 'kt'); }
  for (const [a, b] of [[10.6, 6.2], [6.2, 1.95], [-1.95, -6.2], [-6.2, -10.6]]) { const c = (a + b) / 2, w = Math.abs(a - b) - 1.2; S.quad([0.16, 1.35, c + w / 2], [0.16, 1.35, c - w / 2], [0.16, 4.5, c - w / 2], [0.16, 4.5, c + w / 2], DARK, M.GLASS); for (let i = 0; i <= 6; i++) up(0.2, c - w / 2 + (w * i) / 6 - 0.03, c - w / 2 + (w * i) / 6 + 0.03, 1.35, 3.6, TEAL); for (const y of [1.35, 3.6, 4.5]) S.box(0.22, y, c, 0.14, 0.12, w, TEAL, G, 'k'); up(0.24, c - w / 2, c + w / 2, 3.68, 4.42, TEAL, G); p.board(w, 0.95, LOTUS, 0.22, 0.85, c, { key: `lotus${w.toFixed(1)}`, px: 48 }); }
  ['FIREPROOF', 'STORAGE', 'MOVING', 'PACKING'].forEach((t, i) => words(p, t, 0.27, 4.05, [8.4, 4.07, -4.07, -8.4][i], 2.6, 0.5, '#d9b75a', '#1f5a55', { weight: 700 }));
  for (const s of [1, -1]) { const c = s * (L / 2 - 2.3), w = 1.6; S.quad([0.16, 0.4, c + w / 2], [0.16, 0.4, c - w / 2], [0.16, 4.5, c - w / 2], [0.16, 4.5, c + w / 2], DARK, M.GLASS); words(p, 'REEBIE', 0.24, 4.05, c, w, 0.5, '#d9b75a', '#1f5a55', { weight: 700 }); p.board(w, 0.95, LOTUS, 0.22, 0.85, c, { key: 'lotus1', px: 48 }); }
  for (const z of cols) {
    const x = 0.45; S.cyl(x, z, -0.3, 3.7, 0.5, 0.47, 16, PALE, G, false); for (const [a, b, r, c] of [[0.12, 0.3, 0.53, BLUE], [1.25, 1.35, 0.52, GOLD], [3.3, 3.42, 0.5, GOLD], [3.48, 3.6, 0.5, BLUE]] as const) S.cyl(x, z, a, b, r, r, 16, c, G, false);
    S.cyl(x, z, 3.62, 4.1, 0.49, 0.56, 16, GREEN, G, false); S.cyl(x, z, 4.1, 4.42, 0.56, 0.68, 16, RED, G, false); S.cyl(x, z, 4.42, 4.7, 0.68, 0.84, 16, BLUE, G, false); S.cyl(x, z, 4.7, 4.86, 0.84, 0.88, 16, GOLD, G); S.box(x, 4.95, z, 1.1, 0.2, 1.1, PALE, CUT);
    for (let i = 0; i < 9; i++) { const a = -1.5 + (i * 3) / 8, c = Math.cos(a), s = Math.sin(a), q = (r: number, y: number, e: number) => [x + c * r - s * e, y, z + s * r + c * e]; S.quad(q(0.53, 0.4, 0.05), q(0.53, 0.4, -0.05), q(0.53, 1.1, -0.11), q(0.53, 1.1, 0.11), i % 2 ? RED : GREEN, G); S.quad(q(0.51, 3.7, 0.03), q(0.51, 3.7, -0.03), q(0.86, 4.66, -0.07), q(0.86, 4.66, 0.07), GOLD, G); }
    p.post(x, z, 0.52, -1, 5);
  }
  // Door between the kings.
  for (const s of [1, -1]) { up(0.2, s * 1.05 - 0.42, s * 1.05 + 0.42, 0, 4.9, TEAL, G); pharaoh(S, 0.62, s * 1.05, -0.05); for (const [y, c] of [[3.95, GOLD], [4.4, BLUE]] as const) S.box(0.26, y, s * 1.05, 0.12, 0.3, 0.6, c, G, 'k'); p.post(0.65, s * 1.05, 0.38, -1, 3); }
  up(0.18, -0.64, 0.64, 0, 3.5, 0x5b3421); win(S, 0.2, 0.08, 0, 1.12, 2.35, { cols: 2, rows: 4, frame: 0x8a5230, sill: false, lit: true }); win(S, 0.2, 2.6, 0, 1.12, 0.85, { cols: 4, rows: 2, frame: 0x8a5230, sill: false, lit: true }); words(p, '2325-33', 0.27, 3.72, 0, 1.25, 0.34, '#e6cf86', '#1f5a55', { weight: 700 });
  // Beam, fluted band, suns.
  S.box(0.62, 5.25, 0, 1.24, 0.5, L, PALE, CUT, 'k'); S.quad([0.95, 5.5, L / 2], [0.95, 5.5, -L / 2], [1.35, 6.45, -L / 2], [1.35, 6.45, L / 2], CREAM, G); S.box(0.7, 6.55, 0, 1.4, 0.2, L + 0.1, PALE, CUT); up(0.98, -L / 2, L / 2, 5.5, 5.62, GOLD, G); for (let i = 0; i < 96; i++) { const z = -L / 2 + (L * (i + 0.5)) / 96; S.quad([0.99, 5.62, z + 0.08], [0.99, 5.62, z - 0.08], [1.33, 6.38, z - 0.08], [1.33, 6.38, z + 0.08], i % 2 ? GREEN : GOLD, G); }
  for (const s of [1, -1]) S.quad([W, 5, s * L / 2], [1.24, 5, s * L / 2], [1.38, 6.6, s * L / 2], [W, 6.6, s * L / 2], PALE, CUT, true); S.quad([W, 5.02, -L / 2], [1.24, 5.02, -L / 2], [1.24, 5.02, L / 2], [W, 5.02, L / 2], 0xcfc4a6, CUT, true);
  for (const [z, w] of [[0, 5.4], [11.6, 2.7], [-11.6, 2.7]]) p.board(w, 0.95, SUN, 1.24, 5.98, z, { key: `sun${w}`, cut: true, lean: -0.4, px: 60 });
  // Four files of small windows, the lowest ones in frames of coloured tile.
  for (const z of [11, 3.9, -3.9, -11]) for (let f = 0; f < 5; f++) {
    const y = 8.3 + f * 3.3; win(S, W, y, z, 1, 1.75, { cols: 2, rows: 4, frame: 0x7a5a3a, trim: PALE, head: 0.2, lit: (f + (z > 0 ? 1 : 0)) % 4 === 0 });
    if (!f) { for (const s of [1, -1]) { S.box(W + 0.12, y + 0.95, z + s * 0.75, 0.24, 2.3, 0.26, 0xcfe0de, G, 'k'); S.box(W + 0.13, y + 0.95, z + s * 0.75, 0.26, 1.9, 0.1, BLUE, G, 'k'); } S.box(W + 0.16, y + 2.3, z, 0.34, 0.6, 1.9, 0xcfe0de, G, 'k'); p.board(1.3, 0.42, SUN, W + 0.36, y + 2.3, z, { key: 'sunw', cut: true, px: 64 }); for (const s of [1, -1]) S.box(W + 0.14, y + 2.95, z + s * 0.6, 0.22, 0.7, 0.24, GREEN, G, 'k'); }
  }
}
export function reebieGround(g: Game) { clearWall(g, ...FRONT, 4.5); }
void write;
