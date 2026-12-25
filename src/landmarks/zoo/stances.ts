import type { Bearing, FowlBones } from '../../anim/fowl';
import { bearing, type FowlAct } from '../../anim/poise';
import type { Manner, Stance } from '../../anim/quad';
import type { Skeleton } from '../../anim/skeleton';
import { sat, smooth } from '../../anim/steps';

/** How an animal is built to move. */
export type Way = 'grazer' | 'prowler' | 'ape' | 'hopper' | 'strider' | 'waddler' | 'swan' | 'seal';
export type Act = 'stand' | 'graze' | 'browse' | 'lie' | 'sleep' | 'sit' | 'one' | 'preen' | 'swim' | 'float' | 'haul' | 'chew' | /** asleep flat on one side */ 'side' | /** asleep in a ring */ 'curl';

/** A neck so short and thick that the whole front goes down with the head: rhinos and pigs. */
const stout = (k: Skeleton) => k.thick!.reduce((s, t) => s + t, 0) / k.thick!.length > 0.42 * k.long;
/** Jaws at work for a while, then a swallow. */
const munch = (t: number, rate: number, pause: number) => (0.5 + 0.5 * Math.sin(t * rate)) * sat(Math.sin(t * pause) * 4 + 3);
/** The posture that goes with an activity, for everything on four legs, `t` seconds into it. */
export function stance(way: Way, act: Act, k: Skeleton, t = 0, sits: Manner['sits'] = 'dog', hand: 1 | -1 = 1): Partial<Stance> {
  const tall = k.hip[1] > 1.6;
  if (act === 'side') return { hip: 1, sho: 1, tf: 1, th: 1, flat: hand };
  if (act === 'curl') return { hip: 1, sho: 1, tf: 1, th: 1, roll: -0.22 * hand, ring: hand, dip: 1, mouth: 0.06, head: -0.12, nyaw: 1.25 * hand, hyaw: 0.55 * hand, tail: -0.1, tyaw: -0.9 * hand };
  switch (way) {
    case 'grazer':
      // The muzzle wanders over the grass and tears off a bite now and then.
      if (act === 'graze') { const tug = Math.max(0, Math.sin(t * 2.3)) ** 3; return { dip: 1, mouth: 0.045 + 0.035 * tug, head: (stout(k) ? -0.8 : -0.42) + 0.07 * tug, nyaw: 0.24 * Math.sin(t * 0.31) + 0.08 * Math.sin(t * 0.93), jaw: 0.02 + 0.05 * munch(t, 8, 0.7), ...(tall ? { wide: 3.4, ff: 0.3 } : {}) }; }
      if (act === 'browse') return { neck: 0.10 + 0.05 * Math.sin(t * 0.6), head: 0.2 + 0.1 * Math.sin(t * 1.1), nyaw: 0.3 * Math.sin(t * 0.27), jaw: 0.02 + 0.07 * munch(t, 7, 0.5) };
      if (act === 'lie' || act === 'chew') return { hip: 1, sho: 1, tf: 1, th: 1, roll: 0.06, neck: 0.05, jaw: act === 'chew' ? 0.01 + 0.07 * munch(t, 6, 0.16) : 0 };
      if (act === 'sleep' && tall) return { hip: 1, sho: 1, tf: 1, th: 1, neck: -0.05, head: -0.45, nyaw: 0.2 };
      if (act === 'sleep') return { hip: 1, sho: 1, tf: 1, th: 1, roll: 0.1, dip: 1, mouth: 0.04, head: -0.25, nyaw: 0.35 };
      return {};
    case 'prowler':
      if (act === 'graze') return { dip: 1, mouth: 0.05 + 0.02 * Math.sin(t * 5.3), head: -0.7, nyaw: 0.38 * Math.sin(t * 0.8), sho: 0.2 }; // nose along the ground
      if (act === 'sit' && sits === 'up') return { hip: 0.75, seat: 1, up: 1, pitch: 0.95, bx: -0.12, neck: -0.55, head: 0.02, hr: 1, hl: 1, hx: 0.24, hy: -0.60, hz: -0.02 };
      if (act === 'sit') return { hip: 0.75, seat: 1, th: 1, sho: 0.04, bx: -0.12, neck: sits === 'low' ? -0.05 : 0.45, head: 0, tail: 0.35 };
      if (act === 'lie') return { hip: 1, sho: 0.8, tf: 1, th: 1, roll: 0.08, neck: 0.12, tail: 0.15 };
      if (act === 'sleep') return { hip: 1, sho: 1, tf: 1, th: 1, roll: 0.16, dip: 1, mouth: 0.05, head: -0.1, nyaw: 0.4, tail: 0.15 };
      return {};
    case 'ape': {
      const sit: Partial<Stance> = { hip: 0.75, seat: 1, up: 1, pitch: 0.78, bx: -0.12, neck: -0.38, head: 0.02, hr: 1, hl: 1, hx: 0.20, hy: -0.76, hz: -0.05 }; // hands on its knees
      if (act === 'sit') { const s = smooth(0.80, 0.84, (t * 0.045) % 1) * (1 - smooth(0.96, 1, (t * 0.045) % 1)); return { ...sit, hx: 0.20 + 0.10 * s + 0.03 * s * Math.sin(t * 21), hy: -0.76 + 0.36 * s + 0.05 * s * Math.sin(t * 21), hz: -0.05 + 0.42 * s, lx: -0.10 * s, ly: -0.36 * s, lz: -0.42 * s, head: 0.02 - 0.2 * s }; } // and a scratch from time to time
      // One hand brings food to the mouth, some bites, and down again for more.
      if (act === 'chew') { const u = (t / 5.2) % 1, up = smooth(0.02, 0.15, u) * (1 - smooth(0.44, 0.58, u)), pick = smooth(0.60, 0.68, u) * (1 - smooth(0.90, 1, u)); return { ...sit, mr: up, hx: 0.20 + 0.16 * pick, hy: -0.76 - 0.10 * pick + 0.02 * pick * Math.sin(t * 11), hz: -0.05 + 0.10 * pick, lx: -0.16 * pick, ly: 0.10 * pick, lz: -0.10 * pick, neck: -0.38 - 0.10 * pick, head: 0.02 - 0.35 * pick + 0.05 * up, jaw: 0.02 + 0.12 * munch(t, 13, 1.2) * (1 - pick) }; }
      if (act === 'graze') return { neck: -0.35, head: -0.35 };
      if (act === 'lie' || act === 'sleep') return { hip: 1, sho: 0.95, tf: 1, th: 1, roll: 0.1, neck: act === 'sleep' ? -0.6 : -0.05, nyaw: act === 'sleep' ? 0.5 : 0 };
      return {};
    }
    case 'hopper':
      if (act === 'graze') { const tug = Math.max(0, Math.sin(t * 2.6)) ** 3; return { hip: 0.32, sho: 0.82, ff: -0.35, tail: -0.4, dip: 1, mouth: 0.05 + 0.04 * tug, head: -0.5, nyaw: 0.22 * Math.sin(t * 0.4), jaw: 0.02 + 0.06 * munch(t, 9, 0.8) }; }
      if (act === 'lie' || act === 'sleep') return { hip: 1, th: 1, roll: 0.35, pitch: act === 'sleep' ? -0.35 : -0.15, neck: act === 'sleep' ? -0.4 : 0.35, head: 0, hr: 1, hl: 1, hx: 0.42, hy: -0.24, hz: 0.1 };
      return { hr: 1, hl: 1, hx: 0.34, hy: -0.30, hz: 0.10, ...(act === 'sit' ? { pitch: 0.12 } : {}) };
    default: return {};
  }
}
/** What a hopping animal holds while it goes: on all fours and its tail when it is slow, hands to the chest in a hop. */
export const going = (way: Way, fast: boolean): Partial<Stance> => (way !== 'hopper' ? {} : fast ? { hr: 1, hl: 1, hx: 0.36, hy: -0.22, hz: 0.10, pitch: -0.30, neck: 0.1, fh: -0.45 } : { hip: 0.30, sho: 0.78, ff: -0.35, tail: -0.4, neck: 0.35, head: 0.05 });
/** What birds do is described in anim/poise.ts under names of its own. */
export function birdAct(way: Way, act: Act, kind: string): FowlAct {
  if (act === 'graze') return way === 'swan' ? 'dabble' : kind === 'flamingo' ? 'filter' : 'peck';
  return act === 'preen' || act === 'sleep' || act === 'one' ? act : 'stand';
}
/** What a bird of the zoo holds at a moment of that. Two of them sleep in a way of their own: a penguin on its feet with the bill on its breast, an ostrich on the ground with its neck up. */
export function perch(act: FowlAct, kind: string, t: number, k: FowlBones, side: number, afloat: boolean): Partial<Bearing> {
  if (act === 'sleep' && kind === 'penguin') return { hx: 0.03, hy: -0.10 + 0.01 * Math.sin(t * 0.9), pitch: -0.42 };
  if (act === 'sleep' && kind === 'ostrich') return { sit: 0.95, hx: 0.05, hy: -0.28 + 0.02 * Math.sin(t * 0.9), pitch: -0.2 };
  return bearing(act, t + side, k, side, kind !== 'chicken', afloat, kind === 'flamingo');
}
