import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { foot } from './churches';
import { label, SERIF, type Kit } from './kit';
import { arc } from './masonry';
import { bar, cross, square, stage } from './roofs';

/** The two churches of the Holy Trinity, the Polish one and the Orthodox one, drawn after photographs. St. Mary of the Angels and
 *  St. Stanislaus Kostka are in files of their own. */
const CUT = M.CONCRETE, G = M.GLOSS, ROOF = M.SHINGLE, GOLD = 0xc9a24a, Q = Math.PI / 2;

/** Origin (front door), ground height and turn of each church. +x points out of the front. */
const AT = {
  orthodox: [-2653.9, 6.2, 1996.6, Math.PI + 0.0325],
} as const;
type Name = keyof typeof AT;
const site = (k: Kit, n: Name) => { const [x, y, z, a] = AT[n]; return k.at(x, z, a, y); };

// ------------------------------------------------------------ pieces ----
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
