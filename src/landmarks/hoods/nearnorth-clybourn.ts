import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { glaze } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { iron, rnd } from '../exteriors/townhouses';
import { B, CUT, parts, sheet, strip, whole } from './nearnorth-kit';
import { cornerTurret, ironFence } from './parts';

/** Clybourn Avenue between Division and Weed Street, house by house after street pictures of October 2022. What pages can say of these houses is in world/book/nearnorth.ts. */
const DARK = 0x26282b, STONE = 0xd6cbb4;

/** A sloping apron of ribbed metal over a shop, as many old houses here got in the 1970s: from y0 at its lower edge to y1 at the wall. */
function apron(p: Place, z0: number, z1: number, y0: number, y1: number, color: number, out = 0.8) {
  const S = p.draw, n = Math.round((z1 - z0) / 0.36); S.quad([out, y0, z1], [out, y0, z0], [0.05, y1, z0], [0.05, y1, z1], color, 0); S.quad([0.05, y0, z0], [out, y0, z0], [out, y0, z1], [0.05, y0, z1], 0x3a332c, 0);
  for (const z of [z0, z1]) { S.tri([0.05, y0, z], [out, y0, z], [0.05, y1, z], color, 0); S.tri([out, y0, z], [0.05, y0, z], [0.05, y1, z], color, 0); }
  for (let i = 1; i < n; i++) { const z = z0 + ((z1 - z0) * i) / n; S.quad([out + 0.02, y0, z + 0.04], [out + 0.02, y0, z - 0.04], [0.07, y1, z - 0.04], [0.07, y1, z + 0.04], 0x5b5044, 0); }
}
/** The ground floor under it: a wall of `color` with one wide window and a door at `door`. */
function shop(S: Shape, z0: number, z1: number, h: number, color: number, code: number, door: number, seed: number, doorColor = 0x6e3b28, glass = 0x2c3a42) {
  sheet(S, z0, z1, -0.6, h, color, code, 0.06); strip(S, door, 0.1, 0.95, 2.2, 1, { frame: DARK, glass: doorColor, lit: 0, seed, x: 0.06 });
  for (const [a, b] of [[z0 + 0.4, door - 0.8], [door + 0.8, z1 - 0.4]]) if (b - a > 1) strip(S, (a + b) / 2, 0.85, b - a, h - 1.35, Math.max(1, Math.round((b - a) / 1.7)), { frame: DARK, glass, lit: 0.7, seed: seed + a, x: 0.06 });
}

/** 1245 to 1281 N Clybourn: what stands before the walls. */
export function east(k: Kit) {
  { const p = k.wall(767.2, 1694.5, 772.2, 1699.5), S = p.draw; // 1245, stone posts and a wide empty sign
    sheet(S, -3.5, 3.5, -0.6, 3.9, 0x23272a, 0, 0.05); glaze(S, 0.08, 0.7, 3.5, -3, 0.9, 2, 1, { glass: 0x3a4a45, bar: DARK, lit: 0.8, seed: 4, wide: 0.1 }); strip(S, 2, 0.1, 1.5, 2.6, 2, { frame: DARK, seed: 2, x: 0.05 }); S.box(0.12, 0.2, -1.1, 0.3, 1.2, 4.3, 0x9a948a, CUT, 'b'); for (const z of [-3.3, 1.05, 3.3]) { S.box(0.2, 1.9, z, 0.4, 3.9, 0.45, STONE, CUT, 'b'); S.box(0.22, 3.75, z, 0.55, 0.3, 0.62, STONE, CUT); } S.box(0.25, 4.55, 0, 0.5, 1.2, 7, 0xf0efea, 0); }
  { const p = k.wall(757.7, 1685.4, 762.7, 1690.4), S = p.draw; // 1249, dark shop front in yellow brick
    S.box(0.05, 1.7, -0.3, 0.12, 3, 6, DARK, 0, 'b'); glaze(S, 0.13, 0.75, 3, -3.2, 1.2, 3, 1, { glass: 0x4a5a58, bar: DARK, lit: 0.9, seed: 7, wide: 0.1 }); strip(S, 2, 0.1, 1.1, 2.6, 1, { frame: DARK, seed: 3, x: 0.12 }); sheet(S, -3.2, 1.2, 2.72, 2.95, 0x1f8a6a, 0, 0.17); }
  { const p = k.wall(762.7, 1690.4, 767.2, 1694.5); p.draw.box(0, 1.2, 0, 0.1, 2.6, 6, 0x2b2c2e, 0, 'b'); p.block([[-0.08, -3], [0.08, -3], [0.08, 3], [-0.08, 3]], -0.2, 2.5); } // boards before the gap
  { const p = k.wall(751.2, 1678.7, 757.3, 1684.5), S = p.draw; shop(S, -4.1, 4.1, 3.4, 0x8a7a68, M.ROCK, -2.9, 5); apron(p, -4.1, 4.1, 3.1, 5.3, 0x6d5f52); }
  { const p = k.wall(733.8, 1661.5, 736.4, 1664.4), S = p.draw; shop(S, -1.9, 1.95, 3.2, STONE, M.HEWN, -1.2, 9, 0x3a3f42); apron(p, -1.95, 1.95, 3, 5.1, 0x6b6055); // 1261 at Mohawk Street
    const q = k.wall(738, 1664.6, 743.2, 1658.6); shop(q.draw, -3.9, 3.9, 3.2, STONE, M.HEWN, 3.2, 10, 0x3a3f42); apron(q, -3.9, 3.9, 3, 5.1, 0x6b6055); cornerTurret(k.at(737.3, 1664.3, -Math.PI / 2 + 0.75), { r: 1.35, y0: 4.6, y1: 12.2, floors: 2, top: 'flat', wall: 0x7a6c60 }); }
  { const p = k.wall(709, 1637.6, 721.4, 1650), S = p.draw; for (const [i, z] of parts(-8.7, 8.7, 3).entries()) shop(S, z - 2.9, z + 2.9, 3.5, 0x7d6c5c, M.ROCK, z - 2.1, 20 + i, 0x4a3a30, 0x1f2629); apron(p, -8.75, 8.75, 3.3, 6, 0x9b8a72, 0.55); }
  { // 1275 to 1281: a row of shops in limestone, brick houses of 2005 over it with iron balconies
    const p = k.wall(680.7, 1610.8, 704.6, 1633.4), S = p.draw, L = 16.4; S.box(0.3, 4.2, 0, 0.7, 1.3, L * 2, STONE, CUT); S.box(0.42, 4.95, 0, 0.95, 0.26, L * 2 + 0.1, 0xe2d8c4, CUT);
    for (const [i, z] of parts(-L, L, 4).entries()) { const w = L / 2 - 0.1; sheet(S, z - w / 2, z + w / 2, -0.6, 3.6, 0x7c4234, B, 0.05); for (const s of [z - w / 2, z + 0.9]) S.box(0.3, 1.7, s, 0.6, 3.8, 0.55, STONE, CUT, 'b'); glaze(S, 0.4, 0.6, 3.4, z - w / 2 + 0.3, z + 0.6, 3, 1, { glass: 0x2d383e, bar: DARK, lit: 0.8, seed: i * 3, wide: 0.1 }); S.box(0.3, 0.25, z - w / 4 + 0.45, 0.5, 0.75, w / 2 + 0.5, STONE, CUT); strip(S, z + 2.4, 0.1, 1, 2.5, 1, { frame: DARK, seed: i, x: 0.05 }); if (i !== 2) p.draw.quad([1.3, 2.7, z + 0.55], [1.3, 2.7, z - w / 2 + 0.25], [0.66, 3.7, z - w / 2 + 0.25], [0.66, 3.7, z + 0.55], 0x1f2022, 0); }
    for (const z of parts(-L, L, 4)) for (const y of [5.4, 8.45, 11.5]) { S.box(0.35, y + 0.35, z, 0.7, 0.1, 2.5, DARK, 0); iron(S, 0.68, z - 1.25, z + 1.25, y + 0.4, 0.95, DARK, 0.25); sheet(S, z - 1.05, z + 1.05, y + 0.45, y + 2.65, 0xe9e6dc, 0, 0.05); glaze(S, 0.07, y + 0.5, y + 2.6, z - 1, z + 1, 3, 1, { glass: 0x3d4b53, bar: 0xe9e6dc, seed: z + y, wide: 0.09 }); } }
}

/** 1290 N Clybourn, 2018: a narrow office of dark brick with a face of brown wooden boards, a window from side to side over a shop of glass. */
export function office(k: Kit) {
  const H = 11.6, WOOD = 0xa07a58;
  whole(k, { ring: [[615.1, 1622.8], [620.5, 1627.8], [643.2, 1603.9], [637.9, 1598.9]], y: 5.1, h: H, wall: 0x4c4a4a, coping: DARK, parapet: 0.7, roof: 0xbdbab0 }, (S, l, i) => {
    const L = l / 2; sheet(S, -L, L, -1, H, 0x4c4a4a, B); if (i !== 2) { if (l > 20) for (const z of [-12, -5, 6]) strip(S, z, 6.4, 1.6, 1.6, 1, { frame: DARK, seed: z }); return; }
    sheet(S, -L + 0.4, L - 0.4, 0, 9.4, WOOD, 0, 0.06); for (let y = 3.7; y < 9.3; y += 0.42) sheet(S, -L + 0.4, L - 0.4, y, y + 0.03, 0x7d5d42, 0, 0.07); for (const z of [-L + 0.2, L - 0.2]) S.box(0.2, 4.7, z, 0.6, 9.6, 0.4, DARK, 0, 'b'); S.box(0.2, 9.5, 0, 0.6, 0.3, l, DARK, 0);
    glaze(S, 0.1, 5.1, 7.8, -L + 0.5, L - 0.5, 4, 1, { glass: 0x6fa3ad, bar: DARK, lit: 0.5, seed: 3, wide: 0.1 }); glaze(S, 0.1, 0.35, 3.1, -L + 1.9, L - 0.5, 3, 1, { glass: 0x486a72, bar: DARK, lit: 0.8, seed: 5, wide: 0.1 }); strip(S, -L + 1.1, 0.1, 1, 2.7, 1, { frame: DARK, seed: 8, x: 0.08 });
  });
}

/** The corner house at Larrabee Street: a square of orange brick with red brick inside between wings of white metal and glass, open balconies at the point. */
export function corner(k: Kit) {
  const H = 14.4, W = 0xdcdedd, OR = 0xb8764a, RED = 0x86483a, FR = 0x5e2f33, F0 = 3.7, fh = 3.25;
  whole(k, { ring: [[565.8, 1553.7], [570.2, 1553.6], [579, 1562.2], [588.5, 1552.3], [566, 1529.7]], y: 5.25, h: H, wall: W, coping: 0xb9bcbc, parapet: 0.6, roof: 0xc9c6bd }, (S, l, i) => {
    const L = l / 2, street = i > 2; sheet(S, -L, L, -1, H, street ? W : 0x8f8a80, street ? 0 : B); if (!street) return;
    const pt = i === 3 ? -1 : 1, a = i === 3 ? -4.5 : -L, b = i === 3 ? 8 : -L + 9; // where the brick is, and on which side the point
    sheet(S, i === 3 ? 0 : -L, i === 3 ? L : 2, -1, F0, RED, B, 0.03); const g0 = i === 3 ? -L + 0.4 : 2.4, g1 = i === 3 ? -0.4 : L - 0.4; glaze(S, 0.05, 0.4, F0 - 0.4, g0, g1, Math.round((g1 - g0) / 1.9), 1, { glass: 0x48606a, bar: 0xb9bcbc, lit: 0.8, seed: i, wide: 0.1 });
    for (let f = 0; f < 3; f++) { const y = F0 + fh * f; for (const [u, v] of [[-L + 0.3, a - 0.4], [b + 0.4, L - 0.3]]) { if (v - u < 1.5) continue; const n = Math.round((v - u) / 1.15); for (const [j, z] of parts(u, v, n).entries()) strip(S, z, y + 0.55, (v - u) / n - 0.12, 2.15, 1, { frame: FR, glass: 0x567380, seed: j + f * 9, rail: 0.28, x: 0.02 }); } S.box(0.06, y, 0, 0.2, 0.3, l, 0xc6c9c8, 0, 'k'); }
    if (b > a) { S.box(0.3, (H + F0) / 2, (a + b) / 2, 0.6, H - F0 + 0.6, b - a, OR, B, 'k'); sheet(S, a + 1.6, b - 1.2, F0 + 0.7, H - 1.5, RED, B, 0.62); for (let f = 0; f < 3; f++) for (const z of i === 3 ? [a + 2.9, b - 4.6, b - 2.2] : [a + 2.8, b - 2.4]) strip(S, z, F0 + fh * f + 0.75, 1.5, 2.1, 1, { frame: FR, glass: 0x567380, seed: z + f, x: 0.63, rail: 0.3 }); if (i === 3) { strip(S, 2, 0.1, 1.9, 2.5, 2, { frame: DARK, seed: 3, x: 0.04 }); } }
    // Loggias at the point.
    { const m = 3.8, z = pt * (L - m / 2); for (let f = 0; f < 3; f++) { const y = F0 + fh * f; sheet(S, z - m / 2, z + m / 2, y + 0.3, y + fh, 0x3b4146, 0, 0.09); sheet(S, z - m / 2, z + m / 2, y + 0.35, y + 1.4, 0xb8c3c6, M.PUNCHED, 0.28); S.box(0.14, y + 0.15, z, 0.3, 0.3, m, W, 0); } S.box(0.16, (H + F0) / 2, pt * (L - 0.15), 0.34, H - F0, 0.3, W, 0, 'k'); }
  });
}

/** A clipped hedge behind an iron fence, with a pier of brick at every tenth metre if asked for. Gaps are left between the pieces. */
export function hedge(k: Kit, pieces: XZ[][], o: { h?: number; piers?: boolean } = {}) {
  const { h = 1.55 } = o;
  for (const line of pieces) {
    for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 3)), an = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
      for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, p = k.at(x, z, an), hh = h + (rnd(x + z) - 0.5) * 0.16; p.draw.box(-0.45, hh / 2 - 0.1, 0, 0.75, hh + 0.2, l / n + 0.04, rnd(x * 3) > 0.5 ? 0x4f6e3a : 0x587842, M.FOLIAGE, 'b'); p.block([[-0.8, -l / n / 2], [0.05, -l / n / 2], [0.05, l / n / 2], [-0.8, l / n / 2]], -0.2, hh); } }
    if (o.piers) for (const [x, z] of line) { const p = k.at(x, z, -0.78), S = p.draw; S.box(0, 0.75, 0, 0.62, 1.9, 0.62, 0x86503c, B, 'b'); S.box(0, 1.76, 0, 0.78, 0.16, 0.78, STONE, CUT); }
    ironFence(k, line, { h: 1.5, closed: true, gates: [] });
  }
}
/** The sign of the garage at 1565, letters one under another. */
export function parking(k: Kit) {
  const p = k.wall(174.9, 1124.2, 185.6, 1134), S = p.draw; S.box(0.55, 5.6, -6.9, 0.9, 3.6, 0.16, 0xe9e8e2, 0); for (const y of [4.3, 6.9]) S.beam([0, y, -6.9], [0.2, y, -6.9], 0.06, DARK);
  for (const s of [0, Math.PI]) p.board(0.84, 3.5, (c, w, h) => { c.fillStyle = '#f2f1ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#2d4a8c'; c.font = `800 ${h * 0.105}px Overpass, Arial, sans-serif`; c.textAlign = 'center'; [...'PARKING'].forEach((t, i) => c.fillText(t, w / 2, h * (0.15 + i * 0.13))); }, 0.55, 5.6, -6.9 + (s ? -0.09 : 0.09), { a: s ? Math.PI / 2 : -Math.PI / 2, px: 48, key: 'park1565' });
}
