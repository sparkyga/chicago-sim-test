import type { Pack } from '../format';
import { carOf, FADED, OLD, PAINT } from '../palette';
import { STOOP } from '../collision';
import type { HeightGrid } from './ground';
import type { Posts } from './props';
import { STATE, kept, own, roadside } from '../../render/species';
import { shopping } from '../shopping';
import { C } from '../classes';

export interface Instances { m: Float32Array; c?: Float32Array; n: number; /** Trees: where the map has them, x and z, with the height and crown of the survey. Some step aside for a flight of steps, or are smaller. */ home?: Float32Array; /** What has become of each: STATE in render/species.ts. */ state?: Uint8Array }

/** Column-major matrices that place, turn and scale one tree each. `steps` as in buildProps: no trunk stands on the way to a door, nor where `taken` says a hand-built place wants no trees. Along streets a few are young and
 *  stand between stakes, are cut down to a stump, or are missing from their pit; on shopping streets they are smaller (render/species.ts). */
export function buildTrees(p: Pack, size: number, H: HeightGrid, posts: Posts, steps: number[], taken = (_x: number, _z: number) => false): Instances {
  /** The first flight of steps that a trunk of radius r stands on or before: which one, and how far to its left or right. */
  const on = (x: number, z: number, r: number): [number, number] | null => {
    for (let k = 0; k < steps.length; k += STOOP.n) {
      const dx = x - steps[k], dz = z - steps[k + 1];
      if (Math.abs(dx) + Math.abs(dz) > 8) continue;
      const c = Math.cos(steps[k + 2]), s = Math.sin(steps[k + 2]), d = dx * c - dz * s, w = dx * s + dz * c;
      const foot = steps[k + 6] + (steps[k + 5] - 1) * steps[k + 7] + 0.7 + r;
      if (steps[k + 9]) { if (d > -r && d < foot + 0.6 && Math.abs(w) < steps[k + 8] / 2 + r + 0.7) return [k, w]; continue; } // along the wall
      if (d > 0 && (d < foot && Math.abs(w) < STOOP.width / 2 + r + 0.1 || d < 5.5 && Math.abs(w) < 0.65 + r)) return [k, w]; // the steps, and the walk that leads to them
    }
    return null;
  };
  const { tx, ty, th, tr, cls } = p.a, n = tx ? tx.length : 0, m = new Float32Array(n * 16), home = new Float32Array(n * 4), state = new Uint8Array(n), q = size / 65535;
  const [X0, Z0] = ((p.a as unknown as { at?: [number, number] }).at ?? [size / 2, size / 2]).map((v) => v - size / 2), wide = cls ? Math.round(Math.sqrt(cls.length)) : 0, at = (x: number, z: number) => { const i = Math.floor((x / size) * wide), j = Math.floor((z / size) * wide); return i < 0 || j < 0 || i >= wide || j >= wide ? C.NONE : cls[j * wide + i]; };
  let k = 0;
  for (let i = 0; i < n; i++) {
    let x = tx[i] * q, z = ty[i] * q;
    const h0 = th[i] * 0.2, r0 = tr[i] * 0.05, shops = shopping(X0 + x, Z0 + z), luck = (own(X0 + x, Z0 + z, h0, r0)[0] * 7919.3) % 1;
    let [h, r] = shops ? kept(h0, r0) : [h0, r0], is: number = STATE.GROWN;
    if (h0 < 14 && (shops || roadside(x, z, at))) is = h0 <= 6.6 && h0 >= 2.6 && r0 < 3 ? (luck < 0.6 ? STATE.YOUNG : 0) : luck < 0.006 ? STATE.STUMP : luck < 0.012 ? STATE.GONE : 0;
    if (is === STATE.YOUNG) r = Math.min(r, 0.24 * h); else if (is === STATE.STUMP) { h = 0.3 + 14 * luck; r = 0.3; } else if (is === STATE.GONE) h = r = 0;
    const a = ((tx[i] * 13 + ty[i] * 7) % 628) / 100, c = Math.cos(a) * r, s = Math.sin(a) * r, trunk = Math.min(0.42, 0.1 + h * 0.018), way = on(x, z, trunk);
    if (way) { // to one side of the steps, the nearer one first; between two flights side by side there is no room for a tree
      if (steps[way[0] + 9]) continue; // no room beside it
      const free = (way[1] < 0 ? [-1, 1] : [1, -1]).map((m) => { const g = m * (STOOP.width / 2 + trunk + 0.3) - way[1]; return [x + g * Math.sin(steps[way[0] + 2]), z + g * Math.cos(steps[way[0] + 2])]; }).find(([u, v]) => u > 0 && v > 0 && u < size && v < size && !on(u, v, trunk) && !taken(u, v));
      if (!free) continue;
      [x, z] = free;
    }
    const y = H.at(x, z);
    home.set([tx[i] * q, ty[i] * q, h0, r0], k * 4); state[k] = is; m.set([c, 0, -s, 0, 0, h, 0, 0, s, 0, c, 0, x, y, z, 1], k++ * 16);
    if (is === STATE.YOUNG) posts.push(x, z, 0.09, y, y + h * 0.5); else if (h) posts.push(x, z, is ? 0.28 : trunk, y, y + (is ? h : h * 0.5));
  }
  return { m: k < n ? m.slice(0, k * 16) : m, n: k, home, state };
}

export const srgb = (v: number) => { const c = v / 255; return c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };

/** The steepest a car is left on, as a share of the way: a tenth is a steep street in Chicago. */
const STEEP = 0.17;
/** Parked cars. The first number of a colour also carries the body: see render/bodies.ts. */
export function buildCars(p: Pack, size: number, H: HeightGrid): { set: Instances; box: Float32Array } {
  const { cx, cy, ca, cv } = p.a, all = cx ? cx.length : 0, q = size / 65535, m = new Float32Array(all * 16), k = new Float32Array(all * 3), box = new Float32Array(all * 5);
  let n = 0;
  for (let i = 0; i < all; i++) {
    const x = cx[i] * q, z = cy[i] * q, a = (ca[i] / 256) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), y = H.at(x, z), t = carOf(cv[i], i);
    // Tilted along the street and across it, so that the wheels stand on a slope.
    const g = (H.at(x + c * 1.4, z - s * 1.4) - H.at(x - c * 1.4, z + s * 1.4)) / 2.8, e = (H.at(x + s * 0.8, z + c * 0.8) - H.at(x - s * 0.8, z - c * 0.8)) / 1.6, r = Math.max(-0.12, Math.min(0.12, e));
    // Nobody parks on the bank of a railroad or a bridge, or half over the edge of one.
    if (Math.hypot(g, e) > STEEP || [-1, 1].some((u) => [-0.7, 0.7].some((v) => Math.abs(H.at(x + c * 1.6 * u + s * v, z - s * 1.6 * u + c * v) - y - g * 1.6 * u - r * v) > 0.35))) continue;
    m.set([c, g, -s, 0, -g * c - r * s, 1, g * s - r * c, 0, s, r, c, 0, x, y, z, 1], n * 16);
    const l = OLD(t) ? FADED : PAINT, h = l[(cv[i] * 37 + i * 11) % l.length], w = t === 5 && i % 4 ? 0xe9e8e4 : h; // delivery vans are mostly white
    k.set([srgb((w >> 16) & 255) + t * 2, srgb((w >> 8) & 255), srgb(w & 255)], n * 3);
    box.set([x, z, a, y, t], n * 5);
    n++;
  }
  return { set: { m: m.slice(0, n * 16), c: k.slice(0, n * 3), n }, box: box.slice(0, n * 5) };
}
