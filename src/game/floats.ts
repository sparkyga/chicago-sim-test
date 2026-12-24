import type { Object3D } from 'three';
import type { Fx } from '../render/fx';
import { Spray, type Sheet } from '../render/spray';
import { Wake } from '../render/wake';
import type { Vehicle } from './vehicles';

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), HALF = 1.16;

/** What the two floats of the seaplane do to the water: sheets on both sides of each, highest while it still has to climb onto its own bow wave,
 *  low and far back once it runs on top, a plume behind each float, and a burst where it touches down. */
export class Floats {
  private spray = new Spray(6); private wakes = [new Wake(), new Wake()];
  private flare = 0; private dry = 9; private drop = 0; private yaw = 0; private turn = 0; private y = 0; private on = false;

  constructor(private scene: Object3D, private fx: Fx) {}

  /** It has come down on the water: 0.2 is gentle, 1 is a splash. */
  hit(n: number) { this.flare = Math.max(this.flare, n); this.dry = 0; }

  /** Once a frame. `y` is the water below it, `wet` whether the floats are in it, `low` from 0 to 1 how much of it the wing tips lift off on a low pass. */
  update(dt: number, v: Vehicle, y: number, wet: boolean, low = 0) {
    this.on = true;
    const s = Math.abs(v.flight!.v), rate = dt ? Math.atan2(Math.sin(v.yaw - this.yaw), Math.cos(v.yaw - this.yaw)) / dt : 0;
    this.yaw = v.yaw; this.turn += (clamp(rate, -2, 2) - this.turn) * (1 - Math.exp(-8 * dt));
    this.dry = wet ? 0 : this.dry + dt; if (wet || this.dry < 0.05) this.y = y;
    this.flare *= Math.exp(-3.4 * dt);
    const stir = wet ? clamp((s - 1) / 14, 0, 1) : 0;
    this.wakes.forEach((w, i) => { if (!stir) { w.update(dt); return; } if (!w.mesh.parent) this.scene.add(w.mesh); const [x, z] = v.forward(-1.9, i ? -HALF : HALF); w.update(dt, x, y + 0.045, z, v.yaw, 0.3 + 0.2 * stir, 0.1 + 0.8 * stir); });
    if (low > 0.03 && this.dry > 0.6) {
      if (!this.spray.mesh.parent) this.scene.add(this.spray.mesh);
      this.spray.update(dt, [1, -1].map((e) => ({ x0: -2.4, r0: e * 2.9, x1: -1.6, r1: e * 4.1, out0: e * 3.2, out1: e * 1.7, up: 0.8 + 1.9 * low, low: 0.35, life: 0.72, k: 0.08 + 0.36 * low, soft: true })), v.x, y + 0.02, v.z, v.yaw, v.vx, v.vz, this.turn, 0);
      return;
    }
    if (this.dry > 1.1 || (s < 2.2 && this.flare < 0.1)) { this.spray.update(dt); return; }
    if (!this.spray.mesh.parent) this.scene.add(this.spray.mesh);
    const long = Math.min(1, 15 / Math.max(1, s)), big = clamp((s - 2) / 18, 0, 1), climb = Math.exp(-(((s - 11) / 6) ** 2)), run = clamp((s - 10) / 9, 0, 1), sheets: Sheet[] = [];
    for (const c of [HALF, -HALF]) {
      const load = 1 + 0.5 * Math.sign(c) * clamp((this.turn * s) / 9, -1, 1); // the outer float of a turn carries more
      for (const q of [1, -1]) {
        const f = ((0.14 + 0.42 * big + 0.8 * climb) * load + this.flare) * (q * c > 0 ? 1 : 0.66 - 0.4 * run);
        sheets.push({ x0: -0.7, r0: c + q * 0.24, x1: 2.1 - 1.7 * run, r1: c + q * 0.2, out0: q * (1.8 + 3.6 * f), out1: q * (0.5 + 1.9 * f), up: 1.3 + 3.4 * f, low: 0.24, life: (0.4 + 0.36 * Math.min(1.3, f)) * long, k: 0.25 + f });
      }
      const p = run * 0.9 + this.flare * 0.5;
      sheets.push({ x0: -1.1, r0: c - 0.2, x1: -1.1, r1: c + 0.2, out0: -0.7, out1: 0.7, up: 1.5 + 2.7 * p, low: 0.8, life: (0.4 + 0.26 * p) * Math.sqrt(long), k: p > 0.05 ? 0.5 + 0.8 * p : 0 });
    }
    this.spray.update(dt, sheets, v.x, this.y - 0.02, v.z, v.yaw, v.vx, v.vz, this.turn, this.dry);
    // Single drops off the top of the sheets.
    if (!wet || s < 4 || (this.drop -= dt) > 0) return;
    this.drop = 0.03;
    const f = 0.14 + 0.42 * big + 0.8 * climb + this.flare, r = Math.random;
    for (const c of [HALF, -HALF]) {
      if (r() > f * 1.4) continue;
      const q = r() < 0.6 ? Math.sign(c) : -Math.sign(c), o = q * (1 + 2.6 * f * (0.6 + 0.6 * r())), [x, z] = v.forward(1.2 - 1.6 * run - r(), c + q * 0.3);
      this.fx.add(x, y + 0.1, z, Math.cos(v.yaw) * o + v.vx * 0.5, 0.9 + 2.6 * f * (0.7 + 0.5 * r()), -Math.sin(v.yaw) * o + v.vz * 0.5, 0.45 + 0.2 * f, 0.035 + 0.05 * r(), 0xf8fcfe, 0.85, 0, 9.5);
    }
  }
  /** At the end of every frame, flown or not: what is left goes away when nobody flies any more. */
  rest(dt: number) { if (!this.on) { if (this.spray.mesh.visible) this.spray.update(dt); for (const w of this.wakes) if (w.mesh.visible) w.update(dt); } this.on = false; }
}
