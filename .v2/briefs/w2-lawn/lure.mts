/** A lure that is cast and brought back: one button, a shadow that follows. Rules only, no graphics.
 *  Held: line comes in and the lure rises. Let go: it sinks. Somebody may follow. What they like, one sees by how close they come. */
export type Taste = 'steady' | 'stop' | 'twitch';
/** By the way a kind fights (kinds.ts): salmon, trout and drum steady; bass stop and go; pike, muskie and walleye twitches. */
export const LIKES: Record<string, Taste> = { salmon: 'steady', haul: 'steady', bass: 'stop', sulk: 'stop', burst: 'twitch' };
export const LURE = {
  reel: 1.9, rise: 0.8, sink: 0.55, deep: 3.2,
  comes: 0.16, sign: 0.36, start: 0.32,             // chance of a follower on a cast, more when the lure passes a ring or a shadow, interest it begins with
  steady: [0.34, 0.30], stop: [0.30, 0.15, 0.35], twitch: [0.15, 0.13], // gains and losses, see step()
  hit: 0.7, edge: 0.45,                             // seconds to hold when it strikes; chance of a last strike at one's feet for a figure eight
};
export class Swim {
  d: number; z = 0.2; t = 0; run = 0; rest = 0; f = 0; who: Taste | null = null; at = 0; hit = -1; over: '' | 'hook' | 'miss' | 'gone' | 'home' = '';
  constructor(from: number, private rnd: () => number, near: boolean, taste: () => Taste) { this.d = from; if (rnd() < LURE.comes + (near ? LURE.sign : 0)) { this.who = taste(); this.at = 0.8 + 2.4 * rnd(); this.f = LURE.start; } }
  /** Metres between the shadow and the lure. */
  get gap() { return 0.35 + 2.8 * (1 - this.f); }
  step(dt: number, hold: boolean) {
    if (this.over) return; this.t += dt;
    if (this.hit >= 0) { this.hit += dt; if (hold) this.over = 'hook'; else if (this.hit > LURE.hit) this.over = 'miss'; return; }
    const was = this.run > 0;
    if (hold) { this.d -= LURE.reel * dt; this.z = Math.max(0.2, this.z - LURE.rise * dt); } else this.z = Math.min(LURE.deep, this.z + LURE.sink * dt);
    if (this.who && this.t > this.at) {
      const w = this.who, S = LURE.steady, P = LURE.stop, W = LURE.twitch;
      if (w === 'steady') this.f += (hold ? (this.run > 0.4 ? S[0] : 0) : -S[1]) * dt;
      if (w === 'stop') { if (hold && !was && this.rest > 0.35 && this.rest < 1.15 && this.ran > 0.6) this.f += P[0]; if (hold && this.run > 2.2) this.f -= P[1] * dt; if (!hold && this.rest > 1.3) this.f -= P[2] * dt; }
      if (w === 'twitch') { if (!hold && was && this.run < 0.34 && this.before > 0.12 && this.before < 0.8) this.f += W[0]; this.f -= W[1] * dt; }
      if (this.f <= 0) { this.over = 'gone'; return; }
      if (this.f >= 1) { this.hit = 0; return; }
    }
    if (hold) { if (!was) { this.before = this.rest; this.rest = 0; } this.run += dt; } else { if (was) { this.ran = this.run; this.run = 0; } this.rest += dt; }
    if (this.d < 2.6) this.over = 'home';
  }
  private ran = 0; private before = 9;
}
