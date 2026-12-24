import { M, solid } from '../../../game/art';
import { C } from '../../../world/classes';
import { Shape } from '../../../world/build/shape';
import type { Kit, Place } from '../kit';
import { along, bridgeAt, dirAt, EAST, lowAt, midZ, NORTH, pathY, SOUTH, SPLITS, WEST, type P2, type Run } from './line';
import { room, rooms } from './ways';

/** Colours measured in photographs: concrete, the blue rubber lanes, the dashes, old and new walls, galvanised steel, wine red girders. */
export const PALE = 0xd6d1c9, LANE = 0x47799d, DASH = 0xf0b84a, WALL = 0xb3a899, COPE = 0xc2b9ab, ZINC = 0x9aa3a8, WINE = 0x6f3538, SOIL = 0x5b4c3d, GREEN = 0x6d7c43;
/** Half the width of the concrete, and of the path with its lanes. */
export const HALF = 1.52, EDGE = 2.13;
const G = M.GLOSS;

/** Everything here is drawn in world directions: +x east, +z south, from the origin of the group. */
export const flatPlace = (k: Kit) => k.at(k.x, k.z, 0, k.y);

/** Railing of welded wire panels in steel frames, along a line of [x, height of its foot, z] in local coordinates. */
export function wire(D: Shape, T: Shape, p: number[][], h = 1.12, o: { rub?: boolean; step?: number } = {}) {
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / (o.step ?? 2.4))), at = (f: number, y: number) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + y, a[2] + (b[2] - a[2]) * f];
    const turn = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), c = Math.cos(turn), s = Math.sin(turn);
    for (let j = 0; j < n + (i + 2 === p.length ? 1 : 0); j++) { // a flat bar, set across the run
      const q = at(j / n, 0), P = (u: number, y: number, v: number) => [q[0] + c * u + s * v, q[1] + y, q[2] - s * u + c * v], u = 0.035, v = 0.07;
      D.quad(P(-u, 0, v), P(u, 0, v), P(u, h, v), P(-u, h, v), ZINC, G); D.quad(P(u, 0, -v), P(-u, 0, -v), P(-u, h, -v), P(u, h, -v), ZINC, G); D.quad(P(u, 0, v), P(u, 0, -v), P(u, h, -v), P(u, h, v), ZINC, G); D.quad(P(-u, 0, -v), P(-u, 0, v), P(-u, h, v), P(-u, h, -v), ZINC, G);
    }
    D.beam(at(0, h), at(1, h), 0.075, ZINC, G); D.beam(at(0, 0.12), at(1, 0.12), 0.05, ZINC, G); if (o.rub) D.beam(at(0, h * 0.78), at(1, h * 0.78), 0.1, 0xb48c60, M.BOARDS);
    T.quad(at(0, 0.12), at(1, 0.12), at(1, h), at(0, h), 0xa7afb3, M.WIRE);
  }
}

/** Stations along x between two limits: every `step` metres, and wherever an edge changes. */
export function stations(x0: number, x1: number, step = 4) {
  const X = new Set<number>([x0, x1]); for (let x = Math.ceil(x0 / step) * step; x < x1; x += step) X.add(x);
  for (const r of [...NORTH, ...SOUTH]) for (const e of [r.p[0][0], r.p[r.p.length - 1][0]]) if (e > x0 && e < x1) X.add(e);
  for (const e of [...rooms(-1), ...rooms(1)]) if (e > x0 && e < x1) X.add(e);
  return [...X].sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > 0.12);
}
const pick = (l: Run[], x: number) => l.find((r) => x < r.p[r.p.length - 1][0] + 0.06) ?? l[l.length - 1];

/** Where the embankment has no wall it ends in a planted slope, which runs down to where it meets the ground. At a street a wing wall closes it off. */
const FALL = 0.55;
/** One line down such a slope: where it leaves the path, where it meets the ground, how far that is and which way it goes. */
export function slope(k: Kit, r: Run, x: number) {
  const first = r.p[0][0], last = r.p[r.p.length - 1][0], s = r.side, a = bridgeAt(first - 0.4)?.drift ?? 0, b = bridgeAt(last + 0.4)?.drift ?? 0;
  // Beside a street that crosses at an angle the slope leans the same way.
  const t = s * (a * Math.max(0, 1 - (x - first) / 14) + b * Math.max(0, 1 - (last - x) / 14)), l = Math.hypot(t, 1), u = t / l, w = s / l, z = along(r.p, x), y = pathY(x) + 0.1; let d = 0; while (d < 13 && k.ground(x + u * d, z + w * d) < y - d * FALL) d += 0.5;
  return { top: [x, y, z], foot: [x + u * d, Math.min(y, d < 13 ? k.ground(x + u * d, z + w * d) : y - d * FALL) - 0.04, z + w * d], d, u, w };
}
function bank(k: Kit, r: Run, x0: number, x1: number) {
  const p = flatPlace(k), D = p.draw, first = r.p[0][0], last = r.p[r.p.length - 1][0], a = Math.max(x0, first), b = Math.min(x1, last), s = r.side, v = (q: number[]) => [q[0] - k.x, q[1] - k.y, q[2] - k.z], row = (x: number) => slope(k, r, x), at = [bridgeAt(first - 0.4), bridgeAt(last + 0.4)];
  // In steps of 2 m, and in fine ones where a path or stairs come up: there it dips under them.
  const marks = [a, ...rooms(s).filter((x) => x > a + 0.1 && x < b - 0.1).sort((p, q) => p - q), b], L: ReturnType<typeof slope>[] = [row(a)], low: ReturnType<typeof room>[] = [];
  for (let i = 0; i + 1 < marks.length; i++) { const [p, q] = [marks[i], marks[i + 1]], w = room(k, s, p, q), n = Math.max(1, Math.round((q - p) / (w ? 0.45 : 2))); for (let j = 1; j <= n; j++) { L.push(row(p + ((q - p) * j) / n)); low.push(w); } }
  const n = L.length - 1;
  for (let i = 0; i < n; i++) { const [e, f] = [L[i], L[i + 1]], w = low[i];
    if (w) {
      const J = Math.max(1, Math.ceil(Math.max(e.d, f.d) / 0.45)), P = (g: typeof e, j: number) => { const t = j / J, [X, Y, Z] = [0, 1, 2].map((c) => g.top[c] + (g.foot[c] - g.top[c]) * t); return [X, Math.min(Y, w(X, Z)), Z]; };
      for (let j = 0; j < J; j++) { const q = s > 0 ? [P(f, j), P(e, j), P(e, j + 1), P(f, j + 1)] : [P(e, j), P(f, j), P(f, j + 1), P(e, j + 1)]; D.quad(v(q[3]), v(q[2]), v(q[1]), v(q[0]), GREEN, M.IVY); p.floors.quad(q[3], q[2], q[1], q[0], 0.4, C.GRASS); }
      continue;
    }
    if (e.d + f.d < 0.6) continue; const q = s > 0 ? [f.top, e.top, e.foot, f.foot] : [e.top, f.top, f.foot, e.foot]; D.quad(v(q[3]), v(q[2]), v(q[1]), v(q[0]), GREEN, M.IVY); p.floors.quad(q[3], q[2], q[1], q[0], 0.4, C.GRASS); }
  for (const [c, x, e] of [[at[0], first, L[0]], [at[1], last, L[n]]] as const) if (c && x >= x0 - 0.01 && x <= x1 + 0.01 && e.d > 1.5) {
    const m = e.d + 0.4, low = Math.min(e.foot[1], ...[0.3, 0.7, 1].flatMap((f) => [1.2, -1.2].map((o) => k.ground(e.top[0] + e.u * m * f + e.w * o, e.top[2] + e.w * m * f - e.u * o)))) - 0.7 - k.y, y0 = e.top[1] + 0.35 - k.y, y1 = Math.max(y0 - m * FALL, low + 1.1), K = 5, Y = (d: number) => y0 + ((y1 - y0) * d) / m;
    p.frame(e.top[0] - k.x, 0, e.top[2] - k.z, Math.atan2(-e.w, e.u)); for (const z of [0.18, -0.18]) D.quad([-0.2, low, z], [m, low, z], [m, y1, z], [-0.2, y0, z], WALL, M.CONCRETE, true); D.quad([m, low, 0.18], [m, low, -0.18], [m, y1, -0.18], [m, y1, 0.18], WALL, M.CONCRETE, true);
    for (const y of [0, 0.16]) D.quad([-0.2, y0 + y, 0.24], [m + 0.06, y1 + y, 0.24], [m + 0.06, y1 + y, -0.24], [-0.2, y0 + y, -0.24], COPE, M.CONCRETE, true); for (const z of [0.24, -0.24]) D.quad([-0.2, y0, z], [m + 0.06, y1, z], [m + 0.06, y1 + 0.16, z], [-0.2, y0 + 0.16, z], COPE, M.CONCRETE, true); D.quad([m + 0.06, y1, 0.24], [m + 0.06, y1, -0.24], [m + 0.06, y1 + 0.16, -0.24], [m + 0.06, y1 + 0.16, 0.24], COPE, M.CONCRETE, true);
    p.frame(); for (let i = 0; i < K; i++) { const u = (m * i) / K, w = (m * (i + 1)) / K; p.fence(e.top[0] + e.u * u - k.x, e.top[2] + e.w * u - k.z, e.top[0] + e.u * w - k.x, e.top[2] + e.w * w - k.z, low, Y(u) + 0.16); }
  }
}

/** The embankment from x0 to x1: the path, planted beds on both sides, retaining walls, railings, and floors to walk on. */
export const strip = (x0: number, x1: number) => (k: Kit) => {
  const p = flatPlace(k), D = p.draw, T = new Shape(), X = stations(Math.max(WEST, x0), Math.min(EAST, x1)), v = (x: number, y: number, z: number) => [x - k.x, y - k.y, z - k.z];
  /** Level piece between two cross sections, each given from north to south. */
  const lay = (a0: P2, a1: P2, ya: number, b0: P2, b1: P2, yb: number, color: number, code: number, ya1 = ya, yb1 = yb) => D.quad(v(a1[0], ya1, a1[1]), v(b1[0], yb1, b1[1]), v(b0[0], yb, b0[1]), v(a0[0], ya, a0[1]), color, code);
  const floor = (a0: P2, a1: P2, ya: number, b0: P2, b1: P2, yb: number, cls: number, ya1 = ya, yb1 = yb) => p.floors.quad([a0[0], ya, a0[1]], [b0[0], yb, b0[1]], [b1[0], yb1, b1[1]], [a1[0], ya1, a1[1]], cls === C.PAVED ? 1.15 : 0.3, cls); // a bridge is as thick as its beams
  const cut = (x: number) => { const m = midZ(x), [u, w] = dirAt(x); return (o: number): P2 => [x - w * o, m + u * o]; };
  for (let i = 0; i + 1 < X.length; i++) {
    const [a, b] = [X[i], X[i + 1]], m = (a + b) / 2, A = cut(a), B = cut(b), ya = pathY(a), yb = pathY(b), split = SPLITS.find((s) => m > s[1][0] - 1 && m < s[s.length - 2][0] + 1);
    if (split) { // two narrow paths, the northern one along the line itself
      lay(A(-1.5), A(1.5), ya, B(-1.5), B(1.5), yb, PALE, M.FABRIC); const s = (x: number, o: number): P2 => [x, along(split, x) + o]; lay(s(a, -1.5), s(a, 1.5), ya, s(b, -1.5), s(b, 1.5), yb, PALE, M.FABRIC);
      // Between them lies the deck with its girder, or a bed.
      const u0 = A(1.45), u1 = s(a, -1.45), w0 = B(1.45), w1 = s(b, -1.45), on = !!bridgeAt(m); if (u1[1] > u0[1] || w1[1] > w0[1]) lay(u0, u1[1] > u0[1] ? u1 : u0, ya + (on ? -0.03 : 0.05), w0, w1[1] > w0[1] ? w1 : w0, yb + (on ? -0.03 : 0.05), on ? 0xb9b3a8 : GREEN, on ? M.CONCRETE : M.IVY);
    } else { lay(A(-EDGE), A(-HALF), ya, B(-EDGE), B(-HALF), yb, LANE, M.FABRIC); lay(A(-HALF), A(HALF), ya, B(-HALF), B(HALF), yb, PALE, M.FABRIC); lay(A(HALF), A(EDGE), ya, B(HALF), B(EDGE), yb, LANE, M.FABRIC); }
    for (const [side, l] of [[-1, NORTH], [1, SOUTH]] as const) {
      const r = pick(l, m), ea: P2 = [a, along(r.p, a)], eb: P2 = [b, along(r.p, b)], deck = r.kind === 'deck' || r.kind === 'gate', ia = split ? (side > 0 ? [a, along(split, a) + 1.5] as P2 : A(-1.5)) : A(side * EDGE), ib = split ? (side > 0 ? [b, along(split, b) + 1.5] as P2 : B(-1.5)) : B(side * EDGE), rise = deck ? 0 : 0.1;
      // The bed, or the pavement of a bridge.
      const N = side < 0, way = r.kind === 'open' ? room(k, side, a, b) : null;
      if (way) { // it dips under the path or the stairs that arrive here
        const nx = Math.max(1, Math.ceil((b - a) / 0.45)), nt = Math.max(2, Math.ceil(Math.hypot(ea[0] - ia[0], ea[1] - ia[1]) / 0.4)), P = (i: number, j: number) => { const f = i / nx, t = j / nt, x = a + (b - a) * f, I: P2 = split ? (side > 0 ? [x, along(split, x) + 1.5] : cut(x)(-1.5)) : cut(x)(side * EDGE), X = I[0] + (x - I[0]) * t, Z = I[1] + (along(r.p, x) - I[1]) * t; return [X, Math.min(ya + (yb - ya) * f + rise * t, way(X, Z)), Z]; };
        for (let i = 0; i < nx; i++) for (let j = 0; j < nt; j++) { const [e, f, g, h] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], q = N ? [e, f, g, h] : [h, g, f, e]; D.quad(v(q[0][0], q[0][1], q[0][2]), v(q[1][0], q[1][1], q[1][2]), v(q[2][0], q[2][1], q[2][2]), v(q[3][0], q[3][1], q[3][2]), j ? GREEN : SOIL, j ? M.IVY : M.ROCK); p.floors.quad(q[3], q[2], q[1], q[0], 0.3, C.TRAIL); }
        floor(N ? ia : A(0), N ? A(0) : ia, ya, N ? ib : B(0), N ? B(0) : ib, yb, C.TRAIL); continue;
      }
      if (deck) lay(N ? ea : ia, N ? ia : ea, ya - 0.01, N ? eb : ib, N ? ib : eb, yb - 0.01, 0xc3bdb2, M.CONCRETE); else {
        // A strip of bare soil along the lanes, then what covers the ground.
        const f = 0.12, ma: P2 = [ia[0] + (ea[0] - ia[0]) * f, ia[1] + (ea[1] - ia[1]) * f], mb: P2 = [ib[0] + (eb[0] - ib[0]) * f, ib[1] + (eb[1] - ib[1]) * f];
        lay(N ? ma : ia, N ? ia : ma, N ? ya + rise * f : ya, N ? mb : ib, N ? ib : mb, N ? yb + rise * f : yb, SOIL, M.ROCK, N ? ya : ya + rise * f, N ? yb : yb + rise * f);
        lay(N ? ea : ma, N ? ma : ea, N ? ya + rise : ya + rise * f, N ? eb : mb, N ? mb : eb, N ? yb + rise : yb + rise * f, GREEN, M.IVY, N ? ya + rise * f : ya + rise, N ? yb + rise * f : yb + rise);
      }
      floor(N ? ea : A(0), N ? A(0) : ea, ya + (N ? rise : 0), N ? eb : B(0), N ? B(0) : eb, yb + (N ? rise : 0), deck ? C.PAVED : C.TRAIL, ya + (N ? 0 : rise), yb + (N ? 0 : rise));
      if (r.kind === 'gate') continue;
      if (r.kind === 'open') continue; // see bank()
      const la = lowAt(side, a) || ya - 3, lb = lowAt(side, b) || yb - 3, W = side * 0.34, top = r.kind === 'wall' ? 0.3 : 0.16;
      if (!deck) { // the wall with its cap; the wall goes on below the ground
        const o = side * 0.06, P = (q: P2, y: number, d = 0) => v(q[0], y, q[1] + d), face = (q0: P2, q1: P2, y0: number, y1: number, h0: number, h1: number, d: number, c: number, code: number) => (N ? D.quad(P(q1, y1, d), P(q0, y0, d), P(q0, h0, d), P(q1, h1, d), c, code) : D.quad(P(q0, y0, d), P(q1, y1, d), P(q1, h1, d), P(q0, h0, d), c, code));
        face(ea, eb, la - 0.7, lb - 0.7, ya - 0.3, yb - 0.3, 0, WALL, M.CONCRETE); face(ea, eb, ya - 0.3, yb - 0.3, ya + top, yb + top, o, COPE, M.CONCRETE);
        { const q = (e: P2, y: number, d: number) => P(e, y, d); if (N) { D.quad(q(eb, yb - 0.3, 0), q(eb, yb - 0.3, o), q(ea, ya - 0.3, o), q(ea, ya - 0.3, 0), WALL); D.quad(q(ea, ya + top, -W), q(eb, yb + top, -W), q(eb, yb + top, o), q(ea, ya + top, o), COPE, M.CONCRETE); D.quad(q(ea, ya, -W), q(eb, yb, -W), q(eb, yb + top, -W), q(ea, ya + top, -W), COPE, M.CONCRETE); } else { D.quad(q(ea, ya - 0.3, 0), q(ea, ya - 0.3, o), q(eb, yb - 0.3, o), q(eb, yb - 0.3, 0), WALL); D.quad(q(ea, ya + top, o), q(eb, yb + top, o), q(eb, yb + top, -W), q(ea, ya + top, -W), COPE, M.CONCRETE); D.quad(q(eb, yb, -W), q(ea, ya, -W), q(ea, ya + top, -W), q(eb, yb + top, -W), COPE, M.CONCRETE); } }
      }
      const f = deck ? 0.02 : top, c = side * -0.16; wire(D, T, [v(ea[0], ya + f, ea[1] + c), v(eb[0], yb + f, eb[1] + c)], 1.12, { rub: deck });
      p.fence(ea[0] - k.x, ea[1] - k.z + c, eb[0] - k.x, eb[1] - k.z + c, (deck ? Math.min(ya, yb) - 1.3 : Math.min(la, lb) - 1) - k.y, Math.max(ya, yb) + f + 1.12 - k.y);
    }
  }
  for (const r of [...NORTH, ...SOUTH]) if (r.kind === 'open' && r.p[0][0] < X[X.length - 1] && r.p[r.p.length - 1][0] > X[0]) bank(k, r, X[0], X[X.length - 1]);
  // Joints across the concrete, and the dashed line down the middle.
  const whole = (x: number) => !SPLITS.some((s) => x > s[1][0] - 1 && x < s[s.length - 2][0] + 1);
  for (let x = Math.ceil(X[0] / 3) * 3; x < X[X.length - 1]; x += 3) if (whole(x)) { const A = cut(x), B = cut(x + 0.035), y = pathY(x) + 0.006; lay(A(-HALF), A(HALF), y, B(-HALF), B(HALF), y, 0xa49e94, 0); }
  for (let x = Math.ceil(X[0] / 4.5) * 4.5; x < X[X.length - 1] - 1; x += 4.5) if (whole(x) && whole(x + 1)) { const E = cut(x), F = cut(x + 0.95); lay(E(-0.055), E(0.055), pathY(x) + 0.008, F(-0.055), F(0.055), pathY(x + 0.95) + 0.008, DASH, 0); }
  if (T.v) { const m = solid(T, true); m.name = 'wire'; k.extra.push(m); }
};
export type { Place };
