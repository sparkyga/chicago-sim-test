import * as THREE from 'three';
import type { Chunk } from '../world/world';

/** Give ground another class, both what is drawn and what steps and wheels feel: `to` gets the class at a place and gives the new one.
 *  Drawn pieces are judged by their middle. With `margin`, only those that end no further than that outside the box. Box: x from, z from, x to, z to. */
export function reclass(c: Chunk, [x0, z0, x1, z1]: number[], to: (k: number, x: number, z: number) => number, margin = Infinity) {
  if (c.x0 > x1 || c.x0 + 256 < x0 || c.z0 > z1 || c.z0 + 256 < z0) return;
  const here = (x: number, z: number, m = 0) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m;
  for (const o of c.group.children) if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && o.geometry.getAttribute('cls') && o.geometry.getAttribute('normal')) {
    const P = o.geometry.getAttribute('position'), K = o.geometry.getAttribute('cls') as THREE.BufferAttribute, I = o.geometry.index!;
    let n = 0;
    // By triangle: a corner may be shared with a piece that stays as it is.
    for (let t = 0; t < I.count; t += 3) {
      const v = [I.getX(t), I.getX(t + 1), I.getX(t + 2)], X = v.map((i) => P.getX(i) + c.x0), Z = v.map((i) => P.getZ(i) + c.z0), x = (X[0] + X[1] + X[2]) / 3, z = (Z[0] + Z[1] + Z[2]) / 3;
      if (!here(x, z) || (margin < Infinity && !X.every((q, i) => here(q, Z[i], margin)))) continue;
      for (const i of v) { const k = K.getX(i), q = to(k, x, z); if (q !== k) { K.setX(i, q); n++; } }
    }
    if (n) K.needsUpdate = true;
  }
  if (c.cls) for (let i = 0; i < c.cls.length; i++) { const x = c.x0 + ((i % 512) + 0.5) / 2, z = c.z0 + (Math.floor(i / 512) + 0.5) / 2; if (here(x, z)) c.cls[i] = to(c.cls[i], x, z); }
}
