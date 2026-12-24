import { Model, shade, type Ring, type Skin, type V3 } from '../zoo/rig';

/** x, y, half width, half height above the middle and, if it differs, below it. */
export type R = [number, number, number, number, number?];
export type Paint = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => number;
export type Mark = (x: number, y: number, z: number, ring: number) => [number, number];

/** Rings in the middle plane of the body. */
export const mid = (r: R[]) => r.map(([x, y, w, h, d]) => [x, y, 0, w, h, d ?? h] as Ring);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const sat = (v: number) => Math.min(1, Math.max(0, v));
export const step = (a: number, b: number, v: number) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Back, sides and belly, with a soft edge between them. */
export const coated = (back: number, side: number, belly: number, line = -0.25): Paint => (_x, _y, _z, _nx, ny) => shade(shade(belly, side, step(line - 0.22, line + 0.22, ny)), back, step(0.35, 0.85, ny));

/** A row of rings without the lids nobody sees: `lids` says which ends stay open to the eye. */
export function hose(m: Model, skin: Skin, rings: Ring[], sides: number, hex: number, coat: number, o: { paint?: Paint; mark?: Mark; side?: V3; lids?: '' | 'first' | 'last' | 'both'; only?: [number, number] } = {}) {
  const from = m.idx.length, [i0, i1] = o.only ?? [0, rings.length - 1], walls = (i1 - i0) * sides * 6, lid = (i: number) => (rings[i][3] < 1e-4 || i < i0 || i > i1 ? 0 : (sides - 2) * 3), a = lid(0), b = lid(rings.length - 1);
  m.loft(skin, rings, sides, hex, coat, o);
  const keep = o.lids ?? '';
  if (b && keep !== 'last' && keep !== 'both') m.idx.length = from + walls + a;
  if (a && keep !== 'first' && keep !== 'both') m.idx.splice(from + walls, a);
}

/** An eye: a low dome on both sides of the head, on the joint `eyes`, so that it can shut. Coat 16 shines in the dark. */
export function eyes(m: Model, [x, y, z, r, hex]: number[], coat = 2, sides = 6) {
  m.pair((s) => hose(m, 'eyes', [[x, y, (z - r * 0.5) * s, 0, 0], [x, y, z * s, r, r], [x, y, (z + r * 0.42) * s, 0, 0]], sides, hex, coat, { side: [1, 0, 0], mark: (px, py) => [0.5 + (px - x) / (2 * r), 0.5 + (py - y) / (2 * r)] }));
}

/** One flat piece seen from above only: toes and webs. */
export function flap(m: Model, joint: string, p: [V3, V3, V3, V3], hex: number) {
  const k = m.v, j = m.id[joint];
  for (const q of p) { m.pos.push(...q); m.nrm.push(0, 1, 0); m.col.push((hex >> 16) & 255, (hex >> 8) & 255, hex & 255, 0); m.rig.push(j, j, 0); m.mark.push(0, 0); }
  const [a, b, c] = p, up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
  if (up) m.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); else m.idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
}
