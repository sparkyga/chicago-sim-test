import type * as THREE from 'three';
import type { Post } from '../../world/collision';
import { Crates } from './crates';
import type { Court } from './data';
import type { Hoops, Yard } from './hoops';
import { LAY, on, spot, type Park } from './parks';
import { CRATES, Rack } from './rack';

/** What goes on beside one of the six courts: the crates and whoever plays there every day. */
export class Corner {
  readonly court: Court;
  readonly rack: Rack | null;
  readonly crates: Crates | null = null;
  readonly meshes: THREE.Object3D[] = [];
  private posts: Post[] = [];
  private solid = false;

  constructor(private H: Hoops, readonly yard: Yard, readonly park: Park) {
    const c = (this.court = yard.group.courts[park.court]), h = c.hoops[park.hoop];
    this.rack = park.crates ? new Rack(H, yard) : null;
    if (!this.rack) return;
    this.rack.cast.mesh.userData.corner = this; // for the tests
    this.meshes.push(this.rack.cast.mesh);
    // In a row beside the bench, out of the way.
    this.posts = this.row().map((q) => ({ x: q.x, z: q.z, r: 0.33, y0: q.y - 0.3, y1: q.y + 0.75 }));
    this.crates = new Crates(H, yard, h, c, this.rack, () => this.home(), null, () => this.solids(false), () => { /* */ });
    this.home();
  }
  private row() {
    const { park: p, court: c } = this, [u, v] = LAY.bench(p, c), turn = c.a + (p.side > 0 ? Math.PI / 2 : -Math.PI / 2);
    return Array.from({ length: CRATES }, (_, i) => { const [x, z] = c.world(...on(p, u + 1.55 + i * 0.62, v + (i % 2) * 0.05)); return { x, y: this.H.g.world.floor(x, z, c.y(0, 0) + 0.7).y, z, a: turn + 0.13 * Math.sin(i * 7.7) }; });
  }
  /** The crates stand where they always stand. */
  home() { this.rack?.set(this.row()); this.solids(true); }
  private solids(yes: boolean) { if (yes === this.solid || !this.posts.length) return; this.solid = yes; const s = { prisms: [], segs: [], posts: this.posts }; if (yes) this.H.g.world.collision.add(s); else this.H.g.world.collision.remove(s); }

  /** Set the crates out and begin. */
  play() { const { H, crates } = this; if (!crates) return; H.enter(this.yard); H.round = crates; crates.begin(); }

  update(dt: number, near: boolean) {
    void dt;
    const { H, park: p, court: c } = this, g = H.g, P = g.player;
    if (!near || !this.crates || g.act || !g.settled || !g.garage.walking || P.swimming) return;
    const [x, z] = spot(p, c, 'board'), d = Math.hypot(x - P.x, z - P.z);
    if (d < 2.4) g.prompts.offer({ label: 'Set out five crates', dist: d, act: () => this.play() });
  }
  dispose() { this.solids(false); this.rack?.dispose(); }
}
