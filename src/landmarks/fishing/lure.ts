import { GOLDEN, type Fight, type Kind, type Rod } from './kinds';
import { deep, goldenChance, sizeOf, table, type Catch, type Env, type Past } from './odds';

/** A lure that is cast and brought back: one button, and a shadow that follows. Rules only, no graphics.
 *  Held: line comes in and the lure rises. Let go: it sinks. Somebody may follow. What they like shows in how close they come. */
export type Taste = 'steady' | 'stop' | 'twitch';
/** By the way a kind fights: salmon, trout and drum want it steady; bass, lake trout and burbot stop and go; pike, muskie and walleye short jerks. */
const LIKES: Partial<Record<Fight, Taste>> = { salmon: 'steady', haul: 'steady', bass: 'stop', sulk: 'stop', burst: 'twitch' };
const TASTES: Taste[] = ['steady', 'stop', 'twitch'];
/** What a kind wants from a lure, in words for the log. Empty for those that do not care for one. */
export const wants = (q: Kind) => (hunts(q) ? { steady: 'at an even pace', stop: 'with stops', twitch: 'in short jerks' }[LIKES[q.fight]!] : '');
/** Tuned with the players of tests/sim/angling.sim.mjs. */
export const LURE = {
  reel: 1.9, rise: 0.8, sink: 0.55, deep: 3.2,      // metres per second
  comes: 0.16, sign: 0.36, start: 0.32,             // chance of a follower on a cast, more when the lure passes a ring, weeds or a post; the interest it begins with
  steady: [0.34, 0.30], stop: [0.30, 0.15, 0.35], twitch: [0.15, 0.13], // gains and losses, see step()
  hit: 0.7, edge: 0.45,                             // seconds to hold when it strikes; chance of a last strike at one's feet, once around
  home: 2.6, around: 2.4,                           // metres from the feet where the lure turns, and seconds for once around
  usual: 17, rare: 0.8, share: 0.6, shy: 0.4, mild: 0.65, // the better the fish that are about, the seldomer somebody follows and the harder they are to please: see hunters()
};
/** Kinds that go after something that swims. */
export const hunts = (q: Kind) => !!LIKES[q.fight] && q.lb >= 1 && !q.turtle && q.id !== 'carp' && q.id !== 'catfish';
export interface Follower { what: Catch; taste: Taste; /** How easily it is pleased: 1 is a bass. */ keen: number }

/** This one, if it is the sort that goes after a lure. */
export const after = (c: Catch | null | undefined): Follower | null => (c?.kind && hunts(c.kind) && c.lb >= 1 ? { what: c, taste: LIKES[c.kind.fight]!, keen: keenOf(c.kind) } : null);
const keenOf = (q: Kind) => LURE.mild * Math.min(1, (LURE.usual / q.xp) ** LURE.shy);

/** Who goes after a lure here and now, with their shares, and how often that happens compared to a pond full of bass. */
export function hunters(e: Env, r: Rod, sign: number, dist: number): { l: [Kind, number][]; often: number } {
  const l = table(e, r, sign, deep(dist)).filter(([q]) => hunts(q)), sum = l.reduce((s, p) => s + p[1], 0), xp = l.reduce((s, p) => s + p[1] * p[0].xp, 0) / (sum || 1);
  return { l, often: l.length ? LURE.share * Math.min(1.1, (LURE.usual / xp) ** LURE.rare) : 0 };
}
/** Who comes after the lure. Everybody weighs a pound or more. In a derby they make up their minds faster. */
export function follower(l: [Kind, number][], rnd: () => number, sign: number, brisk = false): Follower {
  let u = rnd() * l.reduce((s, p) => s + p[1], 0), q = l[l.length - 1][0];
  for (const [k, w] of l) if ((u -= w) <= 0) { q = k; break; }
  let s = sizeOf(q, rnd, 0.3 * sign);
  for (let i = 0; i < 12 && s.lb < 1; i++) s = sizeOf(q, rnd, 0.3 * sign);
  return { what: { kind: q, junk: null, ...s }, taste: LIKES[q.fight]!, keen: brisk ? 1 : keenOf(q) };
}
/** The golden one. A cast with the lure takes half as long as one with the bobber, so it looks half as often. */
export const goldenOne = (e: Env, r: Rod, past: Past, rnd: () => number): Follower | null => (rnd() < goldenChance(e, r, past) * 0.5 ? { what: { kind: GOLDEN, junk: null, ...sizeOf(GOLDEN, rnd) }, taste: TASTES[Math.floor(rnd() * 3)], keen: 0.8 } : null);

/** One cast with a lure. */
export class Swim {
  /** Metres from the feet, and below the surface. */
  d: number; z = 0.2;
  t = 0;
  /** Seconds the line has been coming in without a break, and has been still. */
  run = 0; rest = 0;
  /** Interest of the follower, 0 it leaves to 1 it strikes. */
  f = 0;
  who: Follower | null = null;
  /** When it shows itself. */
  at = 0;
  /** Seconds since it struck, or -1. */
  hit = -1;
  over: '' | 'hook' | 'miss' | 'gone' | 'home' = '';
  private ran = 0; private before = 9;

  /** `chance` that somebody comes, and who. */
  constructor(from: number, rnd: () => number, chance: number, who: () => Follower | null, private home = LURE.home) {
    this.d = from;
    if (rnd() < chance) { this.who = who(); this.at = 0.8 + 2.4 * rnd(); this.f = LURE.start; }
  }
  /** Is somebody there to be seen? */
  get followed() { return !!this.who && this.t > this.at && this.over !== 'gone'; }
  /** Metres between the shadow and the lure: what it thinks of it. */
  get gap() { return 0.35 + 2.8 * (1 - Math.max(0, Math.min(1, this.f))); }

  step(dt: number, hold: boolean) {
    if (this.over) return;
    this.t += dt;
    if (this.hit >= 0) { this.hit += dt; if (hold) this.over = 'hook'; else if (this.hit > LURE.hit) this.over = 'miss'; return; }
    const was = this.run > 0;
    if (hold) { this.d -= LURE.reel * dt; this.z = Math.max(0.2, this.z - LURE.rise * dt); } else this.z = Math.min(LURE.deep, this.z + LURE.sink * dt);
    if (this.who && this.t > this.at) {
      const w = this.who.taste, g = this.who.keen, S = LURE.steady, P = LURE.stop, W = LURE.twitch;
      if (w === 'steady') this.f += (hold ? (this.run > 0.4 ? S[0] * g : 0) : -S[1]) * dt;
      if (w === 'stop') { if (hold && !was && this.rest > 0.35 && this.rest < 1.15 && this.ran > 0.6) this.f += P[0] * g; if (hold && this.run > 2.2) this.f -= P[1] * dt; if (!hold && this.rest > 1.3) this.f -= P[2] * dt; }
      if (w === 'twitch') { if (!hold && was && this.run < 0.34 && this.before > 0.12 && this.before < 0.8) this.f += W[0] * g; this.f -= W[1] * dt; }
      if (this.f <= 0) { this.over = 'gone'; return; }
      if (this.f >= 1) { this.hit = 0; return; }
    }
    if (hold) { if (!was) { this.before = this.rest; this.rest = 0; } this.run += dt; } else { if (was) { this.ran = this.run; this.run = 0; } this.rest += dt; }
    if (this.d < this.home) this.over = 'home';
  }
}
