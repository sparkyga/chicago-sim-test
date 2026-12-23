import type { Pack } from '../format';
import { PAINT } from '../palette';
import type { HeightGrid } from './ground';
import type { Posts } from './props';

export interface Instances { m: Float32Array; c?: Float32Array; n: number }

/** Column-major matrices that place, turn and scale one tree each. */
export function buildTrees(p: Pack, size: number, H: HeightGrid, posts: Posts): Instances {
  const { tx, ty, th, tr } = p.a, n = tx ? tx.length : 0, m = new Float32Array(n * 16), q = size / 65535;
  for (let i = 0; i < n; i++) {
    const x = tx[i] * q, z = ty[i] * q, h = th[i] * 0.2, r = tr[i] * 0.05, a = ((tx[i] * 13 + ty[i] * 7) % 628) / 100, y = H.at(x, z), c = Math.cos(a) * r, s = Math.sin(a) * r;
    m.set([c, 0, -s, 0, 0, h, 0, 0, s, 0, c, 0, x, y, z, 1], i * 16);
    posts.push(x, z, Math.min(0.42, 0.1 + h * 0.018), y, y + h * 0.5);
  }
  return { m, n };
}

export const srgb = (v: number) => { const c = v / 255; return c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };

/** Parked cars, split into three body types. */
export function buildCars(p: Pack, size: number, H: HeightGrid): { sets: Instances[]; box: Float32Array } {
  const { cx, cy, ca, cv } = p.a, n = cx ? cx.length : 0, q = size / 65535;
  const M: number[][] = [[], [], []], K: number[][] = [[], [], []], box = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) {
    const x = cx[i] * q, z = cy[i] * q, a = (ca[i] / 256) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), y = H.at(x, z);
    // Tilt along the street so wheels sit on slopes.
    const g = (H.at(x + c * 1.4, z - s * 1.4) - H.at(x - c * 1.4, z + s * 1.4)) / 2.8;
    const t = (cv[i] * 7) % 10 < 5 ? 0 : (cv[i] * 7) % 10 < 9 ? 1 : 2;
    M[t].push(c, g, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x, y, z, 1);
    const h = PAINT[(cv[i] * 5) % PAINT.length];
    K[t].push(srgb((h >> 16) & 255), srgb((h >> 8) & 255), srgb(h & 255));
    box.set([x, z, a, y, t], i * 5);
  }
  return { sets: M.map((m, t) => ({ m: new Float32Array(m), c: new Float32Array(K[t]), n: m.length / 16 })), box };
}
