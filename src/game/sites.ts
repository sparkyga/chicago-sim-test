import * as THREE from 'three';
import { wait, type Part } from '../core/part';
import type { Room, Rooms } from '../render/rooms';
import type { Solids } from '../world/collision';
import type { Floors } from '../world/walk';
import type { World } from '../world/world';

/** Something hand-built that exists only while the player is near. */
export interface Built {
  root?: THREE.Object3D;
  /** Walls, posts and solid volumes. */
  solids?: Partial<Solids>;
  /** Floors, ramps, stairs and seating to walk on. */
  floors?: Floors;
  /** Lit interiors. */
  rooms?: Room[];
  /** Runs every frame while it exists. `dist` is the player's distance from the centre. */
  update?: (dt: number, dist: number) => void;
  /** Its time goes on while everything else stands still (`g.hold`). */
  always?: boolean;
  dispose?: () => void;
  /** Only a stand-in until more of the ground is there: a teleport close by waits for the real thing as long as this says so. */
  waits?: () => boolean;
}
export interface Site {
  id: string; x: number; z: number;
  /** Built within this many metres. 'chunk' means as long as the detailed map chunk under it is loaded,
   *  which is what the outside of a building needs: the far view shows a plain box until then. */
  r: number | 'chunk';
  /** For 'chunk': further spots it covers. It is there as long as the block under any of them is loaded, such as a road over a pit that lies across the border of two blocks. Only for what does not ask for heights of the ground. */
  also?: [number, number][];
  build: () => Built;
  /** Files of the program it is made from. They come before the ground under it, so `build` finds them there. If one is gone for good, see core/part.ts, the place is not built. */
  files?: Part<unknown>[];
  /** Only to look at, such as grass: nothing in it stands in anybody's way. */
  soft?: boolean;
}

/** Stand-ins farther away than this keep nobody waiting: what is missing there is hardly seen. */
const NEAR = 160;

export class Sites {
  readonly list: Site[] = [];
  readonly live = new Map<string, Built>();
  /** Sites that broke. They stay away, and the rest of the city goes on. */
  private broken = new Set<string>();
  /** Gets the graphics chip ready for a new thing in the background. Without that it would be shown at once, and the
   *  picture would stand still until the chip has caught up. */
  warm: ((o: THREE.Object3D) => Promise<unknown>) | null = null;
  /** Built, but not in the picture yet. */
  private warming = new Set<Built>();
  /** What a new version still has to replace in the picture. */
  private leaving = new Map<Built, THREE.Object3D>();

  constructor(private world: World, private scene: THREE.Object3D, private rooms: Rooms) {}

  /** Everything near the point has been built, or cannot be built yet because its ground is out of reach. With `near` only what may stand in somebody's
   *  way counts: solid things within so many metres. */
  ready(x: number, z: number, near = 0) {
    return (near > 0 || !this.warming.size) && this.list.every((s) => {
      const u = s.x - x, v = s.z - z, d = Math.sqrt(u * u + v * v);
      if (near && (s.soft || d > near)) return true; // before anything is looked up: the animals ask in every frame, and there are thousands of places
      const b = this.live.get(s.id);
      return b ? d > NEAR || !b.waits?.() : this.broken.has(s.id) || !!s.files?.some((f) => f.gone) || (s.r === 'chunk' ? !this.under(s) : d >= s.r || !this.world.isReady(s.x, s.z, 30));
    });
  }

  private under(s: Site) { return !!this.world.chunkAt(s.x, s.z) || !!s.also?.some(([x, z]) => this.world.chunkAt(x, z)); }

  add(...s: Site[]) {
    this.list.push(...s);
    for (const { x, z, files } of s) if (files?.length) this.world.needAt(x, z, () => wait(files));
  }

  /** `own` is the time for those that never stand still. */
  update(dt: number, x: number, z: number, own = dt) {
    // One at least is built in every frame, more as long as it takes under 12 ms. The clock is only asked when there is something to build: there are hundreds of places.
    let t0 = 0;
    for (const s of this.list) {
      const u = s.x - x, v = s.z - z, d = Math.sqrt(u * u + v * v), b = this.live.get(s.id);
      if (b) {
        if (s.r === 'chunk' ? !this.under(s) : d > s.r + 90) this.drop(s.id); else try { b.update?.(b.always ? own : dt, d); } catch (e) { this.fail(s.id, e); }
      } else if (this.broken.has(s.id) || !(s.r === 'chunk' ? this.under(s) : d < s.r && this.world.isReady(s.x, s.z, 30)) || s.files?.some((f) => !f.it)) continue; else if (!t0 || performance.now() - t0 < 12) {
        t0 ||= performance.now();
        let n: Built;
        try { n = s.build(); } catch (e) { this.fail(s.id, e); continue; }
        this.enter(s.id, n, d);
      }
    }
  }

  private enter(id: string, n: Built, d: number) {
    this.live.set(id, n);
    if (n.root) this.show(id, n);
    if (n.solids) { const q = full(n.solids); for (const p of q.posts) p.soft ??= false; this.world.collision.add(q); } // set here by hand, often for a person: nobody squeezes past, as between a tree and a house
    if (n.floors) this.world.walks.add(n.floors);
    if (n.rooms) this.rooms.add(...n.rooms);
    try { n.update?.(0, d); } catch (e) { this.fail(id, e); }
  }

  private show(id: string, n: Built) {
    if (!this.warm) { this.scene.add(n.root!); this.relieve(n); return; }
    this.warming.add(n);
    const go = () => { if (this.warming.delete(n) && this.live.get(id) === n) { this.scene.add(n.root!); this.relieve(n); } };
    this.warm(n.root!).then(go, go);
    setTimeout(go, 3000);
  }

  /** The new version is in the picture, or will never be: take out what it was to replace. */
  private relieve(n: Built) { const o = this.leaving.get(n); if (o) { this.leaving.delete(n); this.scene.remove(o); free(o); } }

  /** Build a site again in place of itself. What stood there stays in the picture until the new version is, so that
   *  nobody sees a house blink out. */
  renew(id: string) {
    const s = this.list.find((q) => q.id === id), b = this.live.get(id);
    if (!s || !b) return;
    let n: Built;
    try { n = s.build(); } catch (e) { this.fail(id, e); return; }
    const old = b.root?.parent === this.scene ? b.root : this.leaving.get(b);
    if (old && n.root) { this.leaving.delete(b); this.leaving.set(n, old); }
    this.leave(id, b, old && n.root ? old : undefined);
    this.enter(id, n, 0);
  }

  private fail(id: string, e: unknown) { console.error(`site ${id}`, e); this.broken.add(id); this.drop(id); }

  /** Take a site away; it comes back by itself if the player is near. */
  drop(id: string) {
    const b = this.live.get(id);
    if (b) this.leave(id, b);
  }

  /** `stays` is left in the picture for a new version to replace. */
  private leave(id: string, b: Built, stays?: THREE.Object3D) {
    this.live.delete(id);
    this.warming.delete(b);
    b.dispose?.();
    if (b.solids) this.world.collision.remove(full(b.solids));
    if (b.floors) this.world.walks.remove(b.floors);
    if (b.rooms) this.rooms.remove(...b.rooms);
    if (b.root && b.root !== stays) { this.scene.remove(b.root); free(b.root); }
    this.relieve(b);
  }
}

const full = (s: Partial<Solids>): Solids => ({ prisms: s.prisms ?? [], segs: s.segs ?? [], posts: s.posts ?? [] });

/** Materials with a shader of their own, by that shader: one of each is kept. */
const kept = new Map<string, THREE.Material>();
/** Release geometry and textures made for one object. Materials are left alone: with the last one of its kind the
 *  compiled shader would go too, and the next sign or cab would have to wait for it. Only those with a shader of their own
 *  are let go but for one: three.js would hold on to every single one for ever. */
export function free(o: THREE.Object3D) {
  o.traverse((c) => {
    if (!(c instanceof THREE.Mesh || c instanceof THREE.Points || c instanceof THREE.Line)) return;
    if (c instanceof THREE.InstancedMesh) c.dispose();
    if (!c.geometry.userData.shared) c.geometry.dispose();
    const m = c.material as THREE.Material & { map?: THREE.Texture | null };
    if (m.userData.own && m.map && !m.map.userData.shared) m.map.dispose();
    if (m.userData.own && m instanceof THREE.ShaderMaterial) { const k = m.vertexShader + m.fragmentShader; if (!kept.has(k)) kept.set(k, m); else if (kept.get(k) !== m) m.dispose(); }
  });
}
