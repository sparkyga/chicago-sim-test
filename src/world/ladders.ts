import * as THREE from 'three';
import { M, PROP } from '../game/art';
import type { Ladder } from '../player/climb';
import { geometry } from '../render/models';
import { Shape } from './build/shape';
import { loadPack } from './format';
import type { Chunk, World } from './world';

/** A door in the wall of a closed court or roof where a ladder would be far too long. `yaw` is the way one looks at it, y the ground before it. The stairs behind it lead down
 *  to the street, to (x1, z1). */
export interface Door { x: number; y: number; z: number; yaw: number; x1: number; z1: number }

/** Metres between two ladders on the same wall, and the lowest wall that gets any. */
const APART = 36, LOW = 1.9;

/** Ladders, so that everybody gets out wherever they may be. Those on the walls of harbors, river and canal are put up by rule as the map loads: about every 40 m,
 *  where one can stand at the top and nothing hangs over the wall. Those in courts and light wells between houses come from a list that the full sweep of the map has
 *  made (tests/tools/sweep.mjs): every place on it had no other way out, and a player has climbed each of them. */
export class Ladders {
  private byChunk = new Map<string, Ladder[]>();
  /** Those of the banks alone. */
  private banks = new Map<string, Ladder[]>();
  private todo: Chunk[] = [];
  private near: Ladder[] = [];
  private at = [NaN, NaN];
  /** From the list, by map block. */
  private courts = new Map<string, Ladder[]>();
  private exits = new Map<string, Door[]>();
  private known = false;
  private drawn = new Map<Chunk, THREE.Mesh[]>();
  /** Their wall is not there yet: it belongs to a house of the next block, or to a hand-built place. */
  private waits = new Map<Chunk, Ladder[]>();
  private tick = 0;
  /** Blocks whose ladders on banks have to be looked at again, because something was built nearby, such as a quay in front of the old wall. That brings its own ways up. */
  private again = new Set<Chunk>();
  private seen = -1;

  constructor(private W: World) {
    W.onChunk.push((c, on) => { this.at[0] = NaN; if (on) this.todo.push(c); else { this.todo = this.todo.filter((q) => q !== c); this.drawn.delete(c); this.waits.delete(c); this.again.delete(c); } });
    loadPack(`${W.base}/ladders.bin`).then(({ a: { xz, y, yaw, door, stair } }) => {
      const { x0, z0, chunk } = W.man, file = <T extends { x: number; z: number }>(m: Map<string, T[]>, t: T) => { const k = `${Math.floor((t.x - x0) / chunk)},${Math.floor((t.z - z0) / chunk)}`, l = m.get(k); if (l) l.push(t); else m.set(k, [t]); };
      for (let i = 0; i < yaw.length; i++) file(this.courts, { x: xz[i * 2] / 100, z: xz[i * 2 + 1] / 100, y0: y[i * 2] / 100, y1: y[i * 2 + 1] / 100, yaw: yaw[i] / 1e4 });
      for (let i = 0; i < stair.length; i += 2) { const o = i * 2; file(this.exits, { x: door[o] / 100, z: door[o + 1] / 100, x1: door[o + 2] / 100, z1: door[o + 3] / 100, y: stair[i] / 100, yaw: stair[i + 1] / 1e4 }); }
    }).catch((e) => console.warn('No ladders in the courts:', e)).finally(() => { this.known = true; });
  }

  /** One chunk a frame, and now and then those that wait near the player, who is at (x, z). */
  update(x: number, z: number) {
    const far = this.W.lite ? 140 : 280;
    for (const [c, l] of this.drawn) { const on = Math.hypot(Math.max(c.x0 - x, 0, x - c.x0 - 256), Math.max(c.z0 - z, 0, z - c.z0 - 256)) < far; for (const m of l) m.visible = on; }
    if (++this.tick % 20 === 0) for (const [c, rest] of this.waits) {
      const up = rest.filter((l) => Math.hypot(l.x - x, l.z - z) < 90 && this.holds(l));
      if (!up.length) continue;
      this.waits.set(c, rest.filter((l) => !up.includes(l)));
      this.byChunk.set(`${c.i},${c.j}`, [...(this.byChunk.get(`${c.i},${c.j}`) ?? []), ...up]);
      this.show(c, up, []);
      break;
    }
    if (this.W.walks.version !== this.seen) { this.seen = this.W.walks.version; for (const c of this.drawn.keys()) if (this.banks.get(`${c.i},${c.j}`)?.length) this.again.add(c); }
    for (const c of this.again) { this.again.delete(c); this.look(c); break; }
    const c = this.known && this.todo.shift();
    if (!c) return;
    // A block that comes back is looked at anew: what stood in the next one may be missing now.
    const k = `${c.i},${c.j}`, rest: Ladder[] = [], list = [...this.settle(c)];
    for (const l of this.courts.get(k) ?? []) (this.holds(l) ? list : rest).push(l);
    this.byChunk.set(k, list);
    if (rest.length) this.waits.set(c, rest);
    this.show(c, list, this.exits.get(k) ?? []);
  }

  private look(c: Chunk) {
    const k = `${c.i},${c.j}`, was = this.banks.get(k) ?? [], old = this.byChunk.get(k) ?? [], list = [...this.settle(c), ...old.filter((l) => !was.includes(l))];
    if (!this.drawn.has(c) || (list.length === old.length && list.every((l) => old.includes(l)))) return;
    this.byChunk.set(k, list);
    for (const m of this.drawn.get(c) ?? []) { c.group.remove(m); m.geometry.dispose(); }
    this.drawn.delete(c);
    this.show(c, list, this.exits.get(k) ?? []);
  }
  /** The ladders on the banks of a block that stand now. Where one has lost its place there may be room for another close by. */
  private settle(c: Chunk): Ladder[] {
    const k = `${c.i},${c.j}`, had = this.banks.get(k), still = had?.filter((l) => !!this.fits(l.x, l.z, Math.sin(l.yaw), Math.cos(l.yaw))) ?? [];
    this.banks.set(k, still);
    if (!had || still.length < had.length) this.banks.set(k, this.pick(c, [...still]));
    return this.banks.get(k)!;
  }

  private show(c: Chunk, list: Ladder[], doors: Door[]) {
    this.at = [NaN, NaN];
    if (!list.length && !doors.length) return;
    const m = draw(list, doors, c.x0, c.z0);
    c.group.add(m);
    this.drawn.set(c, [...(this.drawn.get(c) ?? []), m]);
  }

  private own: Ladder[] = [];
  /** Ladders of a hand-built place, which draws them itself. They are there from now on, or until `take`. */
  put(...l: Ladder[]) { this.own.push(...l); this.at[0] = NaN; }
  take(...l: Ladder[]) { this.own = this.own.filter((q) => !l.includes(q)); this.at[0] = NaN; }

  /** All within some 60 m of a point. The list is kept until one has moved on. */
  readonly around = (x: number, z: number): readonly Ladder[] => {
    if (Math.hypot(x - this.at[0], z - this.at[1]) < 15) return this.near;
    this.at = [x, z];
    this.near = this.own.filter((l) => Math.hypot(l.x - x, l.z - z) < 75);
    for (const c of this.W.chunks.values()) for (const l of this.byChunk.get(`${c.i},${c.j}`) ?? []) if (Math.hypot(l.x - x, l.z - z) < 75) this.near.push(l);
    return this.near;
  };

  /** The door somebody at this place could take, and how far it is. */
  door(x: number, y: number, z: number): (Door & { dist: number }) | null {
    const c = this.W.chunkAt(x, z), list = c && this.exits.get(`${c.i},${c.j}`);
    for (const d of list ?? []) { const dist = Math.hypot(d.x - x, d.z - z); if (dist < 1.9 && Math.abs(d.y - y) < 1.2 && (d.x - x) * -Math.sin(d.yaw) + (d.z - z) * -Math.cos(d.yaw) > -0.15) return { ...d, dist }; } // not from behind, through the wall
    return null;
  }

  /** Is the wall of a ladder from the list still there? The foot and the top follow the map if it has changed a little since the list was made. */
  private holds(l: Ladder): boolean {
    const W = this.W, fx = -Math.sin(l.yaw), fz = -Math.cos(l.yaw), top = Math.max(...[0.15, 0.3, 0.5].map((d) => W.floor(l.x + fx * d, l.z + fz * d, l.y1 + 2.5).y)) /* some walls are thin */, foot = W.floor(l.x - fx * 0.42, l.z - fz * 0.42, l.y0 + 1.2).y;
    if (Math.abs(top - l.y1) > 2.5 || Math.abs(foot - l.y0) > 1.2 || top - foot < 1.6 || !W.collision.blocked(l.x + fx * 0.12, l.z + fz * 0.12, (top + foot) / 2 - 0.1, (top + foot) / 2)) return false;
    l.y0 = foot; l.y1 = top;
    return true;
  }

  private pick(c: Chunk, out: Ladder[]): Ladder[] {
    const b = c.raw.banks, all = [...this.banks.values()].flat();
    if (!b) return out;
    for (let o = 0; o < b.length; o += 4) {
      const l = Math.hypot(b[o + 2] - b[o], b[o + 3] - b[o + 1]);
      if (l < 0.7) continue; // the teeth of a curve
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
    // On the line that is drawn, where the wall is seen. The raster one walks on may begin half a metre before or behind it.
    const at = (d: number): [number, number] => [x - nx * d, z - nz * d], top = W.surface(...at(0.5)), y1 = Math.max(W.surface(...at(0.4)).y, top.y);
    if (top.water || y1 - sea.y < LOW || y1 - sea.y > 9 || Math.abs(W.surface(...at(1)).y - y1) > 0.5) return null;
    for (const d of [-1.05, -0.42, 0.5]) { const [u, v] = at(d); if (W.ceiling(u, v, sea.y + 0.2) < y1 + 2.4 || W.slab(u, v, sea.y - 1, y1 + 2.2)) return null; const p = W.collision.resolve(u, v, d < 0 ? sea.y + 0.3 : y1, y1 + 1.8, 0.36, 0.5); if (p.hx || p.hz) return null; }
    // Wall on both sides of it, and water to swim in before it.
    for (const s of [0.4, -0.4]) if (W.surface(x + nz * s - nx * 0.45, z - nx * s - nz * 0.45).water || !W.surface(x + nz * s + nx * 0.6, z - nx * s + nz * 0.6).water) return null;
    return { x, z, y0: sea.y - 0.9, y1, yaw: Math.atan2(nx, nz) };
  }
}

/** Too close to need both? The other bank of a canal does not count. */
const same = (a: Ladder, b: Ladder) => { const d = Math.hypot(a.x - b.x, a.z - b.z); return d < 9 || (d < APART && Math.cos(a.yaw - b.yaw) > -0.2); };

const STEEL = 0xc9a23a;
function draw(list: Ladder[], doors: Door[], x0: number, z0: number) {
  const S = new Shape();
  for (const d of doors) { // a steel door in its frame, with a lamp over it
    S.at(d.x - x0, d.y, d.z - z0, d.yaw + Math.PI / 2);
    S.box(-0.02, 1.08, 0, 0.1, 2.16, 1.16, 0x9a9e9c, 0, 'fb'); S.box(-0.06, 1.03, 0, 0.08, 1.98, 0.94, 0x3f6654, M.GLOSS, 'fb'); // +x goes into the wall
    S.box(-0.105, 1.5, 0, 0.02, 0.42, 0.26, 0x2c363c, M.GLASS, 'f'); S.box(-0.13, 1.0, 0.36, 0.06, 0.05, 0.16, 0xd9d6cc, M.GLOSS);
    S.box(-0.14, 2.42, 0, 0.26, 0.05, 0.3, 0x3c4247); S.box(-0.16, 2.33, 0, 0.16, 0.12, 0.2, 0xffe2b0, M.LAMP, 't');
    S.box(-0.35, 0.03, 0, 0.7, 0.06, 1.3, 0xa9a59b, M.CONCRETE, 'b');
  }
  for (const l of list) {
    S.at(l.x - x0, 0, l.z - z0, l.yaw + Math.PI / 2); // +x into the wall
    for (const s of [0.21, -0.21]) { S.beam([-0.16, l.y0, s], [-0.16, l.y1 + 0.75, s], 0.05, STEEL); S.beam([-0.16, l.y1 + 0.75, s], [0.42, l.y1 + 0.75, s], 0.05, STEEL); S.beam([0.42, l.y1 + 0.75, s], [0.42, l.y1 - 0.1, s], 0.05, STEEL); }
    for (let y = l.y1 - 0.12; y > l.y0; y -= 0.3) S.beam([-0.16, y, -0.21], [-0.16, y, 0.21], 0.035, STEEL);
    for (let y = l.y1 - 1.2; y > l.y0 + 0.6; y -= 2.4) for (const s of [0.21, -0.21]) S.beam([-0.16, y, s], [0.04, y, s], 0.04, STEEL); // held on the wall
  }
  const m = new THREE.Mesh(geometry(S.done()), PROP);
  m.castShadow = m.receiveShadow = true;
  return m;
}
