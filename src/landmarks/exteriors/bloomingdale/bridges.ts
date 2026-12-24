import { M } from '../../../game/art';
import type { Shape } from '../../../world/build/shape';
import { box, write, type Kit, type Place } from '../kit';
import { bar } from '../roofs';
import { along, CROSSINGS, lowAt, midZ, northZ, pathY, southZ, SPLITS, type Crossing, type P2 } from './line';
import { mural } from './murals';
import { COPE, flatPlace, WALL, WINE } from './strip';

const G = M.GLOSS, CUT = M.CONCRETE, DEEP = 1.2, UNDER = 0x877f72, Q = Math.PI / 2;

/** What a crossing needs to know about itself, in local coordinates of the group. */
interface Frame { p: Place; D: Shape; c: Crossing; /** Path and street height at x. */ y: (x: number) => number; low: (x: number) => number; /** Edges at x. */ n: (x: number) => number; s: (x: number) => number }

/** Upright face through two points on the ground plan, seen from the right-hand side of the way from a to b. */
const face = (D: Shape, a: P2, b: P2, ya0: number, yb0: number, ya1: number, yb1: number, color: number, code = 0) => D.quad([a[0], ya0, a[1]], [b[0], yb0, b[1]], [b[0], yb1, b[1]], [a[0], ya1, a[1]], color, code);

/** The end of the embankment under a bridge, with something painted on it. */
function abutment({ p, D, c, y, low, n, s }: Frame, end: 'a' | 'b', art: number) {
  const [xn, xs] = c[end], sg = end === 'a' ? 1 : -1, N: P2 = [xn, n(xn + sg * 0.3)], S: P2 = [xs, s(xs + sg * 0.3)], lo = Math.min(low(xn), low(xs)) - 0.7, hi = y((xn + xs) / 2) - DEEP + 0.1, l = Math.hypot(S[0] - N[0], S[1] - N[1]);
  if (end === 'a') face(D, S, N, lo, lo, hi, hi, WALL, CUT); else face(D, N, S, lo, lo, hi, hi, WALL, CUT);
  p.fence(N[0], N[1], S[0], S[1], lo, hi - 0.1);
  // A ledge on top for the beams to lie on.
  const mx = (N[0] + S[0]) / 2, mz = (N[1] + S[1]) / 2, a = Math.atan2(S[0] - N[0], S[1] - N[1]) + (end === 'a' ? 0 : Math.PI), ux = Math.cos(a), uz = -Math.sin(a);
  p.frame(mx, 0, mz, a); D.box(0.12, hi - 0.25, 0, 0.24, 0.5, l, COPE, CUT, 'k'); p.frame();
  if (art >= 0 && l > 6) { const h = Math.min(2.7, hi - lo - 1.5), w = Math.min(l - 1, 9); p.board(w, h, mural(art), mx + ux * 0.03, lo + 0.95 + h / 2, mz + uz * 0.03, { a, px: 26, key: `mural${art % 6}` }); }
}

/** Beam along the edge of a concrete bridge: two mouldings and sunken panels, and vines that hang over it here and there. */
function fascia(f: Frame, side: 1 | -1) {
  const { p, D, c, y } = f, i = side < 0 ? 0 : 1, a = c.a[i], b = c.b[i], z = (x: number) => (side < 0 ? f.n(x) : f.s(x)), turn = (x0: number, x1: number) => Math.atan2(-(z(x1) - z(x0)), x1 - x0) + (side < 0 ? Q : -Q), n = Math.max(2, Math.round((b - a) / 3.3));
  for (let k = 0; k < n; k++) {
    const x0 = a + ((b - a) * k) / n + (k ? 0 : 0.05), x1 = a + ((b - a) * (k + 1)) / n - (k === n - 1 ? 0.05 : 0), m = (x0 + x1) / 2, l = Math.hypot(x1 - x0, z(x1) - z(x0)), t = y(m), g = turn(x0, x1);
    p.frame(m, t, (z(x0) + z(x1)) / 2, g); // +x looks out from the bridge
    D.box(-0.12, -0.5, 0, 0.24, 1.36, l + 0.02, WALL, CUT, 'k'); D.box(0.03, 0.13, 0, 0.16, 0.18, l + 0.02, COPE, CUT, 'k'); D.box(0.02, -1.1, 0, 0.12, 0.2, l + 0.02, COPE, CUT, 'k');
    for (const e of [1, -1]) D.box(0.03, -0.48, e * (l / 2 - 0.16), 0.08, 1.05, 0.32, COPE, CUT, 'k');
    const r = (k * 7 + Math.round(-a) + i * 3) % 5; if (r < 2) for (let j = 0; j < 5; j++) { const u = -l / 2 + 0.4 + ((j * 37 + r * 11) % 10) * 0.12, h = 0.35 + ((j * 53) % 7) * 0.11; D.quad([0.13, 0.2 - h, u + 0.11], [0.13, 0.2 - h, u - 0.09], [0.13, 0.26, u - 0.16], [0.13, 0.26, u + 0.17], j % 2 ? 0x66753a : 0x55682f, M.IVY); }
    p.frame();
  }
  if (c.clear) { // how high a truck may be
    const x = (c.curb[0] + c.curb[1]) / 2 + (side < 0 ? -4 : 4) * c.drift, g = turn(x - 1, x + 1); p.board(0.92, 0.92, (q, W, H) => { q.clearRect(0, 0, W, H); q.save(); q.translate(W / 2, H / 2); q.rotate(Math.PI / 4); const s = W * 0.7; box(q, -s / 2, -s / 2, s, s, '#1d1d1b'); box(q, -s / 2 + W * 0.025, -s / 2 + W * 0.025, s - W * 0.05, s - W * 0.05, '#f2b632'); q.restore(); write(q, c.clear!, W / 2, H / 2, W * 0.62, H * 0.2, '#1d1d1b', { weight: 800 }); }, x + Math.cos(g) * 0.13, y(x) - 0.42, z(x) - Math.sin(g) * 0.13, { a: g, px: 90, cut: true, key: `clear${c.clear}` });
  }
}

/** Underside of a bridge between its ends, with beams across it. */
function soffit({ D, c, y, n, s }: Frame, deep: number, color: number, beams = 0, bcol = color) {
  const K = 6;
  for (let i = 0; i < K; i++) { const e = (j: number, k: 0 | 1) => c.a[k] + ((c.b[k] - c.a[k]) * j) / K, xa = [e(i, 0), e(i, 1)], xb = [e(i + 1, 0), e(i + 1, 1)]; D.quad([xa[0], y(xa[0]) - deep, n(xa[0])], [xb[0], y(xb[0]) - deep, n(xb[0])], [xb[1], y(xb[1]) - deep, s(xb[1])], [xa[1], y(xa[1]) - deep, s(xa[1])], color, CUT); }
  for (let i = 1; i < beams; i++) { const f = i / beams, a = c.a[0] + (c.b[0] - c.a[0]) * f, b = c.a[1] + (c.b[1] - c.a[1]) * f; D.beam([a, y(a) - deep - 0.12, n(a) + 0.2], [b, y(b) - deep - 0.12, s(b) - 0.2], 0.26, bcol); }
}

/** A row of square columns on a common foot, joined by round arches, as the railroad built them in 1910. */
function arcade({ p, D, y, low, n, s }: Frame, x: number) {
  const z0 = n(x) + 0.42, z1 = s(x) - 0.42, L = z1 - z0, bays = Math.max(2, Math.round(L / 2.9)), w = L / bays, lo = low(x) - 0.3, top = y(x) - DEEP + 0.02, r = w / 2 - 0.3, spring = top - 0.42 - r, T = 0.27;
  D.box(x, lo + 0.45, (z0 + z1) / 2, 0.86, 0.9, L + 1, COPE, CUT, 'b'); p.block([[x - 0.43, z0 - 0.5], [x + 0.43, z0 - 0.5], [x + 0.43, z1 + 0.5], [x - 0.43, z1 + 0.5]], lo, lo + 0.9);
  for (let i = 0; i <= bays; i++) {
    const z = z0 + w * i, end = i === 0 || i === bays, h = end ? 0.42 : 0.3;
    D.box(x, (lo + 0.8 + spring) / 2, z, T * 2, spring - lo - 0.8, h * 2, WALL, CUT, 'tb'); p.post(x, z, 0.36, lo, top);
    // The heads spread towards the street and out at the ends.
    for (const e of [1, -1]) { D.quad([x + e * T, spring, z + e * 0.3], [x + e * T, spring, z - e * 0.3], [x + e * (T + 0.42), top, z - e * 0.3], [x + e * (T + 0.42), top, z + e * 0.3], WALL, CUT); for (const q of [1, -1]) D.quad([x + e * T, spring, z + q * 0.3], [x + e * (T + 0.42), top, z + q * 0.3], [x + e * (T + 0.42), top, z + q * 0.3], [x + e * T, top, z + q * 0.3], WALL, CUT, true); }
    if (end) { D.box(x, (spring + top) / 2, z, T * 2, top - spring, h * 2, WALL, CUT, 'tb'); D.box(x, spring - 0.05, z, T * 2 + 0.14, 0.16, h * 2 + 0.14, COPE, CUT); }
  }
  for (let i = 0; i < bays; i++) {
    const m = z0 + w * (i + 0.5), K = 8, P = (a: number) => [spring + Math.sin(a) * r, m - Math.cos(a) * r];
    for (let j = 0; j < K; j++) {
      const [ya, za] = P((j / K) * Math.PI), [yb, zb] = P(((j + 1) / K) * Math.PI);
      D.quad([x + T, ya, za], [x + T, top, za], [x + T, top, zb], [x + T, yb, zb], WALL, CUT); D.quad([x - T, yb, zb], [x - T, top, zb], [x - T, top, za], [x - T, ya, za], WALL, CUT); D.quad([x - T, ya, za], [x + T, ya, za], [x + T, yb, zb], [x - T, yb, zb], UNDER, CUT, true);
    }
    for (const q of [1, -1]) { const e = m + q * (r + 0.15); D.quad([x + T, spring, e + 0.16], [x + T, spring, e - 0.16], [x + T, top, e - 0.16], [x + T, top, e + 0.16], WALL, CUT); D.quad([x - T, spring, e - 0.16], [x - T, spring, e + 0.16], [x - T, top, e + 0.16], [x - T, top, e - 0.16], WALL, CUT); }
  }
}

function viaduct(f: Frame, art: number) {
  const { D, c, y, n, s } = f;
  abutment(f, 'a', art); abutment(f, 'b', art + 1); for (const e of [1, -1] as const) fascia(f, e); soffit(f, DEEP - 0.02, UNDER);
  for (const x of c.curb) arcade(f, x);
  // Beams from row to row, and lamps under the bridge.
  const m = (c.curb[0] + c.curb[1]) / 2; for (const x of [(c.a[0] + c.curb[0]) / 2, m, (c.b[0] + c.curb[1]) / 2]) for (const t of [0.25, 0.75]) { const z = n(x) + (s(x) - n(x)) * t; D.box(x, y(x) - DEEP - 0.06, z, 0.9, 0.12, 0.26, 0xb9bdbc); D.box(x, y(x) - DEEP - 0.13, z, 0.8, 0.03, 0.2, 0xffe9c0, M.LAMP); }
}

/** Riveted plate girder from a to b: a web with stiffeners between two flanges. `lo` and `hi` are measured from the path. */
function girder(D: Shape, a: number[], b: number[], lo: number, hi: number, color = WINE, w = 0.34) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(3, Math.round(l / 1.35)), at = (f: number, y: number) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + y, a[2] + (b[2] - a[2]) * f], ux = ((b[2] - a[2]) / l) * 0.05, uz = (-(b[0] - a[0]) / l) * 0.05;
  for (const e of [1, -1]) { const s = (q: number[]) => [q[0] - e * ux, q[1], q[2] - e * uz], P = [s(at(0, lo)), s(at(1, lo)), s(at(1, hi)), s(at(0, hi))]; if (e > 0) D.quad(P[0], P[1], P[2], P[3], color, G); else D.quad(P[1], P[0], P[3], P[2], color, G); }
  for (const y of [lo, hi]) { const k = (q: number[], e: number) => [q[0] + ux * (w * 10) * e, q[1], q[2] + uz * (w * 10) * e], A = at(0, y), B = at(1, y); for (const o of [0.03, -0.03]) { const u = (q: number[]) => [q[0], q[1] + o, q[2]]; if (o > 0) D.quad(u(k(A, -1)), u(k(B, -1)), u(k(B, 1)), u(k(A, 1)), color, G); else D.quad(u(k(A, 1)), u(k(B, 1)), u(k(B, -1)), u(k(A, -1)), color, G); } for (const e of [1, -1]) { const q = (v: number[], o: number) => [k(v, e)[0], v[1] + o, k(v, e)[2]]; D.quad(q(e > 0 ? B : A, -0.03), q(e > 0 ? A : B, -0.03), q(e > 0 ? A : B, 0.03), q(e > 0 ? B : A, 0.03), color, G); } }
  for (let i = 0; i <= n; i++) for (const e of [1, -1]) { const q = at(i / n, 0), o = 0.09; D.beam([q[0] - e * ux * 1.9, q[1] + lo, q[2] - e * uz * 1.9], [q[0] - e * ux * 1.9, q[1] + hi, q[2] - e * uz * 1.9], o, color, G); }
}

/** Posts of angle irons with lattice between them, under a cross beam. */
function lattice({ p, D, y, low, n, s }: Frame, x: (z: number) => number, deep: number) {
  const m = x(0), z0 = n(m) + 0.5, z1 = s(m) - 0.5, N = 4;
  for (let i = 0; i < N; i++) {
    const z = z0 + ((z1 - z0) * i) / (N - 1), X = x(z), lo = low(X) - 0.2, hi = y(X) - deep, w = 0.2;
    D.box(X, lo + 0.35, z, 0.75, 0.7, 0.75, COPE, CUT, 'b'); for (const a of [-w, w]) for (const b of [-w * 0.8, w * 0.8]) D.box(X + a, (lo + hi) / 2, z + b, 0.075, hi - lo, 0.075, WINE, G, 'tb');
    const K = 9; for (let j = 0; j < K; j++) { const u = lo + 0.7 + ((hi - lo - 0.7) * j) / K, v = lo + 0.7 + ((hi - lo - 0.7) * (j + 1)) / K, e = j % 2 ? 1 : -1; for (const b of [-w * 0.8, w * 0.8]) D.beam([X - e * w, u, z + b], [X + e * w, v, z + b], 0.05, WINE, G); D.beam([X - w, u, z - e * w * 0.8], [X - w, v, z + e * w * 0.8], 0.05, WINE, G); D.beam([X + w, u, z - e * w * 0.8], [X + w, v, z + e * w * 0.8], 0.05, WINE, G); }
    p.post(X, z, 0.32, lo, hi);
  }
  const X0 = x(z0), X1 = x(z1); bar(D, [X0, y(X0) - deep - 0.18, z0 - 0.4], [X1, y(X1) - deep - 0.18, z1 + 0.4], 0.38, WINE, G);
}

/** The two halves of the path run between three girders, the middle one just high enough to notice. */
function steel(f: Frame, k: Kit, o: { deep: number; bents: boolean; art: number }) {
  const { p, D, c, y } = f, split = SPLITS.find((s) => s[1][0] < c.b[1] + k.x && s[s.length - 2][0] > c.a[0] + k.x)!, south = (x: number) => along(split, x + k.x) - k.z, north = (x: number) => midZ(x + k.x) - k.z;
  abutment(f, 'a', o.art); abutment(f, 'b', o.art < 0 ? -1 : o.art + 1); soffit(f, 0.45, 0x5c5450, 12, 0x5a2d30);
  const N: [number[], number[]] = [[c.a[0], y(c.a[0]), f.n(c.a[0] + 0.3) + 0.04], [c.b[0], y(c.b[0]), f.n(c.b[0] - 0.3) + 0.04]], S: [number[], number[]] = [[c.a[1], y(c.a[1]), f.s(c.a[1] + 0.3) - 0.04], [c.b[1], y(c.b[1]), f.s(c.b[1] - 0.3) - 0.04]], ma = (c.a[0] + c.a[1]) / 2, mb = (c.b[0] + c.b[1]) / 2, mid = (x: number) => (north(x) + south(x)) / 2, C: [number[], number[]] = [[ma, y(ma), mid(ma)], [mb, y(mb), mid(mb)]];
  girder(D, N[0], N[1], -o.deep, 0.1); girder(D, S[0], S[1], -o.deep, 0.1); girder(D, C[0], C[1], -o.deep, 0.42, WINE, 0.4);
  { const [a, b] = C, l = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = ((b[2] - a[2]) / l) * 0.2, uz = (-(b[0] - a[0]) / l) * 0.2; p.block([[a[0] - ux, a[2] - uz], [b[0] - ux, b[2] - uz], [b[0] + ux, b[2] + uz], [a[0] + ux, a[2] + uz]], Math.min(a[1], b[1]) - 0.3, Math.min(a[1], b[1]) + 0.45); }
  if (o.bents) for (const x of c.curb) lattice(f, (z) => x + (z - north(x)) * c.drift, o.deep);
  return { N, S, C };
}

/** Over Milwaukee Avenue three arches carry the old girders since 2014, so that no pier stands in the street. The street crosses at
 *  an angle, so each arch starts a little further east than the one north of it. */
function arches(f: Frame, k: Kit, art: number) {
  const { p, D } = f, { N, S, C } = steel(f, k, { deep: 1.15, bents: false, art }), RISE = 9.2, K = 18, w = 0.44;
  const pt = (g: [number[], number[]], t: number) => { const [a, b] = g; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.1 + RISE * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; }, foot = (g: [number[], number[]], t: number) => { const [a, b] = g; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.1, a[2] + (b[2] - a[2]) * t]; };
  for (const g of [N, C, S]) {
    for (let i = 0; i < K; i++) { const a = pt(g, i / K), b = pt(g, (i + 1) / K), d = [(b[0] - a[0]) * 0.02, (b[1] - a[1]) * 0.02, (b[2] - a[2]) * 0.02]; D.beam([a[0] - d[0], a[1] - d[1], a[2] - d[2]], [b[0] + d[0], b[1] + d[1], b[2] + d[2]], w, WINE, G); }
    for (const e of [0, 1]) { const q = foot(g, e); D.box(q[0] + (e ? -0.35 : 0.35), q[1] - 0.45, q[2], 1.1, 1.3, 0.5, WINE, G); p.post(q[0] + (e ? -0.35 : 0.35), q[2], 0.42, -20, q[1] + 1.4); }
    // Hangers cross each other like a net.
    const H = 10; for (let i = 1; i < H; i++) { const a = pt(g, i / H); for (const e of [1, -1]) { const t = i / H + e * 0.13; if (t < 0.03 || t > 0.97) continue; const b = foot(g, t); D.beam([a[0], a[1] - 0.15, a[2]], b, 0.045, 0xb9bcbb, G); } }
  }
  // Struts and diagonals between the arches.
  for (const [g, h] of [[N, C], [C, S]] as const) { for (const t of [0.24, 0.41, 0.59, 0.76]) D.beam(pt(g, t), pt(h, t), 0.26, WINE, G); D.beam(pt(g, 0.24), pt(h, 0.41), 0.17, WINE, G); D.beam(pt(h, 0.24), pt(g, 0.41), 0.17, WINE, G); D.beam(pt(g, 0.59), pt(h, 0.76), 0.17, WINE, G); D.beam(pt(h, 0.59), pt(g, 0.76), 0.17, WINE, G); }
}

/** A plain bridge over a drive, or over the lawn of Walsh Park on round piers. */
function plain(f: Frame, long: boolean) {
  const { p, D, c, y, low, n, s } = f;
  abutment(f, 'a', -1); abutment(f, 'b', -1);
  for (const e of [0, 1] as const) { const z = e ? s : n, a = c.a[e], b = c.b[e], A: P2 = [a, z(a + 0.1)], B: P2 = [b, z(b - 0.1)]; if (e) face(D, A, B, y(a) - 0.95, y(b) - 0.95, y(a) + 0.16, y(b) + 0.16, long ? 0x9aa3a8 : WALL, long ? G : CUT); else face(D, B, A, y(b) - 0.95, y(a) - 0.95, y(b) + 0.16, y(a) + 0.16, long ? 0x9aa3a8 : WALL, long ? G : CUT); }
  soffit(f, 0.95, UNDER, long ? 9 : 0, 0x8b9498);
  if (long) for (const t of [0.34, 0.67]) { const x = c.a[0] + (c.b[0] - c.a[0]) * t, m = (n(x) + s(x)) / 2; for (const e of [1, -1]) p.column(x, m + e * 1.35, low(x) - 0.4, y(x) - 1.35, 0.36, WALL, CUT, 14); D.box(x, y(x) - 1.18, m, 0.8, 0.46, s(x) - n(x) - 0.3, WALL, CUT); }
}

/** All crossings whose middle lies between two x. */
export const bridges = (x0: number, x1: number) => (k: Kit) => {
  CROSSINGS.forEach((w, i) => {
    const m = (w.a[0] + w.b[1]) / 2; if (m < x0 || m >= x1) return;
    const p = flatPlace(k), o = (q: P2): P2 => [q[0] - k.x, q[1] - k.x], c: Crossing = { ...w, a: o(w.a), b: o(w.b), curb: o(w.curb) };
    const f: Frame = { p, D: p.draw, c, y: (x) => pathY(x + k.x) - k.y, low: (x) => Math.min(lowAt(-1, x + k.x) || lowAt(-1, m) || 99, lowAt(1, x + k.x) || lowAt(1, m) || 99) - k.y, n: (x) => northZ(x + k.x) - k.z, s: (x) => southZ(x + k.x) - k.z };
    if (w.kind === 'viaduct') viaduct(f, i * 2); else if (w.kind === 'park') plain(f, w.b[0] - w.a[0] > 20); else if (w.kind === 'arch') arches(f, k, 3); else steel(f, k, { deep: 1.15, bents: w.name === 'Winnebago', art: w.name === 'Western' ? 1 : 5 });
  });
};
