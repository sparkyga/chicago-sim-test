import type * as THREE from 'three';
import type { Chunk } from '../../world/world';

/** Squares of 8 m. No triangle of the ground is larger. */
const SIDE = 8, N = 32, PART = 1 << 24;
const cell = (v: number) => Math.min(N - 1, Math.max(0, Math.floor(v / SIDE)));

/** The ground of a chunk as it is drawn. Heights are known every two metres, but a lawn on the screen is made of flat triangles between fewer
 *  points and lies up to a hand's breadth higher or lower. A person can stand on either. A sparrow would be up to its belly in the grass. */
export class Turf {
  private parts: { p: ArrayLike<number>; i: ArrayLike<number> }[] = [];
  /** Triangles by square, as chains: the last link of every square, and for each link the one before it and the triangle. */
  private last = new Int32Array(N * N).fill(-1); private links: number[] = [];
  private part = 0; private at = 0;
  done = false;

  constructor(c: Chunk) {
    for (const o of c.group.children as THREE.Mesh[]) if ((o.material as THREE.Material | undefined)?.name === 'ground' && o.geometry.index) this.parts.push({ p: o.geometry.getAttribute('position').array, i: o.geometry.index.array });
  }

  /** Take in up to n more triangles. True when that was the last of them. */
  read(n: number) {
    const { last, links } = this;
    for (; this.part < this.parts.length; this.part++, this.at = 0) {
      const { p, i: I } = this.parts[this.part];
      for (; this.at < I.length; this.at += 3) {
        if (--n < 0) return false;
        const a = I[this.at] * 3, b = I[this.at + 1] * 3, c = I[this.at + 2] * 3, ax = p[a], az = p[a + 2], bx = p[b], bz = p[b + 2], cx = p[c], cz = p[c + 2];
        if ((bz - az) * (cx - ax) - (bx - ax) * (cz - az) < 1e-3) continue; // a kerb, or the underside of a bridge
        const id = this.part * PART + this.at;
        for (let u = cell(Math.min(ax, bx, cx)); u <= cell(Math.max(ax, bx, cx)); u++) for (let v = cell(Math.min(az, bz, cz)); v <= cell(Math.max(az, bz, cz)); v++) { links.push(last[v * N + u], id); last[v * N + u] = links.length - 2; }
      }
    }
    return (this.done = true);
  }

  /** Height at a place in chunk metres: whatever is drawn nearest to y, or y itself if nothing is. */
  y(u: number, v: number, y: number) {
    const { links } = this;
    let best = y, bd = 0.4;
    for (let e = this.last[cell(v) * N + cell(u)]; e >= 0; e = links[e]) {
      const id = links[e + 1], { p, i: I } = this.parts[Math.floor(id / PART)], o = id % PART, a = I[o] * 3, b = I[o + 1] * 3, c = I[o + 2] * 3;
      const ax = p[a], az = p[a + 2], bx = p[b] - ax, bz = p[b + 2] - az, cx = p[c] - ax, cz = p[c + 2] - az, D = bz * cx - bx * cz, s = ((v - az) * cx - (u - ax) * cz) / D, t = ((u - ax) * bz - (v - az) * bx) / D;
      if (s < -1e-4 || t < -1e-4 || s + t > 1.0001) continue;
      const h = p[a + 1] + (p[b + 1] - p[a + 1]) * s + (p[c + 1] - p[a + 1]) * t, d = Math.abs(h - y);
      if (d < bd) { bd = d; best = h; }
    }
    return best;
  }
}
