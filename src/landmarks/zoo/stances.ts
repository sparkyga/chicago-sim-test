import type { FowlAct } from '../../anim/poise';
import type { Skeleton } from '../../anim/skeleton';
import type { Stance } from '../../anim/quad';

/** How an animal is built to move. */
export type Way = 'grazer' | 'prowler' | 'ape' | 'hopper' | 'strider' | 'waddler' | 'swan' | 'seal';
export type Act = 'stand' | 'graze' | 'browse' | 'lie' | 'sleep' | 'sit' | 'one' | 'preen' | 'swim' | 'float' | 'haul' | 'chew';

/** Height of the hips above the ground, as a share of the way down, that leaves `y` hip heights of air. */
const sunk = (k: Skeleton, y: number) => (k.hip[1] - y * k.hip[1]) / (k.hip[1] - k.lie[0]);
/** The posture that goes with an activity, for everything on four legs. */
export function stance(way: Way, act: Act, k: Skeleton): Partial<Stance> {
  switch (way) {
    case 'grazer':
      if (act === 'graze') return { dip: 1, mouth: 0.05, head: -0.42, jaw: 0.03, ...(k.hip[1] > 1.6 ? { wide: 1.6, ff: 0.12 } : {}) };
      if (act === 'browse') return { neck: 0.12, head: 0.2, jaw: 0.05 };
      if (act === 'lie' || act === 'chew') return { hip: 1, sho: 1, tf: 1, th: 1, roll: 0.06, neck: 0.05 };
      if (act === 'sleep') return { hip: 1, sho: 1, tf: 1, th: 1, roll: 0.1, neck: -0.7, head: -0.15, nyaw: 1.7, hyaw: 0.5 };
      return {};
    case 'prowler':
      if (act === 'graze') return { dip: 1, mouth: 0.05, head: -0.7, sho: 0.2 };
      if (act === 'sit') return { hip: sunk(k, 0.36), th: 1, sho: 0.04, bx: -0.12, neck: 0.05, head: 0, tail: 0.35 };
      if (act === 'lie') return { hip: 1, sho: 0.8, tf: 1, th: 1, roll: 0.08, neck: 0.12, tail: 0.15 };
      if (act === 'sleep') return { hip: 1, sho: 1, tf: 1, th: 1, roll: 0.16, neck: -0.75, head: -0.1, nyaw: 0.5, tail: 0.15 };
      return {};
    case 'ape':
      if (act === 'sit') return { hip: sunk(k, 0.34), up: 1, pitch: 0.75, bx: -0.12, neck: -0.45, head: 0, hr: 1, hl: 1, hx: 0.50, hy: -0.52, hz: 0.10 };
      if (act === 'chew') return { hip: sunk(k, 0.34), up: 1, pitch: 0.8, bx: -0.12, neck: -0.5, head: -0.05, hr: 1, hx: 0.62, hy: 0.05, hz: 0.3 };
      if (act === 'graze') return { dip: 1, mouth: 0.4, head: -0.4 };
      if (act === 'lie' || act === 'sleep') return { hip: 1, sho: 0.95, tf: 1, th: 1, roll: 0.1, neck: act === 'sleep' ? -0.6 : -0.05, nyaw: act === 'sleep' ? 0.5 : 0 };
      return {};
    case 'hopper':
      if (act === 'graze') return { sho: 0.88, tail: -0.5, dip: 1, mouth: 0.05, head: -0.5, jaw: 0.04 };
      if (act === 'lie' || act === 'sleep') return { hip: 1, sho: act === 'sleep' ? 1 : 0.92, th: 1, tf: 1, roll: 0.35, neck: act === 'sleep' ? -0.4 : 0.35, head: 0 };
      return { hr: 1, hl: 1, hx: 0.34, hy: -0.30, hz: 0.10, ...(act === 'sit' ? { pitch: 0.12 } : {}) };
    default: return {};
  }
}
/** What a hopping animal holds while it goes: on all fours and its tail when it is slow, hands to the chest in a hop. */
export const going = (way: Way, fast: boolean): Partial<Stance> => (way !== 'hopper' ? {} : fast ? { hr: 1, hl: 1, hx: 0.36, hy: -0.22, hz: 0.10, pitch: -0.30, neck: 0.1 } : { sho: 0.88, tail: -0.5, neck: 0.35, head: 0.05 });
/** What birds do is described in anim/poise.ts under names of its own. */
export function birdAct(way: Way, act: Act, kind: string): FowlAct {
  if (act === 'graze') return way === 'swan' ? 'dabble' : kind === 'flamingo' ? 'filter' : 'peck';
  return act === 'preen' || act === 'sleep' || act === 'one' ? act : 'stand';
}
