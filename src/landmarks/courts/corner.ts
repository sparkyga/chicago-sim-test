import type * as THREE from 'three';
import type { Game } from '../../game/game';
import type { Local } from '../../game/locals';
import type { Post } from '../../world/collision';
import { Crates } from './crates';
import { Goat } from './goat';
import type { Court, Group } from './data';
import type { Hoops, Yard } from './hoops';
import { LAY, on, PARKS, spot, type Park } from './parks';
import { CRATES, Rack } from './rack';
import { Regular, REGULARS } from './regulars';

/** Whoever is on a loaded court right now, by their id. */
const HERE = new Map<string, Regular>(), LOCALS = new Map<string, Local>();
/** Make the six regulars known, so that the journal can count them. Their figures come with the courts. */
export function meet(g: Game, groups: Group[]) {
  for (const w of REGULARS) {
    const p = PARKS.find((q) => q.id === w.park)!, [x, z] = spot(p, groups[p.id].courts[p.court], 'ball');
    const l: Local = { id: `hoops-${w.id}`, name: w.name, job: w.job, x, z, yaw: 0, folk: w.folk, scale: w.size, lines: w.lines, when: () => HERE.has(w.id), then: () => { const r = HERE.get(w.id); if (r) r.asked = 15; }, led: (q, _dt, doing) => { const r = HERE.get(w.id); if (!r) return; r.talks = doing; r.wear(q); q.folk = r.clothes; } };
    LOCALS.set(w.id, l); g.locals.add(l);
  }
}

/** What goes on beside one of the six courts: the crates and whoever plays there every day. */
export class Corner {
  readonly court: Court;
  readonly rack: Rack | null;
  readonly crates: Crates | null = null;
  readonly goat: Goat;
  readonly meshes: THREE.Object3D[] = [];
  /** Who plays here every day. */
  readonly regular: Regular;
  private posts: Post[] = [];
  private solid = false;

  constructor(private H: Hoops, readonly yard: Yard, readonly park: Park) {
    const c = (this.court = yard.group.courts[park.court]), h = c.hoops[park.hoop], who = REGULARS.find((w) => w.park === park.id)!;
    this.regular = new Regular(H, yard, yard.courts.length, c, h, who, LOCALS.get(who.id)!);
    HERE.set(who.id, this.regular); yard.crew.push(this.regular);
    yard.cast.mesh.userData.corner = this; // for the tests
    this.goat = new Goat(H, yard, h, c, park.court, this.regular);
    this.rack = park.crates ? new Rack(H, yard) : null;
    if (!this.rack) return;
    this.meshes.push(this.rack.cast.mesh);
    // In a row beside the bench, out of the way.
    this.posts = this.row().map((q) => ({ x: q.x, z: q.z, r: 0.33, y0: q.y - 0.3, y1: q.y + 0.75 }));
    this.crates = new Crates(H, yard, h, c, this.rack, () => this.home(), { name: who.name, crates: (n) => who.crates[n < 10 ? 0 : n < 16 ? 1 : n < 22 ? 2 : 3] }, () => this.aside(), () => this.regular.begin());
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

  /** While the crates are out, the regular stands at the edge and watches. */
  private aside() {
    this.solids(false);
    const { park: p, court: c, regular: r, H } = this, P = H.g.player, [u, v] = LAY.bench(p, c), [x, z] = c.world(...on(p, u - 0.6, v - 1.5));
    r.take(); r.put(x, z, 0); r.toward(P.x, P.z);
    r.run(r.rest(x, z, () => ({ x: P.x, y: P.y + 1.5, z: P.z })));
  }

  update(_dt: number, near: boolean) {
    const { H, park: p, court: c, regular: r } = this, g = H.g, P = g.player;
    if (!near || g.act || !g.settled || !g.garage.walking || P.swimming) return;
    if (r.asked > 0) { const d = Math.hypot(r.x - P.x, r.z - P.z); if (d < 3.4) g.prompts.offer({ label: `Play Goat with ${r.who.name}`, dist: d, act: () => { r.asked = 0; this.goat.begin(); } }); }
    if (!this.crates) return;
    const [x, z] = spot(p, c, 'board'), d = Math.hypot(x - P.x, z - P.z);
    if (d < 2.4) g.prompts.offer({ label: 'Set out five crates', dist: d, act: () => this.play() });
  }
  dispose() { HERE.delete(this.regular.who.id); this.regular.dispose(); this.solids(false); this.rack?.dispose(); }
}
