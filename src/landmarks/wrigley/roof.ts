import { M } from '../../game/art';
import { C } from '../../world/classes';
import { flagMesh, number, plain, stripes, type Flag } from './flags';
import { drawFlag } from '../../game/art';
import { Kit, PAINT, frames, shade } from './kit';
import { FLAGPOLES, FRAMES, LOWROOF, MAST, POLES, ROOF, S_BACK, TOWERS, at, fieldY, type P2 } from './plan';

/** Height of a roof line of [s, y] corners at offset s. */
const heightOf = (line: P2[]) => (_: number, s: number) => { for (let i = 0; i + 1 < line.length; i++) if (s <= line[i + 1][0] || i === line.length - 2) return line[i][1] + ((line[i + 1][1] - line[i][1]) * (s - line[i][0])) / (line[i + 1][0] - line[i][0]); return 0; };
export const roofY = heightOf(ROOF), lowRoofY = heightOf(LOWROOF);
/** Straight stretches between two frames. */
const runs = (a: number, b: number): P2[] => { const f = frames(a, b); return f.slice(1).map((v, i): P2 => [f[i], v]); };
/** Raised vents on the lower roof, one bay each. */
const VENTS = [2, 8, 17, 22, 28, 33, 42, 48];

/** Main roof with its trusses, the lower roof over the gallery, and the light towers. */
export function roofs(): Kit {
  const K = new Kit(), [e0, ridge, e1] = ROOF, [l0, l1] = LOWROOF, th = 0.22, under = (f: typeof roofY) => (k: number, s: number) => f(k, s) - th, cream = shade(PAINT.cream, 0.68), g = shade(PAINT.steel, 0.95);
  for (const [a, b] of [[e0, ridge], [ridge, e1]]) K.sheet(0, FRAMES, a[0], b[0], roofY, PAINT.roof).walk(0, FRAMES, a[0], b[0], roofY, th, C.DECK).sheet(0, FRAMES, a[0], b[0], under(roofY), cream, M.BOARDS, true);
  K.face(0, FRAMES, e0[0], e0[1] - 0.4, e0[1] + 0.06, PAINT.steel).face(0, FRAMES, e1[0], e1[1] - 0.4, e1[1] + 0.06, PAINT.steel, 0, true);
  K.sheet(0, FRAMES, e0[0], e0[0] + 0.06, e0[1] - 0.4, PAINT.steel, 0, true).sheet(0, FRAMES, e1[0] - 0.06, e1[0], e1[1] - 0.4, PAINT.steel, 0, true);
  K.face(0, FRAMES, e0[0] + 0.06, e0[1] - 0.4, e0[1] - 0.1, PAINT.steel, 0, true).face(0, FRAMES, e1[0] - 0.06, e1[1] - 0.4, e1[1] - 0.1, PAINT.steel);
  // Plates at both ends, back to back in one plane.
  for (const k of [0, FRAMES]) for (const [a, b] of [[e0, ridge], [ridge, e1]]) for (const r of [false, true]) K.end(k + (k ? 0.01 : -0.01), a[0], b[0], (q, s) => roofY(q, s) - 0.42, (q, s) => roofY(q, s) + 0.05, PAINT.steel, 0, r);
  // Seams of the roofing down the slope, and the ridge cap.
  for (let k = 0; k <= FRAMES; k++) for (const [a, b] of [[e0, ridge], [ridge, e1]]) K.bar(K.p(k, a[0] + 0.1, a[1] + 0.02), K.p(k, b[0], b[1] + 0.02), 0.06, shade(PAINT.roof, 0.88));
  for (const [a, b] of runs(0, FRAMES)) K.bar(K.p(a, ridge[0], ridge[1] + 0.02), K.p(b, ridge[0], ridge[1] + 0.02), 0.14, shade(PAINT.roof, 0.8));
  // Trusses.
  const lo = 32.02, ns = [0.7, 3.8, 6.9, ridge[0], 12.9, 15.6, 18];
  for (let k = 0; k <= FRAMES; k++) {
    const hi = (s: number) => roofY(k, s) - th - 0.1;
    K.bar(K.p(k, ns[0], lo), K.p(k, ns[6], lo), 0.14, g, 0, 1).bar(K.p(k, ns[0], hi(ns[0])), K.p(k, ridge[0], hi(ridge[0])), 0.14, g, 0, 1).bar(K.p(k, ridge[0], hi(ridge[0])), K.p(k, ns[6], hi(ns[6])), 0.14, g);
    for (let i = 1; i < 6; i++) { K.rod(K.p(k, ns[i], lo), K.p(k, ns[i], hi(ns[i])), 0.09, g); if (i < 3) K.rod(K.p(k, ns[i], lo), K.p(k, ns[i + 1], hi(ns[i + 1])), 0.08, g); else if (i > 3) K.rod(K.p(k, ns[i], lo), K.p(k, ns[i - 1], hi(ns[i - 1])), 0.08, g); }
  }
  for (const s of [ns[1], ns[2], ns[4], ns[5]]) for (const [a, b] of runs(0, FRAMES)) K.bar(K.p(a, s, roofY(a, s) - th - 0.08), K.p(b, s, roofY(a, s) - th - 0.08), 0.12, g);
  // Lamps over the upper deck.
  for (const [a, b] of runs(0, FRAMES)) K.bar(K.p(a, 6.9, lo + 0.05), K.p(b, 6.9, lo + 0.05), 0.06, g);
  for (let k = 0; k < FRAMES; k++) { const p = K.p(k + 0.5, 6.9, 31.95); K.draw.box(p[0], p[1], p[2], 0.5, 0.12, 0.5, shade(PAINT.steel, 0.7), 0, 'b'); K.draw.quad([p[0] - 0.25, p[1] - 0.06, p[2] - 0.25], [p[0] + 0.25, p[1] - 0.06, p[2] - 0.25], [p[0] + 0.25, p[1] - 0.06, p[2] + 0.25], [p[0] - 0.25, p[1] - 0.06, p[2] + 0.25], 0xfff2d8, M.LAMP); }
  // Lower roof.
  K.sheet(0, FRAMES, S_BACK, l1[0], lowRoofY, shade(PAINT.roof, 0.96)).walk(0, FRAMES, S_BACK, l1[0], lowRoofY, th, C.DECK).sheet(0, FRAMES, S_BACK - 0.1, l1[0], under(lowRoofY), shade(PAINT.cream, 0.7), M.BOARDS, true);
  K.face(0, FRAMES, l1[0], l1[1] - 0.45, l1[1] + 0.05, PAINT.steel, 0, true).face(0, FRAMES, l1[0] - 0.05, l1[1] - 0.45, l1[1] - 0.15, PAINT.steel).sheet(0, FRAMES, l1[0] - 0.05, l1[0], l1[1] - 0.45, PAINT.steel, 0, true);
  for (let k = 0; k <= FRAMES; k++) K.bar(K.p(k, S_BACK, lowRoofY(k, S_BACK) - th - 0.12), K.p(k, l1[0] - 0.1, l1[1] - th - 0.12), 0.22, g).bar(K.p(k, S_BACK + 0.2, lowRoofY(k, S_BACK) + 0.02), K.p(k, l1[0] - 0.05, l1[1] + 0.02), 0.06, shade(PAINT.roof, 0.84));
  for (const k of [0, FRAMES]) for (const r of [false, true]) K.end(k + (k ? 0.01 : -0.01), l0[0], l1[0], (q, s) => lowRoofY(q, s) - 0.45, (q, s) => lowRoofY(q, s) + 0.05, PAINT.steel, 0, r);
  for (const k of VENTS) vent(K, k);
  for (const [a, b] of TOWERS) tower(K, a, b);
  // Rails that run along the ridge from tower to tower.
  for (const [p, q] of [[0, 18], [34, FRAMES]]) for (const [a, b] of runs(p, q)) for (const y of [36.1, 36.7, 37.2]) K.rod(K.p(a, 10.4, y), K.p(b, 10.4, y), 0.08, g);
  for (const [a, b] of [[5, 7], [12, 15], [38, 40], [44, 47]]) for (let k = a + 1; k < b; k++) K.bar(K.p(k, 10.4, 34.7), K.p(k, 10.4, 37.2), 0.1, g);
  // Poles for the pennants along the front edge, on the wall by the gates and on the scoreboard.
  FLAGPOLES.forEach(([x, z], i) => { const [y0, y1, r] = i === 4 ? [5, 27.8, 0.12] : [20.6, 30.8, 0.1]; K.draw.cyl(x - K.x, z - K.z, y0, y1, r, r / 2, 8, 0xe9e8e2); K.draw.ball(x - K.x, y1 + 0.1, z - K.z, r + 0.02, r + 0.02, r + 0.02, 8, PAINT.brass); if (i < 4) K.draw.ball(x - K.x, y0, z - K.z, r, 0.05, r, 8, 0xe9e8e2); }); // from the street one sees their feet
  for (const [x, y, z, h] of poles()) { K.draw.cyl(x - K.x, z - K.z, y, y + h, h > 8 ? 0.09 : 0.045, h > 8 ? 0.05 : 0.03, 6, 0xe9e8e2); K.draw.ball(x - K.x, y + h + 0.06, z - K.z, 0.08, 0.08, 0.08, 6, PAINT.brass); }
  return K;
}

function vent(K: Kit, k: number) {
  const s0 = S_BACK + 0.3, s1 = 26, s2 = 30, top = (_: number, s: number) => (s < s1 ? 26.55 - ((s - s0) / (s1 - s0)) * 1.2 : 25.35), a = k + 0.06, b = k + 0.94, c = shade(PAINT.cream, 0.95), low = (q: number, s: number) => lowRoofY(q, s) - 0.05;
  K.sheet(a, b, s0, s1, top, shade(PAINT.roof, 0.96)).sheet(a, b, s1, s2, top, shade(PAINT.roof, 0.96));
  for (const [p, q] of [[s0, s1], [s1, s2]]) K.end(a, p, q, low, top, c, M.LOUVER).end(b, p, q, low, top, c, M.LOUVER, true).walk(a, b, p, q, top, 0.2, C.DECK);
  K.face(a, b, s2, low, 25.35, c, M.LOUVER, true).face(a, b, s0, low, 26.55, c, M.LOUVER);
  K.face(a, b, s2 + 0.03, 24.95, 25.45, PAINT.steel, 0, true);
  K.mass(a, b, s0, s2, 22, 25.2);
}

/** One bank of floodlights: a post on every frame with a stay behind it, arches between the posts, walkways and three rows of lamps. */
function tower(K: Kit, a: number, b: number) {
  const g = shade(PAINT.steel, 1.05), D = K.draw;
  for (let k = a; k <= b; k++) {
    const P = (s: number, y: number) => K.p(k, s, y), R = K.p(k, 10.1, 0);
    K.bar(P(10.1, 34.6), P(10.1, 42.5), 0.3, g).bar(P(10.9, 42.4), P(17.6, 34.2), 0.2, g).bar(P(10.3, 39.8), P(14.2, 33.58), 0.13, g).bar(P(10, 39.45), P(13.1, 39.45), 0.12, g).bar(P(10, 36.9), P(15.1, 36.9), 0.12, g).bar(P(10.2, 35.6), P(17.6, 33.6), 0.13, g).bar(P(10.1, 42.4), P(10.1, 46.2), 0.14, g).bar(P(10.1, 42.4), P(8.7, 44), 0.1, g, 0, 2).bar(P(10.1, 42.4), P(11, 42.4), 0.18, g, 0, 2).bar(P(17.6, 32.55), P(17.6, 34.32), 0.2, g, 0, 2); // the last two: from the head of the post to the long brace, and from the foot of that down to the roof
    K.post(R[0], R[2], 0.25, 34, 46);
  }
  for (let k = a; k < b; k++) {
    K.bar(K.p(k, 10.1, 42.4), K.p(k + 1, 10.1, 42.4), 0.16, g);
    // Arch.
    const n = 6; for (let i = 0; i < n; i++) { const h = (f: number) => 39.75 + 1.6 * Math.sin(Math.PI * f) ** 0.8; K.rod(K.p(k + i / n, 10.1, h(i / n)), K.p(k + (i + 1) / n, 10.1, h((i + 1) / n)), 0.15, g); }
    for (const [s0, s1, y] of [[11.9, 13.1, 39.5], [13.8, 15, 36.95]]) { K.sheet(k, k + 1, s0, s1, y, 0x8d918c, M.LOUVER).sheet(k, k + 1, s0, s1, y - 0.05, 0x6f736e, 0, true); K.bar(K.p(k, s1, y + 1), K.p(k + 1, s1, y + 1), 0.05, g); }
  }
  // Lamps: housings that lean toward the field.
  const e = 0.42, per = 4.2, n = Math.round((b - a + 2 * e) * per);
  for (const [s, y] of [[9.1, 46.05], [9.5, 45.05], [9.9, 44.05]]) {
    // Each row stands on a rail, which the posts of the tower hold.
    for (let i = 0; i < Math.ceil(b - a + 2 * e); i++) K.bar(K.p(a - e + i, s + 0.25, y - 0.27), K.p(Math.min(b + e, a - e + i + 1.001), s + 0.25, y - 0.27), 0.08, g, 0, 3);
    if (s < 9.8) for (let k = a; k <= b; k++) K.rod(K.p(k, s + 0.25, y - 0.27), K.p(k, 10.1, y - 0.27), 0.08, g);
    for (let i = 0; i < n; i++) {
      const k = a - e + ((i + 0.5) * (b - a + 2 * e)) / n, w = 0.3 / 5.6, F = (dk: number, ds: number, dy: number) => K.p(k + dk * w, s + ds, y + dy);
      // Face, tilted down; a short dark box behind it.
      const f = [F(1, 0.12, -0.3), F(-1, 0.12, -0.3), F(-1, -0.12, 0.24), F(1, -0.12, 0.24)], q = [F(1, 0.5, -0.12), F(-1, 0.5, -0.12), F(-1, 0.3, 0.3), F(1, 0.3, 0.3)];
      D.quad(f[0], f[1], f[2], f[3], 0xf6f7ee, M.SIGN); const h = shade(PAINT.steel, 0.8);
      D.quad(f[3], f[2], q[2], q[3], h); D.quad(q[1], q[0], q[3], q[2], h); D.quad(f[1], q[1], q[2], f[2], h); D.quad(q[0], f[0], f[3], q[3], h); D.quad(f[0], q[0], q[1], f[1], h);
    }
  }
  for (let k = a - 0.4; k < b + 0.4; k += 0.99) K.mass(k, Math.min(b + 0.4, k + 0.99), 8.9, 10.6, 43.6, 46.4);
}

/** Poles as [x, foot, z, height]. */
export function poles(): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  for (let k = 0.5; k < FRAMES; k += 2) { const [x, z] = at(k, 0.9); out.push([x, roofY(k, 0.9) - 0.1, z, 3.2]); }
  return out;
}
/** Everything that flies: pennants on the roof, the country's and the city's flags by the gates, retired numbers on the foul poles.
 *  The mast on the scoreboard has the pennants of its yard; the line for W or L at its top is left free. */
export function flags() {
  const F: Flag[] = [], colors = ['blue', 'red', 'white'];
  poles().forEach(([x, y, z, h], i) => F.push({ x, y: y + h - 0.05, z, w: 1.9, h: 0.85, art: colors[i % 3] }));
  FLAGPOLES.forEach(([x, z], i) => F.push({ x, y: i === 4 ? 27.6 : 30.6, z, w: 3, h: 1.9, art: i === 0 || i === 4 ? 'us' : i === 1 ? 'city' : i === 2 ? 'blue' : 'red' }));
  POLES.forEach((p, i) => (i ? ['23', '26', '31'] : ['10', '14', '31']).forEach((n, j) => F.push({ x: p.x, y: fieldY(p.x, p.z) + p.h - 1.1 - j * 2, z: p.z, w: 2.2, h: 1.5, art: n })));
  for (let i = 0; i < 8; i++) { const o = (i < 4 ? i - 4.2 : i - 2.8) * 0.72; F.push({ x: MAST.x + o * 0.73, y: MAST.yard - 0.15 - (i % 4) * 0.02, z: MAST.z + o * 0.683, w: 1.3, h: 0.6, art: colors[(i * 2) % 3] }); }
  return flagMesh(F, { blue: plain('#24478f', '#f4f1ea'), red: plain('#b9292f', '#f4f1ea'), white: plain('#f4f1ea', '#24478f'), us: stripes, city: drawFlag, 10: number('10'), 14: number('14'), 23: number('23'), 26: number('26'), 31: number('31') });
}
