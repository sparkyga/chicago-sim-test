import { PASSAGES, type Passage } from './passages.data';

/** A point on a way through a tunnel: x, z, height of the floor, and whether steps lead there. */
export type Step = [number, number, number, boolean];
/** The ways between any two free ends of a tunnel that lead below the ground, the shortest for each pair. For the survey of the router, the line it draws, and the suite that walks them. */
export function through(w: Passage): Step[][] {
  interface Node { p: Step; r: number; tip: boolean; next: Node[] }
  const N: Node[] = w.runs.flatMap((run, r) => run.at.map((q, i) => ({ p: [q[0], q[1], q[2], !!run.steps] as Step, r, tip: i === 0 || i === run.at.length - 1, next: [] as Node[] }))), d = (a: Node, b: Node) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]), out: Step[][] = [];
  N.forEach((a, i) => N.forEach((b, j) => { if (a.r === b.r ? Math.abs(i - j) === 1 : d(a, b) < 2.9) a.next.push(b); }));
  const free = N.filter((a) => a.tip && N.every((b) => b.r === a.r || d(a, b) > 2.45));
  for (const a of free) {
    const far = new Map<Node, number>([[a, 0]]), from = new Map<Node, Node>(), todo = new Set(N);
    for (;;) { let c: Node | null = null; for (const n of todo) if (far.has(n) && (!c || far.get(n)! < far.get(c)!)) c = n; if (!c) break; todo.delete(c); for (const n of c.next) { const l = far.get(c)! + d(c, n); if (l < (far.get(n) ?? 1e9)) { far.set(n, l); from.set(n, c); } } }
    for (const b of free) if (b !== a && far.has(b)) { const path = [b]; while (from.has(path[0])) path.unshift(from.get(path[0])!); if (path.some((n, i) => i && n.r === path[i - 1].r && w.runs[n.r].roof)) out.push(path.filter((n, i) => !i || d(n, path[i - 1]) > 0.05).map((n) => n.p)); }
  }
  return out;
}
export const long = (l: readonly (readonly [number, number, ...unknown[]])[]) => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);

let all: Step[][] | null = null;
/** The bends of a link of the router from one place to another: the points in between, or null if it is not one of these tunnels. */
export function bends(ax: number, az: number, bx: number, bz: number): [number, number][] | null {
  all ??= PASSAGES.flatMap(through); let best: Step[] | null = null, d = 20;
  for (const l of all) { const e = l[l.length - 1], a = Math.hypot(l[0][0] - ax, l[0][1] - az), b = Math.hypot(e[0] - bx, e[1] - bz); if (a < 13 && b < 13 && a + b < d) { d = a + b; best = l; } }
  return best && best.map((p) => [p[0], p[1]]);
}
