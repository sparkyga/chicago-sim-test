import { M } from '../../game/art';
import type { Kit } from './kit';

/** Where streets pass under The 606, and under Lake Shore Drive: a point on the road below the deck. The drive crosses at a
 *  slant and has two more entries: 1 for a street that runs east and west, 0 for north and south like all those under the
 *  trail, and how far the street drifts sideways per metre. */
export const UNDER: [number, number, (0 | 1)?, number?][] = [
  [-3096, 675], [-2868, 669.5], [-2741, 665.5], [-2690.5, 659.5], [-2488, 637.5], [-2285, 652], [-2184.5, 652], [-2083, 650], [-1982.5, 648], [-1881, 646], [-1780, 643.5], [-1679.5, 640.5], [-1577, 637.5],
  [1554, -680, 1, -0.2], [966, -2275, 1, -0.58], [1962, 781, 0, -0.81],
];

/** The two walls a bridge rests on. The ground survey has a ramp of road there instead, up to the underside of the deck.
 *  Each wall is a straight line just in front of the ramp, from one edge of the deck to the other. */
export const endWalls = (n: number) => (k: Kit) => {
  const W = k.g.world, [sx, sz, turn, drift = 0] = UNDER[n], drive = turn !== undefined, rise = drive ? 0.8 : 0.5, y0 = k.ground(sx, sz), p = k.at(sx, sz, 0, 0), D = p.draw, c = 0xb3ada0;
  // `a` runs across the street and `l` along it, both from the point above.
  const at = (a: number, l: number): [number, number] => (turn ? [sx + l, sz + a] : [sx + a, sz + l]), ground = (a: number, l: number) => { const [x, z] = at(a, l); k.look(x, z); return W.surface(x, z).y; };
  /** Underside of the deck over a point, or 0. */
  const deck = (a: number, l: number) => { const y = W.ceiling(...at(a, l), y0 + 2); return y < y0 + 9 ? y : 0; };
  if (!deck(0, 0)) return;
  let from = 0, to = 0;
  while (from > -40 && deck((from - 0.5) * drift, from - 0.5)) from -= 0.5;
  while (to < 40 && deck((to + 0.5) * drift, to + 0.5)) to += 0.5;
  for (const d of [1, -1]) {
    // Where the ground begins to rise under the deck, at some places along the street, and the line through them.
    const hits: [number, number][] = [], m = drive ? 14 : 0;
    for (let i = 0; i <= 12; i++) { const l = from - m + 0.4 + ((to - from + m * 2 - 0.8) * i) / 12; for (let u = drive ? 3 : 4; u < 26; u += 0.2) { const a = l * drift + d * u; if (ground(a, l) > y0 + rise) { if (deck(a, l)) hits.push([a, l]); break; } } }
    if (hits.length < 4) continue;
    const ml = hits.reduce((s, q) => s + q[1], 0) / hits.length, ma = hits.reduce((s, q) => s + q[0], 0) / hits.length, b = hits.reduce((s, q) => s + (q[1] - ml) * (q[0] - ma), 0) / (hits.reduce((s, q) => s + (q[1] - ml) ** 2, 0) || 1);
    const shift = Math.max(...hits.map(([a, l]) => d * (ma + b * (l - ml) - a))), line = (l: number) => ma + b * (l - ml) - d * shift, end = (s: number) => { let l = ml; while (Math.abs(l - ml) < 40 && deck(line(l + s * 0.25), l + s * 0.25)) l += s * 0.25; return l + s * 0.2; };
    if (d * (line(ml) - ml * drift) < 3.8) continue;
    const e0 = end(-1), e1 = end(1), q = (l: number, back = 0): [number, number] => { const [x, z] = at(line(l) + d * back, l); return [x - sx, z - sz]; }, top = Math.min(...[ml, e0 + 0.6, e1 - 0.6].map((l) => deck(line(l), l)).filter((y) => y > 0));
    const A = q(e0), B = q(e1), C = q(e1, 6), E = q(e0, 6), R = d > 0 !== !!turn ? [A, B, C, E] : [B, A, E, C];
    R.forEach((r, i) => { const s = R[(i + 1) % 4]; if (i !== 2) D.quad([r[0], y0 - 0.8, r[1]], [s[0], y0 - 0.8, s[1]], [s[0], top + 0.05, s[1]], [r[0], top + 0.05, r[1]], c, M.CONCRETE); });
    p.block(R, y0 - 0.8, top);
  }
};
