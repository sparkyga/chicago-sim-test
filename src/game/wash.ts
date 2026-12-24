import type { Object3D } from 'three';
import { audio } from '../core/audio';
import type { Fx } from '../render/fx';
import { U } from '../render/materials';
import { Spray, type Sheet } from '../render/spray';
import { Wake } from '../render/wake';
import type { World } from '../world/world';
import { swell } from './race/bumps';
import type { Vehicle } from './vehicles';

const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt), clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** How far behind its middle a hull ends, in metres. */
const END: Record<string, number> = { boat: 2.72, jetski: 1.42, swan: 1.9 };

/** What a boat does to the water, and what that looks and sounds like: the wake, sheets of spray at the sides, a plume behind, slaps, and the whip. */
export class Wash {
  private wake = new Wake(); private spray = new Spray();
  /** How much water the right and the left side throw, how much is stirred behind, and what a landing adds for a moment. */
  private side = [0, 0]; private stir = 0; private flare = 0;
  private had = 0; private drop = 0; private hush = 0; private peek = 0; private lid = 0;
  /** Under a bridge, 0 to 1: the engine comes back from the deck. */
  roof = 0;

  constructor(scene: Object3D, private world: World, private fx: Fx) { scene.add(this.wake.mesh, this.spray.mesh); }

  /** Once a frame, with the boat somebody is driving, or null. */
  update(dt: number, v: Vehicle | null) {
    const H = v?.hull;
    this.hush -= dt;
    U.uAfloat.value = v?.def.id === 'boat' ? 1 : 0;
    if (U.uAfloat.value) { const R = v!.model.root; R.updateMatrixWorld(); U.uHull.value.copy(R.matrixWorld).invert(); }
    if (!v || !H) { this.wake.update(dt); this.spray.update(dt); this.had = this.flare = this.roof = 0; this.side.fill(0); return; }
    if ((this.peek -= dt) < 0) { this.peek = 0.1; this.lid = this.world.ceiling(v.x, v.z, v.y + 1.5) < v.y + 14 ? 1 : 0; }
    this.roof += (this.lid - this.roof) * ease(9, dt);
    const d = v.def, F = H.feel, s = Math.abs(v.speed), go = Math.hypot(v.vx, v.vz), y = this.world.surface(v.x, v.z).y + 0.045, over = swell(H.over, v.x, v.z, H.t), bow = Math.max(...d.off), stern = Math.min(...d.off), small = d.id === 'swan' ? 0.6 : 1;
    // ---- behind it
    const k = (this.stir += ((v.grounded ? clamp((go - 1) / 13, 0, 1) * small : 0.15) - this.stir) * ease(7, dt)), end = END[d.id] ?? d.r * 1.5 - stern, [bx, bz] = v.forward(v.speed < -0.05 ? end : -end);
    this.wake.update(dt, bx, y, bz, go > 2 ? Math.atan2(-v.vx, -v.vz) : v.yaw, d.r * (0.55 + 0.25 * k), go > 1 ? 0.12 + 0.88 * k : 0);
    // ---- at its sides: the one it slides toward throws the most, and more again while the hull is loaded
    const big = Math.min(1, go / 15) * small, lean = Math.min(1, Math.abs(H.w) / F.turn) * Math.min(1, go / 9), out = H.w > 0 ? 1 : -1, up = clamp((s - F.hump) / 5, 0, 1), sheets: Sheet[] = [];
    this.flare = Math.max(this.flare * Math.exp(-5 * dt), v.grounded ? H.slap * 0.8 : 0);
    for (const [i, q] of [1, -1].entries()) {
      const want = big * (0.44 - (q === out ? 0 : 0.25 * lean)) + Math.max(0, q * H.slide) * 0.1 * small + (q === out ? 0.5 * H.load : 0), f = (this.side[i] += (want - this.side[i]) * ease(10, dt)) + this.flare;
      if (go < 1.5 || f < 0.05) continue;
      sheets.push({ x0: stern * 0.7, r0: q * d.r * 0.9, x1: bow * (0.7 - 0.55 * up), r1: q * d.r * 0.8, out0: q * (2.2 + 4.2 * f), out1: q * (0.6 + 2.3 * f), up: 1.3 + 3.9 * f, low: 0.2, life: 0.38 + 0.36 * Math.min(1.4, f), k: f });
    }
    // Behind a jet or an outboard at speed: a plume, higher while it whips out of a turn.
    const p = big * (d.id === 'jetski' ? 0.8 : 0.3) + H.whip * 0.9;
    if (go > 7 && p > 0.3) sheets.push({ x0: -end, r0: -d.r * 0.25, x1: -end, r1: d.r * 0.25, out0: -0.8, out1: 0.8, up: 1.5 + 2.6 * p, low: 0.85, life: 0.4 + 0.22 * p, k: 0.3 + 0.7 * p });
    this.spray.update(dt, sheets, v.x, y + over - 0.03, v.z, v.yaw, v.vx, v.vz, H.w, v.grounded ? 0 : H.air);
    // ---- single drops off the top of the sheets
    if ((this.drop -= dt) < 0 && v.grounded && go > 4) {
      this.drop = 0.035;
      for (const [i, q] of [1, -1].entries()) {
        const f = this.side[i] + this.flare;
        if (Math.random() > f * 1.3) continue;
        const [px, pz] = v.forward(bow * 0.4 + (stern - bow) * Math.random(), q * d.r * (1 + 0.4 * Math.random())), o = q * (1.4 + 3.4 * f * (0.6 + 0.6 * Math.random())), c = Math.cos(v.yaw), n = Math.sin(v.yaw);
        this.fx.add(px, y + over + 0.1, pz, c * o + v.vx * 0.42, 1 + 3 * f * (0.7 + 0.5 * Math.random()), -n * o + v.vz * 0.42, 0.5 + 0.2 * f, 0.035 + 0.05 * Math.random(), 0xf8fcfe, 0.85, 0, 9.5);
      }
    }
    // ---- to the ear: small waves pat, big ones slap
    if (H.slap > 0.08 && this.hush < 0) { this.hush = 0.09; if (H.slap > 0.45) { audio.play('splash', Math.min(0.6, 0.12 + H.slap * 0.5)); audio.hiss(170, 0.7, 0.32 * H.slap, 0.16, 0, 0.004, 'lowpass', 70); } else audio.hiss(420 + Math.random() * 240, 0.6, 0.03 + 0.16 * H.slap, 0.13, 0, 0.012, 'lowpass', 160); }
    H.slap = 0;
    if (H.whip > this.had + 0.05) audio.hiss(620, 0.12 + 0.16 * H.whip, 0.5 + 0.3 * H.whip, 0.6, 0, 0.03, 'bandpass', 1900);
    this.had = H.whip;
  }
}
