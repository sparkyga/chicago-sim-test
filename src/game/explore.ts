import { audio } from '../core/audio';
import type { Store } from '../core/save';
import type { Hud } from '../ui/hud';
import { C } from '../world/classes';
import type { World } from '../world/world';
import type { Atlas } from './atlas';
import { atFront } from '../landmarks/exteriors/fronts';
import { PLACES, type Place } from './places';
import type { Progress } from './progress';

const HOOD_XP = 100, PLACE_XP = 50, BIG_XP = 100;

/** Notices where the player is and keeps track of what has been visited. */
export class Explore {
  area = '';
  place: Place | null = null;
  street = -1;
  /** Called with each place on arrival, first visit or not. */
  onPlace: ((p: Place, first: boolean) => void)[] = [];
  private wait = 0;
  private maybe = '';
  private since = 0;
  private said = new Map<string, number>();
  private now = 0;

  constructor(private atlas: Atlas, private world: World, private store: Store, private progress: Progress, private hud: Hud) {}

  areaAt(x: number, z: number) {
    return this.atlas.hoodAt(x, z)?.name ?? (this.world.classAt(x, z) === C.LAKE ? 'Lake Michigan' : this.atlas.hoodBy(x, z, 170)?.name ?? 'The lakefront');
  }

  /** Forget the current area, so arriving somewhere by teleport announces it. */
  reset() { this.hud.moved(); this.area = this.maybe = ''; this.place = null; this.street = -1; this.wait = 0; this.since = 9; }

  /** With `hold` the signs follow along, but nothing counts as visited yet. */
  update(dt: number, x: number, y: number, z: number, speed: number, hold = false) {
    this.now += dt;
    this.since += dt;
    if ((this.wait -= dt) > 0) return;
    this.wait = 0.25;
    const d = this.store.data, high = y - this.world.surface(x, z).y;

    // Street, with a small preference for the one already shown.
    const near = this.atlas.near(x, z, 34), cur = near.find((s) => s.s === this.street);
    if (!near.length) this.street = -1; else if (!cur || near[0].d < cur.d - 5) this.street = near[0].s;

    // Neighborhood. A border has to stay crossed for a second.
    const a = this.areaAt(x, z);
    if (a !== this.maybe) { this.maybe = a; this.since = this.area ? 0 : 9; }
    if ((a !== this.area || (high < 150 && !d.hoods.includes(a))) && this.since > 1.1) { // seen from high up it does not count yet
      this.area = a;
      const hood = this.atlas.hoods.some((h) => h.name === a), fresh = !d.hoods.includes(a);
      if (hold) { /* later */ } else if (fresh && high < 150) {
        d.hoods.push(a);
        this.store.touch();
        const n = this.atlas.hoods.filter((h) => d.hoods.includes(h.name)).length;
        this.hud.announce(a, hood ? `New neighborhood, ${n} of ${this.atlas.hoods.length}` : 'New area', `+${HOOD_XP} XP`, false, true);
        audio.play('chime');
        this.progress.gain(HOOD_XP);
        this.said.set(a, this.now);
      } else if (!fresh && speed < 30 && this.now - (this.said.get(a) ?? -1e9) > 150) {
        this.hud.announce(a, hood ? 'Neighborhood' : '', '', true, true);
        this.said.set(a, this.now);
      }
    }

    // Places.
    let [best, bd]: [Place | null, number] = high < 60 ? atFront(PLACES, x, z) : [null, Infinity];
    for (const p of PLACES) { const q = Math.hypot(p.x - x, p.z - z) / p.r; if (q < 1 && q < bd && high < 60) { bd = q; best = p; } }
    if (hold) best = null;
    if (best && best !== this.place) {
      const first = !d.places.includes(best.id);
      if (first) {
        d.places.push(best.id);
        this.store.touch();
        const xp = best.big ? BIG_XP : PLACE_XP;
        this.hud.announce(best.n, best.b, `+${xp} XP`, false, true);
        audio.play('found');
        this.progress.gain(xp);
        this.said.set(best.id, this.now);
      } else if (best.big && speed < 30 && this.now - (this.said.get(best.id) ?? -1e9) > 300) {
        this.hud.announce(best.n, best.b, '', true, true);
        this.said.set(best.id, this.now);
      }
      for (const f of this.onPlace) f(best, first);
    }
    this.place = best;
  }
}
