import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { arcade, fill, path, Q, ring } from '../exteriors/arches';
import { write, type Kit, type Place, SERIF, box } from '../exteriors/kit';
import { arc, steps, teeth } from '../exteriors/masonry';
import { bar, cross, flat, pitched, roofed, square, walls, type XZ } from '../exteriors/roofs';

import { body, course, face, light, near, ST, CUT, spots } from './depaul-parts';

/** St. Vincent de Paul Church, 1897, and Byrne Hall beside it, 1907, after photos: grey Bedford stone, two towers under green copper, a wheel window under a round arch over
 *  red doors; and the first house of the university with its curved gables. Heights of the towers are measured in photos against the width of the front. */
const stone = 0xaca696, pale = 0xc6c1b2, dim = 0x918b7e, copper = 0x7fb8a4, slate = 0x434a50, red = 0xa5371f, glass = 0x3b4a5a, dark = 0x24272a, G = M.GLOSS;
const X = -323.65, Z = -245, S0 = 27.9; // the front stands S0 south of the middle
const FLOOR = 1.7;

/** Walls round a square of half side h, the drawing frame on each in turn: 0 east, 1 north, 2 west, 3 south. */
const four = (p: Place, x: number, z: number, h: number, f: (D: Shape, i: number) => void) => { for (let i = 0; i < 4; i++) { p.frame(x + Math.cos(i * Q) * h, 0, z - Math.sin(i * Q) * h, i * Q); f(p.draw, i); } p.frame(); };

function tower(p: Place, x: number, z: number, out: number) {
  const D = p.draw, h = 3.2, top = 26.2;
  square(D, x, z, -1, 9.2, h + 0.22, h + 0.22, stone, ST); square(D, x, z, 9.2, top, h, h, stone, ST); p.block([[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]], -1, 33.6);
  four(p, x, z, h, (S, i) => {
    if (i === 1) return; // to the roof of the nave
    const own = i === 3 || i === out;
    course(S, 9.2, h * 2 + 0.4, 0.4, pale, 0.4); course(S, 0.5, h * 2 + 0.44, 2.2, dim, 0.36);
    // Three storeys of slits, two and two in a shallow field.
    for (const [y, t, a] of [[10.6, 4.2, 0], [15.7, 4.2, 0], [20.9, 3.9, 1]]) for (const e of [1, -1]) { light(S, y, e * 1.05, 0.72, t, { arch: !!a, rows: 3, glass, frame: dark, trim: pale, sill: false, lit: 0.2, x: 0.02 }); if (a) arc(S, 0, y + t - 0.36, e * 1.05, 0.44, 0.7, 0.16, pale, 0, 0, Math.PI, 6); S.box(0.06, y + 1.9, e * 1.72, 0.14, 4.4, 0.24, stone, ST, 'ktb'); }
    S.box(0.06, 17.4, 0, 0.14, 14, 0.3, stone, ST, 'ktb');
    if (own) { // the ground floor: three small arches on short columns
      for (const e of [-1.7, 0, 1.7]) { fill(S, 0.26, 3.6, e, 0.6, 1.6, glass, M.WINDOW, 6); ring(S, 0.22, 3.6, e, 0.6, 0.28, 1.6, 0.2, pale, 0, { n: 6 }); S.box(0.27, 4.3, e, 0.05, 1.5, 0.06, dark, 0, 'ktb'); } course(S, 3.4, h * 2 + 0.44, 0.3, pale, 0.42); course(S, 5.3, 4.8, 0.2, pale, 0.34);
    }
  });
  // Small blind openings between brackets, a band of copper, three arches a side for the bells, the eaves and the roof.
  four(p, x, z, h, (S) => {
    course(S, top, h * 2, 0.3, pale, 0.24); face(S, 0.02, -h, h, top, 28.4, stone, ST); for (let j = 0; j < 6; j++) { const e = -2.25 + j * 0.9; face(S, 0.05, e - 0.24, e + 0.24, top + 0.5, top + 1.6, 0x4b4740); } for (let j = 0; j < 7; j++) S.box(0.14, top + 1.15, -2.7 + j * 0.9, 0.26, 1.6, 0.26, pale, CUT, 'ktb');
    course(S, 28.25, h * 2, 0.34, pale, 0.34); teeth(S, 0, [[-h, 28.9], [h, 28.9]], 0.02, 0.24, 0.42, 0.34, 0.92, pale); course(S, 29.25, h * 2, 0.72, copper, 0.55); course(S, 29.68, h * 2, 0.16, pale, 0.62);
    arcade(S, -0.05, 0.6, -h + 0.05, h - 0.05, 29.6, 33.2, [-1.75, 0, 1.75], 0.66, 31.5, stone, ST, 6); for (const e of [-1.75, 0, 1.75]) arc(S, -0.05, 31.5, e, 0.66, 0.9, 0.1, pale, 0, 0, Math.PI, 6); for (const e of [-2.62, -0.875, 0.875, 2.62]) { S.cyl(0.1, e, 29.8, 31.4, 0.15, 0.13, 5, pale, CUT, false); S.box(0.08, 31.5, e, 0.42, 0.24, 0.42, pale, CUT, 'kt'); }
    course(S, 33.05, h * 2, 0.34, pale, 0.3); teeth(S, 0, [[-h, 33.6], [h, 33.6]], 0.02, 0.26, 0.5, 0.36, 1.0, pale); course(S, 33.75, h * 2, 0.34, copper, 0.72);
  });
  flat(D, [[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]], 29.7, dim, CUT); D.ball(x, 31.6, z, 0.75, 0.7, 0.75, 8, 0x4a4334, G);
  square(D, x, z, 33.9, 37.6, h + 0.78, h * 0.56, copper, M.TILE); square(D, x, z, 37.55, 37.8, h * 0.62, h * 0.62, copper, G); square(D, x, z, 37.8, 40.2, h * 0.52, 0.16, copper, M.TILE); D.ball(x, 40.35, z, 0.28, 0.28, 0.28, 8, copper, G); cross(D, x, z, 40.5, 2.1, copper, G);
}

/** Gable with a coping, a round arch over a wheel window that ends straight below, on a wall that faces +x. `r` is half the window. */
function wheelGable(p: Place, half: number, eave: number, top: number, r: number, y: number, foot: number, orb = true) {
  const D = p.draw, N = 16, P = (a: number, e: number, d: number) => [d, y + Math.sin(a) * e, Math.cos(a) * e];
  D.quad([0, eave, half], [0, eave, -half], [0, top, 0], [0, top, 0], stone, ST); face(D, 0, -half, half, -1, eave, stone, ST);
  // Panes behind lead: grey blue by day.
  for (let i = 0; i < N; i++) { const a = (Math.PI * 2 * i) / N, b = (Math.PI * 2 * (i + 1)) / N, c = [0.05, y, 0]; D.quad(c, c, P(b, r, 0.05), P(a, r, 0.05), glass, M.WINDOW); } face(D, 0.045, -r, r, foot, y, glass, M.WINDOW);
  for (const [e, w] of [[r * 0.28, 0.13], [r * 0.6, 0.13], [r - 0.07, 0.16]]) arc(D, 0.09, y, 0, e - w / 2, e + w / 2, 0, pale, 0, 0, Math.PI * 2, N); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; D.beam(P(a, r * 0.28, 0.08), P(a, r - 0.1, 0.08), 0.08, pale); }
  for (const e of [-0.62, 0.62]) face(D, 0.08, e * r - 0.05, e * r + 0.05, foot, y - r * 0.75, pale); for (let v = foot + 1.1; v < y - r * 0.7; v += 1.1) for (const s of [1, -1]) face(D, 0.08, s > 0 ? r * 0.62 : -r, s > 0 ? r : -r * 0.62, v - 0.04, v + 0.04, pale);
  // Three rings of moulding, each further out.
  for (const [e, w, d] of [[r, 0.3, 0.16], [r + 0.3, 0.42, 0.3], [r + 0.72, 0.34, 0.5]]) { arc(D, 0, y, 0, e, e + w, d, d > 0.4 ? pale : stone, CUT, 0, Math.PI, 12); if (d < 0.4) for (const s of [1, -1]) D.box(d / 2, (y + foot) / 2, s * (e + w / 2), d, y - foot, w, stone, CUT, 'ktb'); }
  for (const s of [1, -1]) { const l = half - r - 0.7; if (l > 0.3) { D.box(0.24, y, s * (half - l / 2), 0.48, 0.36, l, pale, CUT, 'k'); teeth(D, 0, [[s * (half - l), y - 0.15], [s * half, y - 0.15]].sort((a, b) => a[0] - b[0]) as [number, number][], 0, 0.22, 0.34, 0.24, 0.7, pale); } bar(D, [-0.1, eave + 0.1, s * (half + 0.1)], [-0.1, top + 0.25, 0], 0.62, pale, CUT); }
  if (orb) { D.box(-0.1, top + 0.4, 0, 0.6, 0.7, 0.6, pale, CUT); arc(D, -0.18, top + 1.35, 0, 0.3, 0.55, 0.2, pale, 0, 0, Math.PI * 2, 12); D.box(-0.08, top + 1.35, 0, 0.18, 1.2, 0.16, pale); D.box(-0.08, top + 1.35, 0, 0.18, 0.16, 1.2, pale); }
}

/** Doorway under a small gable: an arch in steps, red doors, a carved field over them. */
function doorway(p: Place, w: number, deep: number, eave: number, top: number, r: number, f: number, spring: number, roof = true) {
  const D = p.draw, h = w / 2; for (const s of [1, -1]) { D.box(deep / 2, eave / 2, s * (h - (h - r - 0.5) / 2), deep, eave + 1, h - r - 0.5, stone, ST, 'k'); D.quad([deep, eave, s > 0 ? h : 0], [deep, eave, s > 0 ? 0 : -h], [deep, s > 0 ? top : eave, s > 0 ? 0 : -h], [deep, s > 0 ? eave : top, s > 0 ? h : 0], stone, ST); }
  face(D, deep - 0.1, -r - 0.5, r + 0.5, spring + r + 0.3, eave + 0.1, stone, ST);
  for (const [e, q, x] of [[r + 0.5, 0.36, deep], [r + 0.22, 0.3, deep - 0.25], [r, 0.24, deep - 0.5]]) arc(D, x - 0.3, spring, 0, e, e + q, 0.34, pale, CUT, 0, Math.PI, 8);
  for (const s of [1, -1]) for (const [e, x] of [[r + 0.55, deep - 0.05], [r + 0.25, deep - 0.4]]) { D.cyl(x, s * e, f + 0.3, spring - 0.3, 0.16, 0.14, 6, pale, CUT, false); D.box(x, spring - 0.12, s * e, 0.42, 0.36, 0.42, pale, CUT); D.box(x, f + 0.15, s * e, 0.42, 0.32, 0.42, pale, CUT, 'b'); }
  const x = Math.max(0.04, deep - 0.75); fill(D, x, f, 0, r, spring - f, dim, CUT, 10); D.box(x + 0.06, spring - 0.1, 0, 0.12, 0.24, r * 2, pale, CUT, 'k');
  for (const s of [1, -1]) { D.box(x + 0.07, (f + spring) / 2 - 0.1, s * r * 0.5, 0.1, spring - f - 0.24, r * 0.93, red, M.BOARDS, 'kb'); for (const v of [0.22, 0.6]) D.box(x + 0.125, f + (spring - f) * v + 0.25, s * r * 0.5, 0.03, (spring - f) * 0.28, r * 0.6, 0x8c2c18, 0, 'k'); D.box(x + 0.17, f + 1.05, s * 0.12, 0.06, 0.3, 0.05, 0xc9a24a, G); }
  arc(D, x + 0.02, spring, 0, 0, r * 0.45, 0.06, pale, CUT, 0, Math.PI, 8);
  if (roof) { for (const s of [1, -1]) { bar(D, [deep, eave, s * (h + 0.12)], [deep, top + 0.18, 0], 0.4, pale, CUT); const a = [0, eave, s * h], b = [deep, eave, s * h], c = [deep, top, 0], d = [0, top, 0]; if (s > 0) D.quad(a, b, c, d, copper, M.TILE); else D.quad(b, a, d, c, copper, M.TILE); } cross(D, deep, 0, top + 0.3, 1.1, pale, CUT, Q); }
  for (const s of [1, -1]) p.bump(0, deep, s > 0 ? r + 0.3 : -h, s > 0 ? h : -r - 0.3, -1, eave);
}

export function church(k: Kit) {
  const p = k.at(X, Z, 0, k.ground(X, -213)), D = p.draw, W = 10.88, front = S0, E = 11.6, RIDGE = 20.6;
  // The nave between the towers and the crossing, lower chapels in the corners, the choir behind. Mapped outline.
  const base: XZ[] = near([[-338.14, -237.46], [-338.1, -230.22], [-334.57, -230.25], [-334.43, -218], [-312.75, -218], [-312.9, -231.82], [-310.43, -231.86], [-310.46, -234.86], [-308.48, -237.4], [-307.41, -237.4], [-307.56, -251.11], [-309.09, -251.08], [-309.15, -256.22], [-310.06, -256.2], [-310.1, -258.64], [-305.58, -258.7], [-305.73, -268.84], [-319.01, -268.66], [-325.04, -270.73], [-330.33, -268.43], [-343.14, -268.27], [-343.01, -258.49], [-345.22, -258.47], [-345.11, -250.44], [-341.19, -250.5], [-341.02, -237.46]], X, Z);
  const low = 7.4; walls(D, base, -1, low, stone, ST); p.block(base, -1, low); flat(D, base, low, 0x6f8f82, M.TILE);
  base.forEach((a, i) => { const b = base[(i + 1) % base.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1.8 || i === 3) return; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); course(D, low - 0.1, l, 0.36, pale, 0.34); course(D, 0.5, l, 2.2, dim, 0.24); if (l > 6.5 && i > 14) for (const e of spots(l, Math.floor(l / 2.6))) light(D, 3, e, 0.95, 2.2, { arch: l < 11, glass, frame: dark, trim: pale, ring: 0.16 }); });
  p.frame();
  // Nave: walls with tall round windows two and two between buttresses with little copper hats.
  const hall: XZ[] = [[-9.4, -21], [-9.4, 26], [9.4, 26], [9.4, -21]]; walls(D, hall, low - 0.5, E, stone, ST); p.block(hall, -1, E);
  for (const s of [1, -1]) {
    p.frame(s * 9.42, 0, 17.2, s > 0 ? 0 : Math.PI); const run = 6.6; face(D, 1.05, -run / 2 - 1.2, run / 2 + 0.6, -1, E - 0.4, stone, ST); D.box(0.6, E - 0.3, 0, 1.2, 0.4, 14, pale, CUT, 'k');
    p.frame(s * 10.9, 0, 17.9, s > 0 ? 0 : Math.PI); for (const e of [-1.75, 1.75]) { light(D, 3, e, 1.5, 6.6, { arch: true, cols: 2, rows: 5, glass, frame: dark, trim: pale, ring: 0.26 }); } for (const e of [-3.4, 0, 3.4]) { D.box(0.3, 4.2, e, 0.7, 10.4, 0.75, stone, ST, 'kb'); square(D, 0.3, e, 9.4, 10.6, 0.5, 0.05, copper, M.TILE); } p.frame();
  }
  roofed(p, [0, -22], [0, front - 0.6], 9.9, E, RIDGE, slate, M.SHINGLE, { hipA: 7, wall: stone, wallCode: ST }); D.box(0, RIDGE + 0.05, 2, 0.3, 0.22, 44, copper, G);
  // Transept with a gable to each street, its own wheel window, and doors under it.
  const tz = 0.2, half = 6.9; pitched(D, [-17.4, tz], [16.2, tz], half + 0.2, E, RIDGE - 0.3, slate, M.SHINGLE, { wall: stone, wallCode: ST }); p.slopes([-17.4, tz], [16.2, tz], half, E, RIDGE - 0.3); const arms: XZ[] = [[-17.3, tz - half], [-17.3, tz + half], [16.1, tz + half], [16.1, tz - half]]; walls(D, arms, low - 0.4, E, stone, ST); p.block(arms, -1, E); D.box(-0.6, RIDGE - 0.24, tz, 33, 0.2, 0.3, copper, G);
  for (const s of [1, -1]) { const x = s > 0 ? 16.25 : 17.5; p.frame(s * x, 0, tz, s > 0 ? 0 : Math.PI); wheelGable(p, half, E, RIDGE + 0.2, 3.0, 12.2, 8.2); doorway(p, 5.0, 1.3, 5.4, 7.9, 0.95, s > 0 ? 1.0 : 1.0, 3.5); p.frame(); }
  // The front.
  p.frame(0, 0, front, -Q); wheelGable(p, 4.7, 16.4, 21.6, 3.55, 13.6, 8.8); doorway(p, 7.4, 2.4, 6.6, 11.2, 1.75, FLOOR, 4.9); p.board(2.2, 0.5, (c, w, h) => { box(c, 0, 0, w, h, '#968e7d'); write(c, 'ST VINCENT DE PAUL', w / 2, h / 2, w * 0.92, h * 0.6, '#e4dcc8', { font: SERIF, weight: 700 }); }, 1.86, 5.35, 0, { on: true, px: 90 }); p.frame();
  for (const s of [1, -1]) tower(p, s * (W - 3.2 + 0.05), front - 3.2, s > 0 ? 0 : 2);
  // Wide steps on three sides, up to the doors.
  const n = 9; for (let i = 0; i < n; i++) { const e = (n - 1 - i) * 0.36, h = ((i + 1) * FLOOR) / n; D.box(0, h / 2 - 0.3, front + 1.2 + e / 2, 9.4 + e * 1.6, h + 0.6, 2.9 + e, pale, CUT, 'b'); }
  { p.floor(-4.7, front - 0.2, 4.7, front + 2.65, FLOOR, pale, CUT, 0.1); p.stairs(0, 0, front + 5.55, 0, FLOOR, front + 2.65, 9.4, pale, CUT); }
  { const q = k.at(X + 16.25, Z + tz, 0, p.y); q.floor(0.4, -1.8, 1.9, 1.8, 1, pale, CUT, 1.4); steps(q, 1.9, 3.5, 1, 0, 3.6, pale, [1.7, -1.7]); }
  { const q = k.at(X, Z + S0, -Q, p.y); path(q, 5.4, 13, -4.6, 4.6, 0xc9c1b0); }
  p.frame();
  // A lantern of copper on the choir, and the stone with the cross on the lawn at the corner.
  D.cyl(-0.8, -24.6, low, low + 1.4, 3.6, 0.5, 8, copper, M.TILE); p.block([[-14, -23], [12, -23], [12, -13], [-14, -13]], low, low + 0.1);
  { const m = k.at(-307.6, -219.4, -0.6), S = m.draw; S.cyl(0, 0, -0.1, 0.06, 2, 2, 18, 0xb09a6a, M.ROCK); m.box(0, 0.35, 0, 1.0, 0.7, 1.9, 0xc4ab93, CUT, 'b'); S.box(0, 0.78, 0, 1.15, 0.18, 2.05, pale, CUT); m.box(0, 1.6, 0, 0.62, 1.7, 1.3, dim, CUT, 'b'); S.box(0, 2.5, 0, 0.8, 0.2, 1.5, pale, CUT); for (const a of [1, -1]) { S.box(a * 0.33, 1.62, 0, 0.05, 1.15, 0.9, 0x3f5560, G); S.box(a * 0.37, 1.62, 0, 0.04, 0.8, 0.13, 0x9fb0b4, G); S.box(a * 0.37, 1.72, 0, 0.04, 0.13, 0.5, 0x9fb0b4, G); } }
}

// ---------------------------------------------------------------- Byrne Hall ----
const BYRNE: XZ[] = [[-381.76, -268.24], [-380.43, -213.46], [-358.73, -213.99], [-359.6, -250.2], [-358.59, -250.22], [-358.52, -247.71], [-346.09, -248.02], [-345.17, -265.75], [-344.55, -265.76], [-344.84, -277.58], [-361.8, -277.18], [-361.59, -268.73]];
export const byrne = { ring: BYRNE };
/** Gable of the university's first house: shoulders, a curve, a cross; a tall arched window in it. */
function curved(p: Place, z: number, w: number, y0: number, y1: number, wide = 3.2) {
  const D = p.draw, h = w / 2, line: [number, number][] = [[h, y0], [h, y0 + 0.9], [h * 0.82, y0 + 1.2], [h * 0.66, y0 + 2.2], [h * 0.36, y0 + (y1 - y0) * 0.72], [h * 0.2, y1 - 0.9], [h * 0.2, y1 - 0.4], [h * 0.1, y1]], x = 0.5;
  for (let i = 0; i + 1 < line.length; i++) { const [a, ya] = line[i], [b, yb] = line[i + 1]; if (yb - ya < 0.01) continue; D.quad([x, ya, z + a], [x, ya, z - a], [x, yb, z - b], [x, yb, z + b], stone, ST); D.quad([-0.4, ya, z - a], [-0.4, ya, z + a], [-0.4, yb, z + b], [-0.4, yb, z - b], stone, ST); for (const s of [1, -1]) bar(D, [0.05, ya, z + s * a], [0.05, yb + 0.05, z + s * b], 0.34, pale, CUT); if (i && ya > y0 + 1.1) D.quad([-0.4, ya, z + a], [x, ya, z + a], [x, yb, z + b], [-0.4, yb, z + b], stone, ST); }
  D.box(0.05, y1 + 0.15, z, 0.7, 0.4, 0.9, pale, CUT); cross(D, 0.05, z, y1 + 0.3, 1.5, pale, CUT, Q);
  light(D, 16.8, z, wide, 7.4, { arch: true, cols: 3, rows: 4, glass: 0x5a7a90, frame: 0xb8c4c8, trim: pale, ring: 0.4, x, lit: 1 }); D.box(x + 0.06, 21, z, 0.12, 0.16, wide, 0xb8c4c8, 0, 'k');
}
export function hall(k: Kit) {
  const y = k.ground(-383.5, -240), EAVE = 21.2, F = [0.35, 3.2, 7.35, 11.5, 15.9];
  const row = (S: Shape, e: number, single = false) => { light(S, F[0], e, 1.25, 1.35, { frame: 0xd8d8cf, trim: pale, rows: 1, cols: 2, sill: false }); for (const [i, h] of [[1, 2.6], [2, 2.6], [3, 2.6]]) light(S, F[i], e, single ? 1.1 : 1.3, h, { frame: 0xe2e0d8, trim: pale, head: 0.3 }); light(S, F[4], e, 1.2, 2.5, { arch: true, frame: 0xe2e0d8, trim: pale, ring: 0.2 }); };
  const { p } = body(k, { ring: BYRNE, y, h: EAVE, wall: stone, code: ST, parapet: 0.3, coping: copper, roof: 0x6a6f70 }, (S, l, i, q) => {
    face(S, 0, -l / 2, l / 2, -1, EAVE, stone, ST); course(S, 1.1, l, 3.2, dim, 0.12); course(S, 2.75, l, 0.26, pale, 0.3); course(S, 6.9, l, 0.24, pale, 0.18); course(S, 15.2, l, 0.4, pale, 0.3); if (l > 3) teeth(S, 0, [[-l / 2, EAVE - 0.3], [l / 2, EAVE - 0.3]], 0, 0.3, 0.55, 0.36, 1.6, pale); course(S, EAVE - 0.1, l, 0.34, copper, 0.95);
    if (l < 3) return; const street = i === 0 || i === 1;
    if (i === 0) { // Kenmore: a pavilion with a gable, two doors under small gables beside it
      for (const e of [-24.2, -21.2, -17.2, -14.2, -11.2, 5.4, 8.4, 11.4, 15.4, 18.6, 21.8, 25]) row(S, e); S.box(0.25, EAVE / 2 - 0.5, -3, 0.5, EAVE + 1, 11.4, stone, ST, 'kb'); for (const v of [2.75, 6.9, 15.2]) S.box(0.3, v, -3, 0.62, 0.3, 11.5, pale, CUT, 'k');
      for (const e of [-7.2, 1.2]) { for (const [j, h] of [[1, 2.6], [2, 2.6], [3, 2.6]]) light(S, F[j], e, 1.2, h, { frame: 0xe2e0d8, trim: pale, head: 0.3, x: 0.5 }); light(S, F[4], e, 1.1, 2.5, { arch: true, frame: 0xe2e0d8, trim: pale, ring: 0.2, x: 0.5 }); } for (const e of [-4.6, -3, -1.4]) for (const j of [1, 2, 3]) light(S, F[j], e, 1.1, 2.6, { frame: 0xe2e0d8, trim: pale, head: 0.3, x: 0.5 }); curved(q, -3, 11.4, EAVE - 0.4, 28);
    } else if (i === 1) { // Webster: the end of the house is one gable
      S.box(0.25, EAVE / 2 - 0.5, 0, 0.5, EAVE + 1, 10.6, stone, ST, 'kb'); for (const v of [2.75, 6.9, 15.2]) S.box(0.3, v, 0, 0.62, 0.3, 10.7, pale, CUT, 'k'); for (const e of [-9.2, -7.1, 7.1, 9.2]) row(S, e, true); for (const e of [-3.9, -1.3, 1.3, 3.9]) { for (const [j, h] of [[1, 2.6], [2, 2.6], [3, 2.6]]) light(S, F[j], e, 1.2, h, { frame: 0xe2e0d8, trim: pale, head: 0.3, x: 0.5 }); light(S, F[0], e, 1.25, 1.35, { rows: 1, cols: 2, frame: 0xd8d8cf, sill: false, x: 0.55 }); } for (const e of [-3.9, 3.9]) light(S, F[4], e, 1.1, 2.5, { arch: true, frame: 0xe2e0d8, trim: pale, ring: 0.2, x: 0.5 }); curved(q, 0, 10.6, EAVE - 0.4, 28);
    } else for (const e of spots(l, Math.max(1, Math.floor(l / 3.3)))) row(S, e, true);
    if (street && i === 0) for (const e of [7.0 + 6.4, -19.2 + 0]) { // porches
      S.box(1.0, 2.4, e, 2.0, 6.2, 3.8, stone, ST, 'kb'); for (const s of [1, -1]) { bar(S, [2.0, 5.4, e + s * 2.1], [2.0, 7.5, e], 0.34, pale, CUT); const a = [0, 5.4, e + s * 1.95], b = [2, 5.4, e + s * 1.95], c = [2, 7.35, e], d = [0, 7.35, e]; if (s > 0) S.quad(a, b, c, d, slate, M.SHINGLE); else S.quad(b, a, d, c, slate, M.SHINGLE); } S.quad([2, 5.4, e + 1.9], [2, 5.4, e - 1.9], [2, 7.3, e], [2, 7.3, e], stone, ST);
      fill(S, 2.03, 1.3, e, 1.05, 2.0, 0x2b2320, 0, 10); ring(S, 2.0, 1.3, e, 1.05, 0.4, 2.0, 0.18, pale, CUT, { n: 10 }); for (const s of [1, -1]) S.box(2.07, 2.4, e + s * 0.5, 0.06, 2.2, 0.9, 0x5a2f22, M.BOARDS, 'kb'); q.bump(0, 2.0, e - 1.9, e + 1.9, -1, 5.4);
    }
  });
  { const [a, b] = [BYRNE[0], BYRNE[1]], c: XZ = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (const e of [13.4, -19.2]) { const q = k.at(c[0] - e * 0.024, c[1] - e, Math.PI, p.y); q.floor(1.4, -1.3, 2.3, 1.3, 1.3, pale, CUT, 1.6); steps(q, 2.3, 4.3, 1.3, 0, 2.6, pale, [], 'low'); } }
  // Roofs of slate with hips, and the plant house between them.
  const o = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }; p.frame();
  roofed(p, o(-370.75, -267.8), o(-369.6, -214.2), 10.2, EAVE, 26.4, slate, M.SHINGLE, { hipA: 8, hipB: 0, wall: stone, wallCode: ST }); roofed(p, o(-368, -262.6), o(-345.2, -263), 6.2, EAVE, 25.4, slate, M.SHINGLE, { hipA: 0, hipB: 5, wall: stone, wallCode: ST });
  { const [u, v] = o(-370.4, -250); p.draw.box(u, 26.2, v, 5, 2.4, 11, 0x5d6a68, M.LOUVER, 'b'); p.draw.box(u, 27.5, v, 6, 0.3, 12, copper, G); }
}
