import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import { write } from '../exteriors/kit';
import { hedge } from './nearnorth-clybourn';
import type { XZ } from '../exteriors/roofs';
import { B, block, CUT, parts, sheet, strip, whole } from './nearnorth-kit';

/** Orleans Street between Hill and Oak, after the photos of the county assessor (2007): what stands on the walls that the book gives. */
const LIME = 0xd6cbb2, RED = 0xb8302a, DARK = 0x26282b;

/** The firehouse at 1044: three red doors under low arches of stone, stone blocks along the edge of the roof. */
export function firehouse(k: Kit) {
  const p = k.wall(1037.6, 2017.6, 1037.3, 2002.4), S = p.draw, H = 9;
  sheet(S, -7.6, 7.6, -0.4, 1.1, LIME, CUT, 0.05); S.box(0.1, 5, 0, 0.3, 0.3, 15.3, LIME, CUT); sheet(S, -7.6, 7.6, 1.1, 4.85, 0x7f4336, B, 0.04); sheet(S, -7.6, 7.6, 5.15, H, 0x7f4336, B, 0.04);
  for (const z of [2.9, -1.2, -5.3]) {
    for (const s of [1, -1]) S.box(0.14, 1.7, z + s * 1.72, 0.36, 3.6, 0.34, LIME, CUT, 'b'); const m = 8, q = (t: number, r: number) => [0.2, 2.35 + Math.sin(t) * r, z + Math.cos(t) * r], a0 = 0.72;
    for (let e = 0; e < m; e++) { const a = a0 + ((Math.PI - 2 * a0) * e) / m, b = a0 + ((Math.PI - 2 * a0) * (e + 1)) / m; S.quad(q(a, 2.62), q(a, 2.1), q(b, 2.1), q(b, 2.62), e % 2 ? LIME : 0xc6baa0, CUT); S.tri([0.09, 2.6, z], [0.09, 2.35 + Math.sin(b) * 2.1, z + Math.cos(b) * 2.1], [0.09, 2.35 + Math.sin(a) * 2.1, z + Math.cos(a) * 2.1], RED, 0); }
    sheet(S, z - 1.56, z + 1.56, 0, 3.74, RED, 0, 0.09); for (let i = 1; i < 6; i++) sheet(S, z - 1.56, z + 1.56, i * 0.62, i * 0.62 + 0.05, 0x8f221e, 0, 0.1); for (const e of [-0.95, 0, 0.95]) strip(S, z + e, 1.95, 0.6, 0.42, 1, { frame: 0x8f221e, x: 0.1, seed: z + e });
  }
  strip(S, 6.2, 0.15, 1.1, 2.4, 1, { frame: LIME, glass: 0x7a2420, lit: 0, x: 0.06 }); S.box(0.15, 3, 6.2, 0.4, 0.3, 1.8, LIME, CUT);
  for (const z of [5.6, 2.9, -1.2, -5.3]) for (const s of [-0.62, 0.62]) { strip(S, z + s, 5.9, 0.95, 1.75, 1, { frame: DARK, seed: z + s, rail: 0.6, x: 0.06 }); if (s > 0) { S.box(0.1, 5.75, z, 0.24, 0.2, 2.6, LIME, CUT); S.box(0.1, 7.9, z, 0.24, 0.32, 2.6, LIME, CUT); } }
  for (const [a, b, c, d] of [[1037.6, 2017.6, 1037.3, 2002.4], [1037.3, 2002.4, 1007, 2002.9]]) { const w = k.wall(a, b, c, d), l = Math.hypot(c - a, d - b), n = Math.round(l / 2.5), D = w.draw; sheet(D, -l / 2, l / 2, H - 1, H, 0x7f4336, B, 0.045); sheet(D, l / 2, -l / 2, H - 1, H + 0.2, 0x7f4336, B, -0.3); D.box(-0.05, H + 0.05, 0, 0.6, 0.35, l + 0.3, LIME, CUT); for (const [i, z] of parts(-l / 2, l / 2, n).entries()) if (i % 2 === 0) { D.box(-0.05, H + 0.5, z, 0.5, 0.6, 1.5, LIME, CUT, 'b'); D.box(-0.05, H + 0.86, z, 0.62, 0.16, 1.7, 0xe2d8c0, CUT); } }
}
/** Walls of brick without windows, with one pale line if asked for. */
function closed(k: Kit, ring: XZ[], y: number, h: number, wall: number, line = 0) { return whole(k, { ring, y, h, wall, coping: 0x3a3634, parapet: 0.5, roof: 0x7d7a74 }, (S, l) => { sheet(S, -l / 2, l / 2, -1, h, wall, B); if (line) sheet(S, -l / 2, l / 2, line, line + 0.25, LIME, CUT, 0.02); }); }
/** Solheim Center, 930 N Wells, 1990: a hall behind a long closed wall of brown brick with one pale line; doors at the south end. */
export function solheim(k: Kit) {
  const { p } = closed(k, [[1182.4, 2207.4], [1182.7, 2216.9], [1184.9, 2216.9], [1185.3, 2229.7], [1267.3, 2229], [1266.8, 2213], [1287.2, 2212.4], [1286.3, 2177.3], [1184.9, 2179.1], [1185.6, 2207.3]], 5.45, 6.4, 0x8a5c44, 3.9);
  block(p, [[1200, 2183], [1200.6, 2222], [1250, 2221], [1249.2, 2182]], 5.8, 10, 0xc9c6bd, (S, l) => { sheet(S, -l / 2, l / 2, 5.8, 10, 0x8a5c44, B); for (const [j, z] of parts(-l / 2, l / 2, Math.round(l / 6)).entries()) strip(S, z, 7.2, 3.4, 1.4, 3, { frame: DARK, seed: j }); });
  const q = k.wall(1267.3, 2229, 1266.8, 2213); for (const z of [-3, 0, 3]) strip(q.draw, z, 0.15, 2.2, 2.6, 2, { frame: DARK, lit: 0.8, seed: z }); q.draw.box(0.7, 3.05, 0, 1.4, 0.3, 10, LIME, CUT);
}
/** The brick church at 1000: closed walls that turn at odd angles, a higher hall behind them, its name on the corner, the hedge before the court on Orleans Street. */
export function church1000(k: Kit) {
  const BR = 0x5a463c, { p: w } = closed(k, [[1009.9, 2092.8], [1010.2, 2109.6], [1017.2, 2113.8], [1017.6, 2123.2], [1018.6, 2136], [1011.2, 2141.2], [1011.3, 2150.6], [1018.4, 2154.6], [1025.1, 2154.4], [1029.6, 2147.6], [1034, 2145.3], [1034.8, 2138.6], [1038.2, 2137.9], [1038.1, 2135.3], [1034.9, 2135.4], [1031.6, 2126.7], [1033.3, 2121.7], [1033, 2115], [1037.6, 2112.9], [1039.9, 2110.9], [1039.3, 2094.3], [1037.5, 2092], [1028.4, 2090.2], [1011.6, 2090.9]], 5.2, 5.6, BR);
  block(w, [[1012.5, 2094], [1012.8, 2106], [1018, 2111], [1029, 2111], [1034, 2106], [1033.7, 2095.5], [1030, 2093]], 5, 9.8, 0x7d7a74, (S, l) => sheet(S, -l / 2, l / 2, 5, 9.8, BR, B));
  { const d = k.wall(1034.9, 2135.4, 1031.6, 2126.7); strip(d.draw, 0, 0.15, 2.4, 2.4, 2, { frame: DARK, glass: 0x4a3a30, lit: 0.6 }); d.draw.box(0.5, 2.75, 0, 1, 0.2, 3.4, 0x3a3634, 0); }
  const p = k.wall(1039.9, 2110.9, 1039.3, 2094.3); p.draw.box(0.08, 3.1, 1.5, 0.12, 1.3, 4.4, 0xe9e6dc, 0); p.board(4.3, 1.2, (c, w, h) => { c.fillStyle = '#efece2'; c.fillRect(0, 0, w, h); write(c, 'ST. MATTHEW', w / 2, h * 0.34, w * 0.9, h * 0.42, '#7a2a28', { weight: 700 }); write(c, 'UNITED METHODIST CHURCH', w / 2, h * 0.74, w * 0.9, h * 0.24, '#3a3632', { weight: 600 }); }, 0.15, 3.1, 1.5, { px: 56, key: 'stmatthew' });
  hedge(k, [[[1041.6, 2137], [1041.4, 2127]], [[1041.3, 2124], [1041.1, 2114]]], { h: 1.2 });
}
/** The church at 940: a porch of pale stone with three doors, three round windows over it, a cross on the wall. */
export function church940(k: Kit) {
  const p = k.wall(1040.2, 2210.6, 1040.1, 2196.5), S = p.draw;
  S.box(0.25, 1.8, 0, 0.5, 3.9, 7, LIME, CUT, 'b'); S.box(0.3, 3.85, 0, 0.75, 0.3, 7.4, 0xe2d8c0, CUT); for (const z of [-2.1, 0, 2.1]) { sheet(S, z - 0.75, z + 0.75, 0.1, 3.1, 0x3a2620, 0, 0.51); strip(S, z, 0.15, 1.1, 2.3, 2, { frame: 0x6a3a28, glass: 0x5a3424, lit: 0.3, x: 0.52, seed: z }); }
  for (const z of [-1.7, 0, 1.7]) { const h = z ? 2.6 : 3, y = 4.7, m = 7, q = (t: number, r: number) => [0.1, y + h + Math.sin(t) * r, z + Math.cos(t) * r]; sheet(S, z - 0.8, z + 0.8, y - 0.2, y + h, LIME, CUT, 0.08); sheet(S, z - 0.5, z + 0.5, y, y + h, 0x7a8a96, M.WINDOW, 0.1); for (let e = 0; e < m; e++) { const a = (Math.PI * e) / m, b = (Math.PI * (e + 1)) / m; S.quad(q(a, 0.8), q(a, 0.5), q(b, 0.5), q(b, 0.8), LIME, CUT); S.tri([0.1, y + h, z], q(b, 0.5), q(a, 0.5), 0x7a8a96, M.WINDOW); } }
  S.box(0.2, 6.2, 4.6, 0.16, 2.6, 0.26, 0xe2d8c0, 0); S.box(0.2, 6.8, 4.6, 0.16, 0.26, 1.5, 0xe2d8c0, 0);
}
