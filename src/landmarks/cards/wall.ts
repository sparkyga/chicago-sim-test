import * as THREE from 'three';

/** A pack thrown at a wall, in numbers: 52 cards fly apart, each wobbles in its own way, and one that arrives flat at the right speed stays. Nothing here knows about pictures. */
export const RULE = { /** Degrees off flat. */ flat: 12, /** Metres per second at the wall. */ slow: 7, fast: 9 };
const DRAG = 0.1, FALL = 7.4, /** How much a card wobbles, in degrees, and how much more for every degree by which the whole pack does not come straight at the wall. */ WOBBLE = 38, ASKEW = 0.85, SPREAD = 0.06, DEG = 180 / Math.PI;

/** A throw: speed out of the hand, upward angle and to the left, radians. */
export interface Throw { v: number; up: number; left: number }
/** Speed for a strength of 0 to 1. */
export const speedOf = (power: number) => 6.2 + 7.4 * power;
/** Strength while the button is held: up in 1.05 s, and down again. */
export const strength = (t: number) => { const k = (t / 1.05) % 2; return k < 1 ? k ** 0.9 : (2 - k) ** 0.9; };

/** Where something thrown like that is after `x` metres toward the wall: height above the hand, to the left, and its speed there with the angle of its way, in degrees. */
export function flight(t: Throw, x: number) {
  const vx = t.v * Math.cos(t.up) * Math.cos(t.left), k = DRAG, time = (Math.exp(k * x / Math.max(0.2, Math.cos(t.left))) - 1) / (k * vx), e = 1 / (1 + k * vx * time), sx = vx * e, vy = (t.v * Math.sin(t.up)) * e - FALL * time * 0.93, y = (t.v * Math.sin(t.up) * Math.log(1 + k * vx * time)) / (k * vx) - 0.5 * FALL * time * time * 0.96, vl = t.v * Math.cos(t.up) * Math.sin(t.left) * e;
  return { time, y, left: Math.tan(t.left) * x, v: Math.hypot(sx, vy, vl), fall: Math.atan2(vy, sx) * DEG, side: Math.atan2(vl, sx) * DEG };
}
export interface Hit { t: Throw; time: number; y: number; left: number; v: number; /** Degrees off flat. */ off: number; tilt: number; pan: number; sticks: boolean }
const normal = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
/** What becomes of every card. */
export function scatter(t: Throw, far: number, r: () => number = Math.random, n = 52): Hit[] {
  const m = flight(t, far), wobble = WOBBLE + ASKEW * Math.hypot(m.fall, m.side);
  return Array.from({ length: n }, () => {
    const c = { v: t.v * (1 + SPREAD * normal(r)), up: t.up + 0.05 * normal(r), left: t.left + 0.06 * normal(r) }, f = flight(c, far), tilt = f.fall + wobble * normal(r), pan = f.side + wobble * normal(r), off = Math.hypot(tilt, pan);
    return { t: c, time: f.time, y: f.y, left: f.left, v: f.v, off, tilt, pan, sticks: off < RULE.flat && f.v > RULE.slow && f.v < RULE.fast };
  });
}
/** Place of a card on its way, `s` seconds after the hand: metres toward the wall, up, left. */
export function along(h: Hit, s: number, o: THREE.Vector3) { const { t } = h, vx = t.v * Math.cos(t.up) * Math.cos(t.left), k = DRAG, q = Math.log(1 + k * vx * s) / k; return o.set(q, (Math.tan(t.up) / Math.cos(t.left)) * q - 0.5 * FALL * s * s * 0.96, Math.tan(t.left) * q); }
