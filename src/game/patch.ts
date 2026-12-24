import { season } from '../render/atmosphere';
import { PATCH, SOILS, within } from '../render/patch';
import { dressLand } from '../render/turf';
import type { World } from '../world/world';
import * as THREE from 'three';

/** July 1 and January 20 as days of the year. */
const DAYS = { summer: 181, winter: 19 };
export type Other = keyof typeof DAYS;

/** A round patch of another season: inside of it is July 1 or January 20, whatever lies outside. One at a time.
 *  The one who sets it says so again whenever it changes, and takes it away; a teleport takes it away as well. */
export class Patch {
  private to: Other | null = null;
  /** Radius when it began to close, seconds that takes, and how long it has been at it. */
  private closing: [number, number, number] | null = null;

  constructor(private world: World) {}

  /** What it is inside, or null when there is none. */
  get on(): Other | null { return PATCH.uPatch.value.z > 0 ? this.to : null; }
  get r() { return PATCH.uPatch.value.z; }

  /** Put it there. May be called every frame: it may grow and move. Radius up to 120 m. */
  set(o: { x: number; z: number; r: number; to: Other }) {
    this.closing = null;
    if (this.to !== o.to) this.year((this.to = o.to));
    this.place(o.x, o.z, o.r);
  }

  /** Close it from its edge to its middle in so many seconds. */
  clear(seconds = 0) { if (!this.on) return; if (seconds > 0) this.closing = [this.r, seconds, 0]; else { this.closing = null; PATCH.uPatch.value.z = 0; } }

  /** 0 outside, 1 inside, for whatever is no picture: animals, sounds, steps. */
  at(x: number, z: number) { return within(x, z); }

  update(dt: number) {
    const c = this.closing, P = PATCH.uPatch.value;
    if (!c) return;
    const k = Math.min(1, (c[2] += dt) / c[1]);
    if (k >= 1) this.clear(); else this.place(P.x, P.y, c[0] * (1 - k * k * (3 - 2 * k)));
  }

  private place(x: number, z: number, r: number) {
    const lite = this.world.lite, R = Math.min(120, Math.max(0, r)), P = PATCH.uPatch.value;
    if (P.x !== x || P.y !== z || !P.z) PATCH.uPatchE.value.x = this.world.surface(x, z).y;
    P.set(x, z, R < 0.02 ? 0 : R, this.to === 'winter' ? 2 : 1);
    PATCH.uPatchE.value.y = lite ? 0 : Math.min(0.6, R * 0.12); PATCH.uPatchE.value.z = lite ? 0 : Math.min(1, R * 0.3);
  }

  /** What the shaders need to know about that day. */
  private year(to: Other) {
    const day = DAYS[to], s = season(day), white = to === 'winter' ? 1 : 0, I = PATCH.uIn.value, pal = Array.from({ length: 49 }, () => new THREE.Vector3());
    I[0].set(0, white * 0.9, s.ice, s.leaf); I[1].set(s.fallen, s.bloom, 0, s.green); I[2].set(white * 0.1, day, 0, 0);
    I[3].set(s.tint[0], s.tint[1], s.tint[2], 0); I[4].set(s.grass[0], s.grass[1], s.grass[2], 0);
    dressLand(pal, day); SOILS.forEach((k, i) => PATCH.uInPal.value[i].copy(pal[k]));
  }
}
