import type { Pack } from '../format';
import { C } from '../classes';

/** Paths of parks and squares, and paving, but no sidewalk. */
export const LANES = new Set<number>([C.PATH, C.TRAIL, C.STEPS, C.PIER, C.BOARDWALK, C.PLAZA, C.PAVED, C.REDBRICK, C.YELLOWBRICK, C.BRICKS]);
/** The edges of paths and paving in the ground of a block, four numbers each: the sides that only one triangle has. */
export function rims(a: Pack['a'], q: number): number[] {
  const gi = a.gi as ArrayLike<number> | undefined, gk = a.gk as Uint8Array | undefined, xy = a.gxy as Uint16Array, out: number[] = []; if (!gi || !gk) return out; const n = gk.length, once = new Set<number>();
  for (let t = 0; t < gi.length; t += 3) if (LANES.has(gk[gi[t]])) for (let e = 0; e < 3; e++) { const u = gi[t + e], v = gi[t + ((e + 1) % 3)], k = u < v ? u * n + v : v * n + u; if (!once.delete(k)) once.add(k); }
  for (const k of once) { const u = Math.floor(k / n) * 2, v = (k % n) * 2; out.push(xy[u] * q, xy[u + 1] * q, xy[v] * q, xy[v + 1] * q); }
  return out;
}
