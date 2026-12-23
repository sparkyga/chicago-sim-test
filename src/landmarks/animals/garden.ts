import { Band, type Draw, type Scene } from './band';
import { BUILDS, LOOKS } from './kinds';
import type { Land } from './land';
import { Bird, clamp, gain, heading, smooth, TAU, turnBy } from './moves';
import { B, PITCH, ROLL } from './skin';

interface One { b: Bird; a: number[]; t: number; beat: number; /** Seconds left to sit, or until the next rest when negative. */ rest: number; sink: number; ground: number; /** Height of the flower or hedge it sits on. */ sit: number; /** Scared: rises for a while. */ up: number; lift: number }

/** Monarchs over a flower bed: an idle, crooked way through the air, and now and then a rest with slow wings. `top` is the height of the flowers. */
export class Monarchs extends Band {
  private all: One[] = [];
  constructor(land: Land, x: number, z: number, n: number, private reach: number, private top: number, rnd: () => number) {
    super('monarch');
    this.x = x; this.z = z; this.y = land.ground(x, z);
    for (let i = 0; i < n; i++) { const b = new Bird(BUILDS.monarch, LOOKS.monarch, 1.3 + 0.25 * rnd()); this.all.push({ b, a: Array.from({ length: 8 }, () => rnd() * TAU), t: rnd() * 200, beat: 0, rest: -rnd() * 14, sink: 0, ground: this.y, sit: this.y + top, up: 0, lift: 0 }); this.step(this.all[i], land, 0.016); }
  }
  seen() { return this.all.map((o) => o.b); }

  private step(o: One, land: Land, dt: number) {
    const { a, b } = o, p = b.p, R = this.reach;
    if (o.rest > 0) { // wings up, wings down, in no hurry
      o.sink += (1 - o.sink) * gain(2.6, dt);
      if (o.sink > 0.9) { o.beat += dt; p[B.OPEN] += (0.5 + 0.5 * Math.sin(o.beat * 1.3 + a[0]) - p[B.OPEN]) * gain(5, dt); p[B.FLAP] -= p[B.FLAP] * gain(6, dt); p[PITCH] = p[ROLL] = 0; o.rest -= dt; if (o.rest <= 0) o.rest = -8 - Math.random() * 16; b.put(b.x, o.sit + 0.004, b.z); return; }
    } else { o.sink -= o.sink * gain(2, dt); o.rest += dt; if (o.rest > 0) o.rest = 3 + Math.random() * 6; }
    const go = 1 - 0.85 * smooth(0.2, 1, o.sink);
    o.t += dt * go * (1 + o.up); o.beat += dt * (9 + 3 * Math.sin(o.t * 2.1 + a[1]) + 8 * o.up); o.up = Math.max(0, o.up - dt * 0.4); o.lift += (o.up - o.lift) * gain(2.5, dt);
    const t = o.t, x = this.x + R * (0.62 * Math.sin(t * 0.23 + a[2]) + 0.30 * Math.sin(t * 0.61 + a[3]) + 0.06 * Math.sin(t * 2.7 + a[4])), z = this.z + R * (0.62 * Math.cos(t * 0.27 + a[5]) + 0.30 * Math.sin(t * 0.53 + a[6]) + 0.06 * Math.cos(t * 3.1 + a[7]));
    o.ground = land.ground(x, z);
    // Over the edge of a hedge or a wall it rises and sinks at its own pace.
    o.sit += clamp(Math.max(o.ground + this.top, land.ground(x, z, o.ground + 0.4)) - o.sit, -1.2 * dt, 2 * dt);
    const air = 0.55 + 0.35 * Math.sin(t * 0.7 + a[0]) + 0.13 * Math.sin(t * 4.3 + a[1]) + 1.2 * o.lift, y = o.sit + 0.05 + Math.max(0.05, air) * (1 - smooth(0, 0.9, o.sink)) - 0.045 * Math.sin(o.beat), dx = x - b.x, dz = z - b.z;
    if (Math.hypot(dx, dz) > 1e-4) p[3] += turnBy(p[3], heading(dx, dz)) * gain(5, dt);
    p[B.OPEN] += (1 - p[B.OPEN]) * gain(9, dt); p[B.FLAP] = 0.42 + 0.95 * Math.sin(o.beat); p[B.TIP] = 0.12 * Math.sin(o.beat - 0.8); p[PITCH] = 0.25; p[ROLL] = 0.2 * Math.sin(t * 1.3 + a[2]);
    b.put(x, y, z);
  }
  update(s: Scene) {
    this.shine(s);
    if (this.leaving && this.all.every((o) => s.land.unseen(o.b.x, o.b.y, o.b.z, 0.08))) { this.gone = true; return; }
    if (Math.hypot(s.x - this.x, s.z - this.z) > 60) return;
    for (const o of this.all) { if (!o.up && Math.hypot(s.x - o.b.x, s.y + 1 - o.b.y, s.z - o.b.z) < 1.1) { o.up = 1; o.rest = -6; } this.step(o, s.land, s.dt); }
  }
  draw(d: Draw) { for (const o of this.all) d.bird(o.b, 'monarch', o.ground, this.sun); }
}
