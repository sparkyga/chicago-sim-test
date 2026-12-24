import { M } from '../../game/art';
import { glaze } from '../exteriors/facade';
import { write, type Kit, type Place } from '../exteriors/kit';
import { own } from '../exteriors/house';
import { strip } from '../exteriors/masonry';
import { bar, flat, roofed, walls, type XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';
import type { Shape } from '../../world/build/shape';
import { cornerTurret } from './parts';
import { B, CUT, G, wall } from './lakevieweast-kit';

/** Plain modern window, six triangles: frame, pane, one bar. */
function pane(D: Shape, x: number, y: number, z: number, w: number, h: number, frame: number, glass: number, lit: boolean) { strip(D, x + 0.02, z - w / 2 - 0.1, z + w / 2 + 0.1, y - 0.1, y + h + 0.1, frame); strip(D, x + 0.04, z - w / 2, z + w / 2, y, y + h, glass, lit ? M.WINDOW : G); strip(D, x + 0.055, z + w * 0.14, z + w * 0.2, y, y + h, frame); }

/** The medical offices at Halsted and Wellington, after photos: brown piers from the street to the attic, six floors of glass between them, flat cream arches
 *  over an open ground floor and once more under the attic with its row of small square windows. */
export function medicalOffices(k: Kit) {
  const RED = 0x8a584a, CREAM = 0xd8c7a0, top = 33;
  for (const [a, b, c, d, n] of [[59.19, -1849.76, 57.76, -1895.35, 8], [-16.23, -1828.91, 43.49, -1830.68, 10]]) {
    const p = k.wall(a, b, c, d), D = p.draw, l = Math.hypot(c - a, d - b), u = l / n; wall(D, 0.06, -l / 2, l / 2, -0.5, top, RED);
    strip(D, 0.1, -l / 2 + 0.6, l / 2 - 0.6, 0, 5.4, 0x2b2927); for (let i = 0; i < n; i++) if (rnd(i + n) > 0.45) strip(D, 0.12, -l / 2 + u * i + 1.2, -l / 2 + u * (i + 1) - 1.2, 0.3, 3.4, 0x3d4a50, M.WINDOW);
    glaze(D, 0.12, 8.6, 27.6, -l / 2 + 0.6, l / 2 - 0.6, n * 4, 12, { glass: 0x6d8796, bar: 0x2b2f33, lit: 0.3, seed: n, wide: 0.12 });
    D.box(0.2, 6.5, 0, 0.4, 1.9, l, CREAM, CUT, 'k'); D.box(0.22, 8.05, 0, 0.44, 1.2, l, RED, B, 'k'); D.box(0.2, 28.35, 0, 0.4, 1.5, l, CREAM, CUT, 'k'); D.box(0.12, 31, 0, 0.24, 3.8, l, RED, B, 'k'); D.box(0.25, 29.3, 0, 0.5, 0.26, l + 0.2, CREAM, 0, 'k'); D.box(0.3, top - 0.2, 0, 0.7, 0.5, l + 0.3, CREAM, CUT, 'k');
    for (let i = 0; i <= n; i++) { const z = -l / 2 + u * i; D.box(0.35, 13.8, z, 0.7, 28.6, 1.15, RED, B, 'kb'); D.box(0.4, 0.8, z, 0.95, 2.4, 1.35, 0xd9d3c4, CUT, 'k'); p.bump(0, 0.8, z - 0.65, z + 0.65, -0.3, 6); }
    for (let i = 0; i < n; i++) { const z = -l / 2 + u * (i + 0.5); for (const y of [5.75, 27.7]) for (let j = 0; j < 6; j++) { const q = (e: number) => [0.43, y + Math.sin((Math.PI * e) / 6) * 0.8, z - Math.cos((Math.PI * e) / 6) * (u / 2 - 0.7)], g = q(j), h = q(j + 1); D.quad([0.43, g[1] - 0.08, g[2]], [0.43, g[1] + 0.08, g[2]], [0.43, h[1] + 0.08, h[2]], [0.43, h[1] - 0.08, h[2]], 0x9a7b5c, 0, true); } for (const e of [-1.5, 0, 1.5]) pane(D, 0.24, 30.2, z + e, 0.95, 1.15, CREAM, 0x3b4750, rnd(i * 5 + e) > 0.6); }
  }
  // The rounded corner is glass from the third floor up.
  const R: XZ[] = [[43.49, -1830.68], [43.01, -1838.95], [47.92, -1840.11], [50.23, -1841.66], [51.82, -1843.37], [52.84, -1845.12], [53.52, -1846.84], [53.8, -1849.67], [59.19, -1849.76]]; for (let i = 0; i + 1 < R.length; i++) { const p = k.wall(...R[i], ...R[i + 1]), D = p.draw, l = Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]); wall(D, 0.05, -l / 2, l / 2, -0.5, top, i === 0 || i === 7 ? RED : CREAM, i === 0 || i === 7 ? B : CUT); if (i && i < 7) glaze(D, 0.1, 5.5, 31, -l / 2, l / 2, Math.max(1, Math.round(l / 1.4)), 16, { glass: 0x5f7a8a, bar: 0x2b2f33, seed: i, wide: 0.1 }); }
}

/** The outpatient building at Wellington and Sheffield, 2022, after photos: brick over a glass ground floor, tall slots of white perforated metal that shift
 *  from floor to floor, a glass box over the entrance, and toward Wellington Avenue slots in the colours of the rainbow. The survey still has the garage that stood here. */
const RAINBOW = [0xc23f3a, 0xe0752f, 0xf0c93a, 0x4fa05a, 0x3a7fc4, 0x7a4aa0];
export const OUTPATIENT: XZ[] = [[-323.05, -1895.93], [-321.08, -1818.52], [-283.82, -1819.05], [-285.89, -1888.77], [-289.08, -1889.09], [-289.28, -1896.6]];
export function outpatient(k: Kit) {
  const p = k.at(-303, -1857), D = p.draw, R = own(p, OUTPATIENT), H = 20, F = 4.3, BR = 0xb0967a; walls(D, R, F, H, BR, B); walls(D, R, -0.8, F, 0x4b5a60, G); flat(D, R, H - 0.4, 0xb3aea4); p.block(R, -0.8, H);
  const N = OUTPATIENT.length; for (let i = 0; i < N; i++) {
    const a = OUTPATIENT[i], b = OUTPATIENT[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 5) continue; const q = k.wall(...a, ...b, p.y), S = q.draw, west = i === 0;
    glaze(S, 0.06, 0.6, F - 0.2, -l / 2 + 0.3, l / 2 - 0.3, Math.round(l / 2.2), 2, { glass: 0x55707a, bar: 0xb9c0c2, seed: i, lit: 0.6 }); S.box(0.1, F, 0, 0.3, 0.5, l + 0.2, 0xe4e4df, CUT, 'k'); S.box(0.1, 0.25, 0, 0.3, 0.8, l + 0.1, 0xb9b4a8, CUT, 'k'); S.box(0.05, H - 0.1, 0, 0.3, 0.3, l + 0.1, 0xd9d9d4, 0, 'k');
    for (let f = 0; f < 4; f++) for (let j = 0; j < l / 2.9 - 1; j++) { const z = -l / 2 + 1.6 + j * 2.9 + rnd(f * 17 + j + i * 5) * 1.3, w = 0.8 + rnd(j * 3 + f) * 0.5, y = F + 0.4 + f * 3.85; if (west && z > l / 2 - 26 && f < 2) continue; const hue = i === 1 && z > l / 2 - 22 ? RAINBOW[Math.min(5, Math.floor((l / 2 - z) / 3.7))] : 0xe9eae6; S.box(0.09, y + 1.9, z, 0.18, 3.75, w * (hue === 0xe9eae6 ? 1 : 1.5), hue, 0, 'k'); if (hue !== 0xe9eae6) continue; strip(S, 0.2, z - w / 2 + 0.08, z + w / 2 - 0.08, y + 0.15, y + 3.65, 0xc3c8c8, M.MESH); }
    if (west) { const z = l / 2 - 13; S.box(0.7, F + 4, z, 1.4, 7, 25, 0x2f3a40, G, 'k'); glaze(S, 1.42, F + 0.7, F + 7.3, z - 12.4, z + 12.4, 12, 4, { glass: 0x4f6d7c, bar: 0x9aa4a8, seed: 9 }); S.box(1.8, F - 0.1, z, 3.6, 0.5, 25.4, 0xe4e4df, CUT, 'k'); for (const u of [-8, 0, 8]) q.box(3.2, F / 2 - 0.2, z + u, 0.35, F, 0.35, 0xc9cccb, 0, 'b'); S.box(3.65, F - 0.1, z, 0.06, 0.36, 9, 0x2f6fae, M.SIGN, 'k'); q.board(8.6, 0.32, (c, W, h) => { c.fillStyle = '#2f6fae'; c.fillRect(0, 0, W, h); write(c, 'OUTPATIENT CENTER   WELLINGTON', W / 2, h / 2, W * 0.94, h * 0.7, '#ffffff', { lit: true }); }, 3.7, F - 0.1, z, { px: 60 }); }
  }
}

/** Panorama at Clark and Aldine, after photos: an even grid of square windows in brown brick, round at the sharp corner. */
export function panorama(k: Kit) {
  const R: XZ[] = [[-248.53, -2427.55], [-202.56, -2428.64], [-199.93, -2429.04], [-199.66, -2430.08], [-200.02, -2431.21], [-226.45, -2478.34], [-265.28, -2454.96]], BR = 0x7b5e56, H = 26.4;
  for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = k.wall(...a, ...b, 8.32), D = p.draw, n = Math.max(1, Math.round(l / 3)), u = l / n; if (i < 1 || i === 4 || i > 5) wall(D, 0.06, -l / 2, l / 2, -0.6, H, BR); else continue;
    for (let f = 0; f < 7; f++) for (let j = 0; j < n; j++) pane(D, 0.07, 4.9 + f * 3.05, -l / 2 + u * (j + 0.5), Math.min(2, u * 0.68), 2.1, 0x23262a, 0x55707c, rnd(f * 13 + j * 7 + i) > 0.6); D.box(0.08, H, 0, 0.3, 0.3, l + 0.1, 0x5a3f38, 0, 'k');
    if (i < 5) { for (let j = 0; j < n; j++) if (j % 4 !== 3) { const z = -l / 2 + u * (j + 0.5); pane(D, 0.07, 0.35, z, u * 0.8, 3.1, 0x1d1f22, 0x3f4d55, true); } for (let j = 0; j < n; j += 6) { const z = -l / 2 + u * (j + 0.5); strip(D, 0.13, z - 0.95, z + 0.95, 0, 2.6, 0x1d1f22); strip(D, 0.15, z - 0.8, z - 0.05, 0.1, 2.5, 0x5f7a86, M.WINDOW); strip(D, 0.15, z + 0.05, z + 0.8, 0.1, 2.5, 0x5f7a86, M.WINDOW); D.box(0.6, 3.6, z, 1.2, 0.16, 3, 0x23262a, 0, 'k'); } }
  }
  const p = k.at(-203.4, -2431.6, 0.36, 8.32), D = p.draw, r = 3.3, n = 9, y1 = H + 0.1; D.cyl(0, 0, -0.6, y1, r, r, n * 2, BR, B); p.block(Array.from({ length: 10 }, (_, i) => [Math.cos(-i * 0.628) * r, Math.sin(-i * 0.628) * r]), -0.6, y1); for (let f = -1; f < 7; f++) for (let j = -2; j <= 2; j++) { const a = j * 0.698; p.frame(Math.cos(a) * r * 0.985, 0, -Math.sin(a) * r * 0.985, a); pane(D, 0.07, f < 0 ? 0.35 : 4.9 + f * 3.05, 0, 1.55, f < 0 ? 3.1 : 2.1, 0x23262a, 0x55707c, rnd(f * 5 + j) > 0.5); } p.frame();
}

/** Sheffield's at Sheffield and School, after photos: a round bay of painted metal on the corner over a skirt of cream shingles, and the dark tavern under it. */
export function sheffields(k: Kit) {
  const c = k.at(-355.3, -2404.1, Math.PI / 4); cornerTurret(c, { r: 1.75, y0: 4.6, y1: 12.6, floors: 2, top: 'flat', rise: 0.8, wall: 0x4a3f48, code: 0, trim: 0xc9ad72, roof: 0x4a3f48, finial: 'none' }); const D = c.draw; D.cyl(0, 0, 3.6, 4.7, 0.35, 1.7, 12, 0xd8c48e, M.SHINGLE); D.cyl(0, 0, 12.6, 13.3, 1.95, 1.95, 14, 0x3f363e);
  for (const [a, b, d, e] of [[-355.09, -2396.9, -355.16, -2402.48], [-357.28, -2404.18, -363.37, -2404.54]]) tavern(k.wall(a, b, d, e), Math.hypot(d - a, e - b));
}
function tavern(p: Place, l: number) { const D = p.draw; wall(D, 0.06, -l / 2, l / 2, -0.4, 3.9, 0x2c262b, 0); strip(D, 0.09, -l / 2 + 0.7, l / 2 - 0.9, 0.9, 2.9, 0x46504f, M.WINDOW); for (const y of [0.9, 2.9]) D.box(0.1, y, -0.1, 0.12, 0.1, l - 1.5, 0x5a4a3a, 0, 'k'); D.box(0.16, 3.85, 0, 0.34, 0.26, l + 0.1, 0x4a3f48, 0, 'k'); p.board(Math.min(3.6, l - 1.6), 0.5, (c, W, H) => { c.fillStyle = '#2c262b'; c.fillRect(0, 0, W, H); write(c, "SHEFFIELD'S", W / 2, H / 2, W * 0.9, H * 0.72, '#e3cf9a', { lit: true }); }, 0.1, 3.4, 0, { px: 80 }); }

/** Bernard Zell Anshe Emet Day School, after photos from Broadway: a wing of dark brick with a grey metal floor on top, a tall plain box of tan brick with a few
 *  slots, glass between the two, and the long brick wall with its piers round the lot. */
export function zell(k: Kit) {
  const DK = 0x7a4f40, TAN = 0xa98a6c, ZINC = 0x4b4f54;
  for (const [a, b, c, d] of [[120.94, -3435.93, 96.69, -3424.57], [96.69, -3424.57, 101.5, -3414.32]]) {
    const p = k.wall(a, b, c, d), D = p.draw, l = Math.hypot(c - a, d - b), n = Math.round(l / 4.2); wall(D, 0.06, -l / 2, l / 2, -0.4, 12.6, DK); wall(D, 0.09, -l / 2, l / 2, 12.6, 16.3, ZINC, M.CORRUGATED); D.box(0.15, 12.6, 0, 0.3, 0.2, l + 0.1, 0x2b2e31, 0, 'k'); D.box(0.12, 16.2, 0, 0.3, 0.24, l + 0.1, 0x2b2e31, 0, 'k');
    for (let f = 0; f < 4; f++) for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; pane(D, f > 2 ? 0.1 : 0.07, 1 + f * 3.9, z, 2.7, f > 2 ? 2 : 1.9, 0x1f2225, 0x4d626c, rnd(f * 7 + j) > 0.5); } for (const y of [4.4, 8.3]) D.box(0.09, y, 0, 0.1, 0.24, l, 0x6a4336, 0, 'k');
    if (l > 20) p.board(9, 0.62, (c2, W, H) => { c2.fillStyle = '#7a4f40'; c2.fillRect(0, 0, W, H); write(c2, 'BERNARD ZELL ANSHE EMET DAY SCHOOL', W / 2, H / 2, W * 0.97, H * 0.6, '#d9d5c8', { weight: 700 }); }, 0.12, 12, -l / 2 + 6, { px: 60 });
  }
  for (const [a, b, c, d] of [[98.51, -3401.83, 106.41, -3383.02], [106.41, -3383.02, 141.67, -3399.05], [110.22, -3407.11, 98.51, -3401.83]]) { const p = k.wall(a, b, c, d), D = p.draw, l = Math.hypot(c - a, d - b); wall(D, 0.06, -l / 2, l / 2, -0.4, 16.3, TAN); D.box(0.12, 16.2, 0, 0.3, 0.24, l + 0.1, 0x3a3d40, 0, 'k'); for (const y of [5.2, 10.4]) D.box(0.075, y, 0, 0.04, 0.05, l, 0x7d6550, 0, 'k'); const m = Math.floor(l / 7); for (let j = 0; j < m; j++) pane(D, 0.07, j % 2 ? 1 : 4.6, -l / 2 + (l * (j + 0.8)) / m, 0.7, j % 2 ? 3.2 : 6.8, 0x1f2225, 0x55707c, j % 2 > 0); }
  { const p = k.wall(105.8, -3416.14, 110.22, -3407.11), l = 10.05; glaze(p.draw, 0.1, 0.3, 16, -l / 2, l / 2, 5, 8, { glass: 0x5d7a88, bar: 0x2b2e31, seed: 3, lit: 0.6 }); }
  // The wall round the lot; cars and people go in on Broadway and from Grace Street.
  for (const [a, b, gates] of [[[75.4, -3393.9], [48.6, -3456.2], [9.5]], [[48.6, -3456.2], [85, -3469.4], [36]]] as [XZ, XZ, number[]][]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 3.6), at = (s: number): XZ => [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l];
    for (let i = 0; i < n; i++) { const s0 = (l * i) / n, s1 = (l * (i + 1)) / n; if (gates.some((g) => s1 > g - 2.6 && s0 < g + 2.6)) continue; const p = k.wall(...at(s0), ...at(s1)), D = p.draw, w = s1 - s0; p.box(0, 0.95, 0, 0.3, 2.3, w - 0.5, 0xb8917a, B, 'b'); D.box(0, 2.14, 0, 0.42, 0.1, w - 0.45, 0xb9ad98, CUT); p.box(0, 1.05, w / 2, 0.44, 2.5, 0.5, 0x4a3a34, B, 'b'); }
  }
}
/** The hall on Grace Street that Faith Tabernacle used: blind windows under flat arches in cream panels, between piers of brown brick. */
export function graceHall(k: Kit) {
  const p = k.wall(-18.22, -3452.8, -75.09, -3451.26), D = p.draw, l = 56.9, n = 8, u = l / n, BR = 0x94705a, CR = 0xd2bf9a; wall(D, 0.06, -l / 2, l / 2, -0.4, 7.4, BR); D.box(0.14, 7.35, 0, 0.36, 0.24, l + 0.1, CR, CUT, 'k'); D.box(0.1, 0.65, 0, 0.16, 1.7, l, 0x6a5044, B, 'k');
  for (let i = 0; i < n; i++) { const z = -l / 2 + u * (i + 0.5), w = u / 2 - 0.55, m = i % 2 ? 2 : 3; strip(D, 0.09, z - w, z + w, 1.55, 5.2, CR, CUT); for (let j = 0; j < 6; j++) { const q = (e: number) => [0.09, 5.2 + Math.sin((Math.PI * e) / 6) * 0.55, z - Math.cos((Math.PI * e) / 6) * w], a = q(j), b = q(j + 1); D.quad([0.09, 5.2, b[2]], [0.09, 5.2, a[2]], a, b, CR, CUT, true); } for (let j = 0; j < m; j++) strip(D, 0.12, z - w + 0.5 + ((2 * w - 1) * (j + 0.14)) / m, z - w + 0.5 + ((2 * w - 1) * (j + 0.86)) / m, 2.1, 5, 0xad8560, B); D.box(0.14, 5.3, z - u / 2, 0.24, 0.26, 1.2, CR, 0, 'k'); D.box(0.12, 3.6, z - u / 2, 0.24, 3.4, 0.95, BR, B, 'k'); }
}
/** Center for Advanced Care, after photos from the lawn on Barry Avenue: a curved pavilion of glass before a long wall of brown brick. */
export function advancedCare(k: Kit) {
  const R: XZ[] = [[-154.12, -1997.09], [-159.83, -1997.81], [-164.74, -1997.46], [-171.01, -1996.26], [-174.56, -1996.02], [-179.21, -1996.94]]; const H = 6.6;
  for (let i = 0; i + 1 < R.length; i++) { const p = k.wall(...R[i], ...R[i + 1]), D = p.draw, l = Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]); wall(D, 0.06, -l / 2, l / 2, -0.4, H, 0x5d6b70, G); glaze(D, 0.1, 0.3, H - 0.3, -l / 2, l / 2, Math.max(2, Math.round(l / 1.5)), 5, { glass: 0x6f93a6, bar: 0xd3d8da, seed: i + 4, lit: 0.6 }); D.box(0.35, H, 0, 0.9, 0.24, l + 0.4, 0xd9dcdc, 0, 'k'); D.box(0.1, 0.15, 0, 0.3, 0.6, l + 0.1, 0xb9b4a8, CUT, 'k'); }
  const p = k.wall(-137.69, -1982.87, -151, -1982.4), D = p.draw; for (let j = 0; j < 5; j++) pane(D, 0.07, 7.4, -5.2 + j * 2.6, 0.8, 3.6, 0xd3d8da, 0x55707c, j % 2 > 0);
}

/** The pancake house between Broadway and Halsted, after photos: one steep roof the whole length of the lot, a second one across it, boards in the gables. */
export const PANCAKES: XZ[] = [[-10.97, -3452.32], [-10.8, -3444.88], [0.98, -3445.14], [1.01, -3443.5], [13.4, -3443.79], [13.36, -3445.69], [20.4, -3445.85], [20.23, -3453.03]];
export function pancakes(k: Kit) {
  const p = k.at(4.7, -3449.1, 0.013), D = p.draw, BLUE = 0x4b8fc0, REDW = 0xa8392c, WOOD = 0x7a4a30, GREY = 0xb4b6b8, R = own(p, PANCAKES); walls(D, R, -0.6, 2.7, GREY, CUT); p.block(R, -0.6, 2.7);
  R.forEach((a, i) => { const b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) return; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); D.box(0.12, 0.25, 0, 0.26, 1.2, l + 0.1, 0x9a7f6c, M.ROCK, 'kb'); const n = Math.max(1, Math.round(l / 2.6)); for (let j = 0; j < n; j++) pane(D, 0.05, 1.1, -l / 2 + (l * (j + 0.5)) / n, 1.7, 1.15, 0x26282a, 0x4a5a62, true); }); p.frame();
  roofed(p, [-15.6, 0], [15.4, 0], 3.7, 2.65, 9.4, BLUE, M.SHINGLE, { wall: WOOD, wallCode: M.BOARDS, over: 0.45 }); roofed(p, [2.2, 6.1], [2.2, -0.5], 3.4, 2.65, 7.9, BLUE, M.SHINGLE, { wall: WOOD, wallCode: M.BOARDS, over: 0.4 });
  for (const x of [15.85, -16.05]) for (const s of [1, -1]) bar(D, [x, 1.9, s * 4.15], [x, 9.55, 0], 0.32, REDW); for (const s of [1, -1]) bar(D, [2.2 + s * 3.8, 2.05, 6.5], [2.2, 8.05, 6.5], 0.3, REDW);
  D.box(6.9, 1.1, 5.52, 1.5, 2.4, 0.1, 0x24282a, G, 'b'); p.board(3, 0.8, (c, W, H) => { c.fillStyle = '#a8392c'; c.fillRect(0, 0, W, H); write(c, 'PANCAKES', W / 2, H / 2, W * 0.88, H * 0.6, '#fff6e2', { lit: true }); }, 2.2, 4, 6.2, { a: -Math.PI / 2, px: 64 }); p.board(3, 0.8, (c, W, H) => { c.fillStyle = '#a8392c'; c.fillRect(0, 0, W, H); write(c, 'PANCAKES', W / 2, H / 2, W * 0.88, H * 0.6, '#fff6e2', { lit: true }); }, 15.55, 4.2, 0, { px: 64 });
}

/** Parking deck at 808 W Addison, after street photos: three decks behind brick, and at both ends a block of pale stone that stands up over them. */
export function deck808(k: Kit) {
  const p = k.wall(-47.6, -3044.4, -9.6, -3044.9), D = p.draw, ST = 0xc9c6bf, l = 38; for (const s of [1, -1]) { p.box(-1.9, 6, s * (l / 2 - 2.6), 5, 13.4, 5.2, ST, CUT, 'b'); D.box(-1.9, 12.75, s * (l / 2 - 2.6), 5.15, 0.14, 5.35, 0xaaa7a0, CUT); }
  for (const y of [0.2, 3.5, 6.8]) { D.box(0.12, y + 0.55, 0, 0.3, 1.15, l - 10.4, 0xa0533f, B, 'k'); D.box(0.16, y + 1.18, 0, 0.36, 0.12, l - 10.4, ST, 0, 'k'); for (let j = 0; j <= 6; j++) D.box(0.14, y + 2.1, (j / 6 - 0.5) * (l - 10.8), 0.3, 2, 0.5, 0xa0533f, B, 'k'); }
}
