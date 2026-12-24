import * as THREE from 'three';
import type { Game } from '../game/game';
import { C, isWater } from '../world/classes';
import { inRing } from '../world/collision';
import type { Chunk } from '../world/world';
import { split } from './wrigley/ground';

type XZ = [number, number];

/** Changes what the ground is made of inside an outline, where the map has it wrong: `to` says which class becomes which other one, and
 *  everything else stays. The edge is cut along the outline. Call it while the module registers, before any chunk loads. */
export function repave(g: Game, ring: XZ[], to: Record<number, number>) {
  const R = new Float32Array(ring.flat()), X = ring.map((q) => q[0]), Z = ring.map((q) => q[1]), box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)];
  g.world.onChunk.push((c, on) => {
    if (!on || c.x0 > box[1] || c.x0 + 256 < box[0] || c.z0 > box[3] || c.z0 + 256 < box[2]) return;
    for (const o of c.group.children) if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && o.geometry.getAttribute('cls') && o.geometry.getAttribute('normal')) cut(o.geometry, c, ring, R, box, to);
    raster(c, ring, box, to);
  });
}

/** Low ground inside an outline becomes open lake: breakwaters which the map fills in, although only their piles stand in the water. */
export function flood(g: Game, ring: XZ[], from: number[]) {
  const R = new Float32Array(ring.flat()), X = ring.map((q) => q[0]), Z = ring.map((q) => q[1]), box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], to = Object.fromEntries(from.map((k) => [k, C.LAKE]));
  g.world.onChunk.push((c, on) => {
    if (!on || c.x0 > box[1] || c.x0 + 256 < box[0] || c.z0 > box[3] || c.z0 + 256 < box[2]) return;
    const M = c.group.children.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && !!o.geometry.getAttribute('cls')), land = M.find((o) => o.geometry.getAttribute('normal')), lake = M.find((o) => !o.geometry.getAttribute('normal'));
    if (!land || !lake) return;
    const wet: V[][] = [];
    cut(land.geometry, c, ring, R, box, to, wet);
    if (wet.length) {
      const W = lake.geometry, P = W.getAttribute('position').array as Float32Array, K = W.getAttribute('cls').array as Uint8Array, I = W.index!.array, pos: number[] = [], idx: number[] = [], n = K.length;
      for (const e of wet) { const o = n + pos.length / 3; for (const p of e) pos.push(p[0] - c.x0, 0, p[2] - c.z0); for (let j = 1; j + 1 < e.length; j++) idx.push(o, o + j, o + j + 1); }
      const q = new Float32Array(P.length + pos.length), k = new Uint8Array(n + pos.length / 3).fill(C.LAKE), i = new Uint32Array(I.length + idx.length);
      q.set(P); q.set(pos, P.length); k.set(K); i.set(I); i.set(idx, I.length);
      W.setAttribute('position', new THREE.BufferAttribute(q, 3)); W.setAttribute('cls', new THREE.BufferAttribute(k, 1)); W.setIndex(new THREE.BufferAttribute(i, 1));
    }
    raster(c, ring, box, to);
  });
}

type V = number[]; // x, y, z, nx, ny, nz
/** Triangles inside get the new class, those on the edge are split. A triangle has the class of its last corner. What turns to water is
 *  collected in `wet` and leaves the ground, along with the faces of its shore. */
function cut(G: THREE.BufferGeometry, c: Chunk, ring: XZ[], R: Float32Array, box: number[], to: Record<number, number>, wet?: V[][]) {
  const P = G.getAttribute('position').array as Float32Array, N = G.getAttribute('normal').array as Int8Array, K = G.getAttribute('cls').array as Uint8Array, I = G.index!.array, n0 = P.length / 3, idx: number[] = [], pos: number[] = [], nrm: number[] = [], cls: number[] = [];
  let gone = 0;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], d = I[t + 2], k = to[K[d]];
    if (wet && N[a * 4 + 1] < 60 && inRing(R, (P[a * 3] + P[b * 3] + P[d * 3]) / 3 + c.x0, (P[a * 3 + 2] + P[b * 3 + 2] + P[d * 3 + 2]) / 3 + c.z0)) { gone++; continue; }
    if (k === undefined || N[a * 4 + 1] < 60) { idx.push(a, b, d); continue; } // kerbs and banks stay
    const v = [a, b, d], x = v.map((i) => P[i * 3] + c.x0), z = v.map((i) => P[i * 3 + 2] + c.z0), x0 = Math.min(...x), x1 = Math.max(...x), z0 = Math.min(...z), z1 = Math.max(...z);
    if (x1 < box[0] || x0 > box[1] || z1 < box[2] || z0 > box[3]) { idx.push(a, b, d); continue; }
    let pieces: V[][] = [v.map((i, j) => [x[j], P[i * 3 + 1], z[j], N[i * 4], N[i * 4 + 1], N[i * 4 + 2]])];
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i], q = ring[(i + 1) % ring.length];
      if (Math.max(p[0], q[0]) < x0 || Math.min(p[0], q[0]) > x1 || Math.max(p[1], q[1]) < z0 || Math.min(p[1], q[1]) > z1) continue;
      pieces = pieces.flatMap((e) => split(e, p[0], p[1], q[0], q[1]));
    }
    const inside = pieces.map((e) => inRing(R, e.reduce((s, p) => s + p[0], 0) / e.length, e.reduce((s, p) => s + p[2], 0) / e.length));
    if (!inside.includes(true)) { idx.push(a, b, d); continue; }
    pieces.forEach((e, i) => {
      if (wet && inside[i] && isWater(k)) { wet.push(e); return; }
      const o = n0 + cls.length;
      for (const p of e) { pos.push(p[0] - c.x0, p[1], p[2] - c.z0); nrm.push(p[3], p[4], p[5], 0); cls.push(inside[i] ? k : K[d]); }
      for (let j = 1; j + 1 < e.length; j++) idx.push(o, o + j, o + j + 1);
    });
  }
  if (!cls.length && !gone && !wet?.length) return;
  const join = <T extends Float32Array | Int8Array | Uint8Array>(a: T, b: number[]) => { const r = new (a.constructor as new (n: number) => T)(a.length + b.length); r.set(a); r.set(b, a.length); return r; };
  G.setAttribute('position', new THREE.BufferAttribute(join(P, pos), 3)); G.setAttribute('normal', new THREE.BufferAttribute(join(N, nrm), 4, true)); G.setAttribute('cls', new THREE.BufferAttribute(join(K, cls), 1));
  G.setIndex(new THREE.BufferAttribute(n0 + cls.length < 65536 ? new Uint16Array(idx) : new Uint32Array(idx), 1));
}

/** The same for what is underfoot: steps, wheels, routes. */
function raster(c: Chunk, ring: XZ[], box: number[], to: Record<number, number>) {
  if (!c.cls) return;
  const X: number[] = [], v1 = Math.min(511, Math.floor((box[3] - c.z0) * 2));
  for (let v = Math.max(0, Math.floor((box[2] - c.z0) * 2)); v <= v1; v++) {
    const z = c.z0 + (v + 0.5) / 2;
    X.length = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, zi] = ring[i], [xj, zj] = ring[j]; if (zi > z !== zj > z) X.push(((xj - xi) * (z - zi)) / (zj - zi) + xi); }
    X.sort((p, q) => p - q);
    for (let i = 0; i + 1 < X.length; i += 2) for (let u = Math.max(0, Math.ceil((X[i] - c.x0) * 2 - 0.5)); u < Math.min(512, (X[i + 1] - c.x0) * 2 - 0.5); u++) { const k = to[c.cls[v * 512 + u]]; if (k !== undefined) c.cls[v * 512 + u] = k; }
  }
}
