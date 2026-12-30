import type { World } from '../world/world';
import { scout, type Ladder } from './climb';

type V3 = [number, number, number];
const R = 0.34, TALL = 1.8, STEP = 0.55, CELL = 0.25, MOST = 420;
/** Narrower than this no ladder is put up. */
const WIDE = 0.5;

/** Is somebody caught here: wedged in between walls, or in a slot between houses that is wide enough to fall into, too narrow for a ladder, and closed at every end? Rooms, yards and passages that lead on do not count,
 *  nor does a slot with something in it one can climb. Only asked when somebody has pushed for a while without getting anywhere: at most places the first line answers. */
export function caught(W: World, x: number, y: number, z: number, ladders: (x: number, z: number) => readonly Ladder[]): boolean {
  const K = W.collision, tight = (u: number, h: number, v: number, r: number) => K.narrow(u, v, h, h + TALL, r, STEP);
  if (!tight(x, y, z, WIDE)) return false;
  if (tight(x, y, z, R)) return true;
  if (W.floor(x, z, 1e4).y > y + 2.4 || W.surface(x, z).water) return false;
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

/** The nearest place around with room to stand on, on whichever level: beside the slot, or up on the edge one came from. */
export function beside(W: World, x: number, y: number, z: number, good: (p: V3) => boolean): V3 | null {
  const K = W.collision, all: [number, V3][] = [], pen = W.enclosed(x, z);
  for (let r = 0.5; r <= 6; r += 0.5) for (let k = 0, n = 8 + Math.round(r * 4); k < n; k++) {
    const u = x + Math.cos((k / n) * 6.2832) * r, v = z + Math.sin((k / n) * 6.2832) * r; if (!W.within(u, v, 95) || W.surface(u, v).water || W.enclosed(u, v) !== pen) continue;
    for (const top of [y + STEP, y + 14]) {
      const h = W.floor(u, v, top).y; if (h < y - 6 || W.ceiling(u, v, h + 0.5) < h + TALL || W.slab(u, v, h + 0.1, h + TALL) || K.blocked(u, v, h + 0.1, h + TALL) || K.resolve(u, v, h, h + TALL, WIDE, 0.3).n) continue;
      all.push([r + 0.35 * Math.abs(h - y), [u, h, v]]);
    }
  }
  return all.sort((a, b) => a[0] - b[0]).find(([, p]) => good(p))?.[1] ?? null;
}
