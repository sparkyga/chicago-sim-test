import type { Bore } from '../../world/bores';
import { C } from '../../world/classes';
import { BANKS, WINGS } from './passages.banks';
import type { Passage, Run } from './passages.data';

/** Where the tunnels for walkers run: corners, floors and the ground behind their walls. Nothing is drawn here, so checks can use it too. */
const { hypot, max, min, abs } = Math;
export type P2 = [number, number]; export type P3 = [number, number, number];
/** So far the ground is cut away under the walls. */
export const OVER = 0.26;
/** Corners left and right of each point of a run, `more` metres farther out. At a bend they lie on the line that halves it. */
export function sides({ at, half, face }: Run, more = 0): [P2, P2][] {
  return at.map(([x, z, , l = half, r = l], i) => {
    const a = at[max(0, i - 1)], b = at[min(at.length - 1, i + 1)], u = i ? dir(a, at[i]) : dir(at[i], b), v = i < at.length - 1 ? dir(at[i], b) : u, m = hypot(u[0] + v[0], u[1] + v[1]) || 1, h: P2 = [(u[0] + v[0]) / m, (u[1] + v[1]) / m], k = 1 / max(0.5, h[0] * u[0] + h[1] * u[1]), t = i === 0 ? face?.[0] : i === at.length - 1 ? face?.[1] : null, c = t ? 1 / (t[0] * h[1] - t[1] * h[0]) : 0, n: P2 = t ? [t[0] * c, t[1] * c] : [h[1] * k, -h[0] * k]; // left of the way is north of one that leads east
    return [[x + n[0] * (l + more), z + n[1] * (l + more)], [x - n[0] * (r + more), z - n[1] * (r + more)]];
  });
}
export const dir = (a: readonly (number | undefined)[], b: readonly (number | undefined)[]): P2 => { const x = b[0]! - a[0]!, z = b[1]! - a[1]!, l = hypot(x, z) || 1; return [x / l, z / l]; };
/** All stretches of one: those of the way and the strips of ground before the walls beside its portals. */
export const runsOf = (w: Passage): Run[] => [...w.runs, ...(WINGS[w.id] ?? [])];
export interface Cell extends Bore { run: Run; i: number; /** The way itself, without what lies under the walls. */ q: P3[] }
/** Quadrangles of all runs: left and right at one point, right and left at the next. */
export function cells(w: Passage): Cell[] {
  return runsOf(w).flatMap((run) => {
    const S = sides(run), O = run.roof ? S : sides(run, OVER), e = run.steps ? 0.06 : 0, at = run.at, n = at.length - 1, R = run.roof, h = (i: number) => R![0] + ((R![1] - R![0]) * i) / n;
    // Two stretches overlap by a finger's breadth, or whoever steps on the crack between them stands on the ground above.
    const lap = (T: [P2, P2][]) => T.map(([l, r], i): [P2, P2] => { if (i && i < n) return [l, r]; const [ux, uz] = i ? dir(at[i - 1], at[i]) : dir(at[1], at[0]), o = (p: P2): P2 => [p[0] + ux * 0.07, p[1] + uz * 0.07]; return [o(l), o(r)]; }), L = lap(O);
    return at.slice(1).map((b, i): Cell => { const a = at[i], c = (T: [P2, P2][], d: number): P3[] => [[...T[i][0], a[2] - d], [...T[i][1], a[2] - d], [...T[i + 1][1], b[2] - d], [...T[i + 1][0], b[2] - d]]; return { run, i, q: c(S, 0), p: c(L, e), cls: run.lawn ? C.GRASS : C.PAVED, roof: R && [h(i), h(i + 1)] }; });
  });
}

/** Does the way turn a corner at a point? Then the ground outside of the corner belongs to neither stretch. */
const bent = ({ at }: Run, i: number) => { if (i < 1 || i > at.length - 2) return false; const u = dir(at[i - 1], at[i]), v = dir(at[i], at[i + 1]); return u[0] * v[0] + u[1] * v[1] < 0.9; };
/** How high the ground lies beside a run where the survey has a slope instead of a wall: it knows a height every two metres. */
export function fill(w: Passage, lids = true): (x: number, z: number) => number {
  const banks = BANKS[w.id] ?? [], R = 2.9;
  return (x, z) => {
    let y = -99;
    runsOf(w).forEach((run, n) => run.at.slice(1).forEach((b, i) => {
      if (run.roof && !lids) return; const a = run.at[i], [ux, uz] = dir(a, b), l = hypot(b[0] - a[0], b[1] - a[1]), s = (x - a[0]) * ux + (z - a[1]) * uz, d = (x - a[0]) * uz - (z - a[1]) * ux, [A, B] = [banks[n]?.[i], banks[n]?.[i + 1]]; if (!A || !B) return; // d is positive to the left
      const f = max(0, min(1, s / l)), k = d > 0 ? 0 : 1, wa = a[3 + k] ?? run.half, wide = wa + ((b[3 + k] ?? run.half) - wa) * f, M = banks[n];
      // Within the way nothing is raised for the first metres from where it begins, or a bank would lie across it.
      if (!run.roof && !run.lawn && abs(d) < wide - 0.1) { const gone = run.at.slice(1, i + 1).reduce((t, q, j) => t + hypot(q[0] - run.at[j][0], q[1] - run.at[j][1]), 0), rest = run.at.slice(i + 1).reduce((t, q, j) => (j ? t + hypot(q[0] - run.at[i + j][0], q[1] - run.at[i + j][1]) : 0), 0), none = (e: number) => M[e][0] === null && M[e][1] === null; if (none(0) && gone + s < 2.9 || none(M.length - 1) && rest + l - s < 2.9) return; }
      const front = (p: readonly (number | undefined)[], f: P2 | null, e: number) => { const n: P2 = f ? [-f[1], f[0]] : [ux, uz], g = (n[0] * ux + n[1] * uz) * e < 0 ? -1 : 1; return ((x - p[0]!) * n[0] + (z - p[1]!) * n[1]) * g; }; // metres before the face of a portal, less than 0 behind it
      if (run.roof ? (() => { const [p, q] = [i ? -9 : front(a, run.face?.[0] as P2 ?? null, -1), i < run.at.length - 2 ? -9 : front(b, run.face?.[1] as P2 ?? null, 1)]; return p > 0.6 || q > 0.6 || p < -R && q < -R || abs(d) > wide + R; })() : s < (run.steps || bent(run, i) && abs(d) > wide - 0.4 ? -R : -0.5) || s > l + (run.steps || bent(run, i + 1) && abs(d) > wide - 0.4 ? R : 0.5) || abs(d) > wide + R) return;
      const p = run.roof ? A[k] ?? A[1 - k] : A[k], q = run.roof ? B[k] ?? B[1 - k] : B[k], h = p === null ? q : q === null ? p : p + (q - p) * f; if (h !== null && (p !== null || f > 0.5) && (q !== null || f < 0.5) && !(!run.roof && (run.lawn || A[1 - k] === null && B[1 - k] === null) && abs(d) < 2.4 - run.half)) y = max(y, h); // where the other side has no wall only so far that the ground there stays as it is
    }));
    return y;
  };
}
