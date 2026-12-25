/** What makes one walk differ from another when both come from the same recording: a row of numbers that `Mover` lays on top. All 0 is the recording as it is.
 *  A row is the sum of who somebody is (`born`, from the seed), how they are walking today (`Style.way` in gait.ts) and what the day does to them (`Feel`). */
import { clamp } from './quat';

/** What a number in a row means. Lengths in metres, angles in radians, shares of what the recording does. */
export const WAY = {
  /** Strides longer by this share, or shorter. */ stride: 0,
  /** Hips lower. */ low: 1,
  /** Trunk forward. */ stoop: 2,
  /** Head down. */ head: 3,
  /** Hips over to the leg that stands, share. */ sway: 4,
  /** Hips and shoulders turn against each other, more than recorded. */ twist: 5,
  /** Up and down. */ bounce: 6,
  /** Arms swing more, share. */ swing: 7,
  /** Arms away from the body. */ spread: 8,
  /** Shoulders up. */ shrug: 9,
  /** Each foot farther out. */ wide: 10,
  /** Toes out. */ out: 11,
  /** Feet lifted higher, share. */ lift: 12,
  /** Spares the right leg (1) or the left one (-1). */ limp: 13,
  /** Elbows bent more. */ elbow: 14,
} as const;
export const WAYS = 15;
export type Way = Partial<Record<keyof typeof WAY, number>>;
/** What the day does to somebody, each from 0 to 1. */
export interface Feel {
  /** The ground gives: sand, snow above the ankles. */ soft: number;
  /** Ice, wet leaves: short flat steps, arms ready. */ slick: number;
  /** Shoulders up, arms close. */ cold: number;
  /** After a long run, or a long day. */ tired: number;
  /** Something heavy on the back. */ load: number;
  /** Wind from ahead (1) or from behind (-1). */ wind: number;
  /** Hands in the pockets: right, left. Only of somebody who walks or stands. */ pockets: [number, number];
}
export const feel = (): Feel => ({ soft: 0, slick: 0, cold: 0, tired: 0, load: 0, wind: 0, pockets: [0, 0] });

const row = (w: Way) => { const r = new Float32Array(WAYS); for (const k in w) r[WAY[k as keyof typeof WAY]] = w[k as keyof typeof WAY]!; return r; };
const SOFT = row({ stride: -0.12, low: 0.03, stoop: 0.07, sway: 0.35, swing: 0.2, spread: 0.1, wide: 0.012, lift: 0.75, head: 0.06, elbow: 0.12 }), SLICK = row({ stride: -0.3, low: 0.025, stoop: 0.05, head: 0.16, swing: -0.45, spread: 0.24, wide: 0.022, out: 0.09, lift: -0.25, elbow: 0.2 }),
  COLD = row({ stride: -0.04, stoop: 0.05, head: 0.07, swing: -0.4, spread: -0.05, shrug: 0.13, elbow: 0.18 }), TIRED = row({ stride: -0.1, low: 0.012, stoop: 0.12, head: 0.13, sway: 0.25, swing: -0.3, spread: 0.04, lift: -0.25, shrug: -0.03, wide: 0.01 }),
  LOAD = row({ stride: -0.05, stoop: 0.1, head: -0.05, swing: -0.2, low: 0.008 }), WIND = row({ stoop: 0.13, head: 0.1, stride: -0.07, swing: -0.1, elbow: 0.1 });

/** Who somebody is: posture and small habits, a little of everything. `r` gives numbers from 0 to 1. */
export function born(r: () => number): Float32Array {
  const n = () => r() + r() - 1; // most people are somewhere in the middle
  return row({ stride: 0.03 * n(), low: 0.008 * r(), stoop: 0.012 + 0.07 * n(), head: 0.02 + 0.08 * n(), sway: 0.3 * n(), twist: 0.05 * n(), bounce: 0.008 * n(), swing: 0.4 * n() - 0.04, spread: 0.045 * n(), shrug: 0.035 * n(), wide: 0.011 * n(), out: 0.04 + 0.13 * n(), lift: 0.08 * n(), elbow: 0.13 * (r() - 0.2) });
}
const rows = new WeakMap<Way, Float32Array>();
/** Everything together, into `out`; `worn` is what running has taken out of them, `still` is for somebody who stands. Running evens out what is personal, so `run` leaves a third of it. */
export function sum(out: Float32Array, own: Float32Array, way: Way | undefined, f: Feel, run: boolean, worn = 0, still = false) {
  let w: Float32Array | undefined; if (way && !(w = rows.get(way))) rows.set(way, (w = row(way)));
  const a = run ? 0.35 : 1, k = still ? 0.25 : 1, { cold, load, wind } = f, soft = f.soft * k, slick = f.slick * k, // sand and ice are for whoever goes over them: nobody stands on a beach with bent knees
    tired = Math.min(1, f.tired + worn), any = soft + slick + cold + tired + load + Math.abs(wind) > 0;
  for (let i = 0; i < WAYS; i++) { let v = own[i] * a; if (w) v += w[i] * a; if (any) v += SOFT[i] * soft + SLICK[i] * slick + (COLD[i] * cold + TIRED[i] * tired + LOAD[i] * load + WIND[i] * wind) * a; out[i] = v; }
  if (run) { out[WAY.low] *= 0.3; out[WAY.wide] = out[WAY.out] = 0; } // one line of steps, and all the length the legs have
  out[WAY.stride] = clamp(out[WAY.stride], -0.4, 0.2); out[WAY.swing] = clamp(out[WAY.swing], -0.8, 0.8); out[WAY.stoop] = clamp(out[WAY.stoop], -0.16, 0.42); out[WAY.lift] = clamp(out[WAY.lift], -0.4, 1.2);
}
