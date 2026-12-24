import type { Shape } from '../../world/build/shape';

/** Round things: rings of [radius, height, colour, surface] from the bottom up. `flat` squeezes them from the sides, `lump` makes a ring uneven. */
export type Ring = readonly [r: number, y: number, c?: number, m?: number];
export function lathe(S: Shape, prof: readonly Ring[], n = 14, x = 0, z = 0, flat = 1, lump?: (a: number, j: number) => number) {
  const P = (j: number, i: number) => { const a = (i / n) * Math.PI * 2, r = prof[j][0] * (lump ? lump(a, j) : 1); return [x + Math.cos(a) * r, prof[j][1], z + Math.sin(a) * r * flat]; };
  let c = 0xffffff, m = 0;
  for (let j = 0; j + 1 < prof.length; j++) {
    c = prof[j][2] ?? c; m = prof[j][3] ?? (prof[j][2] !== undefined ? 0 : m);
    for (let i = 0; i < n; i++) { const a = P(j, i), b = P(j, (i + 1) % n), d = P(j + 1, (i + 1) % n), e = P(j + 1, i); if (prof[j + 1][0] < 1e-3) S.tri(b, a, e, c, m); else if (prof[j][0] < 1e-3) S.tri(a, e, d, c, m); else S.quad(b, a, e, d, c, m); }
  }
}
