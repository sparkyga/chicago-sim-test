import * as THREE from 'three';
import type { Game } from '../../game/game';
import { isWater } from '../../world/classes';
import type { Prism, Solids } from '../../world/collision';
import { AXIS, BX, BZ, inCity } from './plan';
import { carve, outside, thing, THINGS, type Id } from './things';

const { cos, sin, PI, hypot, min, max, round } = Math;
/** Something that stands in the city: its middle, what it stands on, and the way it looks. */
export interface Placed { id: Id; x: number; y: number; z: number; a: number; mesh: THREE.Mesh | null; solids: Solids | null }
/** At most so many at a time, and nothing closer to the tower than this. */
export const MOST = 3, KEEP = 150;
/** Metres over the street from which on something is solid. Below it people and cars go where they always go. */
const FREE = 20;

/** What has been taken from the shelf and put down in the city. It stays there, also in the save. */
export class Out {
  readonly list: Placed[] = [];
  readonly root = new THREE.Group();
  private queue: Placed[] = []; private work: Generator<void, THREE.BufferGeometry> | null = null; private hidden = false;
  constructor(readonly g: Game) {
    const c = g.store.data.counts; for (const t of THINGS) if (c[`table.${t.id}`]) { const k = (n: string) => c[`table.${t.id}.${n}`] ?? 0; this.enter({ id: t.id, x: k('x'), y: k('y'), z: k('z'), a: k('a') / 100, mesh: null, solids: null }); }
  }
  has(id: Id) { return this.list.some((p) => p.id === id); }
  get(id: Id) { return this.list.find((p) => p.id === id) ?? null; }
  /** Far out on the lake? Only what floats stays there. */
  offshore(x: number, z: number) { const W = this.g.world; return isWater(W.classAt(x, z)) && W.shore(x, z) > 58 && this.dry(x, z); }
  private dry(x: number, z: number) { for (let i = 0; i < 8; i++) if (!isWater(this.g.world.classAt(x + cos(i * PI / 4) * 240, z + sin(i * PI / 4) * 240))) return false; return true; }
  /** Why it cannot stand at a point, or null. */
  why(x: number, z: number, id?: Id): string | null {
    const [x0, z0] = inCity(-BX + 0.012, -BZ + 0.012), [x1, z1] = inCity(BX - 0.012, BZ - 0.012);
    if (hypot(x - AXIS[0], z - AXIS[1]) < KEEP) return 'Not so close to the lantern';
    if (x < x0 || x > x1 || z < z0 || z > z1) return 'That is the edge of the table';
    if (id && this.list.some((p) => p.id !== id && hypot(p.x - x, p.z - z) < thing(p.id).foot + thing(id).foot + 6)) return 'Something stands there already';
    return null;
  }
  /** Put it down. `roof` is the highest roof under its foot, over the ground. */
  put(id: Id, x: number, z: number, a: number, roof: number): Placed {
    this.take(id); x = round(x / 4) * 4; z = round(z / 4) * 4;
    const W = this.g.world, t = thing(id), wet = isWater(W.classAt(x, z)) && roof < 3, s = W.surface(x, z); let y = wet ? (t.floats ? -4.5 : -1.5) : W.roughHeight(x, z) + roof;
    // Where the streets are loaded their real roofs count.
    if (!wet && W.chunkAt(x, z)) { for (const p of this.list) this.soft(p); /* they are no roofs */ let h = s.y; for (let i = 0; i < 25; i++) { const q = i ? t.foot * (i % 2 ? 0.55 : 1) : 0, f = W.collision.floor(x + cos(i) * q, z + sin(i) * q, 400); if (f.prism) h = max(h, f.y); } y = max(h, min(y, h + 2)); if (!this.hidden) for (const p of this.list) this.harden(p); }
    const p: Placed = { id, x, y: round(y * 10) / 10, z, a, mesh: null, solids: null }, c = this.g.store.data.counts, n = `table.${id}`;
    c[n] = 1; c[`${n}.x`] = p.x; c[`${n}.y`] = p.y; c[`${n}.z`] = p.z; c[`${n}.a`] = round(a * 100); this.g.store.touch(); this.enter(p); return p;
  }
  /** Back into the hand. */
  take(id: Id): Placed | null {
    const i = this.list.findIndex((p) => p.id === id); if (i < 0) return null; const [p] = this.list.splice(i, 1); if (this.queue[0] === p) this.work = null; this.queue = this.queue.filter((q) => q !== p); this.soft(p); if (p.mesh) this.root.remove(p.mesh); p.mesh = null;
    const c = this.g.store.data.counts, n = `table.${id}`; for (const k of ['', '.x', '.y', '.z', '.a']) delete c[n + k]; this.g.store.touch(); return p;
  }
  private enter(p: Placed) { this.list.push(p); this.queue.push(p); if (!this.hidden) this.harden(p); }
  private soft(p: Placed) { if (p.solids) { this.g.world.collision.remove(p.solids); p.solids = null; } }
  private harden(p: Placed) {
    if (p.solids) return;
    const t = thing(p.id), low = this.g.world.surface(p.x, p.z).y + FREE, prisms: Prism[] = [], c = cos(p.a), s = sin(p.a);
    for (const [y0, y1, x, z, rx, rz] of t.solid) {
      if (p.y + y1 <= low) continue;
      const n = 14, r = new Float32Array(n * 2), o: Prism = { minX: 1e9, minZ: 1e9, maxX: -1e9, maxZ: -1e9, z0: max(low, p.y + y0), z1: p.y + y1, rings: [r], style: -1 };
      for (let i = 0; i < n; i++) { const u = x + cos((i / n) * 2 * PI) * rx, v = z + sin((i / n) * 2 * PI) * rz, X = p.x + u * c + v * s, Z = p.z - u * s + v * c; r[i * 2] = X; r[i * 2 + 1] = Z; o.minX = min(o.minX, X); o.maxX = max(o.maxX, X); o.minZ = min(o.minZ, Z); o.maxZ = max(o.maxZ, Z); }
      prisms.push(o);
    }
    p.solids = { prisms, segs: [], posts: [] }; this.g.world.collision.add(p.solids);
  }
  /** It was turned: its walls go with it. */
  again(p: Placed) { if (p.solids) { this.soft(p); this.harden(p); } }
  /** The top of a thing in the world. */
  top(p: Placed): [number, number, number] { const [x, y, z] = thing(p.id).top, c = cos(p.a), s = sin(p.a); return [p.x + x * c + z * s, p.y + y, p.z - x * s + z * c]; }

  update(dt: number) {
    const race = !!this.g.races.on;
    // They stand on somebody's course: during a race they are not there.
    if (race !== this.hidden) { this.hidden = race; this.root.visible = !race; for (const p of this.list) if (race) this.soft(p); else this.harden(p); }
    const q = this.queue[0];
    if (q) { this.work ??= carve(q.id); const t0 = performance.now(); for (;;) { const r = this.work.next(); if (r.done) { q.mesh = outside(r.value); q.mesh.position.set(q.x, q.y, q.z); q.mesh.rotation.y = q.a; this.root.add(q.mesh); this.queue.shift(); this.work = null; break; } if (performance.now() - t0 > 3) break; } }
    if (dt > 0) for (const p of this.list) if (p.mesh && p.y < 0) { const t = performance.now() / 1000; p.mesh.position.y = p.y + sin(t * 0.7 + p.x) * 0.5; p.mesh.rotation.x = sin(t * 0.53) * 0.022; p.mesh.rotation.z = sin(t * 0.61 + 1) * 0.018; }
  }
  /** Finish what is still being carved: a thing that has to be there now. */
  hurry() { while (this.queue.length) { const q = this.queue[0]; let r; this.work ??= carve(q.id); do r = this.work.next(); while (!r.done); q.mesh = outside(r.value); q.mesh.position.set(q.x, q.y, q.z); q.mesh.rotation.y = q.a; this.root.add(q.mesh); this.queue.shift(); this.work = null; } }
}
