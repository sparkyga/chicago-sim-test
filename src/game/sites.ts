import * as THREE from 'three';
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
  dispose?: () => void;
  /** Only a stand-in until more of the ground is there: a teleport close by waits for the real thing as long as this says so. */
  waits?: () => boolean;
}
export interface Site {
  id: string; x: number; z: number;
  /** Built within this many metres. 'chunk' means as long as the detailed map chunk under it is loaded,
   *  which is what the outside of a building needs: the far view shows a plain box until then. */
  r: number | 'chunk';
  build: () => Built;
  /** Only to look at, such as grass: nothing in it stands in anybody's way. */
  soft?: boolean;
}

/** Stand-ins farther away than this keep nobody waiting: what is missing there is hardly seen. */
const NEAR = 160;

export class Sites {
  private list: Site[] = [];
  readonly live = new Map<string, Built>();
  /** Sites that broke. They stay away, and the rest of the city goes on. */
  private broken = new Set<string>();
  /** Gets the graphics chip ready for a new thing in the background. Without that it would be shown at once, and the
   *  picture would stand still until the chip has caught up. */
  warm: ((o: THREE.Object3D) => Promise<unknown>) | null = null;
  /** Built, but not in the picture yet. */
  private warming = new Set<Built>();

  constructor(private world: World, private scene: THREE.Object3D, private rooms: Rooms) {}

  /** Everything near the point has been built, or cannot be built yet because its ground is out of reach. With `near` only what may stand in somebody's
   *  way counts: solid things within so many metres. */
  ready(x: number, z: number, near = 0) {
    return (near > 0 || !this.warming.size) && this.list.every((s) => {
      const b = this.live.get(s.id), d = Math.hypot(s.x - x, s.z - z);
      if (near && (s.soft || d > near)) return true;
      return b ? d > NEAR || !b.waits?.() : this.broken.has(s.id) || (s.r === 'chunk' ? !this.world.chunkAt(s.x, s.z) : d >= s.r || !this.world.isReady(s.x, s.z, 30));
    });
  }

  add(...s: Site[]) { this.list.push(...s); }

  update(dt: number, x: number, z: number) {
    const t0 = performance.now();
    for (const s of this.list) {
      const d = Math.hypot(s.x - x, s.z - z), b = this.live.get(s.id);
      if (b) {
        if (s.r === 'chunk' ? !this.world.chunkAt(s.x, s.z) : d > s.r + 90) this.drop(s.id); else try { b.update?.(dt, d); } catch (e) { this.fail(s.id, e); }
      } else if (this.broken.has(s.id) || performance.now() - t0 > 12) continue; else if (s.r === 'chunk' ? this.world.chunkAt(s.x, s.z) : d < s.r && this.world.isReady(s.x, s.z, 30)) {
        let n: Built;
        try { n = s.build(); } catch (e) { this.fail(s.id, e); continue; }
        this.live.set(s.id, n);
        if (n.root) this.show(s.id, n);
        if (n.solids) this.world.collision.add(full(n.solids));
        if (n.floors) this.world.walks.add(n.floors);
        if (n.rooms) this.rooms.add(...n.rooms);
        try { n.update?.(0, d); } catch (e) { this.fail(s.id, e); }
      }
    }
  }

  private show(id: string, n: Built) {
    if (!this.warm) { this.scene.add(n.root!); return; }
    this.warming.add(n);
    const go = () => { if (this.warming.delete(n) && this.live.get(id) === n) this.scene.add(n.root!); };
    this.warm(n.root!).then(go, go);
    setTimeout(go, 3000);
  }

  private fail(id: string, e: unknown) { console.error(`site ${id}`, e); this.broken.add(id); this.drop(id); }

  /** Take a site away; it comes back by itself if the player is near. */
  drop(id: string) {
    const b = this.live.get(id);
    if (!b) return;
    this.live.delete(id);
    this.warming.delete(b);
    b.dispose?.();
    if (b.solids) this.world.collision.remove(full(b.solids));
    if (b.floors) this.world.walks.remove(b.floors);
    if (b.rooms) this.rooms.remove(...b.rooms);
    if (b.root) { this.scene.remove(b.root); free(b.root); }
  }
}

const full = (s: Partial<Solids>): Solids => ({ prisms: s.prisms ?? [], segs: s.segs ?? [], posts: s.posts ?? [] });

/** Release geometry and textures made for one object. Materials are left alone: with the last one of its kind the
 *  compiled shader would go too, and the next sign or cab would have to wait for it. */
export function free(o: THREE.Object3D) {
  o.traverse((c) => {
    if (!(c instanceof THREE.Mesh)) return;
    if (c instanceof THREE.InstancedMesh) c.dispose();
    if (!c.geometry.userData.shared) c.geometry.dispose();
    const m = c.material as THREE.Material & { map?: THREE.Texture | null };
    if (m.userData.own && m.map && !m.map.userData.shared) m.map.dispose();
  });
}
