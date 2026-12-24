import type { World } from '../../../world/world';
import { EVERY } from '../../baseball/catch';
import type { Shot } from '../../baseball/eye';
import type { Places } from '../../baseball/venue';
import { HOME, SHEFFIELD_X } from '../plan';

/** Where to stand on the street to see a ball come over the wall and down: a free view of the last second and a half of its way, the park behind it, and no tree in the picture. */
const { abs, cos, floor, hypot, max, min, sin, PI } = Math;
type V = { x: number; y: number; z: number };
/** Places that were good in pictures. They win when it is close. */
const TRIED: readonly (readonly [number, number])[] = [[-463, -3246], [-355, -3096]];
/** North of the park and east of it. */
const outside = (x: number, z: number) => z < -3222 || x > SHEFFIELD_X + 2;

/** A crown is an egg around y with radius r and half its height h. */
interface Crown { x: number; y: number; z: number; r: number; h: number }
function crowns(W: World, x: number, z: number, far: number): Crown[] {
  const out: Crown[] = [];
  for (const c of W.chunks.values()) {
    if (hypot(c.x0 + 128 - x, c.z0 + 128 - z) > far + 190) continue;
    const T = c.trees;
    for (let o = 0; o < T.length; o += 16) { const X = T[o + 12] + c.x0, Z = T[o + 14] + c.z0, r = hypot(T[o], T[o + 2]); if (r > 0.1 && hypot(X - x, Z - z) < far + r) out.push({ x: X, y: T[o + 13] + T[o + 5] * 0.62, z: Z, r: r * 1.02, h: T[o + 5] * 0.4 }); }
  }
  return out;
}
/** Is a crown between two places? */
function hides(c: Crown, a: V, b: V) {
  const ax = (a.x - c.x) / c.r, ay = (a.y - c.y) / c.h, az = (a.z - c.z) / c.r, dx = (b.x - a.x) / c.r, dy = (b.y - a.y) / c.h, dz = (b.z - a.z) / c.r;
  const k = min(1, max(0, -(ax * dx + ay * dy + az * dz) / (dx * dx + dy * dy + dz * dz || 1)));
  return hypot(ax + dx * k, ay + dy * k, az + dz * k) < 1;
}
/** Is a house, a wall or a trunk between them? The last metre does not count: the ball may have hit a house there. */
function walled(W: World, a: V, b: V) {
  const n = floor(hypot(b.x - a.x, b.z - a.z) / 0.7);
  for (let i = 1; i < n - 1; i++) { const k = i / n, y = a.y + (b.y - a.y) * k; if (y > 45) return false; if (W.collision.blocked(a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k, y - 0.1, y + 0.1)) return true; }
  return false;
}

/** Seconds before it lands, and how much it matters that one sees the ball then. */
const MOMENTS: readonly (readonly [number, number])[] = [[0, 9], [0.2, 8], [0.45, 7], [0.8, 6], [1.2, 4], [1.6, 3]];
export function corner(W: World, way: Places): Shot | null {
  const end = way[way.length - 1];
  if (!end) return null;
  const g = W.surface(end.x, end.z).y;
  if (end.y - g > 4.5) return null; // on a roof nobody in the street sees it
  const at = (back: number) => way[max(0, way.length - 1 - floor(back / EVERY))];
  const seen = MOMENTS.map(([back, w]) => ({ p: back ? at(back) : { x: end.x, y: max(g + 0.5, end.y), z: end.z }, w })), fx = end.x - HOME.x, fz = end.z - HOME.z, fl = hypot(fx, fz);
  const C = crowns(W, end.x, end.z, 30), list: { cost: number; eye: V }[] = [];
  const consider = (x: number, z: number, bonus: number) => {
    if (!outside(x, z)) return;
    const s = W.surface(x, z), dx = end.x - x, dz = end.z - z, l = hypot(dx, dz), eye = { x, y: s.y + 2.4, z }, face = -(dx * fx + dz * fz) / (l * fl);
    if (s.water || abs(s.y - g) > 1.2 || l < 7 || l > 32) return;
    // The park behind the ball, but not the ball straight into the lens.
    let cost = 16 * abs(face - 0.55) + (face < 0.05 ? 25 : 0) + 0.45 * abs(l - 14) - bonus;
    for (const c of C) {
      const d = hypot(c.x - x, c.z - z), low = c.y - c.h - eye.y;
      if (d < c.r + 1.5 && low < 4) cost += 12;
      for (const q of seen) if (hides(c, eye, q.p)) cost += q.w;
      // The corners of the picture.
      for (const [side, up] of [[-0.55, 1], [0.55, 1], [-0.45, 6], [0.45, 6]]) if (hides(c, eye, { x: end.x - dz * side, y: g + up, z: end.z + dx * side })) cost += 1.5;
    }
    list.push({ cost, eye });
  };
  for (const [x, z] of TRIED) consider(x, z, 6);
  for (const r of [9, 12, 15, 19, 24]) for (let i = 0; i < 24; i++) consider(end.x + r * cos((i * PI) / 12), end.z + r * sin((i * PI) / 12), 0);
  list.sort((a, b) => a.cost - b.cost);
  // Houses take longer to ask about, so the best ones first, and the place where it lands before the rest of its way.
  for (const { eye, cost } of list) {
    if (cost > 48) return null; // too many trees: the view from the park is better
    const y = eye.y - 2.4, p = W.collision.resolve(eye.x, eye.z, y + 0.3, eye.y + 0.6, 0.7, 0.1);
    if (hypot(p.x - eye.x, p.z - eye.z) > 0.02 || seen.some((q) => walled(W, eye, q.p))) continue;
    const high = seen[4].p, l = hypot(end.x - eye.x, end.z - eye.z);
    return { eye, at: { x: end.x + (high.x - end.x) * 0.45, y: g + 3 + (high.y - g) * 0.45, z: end.z + (high.z - end.z) * 0.45 }, fov: l < 11 ? 62 : 58, rate: 1, turn: 5, lens: 3 };
  }
  return null;
}
