import * as THREE from 'three';
import { PROP } from '../game/art';
import { facing, type Ladder } from '../player/climb';
import { geometry } from '../render/models';
import { Shape } from './build/shape';
import type { Chunk, World } from './world';

/** Metres between two ladders on the same wall, and the lowest wall that gets any. */
const APART = 36, LOW = 1.9;

/** Ladders on the walls of harbors, river and canal, so that whoever is in the water gets out wherever that may be. They are put up by rule
 *  as the map loads: about every 40 m, where one can stand at the top and nothing hangs over the wall. */
export class Ladders {
  private byChunk = new Map<string, Ladder[]>();
  private todo: Chunk[] = [];
  private near: Ladder[] = [];
  private at = [NaN, NaN];

  constructor(private W: World) { W.onChunk.push((c, on) => { this.at[0] = NaN; if (on) this.todo.push(c); else this.todo = this.todo.filter((q) => q !== c); }); }

  /** One chunk a frame. */
  update() {
    const c = this.todo.shift();
    if (!c) return;
    const k = `${c.i},${c.j}`, list = this.byChunk.get(k) ?? this.pick(c);
    this.byChunk.set(k, list);
    this.at[0] = NaN;
    if (list.length) c.group.add(draw(list, c.x0, c.z0));
  }

  /** All within some 60 m of a point. The list is kept until one has moved on. */
  readonly around = (x: number, z: number): readonly Ladder[] => {
    if (Math.hypot(x - this.at[0], z - this.at[1]) < 15) return this.near;
    this.at = [x, z];
    this.near = [];
    for (const c of this.W.chunks.values()) for (const l of this.byChunk.get(`${c.i},${c.j}`) ?? []) if (Math.hypot(l.x - x, l.z - z) < 75) this.near.push(l);
    return this.near;
  };

  private pick(c: Chunk): Ladder[] {
    const out: Ladder[] = [], b = c.raw.banks, all = [...this.byChunk.values()].flat();
    if (!b) return out;
    for (let o = 0; o < b.length; o += 4) {
      const l = Math.hypot(b[o + 2] - b[o], b[o + 3] - b[o + 1]);
      for (let t = Math.min(l / 2, 1); t < l; t += 3) {
        const x = c.x0 + b[o] + ((b[o + 2] - b[o]) * t) / l, z = c.z0 + b[o + 1] + ((b[o + 3] - b[o + 1]) * t) / l;
        if (x < c.x0 + 2 || z < c.z0 + 2 || x > c.x0 + 254 || z > c.z0 + 254) continue;
        const l0 = this.fits(x, z, (b[o + 3] - b[o + 1]) / -l, (b[o + 2] - b[o]) / l);
        if (l0 && !out.some((q) => same(q, l0)) && !all.some((q) => same(q, l0))) out.push(l0);
      }
    }
    return out;
  }

  /** A ladder at a point of a wall, seen from the water in direction (nx, nz) from it, or null. */
  private fits(x: number, z: number, nx: number, nz: number): Ladder | null {
    const W = this.W, sea = W.surface(x + nx * 0.6, z + nz * 0.6);
    if (!sea.water || !W.inPlay(x, z) || W.enclosed(x, z)) return null;
    [nx, nz] = facing(W, x + nx * 0.6, z + nz * 0.6, sea.y + 0.3, -nx, -nz);
    // The edge itself: from the water in small steps.
    let e = 0.9; while (e > -0.6 && W.surface(x + nx * e, z + nz * e).water) e -= 0.08;
    const ex = x + nx * (e + 0.05), ez = z + nz * (e + 0.05), at = (d: number): [number, number] => [ex - nx * d, ez - nz * d], top = W.surface(...at(0.5)), y1 = Math.max(W.surface(...at(0.15)).y, top.y);
    if (top.water || y1 - sea.y < LOW || y1 - sea.y > 9 || Math.abs(W.surface(...at(1)).y - y1) > 0.5) return null;
    for (const d of [-0.42, 0.5]) { const [u, v] = at(d); if (W.ceiling(u, v, sea.y + 0.2) < y1 + 2.4 || W.slab(u, v, sea.y - 1, y1 + 2.2)) return null; const p = W.collision.resolve(u, v, d < 0 ? sea.y + 0.3 : y1, y1 + 1.8, 0.36, 0.5); if (p.hx || p.hz) return null; }
    // Wall on both sides of it, and water to swim in before it.
    for (const s of [0.4, -0.4]) if (W.surface(ex + nz * s - nx * 0.45, ez - nx * s - nz * 0.45).water || !W.surface(ex + nz * s + nx * 0.6, ez - nx * s + nz * 0.6).water) return null;
    return { x: ex, z: ez, y0: sea.y - 0.9, y1, yaw: Math.atan2(nx, nz) };
  }
}

/** Too close to need both? The other bank of a canal does not count. */
const same = (a: Ladder, b: Ladder) => { const d = Math.hypot(a.x - b.x, a.z - b.z); return d < 9 || (d < APART && Math.cos(a.yaw - b.yaw) > -0.2); };

const STEEL = 0xc9a23a;
function draw(list: Ladder[], x0: number, z0: number) {
  const S = new Shape();
  for (const l of list) {
    S.at(l.x - x0, 0, l.z - z0, l.yaw + Math.PI / 2); // +x into the wall
    for (const s of [0.21, -0.21]) { S.beam([-0.16, l.y0, s], [-0.16, l.y1 + 0.75, s], 0.05, STEEL); S.beam([-0.16, l.y1 + 0.75, s], [0.42, l.y1 + 0.75, s], 0.05, STEEL); S.beam([0.42, l.y1 + 0.75, s], [0.42, l.y1 - 0.1, s], 0.05, STEEL); }
    for (let y = l.y1 - 0.12; y > l.y0; y -= 0.3) S.beam([-0.16, y, -0.21], [-0.16, y, 0.21], 0.035, STEEL);
  }
  const m = new THREE.Mesh(geometry(S.done()), PROP);
  m.castShadow = m.receiveShadow = true;
  return m;
}
