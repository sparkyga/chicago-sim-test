import type { Pack } from '../format';
import { carOf, FADED, OLD, PAINT } from '../palette';
import type { HeightGrid } from './ground';
import type { Posts } from './props';
import type { Stands } from './trunks';
import { EDGE, STATE, T, kept, own, roadside, speciesAt } from '../../render/species';
import { shopping } from '../shopping';
import { C } from '../classes';

export interface Instances { m: Float32Array; c?: Float32Array; n: number; /** Trees: where the map has them, x and z, with the height and crown of the survey. Some step aside for a flight of steps, or are smaller. */ home?: Float32Array; /** What has become of each: STATE in render/species.ts. */ state?: Uint8Array; /** Of each: metres to the nearest curb, 99 if there is none, and the way to it. */ curb?: Float32Array }

/** Column-major matrices that place, turn and scale one tree each. Whoever stands badly steps aside or is left out (trunks.ts); the last `sown` ones were planted by hand and stay. Along streets a few are young and
 *  stand between stakes, are cut down to a stump, or are missing from their pit; on shopping streets they are smaller (render/species.ts). No crown reaches deep into a house. */
export function buildTrees(p: Pack, size: number, H: HeightGrid, posts: Posts, S: Stands, sown = 0, map?: Uint8Array): Instances {
  const { tx, ty, th, tr, cls } = p.a, n = tx ? tx.length : 0, m = new Float32Array(n * 16), home = new Float32Array(n * 4), state = new Uint8Array(n), curb = new Float32Array(n * 3), q = size / 65535, spots = new Float32Array(n * 2), bad = new Uint8Array(n);
  const [X0, Z0] = ((p.a as unknown as { at?: [number, number] }).at ?? [size / 2, size / 2]).map((v) => v - size / 2), wide = cls ? Math.round(Math.sqrt(cls.length)) : 0, at = (x: number, z: number) => { const i = Math.floor((x / size) * wide), j = Math.floor((z / size) * wide); return i < 0 || j < 0 || i >= wide || j >= wide ? C.NONE : cls[j * wide + i]; };
  const side = map ? Math.sqrt(map.length) : 0, res = size / (side - 2 * EDGE), far = (x: number, z: number) => { const u = Math.floor((x - X0) / res) + EDGE, v = Math.floor((z - Z0) / res) + EDGE; return u < 0 || v < 0 || u >= side || v >= side ? C.NONE : map![v * side + u]; };
  // Those that stand well keep their places, then the others look for one.
  for (let i = 0; i < n; i++) { const x = (spots[i * 2] = tx[i] * q), z = (spots[i * 2 + 1] = ty[i] * q); if (i >= n - sown || S.good(x, z, thick(th[i] * 0.2), true)) S.keep(x, z); else bad[i] = 1; }
  let k = 0;
  for (let i = 0; i < n; i++) {
    let x = spots[i * 2], z = spots[i * 2 + 1];
    const h0 = th[i] * 0.2, r0 = tr[i] * 0.05, shops = shopping(X0 + x, Z0 + z), luck = (own(X0 + x, Z0 + z, h0, r0)[0] * 7919.3) % 1;
    let [h, r] = shops ? kept(h0, r0) : [h0, r0], is: number = STATE.GROWN;
    if (h0 < 14 && (shops || roadside(x, z, at))) is = h0 <= 6.6 && h0 >= 2.6 && r0 < 3 ? (luck < 0.6 ? STATE.YOUNG : 0) : luck < 0.006 ? STATE.STUMP : luck < 0.012 ? STATE.GONE : 0;
    if (is === STATE.YOUNG) r = Math.min(r, 0.24 * h); else if (is === STATE.STUMP) { h = 0.3 + 14 * luck; r = 0.3; } else if (is === STATE.GONE) h = r = 0;
    if (bad[i]) { const free = S.porch(x, z) ? S.yard(x, z, thick(h0)) : S.aside(x, z, thick(h0)); if (!free) continue; [x, z] = free; S.keep(x, z); }
    if (h && i < n - sown) { const free = S.lawn(x, z, thick(h0)) ?? S.shy(x, z, thick(h0)); if (free) { [x, z] = free; S.keep(x, z); } }
    const fir = !is && !!map && (i < n - sown || S.trod(x, z)) && speciesAt(X0 + tx[i] * q, Z0 + ty[i] * q, h0, r0, far) === T.SPRUCE; if (fir) { const free = S.back(x, z, thick(h0), r); if (free) { [x, z] = free; S.keep(x, z); } }
    if (!is && !fir && i < n - sown && r > 1.2) { const free = S.off(x, z, thick(h), r, H.at(x, z) + h * 0.62); if (free) { [x, z] = free; S.keep(x, z); } }
    const y = H.at(x, z);
    if (!is && i < n - sown && r > 1.2) { // close to a house a tree is narrower, and lower as well, or it would look like a column; no two of them the same
      const w = Math.min(S.wall(x, z, r, y + h * 0.62), S.rail(x, z, r) + 0.3, S.span(x, z, r, y + h * 0.35, y + h) - 0.5) + BRUSH + 0.35 * luck, slim = 0.25 + 0.07 * ((luck * 37) % 1);
      if (w < r) { const low = w < slim * h * LOWER - 0.6 ? LEAST : LOWER; r = Math.min(r, Math.max(w, slim * h * low, 1.2)); h = Math.min(h, Math.max(h * low, r / slim)); }
    }
    if (fir) { const w = S.free(x, z, r + 0.2) - 0.1; if (w < r) { if (w < 1.1 && i < n - sown) continue; h = Math.min(h, Math.max(h * LOWER, w / 0.2)); r = Math.max(w, 1); } } // nobody has to bend under its boughs
    const trunk = thick(h);
    const a = ((tx[i] * 13 + ty[i] * 7) % 628) / 100, c = Math.cos(a) * r, s = Math.sin(a) * r, e = S.curb(x, z, 3.5);
    home.set([tx[i] * q, ty[i] * q, h0, r0], k * 4); state[k] = is; curb.set([e.d, e.nx, e.nz], k * 3); m.set([c, 0, -s, 0, 0, h, 0, 0, s, 0, c, 0, x, y, z, 1], k++ * 16);
    if (is === STATE.YOUNG) posts.push(x, z, 0.09, y, y + h * 0.5); else if (h) posts.push(x, z, is ? 0.28 : trunk, y, y + (is ? h : h * 0.5));
  }
  return { m: k < n ? m.slice(0, k * 16) : m, n: k, home, state, curb };
}
/** Radius of the trunk of a tree of so many metres. */
const thick = (h: number) => Math.min(0.42, 0.1 + h * 0.018);
/** So far twigs may brush over a wall, and so much of its height a tree keeps beside one. */
const BRUSH = 0.35, LOWER = 0.66, /** And where it would still stand deep in a wall. */ LEAST = 0.48;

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
