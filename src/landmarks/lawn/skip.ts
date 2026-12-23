/** A flat stone over water. No graphics here, so it can be played by tests.
 *  x metres out from the hand, y above the water. */
export interface Stone { x: number; y: number; vx: number; vy: number; /** Tilt of its face against the water, radians. */ tilt: number; /** How flat the stone is: 1 is ordinary. A flat one loses less at every skip. */ flat: number; hops: number; done: boolean; t: number }
export interface Shore { /** Height of the hand above the water. */ hand: number; /** 0 for a mirror, 1 for a rough lake. */ rough: number; /** Metres of open water from the hand. */ reach: number }

const G = 9.81, BEST = 0.30;
export const STEP = 1 / 240;
/** Speed for a strength from 0 to 1. */
export const speed = (s: number) => 6 + 13.5 * s;
/** Lean of the throw from 0 (flat) to 1 (steep): tilt of the stone and direction it leaves in. */
const tiltOf = (lean: number) => 0.06 + 0.62 * lean;
export const riseOf = (lean: number) => -0.10 + 0.34 * lean;

const gauss = (rnd: () => number) => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
/** No two stones are the same. How flat the next one is, from about 0.6 to 1.7. */
export const pick = (rnd: () => number = Math.random) => Math.min(1.7, Math.max(0.6, Math.exp(0.2 * gauss(rnd))));

export function fling(strength: number, lean: number, shore: Shore, rnd: () => number = Math.random, flat = pick(rnd)): Stone {
  const g = gauss(rnd), v = speed(strength), up = riseOf(lean);
  // An all-out throw wobbles.
  return { x: 0, y: shore.hand, vx: v * Math.cos(up), vy: v * Math.sin(up), tilt: tiltOf(lean) + g * (0.015 + 0.075 * Math.max(0, strength - 0.86) / 0.14), flat, hops: 0, done: false, t: 0 };
}

/** One step. Returns 'hop' when it leaves the water again, 'plop' when it goes under. */
export function step(s: Stone, shore: Shore, rnd: () => number = Math.random): '' | 'hop' | 'plop' {
  if (s.done) return '';
  s.t += STEP;
  s.vy -= G * STEP; s.vx *= 1 - 0.018 * STEP * s.vx * 0.1;
  s.x += s.vx * STEP; s.y += s.vy * STEP;
  if (s.y > 0 || s.vy > 0) return '';
  s.y = 0;
  if (s.x > shore.reach) { s.done = true; return 'plop'; }
  const wave = gauss(rnd) * shore.rough * 0.22;
  // Coming in steeply, or with the face too flat or too upright, costs speed. A face below the wave digs in.
  const dive = Math.atan2(-s.vy, s.vx), off = s.tilt - wave * 0.8 - BEST, q = Math.exp(-((off / 0.15) ** 2)), need = 3.6 / Math.max(0.1, q) + 17 * dive * dive;
  if (s.tilt - wave < 0.03 || dive > 0.95 || s.vx < need) { s.done = true; return 'plop'; }
  const loss = 17 / s.flat + 52 * (1 - q) + 62 * dive + 85 * shore.rough * rnd(), v2 = s.vx * s.vx - loss;
  if (v2 < 9) { s.done = true; return 'plop'; }
  s.vx = Math.sqrt(v2);
  s.vy = Math.max(0.55, Math.min(2.6, -s.vy * (0.42 + 0.25 * q))) * (0.9 + 0.2 * rnd()) * (0.55 + 0.45 * Math.min(1, s.vx / 12));
  // It slowly loses its spin and starts to tip.
  s.tilt += (rnd() - 0.42) * 0.05;
  s.hops++;
  return 'hop';
}

export function throwIt(strength: number, lean: number, shore: Shore, rnd: () => number = Math.random) { const s = fling(strength, lean, shore, rnd); for (let k = 0; k < 20 / STEP && !s.done; k++) step(s, shore, rnd); return s; }
