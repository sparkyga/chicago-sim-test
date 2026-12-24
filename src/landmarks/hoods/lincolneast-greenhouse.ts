import { M } from '../../game/art';
import { glaze } from '../exteriors/facade';
import { box, glow, write, type Draw, type Kit } from '../exteriors/kit';

/** Greenhouse Theater Center, 2257 North Lincoln Avenue, after a photo: green tiles on both sides of a front of brown wood, a pointed marquee with lamps along its lower edge. */
const GREEN = 0x1f5844, WOODY = 0x7a4f34, PLUM = 0x3a2b33;
export function greenhouse(k: Kit) {
  const p = k.wall(363.37, -369.68, 385.09, -348.56), S = p.draw, X = 0.12, W = 9.6, T = 4.7, up = (x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], c, m);
  up(X, -15.1, 15.1, -0.3, T, GREEN, M.TILE); S.box(0.14, T + 0.1, 0, 0.28, 0.24, 30.2, 0xcfc4aa, M.CONCRETE, 'k');
  // Wide shop windows left and right, the theatre in the middle.
  for (const z of [-9.8, 9.8]) { up(X + 0.03, z - 3, z + 3, 0.7, 3.6, WOODY); glaze(S, X + 0.05, 0.85, 3.45, z - 2.85, z + 2.85, 4, 1, { bar: 0x3a2c22, lit: 0.6 }); }
  up(X + 0.03, -W / 2, W / 2, 0, T - 0.1, WOODY); glaze(S, X + 0.05, 2.75, T - 0.25, -W / 2 + 0.2, W / 2 - 0.2, 5, 1, { bar: 0x5a3a26, lit: 0.8 }); glaze(S, X + 0.05, 0.12, 2.6, -1.1, 1.1, 2, 1, { bar: 0x8c9294, lit: 1 }); for (const s of [1, -1]) S.box(0.2, 1.3, s * 0.1, 0.06, 0.5, 0.05, 0xd8dad8);
  for (const s of [1, -1]) p.board(2.9, 2.2, (c, w, h) => { box(c, 0, 0, w, h, '#5a3a26'); for (const i of [0, 1]) { box(c, w * (0.05 + i * 0.48), h * 0.06, w * 0.42, h * 0.88, '#1e1a1c'); for (const j of [0, 1, 2, 3]) { glow(c, w * (0.09 + i * 0.48 + (j % 2) * 0.18), h * (0.13 + (j > 1 ? 0.4 : 0)), w * 0.15, h * 0.34, ['#a63c2e', '#2d5b7a', '#c79a35', '#6a3f63'][(j + i) % 4]); } } }, X + 0.08, 1.35, s * 3, { key: 'cases' });
  // Marquee: two faces that meet in a point over the walk, an arch of dark metal over them.
  const D = 2.7, R = 4.5, lo = 3.75, hi = 5.75, l = Math.hypot(D - 0.3, R), a = Math.atan2(D - 0.3, R);
  const face = (t: string): Draw => (c, w, h) => { box(c, 0, 0, w, h, '#3a2b33'); box(c, w * 0.02, h * 0.05, w * 0.96, h * 0.25, '#8fa046'); write(c, 'GREENHOUSE THEATER CENTER', w / 2, h * 0.175, w * 0.9, h * 0.16, '#fbf6e2', { lit: true, weight: 700 }); glow(c, w * 0.02, h * 0.33, w * 0.96, h * 0.6, '#f4ecc8'); for (let i = 1; i < 4; i++) box(c, w * 0.02, h * (0.33 + i * 0.15), w * 0.96, h * 0.008, '#b9b08e'); write(c, t, w / 2, h * 0.63, w * 0.8, h * 0.2, '#23201e', { weight: 700 }); };
  for (const s of [1, -1]) {
    p.board(l, hi - lo, face(s > 0 ? 'FOUR STAGES' : 'NEW PLAYS TONIGHT'), (0.3 + D) / 2 + 0.06, (lo + hi) / 2, s * R / 2, { a: -s * a });
    S.quad([0.3, lo, s * R], [D, lo, 0], [D, hi, 0], [0.3, hi, s * R], PLUM, 0, true); S.quad([0, lo, s * R], [0.3, lo, s * R], [0.3, hi, s * R], [0, hi, s * R], PLUM, 0, true);
    S.quad([0.3, hi, s * R], [D, hi, 0], [D, hi + 0.75, 0], [0.3, hi + 0.1, s * R], PLUM, 0, true); S.quad([0, lo + 0.02, 0], [D, lo + 0.02, 0], [0.3, lo + 0.02, s * R], [0, lo + 0.02, s * R], 0x2c2228, 0, true); S.quad([0, hi + 0.5, 0], [D, hi + 0.75, 0], [0.3, hi + 0.1, s * R], [0, hi + 0.1, s * R], PLUM, 0, true);
    for (let i = 0; i < 14; i++) { const f = (i + 0.5) / 14; S.box(0.3 + (D - 0.3) * f + 0.03, lo - 0.05, s * R * (1 - f), 0.1, 0.1, 0.1, 0xffe9b8, M.LAMP); }
  }
  p.block([[0, -R], [0.3, -R], [D, 0], [0.3, R], [0, R]], lo, hi + 0.6);
}
