import type { Pack } from '../format';
import { carOf, PAINT } from '../palette';
import { STOOP } from '../collision';
import type { HeightGrid } from './ground';
import type { Posts } from './props';

export interface Instances { m: Float32Array; c?: Float32Array; n: number; /** Trees: where the map has them, x and z. Some step aside for a flight of steps. */ home?: Float32Array }

/** Column-major matrices that place, turn and scale one tree each. `steps` as in buildProps: no trunk stands on the way to a door, nor where `taken` says a hand-built place wants no trees. */
export function buildTrees(p: Pack, size: number, H: HeightGrid, posts: Posts, steps: number[], taken = (_x: number, _z: number) => false): Instances {
  /** The first flight of steps that a trunk of radius r stands on or before: which one, and how far to its left or right. */
  const on = (x: number, z: number, r: number): [number, number] | null => {
    for (let k = 0; k < steps.length; k += 6) {
      const dx = x - steps[k], dz = z - steps[k + 1];
      if (Math.abs(dx) + Math.abs(dz) > 8) continue;
      const c = Math.cos(steps[k + 2]), s = Math.sin(steps[k + 2]), d = dx * c - dz * s, w = dx * s + dz * c;
      const foot = STOOP.landing + (steps[k + 5] - 1) * STOOP.tread + 0.7 + r;
      if (d > 0 && (d < foot && Math.abs(w) < STOOP.width / 2 + r + 0.1 || d < 5.5 && Math.abs(w) < 0.65 + r)) return [k, w]; // the steps, and the walk that leads to them
    }
    return null;
  };
  const { tx, ty, th, tr } = p.a, n = tx ? tx.length : 0, m = new Float32Array(n * 16), home = new Float32Array(n * 2), q = size / 65535;
  let k = 0;
  for (let i = 0; i < n; i++) {
    let x = tx[i] * q, z = ty[i] * q;
    const h = th[i] * 0.2, r = tr[i] * 0.05, a = ((tx[i] * 13 + ty[i] * 7) % 628) / 100, c = Math.cos(a) * r, s = Math.sin(a) * r, trunk = Math.min(0.42, 0.1 + h * 0.018), way = on(x, z, trunk);
    if (way) { // to one side of the steps, the nearer one first; between two flights side by side there is no room for a tree
      const free = (way[1] < 0 ? [-1, 1] : [1, -1]).map((m) => { const g = m * (STOOP.width / 2 + trunk + 0.3) - way[1]; return [x + g * Math.sin(steps[way[0] + 2]), z + g * Math.cos(steps[way[0] + 2])]; }).find(([u, v]) => u > 0 && v > 0 && u < size && v < size && !on(u, v, trunk) && !taken(u, v));
      if (!free) continue;
      [x, z] = free;
    }
    const y = H.at(x, z);
    home.set([tx[i] * q, ty[i] * q], k * 2); m.set([c, 0, -s, 0, 0, h, 0, 0, s, 0, c, 0, x, y, z, 1], k++ * 16);
    posts.push(x, z, trunk, y, y + h * 0.5);
  }
  return { m: k < n ? m.slice(0, k * 16) : m, n: k, home };
}

export const srgb = (v: number) => { const c = v / 255; return c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };

/** Parked cars. The first number of a colour also carries the body: see render/bodies.ts. */
export function buildCars(p: Pack, size: number, H: HeightGrid): { set: Instances; box: Float32Array } {
  const { cx, cy, ca, cv } = p.a, n = cx ? cx.length : 0, q = size / 65535, m = new Float32Array(n * 16), k = new Float32Array(n * 3), box = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) {
    const x = cx[i] * q, z = cy[i] * q, a = (ca[i] / 256) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), y = H.at(x, z), t = carOf(cv[i]);
    // Tilted along the street and across it, so that the wheels stand on a slope.
    const g = (H.at(x + c * 1.4, z - s * 1.4) - H.at(x - c * 1.4, z + s * 1.4)) / 2.8, r = Math.max(-0.12, Math.min(0.12, (H.at(x + s * 0.8, z + c * 0.8) - H.at(x - s * 0.8, z - c * 0.8)) / 1.6));
    m.set([c, g, -s, 0, -g * c - r * s, 1, g * s - r * c, 0, s, r, c, 0, x, y, z, 1], i * 16);
    const h = PAINT[(cv[i] * 37 + i * 11) % PAINT.length], w = t === 5 && cv[i] & 1 ? 0xe9e8e4 : h; // delivery vans are mostly white
    k.set([srgb((w >> 16) & 255) + t * 2, srgb((w >> 8) & 255), srgb(w & 255)], i * 3);
    box.set([x, z, a, y, t], i * 5);
  }
  return { set: { m, c: k, n }, box };
}
