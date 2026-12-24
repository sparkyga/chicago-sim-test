import type { Fx } from '../render/fx';
import type { World } from '../world/world';

const FOAM = [0xf4f8f9, 0xe2ecef, 0xffffff];
/** Waves that break on walls and breakwaters when it blows: a few places around the eye are tried in every frame, and where open water ends at stone it goes up. */
export class Breakers {
  /** How many have gone up so far, for tests. */
  n = 0;
  private wait = 0;

  update(dt: number, W: World, fx: Fx, eye: { x: number; y: number; z: number }, wind: readonly [number, number], feet: number | undefined, ice: number) {
    const v = Math.hypot(...wind), high = Math.min(1, Math.max(feet === undefined ? 0 : (feet - 3) / 5, (v - 7) / 7)) * (1 - ice);
    if (high <= 0 || eye.y > 60 || (this.wait -= dt) > 0) return;
    this.wait = 0.05;
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * 6.2832, r = 6 + 84 * Math.sqrt(Math.random()), x = eye.x + Math.cos(a) * r, z = eye.z + Math.sin(a) * r;
      if (!W.chunkAt(x, z) || W.shore(x, z) > 2.2 || W.open(x, z) < 0.5) continue;
      const s = W.surface(x, z); if (!s.water || W.depth(x, z, s.cls) < 1.2) continue; // over sand they run out
      const k = high * (0.5 + 0.5 * Math.random()), y = s.y;
      fx.burst(x, y + 0.2, z, 5 + Math.round(9 * k), 1.3 + 1.2 * k, { life: 1.2 + 0.5 * k, size: 0.5 + 0.7 * k, color: FOAM, alpha: 0.5, grow: 0.7, fall: 8, up: 3.5 + 5 * k });
      fx.foam.add(x, y + 0.05, z, 1.4 + 1.6 * k, 3, 0.7, 0.8);
      this.n++; this.wait = 0.16 + 0.5 * Math.random() * (1.4 - high); return;
    }
  }
}
