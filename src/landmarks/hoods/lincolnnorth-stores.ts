import { M } from '../../game/art';
import { each, glaze, mine, volume } from '../exteriors/facade';
import { box, label, SANS, write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { inside } from './northcenter-shops';

const B = M.BRICK, CUT = M.CONCRETE;
/** Piers of split block along a wall `l` long, with a cap, for the long blind walls of the large stores. */
const ribs = (p: Place, l: number, step: number, h: number, wall: number, cap: number) => { const n = Math.max(1, Math.round(l / step)); for (let i = 0; i <= n; i++) { const z = -l / 2 + (l * i) / n; p.draw.box(0.16, h / 2 - 0.2, z, 0.34, h + 0.4, 0.9, wall, B, 'kbt'); p.draw.box(0.17, h + 0.06, z, 0.44, 0.16, 1.02, cap, CUT, 'k'); } };

/** The substation of the electric company on Clybourn Avenue, after the picture from the air of 2025, which shows the plan: a brick house with five coolers on its street side, and behind a high wall
 *  the open yard with rows of steel frames, bus bars and transformers. Its walls are a guess. */
export const HOUSE: XZ[] = [[-2210.6, -1241.8], [-2170, -1194.9], [-2145, -1215.7], [-2186.4, -1261.5]], YARD: XZ[] = [[-2170, -1194.9], [-2113.5, -1129.6], [-2093.5, -1148.4], [-2093.8, -1159.1], [-2145, -1215.7]];
export function substation(k: Kit) {
  const p = k.wall(-2210.6, -1241.8, -2113.5, -1129.6), D = p.draw, red = 0x8a5443, dark = 0x6d4236, stone = 0xbdb3a0, iron = 0x3b4043, zinc = 0x9aa09f, H = 9.8, W = 5.6, r = mine(p, HOUSE), y = mine(p, YARD);
  volume(p, r, -0.8, H, red, B, { parapet: 0.6, roof: 0xc9c5ba });
  each(p, r, (S, l, i) => { S.box(0.06, 0.5, 0, 0.24, 1.8, l + 0.1, stone, CUT, 'kb'); S.box(0.02, H, 0, 0.5, 0.24, l + 0.3, stone, CUT); if (i === 1) return; const n = Math.round(l / 6.9), u = l / n;
    for (let j = 0; j <= n; j++) S.box(0.14, H / 2, -l / 2 + u * j, 0.32, H, 0.9, red, B, 'kbt'); for (let j = 0; j < n; j++) { const z = -l / 2 + u * (j + 0.5), door = i === 0 && j === 4 || i === 3 && j === 1; S.box(0.05, 8.35, z, 0.14, 0.5, u - 0.9, dark, B, 'k');
      if (door) { S.box(0.06, 2.1, z, 0.1, 4.2, 3.6, 0x5d6b66, M.CORRUGATED, 'kb'); S.box(0.1, 4.4, z, 0.3, 0.4, 4.3, stone, CUT, 'k'); } else { S.box(0.04, 4.6, z, 0.06, 4.6, 2.4, 0x59605e, M.LOUVER, 'k'); S.box(0.1, 7.05, z, 0.24, 0.3, 3, stone, CUT, 'k'); S.box(0.1, 2.2, z, 0.26, 0.2, 2.8, stone, CUT, 'k'); } } });
  { const [z0, z1] = [r[1][1], r[0][1]]; for (let i = 0; i < 5; i++) { const z = z1 - 5.6 - ((z1 - z0 - 10) * i) / 4; D.box(-5.6, H + 0.75, z, 7, 1.5, 6.4, 0x8d7a66, M.LOUVER, 'b'); D.box(-5.6, H + 1.52, z, 4.6, 0.1, 3.8, 0x2c3134, M.MESH, 'b'); } }
  // The wall round the yard, its piers and caps, two warning signs and a gate of steel at its far end.
  for (let i = 0; i < 4; i++) p.wall(y[i][0], y[i][1], y[i + 1][0], y[i + 1][1], -0.8, W, 0.36, red, B);
  each(p, y, (S, l, i) => { if (i > 3) return; S.box(0, W + 0.08, 0, 0.6, 0.2, l + 0.4, stone, CUT); S.box(0.2, 0.5, 0, 0.1, 1.9, l, stone, CUT, 'kb'); S.box(0.22, W - 0.55, 0, 0.14, 0.7, l, dark, B, 'k'); const n = Math.max(1, Math.round(l / 7.2)); for (let j = 0; j <= n; j++) { const e = -l / 2 + (l * j) / n; S.box(0.32, W / 2 - 0.2, e, 0.4, W + 0.4, 1, dark, B, 'kbt'); S.box(0.34, W + 0.24, e, 0.56, 0.3, 1.2, stone, CUT, 'k'); if (j < n) { const c = e + l / n / 2; S.box(0.2, 2.9, c, 0.08, 2.4, l / n - 2.4, 0x7c4a3b, B, 'k'); S.box(0.24, 4.2, c, 0.12, 0.2, l / n - 2, stone, CUT, 'k'); } }
    if (i === 1) { S.box(0.22, 2.2, 0, 0.1, 4.4, 5.2, 0x4b5552, M.CORRUGATED, 'k'); S.box(0.29, 2.2, 0, 0.04, 4.4, 0.08, iron, 0, 'k'); }
    if (i < 3 && l > 12) p.board(0.9, 0.62, label('HIGH VOLTAGE', '#ffffff', '#a3282a', { font: SANS, weight: 700 }), 0.2, 1.9, i === 1 ? 5 : 1.6, { on: true }); });
  // Rows of steel frames across the yard, bars along it on brown insulators, a transformer in every other row.
  const z0 = y[1][1] + 6, z1 = y[0][1] - 5, N = 8, xs = [-4.5, -12.5, -20.5];
  for (let i = 0; i < N; i++) { const z = z0 + ((z1 - z0) * i) / (N - 1); for (const x of xs) D.box(x, 4.4, z, 0.3, 10.2, 0.3, zinc, M.STEEL, 'b'); for (const h of [8.7, 9.4]) D.box(-12.5, h, z, 16.6, 0.14, 0.2, zinc, M.STEEL, 'k'); for (let j = 0; j < 6; j++) { const x = -4.5 - j * (16 / 6); D.beam([x, j % 2 ? 9.4 : 8.7, z], [x - 16 / 6, j % 2 ? 8.7 : 9.4, z], 0.08, zinc, M.STEEL); }
    for (const x of [-6.5, -10.5, -14.5, -18.5]) D.cyl(x, z, 7.7, 8.65, 0.13, 0.13, 5, 0x6b4632, M.GLOSS, false);
    if (i % 2 && i < N - 1) for (const x of [-8.3, -16.7]) { const c = z + 3.4; p.box(x, 1.4, c, 2.6, 2.6, 3.4, 0x8a918f, M.STEEL); for (const s of [1, -1]) D.box(x + s * 1.7, 1.4, c, 0.7, 2, 2.8, 0x747b7a, M.LOUVER, 'b'); for (const e of [-1, 0, 1]) D.cyl(x, c + e, 2.7, 3.9, 0.16, 0.1, 6, 0x6b4632, M.GLOSS); D.cyl(x + 0.7, c - 1.3, 2.9, 3.5, 0.3, 0.3, 6, 0x8a918f, M.STEEL); } }
  for (const x of [-6.5, -10.5, -14.5, -18.5]) D.beam([x, 7.65, z0 - 2], [x, 7.65, z1 + 2], 0.09, 0xb9bdb9, M.METAL);
}

/** Costco on Clybourn Avenue. The plan with the long canopy at the north end and the red curb before it follows the picture from the air of 2025, the rest is a guess: split block in two shades. */
export function costco(k: Kit) {
  const tan = 0xb9ac97, dk = 0x8b7a68, red = 0x9c3a34;
  { const p = k.wall(-2220, -1046.1, -2220.9, -1085.6), D = p.draw, l = 39.5; D.box(0.2, 7.5, 0, 0.5, 2.2, l + 0.4, tan, CUT, 'k'); D.box(0.48, 6.55, 0, 0.06, 0.35, l + 0.4, red, 0, 'k'); D.box(0.02, 3.2, 0, 0.08, 6.4, l - 1, 0x2a2e31, 0, 'k');
    for (let i = 0; i <= 5; i++) D.box(0.22, 3.2, -l / 2 + 0.6 + ((l - 1.2) * i) / 5, 0.54, 6.4, 1.2, dk, B, 'kb'); for (let i = 0; i < 5; i++) { const z = -l / 2 + 0.6 + ((l - 1.2) * (i + 0.5)) / 5; if (i === 1 || i === 3) glaze(D, 0.08, 0.1, 4.6, z - 2.8, z + 2.8, 4, 2, { lit: 1 }); else D.box(0.1, 1.6, z, 0.1, 3.2, 5.4, 0x565b5e, M.CORRUGATED, 'k'); }
    p.board(11, 1.9, (c, w, h) => { box(c, 0, 0, w, h, '#b9ac97'); write(c, 'COSTCO', w / 2, h * 0.34, w * 0.8, h * 0.58, '#9c3a34', { font: SANS, weight: 800 }); write(c, 'WHOLESALE', w / 2, h * 0.82, w * 0.7, h * 0.26, '#39506e', { font: SANS, weight: 700 }); }, 0.47, 7.65, 9, { px: 48 }); D.box(0.02, 9, 9, 0.7, 1.2, 13, tan, CUT, 'k'); D.box(0.02, 9.65, 9, 0.9, 0.16, 13.2, dk, CUT);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = s * 12 + (i - 4) * 0.34 - 4; D.box(1.5, 0.75, z, 0.95, 0.5, 0.05, 0xb4babb, M.MESH, ''); D.box(1.5, 0.45, z, 0.9, 0.06, 0.3, 0x8f9698, 0); } p.block([[1, -20], [2, -20], [2, -14.4], [1, -14.4]], 0, 1); p.block([[1, 6.4], [2, 6.4], [2, 9.8], [1, 9.8]], 0, 1); }
  for (const [ax, az, bx, bz] of [[-2325.97, -1090.58, -2323.56, -951.13], [-2227.16, -969.87, -2228.38, -1046.49], [-2323.56, -951.13, -2271.08, -951.54]]) { const p = k.wall(ax, az, bx, bz), l = Math.hypot(bx - ax, bz - az); ribs(p, l, 9, 8.5, dk, tan); p.draw.box(0.06, 6.7, 0, 0.12, 0.35, l, red, 0, 'k'); p.draw.box(0.06, 0.7, 0, 0.2, 1.7, l, dk, B, 'kb'); }
}

/** Menards on Clybourn Avenue: green metal roof over the south entrance, as the picture from the air of 2025 shows it, and the silo beside the loading dock. */
export function menards(k: Kit) {
  const green = 0x2f6b52, wall = 0xb39f80; const p = k.wall(-2041.7, -1113.6, -1986.2, -1115), D = p.draw, l = 55.5, w = 23, z = l / 2 - w / 2 - 0.6;
  D.box(1.4, 3.8, z, 2.9, 0.5, w, 0xe4dfd2, CUT); D.quad([3, 4.05, z + w / 2], [3, 4.05, z - w / 2], [0, 7.6, z - w / 2], [0, 7.6, z + w / 2], green, M.CORRUGATED); for (const s of [1, -1]) { const e = z + (s * w) / 2, a = [3, 4.05, e], b = [0, 4.05, e], c = [0, 7.6, e]; if (s > 0) D.tri(b, a, c, wall); else D.tri(a, b, c, wall); }
  for (let i = 0; i <= 5; i++) { const e = z - w / 2 + 0.5 + ((w - 1) * i) / 5; D.box(2.6, 1.8, e, 0.5, 4, 0.5, wall, B, 'tb'); p.post(2.6, e, 0.3, -0.3, 3.8); } glaze(D, 0.05, 0.1, 3.4, z - 8, z + 8, 8, 2, { lit: 1 });
  p.board(9.5, 1.5, (c, W, h) => { box(c, 0, 0, W, h, '#b39f80'); write(c, 'MENARDS', W / 2, h / 2, W * 0.9, h * 0.8, '#1f5a41', { font: SANS, weight: 800 }); }, 0.42, 8.7, z, { px: 48 }); D.box(0.1, 8.6, z, 0.6, 2.4, 12, wall, CUT, 'k'); D.box(0.1, 9.85, z, 0.8, 0.16, 12.3, green, 0);
  { const q = k.at(-2066.8, -1174.6), S = q.draw; S.cyl(0, 0, -0.3, 9.4, 1.9, 1.9, 14, 0xd9d8d2, M.CORRUGATED, false); S.cyl(0, 0, 9.4, 10.6, 1.9, 0.4, 14, 0xc9c8c2, 0); q.post(0, 0, 1.95, -0.3, 10); }
  for (const [ax, az, bx, bz] of [[-2044.51, -1164.57, -2045.04, -1117.33], [-2002.7, -1114.6, -1986.2, -1115]]) { const q = k.wall(ax, az, bx, bz); ribs(q, Math.hypot(bx - ax, bz - az), 7.8, 8.4, wall, green); }
}

/** Jewel-Osco at Clybourn and Fullerton: the entrance pavilion of the map gets a gable of tan block, a glass front and its name; the long wall piers and awnings. */
export function jewel(k: Kit) {
  const tan = 0xc1b196, br = 0x8d5a45; const p = k.wall(-1975.75, -802.67, -1992.4, -816.3), D = p.draw;
  D.box(0.5, 4.4, 0, 1.6, 8.8, 13, tan, B, 'kb'); D.tri([1.3, 8.8, 6.9], [1.3, 8.8, -6.9], [1.3, 11, 0], tan, B); for (const s of [1, -1]) { const e = s * 6.9; if (s > 0) D.quad([1.5, 8.8, e], [1.5, 11.05, 0], [-3, 11.05, 0], [-3, 8.8, e], br, M.SHINGLE, true); else D.quad([1.5, 11.05, 0], [1.5, 8.8, e], [-3, 8.8, e], [-3, 11.05, 0], br, M.SHINGLE, true); }
  p.bump(0, 1.3, -6.5, 6.5, -0.3, 8.8); glaze(D, 1.32, 0.1, 4, -4.6, 4.6, 6, 2, { lit: 1 }); D.box(1.9, 4.3, 0, 1.4, 0.3, 10.4, 0x3a3f42, 0); p.board(8.4, 1.3, (c, w, h) => { box(c, 0, 0, w, h, '#c1b196'); write(c, 'JEWEL-OSCO', w / 2, h / 2, w * 0.94, h * 0.74, '#8e2f2b', { font: SANS, weight: 800 }); }, 1.34, 6.4, 0, { px: 48 });
  for (const [ax, az, bx, bz] of [[-2018.67, -852.05, -2036.85, -872.41], [-1992.4, -820, -2012.45, -844.89], [-1965.95, -785.49, -1978.7, -800]]) { const q = k.wall(ax, az, bx, bz), L = Math.hypot(bx - ax, bz - az); ribs(q, L, 6.4, 7.6, br, tan); const n = Math.round(L / 6.4), u = L / n; for (let i = 0; i < n; i++) { const z = -L / 2 + u * (i + 0.5); q.draw.box(0.06, 2.1, z, 0.08, 2.6, u - 1.6, 0x39434a, M.WINDOW, 'k'); { const c = z + u / 2 - 0.7, d = z - u / 2 + 0.7, T = q.thin, red = 0x7c2f2b; T.quad([0.1, 4.1, c], [1.1, 3.4, c], [1.1, 3.4, d], [0.1, 4.1, d], red, M.FABRIC); T.quad([1.1, 3.1, c], [1.1, 3.1, d], [1.1, 3.4, d], [1.1, 3.4, c], red, M.FABRIC); for (const e of [c, d]) T.quad([0.1, 3.1, e], [1.1, 3.1, e], [1.1, 3.4, e], [0.1, 4.1, e], red, M.FABRIC); } } }
}

/** Trader Joe's at Diversey and Orchard: the store under two open floors for cars. The permits of 2011 tell of its letters on the east side; cars stand on the roof in every picture from the air. */
export function traderJoes(k: Kit) {
  const white = 0xdedacf, cars = [0xb8bcbe, 0x2b2e31, 0x8d9296, 0x6e2f2c, 0x35475c, 0xe2e2de, 0x4d5254]; const p = k.at(309.4, -1380.9, 0.0166), D = p.draw, H = 9.5;
  for (let i = 0; i < 26; i++) { const s = i % 13, a = Math.floor(i / 13), x = a ? 5.2 : -13, z = 25 - s * 3.7; if ((i * 7) % 5 === 1 || a && z < -8 && z > -30 && x > 4 && s > 8) continue; const c = cars[(i * 5) % 7]; D.box(x, H + 0.75, z, 4.4, 0.7, 1.75, c, M.GLOSS, 'b'); D.box(x - 0.2, H + 1.3, z, 2.3, 0.5, 1.5, 0x24292c, M.GLASS, 'b'); for (const e of [-1.4, 1.4]) D.box(x + e, H + 0.42, z, 0.62, 0.6, 1.8, 0x1b1c1d); }
  for (const [x, z] of [[-4.5, 18], [-4.5, 2], [-4.5, -14]]) { D.cyl(x, z, H, H + 5.4, 0.08, 0.06, 6, 0x4b5052); D.box(x, H + 5.4, z, 1.6, 0.14, 0.4, 0x4b5052, M.LAMP); }
  const e = k.wall(326.66, -1352.88, 325.72, -1409.44), S = e.draw; S.box(0.3, 8.6, -22, 0.4, 2.2, 9, 0x7c3a33, 0, 'k'); e.board(8, 1.5, (c, w, h) => { box(c, 0, 0, w, h, '#7c3a33'); write(c, "TRADER JOE'S", w / 2, h / 2, w * 0.92, h * 0.62, '#f3ead6', { font: SANS, weight: 700 }); }, 0.52, 8.6, -22, { px: 48 });
  const n = k.wall(325.72, -1409.44, 292.02, -1408.89), N = n.draw; N.box(0.7, 4.05, -6, 1.4, 0.24, 9, 0x7c3a33); n.board(6.4, 0.9, (c, w, h) => { box(c, 0, 0, w, h, '#dedacf'); write(c, "TRADER JOE'S", w / 2, h / 2, w * 0.94, h * 0.74, '#8a2f2a', { font: SANS, weight: 700 }); }, 0.14, 4.85, -6, { px: 56 }); for (const z of [-16.4, -8.4, 0, 8.4, 16.4]) N.box(0.12, 4.8, z, 0.3, 9.6, 0.7, white, CUT, 'kb');
}

/** Storage on Clybourn Avenue, 2016: tall panes of dark glass between brick piers, a tower of glass on the corner and an upright sign, which the permit of 2016 describes. */
export function storage(k: Kit) {
  for (const [ax, az, bx, bz, main] of [[-2249.87, -1284.7, -2215.04, -1243.86, 1], [-2215.04, -1243.86, -2186.07, -1268.39, 0]]) { const p = k.wall(ax, az, bx, bz), D = p.draw, l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 6.6), u = l / n;
    for (let i = 0; i <= n; i++) D.box(0.16, 6, -l / 2 + u * i, 0.34, 12.4, 1.1, 0x7b5644, B, 'kbt'); D.box(0.12, 12, 0, 0.4, 0.7, l, 0x3d4144, 0, 'k'); D.box(0.1, 4.2, 0, 0.2, 0.4, l, 0xc9bfa9, CUT, 'k');
    for (let i = 0; i < n; i++) { const z = -l / 2 + u * (i + 0.5); if (main && i === 0 || !main && i === n - 1) { glaze(D, 0.2, 0.2, 11.4, z - u / 2 + 0.5, z + u / 2 - 0.5, 4, 7, { lit: 0.7 }); continue; } glaze(D, 0.05, 4.8, 11, z - 1.9, z + 1.9, 3, 4, { lit: 0.15 }); D.box(0.06, 2, z, 0.1, 3.6, 3.8, main ? 0x4c5154 : 0x9d5a3a, M.CORRUGATED, 'k'); }
    if (!main) { D.box(1, 7.4, l / 2 - 2, 1.2, 5.6, 0.4, 0x35536e, 0); for (const s of [0, Math.PI]) p.board(0.6, 5, (c, w, h) => { box(c, 0, 0, w, h, '#35536e'); 'STORAGE'.split('').forEach((t, i) => write(c, t, w / 2, h * ((i + 0.5) / 7), w * 0.8, h / 8, '#ffffff', { font: SANS, weight: 800 })); }, 1, 7.4, l / 2 - 2 + (s ? -0.22 : 0.22), { a: s ? Math.PI / 2 : -Math.PI / 2, px: 48 }); } }
}

/** Lincoln Common toward Fullerton Avenue, 2019: white tile, as the photographs of its other sides show, shops behind black frames. How this side is divided is a guess. */
export function commonNorth(k: Kit) {
  const p = k.wall(217.35, -598.72, 132.82, -596.28), D = p.draw, l = 84.5, n = 10, u = l / n, tile = 0xdfdcd2, ink = 0x2a2d2f; D.box(0.06, 6.35, 0, 0.14, 4.1, l, tile, M.TILE, 'k'); D.box(0.08, 8.5, 0, 0.34, 0.26, l + 0.2, ink, 0, 'k'); D.box(0.02, 2.1, 0, 0.06, 4.4, l, ink, 0, 'kb');
  for (let i = 0; i <= n; i++) D.box(0.12, 4.2, -l / 2 + u * i, 0.28, 8.5, 0.9, tile, M.TILE, 'kbt');
  for (let i = 0; i < n; i++) { const z = -l / 2 + u * (i + 0.5), w = u - 1.1; if (i === 4) { D.box(0.1, 2, z, 0.1, 3.9, w, 0x6a6f70, M.CORRUGATED, 'k'); } else { glaze(D, 0.07, 0.35, 4, z - w / 2, z + w / 2, 5, 1, { glass: 0x35424a, bar: ink, lit: 0.8, seed: i }); for (let j = 0; j < 5; j++) if ((i * 2 + j) % 6) { const e = w / 5, a = z - w / 2 + e * j; inside(p, (['clothes', 'cafe', 'shelves', 'plants', 'art'] as const)[(i * 3) % 5], 0.09, 0.42, 3.93, a + 0.06, a + e - 0.06, j % 3); } D.box(0.12, 1.3, z + w * 0.4, 0.08, 2.5, 1, 0x3c474c, M.WINDOW, 'kb'); if (i % 3 !== 1) D.box(0.6, 4.35, z, 1.1, 0.16, w, ink, 0, 'k'); } glaze(D, 0.15, 5.3, 7.5, z - w / 2 + 0.5, z + w / 2 - 0.5, 4, 1, { glass: 0x35424a, bar: ink, lit: 0.3, seed: i + 20 }); }
}
