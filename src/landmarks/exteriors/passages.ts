import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { boreAt, type Bore } from '../../world/bores';
import { C } from '../../world/classes';
import { paving } from './crossings';
import { group, type Kit, type Place } from './kit';
import { DAYS } from './passages.art';
import { BANKS, SOIL, WINGS } from './passages.banks';
import { PASSAGES, type Passage, type Run } from './passages.data';

/** The tunnels for walkers and bicycles below the Drive and the park roads. The way goes down between walls, through a portal and a lit passage, and up again. `World.bore` cuts the ground open over
 *  the ways down and leaves it whole above the passage, with its lanes, lines and lamps; here are floor, walls, ceiling, portals and rails. Which side needs a wall, how high it is and
 *  where one way opens into another follows from the ground beside it. */
const { hypot, max, min, abs, ceil, atan2, PI } = Math;
type P2 = [number, number]; type P3 = [number, number, number];
const THICK = 0.3, OVER = 0.26; // walls stand outside of the way; so far the ground is cut away under them
const CUT = M.CONCRETE, GREY = 0xb7afa0, CAP = 0xcac3b4, DAMP = 0x8d8676, RAIL = 0x3b4a45;

/** Corners left and right of each point of a run, `more` metres farther out. At a bend they lie on the line that halves it. */
export function sides({ at, half, face }: Run, more = 0): [P2, P2][] {
  return at.map(([x, z, , l = half, r = l], i) => {
    const a = at[max(0, i - 1)], b = at[min(at.length - 1, i + 1)], u = i ? dir(a, at[i]) : dir(at[i], b), v = i < at.length - 1 ? dir(at[i], b) : u, m = hypot(u[0] + v[0], u[1] + v[1]) || 1, h: P2 = [(u[0] + v[0]) / m, (u[1] + v[1]) / m], k = 1 / max(0.5, h[0] * u[0] + h[1] * u[1]), t = i === 0 ? face?.[0] : i === at.length - 1 ? face?.[1] : null, c = t ? 1 / (t[0] * h[1] - t[1] * h[0]) : 0, n: P2 = t ? [t[0] * c, t[1] * c] : [h[1] * k, -h[0] * k]; // left of the way is north of one that leads east
    return [[x + n[0] * (l + more), z + n[1] * (l + more)], [x - n[0] * (r + more), z - n[1] * (r + more)]];
  });
}
const dir = (a: readonly (number | undefined)[], b: readonly (number | undefined)[]): P2 => { const x = b[0]! - a[0]!, z = b[1]! - a[1]!, l = hypot(x, z) || 1; return [x / l, z / l]; };
/** All stretches of one: those of the way and the strips of ground before the walls beside its portals. */
const runsOf = (w: Passage): Run[] => [...w.runs, ...(WINGS[w.id] ?? [])];
interface Cell extends Bore { run: Run; i: number; /** The way itself, without what lies under the walls. */ q: P3[] }
/** Quadrangles of all runs: left and right at one point, right and left at the next. */
export function cells(w: Passage): Cell[] {
  return runsOf(w).flatMap((run) => {
    const S = sides(run), O = run.roof ? S : sides(run, OVER), e = run.steps ? 0.06 : 0, at = run.at, n = at.length - 1, R = run.roof, h = (i: number) => R![0] + ((R![1] - R![0]) * i) / n;
    // Two stretches overlap by a finger's breadth, or whoever steps on the crack between them stands on the ground above.
    const lap = (T: [P2, P2][]) => T.map(([l, r], i): [P2, P2] => { if (i && i < n) return [l, r]; const [ux, uz] = i ? dir(at[i - 1], at[i]) : dir(at[1], at[0]), o = (p: P2): P2 => [p[0] + ux * 0.07, p[1] + uz * 0.07]; return [o(l), o(r)]; }), L = lap(O);
    return at.slice(1).map((b, i): Cell => { const a = at[i], c = (T: [P2, P2][], d: number): P3[] => [[...T[i][0], a[2] - d], [...T[i][1], a[2] - d], [...T[i + 1][1], b[2] - d], [...T[i + 1][0], b[2] - d]]; return { run, i, q: c(S, 0), p: c(L, e), cls: run.lawn ? C.GRASS : C.PAVED, roof: R && [h(i), h(i + 1)] }; });
  });
}

/** How high the ground lies beside a run where the survey has a slope instead of a wall: it knows a height every two metres. */
function fill(w: Passage): (x: number, z: number) => number {
  const banks = BANKS[w.id] ?? [], R = 2.9;
  return (x, z) => {
    let y = -99;
    runsOf(w).forEach((run, n) => run.at.slice(1).forEach((b, i) => {
      const a = run.at[i], [ux, uz] = dir(a, b), l = hypot(b[0] - a[0], b[1] - a[1]), s = (x - a[0]) * ux + (z - a[1]) * uz, d = (x - a[0]) * uz - (z - a[1]) * ux, [A, B] = [banks[n]?.[i], banks[n]?.[i + 1]]; if (!A || !B) return; // d is positive to the left
      const f = max(0, min(1, s / l)), k = d > 0 ? 0 : 1, wa = a[3 + k] ?? run.half, wide = wa + ((b[3 + k] ?? run.half) - wa) * f;
      const front = (p: readonly (number | undefined)[], f: P2 | null, e: number) => { const n: P2 = f ? [-f[1], f[0]] : [ux, uz], g = (n[0] * ux + n[1] * uz) * e < 0 ? -1 : 1; return ((x - p[0]!) * n[0] + (z - p[1]!) * n[1]) * g; }; // metres before the face of a portal, less than 0 behind it
      if (run.roof ? (() => { const [p, q] = [i ? -9 : front(a, run.face?.[0] as P2 ?? null, -1), i < run.at.length - 2 ? -9 : front(b, run.face?.[1] as P2 ?? null, 1)]; return p > 1.2 || q > 1.2 || p < -R && q < -R || abs(d) > wide + R; })() : s < (run.steps ? -R : -0.5) || s > l + (run.steps ? R : 0.5) || abs(d) > wide + R) return;
      const p = run.roof ? A[k] ?? A[1 - k] : A[k], q = run.roof ? B[k] ?? B[1 - k] : B[k], h = p === null ? q : q === null ? p : p + (q - p) * f; if (h !== null && (p !== null || f > 0.5) && (q !== null || f < 0.5) && !(run.lawn && abs(d) < 2 - run.half)) y = max(y, h); // on a strip of lawn only so far that the ground before it stays as it is
    }));
    return y;
  };
}

/** Height of the ceiling of a stretch beside a point, also a little outside of it. */
const above = ({ q, roof }: Cell, x: number, z: number) => { const a = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], b = [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2], ex = b[0] - a[0], ez = b[1] - a[1]; return roof![0] + (roof![1] - roof![0]) * max(0, min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))); };

interface Style { wall: number; low: number; ceil: number }
const PAINT: Record<string, Style> = { cream: { wall: 0xd8ceb2, low: 0x9b917a, ceil: 0xc9c5b9 }, grey: { wall: 0xc3beb2, low: 0x8f897c, ceil: 0xc2bfb4 }, white: { wall: 0xe4e0d4, low: 0xa39c8c, ceil: 0xd2cfc4 } };

function build(k: Kit, w: Passage) {
  const W = k.g.world, S = cells(w), p = k.at(k.x, k.z, 0, 0), D = p.draw, P = paving(k, 260), paint = PAINT[w.paint ?? 'cream'], at = (x: number, y: number, z: number): P3 => [x - k.x, y, z - k.z];
  const bank = fill(w), ground = (x: number, z: number) => { k.look(x, z); return W.surface(x, z).y; };
  /** Upright sheet from a to b, seen from the right of the way from a to b. */
  const sheet = (a: P2, b: P2, a0: number, b0: number, a1: number, b1: number, c: number, m: number = CUT) => D.quad(at(a[0], a0, a[1]), at(b[0], b0, b[1]), at(b[0], b1, b[1]), at(a[0], a1, a[1]), c, m);
  const ring = (a: P2, b: P2, nx: number, nz: number, t = THICK): P2[] => [a, b, [b[0] + nx * t, b[1] + nz * t], [a[0] + nx * t, a[1] + nz * t]], solid = (r: P2[], y0: number, y1: number) => p.block(r.map(([x, z]) => [x - k.x, z - k.z]), y0, y1);
  const posts = new Map<string, { x: number; z: number; y0: number; y1: number; n: number[]; a: number; one: boolean }>(), post = (c: P2, y0: number, y1: number, n: number[]) => { const key = `${c[0].toFixed(1)},${c[1].toFixed(1)}`, had = posts.get(key); if (!had) posts.set(key, { x: c[0], z: c[1], y0, y1, n, a: atan2(-n[1], n[0]), one: true }); else { had.one = false; had.y0 = min(had.y0, y0); had.y1 = max(had.y1, y1); if (abs(had.n[0] * n[0] + had.n[1] * n[1]) < 0.94) had.n = [0, 0]; } };
  for (const c of S) {
    const { q, run, roof } = c, mid: P2 = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
    if (run.steps) flight(p, k, run, c.i); else { const e = (roof ? c.q : c.p).map((v): P3 => [...v]); if (run.lawn) { const [ux, uz] = dir(run.at[c.i], run.at[c.i + 1]), k = outer(c, ux, uz); for (const i of k ? [1, 2] : [0, 3]) e[i][2] = max(e[i][2] - 0.6, min(e[i][2] + 0.6, ground(e[i][0] + (k ? -uz : uz) * 0.03, e[i][1] + (k ? ux : -ux) * 0.03) + 0.01)); } P.quad([e[0][0], e[0][2], e[0][1]], [e[1][0], e[1][2], e[1][1]], [e[2][0], e[2][2], e[2][1]], [e[3][0], e[3][2], e[3][1]], c.cls); }
    if (roof) { const O = sides(run, 1.2), y = (v: P2, h: number): P3 => at(v[0], h, v[1]); D.quad(y(O[c.i][0], roof[0]), y(O[c.i + 1][0], roof[1]), y(O[c.i + 1][1], roof[1]), y(O[c.i][1], roof[0]), paint.ceil, CUT); } // wider than the passage, or the sun gets in along the edge
    // Around it: at each edge what lies beyond decides.
    for (const e of [0, 1, 2, 3]) {
      const a = q[e], b = q[(e + 1) % 4], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue;
      let nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; if ((a[0] - mid[0]) * nx + (a[1] - mid[1]) * nz < 0) { nx = -nx; nz = -nz; }
      const n0 = max(1, ceil(l / (roof ? 3 : 1.1))), F = Array.from({ length: n0 + 1 }, (_, i) => i / n0);
      for (const o of S) if (o !== c) for (const v of o.q) { const f = ((v[0] - a[0]) * (b[0] - a[0]) + (v[1] - a[1]) * (b[1] - a[1])) / (l * l), d = abs((v[0] - a[0]) * nx + (v[1] - a[1]) * nz); if (d < 0.4 && f * l > 0.04 && (1 - f) * l > 0.04) { const i = F.findIndex((g) => abs(g - f) * l < 0.12 && g > 0 && g < 1); if (i > 0) F[i] = f; else F.push(f); } } // where another stretch opens into this one
      for (const o of S) if (o !== c) for (let j = 0; j < 4; j++) { const v = o.q[j], t = o.q[(j + 1) % 4], ex = t[0] - v[0], ez = t[1] - v[1], D = (b[0] - a[0]) * ez - (b[1] - a[1]) * ex; if (abs(D) < 0.05) continue; const f = ((v[0] - a[0]) * ez - (v[1] - a[1]) * ex) / D, g = ((v[0] - a[0]) * (b[1] - a[1]) - (v[1] - a[1]) * (b[0] - a[0])) / D; if (f * l > 0.04 && (1 - f) * l > 0.04 && g > 0 && g < 1 && !F.some((h) => abs(h - f) * l < 0.04)) F.push(f); }
      F.sort((u, v) => u - v); const n = F.length - 1, along = (f: number): P3 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
      const top = (v: P3) => max(bank(v[0] + nx * 0.6, v[1] + nz * 0.6) + 0.1, ...[0.42, 0.9].flatMap((o) => [-0.35, 0, 0.35].map((d) => ground(v[0] + nx * o - nz * d, v[1] + nz * o + nx * d))));
      for (let i = 0; i < n; i++) {
        const u = along(F[i]), v = along(F[i + 1]), m = along((F[i] + F[i + 1]) / 2), next = S.filter((o) => o !== c).map((o) => ({ o, y: boreAt([{ ...o, p: o.q }], m[0] + nx * 0.12, m[1] + nz * 0.12)?.y })).filter((o) => o.y !== undefined).sort((r, s) => Number(!!r.o.roof) - Number(!!s.o.roof))[0]?.o;
        // Seen from the way, the left end of the piece first.
        const left = (v[0] - u[0]) * nz - (v[1] - u[1]) * nx < 0, [r, s] = left ? [v, u] : [u, v], R: P2 = [r[0], r[1]], T: P2 = [s[0], s[1]];
        if (roof) {
          if (next) continue; const f = 0.26;
          sheet(R, T, r[2] - 0.1, s[2] - 0.1, r[2] + f, s[2] + f, paint.low); const hr = above(c, r[0], r[1]) + 0.03, hs = above(c, s[0], s[1]) + 0.03; sheet(R, T, r[2] + f, s[2] + f, hr, hs, paint.wall);
          solid(ring(R, T, nx, nz), min(r[2], s[2]) - 0.5, max(hr, hs)); continue;
        }
        // Beside a lower way, or above ground that lies lower: the paving stands on a wall there, with a rail on it.
        const deep = run.lawn && !next ? null : next && !next.roof ? [r, s].map((o) => boreAt([{ ...next, p: next.q }], o[0] + nx * 0.12, o[1] + nz * 0.12)?.y ?? o[2]) : next ? null : [r, s].map((o) => ground(o[0] + nx * 0.5, o[1] + nz * 0.5));
        if (deep && max(r[2] - deep[0], s[2] - deep[1]) > 0.25) {
          const d = next ? 0 : OVER, A: P2 = [r[0] + nx * d, r[1] + nz * d], B: P2 = [s[0] + nx * d, s[1] + nz * d]; sheet(B, A, deep[1] - 0.3, deep[0] - 0.3, s[2] + 0.02, r[2] + 0.02, GREY); solid(ring(R, T, -nx, -nz, 0.08), min(deep[0], deep[1]) - 0.3, min(r[2], s[2]) - 0.05);
          if (max(r[2] - deep[0], s[2] - deep[1]) > (run.lawn ? 1.2 : 0.5)) { const X = (v: P3, y: number) => at(v[0] - nx * 0.05, v[2] + y, v[1] - nz * 0.05); for (const y of [0.95, 0.5]) D.beam(X(r, y), X(s, y), 0.055, RAIL, M.STEEL); if (i % 2 === 0) D.beam(X(r, -0.2), X(r, 0.95), 0.055, RAIL, M.STEEL); if (i === n - 1) D.beam(X(s, -0.2), X(s, 0.95), 0.055, RAIL, M.STEEL); p.fence(R[0] - k.x, R[1] - k.z, T[0] - k.x, T[1] - k.z, min(r[2], s[2]) - 0.3, max(r[2], s[2]) + 0.95); }
          continue;
        }
        if (next && !next.roof) continue;
        const over = !!next?.roof, inner = (o: P3): P3 => [o[0] + nx * 0.7, o[1] + nz * 0.7, o[2]], g0 = over ? topOver(inner(r)) : top(r), g1 = over ? topOver(inner(s)) : top(s), rise = max(g0 - r[2], g1 - s[2]);
        // Level with the ground: only the edge of the paving, which is a little farther out. The same where a way begins.
        if (run.lawn && rise < 0.7) { const o = (v: P3, y: number) => [v[0] + nx * OVER, y, v[1] + nz * OVER]; P.quad(o(r, r[2] - 0.4), o(s, s[2] - 0.4), o(s, max(g1, s[2])), o(r, max(g0, r[2])), C.GRASS, true); continue; }
        if (rise < 0.14 || rise < 0.6 && (e === 0 && c.i === 0 || e === 2 && c.i === run.at.length - 2)) { const d = e % 2 ? OVER : 0, A: P2 = [r[0] + nx * d, r[1] + nz * d], B: P2 = [s[0] + nx * d, s[1] + nz * d]; if (!over) { sheet(A, B, r[2] - 0.35, s[2] - 0.35, max(g0, r[2]), max(g1, s[2]), CAP); sheet(B, A, s[2] - 0.35, r[2] - 0.35, s[2], r[2], CAP); } continue; }
        const up = over ? 0.32 : 0.1, y0 = over ? min(above(next!, r[0], r[1]), above(next!, s[0], s[1])) - 0.01 : min(r[2], s[2]) - 0.4, t0 = max(g0 + up, r[2]), t1 = max(g1 + up, s[2]), o = (v: P2, t = THICK): P2 => [v[0] + nx * t, v[1] + nz * t];
        const wet = !over && abs(t0 - r[2]) > 0.5 && abs(t1 - s[2]) > 0.3; if (wet) { sheet(R, T, y0, y0, r[2] + 0.16, s[2] + 0.16, DAMP); sheet(R, T, r[2] + 0.16, s[2] + 0.16, t0, t1, GREY); } else sheet(R, T, y0, y0, t0, t1, GREY); sheet(o(T), o(R), min(g1, t1) - 0.5, min(g0, t0) - 0.5, t1, t0, GREY);
        if (over) D.quad(at(...lift(o(R), y0)), at(...lift(o(T), y0)), at(...lift(T, y0)), at(...lift(R, y0)), GREY, CUT); // the edge of the ceiling, from below
        // A coping that stands out a little.
        const lip = 0.05, h = 0.1, cr = (v: P2, side: number, y: number) => { const e2 = side < 0 ? -lip : THICK + lip; return at(v[0] + nx * e2, y, v[1] + nz * e2); };
        D.quad(cr(R, -1, t0 + h), cr(T, -1, t1 + h), cr(T, 1, t1 + h), cr(R, 1, t0 + h), CAP, CUT); D.quad(cr(R, -1, t0), cr(T, -1, t1), cr(T, -1, t1 + h), cr(R, -1, t0 + h), CAP, CUT); D.quad(cr(T, 1, t1), cr(R, 1, t0), cr(R, 1, t0 + h), cr(T, 1, t1 + h), CAP, CUT); D.quad(cr(R, 1, t0), cr(T, 1, t1), cr(T, -1, t1), cr(R, -1, t0), CAP, CUT);
        solid(ring(R, T, nx, nz), y0, min(t0, t1) + h);
        if (rise > 0.75) { const A = o(R, THICK / 2), B = o(T, THICK / 2), hi = over ? 0.75 : 0.92, X = (v: P2, y: number) => at(v[0], y, v[1]); for (const f of [1, 0.52]) D.beam(X(A, t0 + h + hi * f), X(B, t1 + h + hi * f), 0.055, RAIL, M.STEEL); if (i % 2 === 0) D.beam(X(A, t0 + h), X(A, t0 + h + hi), 0.055, RAIL, M.STEEL); if (i === n - 1) D.beam(X(B, t1 + h), X(B, t1 + h + hi), 0.055, RAIL, M.STEEL); p.fence(A[0] - k.x, A[1] - k.z, B[0] - k.x, B[1] - k.z, min(t0, t1), max(t0, t1) + h + hi); }
        { post(R, r[2] - 0.4, t0 + h, [nx, nz]); post(T, s[2] - 0.4, t1 + h, [nx, nz]); }
      }
    }
    if (roof) fittings(k, p, w, c);
  }
  // Where two walls meet at an angle a square post fills the corner, and a narrow one ends a wall. Along a straight wall there is none.
  for (const { x, z, y0, y1, n, a, one } of posts.values()) if (one || !n[0] && !n[1]) { p.frame(x - k.x, 0, z - k.z, a); D.box(one ? THICK / 2 : 0, (y0 + y1) / 2 + 0.03, 0, 0.46, y1 - y0 + 0.06, one ? 0.24 : 0.46, CAP, CUT); }
  p.frame();
  P.done();
  /** Which side of a strip of lawn lies away from the wall: 1 is the right. */
  function outer(c: Cell, ux: number, uz: number) { const m = [(c.q[0][0] + c.q[2][0]) / 2, (c.q[0][1] + c.q[2][1]) / 2]; return Number(ground(m[0] + uz * 1.9, m[1] - ux * 1.9) > ground(m[0] - uz * 1.9, m[1] + ux * 1.9)); }
  function topOver(v: P3) { k.look(v[0], v[1]); const f = W.floor(v[0], v[1], v[2] + 6.5); return max(f.y, bank(v[0], v[1]) + 0.1); }
}
const lift = (v: P2, y: number): P3 => [v[0], y, v[1]];

/** Steps down, one stretch of a run. */
function flight(p: Place, k: Kit, run: Run, i: number) {
  const a = run.at[i], b = run.at[i + 1]; if (abs(a[2] - b[2]) < 0.05) return; p.stairs(a[0] - k.x, a[2], a[1] - k.z, b[0] - k.x, b[2], b[1] - k.z, run.half * 2 + 0.02, 0xc6bfb0, CUT, C.STEPS);
}

/** What hangs in the passage: lamps on one side below the ceiling, a pipe on the other, a gutter with a grating along the foot of the wall, and what is painted on the walls. */
function fittings(k: Kit, p: Place, w: Passage, c: Cell) {
  const { q, run } = c, D = p.draw, H = c.roof!, l = hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), [ux, uz] = dir(q[0], q[3]), nx = uz, nz = -ux, on = (side: 0 | 1, s: number, off: number, y: number): P3 => { const h = H[0] + ((H[1] - H[0]) * s) / l, [a, b] = side ? [q[1], q[2]] : [q[0], q[3]], f = s / l, e = side ? 1 : -1; return [a[0] + (b[0] - a[0]) * f + nx * e * off - k.x, y < 0 ? h + y : y, a[1] + (b[1] - a[1]) * f + nz * e * off - k.z]; };
  const n = max(1, Math.round(l / 6)), turn = atan2(-nz, nx);
  for (let i = 0; i < n; i++) {
    const v = on(1, ((i + 0.5) * l) / n, 0, -0.24), o = (d: number): P3 => [v[0] + nx * d, v[1], v[2] + nz * d];
    D.tube([o(0), o(0.09)], [0.17, 0.17], 10, 0x2f3434, M.STEEL); D.tube([o(0.09), o(0.15)], [0.13, 0.09], 10, 0xfff0cf, M.LIT); D.beam([v[0] + nx * 0.17, v[1], v[2] + nz * 0.17], [v[0] + nx * 0.17, v[1] - 0.001, v[2] + nz * 0.17], 0.02, 0x2f3434);
  }
  D.beam(on(1, 0.1, 0.03, -0.06), on(1, l - 0.1, 0.03, -0.06), 0.035, 0x6d6a62, M.STEEL); // the cable that joins them
  D.tube([on(0, 0.05, 0.13, -0.14), on(0, l - 0.05, 0.13, -0.14)], [0.075, 0.075], 7, 0xbdb39a, M.STEEL); for (let s = 1.5; s < l; s += 3) { const a = on(0, s, 0.13, -0.03), b = on(0, s, 0.13, -0.24); D.beam(a, b, 0.05, 0x6d6a62, M.STEEL); }
  for (const e of [0, 1] as const) if ((e ? c.i === run.at.length - 2 : c.i === 0) && l > 8) { const s = e ? l - 0.5 : 0.5, y = q[e ? 3 : 0][2] + 0.012, a = on(0, s, 0.05, y), b = on(1, s, 0.05, y); D.beam(a, b, 0.02, 0x4a4b48, M.STEEL); D.quad([a[0] - ux * 0.13, y, a[2] - uz * 0.13], [b[0] - ux * 0.13, y, b[2] - uz * 0.13], [b[0] + ux * 0.13, y, b[2] + uz * 0.13], [a[0] + ux * 0.13, y, a[2] + uz * 0.13], 0x565751, M.LOUVER); }
  if (w.mural && l > 8) for (const side of [0, 1] as const) { const lo = 0.45, y0 = min(q[0][2], q[3][2]), hi = min(...H) - y0 - 0.42, v = on(side, l / 2, 0.02, y0 + (lo + hi) / 2); p.board(l - 0.6, hi - lo, DAYS[side], v[0], v[1], v[2], { a: side ? turn : turn + PI, px: min(72, 2000 / l) }); }
}

export function passages(g: Game) {
  for (const w of PASSAGES) {
    const S = cells(w), X = S.flatMap((c) => c.p.map((q) => q[0])), Z = S.flatMap((c) => c.p.map((q) => q[1])), box = [min(...X) - 4, min(...Z) - 4, max(...X) + 4, max(...Z) + 4] as [number, number, number, number], W = g.world;
    // Where the map's ground was bent for a street beside the way, the survey's comes back first.
    const soil = new Map((SOIL[w.id] ?? []).map(([a, b, y]) => [`${a},${b}`, y])); if (soil.size) { const at = (none: number) => (a: number, b: number) => soil.get(`${a},${b}`) ?? none, far = [...soil.keys()].map((k) => k.split(',').map(Number)), B: typeof box = [min(...far.map((q) => q[0])), min(...far.map((q) => q[1])), max(...far.map((q) => q[0])), max(...far.map((q) => q[1]))]; W.lower(B, at(1e3)); W.raise(B, at(-99)); }
    W.raise(box, fill(w)); W.bore(S);
    for (const c of S) if (!c.roof) {
      const r = c.p.map((q): P2 => [q[0], q[1]]); W.clearing(r, { plants: true, swept: true, banks: true });
      if (c.run.lawn) continue; for (const [far, o] of [[w.tidy ?? 2.6, { plants: true, trees: false, furniture: false, cars: false }], [1.1, {}], [2.2, { trees: false, furniture: false, cars: false, banks: true }]] as const) { const E = sides(c.run, far), a = E[c.i], b = E[c.i + 1]; W.clearing([a[0], a[1], b[1], b[0]], o); } // walls that the map put into a bank beside a road, with the ground on them, too
    }
    // Before a stair or the head of a ramp nothing stands in the way either.
    for (const run of w.runs) if (!run.roof) for (const e of [0, run.at.length - 1]) { const a = run.at[e], b = run.at[e ? e - 1 : 1], [ux, uz] = dir(b, a), h = run.half, o = (s: number, t: number): P2 => [a[0] + ux * s - uz * t, a[1] + uz * s + ux * t]; W.clearing([o(0, -h), o(2.6, -h), o(2.6, h), o(0, h)], {}); }
    for (const c of S) if (c.roof) { const l = hypot(c.q[3][0] - c.q[0][0], c.q[3][1] - c.q[0][1]); for (let s = 4; s < l; s += 9) W.lamp(c.q[0][0] + ((c.q[3][0] - c.q[0][0]) * s) / l, c.q[0][1] + ((c.q[3][1] - c.q[0][1]) * s) / l, 7, 70); }
    const [x, z] = w.at; group(g, `passage-${w.id}`, x, z, 'chunk', (k) => build(k, w)).also = w.also;
  }
}
