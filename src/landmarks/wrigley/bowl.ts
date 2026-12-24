import { M } from '../../game/art';
import { C } from '../../world/classes';
import { split } from './ground';
import { Kit, PAINT, frames, shade } from './kit';
import { AISLES, BACKSTAIRS, CONCOURSE_Y, DUGOUTS, FIELD, FOUL_LONG, FRAMES, GALLERY_Y, GAPS, S_BACK, S_COL, TUNNELS, UPSTAIRS, WALKS, at, fieldY, inside, lengthOf, lift, along, tier, wallAt, type P2, type Tier } from './plan';
import { AISLE, K_LEFT, WELL_ROWS, bayWidth, kRight, rowS, rowY, seatBacks, wellHalf, wellRows } from './seats';
import { suites } from './suites';

/** Openings under the seats at both ends of the deck, from the concourse into the corner yards. */
export const WAY_LEFT = { s0: 5.5, s1: 11.4, head: 10.75 }, WAY_RIGHT = { s0: 4.7, s1: 10.6, head: 9.15 };
/** How dark it is under a deck, at offset s. */
export const dimLow = (s: number) => (s < -6 ? 1 : s < 2 ? 1 - 0.018 * (s + 6) : Math.max(0.42, 0.84 - 0.028 * (s - 2)));
export const dimUp = (s: number) => Math.max(0.5, 0.94 - 0.026 * s);

const ringOf = (d: (typeof DUGOUTS)[number]): P2[] => { const l = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]), u = [(d.b[0] - d.a[0]) / l, (d.b[1] - d.a[1]) / l], c = (f: number, w: number): P2 => [d.a[0] + u[0] * f + d.n[0] * w, d.a[1] + u[1] * f + d.n[1] * w]; return [c(-0.05, -0.05), c(l + 0.05, -0.05), c(l + 0.05, d.depth + 0.1), c(-0.05, d.depth + 0.1)]; };
/** Behind the outfield wall, past both poles. */
const BEYOND: P2[][] = [[[-494.95, -3208.05], [-495.06, -3210], [-486, -3210], [-486, -3208.05]], [[-376.5, -3112.88], [-376.5, -3126], [-372, -3126], [-372, -3113.28]]];
const HOLES = [FIELD, ...DUGOUTS.map(ringOf), ...BEYOND], BOX = HOLES.map((r) => [Math.min(...r.map((p) => p[0])), Math.max(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[1]))]);
/** The parts of a flat piece, in world corners, that lie outside the field and the dugouts. */
function trim(q: number[][]): number[][][] {
  let list = [q];
  HOLES.forEach((r, h) => {
    const X = q.map((p) => p[0]), Z = q.map((p) => p[2]), [a, b, c, d] = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)];
    if (b < BOX[h][0] || a > BOX[h][1] || d < BOX[h][2] || c > BOX[h][3]) return;
    for (let i = 0; i < r.length; i++) { const p = r[i], e = r[(i + 1) % r.length]; if (Math.max(p[0], e[0]) >= a && Math.min(p[0], e[0]) <= b && Math.max(p[1], e[1]) >= c && Math.min(p[1], e[1]) <= d) list = list.flatMap((f) => split(f, p[0], p[1], e[0], e[1])); }
    list = list.filter((f) => !inside(r, f.reduce((s, p) => s + p[0], 0) / f.length, f.reduce((s, p) => s + p[2], 0) / f.length));
  });
  return list;
}

/** Stretches of a row between holes, cut where the stands bend. */
function spans(k0: number, k1: number, holes: P2[]): P2[] {
  let free: P2[] = [[k0, k1]];
  for (const [a, b] of holes) free = free.flatMap(([p, q]): P2[] => (b <= p || a >= q ? [[p, q]] : ([[p, a], [b, q]] as P2[]).filter(([x, y]) => y - x > 1e-3)));
  return free.flatMap(([a, b]) => { const f = frames(a, b); return f.slice(1).map((v, i): P2 => [f[i], v]); });
}

/** Treads and risers of one tier, with the floors to walk on. */
function rows(K: Kit, t: Tier, dim: (s: number) => number, below: number) {
  const low = t.no < 300;
  for (let i = 0; i < t.rows; i++) {
    const s0 = rowS(t, i), s1 = s0 + t.tread, holes: P2[] = [], y = (k: number) => rowY(t, i, k), y0 = (k: number) => (i ? rowY(t, i - 1, k) : below + (low ? lift(k) : 0)), top = shade(PAINT.concrete, dim(s0)), front = shade(PAINT.concrete, dim(s0) * 0.8);
    if (t.id === 'B') for (const a of TUNNELS) if (i < wellRows(a)) { const w = wellHalf(a) / bayWidth(a, s0); holes.push([a - w, a + w]); }
    if (t.id === 'E') for (const a of UPSTAIRS) if (i < WELL_ROWS.E) { const w = wellHalf(a) / bayWidth(a, s0); holes.push([a - w, a + w]); }
    for (const [a, b] of spans(low ? K_LEFT : 0, low ? kRight(s0) : FRAMES, holes)) {
      const g = (k: number, s: number, h: number): number[] => { const [x, z] = at(k, s); return [x, h, z]; }, L = (p: number[]) => K.w(p[0], p[1], p[2]);
      const S0 = t.id === 'A' && !i ? s0 - 1.7 : s0, sheet = [g(a, S0, y(a)), g(a, s1, y(a)), g(b, s1, y(b)), g(b, S0, y(b))], rise = [g(b, s0, y0(b)), g(a, s0, y0(a)), g(a, s0, y(a)), g(b, s0, y(b))];
      const cut = t.id === 'A' && i < 10, on = i < t.rows - 1 ? 0.35 : 0, tread = on ? [sheet[0], g(a, s1 + on, y(a)), g(b, s1 + on, y(b)), sheet[3]] : sheet; // the floor runs on under the next row, or one could slip through the edge
      for (const f of cut ? trim(sheet) : [sheet]) for (let e = 1; e + 1 < f.length; e += 2) { const q = [f[0], f[e], f[e + 1], f[Math.min(e + 2, f.length - 1)]]; K.draw.quad(L(q[0]), L(q[1]), L(q[2]), L(q[3]), top, M.CONCRETE); }
      for (const f of cut ? trim(tread) : [tread]) for (let e = 1; e + 1 < f.length; e++) K.floors.tri3(f[0], f[e], f[e + 1], 0.25, C.PAVED);
      for (const f of cut ? trim(rise) : [rise]) for (let e = 1; e + 1 < f.length; e += 2) K.draw.quad(L(f[0]), L(f[e]), L(f[e + 1]), L(f[Math.min(e + 2, f.length - 1)]), front, M.CONCRETE);
    }
    // Half steps and pale edges in the aisles.
    for (const a of AISLES) {
      const w = (AISLE - 0.05) / bayWidth(a, s0), end = low ? kRight(s0) : FRAMES;
      if (a > end - w || holes.some((h) => a > h[0] && a < h[1]) || (t.id === 'A' && (wallAt(a) > s0 - 0.35 || DUGOUTS.some((d) => { const [x, z] = at(a, s0 + 0.2); return inside(ringOf(d), x, z); })))) continue;
      const m = (s0 + s1) / 2, h = t.rise / 2;
      if (t.rise > 0.2 && (i < t.rows - 1 || t.id === 'D')) { K.sheet(a - w, a + w, m, s1, (k) => y(k) + h, top, M.CONCRETE); K.face(a - w, a + w, m, (k) => y(k), (k) => y(k) + h, front, M.CONCRETE); K.end(a - w, m, s1, (k) => y(k), (k) => y(k) + h, front, M.CONCRETE).end(a + w, m, s1, (k) => y(k), (k) => y(k) + h, front, M.CONCRETE, true); K.sheet(a - w, a + w, m + 0.004, m + 0.07, (k) => y(k) + h + 0.004, shade(PAINT.white, dim(s0))).walk(a - w, a + w, m, s1 + 0.1, (k) => y(k) + h, 0.15); }
      K.sheet(a - w, a + w, s0 + 0.004, s0 + 0.07, (k) => y(k) + 0.004, shade(PAINT.white, dim(s0)));
    }
  }
}

/** Parapet round a stairwell in the seats: both sides and the back, `up` metres above the rows. With `hangs` one sees its sides from below too. */
function well(K: Kit, k: number, s0: number, s1: number, floor: (s: number) => number, down: (s: number) => number, color: number, hangs = false, up = 1) {
  const w = (s: number) => wellHalf(k) / bayWidth(k, s), th = 0.16, n = 4;
  for (const e of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = s0 + ((s1 - s0) * i) / n - (i ? 0 : 0.012), b = s0 + ((s1 - s0) * (i + 1)) / n, o = (s: number) => k + e * w(s), q = (s: number) => k + e * (w(s) + th / bayWidth(k, s)), hi = (s: number) => floor(s) + up, lo = (s: number) => down(s) - 0.05;
    const P = (kk: number, s: number, y: number) => K.p(kk, s, y), side = (kf: (s: number) => number, dir: number, low: (s: number) => number) => { const A = [P(kf(a), a, low(a)), P(kf(b), b, low(b)), P(kf(b), b, hi(b)), P(kf(a), a, hi(a))]; if (dir > 0) A.reverse(); K.draw.quad(A[0], A[1], A[2], A[3], color, M.CONCRETE); };
    side(o, e < 0 ? 1 : -1, lo); side(q, e, hangs ? lo : (s) => floor(s) - 0.5);
    if (hangs) { const B = [P(o(a), a, lo(a)), P(q(a), a, lo(a)), P(q(b), b, lo(b)), P(o(b), b, lo(b))]; if (e < 0) B.reverse(); K.draw.quad(B[0], B[1], B[2], B[3], color, M.CONCRETE); if (i === n - 1) { const E = [P(q(b), b, lo(b)), P(o(b), b, lo(b)), P(o(b), b, hi(b)), P(q(b), b, hi(b))]; if (e > 0) E.reverse(); K.draw.quad(E[0], E[1], E[2], E[3], color, M.CONCRETE); } }
    const T = [P(o(a), a, hi(a)), P(o(b), b, hi(b)), P(q(b), b, hi(b)), P(q(a), a, hi(a))]; if (e < 0) T.reverse(); K.draw.quad(T[0], T[1], T[2], T[3], shade(color, 1.1), M.CONCRETE);
    const c = [[o(a), a], [o(b), b], [q(b), b], [q(a), a]].map(([kk, s]): [number, number] => { const r = P(kk, s, 0); return [r[0], r[2]]; });
    K.block(c, lo(b), Math.max(hi(a), hi(b)));
    if (!i) { const A = [P(o(a), a, lo(a)), P(q(a), a, lo(a)), P(q(a), a, hi(a)), P(o(a), a, hi(a))]; if (e > 0) A.reverse(); K.draw.quad(A[0], A[1], A[2], A[3], color, M.CONCRETE); } // a little in front of the first riser
  }
  const W = w(s1) + th / bayWidth(k, s1);
  K.wallK(k - W, k + W, s1 - 0.02, s1 + th, down(s1) + 2.05, floor(s1) + up, color, M.CONCRETE).sheet(k - W, k + W, s1 - 0.02, s1 + th, down(s1) + 2.05, color, M.CONCRETE, true);
}

/** Tiers A and B with the walkway between them. */
export function frontDeck(): Kit {
  const K = new Kit(), A = tier('A'), B = tier('B'), { lower } = WALKS;
  rows(K, A, dimLow, A.y0 - 0.1); rows(K, B, dimLow, lower.y); walkway(K, lower, A);
  return K;
}
/** Level walkway over the last row of the tier in front of it. */
function walkway(K: Kit, w: { s0: number; s1: number; y: number }, front: Tier) {
  const y = (k: number) => w.y + lift(k), k1 = kRight(w.s0), c = shade(PAINT.concrete, dimLow(w.s0) * 1.06);
  K.sheet(K_LEFT, k1, w.s0, w.s1, y, c, M.CONCRETE).walk(K_LEFT, k1, w.s0, w.s1, y).face(K_LEFT, k1, w.s0, (k) => rowY(front, front.rows - 1, k), y, shade(c, 0.8), M.CONCRETE);
}
/** The low wall in foul ground, and the backs of the seats as obstacles. */
export function foulGround(): Kit { const K = new Kit(); foulWall(K); seatBacks(K, ['A', 'B', 'C']); return K; }

/** Tier C with its walkway, the stairwells, both ends of the deck and the columns. */
export function lowerDeck(): Kit {
  const K = new Kit(), [A, B, D] = [tier('A'), tier('B'), tier('C')], { lower, middle } = WALKS;
  rows(K, D, dimLow, middle.y); walkway(K, middle, B);
  // Stairwells: the stairs themselves belong to the concourse.
  for (const k of TUNNELS) {
    const n = wellRows(k), s1 = rowS(B, n), L = lift(k), sl = 0.47;
    well(K, k, lower.s1, s1, (s) => rowY(B, Math.min(n - 1, Math.max(0, Math.floor((s - B.s0) / B.tread))), k), (s) => Math.max(CONCOURSE_Y, lower.y + L - (s - lower.s1) * sl), shade(PAINT.cream, 0.95));
  }
  // Back of the deck, up to the gallery behind it.
  const sB = rowS(D, D.rows), back = (k: number) => Math.max(GALLERY_Y - 0.01, rowY(D, D.rows - 1, k) + 1.05), open: P2[] = BACKSTAIRS.map((k): P2 => { const w = 0.75 / bayWidth(k, sB); return [k - w, k + w]; });
  for (const [a, b] of spans(K_LEFT, kRight(sB), open)) K.wallK(a, b, sB + 0.02, sB + 0.26, (k) => rowY(D, D.rows - 1, k) - 0.3, back, shade(PAINT.cream, 0.55), M.CONCRETE);
  // Ends of the deck: a solid parapet that follows the rows.
  const cap = (k: (s: number) => number, right: boolean) => {
    let front = true; // the first piece shows its end to the field, the last one to the street
    for (const t of [A, B, D]) for (let i = 0; i < t.rows; i++) {
      const s0 = rowS(t, i) - 0.004, s1 = s0 + t.tread + (t === D && i === t.rows - 1 ? 0.04 : 0.008), a = k(s0), b = k(s1), y = rowY(t, i, a) + 1.15, // strips overlap a little, so that no sky shows between them, and the last one reaches into the wall behind the seats
        way = right ? WAY_RIGHT : WAY_LEFT, lo = s0 >= way.s0 && s1 <= way.s1 ? way.head : CONCOURSE_Y - 0.4, p = (s: number, kk: number, yy: number, o: number) => { const q = K.p(kk, s, yy); return [q[0] + (right ? o : 0), q[1], q[2] - (right ? 0 : o)]; };
      if (wallAt(a) > s1 - 0.1) continue;
      const q = (o: number) => [p(s0, a, lo, o), p(s1, b, lo, o), p(s1, b, y, o), p(s0, a, y, o)], [F, G] = [q(0), q(0.32)], col = PAINT.brick;
      const R = (c: number[][], flip: boolean) => { if (flip) c = [...c].reverse(); K.draw.quad(c[0], c[1], c[2], c[3], col, M.BRICK); };
      R(F, !right); R(G, right);
      const T = [F[3], F[2], G[2], G[3]]; R(T, !right); const y1 = front ? lo : y - 0.32; front = false; if (t === D && i === t.rows - 1) R([p(s1, b, lo, 0), p(s1, b, lo, 0.32), p(s1, b, y, 0.32), p(s1, b, y, 0)], !right); R([p(s0, a, y1, 0), p(s0, a, y1, 0.32), p(s0, a, y, 0.32), p(s0, a, y, 0)], right);
      K.block([[F[0][0], F[0][2]], [F[1][0], F[1][2]], [G[1][0], G[1][2]], [G[0][0], G[0][2]]], lo, y);
    }
    for (const [s0, s1, h] of [[lower.s0, lower.s1, lower.y], [middle.s0, middle.s1, middle.y]]) {
      const a = k(s0), b = k(s1), y = h + lift(a) + 1.15, lo = CONCOURSE_Y - 0.4, p = (s: number, kk: number, yy: number, o: number) => { const q = K.p(kk, s, yy); return [q[0] + (right ? o : 0), q[1], q[2] - (right ? 0 : o)]; }, q = (o: number) => [p(s0, a, lo, o), p(s1, b, lo, o), p(s1, b, y, o), p(s0, a, y, o)], [F, G] = [q(0), q(0.32)];
      const R = (c: number[][], flip: boolean) => { if (flip) c = [...c].reverse(); K.draw.quad(c[0], c[1], c[2], c[3], PAINT.brick, M.BRICK); };
      R(F, !right); R(G, right); const T = [F[3], F[2], G[2], G[3]]; R(T, !right); R([p(s0, a, y - 0.32, 0), p(s0, a, y - 0.32, 0.32), p(s0, a, y, 0.32), p(s0, a, y, 0)], right);
      K.block([[F[0][0], F[0][2]], [F[1][0], F[1][2]], [G[1][0], G[1][2]], [G[0][0], G[0][2]]], lo, y);
    }
  };
  cap(() => K_LEFT, false); cap(kRight, true);
  // The openings in those ends, through the thickness of the wall.
  for (const [k, way, right] of [[() => K_LEFT, WAY_LEFT, false], [kRight, WAY_RIGHT, true]] as const) {
    const in_ = Array.from({ length: D.rows }, (_, i) => rowS(D, i)).filter((s) => s >= way.s0 && s + D.tread <= way.s1), s0 = in_[0] + 0.005, s1 = in_[in_.length - 1] + D.tread - 0.005, q = (s: number, y: number, o: number) => { const p = K.p(k(s), s, y); return [p[0] + (right ? o : 0), p[1], p[2] - (right ? 0 : o)]; };
    for (const s of [s0, s1]) K.draw.quad(q(s, CONCOURSE_Y - 0.4, 0), q(s, CONCOURSE_Y - 0.4, 0.32), q(s, way.head, 0.32), q(s, way.head, 0), PAINT.brick, M.BRICK, true);
    K.draw.quad(q(s0, way.head, 0), q(s1, way.head, 0), q(s1, way.head, 0.32), q(s0, way.head, 0.32), PAINT.brick, M.BRICK, true);
  }
  // Steel columns, from the deck to the ridge of the roof. The concourse draws the part that stands in it.
  for (let k = 0; k <= FRAMES; k++) {
    for (const [ds, dk] of [[0.34, 0.07], [0.07, 0.3]]) K.boxK(k, S_COL, 11.62 + lift(k), 34.4, ds, dk, PAINT.steel, 0, false, 'tb');
    const [x, z] = at(k, S_COL), q = K.w(x, 0, z);
    K.post(q[0], q[2], 0.2, CONCOURSE_Y - 1, 34.4);
  }
  return K;
}

/** Low brick wall in foul ground, open at the dugouts and at the gaps beside them. */
function foulWall(K: Kit) {
  const total = lengthOf(FOUL_LONG), stops: number[] = [0, total], shut: P2[] = [];
  let d = 0;
  FOUL_LONG.forEach((p, i) => { if (i) d += Math.hypot(p[0] - FOUL_LONG[i - 1][0], p[1] - FOUL_LONG[i - 1][1]); stops.push(d); if (DUGOUTS.some((u) => u.a[0] === p[0] && u.a[1] === p[1])) shut.push([d, d + Math.hypot(FOUL_LONG[i + 1][0] - p[0], FOUL_LONG[i + 1][1] - p[1])]); });
  for (const k of GAPS) { const [x, z] = at(k, wallAt(k)); let best = 1e9, at0 = 0; for (const [from, to, step] of [[0, total, 2], [-2, 2, 0.05]]) { const c = at0; for (let e = from; e <= to; e += step) { const v = Math.min(total, Math.max(0, c + e)), q = along(FOUL_LONG, v), f = Math.hypot(q.x - x, q.z - z); if (f < best) { best = f; at0 = v; } } } shut.push([at0 - 0.85, at0 + 0.85]); stops.push(at0 - 0.85, at0 + 0.85); }
  // The field lies a step higher than the first row. A stone sill lies across each gap, and closes the step below the grass.
  for (const [a, b] of shut.slice(-GAPS.length)) {
    const A = along(FOUL_LONG, a - 0.02), B = along(FOUL_LONG, b + 0.02), p = (q: typeof A, o: number, y: number) => K.w(q.x - q.dz * o, y, q.z + q.dx * o), D = K.draw, ya = fieldY(A.x, A.z) + 0.012, yb = fieldY(B.x, B.z) + 0.012, i = -0.04, o = 0.16;
    D.quad(p(A, i, ya), p(A, o, ya), p(B, o, yb), p(B, i, yb), PAINT.stone, M.CONCRETE); D.quad(p(A, o, 5.4), p(B, o, 5.4), p(B, o, yb), p(A, o, ya), shade(PAINT.stone, 0.92), M.CONCRETE); D.quad(p(B, i, yb - 0.1), p(A, i, ya - 0.1), p(A, i, ya), p(B, i, yb), PAINT.stone, M.CONCRETE);
  }
  for (let e = 0; e < total; e += 6) stops.push(e);
  const S = [...new Set(stops.map((v) => Math.round(v * 1000) / 1000))].sort((a, b) => a - b);
  for (let i = 0; i + 1 < S.length; i++) {
    const [a, b] = [S[i], S[i + 1]], m = (a + b) / 2;
    if (b - a < 0.05 || shut.some(([p, q]) => m > p && m < q)) continue;
    const A = along(FOUL_LONG, a + 1e-4), B = along(FOUL_LONG, b - 1e-4), n = [-A.dz, A.dx], th = 0.35, lo = 5.3, ha = fieldY(A.x, A.z) + A.h, hb = fieldY(B.x, B.z) + B.h;
    const p = (q: typeof A, o: number, y: number) => K.w(q.x + n[0] * o, y, q.z + n[1] * o), D = K.draw;
    D.quad(p(B, 0, lo), p(A, 0, lo), p(A, 0, ha), p(B, 0, hb), PAINT.brick, M.BRICK); D.quad(p(A, th, lo), p(B, th, lo), p(B, th, hb), p(A, th, ha), PAINT.brick, M.BRICK);
    for (const [q, h, e] of [[A, ha, 1], [B, hb, -1]] as const) { const c = [p(q, 0, lo), p(q, th, lo), p(q, th, h), p(q, 0, h)]; if (e < 0) c.reverse(); D.quad(c[0], c[1], c[2], c[3], PAINT.brick, M.BRICK); }
    // Stone coping, a little wider than the wall.
    const c = (o: number, y: number, q: typeof A) => p(q, o, y), o0 = -0.05, o1 = th + 0.05, t = 0.09;
    D.quad(c(o0, ha + t, A), c(o1, ha + t, A), c(o1, hb + t, B), c(o0, hb + t, B), PAINT.stone, M.CONCRETE); D.quad(c(o0, hb, B), c(o0, ha, A), c(o0, ha + t, A), c(o0, hb + t, B), PAINT.stone); D.quad(c(o1, ha, A), c(o1, hb, B), c(o1, hb + t, B), c(o1, ha + t, A), PAINT.stone);
    D.quad(c(o0, ha, A), c(o0, hb, B), c(o1, hb, B), c(o1, ha, A), PAINT.stone);
    for (const [q, h, e] of [[A, ha, 1], [B, hb, -1]] as const) { const r = [c(o0, h, q), c(o1, h, q), c(o1, h + t, q), c(o0, h + t, q)]; if (e < 0) r.reverse(); D.quad(r[0], r[1], r[2], r[3], PAINT.stone); }
    // Solid in short pieces where it climbs, or one would stand in the air on it.
    const W = (f: number, o: number): [number, number] => { const r = p(A, o, 0), q = p(B, o, 0); return [r[0] + (q[0] - r[0]) * f, r[2] + (q[2] - r[2]) * f]; }, cut = Math.max(1, Math.ceil(Math.abs(hb - ha) / 0.15));
    for (let j = 0; j < cut; j++) K.block([W(j / cut, 0), W((j + 1) / cut, 0), W((j + 1) / cut, th), W(j / cut, th)], lo - 1, Math.max(ha + ((hb - ha) * j) / cut, ha + ((hb - ha) * (j + 1)) / cut) + t);
  }
}

/** Upper deck: tiers D and E with their walkway, stairwells, front, underside and back fence. */
export function upperDeck(): Kit {
  const K = new Kit(), [D, E] = [tier('D'), tier('E')], W = WALKS.upper, soffit = (_: number, s: number) => 19.8 + (s + 0.8) * 0.5;
  rows(K, D, dimUp, D.y0 - 0.2); rows(K, E, dimUp, W.y);
  const c = shade(PAINT.concrete, dimUp(3) * 1.06);
  K.sheet(0, FRAMES, W.s0, W.s1, W.y, c, M.CONCRETE).walk(0, FRAMES, W.s0, W.s1, W.y).face(0, FRAMES, W.s0, rowY(D, D.rows - 1, 5), W.y, shade(c, 0.8), M.CONCRETE);
  // Walkway behind the last row.
  const yT = rowY(E, E.rows - 1, 5), sT = rowS(E, E.rows);
  K.sheet(0, FRAMES, sT, S_BACK, yT, shade(PAINT.concrete, 0.5), M.CONCRETE).walk(0, FRAMES, sT, S_BACK, yT);
  for (const k of UPSTAIRS) {
    const s1 = rowS(E, WELL_ROWS.E);
    well(K, k, W.s1, s1, (s) => rowY(E, Math.min(WELL_ROWS.E - 1, Math.max(0, Math.floor((s - E.s0) / E.tread))), k), (s) => W.y - (s - W.s1) * 0.42, shade(PAINT.cream, 0.8), k < 6 || k > 47); // elsewhere the suites are in front
  }
  // Underside, left open where the stairs come through.
  const open = UPSTAIRS.map((k): P2 => { const w = WELL_HALF_UP / bayWidth(k, 5); return [k - w, k + w]; }), cream = shade(PAINT.cream, 0.62);
  K.sheet(0, FRAMES, -0.85, W.s1, soffit, cream, M.BOARDS, true);
  for (const [a, b] of spans(0, FRAMES, open)) K.sheet(a, b, W.s1, rowS(E, WELL_ROWS.E), soffit, cream, M.BOARDS, true);
  K.sheet(0, FRAMES, rowS(E, WELL_ROWS.E), 11, soffit, shade(PAINT.cream, 0.54), M.BOARDS, true).sheet(0, FRAMES, 11, S_BACK, soffit, shade(PAINT.cream, 0.46), M.BOARDS, true);
  // Front: green fascia with a white line, and the railing.
  K.face(0, FRAMES, -0.85, (k, s) => soffit(k, s) - 0.004, D.y0, PAINT.steel).face(0, FRAMES, -0.89, 20.2, 20.32, PAINT.white).sheet(0, FRAMES, -0.85, -0.8, D.y0, PAINT.steel);
  K.railK(0.02, FRAMES - 0.02, -0.77, D.y0);
  // Fence at the back, open to the wind.
  K.face(0, FRAMES, S_BACK, 24, yT, shade(PAINT.steel, 0.8), M.LOUVER, true).face(0, FRAMES, S_BACK - 0.02, 23.8, yT, shade(PAINT.steel, 0.7), M.LOUVER);
  for (const [a, b] of spans(0, FRAMES, [])) { K.thin.quad(K.p(a, S_BACK, yT), K.p(b, S_BACK, yT), K.p(b, S_BACK, 31.2), K.p(a, S_BACK, 31.2), PAINT.steel, M.CHAINLINK); for (const y of [yT + 1.05, 31.2]) K.bar(K.p(a, S_BACK, y), K.p(b, S_BACK, y), 0.07, PAINT.steel); }
  K.mass(0, FRAMES, S_BACK, S_BACK + 0.12, 24, 31.2);
  // Ends.
  for (const [k, right] of [[0, false], [FRAMES, true]] as const) {
    for (const t of [D, E]) for (let i = 0; i < t.rows; i++) { const s = rowS(t, i), y = rowY(t, i, k) + 1.1; for (const r of [right, !right]) K.end(k + (r === right ? 0 : right ? -0.02 : 0.02), s - (t === D && !i ? 0.05 : 0.004), s + t.tread + 0.004, soffit, y, PAINT.steel, M.LOUVER, r); const a = right ? k - 0.02 : k; K.sheet(a, a + 0.02, s, s + t.tread, y, PAINT.steel).face(a, a + 0.02, s, y - t.rise, y, PAINT.steel); K.fence(...pair(K.p(k, s, 0)), ...pair(K.p(k, s + t.tread, 0)), y - 1.4, y); }
    { const a = right ? k - 0.02 : k, b = a + 0.02; K.sheet(a, b, W.s0, W.s1, W.y + 1.1, PAINT.steel).sheet(a, b, sT, S_BACK, yT + 1.1, PAINT.steel).sheet(a, b, -0.85, -0.8, D.y0 + 1.1, PAINT.steel).face(a, b, -0.85, D.y0 - 0.1, D.y0 + 1.1, PAINT.steel).face(a, b, W.s0, rowY(D, D.rows - 1, k) + 1.1, W.y + 1.1, PAINT.steel); }
    for (const r of [right, !right]) { K.end(k + (r === right ? 0 : right ? -0.02 : 0.02), W.s0, W.s1, soffit, W.y + 1.1, PAINT.steel, M.LOUVER, r).end(k + (r === right ? 0 : right ? -0.02 : 0.02), sT, S_BACK, soffit, yT + 1.1, PAINT.steel, M.LOUVER, r); }
    K.fence(...pair(K.p(k, W.s0, 0)), ...pair(K.p(k, W.s1, 0)), W.y - 0.5, W.y + 1.1).fence(...pair(K.p(k, sT, 0)), ...pair(K.p(k, S_BACK, 0)), yT - 0.5, yT + 1.1);
  }
  // Trusses under the deck: a level bottom chord, a rising top chord and struts between them.
  const g = shade(PAINT.steel, 0.92), ns = [1.6, 4.3, 7.3, S_COL, 13, 15.4, S_BACK - 0.1];
  for (let k = 0; k <= FRAMES; k++) {
    const lo = 20.35, hi = (s: number) => soffit(k, s) - 0.12;
    K.bar(K.p(k, ns[1], lo), K.p(k, ns[6], lo), 0.16, g, 0, 3).bar(K.p(k, -0.7, hi(-0.7)), K.p(k, ns[6], hi(ns[6])), 0.18, g, 0, 1, 2);
    for (let i = 1; i < ns.length; i++) { if (i !== 3) K.rod(K.p(k, ns[i], lo), K.p(k, ns[i], hi(ns[i])), 0.1, g); if (i > 1) K.rod(K.p(k, ns[i], lo), K.p(k, ns[i - 1], hi(ns[i - 1])), 0.09, g); }
  }
  for (const s of [ns[2], S_COL, ns[5]]) for (const [a, b] of spans(0, FRAMES, [])) K.bar(K.p(a, s, soffit(a, s) - 0.2), K.p(b, s, soffit(a, s) - 0.2), 0.16, g, 0, 3);
  suites(K, soffit);
  seatBacks(K, ['D', 'E']);
  return K;
}
const WELL_HALF_UP = 1.25;
const pair = (p: number[]): [number, number] => [p[0], p[2]];
