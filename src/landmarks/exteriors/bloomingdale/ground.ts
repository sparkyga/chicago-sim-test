import type { Game } from '../../../game/game';
import type { Chunk } from '../../../world/world';
import { CROSSINGS, EAST, lowAt, midZ, northZ, pathY, southZ, WEST } from './line';

/** The survey knows heights every two metres, which turns the upright walls of the embankment into grass slopes and lets the
 *  streets climb under its bridges. So the ground goes down to the street between and right beside the walls, and everything
 *  above that is built by hand. */
const OUT = 4.5, WALK = 4.5, FREE = 1e9;

/** Height of a street in the middle, north or south of the bridge, from the four heights measured there. */
const FROM = [4.6, 9, 16, 26];
function street(x: number, z: number): number {
  let top = FREE;
  for (const c of CROSSINGS) if (c.y) {
    const m = (c.curb[0] + c.curb[1]) / 2, dz = z - midZ(m), out = Math.max(c.curb[0] + dz * c.drift - x, x - c.curb[1] - dz * c.drift, 0); if (out > WALK + 14) continue;
    const n = northZ(m) - z, s = z - southZ(m), d = Math.max(n, s); if (d > FROM[3] + 4) continue;
    const [a, b] = [c.y.slice(0, 4), c.y.slice(4)]; let y: number;
    if (d <= 0) y = a[0] + ((b[0] - a[0]) * -n) / (southZ(m) - northZ(m)); else { const l = n > 0 ? a : b; let i = 0; while (i < 2 && FROM[i + 1] < d) i++; y = l[i] + (l[i + 1] - l[i]) * Math.min(1, Math.max(0, (d - FROM[i]) / (FROM[i + 1] - FROM[i]))); }
    // Sidewalks lie a little higher; behind them the land may rise again.
    top = Math.min(top, y + 0.2 + Math.min(out, WALK) * 0.08 + Math.max(0, out - WALK) * 0.7 + Math.max(0, d - FROM[2]) * 0.12);
  }
  return top;
}

/** Greatest height of the ground at a point. */
export function groundTop(x: number, z: number): number {
  const y = street(x, z); if (x < WEST || x > EAST + 1) return y;
  const n = northZ(x), s = southZ(x); if (z < n - OUT || z > s + OUT) return y;
  const a = lowAt(-1, x), b = lowAt(1, x);
  if (z < n) return Math.min(y, a || FREE); if (z > s) return Math.min(y, b || FREE);
  if (a && b) return Math.min(y, a + ((b - a) * (z - n)) / (s - n));
  return Math.min(y, (z < midZ(x) ? a : b) || pathY(x) - 0.45); // where one side is open the ground there only stays below the path
}

/** Trees between the walls stand in the beds beside the path. Crowns from below must not lie across it. */
function trees(c: Chunk) {
  if (c.x0 > EAST || c.x0 + 256 < WEST || c.z0 !== 512) return;
  const M = c.trees, posts = c.solids.posts;
  for (let o = 0; o < M.length; o += 16) {
    const X = c.x0 + M[o + 12], Z = c.z0 + M[o + 14]; if (X < WEST || X > EAST || Z < northZ(X) - 16 || Z > southZ(X) + 16) continue;
    const y = M[o + 13], h = M[o + 5], d = Math.abs(Z - midZ(X)), r = Math.hypot(M[o], M[o + 2]), slim = (w: number) => { for (const e of [0, 2, 8, 10]) M[o + e] *= Math.min(1, w / r); };
    if (Z < northZ(X) + 0.1 || Z > southZ(X) - 0.1) { const t = pathY(X), w = (d - 3.6) / 1.28; if (r > w && y + h > t && y + h * 0.24 < t + 4) slim(Math.max(0.35 * r, w)); continue; }
    const base = pathY(X), i = posts.findIndex((q) => Math.abs(q.x - X) < 0.02 && Math.abs(q.z - Z) < 0.02);
    M[o + 13] = base; slim(Math.min(h * 0.4, Math.max(0.6, (d - 2.1) / 1.25))); if (i >= 0) { posts[i].y0 = base; posts[i].y1 = base + h * 0.5; }
  }
}
/** Call when the module registers. */
export function trailGround(g: Game) { g.world.lower([WEST - 24, 572, EAST + 24, 712], groundTop); g.world.onChunk.push((c, on) => { if (on) trees(c); }); }
