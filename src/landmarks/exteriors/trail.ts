import { M } from '../../game/art';
import type { Kit } from './kit';

/** Where streets pass under The 606: a point on the road below the deck. Damen Avenue has the signs. */
export const UNDER: [number, number][] = [[-3096, 675], [-2868, 669.5], [-2741, 665.5], [-2690.5, 659.5], [-2488, 637.5], [-2285, 652], [-2184.5, 652], [-2083, 650], [-1982.5, 648], [-1881, 646], [-1780, 643.5], [-1679.5, 640.5], [-1577, 637.5]];

/** The two walls a bridge of the trail rests on. The ground survey has a ramp of road there instead, up to the underside of
 *  the deck. Each wall is a straight line just in front of the ramp, from one edge of the deck to the other. */
export const endWalls = (n: number) => (k: Kit) => {
  const W = k.g.world, [sx, sz] = UNDER[n], y0 = k.ground(sx, sz), p = k.at(sx, sz, 0, 0), D = p.draw, c = 0xb3ada0;
  /** Underside of the deck over a point, or 0. */
  const deck = (x: number, z: number) => { const y = W.ceiling(x, z, y0 + 2); return y < y0 + 9 ? y : 0; };
  const edges = (x: number) => { let a = sz, b = sz; while (a > sz - 18 && deck(x, a - 0.25)) a -= 0.25; while (b < sz + 18 && deck(x, b + 0.25)) b += 0.25; return [a, b]; };
  const [n0, n1] = edges(sx);
  if (!deck(sx, sz) || n1 - n0 < 2) return;
  for (const d of [1, -1]) {
    // Where the ground begins to rise, at a few places across the width of the deck, and the line through them.
    const at: [number, number][] = [];
    for (let i = 0; i < 7; i++) { const z = n0 + 0.4 + ((n1 - n0 - 0.8) * i) / 6; for (let u = 4; u < 19; u += 0.2) { const x = sx + d * u; k.look(x, z); if (!deck(x, z)) break; if (W.surface(x, z).y > y0 + 0.5) { at.push([x, z]); break; } } }
    if (at.length < 4) continue;
    const mz = at.reduce((s, q) => s + q[1], 0) / at.length, mx = at.reduce((s, q) => s + q[0], 0) / at.length, b = at.reduce((s, q) => s + (q[1] - mz) * (q[0] - mx), 0) / (at.reduce((s, q) => s + (q[1] - mz) ** 2, 0) || 1);
    const shift = Math.max(...at.map(([x, z]) => d * (mx + b * (z - mz) - x))), X = (z: number) => mx + b * (z - mz) - d * shift;
    if (d * (X(mz) - sx) < 4.2) continue;
    const [e0, e1] = edges(X(mz)), q = (z: number, u = 0): [number, number] => [X(z) + d * u - sx, z - sz], top = Math.min(...[deck(X(mz), mz), deck(X(mz), e0 + 0.5), deck(X(mz), e1 - 0.5)].filter((y) => y > 0));
    const A = q(e0 - 0.2), B = q(e1 + 0.2), C = q(e1 + 0.2, 6), E = q(e0 - 0.2, 6), R = d > 0 ? [A, B, C, E] : [B, A, E, C];
    R.forEach((a, i) => { const r = R[(i + 1) % 4]; if (i < 2 || i === 3) D.quad([a[0], y0 - 0.8, a[1]], [r[0], y0 - 0.8, r[1]], [r[0], top + 0.05, r[1]], [a[0], top + 0.05, a[1]], c, M.CONCRETE); });
    p.block(R, y0 - 0.8, top);
  }
};
