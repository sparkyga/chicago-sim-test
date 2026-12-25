import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { curtain, win } from '../exteriors/facade';
import { own } from '../exteriors/house';
import { write, type Kit, type Place } from '../exteriors/kit';
import { flat, walls, type XZ } from '../exteriors/roofs';
import { edge, house, iron, pierced, rim, rnd, type Hole } from '../exteriors/townhouses';
import { inside } from './northcenter-shops';

/** What was built in West Town since 2017, after photographs of 2021 to 2026. +x points out of a wall, the reader's left is +z. */
const B = M.BRICK, CUT = M.CONCRETE, DARK = 0x24272a, LIME = 0xcfc8b8;
const wall = (S: Shape, l: number, y0: number, y1: number, c: number, code: number = B, x = 0, z = 0) => S.quad([x, y0, z + l / 2], [x, y0, z - l / 2], [x, y1, z - l / 2], [x, y1, z + l / 2], c, code);
const strip = (S: Shape, a: number, b: number, y0: number, y1: number, c: number, code: number = 0, x = 0.02) => S.quad([x, y0, b], [x, y0, a], [x, y1, a], [x, y1, b], c, code);
/** Balcony that hangs before a wall: a slab with wood under it and a rail on three sides. */
export function hung(S: Shape, z: number, w: number, y: number, d: number, x = 0, wood = 0x8a6440) {
  S.box(x + d / 2, y - 0.1, z, d, 0.2, w, DARK, 0, 'k'); S.quad([x, y - 0.21, z - w / 2], [x + d, y - 0.21, z - w / 2], [x + d, y - 0.21, z + w / 2], [x, y - 0.21, z + w / 2], wood, M.BOARDS);
  iron(S, x + d - 0.04, z - w / 2 + 0.03, z + w / 2 - 0.03, y, 1.05, DARK, 0.16); for (const e of [1, -1]) for (const h of [1.05, 0.55, 0.12]) S.box(x + d / 2, y + h, z + e * (w / 2 - 0.03), d, 0.045, 0.045, DARK, 0);
}

/** The Ash, 1235 and 1257 N Ashland: five storeys of dark brick, each with a shop floor in steel, balconies cut into the front and tall windows with metal between the floors. */
export const ASH1235: XZ[] = [[-1404.2, 1728.0], [-1404.2, 1713.64], [-1438.55, 1714.43], [-1438.59, 1728.76]];
export const ASH1257: XZ[] = [[-1404.1, 1661.4], [-1404.4, 1638.0], [-1439.95, 1638.45], [-1440.0, 1661.75]];
const F0 = 4.45, FH = 3.35, TOP = 18.7;
function ash(k: Kit, ring: XZ[], brick: number, bays: string, name: string) {
  house(k, { ring, y: 5.1, h: TOP, wall: brick, side: 0x8d8378, to: [-1, 0], parapet: 0.9, coping: DARK }, (S, l, _i, p) => {
    const n = bays.length, pier = 0.62, w = (l - pier * (n + 1)) / n, at = (i: number) => l / 2 - pier - w / 2 - i * (w + pier), holes: Hole[] = [];
    [...bays].forEach((b, i) => { const z = at(i); for (let f = 0; f < 4; f++) { const y = F0 + 0.25 + f * FH; if (b === 'b') holes.push({ z: [z - w / 2, z + w / 2], y: [y, y + 2.85], d: 1.55, floor: 0x6d675e, inner: brick, back: (x) => win(S, x, y + 0.05, z, w - 0.5, 2.45, { cols: 3, rows: 1, frame: DARK, sill: false, lit: rnd(i * 5 + f) > 0.5 }) }); } });
    pierced(S, l, F0, TOP, brick, B, holes);
    [...bays].forEach((b, i) => { const z = at(i); if (b === 'b') { for (let f = 0; f < 4; f++) { const y = F0 + 0.25 + f * FH; iron(S, 0.05, z - w / 2, z + w / 2, y, 1.05, DARK, 0.15); S.box(0.06, y - 0.08, z, 0.2, 0.2, w + 0.1, 0x3a3430, 0, 'k'); } return; }
      strip(S, z - w / 2 + 0.1, z + w / 2 - 0.1, F0 + 0.35, TOP - 1.35, 0x33373a); for (let f = 0; f < 4; f++) win(S, 0.02, F0 + 0.5 + f * FH, z, w - 0.35, 2.5, { cols: 2, rows: 2, frame: DARK, sill: false, glass: 0x35505f, lit: rnd(i * 3 + f * 7) > 0.55 }); });
    // Courses that stand out a little run round every opening and along the top.
    for (let i = 0; i <= n; i++) S.box(0.06, (F0 + TOP - 1.1) / 2, l / 2 - pier / 2 - i * (w + pier), 0.12, TOP - 1.1 - F0, pier * 0.5, brick, B, 'kb'); for (const [y, d] of [[TOP - 1.0, 0.16], [TOP - 0.55, 0.1], [TOP - 0.2, 0.18]]) S.box(d / 2, y, 0, d, 0.16, l, brick, B, 'k'); S.box(0.09, F0 - 0.05, 0, 0.18, 0.34, l, brick, B, 'k');
    // The shop: posts of steel, glass from the ground up, the door of the flats at the reader's right in a piece of brick wall.
    wall(S, l, -1, F0, 0x2a2c2e, 0, 0.005); const door = -l / 2 + 2.1; strip(S, -l / 2, -l / 2 + 4, -1, F0 - 0.2, 0x8a5c44, B, 0.03); win(S, 0.04, 0.05, door, 1.9, 2.7, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true });
    const m = Math.round((l - 5) / 3.1), a = -l / 2 + 4.4, s = (l / 2 - 0.4 - a) / m; for (let j = 0; j < m; j++) { curtain(S, 0.03, 0.12, 3.3, a + j * s + 0.16, a + (j + 1) * s - 0.16, 2, 1, { glass: 0x3b4a50, bar: DARK, lit: 0.9, seed: j + n }); if (j % 3 !== 1) inside(p, j === (name === '1257' ? 2 : 0) ? 'rent' : 'blinds', 0.16, 0.45, 2.95, a + j * s + 0.22, a + (j + 1) * s - 0.22, j); } for (let j = 0; j <= m; j++) S.box(0.12, 1.7, a + j * s, 0.24, 3.9, 0.2, 0xa58350, 0, 'kb'); S.box(0.13, 3.72, 0, 0.26, 0.34, l - 0.3, 0xa58350, 0, 'k');
    p.board(1.1, 0.42, (c, W, H) => { c.fillStyle = '#24272a'; c.fillRect(0, 0, W, H); write(c, name, W / 2, H / 2, W * 0.9, H * 0.8, '#e8e4d8', { lit: true, weight: 700 }); }, 0.06, 3.15, door, { on: true, px: 64 });
  });
}
export const ashSouth = (k: Kit) => ash(k, ASH1235, 0x5b524b, 'bwb', '1235'), ashNorth = (k: Kit) => ash(k, ASH1257, 0x6f4337, 'bwwbwb', '1257');

/** Bosworth north of the bank, 2019: three houses of the same plan in three colours of brick, 1238, 1232 and 1228. Two towers with wide steel windows, balconies hang between them, wooden beams over the uppermost. */
export const BOS1238: XZ[] = [[-1355.83, 1706.63], [-1382.57, 1707.01], [-1382.38, 1720.18], [-1355.63, 1719.78]], BOS1232: XZ[] = [[-1355.56, 1722.48], [-1382.31, 1722.83], [-1382.13, 1735.84], [-1355.38, 1735.5]], BOS1228: XZ[] = [[-1355.23, 1737.95], [-1381.84, 1738.46], [-1381.58, 1751.56], [-1354.99, 1751.06]];
export const BOS1220: XZ[] = [[-1355.33, 1754.22], [-1376.09, 1754.58], [-1375.82, 1770.38], [-1369.41, 1770.27], [-1369.31, 1775.83], [-1354.96, 1775.58]];
const steel = (S: Shape, y: number, z: number, w: number, h: number, seed: number, x = 0.02, cols = 3) => win(S, x, y, z, w, h, { cols, rows: 3, frame: DARK, trim: LIME, head: 0.22, glass: 0x33454f, lit: rnd(seed) > 0.55 });
function trio(k: Kit, ring: XZ[], y: number, brick: number, name: string) {
  const H = 14.1; house(k, { ring, y, h: H, wall: brick, side: 0x9b8676, to: [1, 0], parapet: 0.95, coping: LIME }, (S, l, _i, p) => {
    const c = 2.05, d = 1.5, t = l / 2 - c, u = c + t / 2, f = (j: number) => 0.75 + j * 3.3;
    pierced(S, l, -1, H, brick, B, [{ z: [-c, c], y: [3.35, H - 0.001], d, floor: 0xa9a294, inner: brick, back: (x) => { for (let j = 1; j < 4; j++) for (const s of [1, -1]) win(S, x, f(j) + 0.02, s * 0.98, 1.6, 2.45, { cols: 2, rows: 3, frame: DARK, sill: false, lit: rnd(j * 3 + s + y) > 0.5 }); } }]);
    strip(S, -c, c, -1, 3.35, LIME, CUT); S.box(0.05, 3.3, 0, 0.3, 0.18, c * 2 + 0.2, LIME, CUT, 'k'); for (const s of [1, -1]) { wall(S, t, -1, f(0) - 0.15, LIME, CUT, 0.04, s * u); for (let j = 0; j < 4; j++) steel(S, f(j) + 0.1, s * u, t - 1.35, 2.3, j * 2 + s + y); S.box(0.07, H - 0.75, s * u, 0.14, 0.16, t, LIME, CUT, 'k'); iron(S, 0.14, s * u - t / 2 + 0.5, s * u + t / 2 - 0.5, f(0) + 0.1, 0.95, DARK, 0.15); }
    // Posts of brick at the corners of the roof with a rail between them.
    for (const s of [1, -1]) { for (const e of [l / 2 - 0.36, c + 0.36]) { S.box(-0.22, H + 0.42, s * e, 0.6, 0.86, 0.7, brick, B, 'b'); S.box(-0.22, H + 0.9, s * e, 0.72, 0.12, 0.82, LIME, CUT); } iron(S, -0.1, s > 0 ? c + 0.7 : -l / 2 + 0.7, s > 0 ? l / 2 - 0.7 : -c - 0.7, H + 0.05, 0.8, DARK, 0.17); }
    for (let j = 1; j < 4; j++) hung(S, 0, c * 2 - 0.1, f(j), 1.95, -d); for (const s of [1, -1]) S.box(-0.5, f(3) + 2.85, s * (c - 0.12), 2, 0.2, 0.14, 0x5d4330, M.BOARDS); for (let j = 0; j < 8; j++) S.box(-1.35 + j * 0.27, f(3) + 3.02, 0, 0.08, 0.16, c * 2 - 0.04, 0x6b4e38, M.BOARDS);
    // The door under a small roof, a lamp at each side.
    win(S, 0.04, 0.05, 0, 1.05, 2.3, { cols: 1, rows: 1, frame: DARK, sill: false, lit: true }); for (const s of [1, -1]) { win(S, 0.04, 0.9, s * 1.35, 0.6, 1.3, { cols: 1, rows: 1, frame: DARK, trim: LIME, lit: true }); S.box(0.1, 1.95, s * 0.82, 0.12, 0.3, 0.12, 0xfff3d6, M.LAMP); } S.box(0.45, 2.62, 0, 0.9, 0.12, 2.1, DARK, 0);
    p.board(0.8, 0.26, (g, W, h) => { g.fillStyle = '#cfc8b8'; g.fillRect(0, 0, W, h); write(g, name, W / 2, h / 2, W * 0.9, h * 0.85, '#2a2c2e', { weight: 700 }); }, 0.03, 2.95, 0, { on: true, px: 64 });
  });
}
/** 1220 N Bosworth beside them: four storeys of red brick in the middle, three with deep balconies at the sides. */
function bos1220(k: Kit) {
  const RED = 0x80514a, H = 11.2, T = 14.6, y = 5.05; house(k, { ring: BOS1220, y, h: H, wall: RED, side: 0x9b8676, to: [1, 0], parapet: 0.6, coping: LIME }, (S, l, _i, p) => {
    const m = 5.6, t = l / 2 - m, u = m + t / 2, f = (j: number) => 0.7 + j * 3.3; wall(S, l, -1, H, RED);
    // The middle stands forward and goes up one floor more.
    S.box(-6, T / 2 - 0.5, 0, 13, T + 1, m * 2, RED, B, 'b'); S.box(-6, T + 0.06, 0, 13.3, 0.14, m * 2 + 0.3, LIME, CUT); p.bump(-12.5, 0.5, -m, m, H - 1, T);
    for (const e of [m - 0.35, 2.3, -2.3, 0.35 - m]) S.box(0.58, T / 2, e, 0.16, T - 0.6, 0.6, RED, B, 'kb'); for (const yy of [T - 0.55, f(1) - 0.35]) S.box(0.58, yy, 0, 0.16, 0.2, m * 2, LIME, CUT, 'k');
    for (let j = 0; j < 4; j++) for (const z of [3.8, 0, -3.8]) if (j || z) for (const s of z ? [0] : [0.72, -0.72]) steel(S, f(j) + 0.25, z + s, z ? 1.9 : 1.3, 2, j * 5 + z + s, 0.52, 2);
    S.box(0.56, 1.5, 0, 0.12, 5, 3.2, LIME, CUT, 'kb'); win(S, 0.63, 0.05, 0, 2.2, 2.6, { cols: 3, rows: 1, frame: DARK, sill: false, lit: true }); S.box(1.1, 2.95, 0, 1.2, 0.16, 3.4, DARK, 0); p.board(1.5, 0.42, (c, W, h) => { c.fillStyle = '#cfc8b8'; c.fillRect(0, 0, W, h); write(c, '1220', W / 2, h / 2, W * 0.8, h * 0.8, '#2a2c2e', { weight: 700 }); }, 0.64, 3.4, 0, { on: true, px: 64 });
    for (const s of [1, -1]) { for (let j = 0; j < 3; j++) { win(S, 0.02, f(j) + 0.05, s * u, t - 1.4, 2.5, { cols: 4, rows: 3, frame: DARK, sill: false, lit: rnd(j + s) > 0.4 }); hung(S, s * (u - 0.1), t - 0.5, f(j), 1.5); } S.box(0.25, H / 2 - 0.2, s * (l / 2 - 0.3), 0.5, H + 0.6, 0.6, RED, B, 'b'); S.box(0.06, H - 0.8, s * u, 0.12, 0.3, t, DARK, 0, 'k'); iron(S, -0.1, s > 0 ? m + 0.2 : 0.6 - l / 2, s > 0 ? l / 2 - 0.6 : -m - 0.2, H + 0.05, 0.9, DARK, 0.17); }
  });
}
export function bosworthNew(k: Kit) { trio(k, BOS1238, 4.95, 0x5f5a58, '1238'); trio(k, BOS1232, 5, 0x8d5344, '1232'); trio(k, BOS1228, 5, 0x7d6355, '1228'); bos1220(k); }

/** Outline with its corners rounded, `n` pieces to a corner. */
function rounded(r: XZ[], rad: number, n = 5): XZ[] {
  const out: XZ[] = [], m = r.length; for (let i = 0; i < m; i++) { const a = r[(i + m - 1) % m], b = r[i], c = r[(i + 1) % m], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), d = Math.min(rad, la * 0.45, lc * 0.45), p: XZ = [b[0] + ((a[0] - b[0]) / la) * d, b[1] + ((a[1] - b[1]) / la) * d], q: XZ = [b[0] + ((c[0] - b[0]) / lc) * d, b[1] + ((c[1] - b[1]) / lc) * d]; for (let j = 0; j <= n; j++) { const t = j / n, s = 1 - t; out.push([s * s * p[0] + 2 * s * t * b[0] + t * t * q[0], s * s * p[1] + 2 * s * t * b[1] + t * t * q[1]]); } }
  return out;
}
/** Ally, 1229 W Concord, 2022: laboratories in a long glass body with round corners. It stands on white columns; toward the river white terraces lie one over the other. */
export const ALLY: XZ[] = [[-784.93, 775.81], [-700.97, 730.2], [-699.65, 729.94], [-696.88, 731.4], [-691.26, 742.18], [-701.51, 747.73], [-692.73, 763.66], [-693.38, 765.45], [-771.09, 809.22], [-773.95, 808.77], [-774.8, 807.92], [-781.85, 793.03], [-776.75, 790.34], [-778.23, 787.7], [-780.22, 788.95], [-785.65, 779.19]];
export function ally(k: Kit) {
  const WHITE = 0xe9ecec, PALE = 0xc9ced0, GL = 0x7892a0, y0 = 5.6, fh = 4.1, n = 8, H = y0 + n * fh, p = k.at(-738, 770, 0, 3.7), S = p.draw, at = (q: XZ[]) => own(p, q);
  const body = rounded(at([[-785.4, 777.2], [-699.2, 730.2], [-691.3, 742.2], [-701.5, 747.7], [-703.6, 770.9], [-772.6, 809.6]]), 5), slab = rounded(at([[-712, 748], [-700.6, 748.2], [-692.4, 764.6], [-712, 775.6]]), 4), core = at([[-776, 779], [-707, 741.5], [-698, 758], [-767, 797]]);
  const ribs = (r: XZ[], lo: number, hi: number, step: number, c: number) => r.forEach((a, i) => { const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.floor(l / step); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); for (let j = 0; j < Math.max(1, m); j++) { const z = -l / 2 + (l * (j + 0.5)) / Math.max(1, m); strip(S, z - 0.05, z + 0.05, lo, hi, c, 0, 0.05); } p.frame(); });
  // Glass, floor by floor a shade apart, and a thin white edge at every floor.
  for (let f = 0; f < n; f++) { const y = y0 + f * fh; walls(S, body, y, y + fh, f % 2 ? GL : GL - 0x060606, M.GLASS); rim(S, body, y - 0.12, y + 0.2, 0.22, 0.02, WHITE); rim(S, body, y + 0.2, y + 1.25, 0.05, 0.02, 0xb4c2c7); }
  ribs(body, y0, H, 3, PALE); rim(S, body, H - 0.2, H + 1.1, 0.25, 0.3, WHITE); flat(S, body, H, 0xaaa79e, CUT); under(S, body, y0 - 0.12, WHITE); p.block(body, y0, H + 0.4);
  for (let f = 0; f < n - 1; f++) { const y = y0 + f * fh; rim(S, slab, y - 0.35, y + 0.75, 0.05, 0.25, WHITE); flat(S, slab, y + 0.02, 0xb9b5aa, CUT); under(S, slab, y - 0.35, WHITE); walls(S, slab, y + 0.75, y + 1.2, 0x9db4bd, M.GLASS); }
  p.block(slab, y0 - 0.35, y0 + (n - 2) * fh + 0.05);
  // The glass hall below stands back; columns carry the rest.
  walls(S, core, -1.5, y0 - 0.1, 0x6f8894, M.GLASS); ribs(core, -1, y0 - 0.1, 2.4, DARK); p.block(core, -1.5, y0);
  const post = (x: number, z: number) => { const [u, , v] = p.local(x, 0, z); S.box(u, y0 / 2 - 0.8, v, 1.1, y0 + 1.5, 1.1, WHITE, 0, 'tb'); p.block([[u - 0.55, v - 0.55], [u + 0.55, v - 0.55], [u + 0.55, v + 0.55], [u - 0.55, v + 0.55]], -1.5, y0); };
  for (let i = 0; i <= 8; i++) { const t = i / 8; post(-782 + t * 79, 779.5 - t * 43.2); post(-770 + t * 66, 805 - t * 37); }
  const roof = at([[-768, 779.6], [-715, 750.8], [-706, 767.2], [-759, 796.6]]); walls(S, roof, H, H + 5.2, 0xb4b8b8, M.CORRUGATED); flat(S, roof, H + 5.2, 0x9a978e, CUT); p.block(roof, H, H + 5.2); for (let i = 0; i < 4; i++) { const [u, , v] = p.local(-752 + i * 7, 0, 779 - i * 3.8); S.cyl(u, v, H + 5.2, H + 7, 0.6, 0.6, 8, 0xc4c8c8); }
}
/** The underside of an outline. */
function under(S: Shape, r: XZ[], y: number, c: number) { const m = r.reduce((s, q) => [s[0] + q[0] / r.length, s[1] + q[1] / r.length], [0, 0]); r.forEach((a, i) => { const b = r[(i + 1) % r.length]; S.quad([a[0], y, a[1]], [b[0], y, b[1]], [m[0], y, m[1]], [m[0], y, m[1]], c, 0, true); }); }

/** The first public toilet that cleans itself, at the Polish Triangle since November 2026: a cabin of steel and pale glass, a sliding door, a poster with the city's flag. */
export function toilet(k: Kit) {
  const p = k.at(-1431.4, 1813.4, 0.02), S = p.draw, W = 2.5, L = 4.3, H = 2.75, STEEL = 0x9aa0a2, GLASS = 0xc9d8d4, x = W / 2;
  S.box(0, H / 2 - 0.1, 0, W - 0.06, H + 0.2, L - 0.06, GLASS, M.GLOSS); S.box(0, H + 0.06, 0, W + 0.16, 0.14, L + 0.16, STEEL, M.METAL); S.box(0, 0.2, 0, W + 0.02, 0.8, L + 0.02, STEEL, M.METAL, 'tb'); for (const u of [x, -x]) for (const z of [L / 2, -L / 2]) S.box(u, H / 2, z, 0.16, H, 0.16, STEEL, M.METAL, 'tb'); p.block([[-x, -L / 2], [x, -L / 2], [x, L / 2], [-x, L / 2]], -0.3, H + 0.13);
  for (const s of [1, -1]) { p.frame(0, 0, 0, s > 0 ? 0 : Math.PI);
    if (s > 0) { S.box(x + 0.02, 1.1, -1.15, 0.05, 2.2, 1.15, 0xaecbd4, M.GLOSS); for (const e of [0.62, -0.62]) S.box(x + 0.03, 1.15, -1.15 + e, 0.09, 2.3, 0.09, STEEL, M.METAL, 'tb'); S.box(x + 0.03, 1.35, -1.92, 0.07, 0.6, 0.2, DARK, 0); S.box(x + 0.075, 1.5, -1.92, 0.02, 0.1, 0.1, 0x5bc26a, M.LAMP);
      p.board(1.1, 0.26, (c, w, h) => { c.fillStyle = '#c9d8d4'; c.fillRect(0, 0, w, h); write(c, 'TOILET', w / 2, h / 2, w * 0.8, h * 0.9, '#6b7678', { weight: 600, lit: true }); }, x + 0.02, 2.48, -1.15, { on: true, px: 64 }); }
    S.box(x + 0.03, 1.5, s > 0 ? 0.85 : 0, 0.08, 1.9, 1.5, DARK, 0); p.board(1.36, 1.76, flag, x + 0.075, 1.5, s > 0 ? 0.85 : 0, { on: true, key: 'flag', px: 64 }); }
  p.frame();
}
const flag = (c: CanvasRenderingContext2D, w: number, h: number) => {
  c.fillStyle = '#f2f4f2'; c.fillRect(0, 0, w, h); write(c, 'CHICAGO', w / 2, h * 0.1, w * 0.62, h * 0.09, '#33393c', { weight: 700 }); write(c, 'PUBLIC TOILET', w / 2, h * 0.2, w * 0.86, h * 0.08, '#33393c', { weight: 600 }); write(c, 'FREE · 15 MINUTES', w / 2, h * 0.92, w * 0.6, h * 0.05, '#33393c', {});
  c.fillStyle = '#7fc1e3'; c.fillRect(w * 0.06, h * 0.33, w * 0.88, h * 0.09); c.fillRect(w * 0.06, h * 0.7, w * 0.88, h * 0.09); c.fillStyle = '#c8303a'; for (let i = 0; i < 4; i++) { const x = w * (0.17 + i * 0.22), y = h * 0.56, r = w * 0.085; c.beginPath(); for (let j = 0; j < 12; j++) { const a = (j * Math.PI) / 6 - Math.PI / 2, q = j % 2 ? r * 0.5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
};

/** Art's at North and Elston, open again since 2025 after a fire: rough cream walls, a red band under the roof, pink posts, a turquoise foot, tables under umbrellas. */
export const DRIVEIN: XZ[] = [[-976.98, 1060.18], [-975.01, 1062.97], [-962, 1056.04], [-965.3, 1049.61], [-965.15, 1049], [-965.76, 1048.99], [-976.47, 1054.55]];
export function driveIn(k: Kit) {
  const CREAM = 0xe4dfcd, RED = 0xa82f3c, PINK = 0xc9707c, SEA = 0x3f9aa0, H = 4.7, ring: XZ[] = [[-979.6, 1056.2], [-975.01, 1062.97], [-962, 1056.04], [-965.76, 1048.99]];
  const { p } = house(k, { ring, y: 5, h: H, wall: CREAM, side: CREAM, code: M.CONCRETE, to: [[-0.8, 0.6], [0.5, 0.85], [0.88, -0.47], [-0.46, -0.89]], parapet: 0.5, coping: RED }, (S, l, i, q) => {
    wall(S, l, -1, H, CREAM, CUT); wall(S, l, -1, 0.75, SEA, 0, 0.04); for (const s of [1, -1]) S.box(0.07, 2, s * (l / 2 - 0.22), 0.14, 5.3, 0.44, PINK, CUT, 'k'); S.box(0.06, 3.2, 0, 0.12, 0.5, l - 0.8, RED, 0, 'k'); if (i === 0) return;
    const a = l / 2 - 0.6, m = l / 6; S.box(0.05, 1.8, m, 0.1, 2.6, 0.35, RED, 0, 'k'); win(S, 0.02, 0.95, (a + m) / 2 + 0.1, a - m - 0.4, 1.85, { cols: 2, rows: 1, frame: 0xd9d6cc, trim: CREAM, lit: true }); win(S, 0.02, 0.95, (m - l / 2) / 2 + 0.5, m + l / 2 - 2.2, 1.85, { cols: 3, rows: 1, frame: 0xd9d6cc, trim: CREAM, lit: true }); win(S, 0.05, 0.05, -l / 2 + 1.2, 1, 2.6, { cols: 1, rows: 2, frame: 0x2f7d80, sill: false, lit: true });
    if (l > 8) q.board(4.4, 0.78, (c, w, h) => { c.fillStyle = '#e4dfcd'; c.fillRect(0, 0, w, h); write(c, "ART'S DRIVE-IN", w / 2, h * 0.54, w * 0.96, h * 0.86, '#a82f3c', { weight: 800, italic: true, lit: true }); }, 0.02, 4.02, 1.4, { on: true, px: 64 });
  });
  // Tables on the paving toward the crossing.
  const r = edge(ring.map(([x, z]) => { const [u, , v] = p.local(x, 0, z); return [u, v] as XZ; }), 3), l = Math.hypot(r[2] - r[0], r[3] - r[1]), nx = -(r[3] - r[1]) / l, nz = (r[2] - r[0]) / l;
  for (const [j, t] of [0.25, 0.5, 0.75].entries()) { const u = r[0] + (r[2] - r[0]) * t + nx * 2.6, v = r[1] + (r[3] - r[1]) * t + nz * 2.6; table(p, u, v, j); }
}
/** Round table with an umbrella in red and yellow and three chairs. */
function table(p: Place, u: number, v: number, seed: number) {
  const y = p.under(u, v), S = p.frame(u, y, v).draw, T = p.thin; S.cyl(0, 0, 0.7, 0.74, 0.42, 0.42, 10, 0x2f3335); S.cyl(0, 0, 0, 2.5, 0.03, 0.03, 6, 0xd8d8d4); S.cyl(0, 0, 0, 0.06, 0.28, 0.28, 8, 0x2f3335); const n = 8, R = 1.25; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, c = i % 2 ? 0xe2b63c : 0xb5303a; T.quad([Math.cos(a) * R, 2.12, -Math.sin(a) * R], [Math.cos(b) * R, 2.12, -Math.sin(b) * R], [0, 2.55, 0], [0, 2.55, 0], c, M.FABRIC); }
  for (let i = 0; i < 3; i++) { const a = seed + (i / 3) * Math.PI * 2; p.frame(u + Math.cos(a) * 0.85, y, v - Math.sin(a) * 0.85, a); S.box(0, 0.44, 0, 0.4, 0.04, 0.4, 0xe0b23a, 0); S.box(0.19, 0.68, 0, 0.03, 0.46, 0.38, 0xe0b23a, 0); for (const [e, f] of [[0.17, 0.17], [-0.17, 0.17], [0.17, -0.17], [-0.17, -0.17]]) S.box(e, 0.22, f, 0.03, 0.44, 0.03, 0xe0b23a, 0, 'tb'); }
  p.frame(); p.post(u, v, 0.45, y - 0.2, y + 0.75);
}
