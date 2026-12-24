import { M } from '../../game/art';
import { C } from '../../world/classes';
import type { Game } from '../../game/game';
import { cornice, each, mine, win } from '../exteriors/facade';
import { box, group, write, type Draw, type Kit, type Place } from '../exteriors/kit';
import { flat, stage, type XZ } from '../exteriors/roofs';
import type { Shape } from '../../world/build/shape';
import { repave } from '../ground';
import { climber, pickets, rectangle, swings, to, yard } from './southport-play';

/** Audubon and Blaine: what their pages in the book cannot say. */
const B = M.BRICK, CUT = M.CONCRETE, STONE = 0xc9bda4, IRON = 0x1d2022;

const sheet = (S: Shape, x: number, w: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, w / 2], [x, y0, -w / 2], [x, y1, -w / 2], [x, y1, w / 2], c, m);
/** A tall sash of a classroom in ten triangles, for walls with many of them: stone over and under it, a white frame, two panes. */
function pane(S: Shape, y: number, z: number, w: number, h: number, seed: number, x = 0.05) {
  const q = (d: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x + d, lo, z + b], [x + d, lo, z + a], [x + d, hi, z + a], [x + d, hi, z + b], c, m), r = w / 2, n = Math.sin(seed * 12.9898 + z * 7.3) * 43758.5453, on = n - Math.floor(n);
  q(0.01, -r - 0.14, r + 0.14, y - 0.2, y + h + 0.3, 0xc4b8a0, CUT); q(0.025, -r, r, y, y + h, 0xe9e6dc); q(0.04, -r + 0.08, r - 0.08, y + 0.07, y + h * 0.48, 0x2c353b, on > 0.55 ? M.WINDOW : M.GLASS); q(0.04, -r + 0.08, r - 0.08, y + h * 0.52, y + h - 0.07, on > 0.8 ? 0xd9cfb6 : 0x2c353b, on > 0.8 ? 0 : on > 0.55 ? M.WINDOW : M.GLASS);
}
/** A small porch of white stone: four posts, a gable, doors in shadow. */
function portico(p: Place, z: number) {
  p.frame(0, 0, z); const S = p.draw; S.box(0.8, 1.6, 0, 1.6, 3.9, 4.4, 0xd9d3c4, CUT, 'kb'); for (const e of [2, 0.95, -0.95, -2]) { S.box(1.68, 1.75, e, 0.3, 3.4, 0.36, 0xeae5d8, CUT, 'b'); S.box(1.7, 3.4, e, 0.4, 0.16, 0.5, 0xeae5d8, CUT); }
  S.box(0.95, 3.72, 0, 2, 0.5, 4.8, 0xeae5d8, CUT); S.box(0.98, 4.03, 0, 2.2, 0.14, 5.2, 0xeae5d8, CUT); S.tri([1.95, 4.1, 2.5], [1.95, 4.1, -2.5], [1.95, 5.2, 0], 0xe2dccd, CUT); for (const e of [1, -1]) S.quad([2.08, 4.1, e * 2.6], [-0.1, 4.1, e * 2.6], [-0.1, 5.32, 0], [2.08, 5.32, 0], 0xeae5d8, CUT, true);
  win(S, 1.61, 0.1, 0, 1.6, 2.7, { cols: 2, rows: 3, frame: 0x263a5c, sill: false, lit: true }); S.box(2.1, 0.02, 0, 0.8, 0.24, 4.2, STONE, CUT, 'b'); p.bump(0, 1.85, -2.2, 2.2, -0.5, 4.1); p.frame();
}
// ------------------------------------------------------------- Audubon ----
/** After photos of 2013 and 2026: red brick on a rough stone base, a row of brick corbels under the parapet, two taller piers beside the middle of the front on
 *  Cornelia, white porches at the south and west, a chimney over the back, the name in stone over the door on Hoyne. A low annexe carries a painted trip through America; the fence along Hoyne spells the name. */
const RED = 0x9e5844;
const PLAN: XZ[] = [[-2645.73, -2829.65], [-2645.37, -2816.08], [-2637.91, -2816.18], [-2637.82, -2807.63], [-2625.33, -2808], [-2625.34, -2805.86], [-2608.73, -2806.19], [-2608.73, -2805.12], [-2589.68, -2805.43], [-2589.67, -2806.49], [-2578.7, -2806.71], [-2578.92, -2817.08], [-2577.55, -2817.06], [-2577.66, -2823.01], [-2579.33, -2822.87], [-2579.64, -2841.61], [-2619.73, -2840.87], [-2619.51, -2830.05]];
export function audubon(k: Kit) {
  // The edge of the roof: a band of stone over the top windows, a tall parapet of brick on a row of corbels, a thin tile on it.
  { const p = k.at(-2610, -2822, 0, k.ground(-2600, -2803)), H = 17.4; each(p, mine(p, PLAN), (S, l, i) => { if (i === 12) return; const w = l + 0.2; sheet(S, 0.1, w, H - 1.75, H + 0.35, RED, B); S.quad([-0.35, H - 0.5, -l / 2], [-0.35, H - 0.5, l / 2], [-0.35, H + 0.35, l / 2], [-0.35, H + 0.35, -l / 2], RED, B); S.box(-0.1, H + 0.42, 0, 0.62, 0.14, w + 0.1, 0x8d4634, CUT); S.box(0.1, H - 1.86, 0, 0.3, 0.26, w, STONE, CUT, 'k'); S.box(0.12, H - 0.35, 0, 0.16, 0.16, w, 0x8d4634, B, 'k');
    const n = Math.max(2, Math.round(l / 0.95)); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n, q = 0.115; S.quad([q, H - 1.35, z + 0.16], [q, H - 1.35, z - 0.16], [q, H - 0.45, z - 0.16], [q, H - 0.45, z + 0.16], 0x7f4334, B); } }); }
  // The middle of the front: piers that rise over the roof, a stone doorway with a white gable.
  { const p = k.wall(-2608.73, -2805.12, -2589.68, -2805.43), S = p.draw, l = 19.05, H = 17.4;
    for (const s of [1, -1]) { const z = s * (l / 2 - 0.75); S.box(0.15, H / 2 + 1.1, z, 0.42, H + 1.4, 1.5, RED, B, 'kb'); S.box(-0.35, H + 1, z, 1.3, 1.6, 1.5, RED, B, 'b'); S.box(-0.3, H + 1.86, z, 1.7, 0.2, 1.8, 0x8d4634, CUT); S.box(-0.3, H + 1.3, z, 1.5, 0.16, 1.62, 0x8d4634, B); S.box(0.2, 1.2, z, 0.5, 2.6, 1.62, STONE, M.STONE, 'kb'); for (const y of [6.1, 15.3]) S.box(0.2, y, z, 0.46, 0.3, 1.6, STONE, CUT, 'k'); }
    // Its top floor: seven windows under round heads.
    S.quad([0.06, H - 5.6, 7.9], [0.06, H - 5.6, -7.9], [0.06, H - 1.8, -7.9], [0.06, H - 1.8, 7.9], RED, B); for (let i = 0; i < 7; i++) { const z = -6.6 + i * 2.2; win(S, 0.07, H - 5.1, z, 1.25, 2.95, { arch: true, cols: 1, rows: 2, frame: 0xe9e6dc, trim: STONE, lit: i % 3 === 1 }); for (let j = 0; j < 4; j++) { const a = (Math.PI * j) / 4, b = a + Math.PI / 4, y = H - 2.775, P = (t: number, r: number) => [0.1, y + Math.sin(t) * r, z + Math.cos(t) * r]; S.quad(P(a, 0.66), P(a, 0.98), P(b, 0.98), P(b, 0.66), 0x7f4334, B, true); } } S.box(0.1, H - 5.7, 0, 0.2, 0.2, 15.8, STONE, CUT, 'k');
  }
  portico(k.wall(-2625.34, -2805.86, -2608.73, -2806.19), 5.6); portico(k.wall(-2645.73, -2829.65, -2645.37, -2816.08), 3.6);
  // The main door on Hoyne: a block of stone with the name under a narrow pavilion, three windows wide.
  { const p = k.wall(-2577.55, -2817.06, -2577.66, -2823.01), S = p.draw, w = 5.95, H = 17.4; sheet(S, 0.05, w, -0.5, H, RED, B); for (const s of [1, -1]) { S.box(0.12, H / 2 + 1, s * (w / 2 - 0.4), 0.3, H + 1.6, 0.8, RED, B, 'kb'); S.box(-0.2, H + 1.86, s * (w / 2 - 0.4), 1.2, 0.18, 1, 0x8d4634, CUT); }
    S.box(0.1, H + 0.5, 0, 0.3, 1.5, w - 1.4, RED, B, 'kb'); S.box(0.12, H + 1.3, 0, 0.5, 0.18, w - 1, 0x8d4634, CUT); S.box(0.28, 1.9, 0, 0.6, 4.4, 5.2, STONE, M.STONE, 'kb'); S.box(0.34, 4.2, 0, 0.8, 0.22, 5.5, STONE, CUT); sheet(S, 0.6, 3, 0, 2.95, 0x2b2622, 0);
    win(S, 0.61, 0.08, 0, 2.7, 2.75, { cols: 4, rows: 2, frame: 0x263a5c, sill: false, lit: true }); p.board(4.4, 0.55, (c, W, h) => { box(c, 0, 0, W, h, '#c9bda4'); write(c, 'AUDUBON SCHOOL', W / 2, h / 2, W * 0.9, h * 0.66, '#574e40', { font: 'Georgia, serif', weight: 700 }); }, 0.6, 3.55, 0, { px: 56 }); S.box(0.95, 0.05, 0, 0.9, 0.26, 4.2, STONE, CUT, 'b');
    for (const y of [5.4, 9.7, 13.5]) { for (const z of [-1.35, 0, 1.35]) pane(S, y, z, 1.05, y > 5.5 ? 2.5 : 2.8, y + z); S.box(0.12, y - 0.3, 0, 0.16, 0.2, 4.4, STONE, CUT, 'k'); } }
  // The chimney at the back.
  { const p = k.at(-2608.2, -2841.6), S = p.draw; S.box(0, 10.8, 0.4, 2.3, 23.6, 2, 0x9a4936, B, 'b'); S.box(0, 22.7, 0.4, 2.6, 0.3, 2.3, 0x8d4634, B); p.block([[-1.15, -0.6], [1.15, -0.6], [1.15, 1.4], [-1.15, 1.4]], 0, 22.6); }
  annexe(k); hoyne(k);
}
/** The low annexe on the school yard, its long wall one picture: sun over a lake, faces of rock, a road with a number, mountains, a car with a trailer, a skyline, a red biplane, a canyon. */
const TRIP: Draw = (c, W, H) => {
  const u = H, sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#3f8fc4'); sky.addColorStop(1, '#8cc7dc'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  const poly = (col: string, ...q: number[]) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i] * u, H - q[i + 1] * u); c.closePath(); c.fill(); }, dot = (col: string, x: number, y: number, r: number, s = 1) => { c.fillStyle = col; c.beginPath(); c.ellipse(x * u, H - y * u, r * u, r * s * u, 0, 0, 7); c.fill(); };
  // Rays, sun and lake.
  for (let i = 0; i < 9; i++) { const a = 0.1 + i * 0.36, b = a + 0.17; poly('rgba(255,214,120,.35)', 0.95, 0.42, 0.95 + Math.cos(a) * 2, 0.42 + Math.sin(a) * 2, 0.95 + Math.cos(b) * 2, 0.42 + Math.sin(b) * 2); } dot('#e8703a', 0.95, 0.5, 0.36); dot('#f3b04a', 0.95, 0.5, 0.24); poly('#2b6c9c', 0, 0, 0, 0.4, 2, 0.4, 2.1, 0); for (let i = 0; i < 5; i++) poly('#5da3c4', 0.2 + i * 0.33, 0.1 + (i % 3) * 0.08, 0.45 + i * 0.33, 0.13 + (i % 3) * 0.08, 0.4 + i * 0.33, 0.1 + (i % 3) * 0.08);
  // Four faces of rock, hills.
  poly('#a7a094', 1.7, 0, 1.9, 0.5, 2.3, 0.72, 3, 0.66, 3.5, 0.4, 3.7, 0); for (let i = 0; i < 4; i++) { const x = 2.08 + i * 0.35; dot('#c9c2b4', x, 0.44 - (i % 2) * 0.05, 0.14, 1.4); dot('#8b8478', x - 0.05, 0.47, 0.025); dot('#8b8478', x + 0.05, 0.47, 0.025); poly('#8b8478', x - 0.05, 0.33, x + 0.05, 0.33, x, 0.31); }
  // A highway shield, the road that runs through everything.
  c.fillStyle = '#f4f0e4'; c.beginPath(); c.roundRect(3.35 * u, 0.1 * u, 0.5 * u, 0.5 * u, 0.13 * u); c.fill(); write(c, '66', 3.6 * u, 0.38 * u, 0.34 * u, 0.26 * u, '#23262a'); write(c, 'ROUTE', 3.6 * u, 0.18 * u, 0.36 * u, 0.08 * u, '#23262a');
  poly('#4c6478', 3.9, 0.05, 4.35, 0.8, 4.6, 0.6, 4.95, 0.92, 5.5, 0.4, 5.8, 0.05); poly('#eef2f2', 4.23, 0.6, 4.35, 0.8, 4.47, 0.7, 4.4, 0.62); poly('#eef2f2', 4.8, 0.76, 4.95, 0.92, 5.08, 0.78, 4.94, 0.72);
  poly('#5f8f4e', 3.6, 0, 3.7, 0.2, 4.6, 0.3, 5.6, 0.18, 7.6, 0.24, 8.4, 0); poly('#4a4d50', 1.5, 0, 3, 0.1, 6.5, 0.14, W / u, 0.05, W / u, 0); for (let i = 0; i < 26; i++) poly('#f0d060', 2.2 + i * 0.36, 0.045, 2.38 + i * 0.36, 0.05, 2.38 + i * 0.36, 0.065, 2.2 + i * 0.36, 0.06);
  // The skyline and a car with its trailer.
  [0.3, 0.42, 0.36, 0.62, 0.5, 0.74, 0.44, 0.56, 0.38, 0.5, 0.33].forEach((h, i) => { poly('#24384c', 5.75 + i * 0.12, 0.2, 5.75 + i * 0.12, h, 5.86 + i * 0.12, h, 5.86 + i * 0.12, 0.2); }); poly('#24384c', 6.38, 0.7, 6.4, 0.9, 6.42, 0.7);
  c.fillStyle = '#b8322c'; c.beginPath(); c.roundRect(4.75 * u, 0.66 * u, 0.62 * u, 0.18 * u, 0.05 * u); c.fill(); poly('#dfe9ec', 4.88, 0.34, 4.94, 0.45, 5.16, 0.45, 5.24, 0.34); c.fillStyle = '#ece7da'; c.beginPath(); c.roundRect(5.48 * u, 0.52 * u, 0.72 * u, 0.32 * u, 0.14 * u); c.fill(); poly('#3f7fa8', 5.6, 0.3, 5.6, 0.41, 5.8, 0.41, 5.8, 0.3); for (const x of [4.88, 5.24, 5.85]) { dot('#1d2022', x, 0.15, 0.06); dot('#c9c9c4', x, 0.15, 0.028); }
  // A red biplane, a statue with a torch, a banner.
  poly('#c9342e', 7.1, 0.76, 7.75, 0.84, 7.8, 0.74, 7.12, 0.68); for (const y of [0.66, 0.9]) poly('#e2574a', 7.2, y, 7.62, y + 0.05, 7.6, y - 0.01, 7.2, y - 0.05); poly('#c9342e', 7.7, 0.8, 7.86, 0.96, 7.86, 0.8); poly('#7c7466', 8.3, 0.05, 8.36, 0.55, 8.62, 0.55, 8.68, 0.05); dot('#8f8778', 8.49, 0.64, 0.085); poly('#7c7466', 8.58, 0.5, 8.7, 0.84, 8.76, 0.82, 8.66, 0.48); dot('#f0b040', 8.74, 0.9, 0.06);
  poly('#c9342e', 9, 0.1, 9.05, 0.6, 9.5, 0.72, 9.4, 0.4, 9.6, 0.2); poly('#f0d060', 9.1, 0.3, 9.16, 0.5, 9.36, 0.52, 9.3, 0.3);
  // Red rock.
  poly('#c97a45', 9.7, 0, 9.85, 0.7, 10.5, 0.78, 10.6, 0.5, 11.1, 0.55, 11.3, 0.86, W / u, 0.8, W / u, 0); for (let i = 0; i < 4; i++) poly(['#a85a34', '#dd9a5c'][i % 2], 9.75, 0.1 + i * 0.13, W / u, 0.14 + i * 0.14, W / u, 0.2 + i * 0.14, 9.77, 0.15 + i * 0.13); poly('#3e6a3c', 11.5, 0, 11.52, 0.34, 11.6, 0.34, 11.62, 0);
};
function annexe(k: Kit) {
  const x0 = -2619.2, x1 = -2580.2, z0 = -2844.9, z1 = -2841, p = k.at((x0 + x1) / 2, z0, Math.PI / 2, k.ground(-2600, -2846.5)), S = p.draw, l = x1 - x0, h = 4.1, d = z1 - z0; // +x points north, the reader's right is west
  S.box(-d / 2, h / 2 - 0.3, 0, d, h + 0.6, l, 0x9e9990, CUT, 'bt'); S.box(-d / 2, h + 0.02, 0, d, 0.06, l, 0x8b867c, CUT); for (const s of [1, -1]) S.box(-d / 2, h + 0.16, s * (l / 2 - 0.15), d, 0.32, 0.36, 0x9a4936, B); S.box(-0.12, h + 0.16, 0, 0.36, 0.32, l + 0.1, 0x9a4936, B);
  p.block([[-d, -l / 2], [0, -l / 2], [0, l / 2], [-d, l / 2]], -0.6, h + 0.3); p.board(l - 0.4, h - 0.7, TRIP, 0.03, (h - 0.7) / 2 + 0.55, 0, { px: 30 });
  for (const z of [-6.2, 3.4]) { S.box(0.03, 1.1, z, 0.12, 2.2, 1.9, 0x35506a); S.quad([0.1, 0.05, z + 0.02], [0.1, 0.05, z - 0.02], [0.1, 2.15, z - 0.02], [0.1, 2.15, z + 0.02], 0x1f2f40); }
}
/** Along Hoyne: the fence with a letter on every other panel, the yard with its climbing frame in blue and yellow, the sign at the corner of Cornelia. */
function hoyne(k: Kit) {
  const p = k.at(-2588, -2850), S = p.draw, x = -2575.9;
  pickets(p, [[x, -2873.2], [x, -2859]]); pickets(p, [[x, -2856.2], [x, -2842.6]]); pickets(p, [[x, -2839], [x, -2822.2]]); pickets(p, [[x, -2817.8], [x, -2788.2], [-2620.8, -2787.6]]); pickets(p, [[-2624.4, -2787.6], [-2655.6, -2787.2]]);
  [...'AUDUBON'].forEach((t, i) => { const z = -2841.2 - 2.35 * (i + 1) - (i > 5 ? 3 : 0), [u, v] = to(p, [x + 0.09, z]); p.board(1.05, 1.12, (c, w, h) => { box(c, 0, 0, w, h, '#1f2f55'); write(c, t, w / 2, h / 2, w * 0.7, h * 0.76, '#d9b84a', { outline: '#f3ecd2' }); }, u, p.under(u, v) + 0.72, v, { px: 56, key: t }); S.box(u - 0.05, p.under(u, v) + 0.72, v, 0.03, 1.12, 1.05, 0x1f2f55); });
  climber(p, [-2588.5, -2864], 0.06, { post: 0xe9b820, panel: 0x2348a8, roof: 0x2348a8, slide: 0x2348a8, bar: 0xe9b820 });
  { const [u, v] = to(p, [-2579.4, -2791.4]), y = p.under(u, v), a = -Math.PI / 4; p.frame(u, y, v, a); S.cyl(0, 0, 0, 1.75, 0.1, 0.1, 8, IRON); S.box(0, 2.5, 0, 0.32, 1.6, 2.7, 0x1f2f6a); p.post(u, v, 0.14, 0, 1.8);
    const face: Draw = (c, w, h) => { box(c, 0, 0, w, h, '#1f2f6a'); write(c, 'AUDUBON', w * 0.44, h * 0.17, w * 0.74, h * 0.22, '#e0b63c', { font: 'Georgia, serif' }); write(c, 'ELEMENTARY', w * 0.44, h * 0.36, w * 0.74, h * 0.14, '#e0b63c', { font: 'Georgia, serif' }); box(c, w * 0.05, h * 0.47, w * 0.9, h * 0.48, '#eceae0'); ['READ', 'SOMETHING', 'TODAY'].forEach((t, i) => write(c, t, w / 2, h * (0.56 + i * 0.15), w * 0.7, h * 0.1, '#23262a', { font: 'Overpass, Arial, sans-serif', weight: 700 })); };
    for (const s of [1, -1]) p.board(2.56, 1.46, face, s * 0.175, 2.5, 0, { on: true, a: s > 0 ? 0 : Math.PI, px: 64, key: 'reader' }); p.frame(); }
}

// -------------------------------------------------------------- Blaine ----
/** After photos of 2013 and later: red brick, pale stone sills, a ground floor of rough stone, a green copper cornice. The door on Southport is a stone portal; over it stand
 *  a tall window, a panel of brick and a window with a round head. In front of it a garden behind iron bars and a hedge. */
const ROSE = 0xa05446, COPPER = 0x5f9380, WHITE = 0xe9e6dc;
/** The houses of 1893 and 1905, three floors on a high base; the low wing of 1964 along Janssen. The outline is the map's, which knows only one height for all of them. */
const OLD: XZ[] = [[-1272.2, -3421.9], [-1261.2, -3421.9], [-1261.2, -3421.1], [-1242.4, -3421.1], [-1242.4, -3422.2], [-1229.2, -3422], [-1229.2, -3425.2], [-1226.07, -3425.2], [-1226.07, -3424.2], [-1200.4, -3424.4], [-1200.55, -3433.06], [-1199.33, -3433.06], [-1199.29, -3438.39], [-1200.66, -3438.4], [-1200.88, -3448.9], [-1211.55, -3448.86], [-1211.63, -3458.15], [-1226.42, -3457.97], [-1226.11, -3437.85], [-1232.36, -3437.9], [-1232.3, -3458], [-1271.4, -3457.3]];
const NEW: XZ[] = [[-1293.51, -3452.6], [-1285.9, -3452.6], [-1285.44, -3432.7], [-1272.3, -3433], [-1272.16, -3436.7], [-1282.06, -3436.6], [-1282.24, -3451.56], [-1280.6, -3456.7], [-1274.73, -3456.8], [-1275.84, -3509.7], [-1281.6, -3509.8], [-1281.74, -3514.95], [-1288.6, -3514.85], [-1288.6, -3513.6], [-1294.86, -3513.4]];
const FLOOR = [3.55, 7.95, 12.3], EAVES = 15.75, TOP = 17.3;
function walls(k: Kit) {
  const y = k.ground(-1197, -3435), p = k.at(-1236, -3440, 0, y), r = mine(p, OLD);
  each(p, r, (S, l, i) => {
    sheet(S, 0, l, 2.7, TOP, ROSE, B); sheet(S, 0.04, l, -1, 2.7, 0xb9ae98, M.STONE); S.quad([-0.3, TOP - 0.9, -l / 2], [-0.3, TOP - 0.9, l / 2], [-0.3, TOP, l / 2], [-0.3, TOP, -l / 2], 0x8c4a3d, B); S.box(-0.14, TOP + 0.05, 0, 0.42, 0.12, l + 0.05, COPPER);
    if (i === 11) return; // the doorway, see below
    S.box(0.05, 2.72, 0, 0.2, 0.2, l + 0.06, STONE, CUT, 'k'); S.box(0.22, EAVES, 0, 0.5, 0.3, l + 0.3, COPPER, 0, 'k'); S.box(0.1, EAVES - 0.3, 0, 0.26, 0.3, l + 0.1, STONE, CUT, 'k'); for (const f of [1, 2]) S.box(0.03, FLOOR[f] - 0.32, 0, 0.12, 0.18, l + 0.04, STONE, CUT, 'k');
    if (l < 1.8) return; const mid = i === 2, back = i > 13, n = Math.max(1, Math.round((l - 0.8) / (mid ? 2.7 : back ? 3.4 : 2.25))), u = (l - 0.8) / n;
    for (let j = 0; j < n; j++) { const z = -l / 2 + 0.4 + u * (j + 0.5); if (mid && j === 3) { for (const f of [0, 1]) pane(S, FLOOR[f], z, 1.5, 2.8, i + f); } else for (const f of [0, 1]) pane(S, FLOOR[f], z, 1.2, 2.75, i * 3 + f); if (mid) win(S, 0.02, FLOOR[2], z, 1.35, 2.95, { arch: true, cols: 1, rows: 2, frame: WHITE, trim: STONE, lit: j % 3 === 1 }); else pane(S, FLOOR[2], z, 1.2, 2.5, i * 5); if (!back && n > 1 && (j + i) % 4 !== 3) pane(S, 0.85, z, 1.1, 1.2, i * 7 + j, 0.07); }
    if (mid) { S.box(0.1, TOP + 0.75, 0, 0.34, 1.5, 6.4, ROSE, B, 'b'); S.box(0.1, TOP + 1.55, 0, 0.5, 0.14, 6.7, COPPER); for (const s of [1, -1]) S.box(0.1, TOP + 1, s * 3.1, 0.6, 2, 0.6, ROSE, B, 'b'); }
  });
  flat(p.draw, r, TOP - 0.9, 0x8d887d, CUT); p.block(r, -1, TOP - 0.9); r.forEach((a, i) => p.fence(...a, ...r[(i + 1) % r.length], TOP - 1, TOP));
  // Round corners of the oldest part under pointed roofs of slate.
  const S = p.draw, Q = Math.PI / 8, R = 2.15; for (const [x, z] of [[-1271, -3423.2], [-1230.3, -3423.3], [-1271.2, -3446.8]]) { const [u, v] = to(p, [x, z]), a = R * Math.cos(Q), w = 2 * R * Math.sin(Q), t = { turn: Q };
    stage(S, u, v, -1, 2.7, R + 0.06, R + 0.06, 8, 0xb9ae98, M.STONE, t); stage(S, u, v, 2.7, TOP - 0.2, R, R, 8, ROSE, B, t); for (const [h, e, c] of [[2.65, 0.16, STONE], [11.95, 0.1, STONE], [15.5, 0.34, COPPER], [16.9, 0.4, COPPER]] as const) stage(S, u, v, h, h + 0.24, R + e, R + e, 8, c, 0, { turn: Q, cap: true }); stage(S, u, v, 17.1, 21.6, R + 0.36, 0.04, 8, 0x454c50, M.SHINGLE, t); S.cyl(u, v, 21.4, 22.1, 0.07, 0.02, 6, COPPER);
    for (let i = 0; i < 8; i++) { const b = Q + (i + 0.5) * 2 * Q; if (Math.cos(b) * (x < -1250 ? -1 : 0.2) + Math.sin(b) * (z > -3430 ? 1 : -1) < 0.2) continue; /* inside the house */ p.frame(u + Math.cos(b) * a, 0, v + Math.sin(b) * a, -b); for (const f of FLOOR) pane(p.draw, f, 0, w - 0.5, 2.6, f + i); } p.frame(); p.block(Array.from({ length: 8 }, (_, i): XZ => [u + Math.cos(Q + i * 2 * Q) * R, v + Math.sin(Q + i * 2 * Q) * R]), -1, TOP); }
  // Two chimneys over the back.
  for (const x of [-1262, -1258.4]) { const [u, v] = to(p, [x, -3455]); S.box(u, 19, v, 1.7, 5, 1.7, 0x8c4a3d, B, 'b'); S.box(u, 21.5, v, 1.9, 0.24, 1.9, STONE, CUT); }
  // The low wing: a base of brick, panels in white, long windows.
  { const q = mine(p, NEW), h = 4.3; each(p, q, (D, l, i) => { sheet(D, 0, l, -1, h, 0x9a5a48, B); D.box(0.12, h + 0.02, 0, 0.36, 0.34, l + 0.2, 0xe2ded2, 0); if (l < 5 || i === 2) return; const n = Math.max(1, Math.floor(l / 5.4)), u = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + u * (j + 0.5); D.box(0.03, 2.25, z, 0.1, 2.5, u - 1.1, 0xd9d5c8, 0, 'k'); win(D, 0.09, 1.75, z, u - 1.5, 1.7, { cols: 4, rows: 1, frame: 0xe9e6dc, sill: false, lit: (j + i) % 3 === 0 }); D.box(0.1, 1.38, z, 0.04, 0.5, u - 1.5, 0x4f7f93, 0, 'k'); } }); flat(p.draw, q, h, 0xa39d90, CUT); p.block(q, -1, h);
    const w = k.wall(-1285.44, -3432.7, -1272.3, -3433, y); w.board(4.6, 1.05, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'JAMES G. BLAINE', W / 2, H * 0.3, W * 0.96, H * 0.44, '#ece8dc', { font: 'Overpass, Arial, sans-serif', weight: 800 }); write(c, 'PUBLIC SCHOOL', W / 2, H * 0.76, W * 0.62, H * 0.28, '#ece8dc', { font: 'Overpass, Arial, sans-serif', weight: 700 }); }, 0.05, 3, 3.6, { cut: true, px: 64 }); }
}
export function blaine(k: Kit) {
  walls(k);
  { const p = k.wall(-1199.33, -3433.06, -1199.29, -3438.39, k.ground(-1197, -3435)), S = p.draw, l = 5.33, H = TOP, f = (y0: number, y1: number, c: number, m: number, x = 0.05, w = l) => S.quad([x, y0, w / 2], [x, y0, -w / 2], [x, y1, -w / 2], [x, y1, w / 2], c, m);
    f(-0.5, H, ROSE, B); for (const s of [1, -1]) S.quad([0.05, -0.5, (s * l) / 2], [-0.02, -0.5, (s * l) / 2], [-0.02, H, (s * l) / 2], [0.05, H, (s * l) / 2], ROSE, B, true);
    // Portal: blocks of smooth stone, a frieze with the name, a cornice with small teeth.
    for (const s of [1, -1]) { S.box(0.35, 1.7, s * 2.05, 0.6, 4, 1.1, STONE, CUT, 'kb'); for (let i = 0; i < 6; i++) S.box(0.66, 0.35 + i * 0.6, s * 2.05, 0.03, 0.04, 1.1, 0xa89d86); } S.box(0.35, 3.75, 0, 0.6, 0.9, 5.2, STONE, CUT, 'k'); cornice(S, 0.1, 4.2, 0, 5.2, 0.8, 0.42, STONE, { step: 0.26, code: CUT });
    f(0, 3.3, 0x3a342e, 0, 0.08, 3); win(S, 0.1, 0.06, 0, 2.7, 2.45, { cols: 2, rows: 2, frame: 0x23272a, glass: 0x20272a, sill: false, bar: 0.12 }); win(S, 0.1, 2.6, 0, 2.7, 0.66, { cols: 3, rows: 1, frame: 0x23272a, sill: false, lit: true });
    p.board(4.2, 0.42, (c, w, h) => { box(c, 0, 0, w, h, '#c9bda4'); write(c, 'JAMES G. BLAINE SCHOOL', w / 2, h / 2, w * 0.94, h * 0.62, '#574e40', { font: 'Georgia, serif', weight: 700 }); }, 0.67, 3.74, 0, { px: 64 });
    S.box(0.95, 0.03, 0, 1.4, 0.22, 4.4, STONE, CUT, 'b');
    // Over it.
    win(S, 0.06, 5.6, 0, 2.1, 2.9, { cols: 2, rows: 2, frame: WHITE, trim: STONE, head: 0.24, lit: true }); S.box(0.1, 9.35, 0, 0.14, 0.85, 2.5, 0x96402f, B, 'k'); for (const y of [8.9, 9.82]) S.box(0.12, y, 0, 0.16, 0.12, 2.9, STONE, CUT, 'k');
    win(S, 0.06, 10.3, 0, 2.1, 4.5, { arch: true, cols: 2, rows: 4, frame: WHITE, trim: STONE, surround: 0.2, lit: true }); S.box(0.13, 14.95, 0, 0.2, 0.5, 0.34, STONE, CUT); S.box(0.1, 13.72, 0, 0.08, 0.16, 2.1, WHITE);
    S.box(0.3, EAVES, 0, 0.6, 0.32, l + 0.3, COPPER, 0, 'k'); S.box(0.16, EAVES - 0.3, 0, 0.3, 0.3, l + 0.1, STONE, CUT, 'k'); }
  const p = k.at(-1210, -3440), S = p.draw, x = -1187.4;
  // Garden: bars with a hedge behind them, a gate in front of the door.
  pickets(p, [[-1200.4, -3422.4], [x, -3422.4], [x, -3433.8]]); pickets(p, [[x, -3437.6], [x, -3450.4], [-1200.4, -3450.4]]);
  for (const [a, b] of [[-3423, -3433.5], [-3437.9, -3449.8]]) { const n = Math.round(Math.abs(b - a) / 1.4); for (let i = 0; i < n; i++) { const [u, v] = to(p, [x - 0.55, a + ((b - a) * (i + 0.5)) / n]); S.ball(u, p.under(u, v) + 0.5, v, 0.42, 0.72 + (i % 3) * 0.05, 0.86, 5, i % 2 ? 0x3f6b34 : 0x487539, M.FOLIAGE); } }
  // The sign at the corner of Grace: a white board on a white post, a line of amber lights under the name.
  { const [u, v] = to(p, [-1190.4, -3425.6]), g = p.under(u, v); p.frame(u, g, v, -0.6); const D = p.draw, white = 0xe9e7e0; D.box(0, 1.1, 0, 0.45, 2.4, 0.55, white, CUT, 'b'); D.box(0, 2.75, 0, 0.5, 0.95, 3.1, white); p.bump(-0.22, 0.22, -0.28, 0.28, 0, 2.3); for (const s of [1, -1]) p.board(3, 0.86, (c, w, h) => { box(c, 0, 0, w, h, '#e9e7e0'); write(c, 'JAMES G. BLAINE SCHOOL', w / 2, h * 0.24, w * 0.92, h * 0.22, '#23262a', { font: 'Georgia, serif', weight: 700 }); box(c, w * 0.05, h * 0.44, w * 0.9, h * 0.44, '#15171a'); write(c, 'READING NIGHT FRIDAY', w / 2, h * 0.66, w * 0.82, h * 0.24, '#ff9a3a', { lit: true, font: 'Overpass, Arial, sans-serif' }); }, s * 0.265, 2.75, 0, { on: true, a: s > 0 ? 0 : Math.PI, px: 64, key: 'blainesign' }); p.frame(); }
  // The small ones' yard at the corner of Grace and Janssen.
  climber(p, [-1290.4, -3437.2], Math.PI / 2, { post: 0x2f6fb0, panel: 0xd8402f, roof: 0xd8402f, slide: 0xf0b52a, bar: 0xf0b52a });
  pickets(p, [[-1296, -3449.6], [-1296, -3437.4]]); pickets(p, [[-1296, -3434.4], [-1296, -3421.8], [-1285.5, -3421.8]]); pickets(p, [[-1282.4, -3421.8], [-1274.2, -3421.8]]);
  swings(p, [-1260.6, -3498.6], 0, 4, 0x2f6fb0);
}

export function schools(g: Game) {
  yard(g, rectangle(-2599, -2872.6, -2577.5, -2842)); yard(g, rectangle(-2582, -2794, -2577, -2788.8)); yard(g, rectangle(-2620, -2846, -2579.8, -2841.6)); yard(g, rectangle(-2602.5, -2804.6, -2595.8, -2798));
  g.world.clearing(rectangle(-1296, -3516, -1198.9, -3420.2), { trees: false, furniture: false, cars: false, buildings: true, doors: true }); yard(g, rectangle(-2628, -2805.5, -2618, -2799)); yard(g, rectangle(-2576.9, -2824, -2572, -2816));
  yard(g, rectangle(-1198.8, -3439, -1186, -3432.4)); yard(g, rectangle(-1294.5, -3449, -1280, -3422.6)); yard(g, rectangle(-1264, -3503, -1257, -3494));
  for (const r of [rectangle(-1198.9, -3433.6, -1187.4, -3422.4), rectangle(-1200.2, -3450.4, -1187.4, -3438), rectangle(-2636, -2803, -2624.6, -2788.4), rectangle(-2620.6, -2803, -2576.6, -2788.6)]) repave(g, r, { [C.PLAZA]: C.LAWN, [C.PAVED]: C.LAWN, [C.PLAYGROUND]: C.LAWN });
  group(g, 'audubon', -2600, -2830, 'chunk', audubon);
  group(g, 'blaine', -1235, -3450, 'chunk', blaine);
}
