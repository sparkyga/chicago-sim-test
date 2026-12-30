import type { Prism } from '../world/collision';
import type { World } from '../world/world';
import { scout, type Ladder } from './climb';

type V3 = [number, number, number];
const R = 0.34, TALL = 1.8, STEP = 0.55, CELL = 0.25, MOST = 420;
/** Narrower than this no ladder is put up. */
const WIDE = 0.5;

/** The buildings on both sides of a gap, if this is one: open sky above, and at least two houses that stand up beside it. Walls, fences, furniture and everything indoors are none: there nobody is ever taken anywhere. */
function houses(W: World, x: number, y: number, z: number): Prism[] | null {
  if (W.ceiling(x, z, y + 0.5) < 1e4) return null;
  const all = W.collision.near(x, z, 1.5), l = all.filter((p) => p.z0 < y + 1 && p.z1 > y + 2.2 && Math.min(p.maxX - p.minX, p.maxZ - p.minZ) > 2.5);
  const two = (p: Prism, q: Prism) => (p.b !== undefined && q.b !== undefined ? p.b !== q.b : p.minX > q.maxX - 0.3 || q.minX > p.maxX - 0.3 || p.minZ > q.maxZ - 0.3 || q.minZ > p.maxZ - 0.3);
  return l.some((p) => l.some((q) => two(p, q))) ? all : null;
}
/** Is the way from a gap to a place free: straight up between the houses, if the place is higher, and across at the height of a chest? Never through a wall. */
export function open(W: World, x: number, y: number, z: number, [u, h, v]: V3): boolean {
  const top = Math.max(y, h), c = W.collision.resolve(x, z, top + STEP, top + TALL - 0.1, 0.05, 0); // whoever is wedged in stands a little inside the wall
  if (Math.hypot(c.x - x, c.z - z) > 0.3 || W.ceiling(u, v, h + 0.5) < top + TALL) return false;
  x = c.x; z = c.z; const n = Math.ceil(Math.hypot(u - x, v - z) / 0.1);
  const K = W.collision, lo = top + STEP, hi = top + TALL - 0.1;
  for (let i = 0; i <= n; i++) { const a = x + ((u - x) * i) / n, b = z + ((v - z) * i) / n; if (K.blocked(a, b, lo, hi) || W.slab(a, b, lo, hi) || K.fences(a, b, 0.06).some((f) => f.y1 > lo && f.y0 < hi)) return false; }
  return true;
}

/** Is somebody caught here: wedged in between walls, or in a slot between houses that is wide enough to fall into, too narrow for a ladder, and closed at every end? Rooms, yards and passages that lead on do not count,
 *  nor does a slot with something in it one can climb. Only asked when somebody has pushed for a while without getting anywhere: at most places the first line answers. */
export function caught(W: World, x: number, y: number, z: number, ladders: (x: number, z: number) => readonly Ladder[]): boolean {
  const K = W.collision, tight = (u: number, h: number, v: number, r: number) => K.narrow(u, v, h, h + TALL, r, STEP);
  if (!tight(x, y, z, WIDE) || !houses(W, x, y, z)) return false;
  if (tight(x, y, z, R)) return true;
  if (W.surface(x, z).water) return false;
  const seen = new Set<number>([0]), cells: [number, number, number][] = [[0, 0, y]], key = (i: number, j: number) => (i + 500) * 1000 + j + 500; seen.add(key(0, 0));
  for (let n = 0; n < cells.length; n++) {
    if (n > MOST) return false; // it goes on
    const [i, j, h] = cells[n], u = x + i * CELL, v = z + j * CELL;
    for (const [a, b] of WAYS) {
      const k = key(i + a, j + b); if (seen.has(k)) continue; seen.add(k);
      const p = u + a * CELL, q = v + b * CELL, s = W.surface(p, q); if (!s.water && s.y > h + STEP) continue;
      const f = W.floor(p, q, h + STEP).y; if (W.slab(p, q, f + STEP, f + TALL - 0.1)) continue;
      const c = K.resolve(p, q, f, f + TALL, R, STEP); if (c.n > 3 || Math.hypot(c.x - p, c.z - q) > 0.24) continue; // a wall; a step aside is all the room there is between two cells
      if (s.water || f < h - STEP || !tight(c.x, f, c.z, WIDE)) return false; // down, or out into the open
      cells.push([i + a, j + b, f]);
    }
  }
  // Closed all round. Is there a ladder in it, or an edge to climb?
  return !cells.some(([i, j, h]) => { const u = x + i * CELL, v = z + j * CELL; return ladders(u, v).some((l) => Math.hypot(l.x - u, l.z - v) < 0.9 && l.y0 < h + 2) || ((i + j) % 2 === 0 && WAYS.some(([a, b]) => scout(W, u, h, v, a, b, 0.3))); });
}
const WAYS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** The nearest place around with room to stand on and a free way to it: beside the slot, or up on the edge of one of its houses. */
export function beside(W: World, x: number, y: number, z: number, good: (p: V3) => boolean): V3 | null {
  const K = W.collision, all: [number, V3][] = [], pen = W.enclosed(x, z), own = houses(W, x, y, z) ?? [];
  for (let r = 0.5; r <= 6; r += 0.5) for (let k = 0, n = 8 + Math.round(r * 4); k < n; k++) {
    const u = x + Math.cos((k / n) * 6.2832) * r, v = z + Math.sin((k / n) * 6.2832) * r; if (!W.within(u, v, 95) || W.surface(u, v).water || W.enclosed(u, v) !== pen) continue;
    for (const top of [y + STEP, y + 14]) {
      const h = W.floor(u, v, top).y; if (h < y - 6 || W.ceiling(u, v, h + 0.5) < h + TALL || W.slab(u, v, h + 0.1, h + TALL) || K.blocked(u, v, h + 0.1, h + TALL) || K.resolve(u, v, h, h + TALL, WIDE, 0.3).n) continue;
      if (h > y + STEP && !own.includes(W.floor(u, v, h + 0.05).prism!) || !open(W, x, y, z, [u, h, v])) continue;
      all.push([r + 0.35 * Math.abs(h - y), [u, h, v]]);
    }
  }
  return all.sort((a, b) => a[0] - b[0]).find(([, p]) => good(p))?.[1] ?? null;
}
