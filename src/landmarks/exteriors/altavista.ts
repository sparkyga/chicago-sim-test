import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { cornice, win } from './facade';
import { box, clear, SERIF, write, type Kit, type Place } from './kit';
import { band, bar, flat, walls, type XZ } from './roofs';

/** Alta Vista Terrace: twenty houses on each side, and number one on the left is the twin of number twenty on the right.
 *  Measured fronts, from Grace Street in the south to Byron in the north: front, back, south end, north end, height. */
type Lot = [number, number, number, number, number];
const WEST: Lot[] = [[-544.2, -557.5, -3465.3, -3473.8, 7.8], [-545.9, -555.5, -3473.8, -3480.5, 7.8], [-546.1, -561.1, -3480.2, -3488.4, 9.2], [-546.3, -557.8, -3487.8, -3495.6, 7.8], [-546.4, -558, -3495.3, -3503.2, 7.7], [-546.5, -556, -3502.9, -3510.3, 7.8], [-546.8, -558.6, -3510.1, -3517.7, 7.6], [-547, -558.5, -3517.4, -3525.1, 7.7], [-547.1, -559.2, -3524.9, -3532, 7.8], [-547.3, -556.7, -3532, -3539.9, 10.9], [-547.7, -557, -3539.7, -3547.2, 10.9], [-547.8, -559.5, -3546.8, -3554.1, 7.8], [-548, -559.3, -3554, -3561.5, 7.8], [-548.1, -557.2, -3561.4, -3569.1, 7.8], [-548.3, -557.4, -3568.7, -3576.5, 7.7], [-548.5, -560.6, -3576.3, -3583.4, 7.7], [-548.7, -560.6, -3583.1, -3591, 7.7], [-548.9, -560.1, -3590.9, -3598.6, 7.8], [-549.1, -560.3, -3598.4, -3605.6, 7.8], [-548.9, -558.3, -3605.3, -3614.3, 8.1]];
const EAST: Lot[] = [[-532.4, -520.4, -3465.3, -3475, 8.7], [-531.8, -520.4, -3474.6, -3481.8, 8.7], [-532, -520.2, -3481.7, -3489.9, 8.2], [-532.1, -520.7, -3489.6, -3497, 8.1], [-532.2, -520.8, -3496.4, -3503.3, 8.1], [-532.3, -522.9, -3503, -3511.1, 7.9], [-532.5, -521.1, -3511.1, -3518.3, 8], [-532.6, -521.5, -3518.1, -3525.5, 8], [-532.8, -521.6, -3525.4, -3533.2, 8.2], [-533, -521.8, -3533.1, -3540.4, 11.4], [-533.1, -521.9, -3540.2, -3548.1, 11.5], [-533.3, -522.1, -3547.7, -3554.6, 8.5], [-533.4, -522.2, -3554.5, -3562.3, 8.4], [-533.6, -522.4, -3562.1, -3570.1, 8.2], [-533.7, -522.5, -3569.8, -3577, 8.4], [-533.9, -522.6, -3576.7, -3583.8, 8.8], [-534, -522.8, -3583.8, -3591.3, 8.8], [-534.2, -523.2, -3591.2, -3599.3, 8.3], [-534.3, -523.2, -3599, -3606, 8.1], [-534.6, -523.4, -3605.7, -3614.2, 8.2]];

/** Brick, trim, dark wood of doors and sashes. */
type Look = [number, number, number];
const LOOKS: Look[] = [[0xbb6047, 0x9cd0b4, 0x5a2226], [0xc07a45, 0xefece2, 0x4a2a20], [0x8a7a5e, 0xe8e2d2, 0x2e3630], [0x8f4636, 0xd8cdb4, 0x33443c], [0xb9a98c, 0xf0eadb, 0x3d2f28], [0x9c4b3a, 0xe9dfc8, 0x26313a], [0x7f6a50, 0xf1ede2, 0x5b2c26], [0xa85f42, 0xcfc4a8, 0x2c3a33], [0xc3b295, 0x8fae9b, 0x3a2b24], [0xb5b0a4, 0xcfcabd, 0x2f2a28]];
const SLATE = 0x7d3d33, CUT = M.CONCRETE, B = M.BRICK;

const doorway = (D: Shape_, z: number, kind: number, trim: number, wood: number, foot: number) => {
  const h = 2.35, w = 1.3;
  D.box(0.03, foot + h / 2, z, 0.06, h + 0.1, w + 0.2, wood, 0, 'kb'); D.box(0.07, foot + 1.3, z, 0.04, 1.5, w - 0.35, 0x39444a, M.WINDOW, 'k'); D.box(0.09, foot + 1.2, z, 0.05, h - 0.2, 0.1, wood, 0, 'k'); D.box(0.08, foot + h - 0.35, z, 0.05, 0.12, w, wood, 0, 'k');
  const top = foot + h + 0.1;
  if (kind === 0) { // scrolled pediment on two consoles
    for (const s of [1, -1]) D.box(0.2, top - 0.05, z + s * 0.82, 0.4, 0.5, 0.2, trim, 0, 'k'); D.box(0.3, top + 0.28, z, 0.6, 0.22, 2.2, trim, 0, 'k'); D.quad([0.5, top + 0.39, z + 1], [0.5, top + 0.39, z - 1], [0.5, top + 1, z - 0.18], [0.5, top + 1, z + 0.18], trim, 0, true); for (const s of [1, -1]) D.quad([0.5, top + 0.39, z + s], [0.5, top + 1, z + s * 0.18], [0, top + 1, z + s * 0.18], [0, top + 0.39, z + s], trim, 0, true); D.tube([[0.4, top + 1.05, z], [0.6, top + 1.05, z]], [0.2, 0.2], 10, trim);
  } else if (kind === 1) { // pointed ogee with three finials
    const c: XZ[] = [[1.05, -0.35], [0.95, 0.05], [0.62, 0.4], [0.28, 0.72], [0.09, 1.15], [0, 1.65]];
    for (const s of [1, -1]) { for (let i = 0; i + 1 < c.length; i++) { const [a, b] = [c[i], c[i + 1]]; D.quad([0.42, top + a[1], z + s * a[0]], [0.42, top + b[1], z + s * b[0]], [0.42, top + b[1] - 0.3, z + s * b[0] * 0.72], [0.42, top + a[1] - 0.3, z + s * a[0] * 0.72], trim, 0, true); D.quad([0.42, top + a[1], z + s * a[0]], [0.42, top + b[1], z + s * b[0]], [0, top + b[1], z + s * b[0]], [0, top + a[1], z + s * a[0]], trim, 0, true); }
      D.box(0.24, top - 0.9, z + s * 0.98, 0.4, 0.9, 0.18, trim, 0, 'k'); D.cyl(0.32, z + s * 0.98, top - 0.2, top + 0.95, 0.09, 0.02, 6, trim); D.ball(0.32, top + 0.75, z + s * 0.98, 0.1, 0.14, 0.14, 6, trim); }
    D.cyl(0.3, z, top + 1.2, top + 2, 0.07, 0.02, 6, trim); for (const y of [1.6, 1.82]) D.box(0.3, top + y, z, 0.08, 0.09, 0.42 - (y - 1.6) * 0.8, trim); 
  } else if (kind === 2) { // porch of two columns
    for (const s of [1, -1]) { D.cyl(0.98, z + s * 0.9, foot, top + 0.05, 0.14, 0.11, 9, trim, CUT); D.box(0.98, foot + 0.05, z + s * 0.9, 0.36, 0.14, 0.36, trim); D.box(0.98, top, z + s * 0.9, 0.34, 0.12, 0.34, trim); } D.box(0.6, top + 0.24, z, 1.2, 0.36, 2.3, trim, CUT, 'k'); D.box(0.64, top + 0.46, z, 1.36, 0.1, 2.5, trim, 0, 'k'); for (let i = 0; i < 7; i++) D.cyl(1.15, z - 1 + i * 0.333, top + 0.5, top + 0.95, 0.05, 0.04, 5, trim); D.box(1.15, top + 0.98, z, 0.14, 0.08, 2.3, trim);
  } else { // stone arch with a fan of glass
    const r = 0.72, N = 8, q = (i: number, e: number, x: number) => { const a = (Math.PI * i) / N; return [x, top + Math.sin(a) * e, z + Math.cos(a) * e]; };
    for (let i = 0; i < N; i++) { D.quad([0.05, top, z], [0.05, top, z], q(i + 1, r, 0.05), q(i, r, 0.05), 0x3f5a6a, M.WINDOW); D.quad(q(i, r, 0.22), q(i, r + 0.34, 0.22), q(i + 1, r + 0.34, 0.22), q(i + 1, r, 0.22), i % 2 ? trim : shade(trim), CUT, true); D.quad(q(i, r + 0.34, 0.22), q(i, r + 0.34, 0), q(i + 1, r + 0.34, 0), q(i + 1, r + 0.34, 0.22), trim, CUT); }
    for (const s of [1, -1]) D.box(0.11, foot + h / 2 + 0.05, z + s * (r + 0.17), 0.22, h + 0.1, 0.34, trim, CUT, 'kb');
  }
};
type Shape_ = Place['draw'];
const shade = (c: number) => ((c >> 1) & 0x7f7f7f) + ((c >> 2) & 0x3f3f3f) + 0x101010;

/** One front of `w` metres: `t` picks the design, `u` is the side of the door. Everything stands before x = 0. */
function face(p: Place, t: number, w: number, h: number, u: number, twin: number) {
  const D = p.draw, [brick, trim, wood] = LOOKS[t % 10], tall = h > 10, dz = u * (w / 2 - 1.55), bz = -u * (w / 2 - 2.35), foot = 0.62, bw = 3.5, top = h;
  D.box(0.05, 0.25, 0, 0.1, 1.1, w - 0.02, trim === 0x9cd0b4 || trim === 0x8fae9b ? 0xc9c0ae : trim, CUT, 'kb');
  doorway(D, dz, t % 4, trim, wood, foot);
  // Steps with a low wall on each side.
  for (let i = 0; i < 4; i++) D.box(0.35 + (3 - i) * 0.3, foot * (i + 1) / 4 - 0.35, dz, 0.72 + 0, 0.7, 1.7, 0xb8b0a0, CUT, 'kb'); { const a = p.world(0, foot, dz - 0.85), b = p.world(1.75, 0, dz - 0.85), c = p.world(1.75, 0, dz + 0.85), d = p.world(0, foot, dz + 0.85); p.floors.quad(a, b, c, d, 0.4, 12); }
  // The parlour: a shallow bay with one broad window and its own cornice.
  const B0 = 0.55; p.box(B0 / 2, 1.85, bz, B0, 4.1, bw, brick, B, 'kb'); D.box(B0 + 0.04, 0.45, bz, 0.08, 0.7, bw - 1.2, trim, CUT, 'k');
  if (t % 3 === 1) for (const s of [0.82, -0.82]) win(D, B0, 1.25, bz + s, 1.25, 2.05, { cols: 1, rows: 2, trim, frame: wood, head: 0.22, lit: (t + twin) % 3 === 0 });
  else { win(D, B0, 1.25, bz, 2.1, 2.1, { cols: 1, rows: 1, trim, frame: wood, head: 0.26, lit: (t + twin) % 3 === 0 }); D.box(B0 + 0.06, 2.8, bz, 0.06, 0.09, 2.1, wood, 0, 'k'); }
  const by = cornice(D, B0 - 0.05, 3.85, bz, bw, 0.42, 0.55, trim, { step: t % 2 ? 0.28 : 0 });
  if (t % 5 === 1 || t % 5 === 3) { // a panelled balustrade over the bay
    D.box(B0 / 2 + 0.05, by + 0.28, bz, B0 + 0.1, 0.5, bw, trim, 0, 'k'); for (let i = 0; i < 9; i++) D.quad([B0 + 0.12, by + 0.08, bz - bw / 2 + 0.3 + i * 0.36], [B0 + 0.12, by + 0.28, bz - bw / 2 + 0.12 + i * 0.36], [B0 + 0.12, by + 0.48, bz - bw / 2 + 0.3 + i * 0.36], [B0 + 0.12, by + 0.28, bz - bw / 2 + 0.48 + i * 0.36], shade(trim), 0, true);
  }
  // Upstairs: an oriel with a little roof, or windows in a row.
  const floors = tall ? [5, 8] : [5];
  for (const y of floors) {
    const wh = tall ? 1.9 : 1.7;
    if (t % 5 === 1 && !tall) {
      const pts: XZ[] = [[0, 1.45], [0.75, 0.75], [0.75, -0.75], [0, -1.45]]; for (let i = 0; i < 3; i++) { const [a, b] = [pts[i], pts[i + 1]], q = (e: XZ, yy: number, f = 1) => [e[0] * f, yy, bz + e[1] * f]; D.quad(q(a, by), q(b, by), q(b, 6.75), q(a, 6.75), trim, CUT); const g = (e: number, yy: number) => [a[0] + (b[0] - a[0]) * e + (i === 1 ? 0.04 : 0.03), yy, bz + a[1] + (b[1] - a[1]) * e + (i === 0 ? 0.03 : i === 2 ? -0.03 : 0)]; D.quad(g(0.16, 5.05), g(0.84, 5.05), g(0.84, 6.5), g(0.16, 6.5), 0x3d4a52, (t + i + twin) % 2 ? M.WINDOW : M.GLASS); const m = (e: number, yy: number) => { const v = g(e, yy); return [v[0] + 0.03, v[1], v[2]]; }; D.beam(m(0.16, 5.8), m(0.84, 5.8), 0.06, wood); D.quad(q(a, 6.72, 1.12), q(b, 6.72, 1.12), [0, 7.75, bz], [0, 7.75, bz], SLATE, M.SHINGLE); D.beam(q(a, 6.75, 1.12), q(b, 6.75, 1.12), 0.14, trim); D.beam(q(a, 6.78, 1.12), [0, 7.78, bz], 0.09, trim); D.beam(q(b, 6.78, 1.12), [0, 7.78, bz], 0.09, trim); }
      for (const s of [dz]) win(D, 0, y + 0.1, s, 1, 1.3, { cols: 1, rows: 2, trim, frame: wood, head: 0.2, lit: twin > 0 });
    } else for (const [i, s] of [-1, 0, 1].entries()) win(D, 0, y, s * (w / 3.1), 1.12, wh, { cols: 1, rows: 2, trim, frame: wood, head: 0.28, arch: t % 5 === 4, surround: t % 5 === 4 ? 0.16 : 0, lit: (i + t + twin) % 4 === 0 });
    if (tall) D.box(0.06, y - 0.5, 0, 0.14, 0.2, w - 0.02, trim, CUT, 'k');
  }
  // The skyline is what everybody looks at.
  const kind = tall ? 5 : t % 5;
  if (kind === 0) { const c = cornice(D, 0, top - 0.75, 0, w - 0.4, 0.55, 0.65, trim, { step: 0.4, ends: 0.2 }); D.quad([0.42, c, w / 2 - 0.1], [0.42, c, -w / 2 + 0.1], [0.42, c + 1.45, 0], [0.42, c + 1.45, 0], trim, 0, true); for (const s of [1, -1]) bar(D, [0.38, c + 0.05, s * (w / 2)], [0.38, c + 1.55, 0], 0.26, trim); for (let i = -4; i <= 4; i++) if (i) D.tube([[0.44, c + 0.25, i * 0.62], [0.47, c + 0.25 + (5 - Math.abs(i)) * 0.13, i * 0.62 + 0.18]], [0.07, 0.12], 6, shade(trim)); D.tube([[0.42, c + 0.62, 0], [0.56, c + 0.62, 0]], [0.34, 0.3], 12, trim); D.tube([[0.25, c + 1.62, 0], [0.5, c + 1.62, 0]], [0.24, 0.24], 10, trim); D.quad([0, c, -w / 2 + 0.1], [0, c, w / 2 - 0.1], [0, c + 1.45, 0], [0, c + 1.45, 0], brick, B); }
  else if (kind === 1) { D.box(0.12, top - 0.55, 0, 0.24, 0.2, w, trim, 0, 'k'); D.quad([0.03, top - 0.1, w / 2 - 0.25], [0.03, top - 0.1, -w / 2 + 0.25], [0.03, top + 2, 0], [0.03, top + 2, 0], brick, B); D.quad([-0.2, top - 0.1, -w / 2 + 0.25], [-0.2, top - 0.1, w / 2 - 0.25], [-0.2, top + 2, 0], [-0.2, top + 2, 0], brick, B); for (const s of [1, -1]) { bar(D, [0, top - 0.05, s * (w / 2 - 0.2)], [0, top + 2.1, 0], 0.26, trim); bar(D, [0.1, 5, s * (w / 2 - 0.35)], [0.1, top - 0.6, s * (w / 2 - 0.35)], 0.14, trim); D.box(0, top + 0.15, s * (w / 2 - 0.2), 0.4, 0.7, 0.4, trim); D.ball(0, top + 0.65, s * (w / 2 - 0.2), 0.2, 0.2, 0.2, 8, trim); } D.cyl(0, 0, top + 2.05, top + 2.7, 0.08, 0.03, 6, trim); D.box(0, top + 2.4, 0, 0.09, 0.1, 0.4, trim); }
  else if (kind === 2) { const c = cornice(D, 0, top - 0.7, 0, w - 0.2, 0.5, 0.6, trim, { step: 0.34, ends: 0.1 }); for (let i = 0; i < 15; i++) D.cyl(0.2, -w / 2 + 0.6 + (i * (w - 1.2)) / 14, c, c + 0.6, 0.08, 0.055, 6, trim); D.box(0.2, c + 0.66, 0, 0.28, 0.12, w - 0.3, trim); for (const s of [1, -1]) { D.box(0.2, c + 0.4, s * (w / 2 - 0.3), 0.42, 0.85, 0.5, trim, 0, 'b'); D.ball(0.2, c + 1, s * (w / 2 - 0.3), 0.2, 0.26, 0.2, 8, trim); } }
  else if (kind === 3) { D.box(0.08, top - 0.6, 0, 0.16, 0.18, w, trim, 0, 'k'); for (const [ww, y0, y1] of [[w * 0.72, top - 0.05, top + 0.55], [w * 0.44, top + 0.55, top + 1.1], [w * 0.2, top + 1.1, top + 1.6]]) { D.box(-0.05, (y0 + y1) / 2, 0, 0.4, y1 - y0, ww, brick, B, 'b'); D.box(-0.05, y1 + 0.06, 0, 0.56, 0.14, ww + 0.16, trim); } D.disc(0.17, top + 0.6, 0, 0.42, 14, trim); }
  else if (kind === 4) { const c = cornice(D, 0, top - 0.7, 0, w - 0.2, 0.6, 0.6, trim, { step: 0.5, ends: 0.1 }), N = 10, r = 1.7, q = (i: number, x: number, e = r) => { const a = (Math.PI * i) / N; return [x, c + Math.sin(a) * e * 0.72, Math.cos(a) * e]; }; for (let i = 0; i < N; i++) { D.quad([0.34, c, 0], [0.34, c, 0], q(i + 1, 0.34), q(i, 0.34), i % 2 ? trim : shade(trim)); D.quad([0, c, 0], [0, c, 0], q(i, 0), q(i + 1, 0), trim); D.quad(q(i, 0.44, r + 0.12), q(i, 0, r + 0.12), q(i + 1, 0, r + 0.12), q(i + 1, 0.44, r + 0.12), trim, 0, true); } for (const s of [1, -1]) D.box(0.15, c + 0.25, s * (w / 2 - 1), 0.34, 0.5, 1.6, brick, B, 'b'); }
  else { cornice(D, 0, top - 0.95, 0, w - 0.1, 0.7, 0.95, trim, { step: 0.45, ends: 0.05 }); D.box(0, top + 0.22, 0, 0.5, 0.45, w * 0.5, trim, CUT, 'b'); }
}

export function altaVista(from: number, to: number) {
  return (k: Kit) => {
    for (const west of [true, false]) for (let i = from; i < to; i++) {
      const lots = west ? WEST : EAST, [xf, xb, zs, zn, h] = lots[i], za = i ? (zs + lots[i - 1][3]) / 2 : zs, zb = i < 19 ? (zn + lots[i + 1][2]) / 2 : zn, w = za - zb, t = west ? i : 19 - i, s = west ? 1 : -1;
      const gy = k.ground(xf + s * 1.2, (za + zb) / 2), p = k.at(xf, (za + zb) / 2, west ? 0 : Math.PI, gy), D = p.draw, d = Math.abs(xb - xf), ring: XZ[] = [[-d, -w / 2], [-d, w / 2], [0, w / 2], [0, -w / 2]], [brick] = LOOKS[t % 10];
      walls(D, ring, -0.8, h, 0xa0705a, B); D.box(0.015, h / 2 - 0.4, 0, 0.03, h + 0.8, w, brick, B, 'ktb'); flat(D, ring, h - 0.12, 0x9c968b, CUT); p.block(ring, -0.8, h);
      p.frame(0.03, 0, 0); face(p, t, w, h, west ? (t % 2 ? 1 : -1) : (t % 2 ? -1 : 1), west ? 0 : 1); p.frame();
      p.frame(-d, 0, 0, Math.PI); for (const y of h > 10 ? [1.1, 4.4, 7.7] : [1.1, 4.8]) for (const z of [-w * 0.24, w * 0.24]) win(D, 0, y, z, 1.1, 1.7, { cols: 1, rows: 2, trim: 0xb9ab92, lit: (i + Math.round(y) + (z > 0 ? 1 : 0)) % 3 === 0 }); p.frame();
      const cx = -d * 0.62, cz = (w / 2 - 0.5) * (i % 2 ? 1 : -1); D.box(cx, h + 0.4, cz, 0.7, 1.3, 0.6, 0x94614c, B, 'b'); D.box(cx, h + 1.08, cz, 0.82, 0.12, 0.72, 0xb8b0a0);
      // The ends of the row show their side walls to the cross streets.
      if (i === 0 || i === 19) { const e = i ? -1 : 1, side = west ? e : -e; p.frame(-d / 2, 0, (side * w) / 2, -side * Math.PI / 2); for (const y of [1.2, 4.9]) for (const z of [-3.6, 0, 3.6]) win(D, 0, y, z, 1.1, 1.7, { cols: 1, rows: 2, trim: 0xd8cdb4, head: 0.22, lit: z === 0 && y > 3 }); D.box(0.05, h - 0.1, 0, 0.2, 0.3, d, 0xd8cdb4, CUT, 'k'); p.frame(); }
    }
  };
}
/** Gas lamps down both sides, on the grass and on the sidewalk, and a plate at each end. */
export function altaLamps(k: Kit) {
  for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const p = k.at(-539.9 - i * 0.44 + (s > 0 ? 7.7 : -4.75) - (s > 0 ? 1.1 : 0), -3474 - i * 16.4 - (s > 0 ? 0 : 8)), D = p.draw; D.cyl(0, 0, -0.1, 0.5, 0.13, 0.09, 7, 0x23302b, 0, false); D.cyl(0, 0, 0.5, 2.9, 0.055, 0.045, 6, 0x23302b, 0, false); D.box(0, 2.9, 0, 0.5, 0.05, 0.05, 0x23302b); band(D, 0, 0, 2.98, 3.4, 0.11, 0.18, 6, 0xffe2a6, M.LAMP); band(D, 0, 0, 3.4, 3.62, 0.23, 0.04, 6, 0x23302b); p.post(0, 0, 0.12, 0, 3.4); }
  for (const [x, z, a] of [[-533.8, -3463.6, -Math.PI / 2], [-537.6, -3617.6, Math.PI / 2]]) { const p = k.at(x, z, a), D = p.draw; for (const s of [1, -1]) D.beam([0, 0, s * 0.75], [0, 1.9, s * 0.75], 0.09, 0x23302b); D.box(0, 1.5, 0, 0.08, 0.95, 1.9, 0x23302b); for (const f of [0, Math.PI]) p.board(1.75, 0.82, (c, W, H) => { box(c, 0, 0, W, H, '#5a4a2c'); write(c, 'ALTA VISTA TERRACE', W / 2, H * 0.36, W * 0.88, H * 0.3, '#e9d9a8', { font: SERIF, weight: 700 }); write(c, 'CHICAGO LANDMARK', W / 2, H * 0.7, W * 0.7, H * 0.17, '#e9d9a8', { weight: 600 }); }, f ? -0.05 : 0.05, 1.5, 0, { a: f, px: 150, key: 'alta' }); p.block([[-0.06, -0.95], [0.06, -0.95], [0.06, 0.95], [-0.06, 0.95]], 0, 2); }
}
/** Rings around the mapped houses of both sides, which are left out. */
export function clearRow(g: Game) {
  for (const [a, b] of [[-558.5, -546.5], [-532, -521]]) g.world.clearing([[a, -3612.5], [a, -3466.5], [b, -3466.5], [b, -3612.5]], { trees: false, furniture: false, cars: false, buildings: true, doors: true });
  // Eight of the fourteen street trees, the tallest first: their crowns closed over the street and hid every gable.
  for (const [x, z] of [[-547.3, -3587.3], [-546.3, -3540.2], [-546.5, -3569.5], [-545.5, -3501.5], [-534.4, -3495.2], [-534.5, -3521.5], [-535.4, -3558.2], [-535.9, -3582.2]]) clear(g, x, z, 1.5, { furniture: false });
}
