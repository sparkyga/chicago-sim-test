import type { Game } from '../../game/game';
import { C, RAISE } from '../../world/classes';
import { paving } from './crossings';
import { group, type Kit } from './kit';
import { STRETCHES } from './underpasses.data';

/** Where the railroad or an expressway passes over a street the survey's bank lies on the sidewalk, up to the girders. Here the walk goes through level, and an upright wall of concrete behind it
 *  holds the bank, as it does in the city. The streets themselves are put right in the data. */
const { hypot, max, min, abs } = Math;
/** The wall stands so far from the middle of the walk; so far behind it the ground is cut, because it is drawn in pieces of some metres. */
const WALL = 1.75, BEHIND = 2.6, FRONT = 2.3; // `FRONT` where the map has a wall already: behind it nothing may be hollowed out
type Line = (typeof STRETCHES)[number][1];
/** Nearest place on a line: metres from it, to the side of the street positive, its height there, the bank and the way to the curb. */
function on([side, L]: (typeof STRETCHES)[number], x: number, z: number) {
  let best = { d: 1e9, o: 0, y: 0, curb: 0, end: 0 };
  for (let i = 0; i + 1 < L.length; i++) {
    const [a, b] = [L[i], L[i + 1]], ux = b[0] - a[0], uz = b[1] - a[1], l2 = ux * ux + uz * uz, t = ((x - a[0]) * ux + (z - a[1]) * uz) / l2, f = max(0, min(1, t)), dx = x - a[0] - ux * f, dz = z - a[1] - uz * f, d = hypot(dx, dz);
    if (d < best.d) best = { d, o: ((-uz * dx + ux * dz) / Math.sqrt(l2)) * side, y: a[2] + (b[2] - a[2]) * f, curb: a[4] + (b[4] - a[4]) * f, end: i === 0 && t < 0 || i === L.length - 2 && t > 1 ? abs(((x - a[0] - ux * f) * ux + (z - a[1] - uz * f) * uz) / Math.sqrt(l2)) : 0 };
  }
  return best;
}
/** Points along a line, moved to the side away from the street. */
const beside = (side: number, L: Line, o: number) => L.map((p, i) => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + ((b[1] - a[1]) / l) * side * o, p[1] - ((b[0] - a[0]) / l) * side * o]; });

/** The rim of the strip that was cut: on the side of the street (-1) or behind the wall (1), a metre longer than the line. */
function ends(side: number, L: Line, e: -1 | 1): [number, number][] {
  const q = beside(side, L, e > 0 ? WALL + BEHIND + 0.4 : -Math.max(...L.map((p) => p[4])) - 1), far = (a: number[], b: number[]) => { const l = hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + (a[0] - b[0]) / l, a[1] + (a[1] - b[1]) / l]; };
  return [far(q[0], q[1]), ...q.slice(1, -1), far(q[q.length - 1], q[q.length - 2])] as [number, number][];
}

function wall(k: Kit, side: number, L: Line) {
  const P = paving(k, 240), solid = k.at(k.x, k.z, 0, 0), A = beside(side, L, WALL), B = beside(side, L, WALL + 0.35), D = beside(side, L, WALL + BEHIND + 0.6), W = k.g.world;
  // It sinks to nothing at both ends, where the bank does.
  const top = L.map((p, i) => { const e = min(i, L.length - 1 - i); return max(p[2], e ? p[3] + 0.12 : min(p[3], p[2] + 0.5)); });
  for (let i = 0; i + 1 < L.length; i++) {
    const [a, b] = [L[i], L[i + 1]], [s, t] = [top[i], top[i + 1]]; if (max(s - a[2], t - b[2]) < 0.35) continue;
    const lo = min(a[2], b[2]) - 0.6, q = (p: number[], y: number) => [p[0], y, p[1]];
    P.quad(q(A[i], lo), q(A[i + 1], lo), q(A[i + 1], t), q(A[i], s), C.WALL, true); P.quad(q(A[i], s), q(A[i + 1], t), q(B[i + 1], t), q(B[i], s), C.CURB);
    // What was cut away behind it is closed on top, down to the ground that is left there.
    const back = (p: number[], y: number) => { const g = W.surface(p[0], p[1]).y; return min(y - 0.02, max(y - 1.2, g + 0.02)); }, ys = back(D[i], s), yt = back(D[i + 1], t);
    P.quad(q(B[i], s - 0.03), q(B[i + 1], t - 0.03), q(D[i + 1], yt), q(D[i], ys), C.PAVED); k.floors.quad([B[i][0], s - 0.03, B[i][1]], [B[i + 1][0], t - 0.03, B[i + 1][1]], [D[i + 1][0], yt, D[i + 1][1]], [D[i][0], ys, D[i][1]], 0.3, C.PAVED);
    solid.fence(A[i][0] - k.x, A[i][1] - k.z, A[i + 1][0] - k.x, A[i + 1][1] - k.z, lo, max(s, t));
  }
  P.done();
}

export function underpasses(g: Game) {
  STRETCHES.forEach((S, n) => {
    const [side, L] = S, deep = (L.some((p) => p[3]) ? WALL + BEHIND : FRONT), X = L.map((p) => p[0]), Z = L.map((p) => p[1]), m = L[L.length >> 1];
    g.world.lower([min(...X) - 7, min(...Z) - 7, max(...X) + 7, max(...Z) + 7], (x, z) => { const q = on(S, x, z); return q.end > 1.2 || (q.o < 0 ? q.d > deep : q.d > q.curb + 1) ? 1e3 : q.y - RAISE[C.SIDEWALK]; });
    // Walls that the map had put into the bank would stand across the walk now.
    if (L.some((p) => p[3])) g.world.clearing([...ends(side, L, -1), ...ends(side, L, 1).reverse()], { trees: false, furniture: false, cars: false, banks: true });
    group(g, `underpass${n}`, m[0], m[1], 'chunk', (k) => wall(k, side, L));
  });
}
