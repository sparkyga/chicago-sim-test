/** A flat stone over water. No graphics here, so it can be played by tests.
 *  x metres out from the hand, y above the water.
 *
 *  Three things make a throw: how hard (hold), at which angle (lean), and the flick of the wrist as the arm comes through (a tap). A good flick keeps the stone level and saves speed
 *  at every hop, and at the end such a stone does not just go under: it patters on in a row of tiny hops. */
export interface Stone {
  x: number; y: number; vx: number; vy: number;
  /** Tilt of its face against the water, radians. */
  tilt: number;
  /** How flat the stone is: 1 is ordinary. A flat one loses less at every skip. */
  flat: number;
  /** How well it spins: 0.2 for no flick at all, 1 for a perfect one. */
  spin: number;
  hops: number; done: boolean; t: number;
  /** Tiny hops at the end: how many are left, how many there were, and time to the next one. */
  left: number; all: number; next: number;
  /** Got to the wall on the other side. */
  wall: boolean;
}
export interface Shore {
  /** Height of the hand above the water. */ hand: number;
  /** 0 for a mirror, 1 for a rough lake. */ rough: number;
  /** Metres of open water from the hand. */ reach: number;
  /** What it meets there: a wall that clicks and counts three, or just a bank. */ wall?: boolean;
  /** Ice instead of water: nothing goes under. */ ice?: boolean;
}

const G = 9.81;
/** The best tilt of a stone. */
export const BEST = 0.30;
export const STEP = 1 / 240;
/** Seconds until the arm is all the way back, and until the hand comes through after the button is let go. */
export const FULL = 0.9, WHIP = 0.2;
/** Share of the loss that a perfect flick saves, tiny hops at the end of such a throw at most, and what a wall counts. */
const SAVE = 0.55, PATTER = 14; export const CLICK = 3;
/** Speed for a strength from 0 to 1. */
export const speed = (s: number) => 6 + 13.5 * s;
export const strength = (held: number) => Math.min(1, Math.max(0, held / FULL));
/** Lean of the throw from 0 (flat) to 1 (steep): tilt of the stone and direction it leaves in. */
export const tiltOf = (lean: number) => 0.06 + 0.62 * lean;
export const riseOf = (lean: number) => -0.10 + 0.34 * lean;
/** How well it spins when the tap comes so many seconds off the moment. Null for no tap. */
export const spinOf = (off: number | null) => (off === null ? 0.2 : Math.max(0.2, Math.exp(-((off / 0.055) ** 2))));

const gauss = (rnd: () => number) => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
/** No two stones are the same. How flat the next one is, from about 0.6 to 1.7. */
export const pick = (rnd: () => number = Math.random) => Math.min(1.7, Math.max(0.6, Math.exp(0.2 * gauss(rnd))));

export function fling(power: number, lean: number, shore: Shore, rnd: () => number = Math.random, flat = pick(rnd), spin = spinOf(null)): Stone {
  const v = speed(power), up = riseOf(lean);
  // An all-out throw wobbles.
  return { x: 0, y: shore.hand, vx: v * Math.cos(up), vy: v * Math.sin(up), tilt: tiltOf(lean) + gauss(rnd) * (0.012 + 0.075 * Math.max(0, power - 0.9) / 0.1), flat, spin, hops: 0, done: false, t: 0, left: 0, all: 0, next: 0, wall: false };
}
/** Where a stone first touches the water, metres from the hand. */
export function touch(power: number, lean: number, hand: number) { const v = speed(power), up = riseOf(lean), u = v * Math.sin(up); return v * Math.cos(up) * ((u + Math.sqrt(u * u + 2 * G * hand)) / G); }

export type Event = '' | 'hop' | 'tick' | 'plop' | 'wall' | 'bank';
/** One step. 'hop' when it leaves the water again, 'tick' for one of the tiny hops at the end, 'plop' when it goes under. */
export function step(s: Stone, shore: Shore, rnd: () => number = Math.random): Event {
  if (s.done) return '';
  s.t += STEP;
  if (shore.ice) return slide(s, shore, rnd);
  if (s.left > 0) return patter(s, shore);
  s.vy -= G * STEP; s.vx *= 1 - 0.0018 * STEP * s.vx;
  s.x += s.vx * STEP; s.y += s.vy * STEP;
  if (s.x > shore.reach) {
    if (!shore.wall) { s.done = true; return 'bank'; }
    // It clicks, falls back a little and has its tiny hops on the way back.
    s.wall = true; s.x = shore.reach; const n = tiny(s, shore, rnd); s.hops += CLICK; s.left = s.all = n; s.next = 0.12; s.vx = -2.6; s.vy = 0; s.y = 0; if (!n) s.done = true;
    return 'wall';
  }
  if (s.y > 0 || s.vy > 0) return '';
  s.y = 0;
  const wave = gauss(rnd) * shore.rough * 0.22;
  // Coming in steeply, or with the face too flat or too upright, costs speed. A face below the wave digs in.
  const dive = Math.atan2(-s.vy, s.vx), q = Math.exp(-(((s.tilt - wave * 0.8 - BEST) / 0.15) ** 2)), need = 3.6 / Math.max(0.1, q) + 17 * dive * dive;
  if (s.tilt - wave < 0.03 || dive > 0.95 || s.vx < need) return last(s, shore, rnd);
  const v2 = s.vx * s.vx - ((17 / s.flat) * (1 - SAVE * s.spin) + 52 * (1 - q) + 62 * dive + 85 * shore.rough * rnd());
  if (v2 < 9) return last(s, shore, rnd);
  s.vx = Math.sqrt(v2);
  s.vy = Math.max(0.55, Math.min(2.6, -s.vy * (0.42 + 0.25 * q))) * (0.9 + 0.2 * rnd()) * (0.55 + 0.45 * Math.min(1, s.vx / 12));
  // It slowly loses its spin and starts to tip; one that was flicked well hardly does.
  s.tilt += (rnd() - 0.42) * 0.05 * (1.5 - 1.3 * s.spin);
  s.hops++;
  return 'hop';
}
/** How many tiny hops a stone has at the end: none without a good spin. */
const tiny = (s: Stone, shore: Shore, rnd: () => number) => (s.hops > 3 && s.spin > 0.45 ? Math.floor(((PATTER * (s.spin - 0.45)) / 0.55) * Math.exp(-(((s.tilt - BEST) / 0.15) ** 2)) * (1 - shore.rough) * (0.75 + 0.5 * rnd()) * s.flat ** 0.5) : 0);
/** No more real hops. */
function last(s: Stone, shore: Shore, rnd: () => number): Event {
  const n = tiny(s, shore, rnd);
  if (n < 1) { s.done = true; return 'plop'; }
  s.left = s.all = n; s.next = 0; s.vx = Math.min(4.2, Math.max(2.4, s.vx * 0.6)); s.vy = 0; s.y = 0;
  return patter(s, shore);
}
function patter(s: Stone, shore: Shore): Event {
  const k = s.left / s.all, gap = 0.05 + 0.045 * k; // quicker and quicker
  s.x += s.vx * (0.35 + 0.65 * k) * STEP; s.next -= STEP;
  const u = Math.max(0, s.next / gap); s.y = 0.16 * k * u * (1 - u) * 0.6;
  if (s.x > shore.reach) { s.done = true; return 'bank'; }
  if (s.next > 0) return '';
  if (s.hops && s.left <= 0) { s.done = true; return 'plop'; }
  s.left--; s.hops++; s.next = gap;
  if (s.left <= 0) { s.left = 0; s.done = true; }
  return 'tick';
}
/** Over ice it goes on in flatter and flatter hops and then slides until it stops. Nobody counts. */
function slide(s: Stone, shore: Shore, rnd: () => number): Event {
  const lies = s.left < 0;
  if (!lies) { s.vy -= G * STEP; s.y += s.vy * STEP; }
  s.x += s.vx * STEP;
  if (s.x > shore.reach) { s.done = true; return 'bank'; }
  if (lies) { s.vx -= 1.7 * STEP; if (s.vx <= 0.15) { s.vx = 0; s.done = true; return 'plop'; } return ''; }
  if (s.y > 0 || s.vy > 0) return '';
  s.y = 0; s.hops++; s.vx *= 0.965 - 0.03 * rnd(); s.vy = -s.vy * (0.68 + 0.1 * rnd());
  if (s.vy < 0.34) { s.left = -1; s.vy = 0; s.vx *= 0.8; }
  return 'hop';
}

export function throwIt(power: number, lean: number, shore: Shore, rnd: () => number = Math.random, flat = pick(rnd), spin = 1) { const s = fling(power, lean, shore, rnd, flat, spin); for (let k = 0; k < 60 / STEP && !s.done; k++) step(s, shore, rnd); return s; }
