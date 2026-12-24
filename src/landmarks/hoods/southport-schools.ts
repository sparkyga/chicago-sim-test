import { M } from '../../game/art';
import { C } from '../../world/classes';
import type { Game } from '../../game/game';
import { cornice, win } from '../exteriors/facade';
import { box, group, write, type Draw, type Kit } from '../exteriors/kit';
import { repave } from '../ground';
import { climber, pickets, rectangle, swings, to, yard } from './southport-play';

/** Audubon and Blaine: what their pages in the book cannot say. */
const B = M.BRICK, CUT = M.CONCRETE, STONE = 0xc9bda4, PALE = 0xe4ddcc, IRON = 0x1d2022;

// ------------------------------------------------------------- Audubon ----
/** After photos of 2013 and 2026: red brick on a rough stone base, a row of brick corbels under the parapet, two taller piers beside the middle of the front on
 *  Cornelia, a chimney over the back. A low annexe carries a painted trip through America; the fence along Hoyne spells the name. */
const RED = 0x9e5844;
export function audubon(k: Kit) {
  // The middle of the front: piers that rise over the roof, a stone doorway with a white gable.
  { const p = k.wall(-2608.73, -2805.12, -2589.68, -2805.43), S = p.draw, l = 19.05, H = 17.4;
    for (const s of [1, -1]) { const z = s * (l / 2 - 0.75); S.box(0.15, H / 2 + 1.1, z, 0.42, H + 1.4, 1.5, RED, B, 'kb'); S.box(-0.35, H + 1, z, 1.3, 1.6, 1.5, RED, B, 'b'); S.box(-0.3, H + 1.86, z, 1.7, 0.2, 1.8, 0x8d4634, CUT); S.box(-0.3, H + 1.3, z, 1.5, 0.16, 1.62, 0x8d4634, B); S.box(0.2, 1.2, z, 0.5, 2.6, 1.62, STONE, M.STONE, 'kb'); for (const y of [6.1, 15.3]) S.box(0.2, y, z, 0.46, 0.3, 1.6, STONE, CUT, 'k'); }
    S.box(0.2, 1.95, 0, 0.5, 4.3, 4.6, STONE, CUT, 'kb'); for (const s of [1, -1]) { S.box(0.52, 1.75, s * 1.55, 0.3, 3.5, 0.5, PALE, CUT, 'k'); S.box(0.55, 3.45, s * 1.55, 0.4, 0.16, 0.66, PALE, CUT); }
    S.box(0.6, 3.75, 0, 0.6, 0.5, 4.2, PALE, CUT); S.box(0.64, 4.06, 0, 0.8, 0.14, 4.6, PALE, CUT); for (const x of [0.98]) S.tri([x, 4.13, 2.3], [x, 4.13, -2.3], [x, 5.15, 0], PALE, CUT); for (const s of [1, -1]) S.quad([1.04, 4.13, s * 2.36], [0.1, 4.13, s * 2.36], [0.1, 5.24, 0], [1.04, 5.24, 0], PALE, CUT, true);
    win(S, 0.47, 0.1, 0, 2.5, 3.2, { cols: 2, rows: 3, frame: 0x263a5c, sill: false, lit: true }); S.box(1, 0.04, 0, 1.5, 0.24, 4, STONE, CUT, 'b');
    p.board(3.4, 0.36, (c, w, h) => { box(c, 0, 0, w, h, '#e4ddcc'); write(c, 'AUDUBON SCHOOL', w / 2, h / 2, w * 0.92, h * 0.7, '#5b5346', { font: 'Georgia, serif', weight: 700 }); }, 0.915, 3.76, 0, { px: 64 }); }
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
  pickets(p, [[x, -2873.2], [x, -2859]]); pickets(p, [[x, -2856.2], [x, -2842.6]]); pickets(p, [[x, -2839], [x, -2812]]); pickets(p, [[x, -2809], [x, -2788.2], [-2597.4, -2787.9]]); pickets(p, [[-2601, -2787.9], [-2630, -2787.5]]); pickets(p, [[-2633.4, -2787.5], [-2655.6, -2787.2]]);
  [...'AUDUBON'].forEach((t, i) => { const z = -2841.2 - 2.35 * (i + 1) - (i > 5 ? 3 : 0), [u, v] = to(p, [x + 0.09, z]); p.board(1.05, 1.12, (c, w, h) => { box(c, 0, 0, w, h, '#1f2f55'); write(c, t, w / 2, h / 2, w * 0.7, h * 0.76, '#d9b84a', { outline: '#f3ecd2' }); }, u, p.under(u, v) + 0.72, v, { px: 56, key: t }); S.box(u - 0.05, p.under(u, v) + 0.72, v, 0.03, 1.12, 1.05, 0x1f2f55); });
  climber(p, [-2588.5, -2864], 0.06, { post: 0xe9b820, panel: 0x2348a8, roof: 0x2348a8, slide: 0x2348a8, bar: 0xe9b820 });
  { const [u, v] = to(p, [-2579.4, -2791.4]), y = p.under(u, v), a = -Math.PI / 4; p.frame(u, y, v, a); S.cyl(0, 0, 0, 1.75, 0.1, 0.1, 8, IRON); S.box(0, 2.5, 0, 0.32, 1.6, 2.7, 0x1f2f6a); p.post(u, v, 0.14, 0, 1.8);
    const face: Draw = (c, w, h) => { box(c, 0, 0, w, h, '#1f2f6a'); write(c, 'AUDUBON', w * 0.44, h * 0.17, w * 0.74, h * 0.22, '#e0b63c', { font: 'Georgia, serif' }); write(c, 'ELEMENTARY', w * 0.44, h * 0.36, w * 0.74, h * 0.14, '#e0b63c', { font: 'Georgia, serif' }); box(c, w * 0.05, h * 0.47, w * 0.9, h * 0.48, '#eceae0'); ['READ', 'SOMETHING', 'TODAY'].forEach((t, i) => write(c, t, w / 2, h * (0.56 + i * 0.15), w * 0.7, h * 0.1, '#23262a', { font: 'Overpass, Arial, sans-serif', weight: 700 })); };
    for (const s of [1, -1]) p.board(2.56, 1.46, face, s * 0.175, 2.5, 0, { on: true, a: s > 0 ? 0 : Math.PI, px: 64, key: 'reader' }); p.frame(); }
}

// -------------------------------------------------------------- Blaine ----
/** After photos of 2013 and later: red brick, pale stone sills, a ground floor of rough stone, a green copper cornice. The door on Southport is a stone portal; over it stand
 *  a tall window, a panel of brick and a window with a round head. In front of it a garden behind iron bars and a hedge. */
const ROSE = 0xa05446, COPPER = 0x2e5a48, WHITE = 0xe9e6dc;
export function blaine(k: Kit) {
  { const p = k.wall(-1199.33, -3433.06, -1199.29, -3438.39), S = p.draw, l = 5.33, H = 16.9, f = (y0: number, y1: number, c: number, m: number, x = 0.05, w = l) => S.quad([x, y0, w / 2], [x, y0, -w / 2], [x, y1, -w / 2], [x, y1, w / 2], c, m);
    f(-0.5, H, ROSE, B); for (const s of [1, -1]) S.quad([0.05, -0.5, (s * l) / 2], [-0.02, -0.5, (s * l) / 2], [-0.02, H, (s * l) / 2], [0.05, H, (s * l) / 2], ROSE, B, true);
    // Portal: blocks of smooth stone, a frieze with the name, a cornice with small teeth.
    for (const s of [1, -1]) { S.box(0.35, 1.7, s * 2.05, 0.6, 4, 1.1, STONE, CUT, 'kb'); for (let i = 0; i < 6; i++) S.box(0.66, 0.35 + i * 0.6, s * 2.05, 0.03, 0.04, 1.1, 0xa89d86); } S.box(0.35, 3.75, 0, 0.6, 0.9, 5.2, STONE, CUT, 'k'); cornice(S, 0.1, 4.2, 0, 5.2, 0.8, 0.42, STONE, { step: 0.26, code: CUT });
    f(0, 3.3, 0x3a342e, 0, 0.08, 3); win(S, 0.1, 0.06, 0, 2.7, 2.45, { cols: 2, rows: 2, frame: 0x23272a, glass: 0x20272a, sill: false, bar: 0.12 }); win(S, 0.1, 2.6, 0, 2.7, 0.66, { cols: 3, rows: 1, frame: 0x23272a, sill: false, lit: true });
    p.board(4.2, 0.42, (c, w, h) => { box(c, 0, 0, w, h, '#c9bda4'); write(c, 'JAMES G. BLAINE SCHOOL', w / 2, h / 2, w * 0.94, h * 0.62, '#574e40', { font: 'Georgia, serif', weight: 700 }); }, 0.67, 3.74, 0, { px: 64 });
    S.box(0.95, 0.03, 0, 1.4, 0.22, 4.4, STONE, CUT, 'b');
    // Over it.
    win(S, 0.06, 5.6, 0, 2.1, 2.9, { cols: 2, rows: 2, frame: WHITE, trim: STONE, head: 0.24, lit: true }); S.box(0.1, 9.35, 0, 0.14, 0.85, 2.5, 0x96402f, B, 'k'); for (const y of [8.9, 9.82]) S.box(0.12, y, 0, 0.16, 0.12, 2.9, STONE, CUT, 'k');
    win(S, 0.06, 10.3, 0, 2.1, 4.5, { arch: true, cols: 2, rows: 4, frame: WHITE, trim: STONE, surround: 0.2, lit: true }); S.box(0.13, 14.95, 0, 0.2, 0.5, 0.34, STONE, CUT); S.box(0.1, 13.72, 0, 0.08, 0.16, 2.1, WHITE);
    cornice(S, 0, H - 0.2, 0, l, 0.75, 0.9, COPPER, { step: 0.6 }); }
  const p = k.at(-1210, -3440), S = p.draw, x = -1187.4;
  // Garden: bars with a hedge behind them, a gate in front of the door.
  pickets(p, [[-1200.4, -3422.4], [x, -3422.4], [x, -3433.8]]); pickets(p, [[x, -3437.6], [x, -3450.4], [-1200.4, -3450.4]]);
  for (const [a, b] of [[-3423, -3433.5], [-3437.9, -3449.8]]) { const n = Math.round(Math.abs(b - a) / 1.15); for (let i = 0; i < n; i++) { const [u, v] = to(p, [x - 0.55, a + ((b - a) * (i + 0.5)) / n]); S.ball(u, p.under(u, v) + 0.5, v, 0.42, 0.72 + (i % 3) * 0.05, 0.72, 6, i % 2 ? 0x3f6b34 : 0x487539, M.FOLIAGE); } }
  // The small ones' yard at the corner of Grace and Janssen.
  climber(p, [-1287.8, -3436], Math.PI / 2, { post: 0x2f6fb0, panel: 0xd8402f, roof: 0xd8402f, slide: 0xf0b52a, bar: 0xf0b52a });
  pickets(p, [[-1296, -3449.6], [-1296, -3437.4]]); pickets(p, [[-1296, -3434.4], [-1296, -3421.8], [-1285.5, -3421.8]]); pickets(p, [[-1282.4, -3421.8], [-1274.2, -3421.8]]);
  swings(p, [-1260.6, -3498.6], 0, 4, 0x2f6fb0);
}

export function schools(g: Game) {
  yard(g, rectangle(-2599, -2872.6, -2577.5, -2842)); yard(g, rectangle(-2582, -2794, -2577, -2788.8)); yard(g, rectangle(-2620, -2846, -2579.8, -2841.6)); yard(g, rectangle(-2602.5, -2804.6, -2595.8, -2798));
  yard(g, rectangle(-1198.8, -3439, -1186, -3432.4)); yard(g, rectangle(-1294.5, -3449, -1280, -3422.6)); yard(g, rectangle(-1264, -3503, -1257, -3494));
  for (const r of [rectangle(-1198.9, -3433.6, -1187.4, -3422.4), rectangle(-1200.2, -3450.4, -1187.4, -3438), rectangle(-2636, -2803, -2602.6, -2788.4), rectangle(-2595.8, -2803, -2576.6, -2788.6)]) repave(g, r, { [C.PLAZA]: C.LAWN, [C.PAVED]: C.LAWN, [C.PLAYGROUND]: C.LAWN });
  group(g, 'audubon', -2600, -2830, 'chunk', audubon);
  group(g, 'blaine', -1235, -3450, 'chunk', blaine);
}
