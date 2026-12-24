import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { railing, type Kit, type Place } from '../exteriors/kit';
import { pitched, type XZ } from '../exteriors/roofs';
import { house, plain, rnd, sash, words } from '../exteriors/townhouses';

/** Lincoln Park High School on Orchard Street, opened in 1900 as Robert A. Waller High School, after photos: a stone foot, two floors of red brick between tall
 *  pilasters, a stone entablature, an attic with pairs of windows, small stone crests along the roof; four fluted columns before the middle, gables on the ends. */
const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, RED = 0xc4603f, LIME = 0xd6cbb0, PALE = 0xc9bea2, SASH = 0xe4dcc6, FOOT = 3.1, F1 = 4.1, F2 = 8, ENT = 11.3, ATTIC = 13, TOP = 16.6, H = 17.4;
export const WALLER: XZ[] = [[330.64, 104.62], [330.78, 112.66], [333.13, 112.63], [333.53, 136.89], [332.73, 136.9], [332.93, 148.93], [334.74, 148.91], [335.13, 172.2], [332.4, 172.24], [332.53, 180.28], [357.59, 179.86], [357.7, 186.48], [367.41, 186.31], [366.92, 157.49], [350.19, 157.77], [350.13, 154.21], [353.86, 154.15], [353.6, 139.2], [351.38, 139.23], [351.24, 131.41], [346.62, 131.48], [346.52, 126.17], [366.34, 125.85], [365.87, 97.73], [342.03, 98.12], [342.13, 104.43]];
const skin = (S: Shape, l: number, lo: number, hi: number, c: number, m: number, x = 0) => S.quad([x, lo, l / 2], [x, lo, -l / 2], [x, hi, -l / 2], [x, hi, l / 2], c, m);
/** A long flat strip on a wall that stands `d` out. */
const strip = (S: Shape, l: number, y: number, h: number, d: number, c = LIME, x = 0) => S.box(x + d / 2, y + h / 2, 0, d, h, l + d * 1.4, c, CUT, 'k');

/** Pilaster with a small scroll on each side of its head. */
function pilaster(S: Shape, z: number, w = 0.78) {
  S.box(0.13, (FOOT + ENT) / 2, z, 0.26, ENT - FOOT, w, PALE, B, 'ktb'); S.box(0.17, FOOT + 0.2, z, 0.34, 0.4, w + 0.18, LIME, CUT, 'k'); S.box(0.18, ENT - 0.22, z, 0.36, 0.44, w + 0.1, LIME, CUT, 'k');
  for (const s of [1, -1]) S.disc(0.38, ENT - 0.24, z + s * (w / 2 + 0.02), 0.2, 8, 0xe0d5b8, CUT);
}
/** One bay: two windows on each floor and a pair in the attic between panels of brick. */
function bay(S: Shape, z: number, w: number, near: boolean, seed: number) {
  const u = Math.min(0.98, w * 0.21), v = Math.min(1.3, w * 0.29);
  for (const s of [1, -1]) {
    for (const [y, h] of [[F1, 2.6], [F2, 2.6]]) near ? sash(S, y, z + s * u, v, h, seed + y + s, { trim: LIME, frame: SASH, head: 0 }) : plain(S, y, z + s * u, v, h, rnd(seed + y + s) > 0.5);
    near ? sash(S, ATTIC + 0.65, z + s * u * 0.86, v * 0.88, 2.1, seed + s * 3, { trim: LIME, frame: SASH, head: 0, sill: false }) : plain(S, ATTIC + 0.65, z + s * u * 0.86, v * 0.88, 2.1, rnd(seed + s) > 0.5);
    if (near) S.box(0.11, F2 + 2.92, z + s * u, 0.22, 0.52, 0.3, LIME, CUT, 'k');
    S.quad([0.04, ATTIC + 0.5, z + s * w / 2 + 0.42], [0.04, ATTIC + 0.5, z + s * w / 2 - 0.42], [0.04, ATTIC + 2.95, z + s * w / 2 - 0.42], [0.04, ATTIC + 2.95, z + s * w / 2 + 0.42], RED, B);
  }
  if (near) { S.quad([0.02, 0.9, z + 0.55], [0.02, 0.9, z - 0.55], [0.02, 2.3, z - 0.55], [0.02, 2.3, z + 0.55], 0x2f3a40, M.GLASS); S.box(0.06, 2.4, z, 0.12, 0.2, 1.5, 0xe0d5b8, CUT, 'k'); }
}
/** Stone foot, brick, entablature, attic and cornice of one wall. */
function layers(S: Shape, l: number, crest: boolean) {
  skin(S, l, -1, FOOT, LIME, ST, 0.02); skin(S, l, FOOT, ENT, RED, B); skin(S, l, ENT, H, LIME, CUT);
  strip(S, l, FOOT - 0.28, 0.32, 0.2); for (const y of [F1 - 0.24, F2 - 0.24]) strip(S, l, y, 0.2, 0.09);
  strip(S, l, ENT, 0.75, 0.14); strip(S, l, ENT + 0.75, 0.3, 0.24, 0x9c9076); strip(S, l, ENT + 1.05, 0.34, 0.62); strip(S, l, ATTIC + 2.95, 0.3, 0.12); strip(S, l, TOP - 0.3, 0.3, 0.3, 0x9c9076); strip(S, l, TOP, 0.5, 0.6);
  if (crest) { const n = Math.max(1, Math.round(l / 1.6)); for (let i = 0; i < n; i++) { const z = -l / 2 + (l * (i + 0.5)) / n; S.box(0.28, H + 0.14, z, 0.3, 0.5, i % 2 ? 0.34 : 0.62, LIME, CUT, 'b'); if (!(i % 2)) S.box(0.28, H + 0.48, z, 0.24, 0.22, 0.3, LIME, CUT, 'b'); } }
}
function plainWall(S: Shape, l: number, i: number, near: boolean) {
  layers(S, l, near); if (l < 2.6) return;
  const n = Math.max(1, Math.round(l / 4.8)), w = l / n;
  for (let j = 0; j < n; j++) { const z = -l / 2 + w * (j + 0.5); bay(S, z, w, near, i * 11 + j * 3); if (near && j) pilaster(S, z - w / 2); }
}
/** The ends of the front: a gable with a stone field over the same three floors. */
function pavilion(S: Shape, l: number, i: number) {
  layers(S, l, false); bay(S, 0, l * 0.62, true, i * 7); for (const s of [1, -1]) S.box(0.06, (ATTIC + TOP) / 2 - 0.15, s * (l / 2 - 0.55), 0.12, TOP - ATTIC - 0.3, 0.9, RED, B, 'k');
  pitched(S, [0.55, 0], [-5, 0], l / 2 + 0.5, H - 0.32, H + 1.75, 0x8d8a80, CUT, { wall: LIME, over: 0.15 }); pitched(S, [0.62, 0], [0.5, 0], l / 2 - 0.6, H - 0.02, H + 1.36, 0xb8ac8e, CUT);
  S.disc(0.66, H + 0.5, 0, 0.36, 12, 0x9c9076, CUT);
}
/** Columns two floors high, the name over them, a brick attic with a crest and the year. */
function portico(S: Shape, l: number, p: Place) {
  const D = 2.5, zs = [-4.4, -1.47, 1.47, 4.4], X = 1.75;
  skin(S, l, -1, H, RED, B); strip(S, l, 0, FOOT, 0.05);
  for (const z of [-2.94, 0, 2.94]) { win(S, 0.02, 0.95, z, 1.7, 2.9, { cols: 2, rows: 3, frame: 0x5a3a28, sill: false, surround: 0.16, trim: LIME, lit: !z }); for (const y of [5, F2 + 0.2]) sash(S, y, z, 1.7, 2.4, z + y, { trim: LIME, frame: SASH, cols: 2 }); }
  for (const z of zs) {
    S.box(X, 0.55, z, 1.5, 1.1, 1.5, LIME, CUT, 'b'); S.cyl(X, z, 1.1, 1.42, 0.74, 0.66, 14, LIME, CUT, false); S.cyl(X, z, 1.42, ENT - 0.5, 0.6, 0.5, 14, 0xc6ba9c, CUT, false);
    // Flutes are dark strips: they read from the street, and cost two triangles each.
    for (let f = 0; f < 9; f++) { const a = -Math.PI / 2 + (Math.PI * (f + 0.5)) / 9, c = Math.cos(a), s = Math.sin(a), q = (r: number, y: number, e: number) => [X + c * r - s * e, y, z + s * r + c * e]; S.quad(q(0.612, 1.6, 0.045), q(0.612, 1.6, -0.045), q(0.512, ENT - 0.7, -0.045), q(0.512, ENT - 0.7, 0.045), 0x9b9076); }
    S.box(X, ENT - 0.1, z, 1.3, 0.2, 1.3, LIME, CUT); for (const s of [1, -1]) { S.disc(X + 0.6, ENT - 0.38, z + s * 0.48, 0.27, 10, 0xe0d5b8, CUT); S.box(X, ENT - 0.38, z + s * 0.48, 1.16, 0.4, 0.4, LIME, CUT); } S.box(X, ENT - 0.38, z, 1.1, 0.3, 0.8, LIME, CUT);
    p.bump(X - 0.7, X + 0.7, z - 0.7, z + 0.7, 0, ENT);
  }
  for (const s of [1, -1]) S.box(0.2, ENT / 2, s * (l / 2 - 0.45), 0.4, ENT, 0.9, PALE, B, 'kb');
  S.box(D / 2, ENT + 0.55, 0, D, 1.1, l, LIME, CUT, 'k'); S.box(D / 2 + 0.15, ENT + 1.2, 0, D + 0.3, 0.22, l + 0.6, 0x9c9076, CUT, 'k'); S.box(D / 2 + 0.3, ENT + 1.5, 0, D + 0.6, 0.38, l + 1.2, LIME, CUT, 'k'); words(p, 'LINCOLN PARK HIGH SCHOOL', D + 0.03, ENT + 0.55, 0, 9.4, 0.66, '#2c4488', '#d6cbb0', { weight: 700 });
  S.box(D / 2 - 0.2, (ATTIC + TOP) / 2, 0, D - 0.4, TOP - ATTIC, l - 0.2, RED, B, 'kb'); for (let j = 0; j < 4; j++) { const z = zs[j]; win(S, D - 0.4, ATTIC + 0.6, z, 1.5, 2.2, { cols: 2, rows: 2, frame: SASH, trim: LIME, surround: 0.14, lit: j === 1 }); }
  for (const z of [-2.94, 0, 2.94, -l / 2 + 0.5, l / 2 - 0.5]) S.box(D - 0.34, ATTIC + 1.7, z, 0.14, 3.2, 0.42, LIME, CUT, 'k');
  S.box(D / 2, TOP + 0.05, 0, D + 0.4, 0.5, l + 0.8, LIME, CUT, 'k'); S.box(D / 2 - 0.2, TOP + 0.95, 0, D - 0.3, 1.3, l, LIME, CUT, 'b'); S.box(D / 2 - 0.2, TOP + 1.75, 0, D, 0.3, l + 0.3, 0xe0d5b8, CUT); S.box(D / 2, TOP + 2.3, 0, 1.2, 0.9, 3, LIME, CUT, 'b'); words(p, '1900', D - 0.32, TOP + 0.98, 0, 2.2, 0.66, '#6f654e', '#d8ccb0', { weight: 700 });
  S.cyl(D / 2, 0, TOP + 2.75, TOP + 3, 0.6, 0.75, 12, LIME, CUT); S.ball(D / 2, TOP + 3.05, 0, 0.62, 0.46, 0.62, 10, LIME, CUT, 0); for (const s of [1, -1]) for (const [z, h] of [[l / 2 - 0.4, 1.3], [l / 2 - 2.6, 0.7], [l / 2 - 4.3, 0.6]]) S.box(D / 2 + 0.6, TOP + 1.9 + h / 2, s * z, 0.6, h, 0.62, LIME, CUT, 'b');
  // The landing with its steps to the walk.
  S.box(D / 2 + 0.1, 0.4, 0, D + 0.2, 1.05, l - 0.6, LIME, CUT, 'kb'); p.bump(0, D + 0.2, -l / 2 + 0.3, l / 2 - 0.3, -0.5, 0.92); for (let j = 0; j < 4; j++) { const h = 0.92 - (j + 1) * 0.184; S.box(D + 0.36 + j * 0.32, h / 2 - 0.1, 0, 0.32, h + 0.2, l - 0.6, LIME, CUT, 'kb'); p.bump(D + 0.2 + j * 0.32, D + 0.52 + j * 0.32, -l / 2 + 0.3, l / 2 - 0.3, -0.5, h); }
}
export function waller(k: Kit) {
  const { p } = house(k, { ring: WALLER, y: 6.12, h: H, wall: RED, side: RED, to: [[-1, 0], [1, 0], [0, 1], [0, -1]], parapet: 0.9, coping: LIME, roof: 0x8d8a80 }, (S, l, i, q) => {
    if (i === 4) portico(S, l, q); else if (i === 0 || i === 8) pavilion(S, l, i); else if (i === 23) { // its western half stands against the wing from the next century: plain there
      skin(S, l, -1, H, RED, B); const [u, , v] = q.local((365.87 + 353.7) / 2, 0, 97.83); q.frame(u, 0, v, Math.PI / 2); plainWall(S, 12.1, i, false);
    } else plainWall(S, l, i, i < 12 || i > 23);
  });
  // Iron fence round the two lawns, open toward the entrance and at the ends.
  const at = ([x, z]: XZ): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; };
  for (const f of [[[324.1, 106.5], [324.1, 135.2], [328.6, 135.2]], [[328.6, 150.8], [324.3, 150.8], [324.5, 177]]] as XZ[][]) railing(p, f.map(at), 1.25);
  // Flagpole on the lawn beside the entrance.
  const [u, v] = at([327, 131.6]), y = p.under(u, v); p.draw.cyl(u, v, y, y + 13, 0.09, 0.05, 8, 0xd8dad8); p.draw.ball(u, y + 13.1, v, 0.13, 0.13, 0.13, 8, 0xc9a24a, M.METAL); p.post(u, v, 0.12, y, y + 13);
  p.board(2.7, 1.5, (c, W, h) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f2efe8' : '#b0343c'; c.fillRect(0, (h * i) / 13, W, h / 13 + 1); } c.fillStyle = '#2f3f73'; c.fillRect(0, 0, W * 0.4, h * 0.54); }, u, y + 11.9, v - 1.42, { both: true, px: 48, key: 'usa' });
}
