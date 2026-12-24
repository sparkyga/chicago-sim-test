import { Sketch } from '../../../anim/modes';
import type { Game } from '../../../game/game';
import { seen } from '../../../game/seen';
import { type Person, WEAR } from '../../../render/people';
import type { Pose as At } from '../line';
import type { Station } from '../station';
import { Brolly } from './umbrella';

const { sin, cos, atan2, abs, hypot, max, min } = Math, ease = (t: number, a: number, b: number) => { const k = max(0, min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Metres ahead of the player's window: the train passes there about three seconds after it has begun to move. */
const AHEAD = 6.4;

/** Whoever has been playing. They stand on the platform at Belmont under a yellow umbrella, raise a hand once, and are gone. */
export class Friend {
  person: Person | null = null;
  private brolly: Brolly | null = null; private t = 0; private up = 0; private looked = 0; private from = -1; private S = new Sketch(); private at = { x: 0, y: 0, z: 0 };
  constructor(private g: Game) {}

  /** The doors have shut. `x`, `z` is the player in the frame of the car `q`, `way` the side they look to: 1 right. False where there is nothing to stand on. */
  come(st: Station, q: At, x: number, way: 1 | -1): boolean {
    this.go();
    const g = this.g, c = cos(q.a), s = sin(q.a), world = (u: number, w: number) => [q.x + u * c + w * s, q.z - u * s + w * c];
    // On the side they look to, or else on the other one: outside of the outer tracks there is nothing but air.
    for (const k of [way, -way]) for (let w = 2.9; w < 9.5; w += 0.3) for (const e of [0, 1.2, -1.2, 2.4, -2.4]) { // past a pillar or a bench
      const u = x + AHEAD + (w > 4 ? 1.5 : 0) + e, [X, Z] = world(u, w * k), l = st.local(X, Z), p = st.on(...l);
      if (!p) continue;
      const y = st.height(p, ...l); // far enough from every edge, off the stairs and out of the pillars
      if ([[0.9, 0], [-0.9, 0], [0, 0.45], [0, -0.45]].some(([a, b]) => !st.on(l[0] + a, l[1] + b)) || abs(g.world.floor(X, Z, y + 0.6).y - y) > 0.15 || g.world.collision.blocked(X, Z, y + 0.4, y + 1.6) || g.world.collision.resolve(X, Z, y + 0.3, y + 1.8, 0.5, 0.3).hx) continue;
      const [ex, ez] = world(x + AHEAD * 0.55, 0); // they look to where the player will be
      this.brolly = new Brolly(); const held = this.brolly.held(); held.name = 'window-umbrella';
      this.person = g.locals.extra({ x: X, y, z: Z, yaw: atan2(X - ex, Z - ez), mode: 'stand', phase: 0.3, scale: 1, folk: { skin: 0x9a6038, hair: 0x2a2220, top: 0x31465e, low: 0x2b2e33, accent: 0x31465e, wear: WEAR.coat | WEAR.longHair }, holds: [held, null], pose: () => this.pose() });
      this.at = { x: X, y, z: Z }; this.t = this.up = this.looked = 0; this.from = -1;
      return true;
    }
    return false;
  }
  private pose() {
    const S = this.S.rest(), k = this.up, w = 0.035 * sin(this.t * 5.5) * k;
    S.hand(0, 0.25, 1.16, 0.13).bar(0, 0.03, 1, 0.08); S.p.grip[0] = 0.95;
    S.hand(1, 0.05 + 0.20 * k, 0.865 + 0.80 * k, -0.265 - 0.12 * k + w); S.p.grip[1] = 0.27 * (1 - k) + 0.06 * k;
    if (k > 0.5) { S.palm(1, 1, 0.1, 0); S.tips(1, 0, 1, -0.1); }
    S.p.look = 0.05; return S.p;
  }

  /** `d` is how many metres the player still is from passing them; `eye` where the player is. Gives true once they have been seen and are gone. */
  update(dt: number, eye: { x: number; y: number; z: number }): boolean {
    const p = this.person, g = this.g, a = this.at; if (!p) return false;
    this.t += dt;
    const d = hypot(eye.x - a.x, eye.z - a.z), shows = seen(g, a.x, a.y + 1.5, a.z, 0.35);
    // One hand, for three seconds.
    const T = this.t; if (this.from < 0 && (T > 1.6 && d < 7.6 || T > 4)) this.from = T; const h = this.from < 0 ? -1 : T - this.from; this.up = ease(h, 0, 0.5) * (1 - ease(h, 3.1, 3.7));
    p.look = eye;
    if (shows && this.up > 0.4 && d < 16) this.looked += dt;
    if (T > 3.5 && !shows && d > 5 && (h > 3.7 || d > 14) || T > 14) { const was = this.looked; this.go(); return was > 0.5; }
    return false;
  }
  go() { if (this.person) this.g.locals.dismiss(this.person); this.person = null; this.brolly?.free(); this.brolly = null; }
}
