import * as THREE from 'three';
import type { World } from '../../world/world';

/** The edge of the lake at one place, as it is drawn, and the way out onto the water. */
export interface Post {
  x: number; z: number; out: [number, number];
  /** How much farther out the edge lies `a` metres along the shore (to the right of who looks at the water), measured along `out`. */
  edge(a: number): number;
}

/** Is there sand to be seen at a point? Asked of the triangles that are drawn: the map itself knows the shore only in steps of half a metre. */
function sand(W: World, x: number, z: number, r: number): ((x: number, z: number) => boolean) | null {
  const T: number[] = [];
  for (const c of W.chunks.values()) {
    if (x + r < c.x0 || x - r > c.x0 + W.man.chunk || z + r < c.z0 || z - r > c.z0 + W.man.chunk) continue;
    c.group.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || (o.material as THREE.Material).name !== 'ground') return;
      const P = o.geometry.getAttribute('position'), I = o.geometry.getIndex(); if (!I) return;
      for (let i = 0; i < I.count; i += 3) {
        const q = [I.getX(i), I.getX(i + 1), I.getX(i + 2)], X = q.map((v) => P.getX(v) + c.x0), Z = q.map((v) => P.getZ(v) + c.z0);
        if (Math.max(...X) > x - r && Math.min(...X) < x + r && Math.max(...Z) > z - r && Math.min(...Z) < z + r) T.push(X[0], Z[0], X[1], Z[1], X[2], Z[2]);
      }
    });
  }
  if (!T.length) return null;
  const side = (ax: number, az: number, bx: number, bz: number, px: number, pz: number) => (bx - ax) * (pz - az) - (bz - az) * (px - ax);
  return (px, pz) => { for (let i = 0; i < T.length; i += 6) { const a = side(T[i], T[i + 1], T[i + 2], T[i + 3], px, pz), b = side(T[i + 2], T[i + 3], T[i + 4], T[i + 5], px, pz), c = side(T[i + 4], T[i + 5], T[i], T[i + 1], px, pz); if ((a > 1e-9 && b > 1e-9 && c > 1e-9) || (a < -1e-9 && b < -1e-9 && c < -1e-9)) return true; } return false; };
}

/** Height of the ground as it is drawn: between its corners it is flat, and on a slope that can be a hand's breadth beside what the map says. */
export function lie(W: World, x: number, z: number): number {
  const c = W.chunkAt(x, z);
  let y: number | null = null;
  if (c) c.group.traverse((o) => {
    if (y !== null || !(o instanceof THREE.Mesh) || (o.material as THREE.Material).name !== 'ground') return;
    const P = o.geometry.getAttribute('position'), I = o.geometry.getIndex(), u = x - c.x0, v = z - c.z0; if (!I) return;
    for (let i = 0; i < I.count; i += 3) {
      const a = I.getX(i), b = I.getX(i + 1), d = I.getX(i + 2), ax = P.getX(a), az = P.getZ(a), bx = P.getX(b) - ax, bz = P.getZ(b) - az, dx = P.getX(d) - ax, dz = P.getZ(d) - az, D = bx * dz - dx * bz;
      if (Math.abs(D) < 1e-9) continue;
      const s = ((u - ax) * dz - (v - az) * dx) / D, t = ((v - az) * bx - (u - ax) * bz) / D;
      if (s >= -1e-6 && t >= -1e-6 && s + t <= 1 + 1e-6) { const h = P.getY(a) + s * (P.getY(b) - P.getY(a)) + t * (P.getY(d) - P.getY(a)); if (y === null || h > y) y = h; }
    }
  });
  return y ?? W.surface(x, z).y;
}

/** Where land ends on the line through `x`, `z` that runs east: found when the ground is there, because the level of the lake may be another one. */
export function findShore(W: World, x0: number, z0: number): Post | null {
  if (!W.isReady(x0, z0, 30)) return null;
  const wet = (x: number, z: number) => W.surface(x, z).water, seen = sand(W, x0 + 6, z0, 26), dry = seen ?? ((x: number, z: number) => !wet(x, z));
  /** From a point on land, straight on until the sand ends. */
  const end = (x: number, z: number, u: number, v: number, far: number) => { let d = 0; while (d < far && dry(x + u * d, z + v * d)) d += 0.25; let a = d - 0.25, b = d; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (dry(x + u * m, z + v * m)) a = m; else b = m; } return a; };
  // Roughly by the map, then exactly.
  let x = x0 - 26; while (x < x0 + 46 && !(wet(x, z0) && wet(x + 1, z0) && wet(x + 3, z0))) x += 0.25;
  if (x >= x0 + 46) return null;
  x = x - 6 + end(x - 6, z0, 1, 0, 12);
  const n = x - 8 + end(x - 8, z0 - 2.5, 1, 0, 16), s = x - 8 + end(x - 8, z0 + 2.5, 1, 0, 16), l = Math.hypot(5, s - n), out: [number, number] = [5 / l, (n - s) / l];
  const memo = new Map<number, number>();
  return { x, z: z0, out, edge: (a) => { const k = Math.round(a * 20); let d = memo.get(k); if (d === undefined) memo.set(k, (d = end(x - out[1] * a - out[0] * 5, z0 + out[0] * a - out[1] * 5, out[0], out[1], 12) - 5)); return d; } };
}
