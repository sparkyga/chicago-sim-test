import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { volume } from '../exteriors/facade';
import { clear, group, type Kit, type Place } from '../exteriors/kit';
import { flat, pitched, roofed, skirt, type XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';
import * as P from './parts';
import { win } from './lakeviewwest-win';

/** St. Alphonsus School, 1439 West Wellington Avenue, after a postcard of about 1910 and a picture from the air of 2018: red brick with bands of pale stone, windows in long groups, two wings that step forward,
 *  a slate roof with dormers all round, and on the short sides a narrow bay with a tall arched window over the door. */
const B = M.BRICK, CUT = M.CONCRETE, Q = Math.PI / 2, RED = 0x8a5145, STONE = 0xcdc3ac, SLATE = 0x565f6b, FRAME = 0xe3ddcf, FOOT = 3.1, F = 4.15, H = 15.7;
const RING: XZ[] = [[-1316.38, -1770.21], [-1315.85, -1740.18], [-1305.95, -1740.41], [-1306.07, -1744], [-1269.18, -1744.69], [-1269.06, -1741.33], [-1258.84, -1741.55], [-1259.37, -1771.27], [-1269.43, -1771.05], [-1269.29, -1768.31], [-1306.03, -1767.54], [-1306.16, -1770.43]];
/** `n` sashes side by side under one lintel, on every floor, with short ones in the basement. */
function bank(S: Shape, z: number, n: number, x = 0) {
  const u = 1.42, w = n * u; for (let f = 0; f < 3; f++) { const y = FOOT + 0.9 + f * F; for (let j = 0; j < n; j++) win(S, x + 0.02, y, z - w / 2 + u * (j + 0.5), 1.02, 2.5, { cols: 1, rows: 2, frame: FRAME, sill: false, bar: 0.1, lit: rnd(z + f * 3 + j) > 0.5 }); S.box(x + 0.07, y - 0.12, z, 0.16, 0.2, w + 0.2, STONE, CUT, 'k'); S.box(x + 0.05, y + 2.68, z, 0.12, 0.34, w + 0.2, STONE, CUT, 'k'); }
  for (let j = 0; j < n; j++) win(S, x + 0.08, 0.9, z - w / 2 + u * (j + 0.5), 1.02, 1.35, { cols: 1, rows: 1, frame: 0x3a352f, sill: false, lit: j % 2 > 0 }); S.box(x + 0.1, 2.42, z, 0.14, 0.3, w + 0.2, STONE, CUT, 'k');
}
function wall(S: Shape, l: number) {
  const q = (x: number, lo: number, hi: number, c: number, m: number, e = 0) => S.quad([x, lo, l / 2 + e], [x, lo, -l / 2 - e], [x, hi, -l / 2 - e], [x, hi, l / 2 + e], c, m); q(0, FOOT, H, RED, B); q(0.06, -1.2, FOOT, 0x7e4a3f, B, 0.06);
  if (l > 2) for (const y of [FOOT - 0.1, FOOT + F - 0.12, FOOT + F * 2 - 0.12]) S.box(0.07, y + 0.12, 0, 0.16, 0.24, l + 0.16, STONE, CUT, 'k'); S.box(0.3, H - 0.1, 0, 0.7, 0.36, l + 0.7, STONE, CUT, 'k'); if (l > 2) for (let i = 0, n = Math.round(l / 1.3); i < n; i++) S.box(0.24, H - 0.42, -l / 2 + (l * (i + 0.5)) / n, 0.44, 0.24, 0.2, 0x6d4338, 0, 'kt');
}
/** The bay in the middle of a short side: door, arched window, taller arched window. */
function bay(S: Shape, p: Place) {
  const w = 6.7, x = 1.15; S.box(x / 2, H / 2, 0, x, H + 0.6, w, RED, B, 'ktb'); p.bump(0, x, -w / 2, w / 2, -1, H); S.box(x / 2 + 0.2, H + 0.2, 0, x + 0.5, 0.36, w + 0.6, STONE, CUT, 'k'); for (const e of [1, -1]) for (let j = 0; j < 16; j++) S.box(x + 0.04, 0.8 + j * 0.92, e * (w / 2 - 0.35), 0.12, 0.62, j % 2 ? 0.5 : 0.8, 0x99604f, B, 'k');
  const arch = (y: number, h: number, n: number) => { win(S, x + 0.03, y, 0, 3, h, { arch: true, cols: n, rows: 2, frame: FRAME, trim: STONE, surround: 0.3, lit: true }); S.box(x + 0.16, y + h + 0.2, 0, 0.3, 0.6, 0.4, STONE, CUT, 'k'); }; arch(FOOT + 2.5, 3.2, 4); arch(FOOT + 7, 4.7, 2); S.box(x + 0.12, FOOT + 1.75, 0, 0.3, 0.5, 4.4, STONE, CUT, 'k'); S.box(x + 0.05, FOOT + 6.45, 0, 0.14, 0.24, w, STONE, CUT, 'k');
}
/** Dormer with a small gable, looking along +x of the drawing frame. */
function dormer(S: Shape, w = 1.7, h = 2.1) { S.box(-1.4, H + 0.9 + h / 2, 0, 2.8, h, w, 0x6a4a42, 0, 'tb'); win(S, 0.02, H + 1.15, 0, w - 0.55, h - 0.5, { cols: 1, rows: 2, frame: FRAME, sill: false, lit: true }); for (const s of [1, -1]) S.box(0.05, H + 0.9 + h / 2, s * (w / 2 - 0.1), 0.12, h, 0.2, STONE, 0, 'k'); pitched(S, [0.1, 0], [-3.6, 0], w / 2 + 0.05, H + 0.9 + h, H + 1.9 + h, SLATE, M.SHINGLE, { over: 0.16, wall: STONE }); }

function school(k: Kit) {
  const { p } = house(k, { ring: RING, y: 6.6, h: H, wall: RED, side: RED, to: [[0, 1], [1, 0], [-1, 0], [0, -1]], parapet: 0.12, coping: STONE }, (S, l, i) => {
    wall(S, l); if (i === 1 || i === 5 || i === 7 || i === 11) bank(S, 0, 5); else if (i === 9 || i === 3) for (const [z, n] of [[-14.6, 4], [-7.2, 4], [0, 4], [7.2, 4], [14.6, 4]] as const) bank(S, z, n);
  });
  // The short sides: the bay in the middle, five sashes to its left and right.
  for (const w of [k.wall(-1316.38, -1770.21, -1315.85, -1740.18, 6.6), k.wall(-1258.84, -1741.55, -1259.37, -1771.27, 6.6)]) { for (const s of [1, -1]) bank(w.draw, s * 9.2, 5); bay(w.draw, w); P.portal(w, { x: 1.15, doors: 1, w: 1.9, h: 2.6, trim: P.SAND, arch: 'flat', steps: 0.5 }); w.frame(); }
  // Slate all round, flat on top; the two wings have ridges of their own.
  const at = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }, body = [[-1316, -1768], [-1315.6, -1743.4], [-1259.3, -1744.4], [-1259.6, -1769]].map(([x, z]) => at(x, z)); p.frame(); const top = skirt(p.draw, body, H + 0.05, H + 4.4, 4.2, SLATE, M.SHINGLE); flat(p.draw, top, H + 4.4, 0xb9b8b2, CUT); p.block(top, H, H + 4.4);
  for (const [x0, x1] of [[-1311.2, -1310.8], [-1264.4, -1264]]) roofed(p, at(x0, -1770.6), at(x1, -1741.2), 5.1, H, H + 4.6, SLATE, M.SHINGLE, { hipA: 4.4, hipB: 4.4, over: 0.4 });
  for (const [z, a, xs] of [[-1767.3, Q, [-1301.5, -1295, -1281, -1274.5]], [-1744.6, -Q, [-1300, -1291, -1283, -1274]]] as const) for (const x of xs) { const [u, v] = at(x, z); p.frame(u, 0, v, a); dormer(p.draw); } { const [u, v] = at(-1288, -1767.4); p.frame(u, 0, v, Q); dormer(p.draw, 3, 2.7); } for (const x of [-1311.2, -1264.4]) { const [u, v] = at(x, -1770.3); p.frame(u, 0, v, Q); dormer(p.draw, 2.2, 2.2); }
  for (const [x, a] of [[-1315.6, Math.PI], [-1259.2, 0]]) for (const z of [-1764.5, -1747]) { const [u, v] = at(x, z); p.frame(u, 0, v, a); dormer(p.draw); } p.frame();
  // The low hall behind the school.
  volume(p, [[-1292.35, -1744.6], [-1292.1, -1731.73], [-1281.25, -1731.74], [-1281.99, -1744.4]].map(([x, z]) => at(x, z)), -1, 8.4, RED, B);
}
function yard(k: Kit) {
  P.portal(k.wall(-1285.6, -1768, -1290.4, -1767.9), { doors: 2, trim: P.SAND, arch: 'flat', steps: 0.5, name: 'ST ALPHONSUS SCHOOL' }); P.schoolSign(k.at(-1276.5, -1773.2, Q), { name: 'ALPHONSUS', lines: ['ACADEMY AND CENTER', 'FOR THE ARTS'] }); P.flagpole(k.at(-1296.5, -1773), { flag: 'us' });
  P.ironFence(k, [[-1316.5, -1774.6], [-1259.5, -1775.7]], { h: 1.2, gates: [[-1288, -1775.1]], gap: 6 });
}
/** The house of the priests between church and school, after the same picture from the air: a steep slate roof with a gable of brick and stone toward Wellington Avenue, low flat wings behind it. */
function rectory(k: Kit) {
  const p = k.wall(-1232.74, -1775.36, -1247.56, -1775), S = p.draw, e = 9.4, h = 4.6, g = 3.1; roofed(p, [-0.15, 0], [-27.5, 0], 7.2, e, e + 5.6, SLATE, M.SHINGLE, { hipB: 5, over: 0.35, wall: RED, wallCode: B });
  // A smaller gable in the middle of the front, three windows in it, stone along its edge.
  S.box(0.5, e / 2, 0, 1, e + 1, g * 2, RED, B, 'ktb'); S.quad([1, e, g], [1, e, -g], [1, e + h, 0], [1, e + h, 0], RED, B); for (const s of [1, -1]) { S.quad([1, e, s * g], [1, e + h, 0], [-6, e + h, 0], [-6, e, s * g], SLATE, M.SHINGLE, true); S.beam([1.05, e - 0.1, s * (g + 0.1)], [1.05, e + h + 0.1, 0], 0.34, STONE, CUT); }
  for (const u of [-0.95, 0, 0.95]) win(S, 1.02, e + 0.5, u, 0.7, u ? 1.2 : 1.9, { cols: 1, rows: 2, frame: FRAME, trim: STONE, lit: !u }); for (const y of [4.1, 7]) for (const u of [-1.3, 1.3]) win(S, 1.02, y, u, 1.3, 1.9, { cols: 1, rows: 2, frame: FRAME, trim: STONE, head: 0.3, lit: u > 0 }); S.box(1.04, 6.55, 0, 0.12, 0.22, g * 2, STONE, CUT, 'k'); S.box(1.04, e + 0.05, 0, 0.14, 0.26, g * 2, STONE, CUT, 'k'); p.bump(0, 1, -g, g, -1, e);
  P.portal(p, { x: 1, doors: 1, trim: P.SAND, arch: 'pointed', steps: 0.5 });
}
export function academy(g: Game) {
  group(g, 'alphonsusrectory', -1240, -1762, 'chunk', rectory);
  g.world.clearing([[-1297, -1757], [-1278, -1757], [-1278, -1742], [-1297, -1742]], { trees: false, furniture: false, cars: false, buildings: true }); g.world.clearing([[-1318, -1764], [-1257, -1764], [-1257, -1776], [-1318, -1776]], { cars: false }); clear(g, -1276.5, -1773.2, 2.5);
  group(g, 'alphonsusschool', -1288, -1757, 'chunk', school); group(g, 'alphonsusyard', -1288, -1771, 240, yard);
}
