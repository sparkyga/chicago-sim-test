import { launch, MPH, type Ball } from '../../baseball/flight';
import { AIM, fieldY, fromHome } from '../plan';

/** Pitches, and what a swing makes of them. Only numbers in here. Places are given from the back tip of home plate:
 *  `f` metres toward centre field, `r` metres to the right of that line, `y` metres above the field. */
export type Kind = 'fastball' | 'changeup' | 'curveball';
export interface Pitch {
  kind: Kind;
  /** Seconds from the hand to the place where it is hit. */
  time: number;
  /** Where it comes over the plate. */
  y: number; r: number;
}
export const NAMES: Record<Kind, string> = { fastball: 'Fastball', changeup: 'Change-up', curveball: 'Curveball' };

/** The hand that lets it go, and how far in front of the tip of the plate the bat meets it. */
export const HAND = { f: 17, r: -0.42, y: 2 }, MEET = 0.75;
/** Fall in m/s² with the spin counted in, and how far the way bends to the side. The slow ones come in a high arc. */
const PATH: Record<Kind, { fall: number; bend: number; time: number; slow: number }> = {
  fastball: { fall: 5.5, bend: 0, time: 0.66, slow: 0 }, changeup: { fall: 9.4, bend: 0.05, time: 0.85, slow: 3 }, curveball: { fall: 13.4, bend: -0.24, time: 0.97, slow: 4.5 },
};
const D = Math.PI / 180, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Roughly a bell curve from -1 to 1. */
const bell = (rnd: () => number) => (rnd() + rnd() + rnd()) / 1.5 - 1;

/** `easy` is one down the middle, a little slower. */
export function pitch(kind: Kind, rnd: () => number, easy = false): Pitch {
  if (easy) return { kind, time: PATH[kind].time * 1.16, y: 0.86 + 0.04 * bell(rnd), r: 0.03 * bell(rnd) };
  return { kind, time: PATH[kind].time * (1 + 0.05 * bell(rnd)), y: 0.85 + 0.3 * bell(rnd), r: 0.2 * bell(rnd) };
}
/** Ten pitches: straight ones first, then a mix without a pattern. A round never starts with a trick. */
export function round(rnd: () => number, first: boolean): Pitch[] {
  const bag: Kind[] = first ? ['fastball', 'changeup', 'fastball', 'curveball', 'fastball', 'changeup', 'fastball'] : ['fastball', 'fastball', 'fastball', 'fastball', 'changeup', 'changeup', 'changeup', 'curveball', 'curveball'];
  if (!first) for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  return [...Array.from({ length: 10 - bag.length }, () => pitch('fastball', rnd, true)), ...bag.map((k) => pitch(k, rnd))];
}

/** Where a pitch is `t` seconds after it left the hand, written into `out` as f, y, r. It flies on past the plate. */
export function along(p: Pitch, t: number, out: [number, number, number]) {
  const q = PATH[p.kind], u = t / p.time, up = (p.y - HAND.y + 0.5 * q.fall * p.time * p.time) / p.time;
  out[0] = HAND.f + (MEET - HAND.f) * u;
  out[1] = HAND.y + up * t - 0.5 * q.fall * t * t;
  out[2] = HAND.r + (p.r - HAND.r) * u + q.bend * 4 * u * (1 - u);
  return out;
}

/** Where the batter wants to send it: launch angle, and a little to the left or right. */
export interface Aim { up: number; side: number }
export const LOFT = { low: -9 * D, high: 42 * D, start: 24 * D, side: 9 * D };
/** What the angle of a hit is called. */
export const nameOf = (up: number) => (up < 8 * D ? 'Ground ball' : up < 20 * D ? 'Line drive' : up < 38 * D ? 'Fly ball' : 'Pop-up');

/** Farther off than REACH and the bat meets nothing, farther than CLEAN only an edge of it. Within SWEET everything goes into the ball, and FADE later nothing extra. */
export const REACH = 0.135, CLEAN = 0.1, SWEET = 0.004, FADE = 0.014;
/** What to tell someone about a swing. Closer than RIGHT the ball is gone, nearly always. */
export const RIGHT = 0.007;
export const verdict = (late: number) => { const e = Math.abs(late); return e < RIGHT ? 'Right on it' : `${e < 0.022 ? 'A hair' : e < 0.045 ? 'A little' : e < 0.08 ? 'Too' : 'Way too'} ${late < 0 ? 'early' : 'late'}`; };
/** Exit speed in mph of an ordinary good swing. A perfect one adds more than a third. */
const POWER = 78, PERFECT = 0.37;
export interface Hit { v: number; up: number; side: number; spin: number; tilt: number }

/** A swing that comes `late` seconds after the right moment, or before it when negative. Null is a miss.
 *  The batter is right-handed: on time the ball goes to left centre, earlier down the line in left, later the other way.
 *  `help` is a little extra for someone who has waited long for a home run, as a share of the speed. */
export function contact(late: number, aim: Aim, p: Pitch, help: number, rnd: () => number): Hit | null {
  const e = Math.abs(late);
  if (e > REACH) return null;
  const thin = e > CLEAN ? (e - CLEAN) / (REACH - CLEAN) : 0;
  // Pulled balls stay fair a little longer than they should.
  const side = (-25 + (late < 0 ? 385 : 450) * late + 45 * p.r + 5 * bell(rnd) + 30 * thin * Math.sign(late)) * D + aim.side;
  // A high pitch is easier to lift, a low one stays low; a late bat is still under the ball.
  const up = aim.up + (33 * (p.y - 0.85) + 100 * late + 9 * bell(rnd) + 34 * thin * bell(rnd)) * D;
  const off = (up - 12 * D) / (72 * D), whole = Math.exp(-(((Math.max(0, e - SWEET) * 1.8) / FADE) ** 2)), good = (1 + PERFECT * whole - 40 * late * late) * Math.max(0.35, 1 - off * off) * (1 - 0.45 * thin);
  return { v: (POWER - PATH[p.kind].slow) * good * (1 + help + 0.09 * bell(rnd)) * MPH, up: clamp(up, -35 * D, 80 * D), side: clamp(side, -95 * D, 95 * D), spin: clamp(60 + 425 * up, -160, 330), tilt: clamp(side * 0.3, -0.35, 0.35) };
}

/** The ball as it leaves the bat. */
export function off(h: Hit, p: Pitch): Ball {
  const [x, z] = fromHome(MEET, p.r);
  return launch(x, fieldY(x, z) + p.y, z, AIM, h.v, h.up, h.side, h.spin, h.tilt);
}
