import { M } from '../../game/art';
import { own, roadside, T, trimmed } from '../../render/species';
import { shopping } from '../../world/shopping';
import { warm, type Kit, type Place } from './kit';

let planted = 1e6;
/** Trees the map does not have: world x and z, radius of the crown, height. They join the trees of the map for as long as the group is there: they turn with the season and cost no draw call. */
export function trees(k: Kit, spots: [number, number, number, number][], kind: number = T.MAPLE) {
  const W = k.g.world, G = W.grove, cls = (x: number, z: number) => W.classAt(x, z), key = planted++, m = new Float32Array(spots.length * 16);
  spots.forEach(([x, z, r, h], i) => { const a = x * 1.3 + z * 0.7, c = Math.cos(a) * r, s = Math.sin(a) * r; m.set([c, 0, -s, 0, 0, h, 0, 0, s, 0, c, 0, x, k.ground(x, z), z, 1], i * 16); k.at(x, z).post(0, 0, Math.min(0.42, 0.1 + h * 0.018), 0, h * 0.5); });
  G.add(key, m, new Uint8Array(spots.length).fill(kind), Float32Array.from(spots, ([x, z, r, h]) => own(x, z, h, r)[2]), 0, 0, Float32Array.from(spots, ([x, z, , h]) => trimmed(kind, h, shopping(x, z) ? 2 : roadside(x, z, cls) ? 1 : 0))); k.gone.push(() => G.remove(key));
}

/** A small maple with red leaves, as people plant them before their houses. From fall to spring it is bare. `s` is its size, 1 for three metres. */
export function redMaple(p: Place, x: number, z: number, s = 1, c: [number, number] = [0xa9333c, 0x8f2832]) {
  const D = p.draw, y = p.under(x, z), bark = 0x5a4638; D.cyl(x, z, y - 0.1, y + 1.0 * s, 0.09 * s, 0.07 * s, 6, bark, 0, false);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + 0.4, X = Math.cos(a), Z = Math.sin(a), at = (r: number, h: number, b = 0) => [x + (X * r - Z * b) * s, y + h * s, z + (Z * r + X * b) * s];
    D.tube([at(0, 0.9), at(0.4, 1.7), at(0.95, 2.25 + (i % 3) * 0.2)], [0.05 * s, 0.035 * s, 0.012 * s], 4, bark, 0, false); for (const b of [0.45, -0.45]) D.tube([at(0.45, 1.75), at(0.8, 2.35 + (i % 2) * 0.25, b)], [0.022 * s, 0.008 * s], 3, bark, 0, false);
  }
  if (warm()) for (let i = 0; i < 9; i++) { const a = (i * 2.4) % 6.283, q = i % 3 ? 1.0 : 0.35; D.ball(x + Math.cos(a) * q * s, y + (2.2 + (i % 4) * 0.28) * s, z + Math.sin(a) * q * s, 0.85 * s, 0.5 * s, 0.85 * s, 7, c[i % 2], M.FOLIAGE); }
  p.post(x, z, 0.15, y, y + 2 * s);
}
/** What grows in tubs: flowers in the warm half of the year, green twigs in the other. */
export const potted = (flowers: number[]) => (warm() ? flowers : [0x3f5f38, 0x4b6a3c, 0x456436]);
