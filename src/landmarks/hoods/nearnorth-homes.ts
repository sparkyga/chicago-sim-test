import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { dial } from '../exteriors/clock';
import { each, glaze, mine } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';
import { B, block, CUT, parts, sheet, strip, walkIn, whole } from './nearnorth-kit';

/** The houses that took the place of the Cabrini-Green towers, after photos of Parkside of Old Town: blocks of brown and red brick on a foot of pale stone, with bays of
 *  blue metal, balconies and a light top floor under a wide slab; and rows of three floors with a coloured bay at the corner. */
const RED = 0x93604f, BROWN = 0x705048, CREAM = 0xd6c9a8, STONE = 0xc9bfa6, SLATE = 0x566c94, WHITE = 0xe6e2d6;
type Block = { ring: XZ[]; y: number; h: number; floors: number; /** The cut corner that looks at the crossing. */ corner?: number };
export const BLOCKS: Record<'hudson' | 'cambridge' | 'larrabee' | 'elm551' | 'oak', Block> = {
  hudson: { y: 5.2, h: 29.4, floors: 9, corner: 11, ring: [[826.1, 1825.4], [826.5, 1852.4], [858.5, 1851.9], [858.4, 1846], [867.4, 1845.8], [867.6, 1856.1], [862.2, 1856.2], [862.7, 1886], [867.6, 1885.9], [867.6, 1889.2], [890.1, 1888.8], [889.2, 1838.4], [873.2, 1824.6]] },
  cambridge: { y: 5.1, h: 26.6, floors: 8, ring: [[654.1, 1827.9], [654.9, 1854.6], [662.6, 1853.1], [662.6, 1851.6], [701.2, 1850.5], [711, 1850.3], [711.1, 1852.2], [718.5, 1853.4], [717.2, 1820.3], [678, 1822.8]] },
  larrabee: { y: 5.1, h: 25.4, floors: 8, ring: [[573.3, 1840], [574.9, 1887.7], [595.6, 1887.1], [595.6, 1884.5], [602, 1884.5], [601.6, 1854.4], [594.4, 1854.5], [594.4, 1844.5], [605.6, 1843.9], [605.6, 1850.1], [628.7, 1849], [636.1, 1851.9], [637, 1822.3], [590.3, 1823.1]], corner: 13 },
  elm551: { y: 5, h: 22.6, floors: 7, ring: [[577.6, 1939.6], [580.7, 2001.3], [597.9, 1999.2], [597.2, 1961.7], [595, 1939.2], [588.2, 1940.1]] },
  oak: { y: 4.85, h: 25, floors: 7, ring: [[580.8, 2118.2], [581.2, 2142.5], [598.5, 2161.8], [646.9, 2161.1], [646.5, 2139.6], [644.7, 2131.5], [629.7, 2135], [614.2, 2135.3], [614.3, 2143], [603, 2143.2], [602.8, 2131], [609.8, 2130.9], [609.3, 2100.5], [603.9, 2099], [581.6, 2099.4]] },
};
export function midrise(k: Kit, name: keyof typeof BLOCKS) {
  const { ring, y, h: H, floors, corner } = BLOCKS[name], F0 = 4.3, fh = (H - F0) / (floors - 1), top = H - fh, seed = ring.length + floors;
  const { p } = whole(k, { ring, y, h: H, wall: BROWN, coping: WHITE, parapet: 0.35, roof: 0xd9d6cc }, (S, l, i, p) => {
    const L = l / 2, wall = i % 2 ? RED : BROWN; if (l < 3.2) { sheet(S, -L, L, -1, top, wall, B); sheet(S, -L, L, top, H, CREAM, CUT); return; }
    sheet(S, -L, L, F0, top, wall, B); sheet(S, -L, L, -1, F0, STONE, CUT); sheet(S, -L, L, top, H, CREAM, CUT); S.box(0.08, F0, 0, 0.24, 0.4, l + 0.1, WHITE, CUT, 'k'); S.box(0.1, top, 0, 0.26, 0.34, l + 0.1, WHITE, CUT, 'k');
    if (i === corner && name === 'hudson') { cut(S, l, F0, fh, floors, top, H); return; }
    const n = Math.max(1, Math.round(l / 4.4)), w = l / n;
    for (let j = 0; j < n; j++) {
      const z = -L + w * (j + 0.5), kind = n < 3 ? 2 : (j + i) % 4;
      if (j % 4 !== 3) { const door = j === (n >> 1) - ((n >> 1) % 4 === 3 ? 1 : 0) && l > 12; walkIn(S, p, z - w / 2 + 0.55, z + w / 2 - 0.55, 3.55, door ? 'office' : (['blinds', 'plants', 'blinds'] as const)[(j + i) % 3], j + i, { bar: 0x8fa0bd, door }); } else strip(S, z, 1.1, 1.8, 1.6, 2, { frame: SLATE });
      if (kind === 0 && floors > 4) S.box(0.22, F0 + (fh * (floors - 2)) / 2 + 0.1, z, 0.44, fh * (floors - 2) - 0.5, w - 1.1, SLATE, M.GLOSS, 'k');
      for (let f = 0; f < floors - 1; f++) { const v = F0 + fh * f, last = f === floors - 2;
        if (last) { strip(S, z, v + 0.75, w - 1.5, 1.75, 3, { frame: 0x4a4d50, seed: seed + f }); continue; }
        if (kind === 0) strip(S, z, v + 0.55, w - 1.5, 2.1, 3, { frame: 0x9aa9c4, glass: 0x4b6478, seed: seed + f, x: 0.44 });
        else if (kind === 2 && n > 2) { sheet(S, z - w / 2 + 0.7, z + w / 2 - 0.7, v + 0.12, v + 2.7, 0x2a2f33, rnd(j + f * 5 + i) > 0.6 ? M.WINDOW : M.GLASS, 0.02); S.box(0.62, v + 0.05, z, 1.24, 0.2, w - 1.1, WHITE, CUT, 'k'); sheet(S, z - w / 2 + 0.6, z + w / 2 - 0.6, v + 0.98, v + 1.08, 0x2c3033, 0, 1.2); sheet(S, z - w / 2 + 0.6, z + w / 2 - 0.6, v + 0.2, v + 0.98, 0x55595c, M.PUNCHED, 1.18); }
        else { strip(S, z, v + 0.85, Math.min(2.1, w - 1.4), 1.65, 2, { frame: 0x3f3f42, seed: seed + f }); if (kind === 1) sheet(S, z - w / 2, z + w / 2, v + 0.55, v + 0.72, STONE, 0, 0.02); }
      }
    }
  });
  // A wide pale slab over the top floor.
  const r = mine(p, ring), out = r.map((q, i): XZ => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]), nx = -u[1] / lu - v[1] / lv, nz = u[0] / lu + v[0] / lv, k2 = 0.9 / Math.max(0.6, (nx * nx + nz * nz) / 2); return [q[0] + nx * k2, q[1] + nz * k2]; });
  each(p, out, (S, l) => { sheet(S, -l / 2, l / 2, H + 0.05, H + 0.4, WHITE, CUT); }); p.frame(); flat(p.draw, out, H + 0.4, 0xd9d6cc, CUT); flat(p.draw, out, H + 0.05, 0xbdb7a8, CUT); p.block(r, H - 0.4, H + 0.4);
}
/** The cut corner of The Hudson: balconies one over another between two blue bays, glass doors with the number, a loggia on round columns on top. */
function cut(S: Shape, l: number, F0: number, fh: number, floors: number, top: number, H: number) {
  const L = l / 2; sheet(S, -3, 3, F0, top, 0x34393c, 0, 0.02); glaze(S, 0.03, 0.1, 3.6, -L + 0.6, L - 0.6, 12, 1, { glass: 0x2f3c44, bar: WHITE, lit: 0.85, wide: 0.12 });
  for (let f = 0; f < floors - 2; f++) { const v = F0 + fh * f; for (const z of [-1.5, 1.5]) strip(S, z, v + 0.15, 2.5, 2.4, 2, { frame: WHITE, seed: f + z, x: 0.03 }); S.box(0.55, v + 0.05, 0, 1.1, 0.22, 6, WHITE, CUT, 'k'); sheet(S, -2.95, 2.95, v + 1, v + 1.1, 0x6a6d6f, 0, 1.08); sheet(S, -2.95, 2.95, v + 0.2, v + 1, 0x7c8082, M.PUNCHED, 1.07); }
  S.cyl(1, 0, 0, top, 0.24, 0.24, 9, WHITE, CUT, false); for (const s of [1, -1]) { const z = s * 5.2; S.box(0.35, F0 + (fh * (floors - 3)) / 2 + 0.3, z, 0.7, fh * (floors - 3) + 0.4, 3.7, SLATE, M.GLOSS, 'k'); for (let f = 0; f < floors - 3; f++) strip(S, z, F0 + fh * f + 0.6, 3.1, 2.2, 3, { frame: 0xb9c3d6, glass: 0x5c7486, seed: f + s, x: 0.7 }); strip(S, z, top - fh + 0.8, 2.2, 1.6, 3, { frame: 0x3f3f42 }); strip(S, s * (L - 1.6), top - fh + 0.8, 1, 1.6, 1, {}); for (let f = 0; f < floors - 3; f++) strip(S, s * (L - 1.6), F0 + fh * f + 0.8, 1, 1.6, 1, { seed: f }); }
  sheet(S, -L + 1, L - 1, top + 0.3, H - 0.3, 0x4a4f52, M.GLASS, 0.02); for (const z of parts(-L, L, 6)) S.cyl(0.6, z, top, H, 0.2, 0.2, 8, WHITE, CUT, false); sheet(S, -L + 0.5, L - 0.5, top + 1.1, top + 1.2, 0x3a3d40, 0, 0.7);
}

type Row = { ring: XZ[]; y: number; /** Corner of the outline with the bay, and its colour. */ bays: [number, number][] };
const BLUE = 0x6fa3c9, PLUM = 0x4a3a68, COBALT = 0x35539c;
export const ROWS: Row[] = [
  { y: 5.05, ring: [[604.5, 1938.4], [604.6, 1947.8], [630, 1947], [630, 1952.2], [638, 1952.5], [637.5, 1937.9]], bays: [[5, PLUM]] },
  { y: 4.95, ring: [[617.2, 2034.5], [617.6, 2043.5], [640.5, 2042.7], [638.9, 1964.1], [629.9, 1964.2], [632, 2034.1]], bays: [[2, BLUE], [3, COBALT]] },
  { y: 5, ring: [[660, 1875.1], [660.5, 1912.9], [672.8, 1912.8], [672.3, 1875]], bays: [[1, PLUM]] },
  { y: 5, ring: [[679.7, 1872], [679.9, 1883.1], [721.4, 1882.3], [721.2, 1871.2]], bays: [[2, COBALT]] },
  { y: 4.9, ring: [[681, 1897], [681.2, 1910.2], [723.2, 1909.5], [723, 1896.3]], bays: [[1, BLUE], [2, PLUM]] },
  { y: 5.1, ring: [[738.9, 1867.9], [739.2, 1880.3], [781.1, 1879.1], [780.7, 1866.7]], bays: [[1, BLUE]] },
  { y: 5, ring: [[741.3, 1897.2], [741.7, 1909.6], [783.5, 1908.4], [783.1, 1896]], bays: [[1, PLUM], [2, BLUE]] },
  { y: 5.05, ring: [[790.1, 1871.3], [791.8, 1910.2], [804.9, 1909.6], [803.2, 1870.7]], bays: [[2, COBALT]] },
  { y: 5.1, ring: [[828.3, 1895.6], [828.5, 1908.7], [897.9, 1907.2], [897.6, 1894.2]], bays: [[1, PLUM], [2, BLUE]] },
  { y: 5.2, ring: [[828.4, 1873.6], [828.8, 1887.3], [853.6, 1886.7], [853.2, 1872.9]], bays: [[1, COBALT]] },
];
export function row(k: Kit, o: Row) {
  const H = 9.9, { ring, y, bays } = o, n = ring.length;
  const { p } = whole(k, { ring, y, h: H, wall: RED, coping: CREAM, parapet: 0.5, roof: 0xcfcbbf }, (S, l, i) => {
    const L = l / 2, long = l > 17, m = long ? Math.round(l / 6.1) : 1, w = l / m;
    for (let j = 0; j < m; j++) {
      const a = -L + w * j, b = a + w, z = (a + b) / 2, red = (j + i) % 3 !== 1, c = red ? RED : BROWN, high = (j + i) % 3 === 0;
      sheet(S, a, b, -1, H, c, B); sheet(S, a, b, -1, 0.5, STONE, CUT, 0.03); if (!long) { sheet(S, a, b, 0.5, 3.1, STONE, CUT, 0.03); for (const v of [1, 1.7, 2.4]) sheet(S, a, b, v, v + 0.14, 0x7e8fa0, 0, 0.045); }
      for (const v of [3.15, 6.5]) sheet(S, a, b, v, v + 0.2, CREAM, CUT, v > 4 && !high ? -0.01 : 0.03); S.box(0.12, H - (high ? 0.05 : 0.2), z, 0.34, high ? 0.75 : 0.35, w - (high ? 0 : 0.1), CREAM, CUT, 'k');
      if (long) {
        const d = j % 2 ? z - w * 0.26 : z + w * 0.26, e = j % 2 ? z + w * 0.18 : z - w * 0.18;
        strip(S, d, 0.1, 1.05, 2.3, 1, { frame: 0x2b2f33, glass: 0x4a3a34, lit: 0.3, seed: j }); S.box(0.5, 2.75, d, 1, 0.1, 1.7, 0x4f7a86, M.GLOSS); for (const s of [1, -1]) S.beam([0.02, 3.3, d + s * 0.7], [0.9, 2.8, d + s * 0.7], 0.05, 0x3a3d40); S.box(0.45, 0.02, d, 0.9, 0.2, 1.6, STONE, CUT, 'b');
        strip(S, e, 0.9, 2, 1.6, 2, { frame: 0x44484b, seed: j + i }); strip(S, e, 4, 2, 1.8, 2, { frame: 0x44484b, seed: j + i * 2 }); strip(S, e, 7.05, 2, 1.6, 2, { frame: 0x44484b, seed: j + i * 3 }); strip(S, d, 4, 0.95, 1.8, 1, { frame: 0x44484b, seed: j * 3 }); strip(S, d, 7.05, 0.95, 1.6, 1, { frame: 0x44484b, seed: j * 5 });
      } else if (l > 5) for (const v of [1, 4, 7.05]) for (const u of l > 10 ? [-l * 0.2, l * 0.22] : [0]) strip(S, u, v, v < 2 ? 1 : 1.4, v < 2 ? 1.5 : 1.7, v < 2 ? 1 : 2, { frame: 0x44484b, seed: v + u });
    }
  });
  // Bays of coloured metal round a corner, two floors high.
  for (const [c, color] of bays) {
    const q = ring[c], a = ring[(c + n - 1) % n], b = ring[(c + 1) % n], la = Math.hypot(a[0] - q[0], a[1] - q[1]), lb = Math.hypot(b[0] - q[0], b[1] - q[1]), u = [(a[0] - q[0]) / la, (a[1] - q[1]) / la], v = [(b[0] - q[0]) / lb, (b[1] - q[1]) / lb], da = la < lb ? 3.4 : 5, db = la < lb ? 5 : 3.4, o2 = 0.4, at = (s: number, t: number): XZ => [q[0] + u[0] * s + v[0] * t, q[1] + u[1] * s + v[1] * t];
    block(p, [at(da, -o2), at(-o2, -o2), at(-o2, db), at(da, db)], 3.35, 9.25, color, (S, l, i) => { if (i > 1) return; const L = l / 2; sheet(S, -L, L, 3.35, 9.25, color, M.GLOSS); const m = Math.max(2, Math.round(l / 1.15)); for (const z of parts(-L + 0.25, L - 0.25, m)) for (const w of [4.05, 6.95]) strip(S, z, w, (l - 0.5) / m - 0.3, 1.8, 1, { frame: 0x2d3138, seed: z + w, rail: 0.5 }); S.box(0.06, 9.2, 0, 0.18, 0.18, l + 0.16, color, M.GLOSS, 'k'); S.box(0.06, 3.4, 0, 0.18, 0.18, l + 0.16, color, M.GLOSS, 'k'); for (const z of [-L + 0.1, L - 0.1]) S.box(0.05, 6.3, z, 0.14, 5.8, 0.2, color, M.GLOSS, 'k'); }, color);
  }
}

/** Terrace 459, 2016: white panels like a chequerboard, dark windows wide and narrow that change places from floor to floor, green recesses. */
export function terrace(k: Kit) {
  const H = 29.8, ring: XZ[] = [[740.5, 1820.4], [740.6, 1854.4], [805.1, 1853.3], [804.2, 1820.6]], W = 0xefeeea;
  whole(k, { ring, y: 5.3, h: H, wall: W, coping: W, parapet: 0.9, roof: 0xd2cfc6 }, (S, l, i, p) => {
    const L = l / 2, n = Math.round(l / 3.5), w = l / n; sheet(S, -L, L, -1, H, W, CUT); sheet(S, -L, L, -1, 0.6, 0x5a5d60, CUT, 0.03);
    for (let f = 0; f < 9; f++) for (let j = 0; j < n; j++) { const y = 0.6 + f * 3.18, z = -L + w * (j + 0.5), odd = (f + j) % 2; if (!f && l > 40 && (j === n >> 1 || j === (n >> 1) + 1)) { if (j === n >> 1) walkIn(S, p, z - w / 2 + 0.2, z + w * 1.5 - 0.2, 3.3, 'office', 1, { bar: 0x9fb060, door: true, slab: 0x7f9a4a }); continue; } if ((j * 7 + f * 3 + i) % 11 === 0 && f) { sheet(S, z - w / 2 + 0.3, z + w / 2 - 0.3, y + 0.2, y + 2.8, 0x5f7a3a, 0, 0.02); sheet(S, z - w / 2 + 0.7, z + w / 2 - 0.3, y + 0.4, y + 2.8, 0x23282b, M.GLASS, 0.03); continue; } strip(S, z + (odd ? 0.35 : -0.35), y + 0.45, odd ? 2.35 : 1.7, 2.1, odd ? 2 : 1, { frame: 0x3b4146, glass: 0x3f5663, seed: j * 9 + f }); }
    for (let f = 1; f < 9; f++) sheet(S, -L, L, 0.52 + f * 3.18, 0.58 + f * 3.18, 0xbcbab4, 0, 0.015);
  });
}

/** Schiff Residences on Clybourn, Helmut Jahn's firm, 2007: a train of ribbed silver steel, round at the roof, with rows of wide windows and an end of glass. */
export function schiff(k: Kit) {
  const p = k.at(732.5, 1705.7, Math.atan2(-39.39, 41.33), 5.4), D = p.draw, L = 28.55, W = 7.66, H = 16.6, R = 2.6, c = 0xb4b8b8, N = 5; // +x to the south-east
  const prof: XZ[] = [[W, -0.8], [W, H - R], ...Array.from({ length: N }, (_, i): XZ => { const a = ((i + 1) / N) * (Math.PI / 2); return [W - R + Math.cos(a) * R, H - R + Math.sin(a) * R]; })];
  for (const s of [1, -1]) for (let i = 0; i + 1 < prof.length; i++) { const [z0, y0] = prof[i], [z1, y1] = prof[i + 1], a = [-L * s, y0, z0 * s], b = [L * s, y0, z0 * s], e = [L * s, y1, z1 * s], f = [-L * s, y1, z1 * s]; D.quad(a, b, e, f, c, M.GLOSS); if (!i) for (let y = 0.6; y < H - R; y += 0.62) D.quad([-L * s, y, (W + 0.02) * s], [L * s, y, (W + 0.02) * s], [L * s, y + 0.1, (W + 0.02) * s], [-L * s, y + 0.1, (W + 0.02) * s], 0x8b9091); }
  D.quad([-L, H, W - R], [L, H, W - R], [L, H, R - W], [-L, H, R - W], 0x9b9a94, CUT); p.block([[-L, -W], [L, -W], [L, W], [-L, W]], -0.5, H - 1);
  // Ends: glass to the south-east, steel to the north-west, both with the round outline.
  const end = (x: number, col: number, m: number) => { const q = [...prof.map(([z, y]) => [x, y, z]), ...[...prof].reverse().map(([z, y]) => [x, y, -z])], mid = [x, 7, 0]; for (let i = 0; i + 1 < q.length; i++) if (x > 0) D.tri(mid, q[i + 1], q[i], col, m); else D.tri(mid, q[i], q[i + 1], col, m); D.tri(mid, x > 0 ? q[0] : q[q.length - 1], x > 0 ? q[q.length - 1] : q[0], col, m); };
  end(L, 0x4e7f8f, M.GLASS); end(-L, c, M.GLOSS);
  p.frame(L, 0, 0, 0); for (const z of parts(-W, W, 7)) sheet(D, z - 0.05, z + 0.05, 0, Math.abs(z) > 5.4 ? H - 1.2 : H, 0x2f3538, 0, 0.04); for (const y of [3.3, 6.5, 9.7, 12.9]) sheet(D, -W + 0.05, W - 0.05, y - 0.12, y + 0.12, 0x2f3538, 0, 0.05); for (const s of [1, -1]) D.box(0.05, 6.9, s * (W - 0.15), 0.3, 14.6, 0.3, c, M.GLOSS); p.frame();
  for (const s of [1, -1]) { p.frame(0, 0, s * W, (-s * Math.PI) / 2); for (let f = 0; f < 5; f++) for (const [j, z] of parts(-L + 0.8, L - 3.6, 15).entries()) { const u = z * (s > 0 ? -1 : 1) + (f % 2 ? 0.5 : -0.3); if (j === 9) { sheet(D, u - 0.9, u + 0.9, 0.4 + f * 3.1, 3.4 + f * 3.1, 0x23282b, M.GLASS, 0.03); continue; } if (!f && j % 3 === 1) { strip(D, u, 0.2, 2.7, 2.6, 3, { frame: 0x23282b, lit: 0.7 }); continue; } const y = 0.95 + f * 3.1; if (y + 1.8 > H - R) { sheet(D, u - 1.2, u + 1.2, y, H - R, 0x9fc3c6, M.GLASS, 0.03); } else strip(D, u, y, 2.4, 1.75, 1, { frame: 0x23282b, glass: 0x9fc3c6, lit: 0.3, seed: f * 15 + j }); sheet(D, u - 1.2, u - 0.75, y, Math.min(y + 1.75, H - R), 0x2b3135, M.GLASS, 0.05); } } p.frame();
  // The canopy of steel at the door on Clybourn Avenue.
  p.frame(-6.5, 0, -W, Math.PI / 2); D.box(1.1, 3.1, 0, 2.2, 0.14, 3.4, 0xb9bebf, M.GLOSS); for (const z of [-1.5, 1.5]) D.cyl(2, z, -0.3, 3.05, 0.05, 0.05, 6, 0xb9bebf, M.GLOSS); p.frame();
}

/** Clybourn 1200, Pappageorge Haymes, 2017, after a photo: six floors of pale panels in frames two windows wide over shops in dark brick; where the two wings meet at Clybourn and
 *  Division balconies with orange undersides hang one over another. */
export function clybourn(k: Kit) {
  const ring: XZ[] = [[745.9, 1774.2], [746.2, 1792.4], [815.3, 1791], [821.2, 1774.9], [776.5, 1732.3], [763.75, 1745.7], [785.9, 1766.7], [783.3, 1773.2]], F0 = 4.9, fh = 2.95, H = F0 + fh * 6 + 0.5, P1 = 0xd9d2c4, P2 = 0xc3b9a8, DK = 0x4a484a, OR = 0xd8602c;
  whole(k, { ring, y: 5.3, h: H, wall: P1, coping: 0x6a6762, parapet: 0.5, roof: 0xd0cdc4 }, (S, l, i, p) => {
    const L = l / 2, street = i === 1 || i === 3; sheet(S, -L, L, -1, F0, street || i === 2 ? DK : P2, street || i === 2 ? B : CUT); sheet(S, -L, L, F0, H, street || i === 2 ? P1 : 0x5b5d60, CUT);
    if (i === 2) { // the point
      sheet(S, -L, L, F0, H, 0xe4e0d6, CUT, 0.02); glaze(S, 0.04, 0.3, F0 - 0.7, -L + 1.2, L - 1.2, 8, 2, { glass: 0x3a4a52, bar: 0x2b2f32, lit: 0.85, wide: 0.12 });
      for (let f = 0; f < 6; f++) { const y = F0 + fh * f; glaze(S, 0.05, y + 0.5, y + fh - 0.35, -L + 0.5, -2.9, 3, 1, { glass: 0x4d6672, bar: 0x3a3d40, seed: f, wide: 0.1 }); glaze(S, 0.05, y + 0.5, y + fh - 0.35, 2.9, L - 0.5, 3, 1, { glass: 0x4d6672, bar: 0x3a3d40, seed: f + 9, wide: 0.1 }); strip(S, 0, y + 0.15, 4.6, 2.3, 3, { frame: 0x3a3d40, seed: f, x: 0.03 }); if (f) { S.box(0.95, y + 0.02, 0, 1.9, 0.2, 5.4, OR, 0, 'k'); S.box(0.95, y + 0.14, 0, 1.9, 0.06, 5.4, 0xbdb7a8, CUT, 'kb'); sheet(S, -2.7, 2.7, y + 0.2, y + 1.1, 0x9aa0a2, M.PUNCHED, 1.88); sheet(S, -2.7, 2.7, y + 1.08, y + 1.16, 0x3a3d40, 0, 1.9); } }
      for (let j = 0; j < 7; j++) S.box(0.9, H + 0.6, -3 + j, 2.2, 0.14, 0.12, 0x3a3d40); for (const z of [-3, 3]) S.box(0.1, H + 0.3, z, 0.12, 0.7, 0.12, 0x3a3d40); return;
    }
    if (street) { const n = Math.round(l / 5.6), w = l / n; for (let j = 0; j < n; j++) { const z = -L + w * (j + 0.5); walkIn(S, p, z - w / 2 + 0.5, z + w / 2 - 0.5, 3.6, (['gym', 'office', 'cafe', 'blinds'] as const)[(j + i) % 4], j + i, { bar: 0xa39c90, door: j % 4 === 2 }); S.box(0.45, 3.75, z, 0.9, 0.14, w - 0.8, 0x2b2f32); } S.box(0.12, F0, 0, 0.3, 0.3, l + 0.1, 0xe4e0d6, CUT, 'k'); }
    const m = Math.max(1, Math.round(l / 4.4)), v = l / m; for (let f = 0; f < 6; f++) for (let j = 0; j < m; j++) { const z = -L + v * (j + 0.5), y = F0 + fh * f; if (street) { if ((j + Math.floor(f / 2)) % 2) sheet(S, z - v / 2 + 0.1, z + v / 2 - 0.1, y + 0.1, y + fh - 0.1, P2, CUT, 0.02); S.box(0.06, y, z, 0.18, 0.12, v, 0xe4e0d6, 0, 'k'); } strip(S, z + (j % 2 ? 0.5 : -0.5), y + 0.75, 1.9, 1.55, 2, { frame: 0x4a4d50, seed: f * 9 + j, x: 0.025 }); sheet(S, z + (j % 2 ? 1.2 : -1.45), z + (j % 2 ? 1.45 : -1.2), y + 0.78, y + 2.28, 0xb7c94a, 0, 0.08); if (!street && l > 10 && j % 3 === 1 && f) { S.box(0.7, y + 0.05, z, 1.4, 0.18, 3, OR, 0, 'k'); sheet(S, z - 1.5, z + 1.5, y + 0.2, y + 1.15, 0x9aa0a2, M.PUNCHED, 1.38); } }
    S.box(0.1, H - 0.15, 0, 0.3, 0.4, l + 0.1, 0x6a6762, 0, 'k');
  });
}
/** Post Chicago on Blackhawk Street, 2023, after photos: nine floors in white with dark windows in tall pairs, a deep orange fold beside the corner, an open ground floor. The survey saw it half
 *  built. */
export function post(k: Kit) {
  const ring: XZ[] = [[3.3, 1281.6], [4.4, 1350.3], [37.8, 1350.1], [36.7, 1281.7]], F0 = 4.4, fh = 3.05, H = F0 + fh * 8 + 0.8, W = 0xeae9e5, DK = 0x4c5056, OR = 0xe07b22;
  whole(k, { ring, y: 4.75, h: H, wall: W, coping: 0xcfcec9, parapet: 0.8, roof: 0xd0cdc4 }, (S, l, i, p) => {
    const L = l / 2, n = Math.max(1, Math.round(l / 3.3)), w = l / n; sheet(S, -L, L, F0, H, W, CUT); sheet(S, -L, L, -1, F0, 0x5a5d61, CUT); if (l > 5) { const m = Math.max(1, Math.round((l - 1.2) / 6.6)); parts(-L + 0.6, L - 0.6, m).forEach((z, j) => walkIn(S, p, z - (l - 1.2) / m / 2 + 0.35, z + (l - 1.2) / m / 2 - 0.35, F0 - 0.6, (['cafe', 'office', 'clothes', 'gym', 'art'] as const)[(j + i * 2) % 5], j + i, { bar: 0xb9bcbd, door: j % 3 === 1 || m === 1, slab: W })); }
    for (let j = 0; j < n; j++) { const z = -L + w * (j + 0.5), dark = l > 24 && (j % 7 === 6); if (dark) sheet(S, z - w / 2, z + w / 2, F0, H, DK, CUT, 0.015); for (let f = 0; f < 8; f++) { const y = F0 + 0.35 + fh * f; if (l < 3) continue; if (f % 2 === 0) sheet(S, z - 1.05, z + 1.05, y, y + fh * 2 - 0.7, DK, 0, 0.018); strip(S, z + (j % 2 ? 0.2 : -0.2), y + 0.35, 1.65, 1.95, 2, { frame: 0x2f3338, glass: 0x3f5059, seed: f * 11 + j, x: 0.02 }); } }
    if (i === 3) { S.box(0.55, (H + 3) / 2, L - 5.4, 1.1, H - 3, 0.7, OR, M.GLOSS, 'k'); sheet(S, L - 7.2, L - 5.7, 3, H, OR, M.GLOSS, 0.05); } S.box(0.15, F0, 0, 0.4, 0.34, l + 0.2, W, CUT, 'k');
  });
}
/** The Seng on Blackhawk Street, 2023, after photos: five floors in charcoal with a pattern of upright ribs, square windows with one red reveal, shops of glass at the cut corner. */
export function seng(k: Kit) {
  const ring: XZ[] = [[-109, 1297.6], [-90.15, 1327.5], [-55.9, 1316.7], [-67.6, 1283.5], [-87.4, 1284.1]], C = 0x6e737a, D2 = 0x5a5f66, F0 = 4.2, fh = 3.1, H = F0 + fh * 4 + 0.7;
  whole(k, { ring, y: 4.6, h: H, wall: C, coping: 0x33373b, parapet: 0.6, roof: 0xc9c6bd }, (S, l, i, p) => {
    const L = l / 2, n = Math.round(l / 3.6), w = l / n; sheet(S, -L, L, F0, H, C, CUT); sheet(S, -L, L, -1, F0, D2, B); S.box(0.08, F0, 0, 0.22, 0.24, l + 0.1, 0x33373b, 0, 'k'); S.box(0.1, H - 0.2, 0, 0.3, 0.42, l + 0.2, 0x33373b, 0, 'k');
    for (let j = 0; j < n; j++) { const z = -L + w * (j + 0.5); for (let e = 0; e < 3; e++) sheet(S, z - w / 2 + e * 0.22, z - w / 2 + e * 0.22 + 0.09, F0 + 0.2, H - 0.5, D2, 0, 0.02);
      for (let f = 0; f < 4; f++) { const y = F0 + 0.75 + fh * f; sheet(S, z - 0.62, z + 1.32, y - 0.12, y + 1.98, 0x9a4a36, 0, 0.022); strip(S, z + 0.42, y, 1.55, 1.8, 2, { frame: 0x25282b, glass: 0x54707d, seed: f * 9 + j + i, x: 0.02 }); }
      if (i > 2 || j % 3 !== 2) walkIn(S, p, z - w / 2 + 0.4, z + w / 2 - 0.4, 3.5, (['office', 'cafe', 'blinds', 'gym'] as const)[(j + i) % 4], j + i, { bar: 0xa7abae, door: j === 1, slab: 0x9a4a36 }); }
  });
}

/** The middle of Northtown Village, 1311 N Halsted: a tower that stands out a little and rises over the roof, with a white clock and an arched entrance of pale stone. */
export function clockTower(k: Kit) {
  const p = k.wall(168.2, 1603.4, 169.2, 1655.6), S = p.draw, BR = 0x84493c, H = 29.5; S.box(0.35, H / 2 - 0.4, 0, 0.9, H + 0.8, 8.4, BR, B, 'b'); S.box(-2, (24 + H) / 2, 0, 4.4, H - 24, 8.4, BR, B, 'b'); S.box(0.3, H + 0.1, 0, 1.3, 0.5, 9, WHITE, CUT); S.box(-2, H + 0.1, 0, 4.8, 0.5, 9, WHITE, CUT); for (const y of [5, 24.4]) S.box(0.42, y, 0, 1, 0.35, 8.6, WHITE, CUT); p.block([[-4.2, -4.2], [0.8, -4.2], [0.8, 4.2], [-4.2, 4.2]], 23, H);
  S.disc(0.84, 26.8, 0, 1.55, 20, WHITE); p.board(2.7, 2.7, dial(false, '#f4f2ea'), 0.88, 26.8, 0, { cut: true, px: 48, key: 'nvclock' });
  for (let f = 0; f < 6; f++) for (const z of [-2.2, 2.2]) strip(S, z, 6 + f * 3, 1.7, 1.7, 2, { frame: WHITE, seed: f + z, x: 0.8 }); sheet(S, -2.6, 2.6, -0.4, 4.6, STONE, CUT, 0.84); sheet(S, -1.5, 1.5, 0, 3.4, 0x2f3c44, M.WINDOW, 0.87); for (const z of [-0.75, 0, 0.75]) sheet(S, z - 0.04, z + 0.04, 0, 3.4, WHITE, 0, 0.9);
}
