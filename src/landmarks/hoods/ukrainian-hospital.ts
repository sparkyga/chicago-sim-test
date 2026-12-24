import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { rect } from '../exteriors/churches';
import { each, glaze, mine } from '../exteriors/facade';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { strip } from '../exteriors/masonry';
import { flat, pitched, walls, type XZ } from '../exteriors/roofs';

/** Saint Mary of Nazareth Hospital, Division and Oakley, 1975: a tower of concrete like a pinwheel. On each of its sides five shafts with rounded edges hang in front of dark strips of windows and
 *  end in a curve above the fourth floor, and at the right-hand end stands a smooth round stair tower. Below it a hollow with columns and hoods of concrete over the air intakes. After photographs
 *  of 2024; the plan and all heights are the laser's. The two floors at its foot are the mapped building, see the page. +x is south, +z is west. */
const Q = Math.PI / 2, CUT = M.CONCRETE, PALE = 0xebe5d6, ROUGH = 0xd6cbb4, SEAM = 0xb5aa94, GLASS = 0x2d3438, FOOT = 9.2, LOW = 17, TOP = 63.4, FLOORS = 14, SX = 19.4, SZ = 21;
const site = (k: Kit) => k.at(-2779.3, 1931.3, -Q, 7.5);

/** The floors at its foot: the ground floor after the mapped outline, the upper one after the laser's. */
const GROUND: XZ[] = [[-2840.6, 1966.6], [-2838.2, 1971.2], [-2834.3, 1974.6], [-2829.3, 1976.3], [-2779.9, 1975.3], [-2779.8, 1979.9], [-2778.1, 1981.1], [-2776.6, 1980.4], [-2776.3, 1979.5], [-2776.4, 1974.3], [-2750.0, 1973.7], [-2749.8, 1987.6], [-2701.5, 1987.6], [-2701.5, 1981.4], [-2684.4, 1963.9], [-2684.1, 1960.6], [-2688.6, 1955.8], [-2688.9, 1946.3], [-2689.6, 1944.9], [-2691.1, 1943.9], [-2710.6, 1944.2], [-2713.4, 1941.2], [-2727.8, 1941.5], [-2729.7, 1939.7], [-2735.5, 1939.8], [-2733.9, 1938.7], [-2733.4, 1937.8], [-2734.1, 1907.7], [-2735.3, 1906.2], [-2765.6, 1906.6], [-2767.6, 1908.2], [-2767.9, 1910.5], [-2771.3, 1910.5], [-2771.6, 1900.8], [-2785.9, 1901.0], [-2785.7, 1910.4], [-2787.5, 1910.6], [-2787.6, 1909.1], [-2788.3, 1908.1], [-2790.5, 1907.1], [-2795.5, 1907.4], [-2795.7, 1910.1], [-2833.8, 1912.0], [-2834.7, 1913.5], [-2834.4, 1933.6], [-2834.0, 1934.5], [-2832.4, 1935.3], [-2815.2, 1934.9], [-2815.3, 1947.3], [-2828.9, 1948.0], [-2833.8, 1949.8], [-2835.9, 1951.1], [-2839.5, 1955.2], [-2841.2, 1960.2], [-2841.4, 1963.0]];
const UPPER: XZ[] = [[-2840.4, 1966.4], [-2838.0, 1971.2], [-2834.2, 1974.4], [-2829.2, 1976.1], [-2780.9, 1975.2], [-2779.7, 1976.1], [-2779.6, 1979.8], [-2778.1, 1980.8], [-2776.7, 1980.0], [-2776.5, 1975.2], [-2775.4, 1974.1], [-2751.1, 1973.5], [-2749.8, 1974.6], [-2749.8, 1976.6], [-2749.3, 1977.0], [-2748.1, 1974.7], [-2740.7, 1973.7], [-2739.8, 1972.7], [-2740.0, 1970.2], [-2745.2, 1970.2], [-2746.4, 1968.7], [-2745.4, 1967.4], [-2741.3, 1967.2], [-2739.5, 1965.2], [-2740.4, 1948.3], [-2739.4, 1946.7], [-2739.1, 1941.6], [-2738.1, 1941.1], [-2730.2, 1941.0], [-2728.9, 1941.7], [-2728.4, 1941.2], [-2729.8, 1939.9], [-2732.7, 1939.9], [-2733.6, 1939.3], [-2734.4, 1907.7], [-2735.6, 1906.4], [-2765.5, 1906.8], [-2766.9, 1907.6], [-2768.1, 1910.4], [-2770.3, 1910.7], [-2771.6, 1909.4], [-2772.0, 1901.1], [-2785.2, 1901.2], [-2785.7, 1901.7], [-2785.5, 1908.0], [-2786.6, 1909.3], [-2790.6, 1907.3], [-2795.1, 1907.6], [-2795.5, 1909.6], [-2796.6, 1910.4], [-2833.6, 1912.2], [-2834.5, 1913.7], [-2834.2, 1933.4], [-2833.9, 1934.3], [-2832.3, 1935.1], [-2815.6, 1934.9], [-2815.0, 1936.0], [-2815.1, 1946.3], [-2816.2, 1947.5], [-2828.9, 1948.2], [-2831.3, 1948.8], [-2835.8, 1951.3], [-2839.3, 1955.3], [-2841.0, 1960.1], [-2841.2, 1962.9]];

/** The low brick building toward Holy Trinity. */
const BRICKS: XZ[] = [[-2749.8, 1987.7], [-2750.7, 1988.5], [-2750.1, 2011.2], [-2701.0, 2009.7], [-2701.0, 2021.6], [-2693.0, 2021.6], [-2694.0, 1991.9], [-2695.4, 1991.0], [-2699.6, 1991.2], [-2701.5, 1989.4], [-2701.5, 1987.6]];
/** The health center at Oakley and Haddon, and what stands on its roof. */
const CENTER: XZ[] = [[-2857.3, 1995.3], [-2857.2, 2016.8], [-2852.9, 2016.7], [-2852.8, 2027.3], [-2854.7, 2027.3], [-2854.6, 2038.6], [-2852.6, 2038.6], [-2852.6, 2049.3], [-2856.1, 2049.3], [-2855.9, 2070.6], [-2850.4, 2070.5], [-2850.4, 2072.0], [-2827.6, 2071.9], [-2827.7, 2061.5], [-2819.7, 2061.6], [-2819.7, 2071.3], [-2800.8, 2071.3], [-2800.9, 2045.6], [-2805.0, 2045.7], [-2805.1, 2042.2], [-2810.1, 2042.2], [-2810.2, 2045.8], [-2813.8, 2045.9], [-2813.8, 2049.4], [-2828.8, 2049.6], [-2828.7, 2045.0], [-2831.2, 2045.0], [-2831.3, 2019.9], [-2829.6, 2019.7], [-2829.7, 1993.8], [-2853.2, 1994.1], [-2853.2, 1995.3]];
const PENT: XZ[] = [[-2844.7, 2008.9], [-2852.7, 2008.5], [-2854.6, 2037.5], [-2851.0, 2039.5], [-2852.4, 2055.0], [-2850.4, 2057.5], [-2843.9, 2056.4], [-2843.5, 2051.4], [-2839.0, 2044.9], [-2839.2, 2016.4], [-2844.2, 2013.9]];

/** Upright shaft with rounded edges on a wall that faces +x: `w` wide, `d` deep, its foot curling back to the wall. */
function shaft(D: Shape, z: number, w: number, d: number, y0: number, y1: number, c: number, near: boolean) {
  const r = 0.75, n = near ? 3 : 1, P: XZ[] = [[0, w / 2]]; for (let i = 0; i <= n; i++) { const a = (Q * i) / n; P.push([d - r + Math.sin(a) * r, w / 2 - r + Math.cos(a) * r]); } for (let i = 0; i <= n; i++) { const a = (Q * i) / n; P.push([d - r + Math.cos(a) * r, -w / 2 + r - Math.sin(a) * r]); } P.push([0, -w / 2]);
  for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; D.quad([a[0], y0, z + a[1]], [b[0], y0, z + b[1]], [b[0], y1, z + b[1]], [a[0], y1, z + a[1]], c, CUT); if (near) D.quad([a[0] * 0.05, y0 - 2, z + a[1] * 0.8], [b[0] * 0.05, y0 - 2, z + b[1] * 0.8], [b[0], y0, z + b[1]], [a[0], y0, z + a[1]], c, CUT); }
  D.quad([d, y1, z - w / 2], [0, y1, z - w / 2], [0, y1, z + w / 2], [d, y1, z + w / 2], c, CUT);
  if (near) { strip(D, d + 0.02, z - w / 2 + r, z + w / 2 - r, y1 - 2, y1 - 0.7, 0x2b2c2b, M.LOUVER); for (let f = 1; f < FLOORS / 2; f++) { const y = y0 + ((y1 - y0) * f) / (FLOORS / 2); strip(D, d + 0.012, z - w / 2 + r, z + w / 2 - r, y - 0.05, y + 0.05, SEAM); } }
}
/** The stair tower at the end of a side: a straight wall that turns the corner in a wide curve. */
function stair(D: Shape, z: number, top: number, near: boolean) {
  const n = near ? 9 : 4, R = 4, P: XZ[] = [[0, z + 3.6], [2.6, z + 3.6]]; for (let i = 0; i <= n; i++) { const a = (Q * 1.15 * i) / n; P.push([2.6 - R + Math.cos(a) * R, z + 0.4 - Math.sin(a) * R]); } P.push([-3.4, z - 3.4]);
  for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; D.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], PALE, CUT); if (near) for (let y = LOW - 3.4; y < top; y += 3.4) { const e = 1.004; D.quad([a[0] * e + 0.01, y - 0.05, a[1]], [b[0] * e + 0.01, y - 0.05, b[1]], [b[0] * e + 0.01, y + 0.05, b[1]], [a[0] * e + 0.01, y + 0.05, a[1]], SEAM); } }
  for (let i = 1; i + 2 < P.length; i++) D.quad([-3, top, z], [-3, top, z], [P[i + 1][0], top, P[i + 1][1]], [P[i][0], top, P[i][1]], PALE, CUT);
}
/** One side of the tower on a wall that faces +x, `half` metres from its middle to its ends. */
function side(D: Shape, half: number, i: number, near: boolean) {
  const fl = (TOP - LOW) / FLOORS, z1 = half - 1.2, z0 = -half + 7.4, n = 5, s = (z1 - z0) / n; strip(D, 0, -half + 6.8, half, LOW - 0.4, TOP, GLASS, near ? 0 : M.GLASS); strip(D, 0, -half, -half + 6.8, LOW - 0.4, TOP, PALE, CUT);
  if (near) { for (let j = 0; j < n + 1; j++) { const z = z0 + s * j - 0.35, w = 1.45; for (let f = 0; f < FLOORS; f++) { const y = LOW + fl * f; strip(D, 0.03, z - w / 2, z + w / 2, y + 0.95, y + fl - 0.1, 0x3d4a52, Math.abs(Math.sin(f * 7.1 + j * 3.3 + i)) > 0.6 ? M.WINDOW : M.GLASS); strip(D, 0.05, z - w / 2 - 0.05, z + w / 2 + 0.05, y - 0.05, y + 0.72, PALE, CUT); } D.box(0.35, (LOW + TOP) / 2, z + 1.15, 0.7, TOP - LOW, 0.7, PALE, CUT, 'kb'); } }
  for (let j = 0; j < n; j++) shaft(D, z0 + s * (j + 0.5), s - 2.75, 1.7, LOW + 0.6, TOP + 1.1, ROUGH, near); D.box(0.25, (LOW + TOP) / 2 - 1, half - 0.35, 1.3, TOP - LOW + 3, 0.9, PALE, CUT, near ? 'k' : 'kb'); stair(D, -half + 3.4, i % 2 ? TOP - 1.4 : TOP - 4, near);
}
export function hospitalFar(S: Shape) {
  const a = -Q; for (let i = 0; i < 4; i++) { const t = a + i * Q, d = i % 2 ? SZ : SX, h = i % 2 ? SX : SZ; S.at(-2779.3 + Math.cos(t) * d, 7.5, 1931.3 - Math.sin(t) * d, t); side(S, h, i, false); D0(S, h); }
  S.at(-2779.3, 7.5, 1931.3, a); flat(S, rect(-SX, SX, -SZ, SZ), TOP, 0xa59f92, CUT); S.box(0, TOP + 4, 2, 21, 8.4, 21, ROUGH, CUT, 'b');
}
const D0 = (S: Shape, h: number) => strip(S, -2, -h, h, 5, LOW, 0x6d675c);

export function hospital(k: Kit) {
  const p = site(k), D = p.draw; p.block(rect(-SX, SX, -SZ, SZ), LOW - 0.5, TOP); p.block(rect(-SX + 4, SX - 4, -SZ + 4, SZ - 4), 0, LOW); flat(D, rect(-SX, SX, -SZ, SZ), TOP, 0xa59f92, CUT); D.quad([-SX, LOW - 0.4, -SZ], [SX, LOW - 0.4, -SZ], [SX, LOW - 0.4, SZ], [-SX, LOW - 0.4, SZ], 0x9c9382, CUT); p.box(0, TOP + 4, 2, 21, 8.4, 21, ROUGH, CUT, 'b'); D.box(0, TOP + 8.3, 2, 21.6, 0.5, 21.6, PALE, CUT);
  for (let i = 0; i < 4; i++) {
    const a = i * Q, d = i % 2 ? SZ : SX, h = i % 2 ? SX : SZ; p.frame(Math.cos(a) * d, 0, -Math.sin(a) * d, a); side(D, h, i, true); p.bump(-3, 2.6, -h, -h + 7, 0, TOP - 4).bump(0, 1.7, -h + 7, h, LOW, TOP + 1);
    // The hollow below: a dark floor of glass far in, columns, and hoods of concrete.
    D.quad([-4, 4, h - 4], [-4, 4, -h + 4], [-4, LOW, -h + 4], [-4, LOW, h - 4], 0x595f60); glaze(D, -3.95, FOOT + 0.6, LOW - 1.2, -h + 7.4, h - 4.2, 12, 2, { glass: 0x3f4d54, bar: 0x2c3032, lit: 0.5, seed: i + 3 }); D.box(-3.9, FOOT + 0.2, 0, 0.5, 1.1, h * 2 - 8, PALE, CUT, 'k'); for (const z of [h - 0.8, h - 9.6, h - 18.4]) { D.box(-0.9, LOW / 2, z, 1.6, LOW, 1.1, PALE, CUT, 'tb'); p.bump(-1.7, -0.1, z - 0.55, z + 0.55, 0, LOW); }
    for (const [z, y] of i % 2 ? [[-h + 11.5, 13.6], [-h + 16, 13.6], [-h + 11.5, 10.6]] : [[-h + 11, 13.4], [-h + 15.6, 10.8]]) hood(D, z, y);
  }
  p.frame(); podium(p); entrance(p);
}
/** Bands of pale concrete and ribbons of glass that run round every corner. */
function podium(p: Place) {
  const D = p.draw, turn = (r: XZ[]) => { let a = 0; r.forEach((q, i) => { const n = r[(i + 1) % r.length]; a += q[0] * n[1] - n[0] * q[1]; }); return a < 0 ? r : [...r].reverse(); };
  for (const [ring, lo, hi, a, b] of [[GROUND, -3.5, 5, 1.1, 3.1], [UPPER, 4.6, FOOT, 5.9, 7.7]] as const) { const R = turn(mine(p, ring)); walls(D, R, lo, hi, PALE, CUT); walls(D, [...R].reverse(), hi - 0.5, hi, PALE, CUT); flat(D, R, hi - 0.5, 0xa9a396, CUT); p.block(R, lo, hi);
    each(p, R, (S, l) => { strip(S, 0.02, -l / 2, l / 2, a, b, 0x39444b, l > 3 ? M.WINDOW : M.GLASS); for (const y of [a, b]) strip(S, 0.035, -l / 2, l / 2, y - 0.06, y + 0.06, 0x2b3033); if (l > 1.5) { const n = Math.round(l / 1.5); for (let i = 0; i <= n; i++) { const z = -l / 2 + (l * i) / n; strip(S, 0.03, z - 0.05, z + 0.05, a, b, 0x2b3033); } } strip(S, 0.015, -l / 2, l / 2, hi - 0.55, hi - 0.45, SEAM); }); p.frame(); }
}
/** Box of concrete that leans out of the wall, with a dark grille in its mouth. */
function hood(D: Shape, z: number, y: number) { const w = 1.95, h = 1.25, q = (x: number, a: number, b: number, t = 0): number[] => [x, y + a + t, z + b]; const I = [[-h, w], [-h, -w], [h, -w], [h, w]] as const; for (let i = 0; i < 4; i++) { const a = I[i], b = I[(i + 1) % 4]; D.quad(q(-4, a[0] * 0.8, a[1] * 0.9), q(-4, b[0] * 0.8, b[1] * 0.9), q(1.3, b[0], b[1], -0.5), q(1.3, a[0], a[1], -0.5), ROUGH, CUT, true); } D.quad(q(1.1, -h + 0.25, w - 0.3, -0.5), q(1.1, -h + 0.25, -w + 0.3, -0.5), q(1.25, h - 0.25, -w + 0.3, -0.5), q(1.25, h - 0.25, w - 0.3, -0.5), 0x2b2c2b, M.LOUVER); for (const s of [1, -1]) { D.quad(q(1.3, -h, s * w, -0.5), q(1.3, -h, s * (w - 0.3), -0.5), q(1.3, h, s * (w - 0.3), -0.5), q(1.3, h, s * w, -0.5), PALE, CUT, true); D.quad(q(1.3, s * h, w, -0.5), q(1.3, s * h, -w, -0.5), q(1.3, s * (h - 0.25), -w, -0.5), q(1.3, s * (h - 0.25), w, -0.5), PALE, CUT, true); } }
/** Toward Division Street: a flat roof over the drive, a plain cross of steel and the name. */
function entrance(p: Place) {
  p.frame(-30.6, 0, -0.6, Math.PI); const D = p.draw, g = p.under(-36, -0.6); D.box(3.4, g + 4.2, 0, 7.6, 0.7, 15, 0x4a4c4c); D.box(3.4, g + 3.82, 0, 7.2, 0.08, 14.4, 0xcfc8b8); for (const z of [-6.4, 6.4]) { D.box(6.4, g + 1.9, z, 0.6, 4.4, 0.6, 0x4a4c4c, 0, 'tb'); p.bump(6.1, 6.7, z - 0.3, z + 0.3, g - 0.2, g + 4); } for (const z of [-4, 0, 4]) D.box(3.6, g + 3.76, z, 0.8, 0.05, 0.8, 0xfff1cf, M.LAMP, 't');
  p.board(7.5, 0.5, (c, w, h) => { box(c, 0, 0, w, h, '#4a4c4c'); write(c, 'SAINT MARY OF NAZARETH HOSPITAL', w / 2, h / 2, w * 0.95, h * 0.62, '#f2efe6', { lit: true, weight: 700 }); }, 7.24, g + 4.2, 0, { on: true });
  D.box(7.9, g + 3.6, -10.5, 0.24, 7.4, 0.24, 0x5a3a34); D.box(7.9, g + 5.9, -10.5, 0.24, 0.24, 2.7, 0x5a3a34); p.bump(7.75, 8.05, -10.65, -10.35, g - 0.2, g + 7); p.frame();
}

const turned = (r: XZ[]) => { let a = 0; r.forEach((q, i) => { const n = r[(i + 1) % r.length]; a += q[0] * n[1] - n[0] * q[1]; }); return a < 0 ? r : [...r].reverse(); };
/** Two floors of the same concrete as the tower: rounded shafts with a grille at the top stand before the walls, pairs of dark windows between them. */
export function healthCenter(k: Kit) {
  const p = k.at(-2829, 2033, 0, 6.15), D = p.draw, R = turned(mine(p, CENTER)), T = turned(mine(p, PENT)), H = 8.7; walls(D, R, -2, H, PALE, CUT); walls(D, [...R].reverse(), H - 0.6, H, PALE, CUT); flat(D, R, H - 0.6, 0xa9a396, CUT); p.block(R, -0.8, H); walls(D, T, H - 0.7, 12.8, ROUGH, CUT); flat(D, T, 12.8, 0xa9a396, CUT); p.block(T, H, 12.8); p.box(-13, 14.2, -2, 6, 3, 10, 0x8d9195, M.LOUVER, 'b');
  each(p, R, (S, l) => { S.box(0.05, H - 0.15, 0, 0.3, 0.34, l + 0.1, PALE, CUT, 'k'); strip(S, 0.012, -l / 2, l / 2, 4.35, 4.45, SEAM); if (l < 6) { if (l > 2.6) for (const y of [1.3, 5.2]) window(S, 0, y, Math.min(2.2, l - 0.8)); return; }
    const n = Math.max(1, Math.round(l / 6.6)), s = l / n; for (let i = 0; i < n; i++) { const c = -l / 2 + s * (i + 0.5); for (const y of [1.3, 5.2]) for (const e of [1, -1]) window(S, c + e * 0.95 + s * 0.24, y, 1.5); shaft(S, c - s * 0.24, 2.7, 1.5, 2.3, 11.4, ROUGH, true); S.box(0.1, 4.4, c + s * 0.24, 0.2, 8.8, 0.24, PALE, CUT, 'kb'); } });
  p.frame();
}
const window = (S: Shape, z: number, y: number, w: number) => { strip(S, 0.02, z - w / 2, z + w / 2, y, y + 2.3, 0x24292d); strip(S, 0.03, z - w / 2 + 0.08, z + w / 2 - 0.08, y + 0.08, y + 1.75, 0x4a585f, M.WINDOW); strip(S, 0.035, z - 0.03, z + 0.03, y, y + 1.8, 0x24292d); };

/** One floor of red brick with pale stripes under low brown roofs, a gable over the door toward the cars. */
export function lowBrick(k: Kit) {
  const RED = 0x96493c, ROOF = 0x8b7d66, p = k.at(-2725, 2000, -0.0245, 7.0), D = p.draw, R = turned(mine(p, BRICKS)), H = 4.6; walls(D, R, -3.5, H, RED, M.BRICK); flat(D, R, H - 0.02, 0x9d978b, CUT); p.block(R, -3.5, H + 0.4);
  each(p, R, (S, l) => { for (const y of [0.9, 2.2, 3.5]) strip(S, 0.02, -l / 2, l / 2, y, y + 0.14, 0xd8c8b0, M.BRICK); S.box(0.3, H, 0, 0.9, 0.22, l + 0.9, 0xd9d0bd, 0, 'k'); S.quad([0.75, H + 0.1, l / 2 + 0.4], [0.75, H + 0.1, -l / 2 - 0.4], [-2.4, H + 1.3, -l / 2 + 1.8], [-2.4, H + 1.3, l / 2 - 1.8], ROOF, M.SHINGLE, true); if (l > 14) for (let i = 0; i < Math.floor(l / 5); i++) window(S, -l / 2 + 2.5 + i * 5, 1.1, 1.5); });
  const x = -25.6, z = -0.4; p.frame(x, 0, z, Math.PI); D.box(-1.5, 1.7, 0, 4, 10, 11, RED, M.BRICK, 'b'); for (const y of [0.9, 2.2, 3.5, 4.8]) strip(D, 0.52, -5.5, 5.5, y, y + 0.14, 0xd8c8b0, M.BRICK); p.bump(-3.5, 0.5, -5.5, 5.5, -1, 6.7); pitched(D, [1.1, 0], [-6, 0], 6.3, 6.6, 8.6, ROOF, M.SHINGLE, { hipA: 5, hipB: 5 }); for (const s of [1, -1]) { D.box(3, 0.3, s * 2.1, 0.5, 5.4, 0.5, RED, M.BRICK, 'b'); p.bump(2.75, 3.25, s * 2.1 - 0.25, s * 2.1 + 0.25, -1, 3); } pitched(D, [3.5, 0], [0.4, 0], 3, 3, 4.5, ROOF, M.SHINGLE, { wall: 0xe0d8c6 }); D.box(0.56, 1.1, 0, 0.1, 2.6, 2.4, 0x3a4044, 0, 'k'); for (const s of [0.55, -0.55]) strip(D, 0.62, s - 0.46, s + 0.46, 0.1, 2.2, 0x55646b, M.WINDOW);
  p.board(4.2, 0.55, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'CANCER INSTITUTE', w / 2, h / 2, w * 0.96, h * 0.8, '#f2efe6', { weight: 700, outline: '#5a2f28' }); }, 0.6, 5.6, 0, { on: true, cut: true }); p.frame();
}

/** Chimney of the boiler house between them. */
export function chimney(k: Kit) { const p = k.at(-2808.6, 1996.2, 0, 5.9), D = p.draw; D.cyl(0, 0, 0, 27, 1.35, 0.85, 14, 0xa9775a, M.BRICK); D.cyl(0, 0, 26.6, 27.4, 1.05, 1.0, 14, 0x8a6a56, M.BRICK); D.cyl(0, 0, 27.38, 27.42, 0.7, 0.7, 12, 0x201e1c); p.block(Array.from({ length: 8 }, (_, i): XZ => [Math.cos((i * Q) / 2) * 1.3, Math.sin((i * Q) / 2) * 1.3]), 0, 27); }
