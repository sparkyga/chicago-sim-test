import * as THREE from 'three';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import { seen } from '../../game/seen';
import { folk, type Folk, type Person } from '../../render/people';
import type { Fauna } from '../animals';
import type { Draw } from '../animals/band';
import { gain, turnBy } from '../animals/moves';
import { dice } from '../shows/kit';
import type { StreetLife } from '../street/life';

const { sin, cos, hypot, atan2, min, max, abs, PI } = Math;
export type City = Game & { animals?: Fauna; street?: StreetLife };

/** One of the nine while it plays. It is not tied to whoever sits there: once begun it runs to its end by itself, so nothing vanishes when somebody gets up. */
export interface Play {
  /** Seconds until everything is out of sight again. */
  length: number;
  /** The second at which one has seen what there is to see. */
  gift: number;
  /** `t` seconds since it began; `sits`: somebody still sits there. */
  step(t: number, dt: number, sits: boolean): void;
  dispose?(): void;
}

/** What a play has around it: the bench, places seen from there, and whoever takes part. All of it goes away with `dispose`. */
export class Stage {
  readonly root = new THREE.Group();
  /** Height of the ground at the bench. */
  readonly y: number;
  readonly rnd = dice(1 + Math.floor(Math.random() * 1e6));
  private cast: Person[] = []; private flock: { draw: (d: Draw) => void }[] = [];

  constructor(readonly g: City, readonly x: number, readonly z: number, readonly yaw: number, readonly id = 'plates') { this.y = g.world.surface(x, z).y; this.root.name = id; }

  /** `f` metres ahead of the bench and `w` to the right, seen by whoever sits there. */
  at(f: number, w: number): [number, number] { return [this.x - sin(this.yaw) * f + cos(this.yaw) * w, this.z - cos(this.yaw) * f - sin(this.yaw) * w]; }
  /** Height of whatever one walks on there. */
  low(f: number, w: number) { const [x, z] = this.at(f, w); return this.ground(x, z); }
  ground(x: number, z: number) { const W = this.g.world, q = W.floor(x, z, this.y + 1.2).y; return Number.isFinite(q) ? q : this.y; }
  /** The yaw of somebody who goes `df` ahead and `dw` to the right. */
  way(df: number, dw: number) { return this.yaw - atan2(dw, df); }

  /** 1 or -1: the side from which something can come without being seen as it begins, `w` metres off. */
  side(f: number, w: number, r = 1, first: 1 | -1 = 1): 1 | -1 { const s = (k: number) => { const [x, z] = this.at(f, w * k); return seen(this.g, x, this.ground(x, z) + r, z, r); }; return s(first) && !s(-first) ? (-first as 1 | -1) : first; }
  shows(x: number, y: number, z: number, r: number) { return seen(this.g, x, y, z, r); }

  /** Somebody plain who takes part. */
  person(p: Partial<Person> = {}, dress: Partial<Folk> = {}): Person {
    const g = this.g, t = g.stage.conditions.time, m = new Date(t).getMonth(), q = g.locals.extra({ x: this.x, y: this.y, z: this.z, phase: this.rnd(), hidden: true, keen: true, ...p, folk: { ...folk(this.rnd, { cold: m < 3 || m > 9 }), ...dress } });
    this.cast.push(q); return q;
  }
  /** Animals: `draw` runs every frame, see `guests` in animals.ts. */
  beasts(draw: (d: Draw) => void) { const q = { draw }; this.flock.push(q); this.g.animals?.guests.push(q); }

  /** Put somebody at a spot, on the ground, walking if they have moved since the last frame. They turn toward where they go, or toward `face`. */
  walk(p: Person, f: number, w: number, dt: number, face: number | null = null, rate = 9) {
    const [x, z] = this.at(f, w), dx = x - p.x, dz = z - p.z, d = hypot(dx, dz);
    if (p.hidden || !(dt > 0) || d > 3) { p.yaw = face ?? (d > 1e-4 && d < 3 ? atan2(-dx, -dz) : p.yaw); p.speed = 0; } else {
      const v = d / dt, to = face ?? (v > 0.15 ? atan2(-dx, -dz) : p.yaw), a = turnBy(p.yaw, to); p.yaw += max(-rate * dt, min(rate * dt, a * gain(rate * 1.6, dt)));
      p.speed += (v - p.speed) * gain(10, dt); p.mode = v > 0.15 ? 'walk' : p.mode === 'walk' ? 'stand' : p.mode;
    }
    p.x = x; p.z = z; p.y = this.ground(x, z);
  }

  /** Lead the eye there, while the player does not look round themselves. `k` is how quickly, 1 is calm. The view goes back by itself only if somebody leads it back. */
  glance(x: number, y: number, z: number, dt: number, k = 1) {
    const { g } = this, P = g.player; if (!g.act || !(g.quiet > 1.2) || !(k > 0)) { this.speed = 0; return; }
    const dx = x - P.x, dz = z - P.z, a = turnBy(P.yaw, atan2(-dx, -dz)), b = atan2(y - P.eyeY, hypot(dx, dz)) - P.pitch; this.speed = min(k, this.speed + dt * k * 1.5); const q = 1 - Math.exp(-1.8 * this.speed * dt); P.yaw += a * q; P.pitch += b * q;
  }
  private speed = 0;
  /** A phone held upright shows only a slice of all this: there the eye has to follow whoever matters. */
  get narrow() { return this.g.stage.camera.aspect < 0.95; }
  /** The same for a spot seen from the bench. */
  look(f: number, w: number, h: number, dt: number, k = 1) { const [x, z] = this.at(f, w); this.glance(x, this.y + h, z, dt, k); }

  /** How loud something at a place is here, and it comes from the right side of the head. Set `audio.pan` back with `hush`. */
  near(x: number, z: number, range: number) {
    const P = this.g.player, dx = x - P.x, dz = z - P.z, d = hypot(dx, dz) || 1;
    audio.pan = max(-0.85, min(0.85, ((dx * cos(P.yaw) - dz * sin(P.yaw)) / d) * min(1, d / 3)));
    return audio.near(x, z, range);
  }
  hush() { audio.pan = 0; }
  /** Say it from there. */
  sound(f: number, w: number, range: number, make: (level: number) => void) { const [x, z] = this.at(f, w), L = this.near(x, z, range); if (L > 0.004) make(L); this.hush(); }

  dispose() {
    for (const p of this.cast) this.g.locals.dismiss(p);
    const l = this.g.animals?.guests; if (l) for (const q of this.flock) { const i = l.indexOf(q); if (i >= 0) l.splice(i, 1); }
    this.cast = []; this.flock = []; this.root.removeFromParent();
    this.root.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Sprite) { if (o instanceof THREE.Mesh && !o.geometry.userData.shared) o.geometry.dispose(); const m = o.material as THREE.Material & { map?: THREE.Texture | null }; if (m.userData.own) { m.map?.dispose(); m.dispose(); } } });
  }
}

/** Runs what is due, once: `at(t, 3.2, () => …)` inside a `step`, by the clock of the play. */
export class Once { private done = new Set<number>(); constructor(private n = 0) {} at(t: number, s: number, f: () => void) { if (t < s || this.done.has(s)) return; this.done.add(s); this.n++; f(); } }

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k, clamp = (v: number, a: number, b: number) => min(b, max(a, v)), sat = (v: number) => clamp(v, 0, 1);
/** 0 before a, 1 after b, smooth between. */
export const ease = (t: number, a: number, b: number) => { const k = sat((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Places by time: [second, place], a smooth way through them that stands still where two are the same. */
export function track(keys: readonly (readonly [number, number])[], t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const a = keys[i - 1], b = keys[i], p = keys[i - 2], q = keys[i + 1], l = b[0] - a[0], u = (t - a[0]) / l, d = b[1] - a[1], s = d / l;
    // Speeds at both ends: between its neighbours, never past them, and none where something rests.
    const v = (x: number, y: number) => (x * y <= 0 ? 0 : (2 * x * y) / (x + y)), m = (p ? v((a[1] - p[1]) / (a[0] - p[0]), s) : s) * l, n = (q ? v(s, (q[1] - b[1]) / (q[0] - b[0])) : s) * l;
    return a[1] + u * (m + u * (3 * d - 2 * m - n + u * (m + n - 2 * d)));
  }
  return keys[keys.length - 1][1];
}
export { abs, atan2, cos, hypot, max, min, PI, sin };
