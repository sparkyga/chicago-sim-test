import type { Kit } from '../exteriors/kit';
import { inside } from './northcenter-shops';

/** What changed in 2026. The fish restaurant at 1035 N Ashland has no license any more: paper behind its panes and a sign in the middle one. */
export function fishHouse(k: Kit) {
  const Y = 5.36, p = k.wall(-1429.5, 2137.12, -1429.38, 2140.63, Y); inside(p, 'rent', 0.16, 0.6, 2.75, 1.5, -1.5, 1);
  for (const [a, b, c, d] of [[-1427.96, 2135, -1429.5, 2137.12], [-1429.38, 2140.63, -1428.02, 2142.32]]) { const q = k.wall(a, b, c, d, Y), r = Math.hypot(c - a, d - b) / 2 - 0.25; inside(q, 'blinds', 0.16, 0.6, 2.75, r, -r, 2); }
  for (const u of [3, 7, 11]) { const q = k.wall(-1428.02 + u, 2142.32 - u * 0.0173, -1428.02 + u + 3.4, 2142.32 - (u + 3.4) * 0.0173, Y); inside(q, 'blinds', 0.16, 0.6, 2.75, 1.5, -1.5, u % 2); }
}
