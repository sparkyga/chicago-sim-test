import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { around, core, foot, rect } from './churches';
import { person } from './figures';
import { box, label, railing, SERIF, write, type Kit } from './kit';
import { arc, balusters, lantern, steps, urn } from './masonry';
import { bar, cross, pitched, roofed, square, stage } from './roofs';
import { light, rose, sash } from './windows';

/** The two churches of the Holy Trinity, the Polish one and the Orthodox one, drawn after photographs. St. Mary of the Angels and
 *  St. Stanislaus Kostka are in files of their own. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, ROOF = M.SHINGLE, BRONZE = 0x4b4139, GOLD = 0xc9a24a, DARK = 0x20262b, Q = Math.PI / 2;

/** Origin (front door), ground height and turn of each church. +x points out of the front. */
const AT = {
  trinity: [-1055, 5, 1962.8, -0.01], orthodox: [-2653.9, 6.2, 1996.6, Math.PI + 0.0325],
} as const;
type Name = keyof typeof AT;
const site = (k: Kit, n: Name) => { const [x, y, z, a] = AT[n]; return k.at(x, z, a, y); };

// ------------------------------------------------------------ pieces ----
/** Round window with stone tracery: a cross of bars and a small ring in each corner. */
function wheel(D: Shape, x: number, y: number, z: number, r: number, trim: number, o: { rings?: number; ring?: number } = {}) {
  const { rings = 4, ring = r * 0.2 } = o, tones = [0x2b435d, 0x36536f, 0x28443b, 0x604b24];
  D.disc(x + 0.03, y, z, r, 24, 0x22303f, M.TAIL); arc(D, x, y, z, r, r + ring, 0.24, trim, CUT, 0, Math.PI * 2, 24);
  if (rings === 4) { for (const u of [-0.32, 0.32]) { const l = r * Math.sqrt(1 - u * u) * 2; D.box(x + 0.09, y + u * r, z, 0.1, r * 0.07, l, trim, 0, 'k'); D.box(x + 0.09, y, z + u * r, 0.1, l, r * 0.07, trim, 0, 'k'); } arc(D, x, y, z, r * 0.24, r * 0.32, 0.16, trim, 0, 0, Math.PI * 2, 12); }
  else arc(D, x, y, z, r * 0.44, r * 0.53, 0.16, trim, 0, 0, Math.PI * 2, 16);
  D.disc(x + 0.06, y, z, r * 0.24, 12, 0x604b24, M.TAIL);
  for (let i = 0; i < rings; i++) { const a = ((i + 0.5) / rings) * Math.PI * 2, q = rings === 4 ? r * 0.68 : r * 0.76, s = rings === 4 ? r * 0.19 : (r * 2.05) / rings, c = [y + Math.sin(a) * q, z + Math.cos(a) * q]; D.disc(x + 0.06, c[0], c[1], s, 10, tones[i % 4], M.TAIL); arc(D, x, c[0], c[1], s, s * 1.3, 0.14, trim, 0, 0, Math.PI * 2, 10); }
}
/** Bell opening: a dark arch in a broad stone surround, with a column in the middle and a ring over it. */
function bells(D: Shape, x: number, y: number, w: number, h: number, trim: number, o: { louvers?: boolean; z?: number } = {}) {
  const r = w / 2, s = y + h - r, z = o.z ?? 0;
  light(D, x, y, z, w, h, { trim, plain: DARK }); arc(D, x, s, z, r, r + 0.42, 0.26, trim, CUT); for (const e of [1, -1]) D.box(x + 0.13, y + (s - y) / 2, z + e * (r + 0.21), 0.26, s - y, 0.42, trim, CUT, 'kb');
  D.box(x + 0.12, y + (s - y) / 2, z, 0.16, s - y, 0.2, trim, 0, 'k'); D.box(x + 0.12, s, z, 0.18, 0.16, w, trim, 0, 'k'); arc(D, x, s + r * 0.45, z, r * 0.2, r * 0.34, 0.18, trim, 0, 0, Math.PI * 2, 10);
  if (o.louvers) for (let i = 1; i < 7; i++) D.box(x + 0.09, y + ((s - y) * i) / 7, z, 0.1, 0.1, w - 0.1, 0x6b5f50, 0, 'k');
  D.box(x + 0.16, y - 0.14, z, 0.34, 0.28, w + 1.1, trim, CUT, 'k');
}
/** Eaves that rise to a point over the middle of each side, as the carpenters' roofs of the Russian north do, and the tent roof on them. */
function peaked(S: Shape, x: number, z: number, r: number, y: number, lift: number, top: number, rt: number, over: number, roof: number, trim: number, wall: number) {
  const n = 8, t = Math.PI / 8, P = (a: number, q: number, h: number) => [x + Math.cos(a) * q, h, z + Math.sin(a) * q], cs = Math.cos(t);
  for (let i = 0; i < n; i++) {
    const a = t + (i / n) * Math.PI * 2, b = a + Math.PI / 4, m = (a + b) / 2, R = r + over, A = P(a, R, y - 0.1), C = P(b, R, y - 0.1), E = P(m, R * cs, y + lift), a1 = P(a, rt, top), b1 = P(b, rt, top), dn = (q: number[]) => [q[0], q[1] - 0.34, q[2]];
    // Roof over each half of the side, then the board along the eaves and the wall under the point.
    S.quad(E, A, a1, a1, roof, ROOF, true); S.quad(C, E, b1, b1, roof, ROOF, true); S.quad(E, a1, b1, b1, roof, ROOF, true);
    S.quad(dn(E), dn(A), A, E, trim, 0, true); S.quad(dn(C), dn(E), E, C, trim, 0, true);
    const w0 = P(a, r, y - 0.5), w1 = P(b, r, y - 0.5), wm = P(m, r * cs, y + lift - 0.34); S.quad(w1, w0, wm, wm, wall, CUT, true);
    S.quad(P(a, r, y - 0.4), dn(A), dn(E), wm, trim, 0, true); S.quad(dn(C), P(b, r, y - 0.4), wm, dn(E), trim, 0, true);
    S.beam(P(a, R * 0.96, y), a1, 0.13, trim); // the hips are boards too
  }
}
/** Window under a small pointed hood of painted wood. */
function hooded(D: Shape, x: number, y: number, z: number, w: number, h: number, trim: number, n = 2, m = 4) {
  D.box(x + 0.03, y + h / 2, z, 0.06, h, w, 0x2b343b, M.WINDOW, 'k');
  for (const s of [1, -1]) { D.box(x + 0.1, y + h / 2, z + s * (w / 2 + 0.1), 0.2, h, 0.22, trim, 0, 'k'); const a = [x + 0.2, y + h - 0.05, z + s * (w / 2 + 0.42)], b = [x + 0.2, y + h + w * 0.42 + 0.3, z]; D.beam(a, b, 0.24, trim); }
  D.quad([x + 0.04, y + h, z + w / 2], [x + 0.04, y + h, z - w / 2], [x + 0.04, y + h + w * 0.42, z], [x + 0.04, y + h + w * 0.42, z], 0x2b343b, M.GLASS);
  D.box(x + 0.12, y - 0.1, z, 0.28, 0.2, w + 0.6, trim, 0, 'k'); for (let i = 1; i < n; i++) D.box(x + 0.08, y + h / 2, z - w / 2 + (w * i) / n, 0.08, h, 0.09, trim, 0, 'k'); for (let i = 1; i <= m; i++) D.box(x + 0.08, y + (h * i) / m, z, 0.08, 0.08, w, trim, 0, 'k');
}

// ------------------------------------------------- seen from everywhere ----
/** Towers and domes, in world coordinates, which show from far beyond the detailed blocks. */
export function polishSteeples(S: Shape) {
  const at = (n: Name) => { const [x, y, z, a] = AT[n]; S.at(x, y, z, a); };
  at('trinity');
  { // Square belfry, open octagon, bronze dome with round eyes.
    const b = 0xbca88a, st = 0xd8cdb4, X = -3.9, t = Math.PI / 8;
    for (const s of [1, -1]) {
      const z = s > 0 ? 13.9 : -13.8;
      S.box(X, 21.9, z, 6.6, 7.4, 6.8, b, B, 'tb'); S.box(X, 25.5, z, 7.6, 0.5, 7.8, st, CUT); S.box(X, 25.95, z, 8.1, 0.4, 8.3, st, CUT); S.box(X, 26.5, z, 6.4, 0.8, 6.6, st, CUT, 'b');
      for (const i of [1, -1]) for (const j of [1, -1]) { square(S, X + i * 3, z + j * 3.1, 26.9, 28.9, 0.55, 0.16, st, CUT); S.box(X + i * 3, 22.1, z + j * 3.1, 1.1, 5.6, 1.1, st, CUT, 'tb'); S.box(X + i * 3, 24.6, z + j * 3.1, 1.35, 0.6, 1.35, st, CUT); }
      stage(S, X, z, 26.6, 28, 2.75, 2.75, 8, b, B, { turn: t, cap: true }); stage(S, X, z, 28, 31, 1.5, 1.5, 8, 0x2a2521, 0, { turn: t });
      for (let i = 0; i < 8; i++) { const a = t + (i / 8) * Math.PI * 2; bar(S, [X + Math.cos(a) * 2.5, 27.8, z + Math.sin(a) * 2.5], [X + Math.cos(a) * 2.5, 31.2, z + Math.sin(a) * 2.5], 0.66, b, B); }
      stage(S, X, z, 30.5, 31.5, 2.8, 2.8, 8, b, B, { turn: t }); stage(S, X, z, 31.5, 32, 3.35, 3.35, 8, st, CUT, { turn: t, cap: true });
      S.ball(X, 32, z, 2.95, 3.1, 2.95, 16, BRONZE, G, 0, 1); for (let i = 0; i < 4; i++) { const a = i * Q; S.tube([[X + Math.cos(a) * 2, 33.2, z + Math.sin(a) * 2], [X + Math.cos(a) * 3.15, 33.2, z + Math.sin(a) * 3.15]], [0.85, 0.85], 12, BRONZE, G); S.tube([[X + Math.cos(a) * 3.1, 33.2, z + Math.sin(a) * 3.1], [X + Math.cos(a) * 3.2, 33.2, z + Math.sin(a) * 3.2]], [0.55, 0.55], 12, 0x1f1b18); }
      S.cyl(X, z, 34.9, 35.6, 0.42, 0.26, 8, BRONZE, G); cross(S, X, z, 35.6, 2.6, 0x5d3f34, 0, Q);
    } }
  at('orthodox');
  { // Louis Sullivan's octagon and bell tower: pointed eaves, a slender neck and a gilded onion on each.
    const w = 0xe9dfca, wood = 0x9a6a4c, roof = 0x5b5650, t = Math.PI / 8, X = -19, T = -3.4;
    const onion = (x: number, y: number, r: number) => { S.tube([[x, y, 0], [x, y + r * 0.3, 0], [x, y + r * 0.95, 0], [x, y + r * 1.55, 0], [x, y + r * 1.95, 0], [x, y + r * 2.5, 0]], [r * 0.5, r * 0.88, r * 1.06, r * 0.78, r * 0.3, 0.07], 14, GOLD, G); const h = r * 1.8, q = y + r * 2.4; bar(S, [x, q, 0], [x, q + h, 0], 0.13, GOLD, G); bar(S, [x, q + h * 0.62, -h * 0.3], [x, q + h * 0.62, h * 0.3], 0.13, GOLD, G); bar(S, [x, q + h * 0.84, -h * 0.16], [x, q + h * 0.84, h * 0.16], 0.1, GOLD, G); bar(S, [x, q + h * 0.36, -h * 0.2], [x, q + h * 0.24, h * 0.2], 0.1, GOLD, G); };
    const neck = (x: number, y0: number, y1: number, r: number) => { stage(S, x, 0, y0, y1, r * 0.8, r * 0.8, 8, 0x4b3a2e, 0, { turn: t }); for (let i = 0; i < 8; i++) { const a = t + (i / 8) * Math.PI * 2; bar(S, [x + Math.cos(a) * r, y0, Math.sin(a) * r], [x + Math.cos(a) * r * 0.94, y1, Math.sin(a) * r * 0.94], r * 0.3, wood); } stage(S, x, 0, y1 - 0.12, y1 + 0.14, r * 1.35, r * 1.2, 8, GOLD, G, { turn: t, cap: true }); stage(S, x, 0, y0 - 0.1, y0 + 0.16, r * 1.4, r * 1.3, 8, wood, 0, { turn: t, cap: true }); };
    stage(S, X, 0, 9.5, 13.5, 6.6, 6.6, 8, w, CUT, { turn: t }); for (let i = 0; i < 8; i++) { const a = t + (i / 8) * Math.PI * 2; bar(S, [X + Math.cos(a) * 6.6, 10, Math.sin(a) * 6.6], [X + Math.cos(a) * 6.6, 13.5, Math.sin(a) * 6.6], 0.24, wood); }
    peaked(S, X, 0, 6.6, 13.6, 0.95, 17.6, 0.75, 1, roof, wood, w); neck(X, 17.5, 19.2, 0.62); onion(X, 19.3, 1.12);
    // Tower: closed shaft, belfry between posts, a flared skirt, a small storey of lattice windows, the tent.
    stage(S, T, 0, 8, 13.4, 3.12, 2.95, 8, w, CUT, { turn: t, cap: true }); stage(S, T, 0, 13.3, 13.6, 3.3, 3.3, 8, wood, 0, { turn: t, cap: true });
    for (let i = 0; i < 8; i++) {
      const a = t + (i / 8) * Math.PI * 2, b = a + Math.PI / 4, P = (q: number, r: number, y: number) => [T + Math.cos(q) * r, y, Math.sin(q) * r];
      bar(S, P(a, 2.8, 13.5), P(a, 2.8, 16.9), 0.36, wood); bar(S, P(a, 2.8, 14.45), P(b, 2.8, 14.45), 0.16, wood); S.quad(P(a, 2.75, 13.6), P(b, 2.75, 13.6), P(b, 2.75, 14.4), P(a, 2.75, 14.4), w, CUT, true);
      for (const [u, v] of [[a, b], [b, a]]) { const m = u + (v - u) * 0.34; bar(S, P(u, 2.8, 15.7), P(m, 2.72, 16.7), 0.14, wood); }
      S.quad(P(a, 3.95, 16.6), P(b, 3.95, 16.6), P(b, 3.95, 17.05), P(a, 3.95, 17.05), wood, 0, true); S.quad(P(a, 3.95, 17.05), P(b, 3.95, 17.05), P(b, 2.35, 17.75), P(a, 2.35, 17.75), roof, ROOF, true); S.quad(P(a, 2.6, 16.9), P(b, 2.6, 16.9), P(b, 3.95, 16.6), P(a, 3.95, 16.6), wood, 0, true);
      bar(S, P(a, 2.3, 17.6), P(a, 2.3, 20), 0.34, wood);
    }
    S.ball(T, 15.5, 0, 0.5, 0.6, 0.5, 10, 0x8a6a3a, G); S.cyl(T, 0, 14.7, 15.1, 0.72, 0.55, 12, 0x8a6a3a, G); S.beam([T, 15.9, -2.6], [T, 15.9, 2.6], 0.16, wood); stage(S, T, 0, 16.75, 16.95, 2.7, 2.7, 8, wood, 0, { turn: t });
    stage(S, T, 0, 17.6, 19.9, 2.2, 2.2, 8, 0x6a5444, M.LOUVER, { turn: t }); peaked(S, T, 0, 2.2, 19.8, 0.95, 23.4, 0.48, 0.8, roof, wood, wood); neck(T, 23.3, 24.7, 0.46); onion(T, 24.8, 1.02);
  }
}

// ------------------------------------------------------------ up close ----
export function trinity(k: Kit) {
  const p = site(k, 'trinity'), D = p.draw, b = 0xbca88a, st = 0xbca88a, trim = 0xd8cdb4, roof = 0x606b66, Y = 1.9;
  // Aisles, nave, crossing and choir.
  p.box(-28, 7, 0.9, 40.8, 15.4, 27.2, st, B, 'tb'); p.box(-26, 9.5, 0.2, 46, 20.4, 15.8, st, B, 'tb'); D.box(-26, 20.2, 0.2, 46.2, 0.5, 16.4, trim, CUT, 't');
  roofed(p, [-3, 0.2], [-49, 0.2], 8.1, 20.4, 25, roof, ROOF, { wall: st, wallCode: B }); core(D, -47.8, -8.2, 12.8, 14.2, 0.9); core(D, -48.4, -3.6, 7.3, 20, 0.2); core(D, -40, -29.2, 17, 17, 0.9);
  for (const s of [1, -1]) { const z = 0.9 + s * 13.6, c = 0.2 + s * 7.9, e = [[-7.6, 14.7, z], [-48.4, 14.7, z], [-48.4, 18, c], [-7.6, 18, c]]; if (s > 0) D.quad(e[1], e[0], e[3], e[2], roof, ROOF, true); else D.quad(e[0], e[1], e[2], e[3], roof, ROOF, true); for (const x of [-48.4, -7.6]) D.quad([x, 14.7, z], [x, 14.7, c], [x, 18, c], [x, 18, c], st, B, true); D.box(-28, 14.6, z + s * 0.12, 41, 0.5, 0.5, trim, CUT); }
  p.box(-34.6, 8.4, 0.9, 12, 18.2, 35.4, st, B, 'tb'); roofed(p, [-34.6, 18.6], [-34.6, -16.8], 6.1, 17.5, 21.6, roof, ROOF, { wall: st, wallCode: B });
  for (const [z, s] of [[18.6, 1], [-16.8, -1]]) { D.box(-34.6, 17.4, z + s * 0.1, 12.6, 0.6, 0.7, trim, CUT); for (const e of [1, -1]) bar(D, [-34.6 + e * 6.3, 17.6, z + s * 0.1], [-34.6, 21.9, z + s * 0.1], 0.5, trim, CUT); p.frame(-34.6, 0, z, -s * Q); light(D, 0, 4.4, 0, 3.4, 10, { trim }); for (const u of [-3.9, 3.9]) light(D, 0, 4.4, u, 1.5, 8, { trim, tone: 3 }); p.frame(); }
  p.box(-53, 5.5, 1.8, 9.4, 12.4, 26.4, st, B, 'b'); D.box(-53, 11.6, 1.8, 9.7, 0.4, 26.7, trim, CUT, 'b');
  for (const s of [1, -1]) { p.frame(0, 0, 0.9 + s * 13.6, -s * Q); for (const x of [-11.5, -17.5, -23.5, -45]) light(D, 0, 4, s > 0 ? -x : x, 2, 7.6, { trim, tone: -Math.round(x) }); p.frame(0, 0, 0.2 + s * 7.9, -s * Q); for (const x of [-9, -14.5, -20, -25.5, -44.5]) sash(D, 0, 18.3, s > 0 ? -x : x, 1.6, 1.3, trim); p.frame(); }
  p.frame(-57.7, 0, 1.8, Math.PI); for (const z of [-10.4, -6.2, -2.1, 2.1, 6.2, 10.4]) light(D, 0, 2.8, z, 1.7, 6.2, { trim, plain: 0x2b343b }); p.frame(); for (const s of [1, -1]) { p.frame(-53, 0, 1.8 + s * 13.2, -s * Q); for (const z of [-2.4, 2.4]) light(D, 0, 2.8, z, 1.7, 6.2, { trim, plain: 0x2b343b }); p.frame(); } p.frame(-49, 0, 0.2, Math.PI); rose(D, 0, 17, 0, 1.7, trim); p.frame();
  for (const [a, c, d, e] of [[-48.4, -7.6, -12.7, 14.5], [-40.6, -28.6, -16.8, 18.6], [-57.7, -48.3, -11.4, 15]]) foot(p, a, c, d, e, 0.1); for (const z of [13.9, -13.8]) foot(p, -7.7, -0.1, z - 3.9, z + 3.9, 0.22);
  // A portico of four columns up a flight of steps, a pediment, and the gable with the statue behind it.
  p.box(-2.6, 8.7, 0, 1.6, 19, 19.8, b, B, 'kb'); D.box(-2.2, 0.5, 0, 2.4, 2, 19.8, trim, CUT, 'kb');
  p.box(-0.9, Y / 2 - 0.3, 0, 3.4, Y + 0.6, 14.6, trim, CUT, 'kb'); steps(p, 0.8, 4.4, Y, 0.12, 9.4, trim, [-2.4, 2.4]);
  for (const z of [-6.3, -2.15, 2.15, 6.3]) { p.column(-0.1, z, Y, 11.2, 0.52, trim, CUT, 14); D.box(-0.1, Y + 0.2, z, 1.35, 0.4, 1.35, trim, CUT); D.cyl(-0.1, z, 10.4, 11.3, 0.46, 0.8, 12, trim, CUT); D.box(-0.1, 11.35, z, 1.4, 0.22, 1.4, trim, CUT); }
  p.box(-0.95, 12.2, 0, 2.9, 1.5, 14.8, trim, CUT); D.box(-0.85, 13.1, 0, 3.5, 0.35, 15.8, trim, CUT); pitched(D, [0.55, 0], [-1.9, 0], 7.5, 13.3, 16.1, trim, CUT, { wall: b, wallCode: B }); for (const s of [1, -1]) bar(D, [0.7, 13.35, s * 7.8], [0.7, 16.25, 0], 0.42, trim, CUT); p.slopes([0.6, 0], [-1.9, 0], 7.7, 13.2, 16.2);
  p.board(12.4, 0.95, (c, W, H) => { box(c, 0, 0, W, H, '#cfc3a8'); write(c, 'KOŚCIÓŁ · ŚWIĘTEJ · TRÓJCY', W / 2, H / 2, W * 0.96, H * 0.72, '#e0b23c', { font: SERIF, weight: 700, outline: '#7a6238' }); }, 0.515, 12.2, 0, { px: 80 });
  // Three doors with a small pediment each, a barred window and a lantern over them.
  for (const z of [-4.2, 0, 4.2]) { p.frame(-1.8, Y, z); D.box(0.1, 1.7, 0, 0.2, 3.4, 2.7, trim, CUT, 'kb'); for (const s of [1, -1]) D.box(0.22, 1.3, s * 0.48, 0.06, 2.6, 0.92, 0x3f3630, M.BOARDS, 'kb'); D.box(0.21, 2.95, 0, 0.05, 0.6, 1.9, 0x604b24, M.TAIL, 'k'); pitched(D, [0.5, 0], [0, 0], 1.55, 3.5, 4.2, trim, CUT); D.box(0.1, 6.3, 0, 0.2, 1.7, 2.7, trim, CUT, 'k'); D.box(0.22, 6.3, 0, 0.05, 0.75, 1.4, 0x604b24, M.TAIL, 'k'); for (const u of [-0.35, 0, 0.35]) D.box(0.26, 6.3, u, 0.05, 0.75, 0.05, trim, 0, 'k'); p.frame(); lantern(p, -1.4, z, Y + 5); }
  for (const s of [1, -1]) { wheel(D, -1.8, 10, s * 8.7, 0.62, trim, { ring: 0.4 }); D.box(-1.68, 5.6, s * 8.7, 0.24, 3.6, 1.9, trim, CUT, 'k'); D.box(-1.55, 5.6, s * 8.7, 0.05, 3, 1.3, 0x2b343b, M.GLASS, 'k'); D.box(-1.7, 15.6, s * 8.8, 0.3, 1.5, 1.9, trim, CUT, 'k'); D.box(-1.54, 15.6, s * 8.8, 0.04, 1, 1.4, 0xa8967a, B, 'k'); }
  D.box(-2.2, 13.1, 0, 1.5, 0.4, 19.8, trim, CUT); D.box(-2.2, 18.2, 0, 1.8, 0.55, 20, trim, CUT); balusters(D, -1.9, -9.6, -7.2, 18.5, 1.1, trim); balusters(D, -1.9, 7.2, 9.6, 18.5, 1.1, trim); D.box(-2.2, 18.95, 0, 1, 1, 14, b, B, 'b'); D.box(-2.1, 19.5, 0, 1.3, 0.2, 14.4, trim, CUT); for (const s of [1, -1]) urn(D, -2, s * 6.9, 19.5, 0.75, trim);
  D.box(-2.4, 22.4, 0, 1.3, 5.8, 6.2, b, B, 'b'); for (const z of [-2.65, -1.75, 1.75, 2.65]) D.box(-1.7, 22.2, z, 0.4, 4.8, 0.5, trim, CUT, 'k'); D.box(-2.3, 20, 0, 1.7, 0.4, 6.6, trim, CUT); D.box(-2.3, 24.9, 0, 1.8, 0.45, 7, trim, CUT); pitched(D, [-1.45, 0], [-3.1, 0], 3.6, 25.1, 26.9, trim, CUT, { wall: b, wallCode: B }); for (const s of [1, -1]) bar(D, [-1.4, 25.2, s * 3.7], [-1.4, 27, 0], 0.3, trim, CUT); cross(D, -2.2, 0, 26.9, 2, 0xe6dfcf, CUT, Q);
  arc(D, -1.75, 22.9, 0, 0.95, 1.35, 0.3, trim, CUT); D.disc(-1.72, 22.9, 0, 0.95, 14, 0x8f7f66); D.box(-1.73, 21.9, 0, 0.04, 2, 1.9, 0x8f7f66, 0, 'k'); for (const s of [1, -1]) { D.box(-1.6, 21.9, s * 1.15, 0.3, 2, 0.4, trim, CUT, 'k'); for (let i = 0; i < 6; i++) { const a = (i / 6) * Q, c = ((i + 1) / 6) * Q, q = (t: number) => [-1.8, 19.6 + 2.6 * (1 - Math.sin(t)), s * (3.1 + 2.4 * (1 - Math.cos(t)))]; D.quad([-1.8, 19.6, s * 3.1], [-1.8, 19.6, s * 3.1], q(a), q(c), trim, CUT, true); bar(D, q(a), q(c), 0.34, trim, CUT); } }
  p.frame(-1.35, 20.9, 0); person(D, { k: 1.3, look: [0, 0.1], rh: [0.3, 1.35, 0.2], lh: [0.28, 1.1, -0.15] }, { skin: BRONZE, cloth: BRONZE, code: G, hem: 0.15, flare: 1.12, beard: true }); p.frame();
  // The towers: stone foot, brick with corner stones, a window in a frame under a small pediment, and the bell openings.
  for (const s of [1, -1]) {
    const z = s > 0 ? 13.9 : -13.8;
    p.box(-3.9, 8.8, z, 7.6, 18.6, 7.8, b, B, 'tb'); D.box(-3.9, 0.9, z, 8, 2.8, 8.2, trim, CUT, 'b'); D.box(-3.9, 13.6, z, 8.6, 0.6, 8.8, trim, CUT); D.box(-3.9, 18.4, z, 8, 0.5, 8.2, trim, CUT); p.block(rect(-7.7, -0.1, z - 3.9, z + 3.9), 8, 18.5); p.block(rect(-7.2, -0.6, z - 3.4, z + 3.4), 18, 26.5); p.block(rect(-6.6, -1.2, z - 2.7, z + 2.7), 26, 34); p.post(-3.9, z, 0.7, 33, 38);
    for (const i of [1, -1]) for (const j of [1, -1]) urn(D, -3.9 + i * 3.6, z + j * 3.7, 18.6, 0.75, trim);
    around(p, -3.9, z, 3.8, (E, i) => {
      const d = i % 2 ? 0.1 : 0;
      if (i !== 2) { E.box(d + 0.1, 5.3, 0, 0.2, 4, 2.4, trim, CUT, 'k'); E.box(d + 0.22, 5.3, 0, 0.05, 3.3, 1.7, 0x2b343b, M.WINDOW, 'k'); for (const y of [4.6, 5.9]) E.box(d + 0.25, y, 0, 0.05, 0.09, 1.7, trim, 0, 'k'); pitched(E, [d + 0.45, 0], [d, 0], 1.45, 7.4, 8.1, trim, CUT); E.box(d + 0.1, 10.2, 0, 0.2, 1.8, 2.1, trim, CUT, 'k'); E.box(d + 0.22, 10.2, 0, 0.05, 1.2, 1.5, 0x2b343b, M.WINDOW, 'k'); E.box(d + 0.25, 10.2, 0, 0.05, 1.2, 0.08, trim, 0, 'k'); E.box(d + 0.03, 1, 0, 0.42, 1, 1.7, 0x2b343b, M.GLASS, 'k'); }
      light(E, d, 14.4, 0, 1.3, 2.4, { trim, tone: 1 }); arc(E, d, 16.15, 0, 0.85, 1.25, 0.2, trim, CUT); pitched(E, [d + 0.55, 0], [d, 0], 3, 17.6, 18.9, trim, CUT); for (const e of [1, -1]) for (let j = 0; j < 9; j++) E.box(d + 0.05, 2.9 + j * 1.2, e * (j % 2 ? 3.42 : 3.3), 0.22, 0.7, j % 2 ? 0.95 : 1.2, trim, CUT, 'k');
      bells(E, d - 0.5, 19.9, 2.6, 4.9, trim); balusters(E, d - 0.2, -1.4, 1.4, 19.2, 1, trim); for (let j = 0; j < 7; j++) E.box(d + 0.35, 13.2, -3.6 + j * 1.2, 0.3, 0.25, 0.4, trim, CUT, 'k');
    });
  }
  // The iron fence along the sidewalk, open at the steps.
  for (const s of [1, -1]) railing(p, [[4.9, s * 5.2], [4.9, s * 9.7], [0.2, s * 9.7]], 1.5, 0x1d1f20);
}

export function orthodox(k: Kit) {
  const p = site(k, 'orthodox'), D = p.draw, w = 0xe9dfca, wood = 0x9a6a4c, roof = 0x5b5650, t = Math.PI / 8;
  const oct = (x: number, r: number): [number, number][] => Array.from({ length: 8 }, (_, i) => [x + Math.cos(t + (i / 8) * Math.PI * 2) * r, Math.sin(t + (i / 8) * Math.PI * 2) * r]);
  // Bell tower, which leans in a little, short nave, the square under the octagon, and the apse.
  stage(D, -3.4, 0, -0.5, 8.05, 3.42, 3.12, 8, w, CUT, { turn: t }); p.block(oct(-3.4, 3.35), -0.5, 14); p.block(oct(-3.4, 3), 14, 20); p.block(oct(-3.4, 1.4), 20, 24); p.post(-3.4, 0, 0.9, 24, 29);
  p.box(-8.4, 4.2, -0.3, 7.6, 9.4, 14, w, CUT, 'tb'); p.box(-19, 4.9, 0, 15.4, 10.8, 15.4, w, CUT, 'tb');
  // The nave roof swings up towards the tower like a boat.
  const curve = (s: number): [number, number][] => [[7.9, 8.5], [6.8, 8.55], [5.6, 8.9], [4.5, 9.7], [3.5, 10.8], [2.4, 11.6], [0, 12]].map(([z, y]) => [s * z - 0.3, y]);
  for (const s of [1, -1]) { const C = curve(s); for (let i = 0; i < C.length - 1; i++) { const [a, c] = [C[i], C[i + 1]], P = (x: number, q: [number, number], u = 0) => [x, q[1] + u, q[0]]; D.quad(P(-4.4, a), P(-12, a), P(-12, c), P(-4.4, c), roof, ROOF, true); D.quad(P(-4.3, a, -0.36), P(-4.3, c, -0.36), P(-4.3, c, 0.04), P(-4.3, a, 0.04), wood, 0, true); if (i > 0) D.quad([-4.6, 8, a[0]], [-4.6, 8, c[0]], P(-4.6, c, -0.05), P(-4.6, a, -0.05), w, CUT, true); } D.box(-8.2, 8.35, s * 7.45 - 0.3, 7.7, 0.4, 1, wood); }
  p.slopes([-4.6, -0.3], [-12, -0.3], 7.3, 8.6, 11.9);
  D.box(-19, 10.05, 0, 16.9, 0.45, 16.9, wood); D.box(-19, 10.32, 0, 17.1, 0.12, 17.1, 0x7c5239); square(D, -19, 0, 10.38, 11.7, 8.5, 5.4, roof, ROOF); p.block(oct(-19, 6.7), 10, 14); p.block(oct(-19, 3.6), 14, 17); p.post(-19, 0, 1.1, 17, 24);
  stage(D, -27, 0, -0.5, 8.2, 4.7, 4.7, 8, w, CUT, { turn: t }); peaked(D, -27, 0, 4.7, 8.2, 0.5, 11, 0.2, 0.6, roof, wood, w); p.block(oct(-27, 4.7), -0.5, 10);
  D.box(-8.4, 0.35, -0.3, 7.7, 1.5, 14.2, 0xc9bda5, CUT, 'tb'); D.box(-19, 0.35, 0, 15.6, 1.5, 15.6, 0xc9bda5, CUT, 'tb'); stage(D, -27, 0, -0.5, 1.1, 4.85, 4.85, 8, 0xc9bda5, CUT, { turn: t });
  // One great window in each long side, narrow ones along the nave, all under pointed hoods.
  for (const s of [1, -1]) { p.frame(-19, 0, s * 7.7, -s * Q); hooded(D, 0, 2.9, 0, 3, 5, wood, 4, 5); p.frame(-8.6, 0, -0.3 + s * 7, -s * Q); for (const z of [-1.7, 1.7]) hooded(D, 0, 3.6, z, 1.05, 3.2, wood); p.frame(); hooded(D, -4.6, 3.6, -0.3 + s * 5.2, 1.05, 3.2, wood); }
  foot(p, -12.2, -4.6, -7.3, 6.7, 0.1); foot(p, -26.7, -11.3, -7.7, 7.7, 0.14);
  // Windows of the drum and the apse, and the slits of the tower.
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, q = 6.6 * Math.cos(t); p.frame(-19 + Math.cos(a) * q, 0, -Math.sin(a) * q, a); hooded(D, 0, 10.9, 0, 1.05, 1.5, wood, 2, 1); }
  for (const e of [-1, 0, 1]) { p.frame(-27 + Math.cos(Math.PI + (e * Math.PI) / 4) * 4.34, 0, -Math.sin(Math.PI + (e * Math.PI) / 4) * 4.34, Math.PI + (e * Math.PI) / 4); hooded(D, 0, 3, 0, 1.1, 3, wood); }
  p.frame(); const f = -3.4 + 3.3 * Math.cos(t);
  for (const z of [-0.75, 0, 0.75]) { D.box(f - 0.02, 8.7, z, 0.12, 2.3, 0.42, 0x2b343b, M.WINDOW, 'k'); for (const s of [1, -1]) D.box(f, 8.7, z + s * 0.27, 0.2, 2.5, 0.12, wood, 0, 'k'); } D.box(f, 7.4, 0, 0.26, 0.16, 2.4, wood, 0, 'k'); D.box(f, 10, 0, 0.26, 0.16, 2.4, wood, 0, 'k');
  // The door under its canopy: a boat-shaped hood on brackets, sawn like lace, with a cross on top.
  D.box(f + 0.1, 1.5, 0, 0.16, 3.4, 2.1, 0x3a2016, M.BOARDS); for (const s of [1, -1]) { D.box(f + 0.18, 1.45, s * 0.5, 0.08, 2.8, 0.92, 0x9a5a30, M.BOARDS); D.box(f + 0.23, 1.3, s * 0.1, 0.05, 0.3, 0.05, GOLD, G); D.beam([f + 0.1, 2.5, s * 1.35], [f + 1.45, 3.3, s * 1.35], 0.16, wood); D.box(f + 0.12, 3, s * 1.35, 0.2, 1.3, 0.22, wood); }
  const L: [number, number][] = [[1.75, 3.15], [1.5, 3.2], [1.25, 3.5], [0.95, 4.15], [0.55, 4.65], [0, 4.95]];
  for (const s of [1, -1]) for (let i = 0; i < L.length - 1; i++) { const [a, c] = [L[i], L[i + 1]]; D.quad([f + 1.6, a[1], s * a[0]], [f - 0.05, a[1], s * a[0]], [f - 0.05, c[1], s * c[0]], [f + 1.6, c[1], s * c[0]], roof, ROOF, true); D.quad([f + 1.62, a[1] - 0.24, s * a[0] * 0.97], [f + 1.62, c[1] - 0.24, s * c[0] * 0.97], [f + 1.62, c[1] + 0.05, s * c[0]], [f + 1.62, a[1] + 0.05, s * a[0]], wood, 0, true); }
  for (let i = 0; i < 9; i++) { const z = -1.2 + i * 0.3, y = 3.25 + 1.3 * Math.sqrt(1 - Math.min(1, (z / 1.4) ** 2)); D.box(f + 1.58, (y + 3.3) / 2, z, 0.05, y - 3.1, 0.07, i % 2 ? GOLD : wood); } D.beam([f + 1.58, 3.15, 1.4], [f + 1.58, 3.15, -1.4], 0.14, wood); arc(D, f + 1.56, 3.5, 0, 0.42, 0.54, 0.1, GOLD, G, 0, Math.PI * 2, 14); cross(D, f + 1.5, 0, 4.95, 0.8, 0x4b3a2e, 0, Q);
  p.board(1.1, 0.7, label('HOLY TRINITY', '#f2dfae', '#33506a', { font: SERIF, weight: 700 }), f + 0.16, 2, 2.0 - 0.35, { px: 120 });
  // White garden walls on both sides of the way in.
  for (const s of [1, -1]) { p.box(0.9, 0.35, s * 5.6, 0.5, 1.5, 4.4, 0xe4dccb, CUT, 'b'); p.box(0.9, 0.6, s * 3.2, 0.7, 2, 0.7, 0xe4dccb, CUT, 'b'); square(D, 0.9, s * 3.2, 1.6, 2, 0.35, 0.05, 0xe4dccb, CUT); }
}
