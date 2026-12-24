import { M } from '../../game/art';
import { C } from '../../world/classes';
import { city, flagMesh, number, plain, stripes, word, year, type Flag } from './flags';
import { Bay } from './bay';
import { Kit, PAINT, frames, shade } from './kit';
import { FRAMES, LOWROOF, MAST, POLES, ROOF, S_BACK, TOWERS, at, fieldY, type P2 } from './plan';

import { COLS, SLANTS, STUCCO } from './street';

/** Paint of the light towers and of the rails between them. */
const WHITE = 0xd3d6d0;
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
  for (let k = 0; k <= FRAMES; k++) for (const [a, b] of [[e0, ridge], [ridge, e1]]) K.bar(K.p(k, a[0] + 0.1, a[1] + 0.02), K.p(k, b[0], b[1] + 0.02), 0.06, shade(PAINT.roof, 0.88), 0, 0, 0);
  for (const [a, b] of runs(0, FRAMES)) K.bar(K.p(a, ridge[0], ridge[1] + 0.02), K.p(b, ridge[0], ridge[1] + 0.02), 0.14, shade(PAINT.roof, 0.8), 0, 0, 0);
  // Trusses.
  const lo = 32.02, ns = [0.7, 3.8, 6.9, ridge[0], 12.9, 15.6, 18];
  for (let k = 0; k <= FRAMES; k++) {
    const hi = (s: number) => roofY(k, s) - th - 0.1;
    K.bar(K.p(k, ns[0], lo), K.p(k, ns[6], lo), 0.14, g, 0, 1).bar(K.p(k, ns[0], hi(ns[0])), K.p(k, ridge[0], hi(ridge[0])), 0.14, g, 0, 1, 2).bar(K.p(k, ridge[0], hi(ridge[0])), K.p(k, ns[6], hi(ns[6])), 0.14, g, 0, 0, 2);
    for (let i = 1; i < 6; i++) { K.rod(K.p(k, ns[i], lo), K.p(k, ns[i], hi(ns[i])), 0.09, g); if (i < 3) K.rod(K.p(k, ns[i], lo), K.p(k, ns[i + 1], hi(ns[i + 1])), 0.08, g); else if (i > 3) K.rod(K.p(k, ns[i], lo), K.p(k, ns[i - 1], hi(ns[i - 1])), 0.08, g); }
  }
  for (const s of [ns[1], ns[2], ns[4], ns[5]]) for (const [a, b] of runs(0, FRAMES)) K.bar(K.p(a, s, roofY(a, s) - th - 0.08), K.p(b, s, roofY(a, s) - th - 0.08), 0.12, g);
  // Lamps over the upper deck.
  for (const [a, b] of runs(0, FRAMES)) K.bar(K.p(a, 6.9, lo + 0.05), K.p(b, 6.9, lo + 0.05), 0.06, g);
  for (let k = 0; k < FRAMES; k++) { const p = K.p(k + 0.5, 6.9, 31.95); K.draw.box(p[0], p[1], p[2], 0.5, 0.12, 0.5, shade(PAINT.steel, 0.7), 0, 'b'); K.draw.quad([p[0] - 0.25, p[1] - 0.06, p[2] - 0.25], [p[0] + 0.25, p[1] - 0.06, p[2] - 0.25], [p[0] + 0.25, p[1] - 0.06, p[2] + 0.25], [p[0] - 0.25, p[1] - 0.06, p[2] + 0.25], 0xfff2d8, M.LAMP); }
  // Lower roof.
  K.sheet(0, FRAMES, S_BACK, l1[0], lowRoofY, shade(PAINT.roof, 0.96)).walk(0, FRAMES, S_BACK, l1[0], lowRoofY, th, C.DECK).sheet(0, FRAMES, S_BACK - 0.1, l1[0], under(lowRoofY), shade(PAINT.cream, 0.7), M.BOARDS, true);
  K.face(0, FRAMES, l1[0], l1[1] - 0.45, l1[1] + 0.05, PAINT.steel, 0, true).face(0, FRAMES, l1[0] - 0.05, l1[1] - 0.45, l1[1] - 0.15, PAINT.steel).sheet(0, FRAMES, l1[0] - 0.05, l1[0], l1[1] - 0.45, PAINT.steel, 0, true);
  for (let k = 0; k <= FRAMES; k++) K.bar(K.p(k, S_BACK, lowRoofY(k, S_BACK) - th - 0.12), K.p(k, l1[0] - 0.1, l1[1] - th - 0.12), 0.22, g, 0, 0, 2).bar(K.p(k, S_BACK + 0.2, lowRoofY(k, S_BACK) + 0.02), K.p(k, l1[0] - 0.05, l1[1] + 0.02), 0.06, shade(PAINT.roof, 0.84), 0, 0, 0);
  for (const k of [0, FRAMES]) for (const r of [false, true]) K.end(k + (k ? 0.01 : -0.01), l0[0], l1[0], (q, s) => lowRoofY(q, s) - 0.45, (q, s) => lowRoofY(q, s) + 0.05, PAINT.steel, 0, r);
  for (const k of VENTS) house(K, k, k === 17 || k === 33);
  club(K, 23.04, 27.96); crown(K, 15, 40);
  for (const [a, b] of TOWERS) tower(K, a, b);
  // Rails that run along the ridge from tower to tower.
  for (const [p, q] of [[0, 18], [34, FRAMES]]) for (const [a, b] of runs(p, q)) for (const y of [36.1, 36.7, 37.2]) K.rod(K.p(a, 10.4, y), K.p(b, 10.4, y), 0.08, WHITE);
  for (const [a, b] of [[5, 7], [12, 15], [38, 40], [44, 47]]) for (let k = a + 1; k < b; k++) K.bar(K.p(k, 10.4, 34.7), K.p(k, 10.4, 37.2), 0.1, WHITE);
  // Poles for the pennants along the front edge, and the row over the main gate.
  for (const [x, y, z, h] of poles()) { K.draw.cyl(x - K.x, z - K.z, y, y + h, h > 8 ? 0.09 : 0.045, h > 8 ? 0.05 : 0.03, 6, 0xe9e8e2); K.draw.ball(x - K.x, y + h + 0.06, z - K.z, 0.08, 0.08, 0.08, 6, PAINT.brass); }
  return K;
}

/** Head of a stair or a lift on the lower roof: a stucco box with a green cornice and small lamps, some with a round-headed window. */
function house(K: Kit, k: number, arch: boolean) {
  const s0 = S_BACK + 0.3, s1 = 26, s2 = 29.1, top = (_: number, s: number) => (s < s1 ? 26.75 - ((s - s0) / (s1 - s0)) * 1.1 : 25.65), a = k + 0.06, b = k + 0.94, c = shade(STUCCO, 1.02), low = (q: number, s: number) => lowRoofY(q, s) - 0.05, B = Bay.world(K, at(a, s2), at(b, s2)), w = B.w, m = w / 2;
  K.sheet(a, b, s0, s1, top, shade(PAINT.roof, 0.96)).sheet(a, b, s1, s2, top, shade(PAINT.roof, 0.96));
  for (const [p, q] of [[s0, s1], [s1, s2]]) { K.end(a, p, q, low, top, c, M.CONCRETE).end(b, p, q, low, top, c, M.CONCRETE, true).walk(a, b, p, q, top, 0.2, C.DECK); for (const [e, o] of [[a, -0.012], [b, 0.012]]) K.bar(K.p(e + o, p, top(0, p) - 0.02), K.p(e + o, q, top(0, q) - 0.02), 0.3, PAINT.steel, 0, 3); }
  K.face(a, b, s2, low, 25.65, c, M.CONCRETE, true).face(a, b, s0, low, 26.75, c, M.CONCRETE);
  B.box(-0.16, w + 0.16, 25.42, 25.72, 0, 0.2, PAINT.steel, 0, '');
  for (const u of [0.7, w - 0.7]) B.box(u - 0.1, u + 0.1, 24.3, 24.62, 0, 0.16, 0xe9e6da, M.LAMP, 'k');
  if (arch) { // a dormer with a curved cornice, over the ramps on both sides
    const r = 1.25, y = 24.35, N = 8, q = (i: number, e: number, d: number) => { const t = (Math.PI * i) / N; return B.p(m + Math.cos(t) * e, y + Math.sin(t) * e, d); }; B.box(m - r - 0.35, m + r + 0.35, 22.3, y, 0, 0.3, c, M.CONCRETE, 'kb');
    for (let i = 0; i < N; i++) { K.draw.quad(B.p(m, y, 0.34), B.p(m, y, 0.34), q(i, r, 0.34), q(i + 1, r, 0.34), 0x35434a, M.WINDOW); K.draw.quad(q(i, r, 0.36), q(i, r + 0.35, 0.36), q(i + 1, r + 0.35, 0.36), q(i + 1, r, 0.36), c, M.CONCRETE); K.draw.quad(q(i, r + 0.35, 0.42), q(i, r + 0.35, 0), q(i + 1, r + 0.35, 0), q(i + 1, r + 0.35, 0.42), PAINT.steel, 0, true); }
    B.rect(m - r, m + r, 23.3, y, 0.34, 0x35434a, M.WINDOW); for (const u of [-r, -r / 3, r / 3, r]) B.strip(m + u, 23.3, m + u, y + (Math.abs(u) < r ? r * 0.92 : 0), 0.37, 0.08, PAINT.steel); B.strip(m - r, y, m + r, y, 0.37, 0.08, PAINT.steel);
  } else for (const u of [m - 1, m + 1]) B.rect(u - 0.45, u + 0.45, 23.4, 24.6, 0.02, 0x35434a, M.WINDOW);
  K.mass(a, b, s0, s2, 22, 25.5);
}

/** The long bar between two of those boxes, over the main gate: pale glass under a green edge. */
function club(K: Kit, a: number, b: number) {
  const s = 24.8, y0 = (q: number, e: number) => lowRoofY(q, e) - 0.05, y1 = 24.5, y2 = 25.75, y3 = 26.25, top = (_: number, e: number) => 27 - ((e - S_BACK) / (s - S_BACK)) * 0.75;
  K.face(a, b, s, y0, y1, shade(STUCCO, 0.95), M.CONCRETE, true).face(a, b, s - 0.06, y1, y2, 0xa9c0c0, M.GLASS, true).face(a, b, s + 0.12, y2, y3, PAINT.steel, 0, true).sheet(a, b, s - 0.1, s + 0.12, y2, PAINT.steel, 0, true).sheet(a, b, S_BACK, s + 0.12, top, shade(PAINT.roof, 0.94)).walk(a, b, S_BACK, s + 0.12, top, 0.2, C.DECK);
  for (let k = a; k < b + 0.01; k += (b - a) / 26) K.boxK(k, s - 0.02, y1, y2, 0.1, 0.1, 0xe4e6df, 0, false, 'tb');
  K.mass(a, b, S_BACK, s, 22, y3);
}

/** Iron rail along the edge of the lower roof, for those who stand up there. */
function crown(K: Kit, a: number, b: number) {
  const s = 30.02, y = lowRoofY(0, s) + 0.02, g = PAINT.steel, list = COLS.filter((k) => k >= a && k <= b);
  for (let i = 0; i + 1 < list.length; i++) {
    const p = K.p(list[i], s, y), q = K.p(list[i + 1], s, y), l = Math.hypot(q[0] - p[0], q[2] - p[2]), n = Math.max(2, Math.round(l / 0.95)), f = (t: number, h: number) => [p[0] + (q[0] - p[0]) * t, y + h, p[2] + (q[2] - p[2]) * t], N = [q[2] - p[2], 0, p[0] - q[0]];
    K.bar(f(0, 1.15), f(1, 1.15), 0.08, g).strip(f(0, 0.86), f(1, 0.86), 0.05, N, g).strip(f(0, 0.12), f(1, 0.12), 0.06, N, g);
    for (let j = 0; j < n; j++) { K.strip(f(j / n, 0), f(j / n, 1.15), j ? 0.05 : 0.09, N, g).strip(f(j / n, 0.12), f((j + 1) / n, 0.86), 0.035, N, g).strip(f(j / n, 0.86), f((j + 1) / n, 0.12), 0.035, N, g); }
    K.fence(p[0], p[2], q[0], q[2], y - 0.2, y + 1.1);
  }
}

/** One bank of floodlights: a post on every frame with a stay behind it, arches between the posts, walkways and three rows of lamps. */
function tower(K: Kit, a: number, b: number) {
  const g = WHITE, D = K.draw;
  for (let k = a; k <= b; k++) {
    const P = (s: number, y: number) => K.p(k, s, y), R = K.p(k, 10.1, 0);
    K.bar(P(10.1, 34.6), P(10.1, 42.5), 0.3, g).bar(P(10.9, 42.4), P(17.6, 34.2), 0.2, g).bar(P(10.3, 39.8), P(14.2, 33.58), 0.13, g).bar(P(10, 39.45), P(13.1, 39.45), 0.12, g).bar(P(10, 36.9), P(15.1, 36.9), 0.12, g).bar(P(10.2, 35.6), P(17.6, 33.6), 0.13, g).bar(P(10.1, 42.4), P(10.1, 46.2), 0.14, g).bar(P(10.1, 42.4), P(8.7, 44), 0.1, g, 0, 2).bar(P(10.1, 42.4), P(11, 42.4), 0.18, g, 0, 2).bar(P(17.6, 32.55), P(17.6, 34.32), 0.2, g, 0, 2); // the last two: from the head of the post to the long brace, and from the foot of that down to the roof
    K.post(R[0], R[2], 0.25, 34, 46);
  }
  for (let k = a; k < b; k++) {
    K.bar(K.p(k, 10.1, 42.4), K.p(k + 1, 10.1, 42.4), 0.16, g);
    // Arch.
    const n = 6; for (let i = 0; i < n; i++) { const h = (f: number) => 39.75 + 1.6 * Math.sin(Math.PI * f) ** 0.8; K.rod(K.p(k + i / n, 10.1, h(i / n)), K.p(k + (i + 1) / n, 10.1, h((i + 1) / n)), 0.15, g); }
    for (const [s0, s1, y] of [[11.9, 13.1, 39.5], [13.8, 15, 36.95]]) { K.sheet(k, k + 1, s0, s1, y, 0xa9ada7, M.LOUVER).sheet(k, k + 1, s0, s1, y - 0.05, 0x9a9e98, 0, true); K.bar(K.p(k, s1, y + 1), K.p(k + 1, s1, y + 1), 0.05, g); }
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
      D.quad(f[0], f[1], f[2], f[3], 0xf6f7ee, M.SIGN); const h = shade(WHITE, 0.8);
      D.quad(f[3], f[2], q[2], q[3], h); D.quad(q[1], q[0], q[3], q[2], h); D.quad(f[1], q[1], q[2], f[2], h); D.quad(q[0], f[0], f[3], q[3], h); D.quad(f[0], q[0], q[1], f[1], h);
    }
  }
  for (let k = a - 0.4; k < b + 0.4; k += 0.99) K.mass(k, Math.min(b + 0.4, k + 0.99), 8.9, 10.6, 43.6, 46.4);
}

/** Poles as [x, foot, z, height]. */
export function poles(): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  for (let k = 0.5; k < FRAMES; k += 2) { const [x, z] = at(k, 0.9); out.push([x, roofY(k, 0.9) - 0.1, z, 3.2]); }
  for (const k of COLS) if (k > 19.9 && k < 32.1) { const [x, z] = at(k, 30.12); out.push([x, lowRoofY(k, 30.12) - 0.1, z, 4.3]); }
  return out;
}
/** Everything that flies: pennants on the roof, a row of blue flags over the main gate with the years of the titles, retired numbers on the
 *  foul poles. On the scoreboard the country's flag, and pennants on three lines down from the yard. */
export function flags() {
  const F: Flag[] = [], colors = ['blue', 'red', 'white'];
  poles().forEach(([x, y, z, h], i) => F.push(h > 4 ? { x, y: y + h - 0.05, z, w: 1.5, h: 0.85, art: ['y1907', 'y1908', 'y2016'][i % 3] } : { x, y: y + h - 0.05, z, w: 1.9, h: 0.85, art: colors[i % 3] }));
  POLES.forEach((p, i) => (i ? ['23', '26', '31'] : ['10', '14', '31']).forEach((n, j) => F.push({ x: p.x, y: fieldY(p.x, p.z) + p.h - 1.1 - j * 2, z: p.z, w: 2.2, h: 1.5, art: n })));
  F.push({ x: MAST.x, y: MAST.y1 - 0.1, z: MAST.z, w: 2.9, h: 1.7, art: 'us' });
  for (const o of [-MAST.half + 0.1, 0, MAST.half - 0.1]) for (let i = 0; i < 5; i++) F.push({ x: MAST.x + o * 0.73, y: MAST.yard - 0.2 - i * 0.82, z: MAST.z + o * 0.683, w: 1.15, h: 0.6, art: colors[(i + Math.round(o + 3)) % 3] });
  SLANTS.forEach(({ top: [x, z, y] }, i) => F.push({ x, y: y - 0.05, z, w: 1.75, h: 1.15, art: ['city', 'cubs', 'home', 'us', 'cubs', 'city'][i], hang: 0.45 }));
  return flagMesh(F, { blue: plain('#24478f', '#f4f1ea'), red: plain('#b9292f', '#f4f1ea'), white: plain('#f4f1ea', '#24478f'), us: stripes, y1907: year('1907'), y1908: year('1908'), y2016: year('2016'), 10: number('10'), 14: number('14'), 23: number('23'), 26: number('26'), 31: number('31'), cubs: word('CUBS', '#24478f', '#f4f1ea'), home: word('CHICAGO', '#f4f1ea', '#b9292f'), city });
}
