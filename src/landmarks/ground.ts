import * as THREE from 'three';
import type { Game } from '../game/game';
import { C, isWater } from '../world/classes';
import { inRing } from '../world/collision';
import type { Chunk } from '../world/world';
import { split } from './wrigley/ground';

type XZ = [number, number];

/** What becomes artificial turf shows from afar too. */
const green = (g: Game, ring: XZ[], to: Record<number, number>) => { if (to[C.LAWN] === C.TURF || to[C.PITCH] === C.TURF) g.world.greenFar(ring, Object.keys(to).map(Number).filter((k) => to[k] === C.TURF)); };

/** Changes what the ground is made of inside an outline, where the map has it wrong: `to` says which class becomes which other one, and
 *  everything else stays. The edge is cut along the outline. With `looks` only the picture changes, while routes and steps go on as before.
 *  Call it while the module registers, before any chunk loads. */
export function repave(g: Game, ring: XZ[], to: Record<number, number>, looks = false) {
  const R = new Float32Array(ring.flat()), X = ring.map((q) => q[0]), Z = ring.map((q) => q[1]), box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)];
  g.world.laid.push({ ring, box, to }); green(g, ring, to);
  g.world.onChunk.push((c, on) => {
    if (!on || c.x0 > box[1] || c.x0 + 256 < box[0] || c.z0 > box[3] || c.z0 + 256 < box[2]) return;
    for (const o of c.group.children) if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && o.geometry.getAttribute('cls') && o.geometry.getAttribute('normal')) cut(o.geometry, c, ring, R, box, to);
    if (!looks) raster(c, ring, box, to);
  });
}

/** A surface laid over whatever is there, such as rubber or wood chips: it looks like the class `look` and feels like `feel` underfoot. Water, streets and paint stay. */
export function lay(g: Game, ring: XZ[], look: number, feel: number = C.PLAYGROUND, from: number[] = LAID) {
  const R = new Float32Array(ring.flat()), X = ring.map((q) => q[0]), Z = ring.map((q) => q[1]), box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], of = (k: number) => Object.fromEntries([...from, look, feel].map((c) => [c, k])), a = of(look), b = of(feel);
  g.world.laid.push({ ring, box, to: a }); green(g, ring, a);
  g.world.onChunk.push((c, on) => {
    if (!on || c.x0 > box[1] || c.x0 + 256 < box[0] || c.z0 > box[3] || c.z0 + 256 < box[2]) return;
    for (const o of c.group.children) if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && o.geometry.getAttribute('cls') && o.geometry.getAttribute('normal')) cut(o.geometry, c, ring, R, box, a);
    raster(c, ring, box, b);
  });
}
const LAID: number[] = [C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.SAND, C.PITCH, C.COURT, C.TRACK, C.PLAYGROUND, C.DIRT, C.PAVED, C.PLAZA, C.PATH, C.TRAIL, C.INFIELD, C.SIDEWALK, C.COURT_PAINT, C.REDBRICK, C.YELLOWBRICK, C.CITY, C.TURF];

/** Low ground inside an outline becomes open water: breakwaters and piers which the map fills in, although only their piles stand in it. The
 *  lake is at 0, a pond has its own class and level. */
export function flood(g: Game, ring: XZ[], from: number[], water: number = C.LAKE, level = 0, looks = false) {
  const R = new Float32Array(ring.flat()), X = ring.map((q) => q[0]), Z = ring.map((q) => q[1]), box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], to = Object.fromEntries(from.map((k) => [k, water]));
  g.world.laid.push({ ring, box, to });
  g.world.onChunk.push((c, on) => {
    if (!on || c.x0 > box[1] || c.x0 + 256 < box[0] || c.z0 > box[3] || c.z0 + 256 < box[2]) return;
    const M = c.group.children.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && !!o.geometry.getAttribute('cls')), land = M.find((o) => o.geometry.getAttribute('normal')), lake = M.find((o) => !o.geometry.getAttribute('normal'));
    if (!land || !lake) return;
    const wet: V[][] = [];
    cut(land.geometry, c, ring, R, box, to, wet);
    if (wet.length) {
      const W = lake.geometry, P = W.getAttribute('position').array as Float32Array, K = W.getAttribute('cls').array as Uint8Array, I = W.index!.array, pos: number[] = [], idx: number[] = [], n = K.length;
      for (const e of wet) { const o = n + pos.length / 3; for (const p of e) pos.push(p[0] - c.x0, level, p[2] - c.z0); for (let j = 1; j + 1 < e.length; j++) idx.push(o, o + j, o + j + 1); }
      const q = new Float32Array(P.length + pos.length), k = new Uint8Array(n + pos.length / 3).fill(water), i = new Uint32Array(I.length + idx.length);
      q.set(P); q.set(pos, P.length); k.set(K); i.set(I); i.set(idx, I.length);
      W.setAttribute('position', new THREE.BufferAttribute(q, 3)); W.setAttribute('cls', new THREE.BufferAttribute(k, 1)); W.setIndex(new THREE.BufferAttribute(i, 1));
    }
    if (wet.length) banks(land.geometry, c, R, wet, to, level);
    if (!looks) raster(c, ring, box, to);
  });
}

/** Water inside an outline is drawn as another class: C.RIVER never gets ice. Swimmers, animals and routes go on as before. */
export function thaw(g: Game, ring: XZ[], as: number = C.RIVER) {
  const R = new Float32Array(ring.flat()), X = ring.map((q) => q[0]), Z = ring.map((q) => q[1]), box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)];
  g.world.onChunk.push((c, on) => {
    if (!on || c.x0 > box[1] || c.x0 + 256 < box[0] || c.z0 > box[3] || c.z0 + 256 < box[2]) return;
    for (const o of c.group.children) if (o instanceof THREE.Mesh && o.geometry.getAttribute('cls') && !o.geometry.getAttribute('normal')) {
      const P = o.geometry.getAttribute('position'), K = o.geometry.getAttribute('cls') as THREE.BufferAttribute;
      for (let i = 0; i < K.count; i++) if (inRing(R, P.getX(i) + c.x0, P.getZ(i) + c.z0)) K.setX(i, as);
      K.needsUpdate = true;
    }
  });
}

/** Class of the ground in a chunk, as it is now. */
const ground = (c: Chunk, x: number, z: number) => { const u = Math.floor((x - c.x0) * 2), v = Math.floor((z - c.z0) * 2); return c.cls && u >= 0 && v >= 0 && u < 512 && v < 512 ? c.cls[v * 512 + u] : C.LAKE; };
/** Earth along the edges where new water meets ground that stays. */
function banks(G: THREE.BufferGeometry, c: Chunk, R: Float32Array, wet: V[][], to: Record<number, number>, level: number) {
  const seen = new Map<string, [V, V] | null>(), at = (p: V) => `${Math.round(p[0] * 25)},${Math.round(p[2] * 25)}`, pos: number[] = [], nrm: number[] = [], idx: number[] = [];
  for (const e of wet) e.forEach((p, i) => { const q = e[(i + 1) % e.length], a = at(p), b = at(q); if (a === b) return; const k = a < b ? `${a}|${b}` : `${b}|${a}`; seen.set(k, seen.has(k) ? null : [p, q]); });
  const n0 = G.getAttribute('position').count;
  for (const v of seen.values()) {
    if (!v) continue;
    const [p, q] = v, l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (q[2] - p[2]) / l, nz = -(q[0] - p[0]) / l, mx = (p[0] + q[0]) / 2, mz = (p[2] + q[2]) / 2;
    // Which side of the edge is outside is told by the ground class there.
    for (const s of [1, -1]) {
      const k = [0.3, 0.6, 0.9, 1.2].map((e) => { const x = mx + nx * e * s, z = mz + nz * e * s, k = ground(c, x, z); return to[k] !== undefined && inRing(R, x, z) ? -1 : k; }).find((k) => k >= 0);
      if (k === undefined || isWater(k)) continue;
      const o = n0 + pos.length / 3, [a, b] = s > 0 ? [p, q] : [q, p];
      for (const [t, y] of [[a, level - 1], [b, level - 1], [b, b[1]], [a, a[1]]] as [V, number][]) { pos.push(t[0] - c.x0, y, t[2] - c.z0); nrm.push(-nx * s * 127, 0, -nz * s * 127, 0); }
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
      break;
    }
  }
  if (!pos.length) return;
  const P = G.getAttribute('position').array as Float32Array, N = G.getAttribute('normal').array as Int8Array, K = G.getAttribute('cls').array as Uint8Array, I = G.index!.array, m = pos.length / 3;
  const p = new Float32Array(P.length + pos.length), n = new Int8Array(N.length + nrm.length), k = new Uint8Array(K.length + m).fill(C.DIRT), i = new Uint32Array(I.length + idx.length);
  p.set(P); p.set(pos, P.length); n.set(N); n.set(nrm, N.length); k.set(K); i.set(I); i.set(idx, I.length);
  G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); G.setAttribute('cls', new THREE.BufferAttribute(k, 1)); G.setIndex(new THREE.BufferAttribute(i, 1));
}

type V = number[]; // x, y, z, nx, ny, nz
/** Triangles inside get the new class, those on the edge are split. A triangle has the class of its last corner. What turns to water is
 *  collected in `wet` and leaves the ground, along with the faces of its shore. */
function cut(G: THREE.BufferGeometry, c: Chunk, ring: XZ[], R: Float32Array, box: number[], to: Record<number, number>, wet?: V[][]) {
  const P = G.getAttribute('position').array as Float32Array, N = G.getAttribute('normal').array as Int8Array, K = G.getAttribute('cls').array as Uint8Array, I = G.index!.array, n0 = P.length / 3, idx: number[] = [], pos: number[] = [], nrm: number[] = [], cls: number[] = [];
  let gone = 0;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], d = I[t + 2], k = to[K[d]];
    if (wet && K[a] === C.WALL && N[a * 4 + 1] < 60) { // a face of the shore goes if the ground behind it does
      const x = (P[a * 3] + P[b * 3] + P[d * 3]) / 3 + c.x0, z = (P[a * 3 + 2] + P[b * 3 + 2] + P[d * 3 + 2]) / 3 + c.z0;
      if (inRing(R, x, z) && [0.2, 0.45, 0.7].every((e) => { const k = ground(c, x - (N[a * 4] / 127) * e, z - (N[a * 4 + 2] / 127) * e); return to[k] !== undefined || isWater(k); })) { gone++; continue; }
    }
    // Its own sides go with ground that turns to water. Other kerbs and banks stay.
    if (wet && k !== undefined && N[a * 4 + 1] < 60 && inRing(R, (P[a * 3] + P[b * 3] + P[d * 3]) / 3 + c.x0, (P[a * 3 + 2] + P[b * 3 + 2] + P[d * 3 + 2]) / 3 + c.z0)) { gone++; continue; }
    if (k === undefined || N[a * 4 + 1] < 60) { idx.push(a, b, d); continue; }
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
