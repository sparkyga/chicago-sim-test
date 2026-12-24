/** What birds do with their heads and bodies while they stand, sit and swim. Lengths in lengths of the neck. */
import type { Bearing, FowlBones } from './fowl';
import { sat, smooth } from './steps';

export type FowlAct = 'stand' | 'sit' | 'alert' | 'peck' | 'preen' | 'sleep' | 'hiss' | 'dabble' | 'one' | 'filter' | 'call' | 'flap' | 'spread';

/** How far ahead of the hips the bill meets the ground when the body leans over by `lean` and the head by `pitch`. */
const ahead = new Map<string, number>();
export function pecking(k: FowlBones, lean: number, pitch: number, y = 0) {
  const key = `${k.long.toFixed(4)}${k.hip[1].toFixed(3)}${lean}${pitch}${y}`; let v = ahead.get(key);
  if (v === undefined) {
    const A = k.line[0], H = k.line[k.line.length - 1], c = Math.cos(lean), s = Math.sin(lean), ax = (A[0] - k.hip[0]) * c - (A[1] - k.hip[1]) * s, ay = k.hip[1] + (A[0] - k.hip[0]) * s + (A[1] - k.hip[1]) * c, mx = k.mouth[0] - H[0], my = k.mouth[1] - H[1], C = Math.cos(pitch), S = Math.sin(pitch), hy = y - (mx * S + my * C), r = 0.86 * k.long, dy = ay - hy;
    v = (ax + Math.sqrt(Math.max(0.05 * r * r, r * r - dy * dy)) + mx * C - my * S) / k.long;
    ahead.set(key, v);
  }
  return v;
}
/** Places on its own body a bird puts its bill to: head ahead, up, to the side; pitch, yaw; lean. */
const FEATHERS: [number, number, number, number, number, number][] = [
  [-0.28, -0.42, 0.34, -0.75, 2.45, 0.05], // over the shoulder to the back
  [0.02, -0.50, 0.42, -1.15, 1.75, 0.02], // the wing
  [0.10, -0.52, 0.12, -1.45, 0.60, 0.10], // the breast
  [-0.12, -0.38, 0.40, -0.35, 2.65, 0.08], // the root of the tail
];

/** The posture for an activity at a moment `t` of its own time. `side` is the side it prefers, 1 or -1; `long` for geese, swans and others that graze rather than peck. */
export function bearing(act: FowlAct, t: number, k: FowlBones, side: number, grazes: boolean, afloat = false, tall = false): Partial<Bearing> {
  switch (act) {
    case 'peck': {
      if (grazes) { // tears at the grass, a tug at a time, and moves the bill on a little
        const tug = Math.max(0, Math.sin(t * 7.3)) ** 3, lean = tall ? -0.12 : -0.22; return { dip: 1, lean, pitch: -0.95 + 0.1 * tug, mouth: 0.012 + 0.035 * tug, hx: pecking(k, lean, -0.95) * (0.93 + 0.05 * Math.sin(t * 0.7)), hz: 0.16 * Math.sin(t * 0.53) + 0.05 * Math.sin(t * 1.9), yaw: -0.25 * Math.sin(t * 0.53), jaw: 0.10 * sat(Math.sin(t * 14.6)) };
      }
      // Two or three quick pecks, then the head comes half up and looks where the next crumb lies.
      const u = (t * 0.62) % 1, n = u < 0.66 ? (u / 0.66) * 3 : -1, w = n < 0 ? 0 : 1 - smooth(0.12, 0.42, Math.abs((n % 1) - 0.5)), round = Math.floor(t * 0.62), z = Math.sin(round * 2.4) * 0.28, lean = -0.52;
      return { dip: 1, lean: lean * (n < 0 ? 0.72 : 1), pitch: -0.95 - 0.1 * w, mouth: n < 0 ? 0.62 : 0.30 * (1 - w), hx: pecking(k, lean, -1) * (n < 0 ? 0.9 : 0.97 - 0.1 * Math.abs(z)), hz: z, yaw: -z * 0.8, jaw: 0.25 * w, tail: 0.18 };
    }
    case 'preen': {
      const e = 40 + Math.floor(t / 2.3), [x, y, z, p, yw, lean] = FEATHERS[(e * 7 + (side > 0 ? 1 : 0)) % 4], s = e % 5 === 3 ? -side : side, nib = Math.sin(t * 23) * sat(Math.sin(t * 2.7) * 3 + 1.4), draw = ((t / 2.3) % 1) * 0.10;
      const far = grazes && !tall && k.long > 0.2 ? 1.45 : 1; return { hx: x * far - draw * 0.5, hy: y * (far > 1 ? 1.35 : 1) + draw + 0.018 * nib, hz: z * s, pitch: p + 0.05 * nib, yaw: -yw * s, lean, tilt: 0.25 * s, jaw: 0.06 + 0.06 * nib, wing: (e * 7) % 4 === 1 ? 0.12 : 0, roll: 0.05 * s };
    }
    case 'sleep': return { ...(k.long > 0.2 && !tall ? { hx: -0.72, hy: -0.70 } : { hx: -0.34, hy: -0.46 }), hz: 0.12 * side, pitch: -0.28, yaw: -2.75 * side, sit: tall || afloat ? 0 : 0.95, one: tall ? 1 : 0, lean: 0.012 * Math.sin(t * 1.7) };
    case 'sit': return { sit: 0.95, hy: -0.16, hx: -0.06 };
    case 'one': return { one: 1, hy: -0.10, hx: -0.04 };
    case 'hiss': return { hx: 0.62 + 0.03 * Math.sin(t * 13), hy: -0.62, pitch: 0.05, lean: -0.14, jaw: 0.36, wing: 0.16, tail: 0.1 };
    case 'alert': return { hy: 0.10, hx: -0.02, lean: 0.06 };
    case 'dabble': { // tail up, or only the bill in the water
      const deep = Math.sin(Math.floor(t / 6) * 5.1) > 0.1; if (deep) return { lean: -1.32 + 0.05 * Math.sin(t * 5), hx: -0.05, hy: -1.75, pitch: -1.5 + 0.12 * Math.sin(t * 6), tail: 0.25 };
      if (k.long > 0.3) return { lean: -0.05, hx: 0.80, hy: -0.76, pitch: -0.75 + 0.06 * Math.sin(t * 5), hz: 0.15 * Math.sin(t * 0.8), jaw: 0.10 * sat(Math.sin(t * 15)) };
      return { lean: -0.06, hx: 0.34, hy: -0.58 + 0.02 * Math.sin(t * 9), pitch: -0.42, yaw: 0.25 * Math.sin(t * 1.3), jaw: 0.10 * sat(Math.sin(t * 19)) };
    }
    case 'filter': return { dip: 1, lean: -0.10, pitch: -2.05 + 0.04 * Math.sin(t * 8), mouth: 0.04, hx: pecking(k, -0.1, -2.05), hz: 0.22 * Math.sin(t * 1.1), yaw: -0.3 * Math.sin(t * 1.1), jaw: 0 }; // a flamingo: upside down, sweeping
    case 'call': return { hy: 0.08, hx: 0.06, pitch: 0.42, jaw: 0.42, lean: 0.08 };
    case 'flap': return { hy: 0.06, lean: 0.5, open: 1, wing: 0.55 + 0.75 * Math.sin(t * 16), jaw: 0 };
    case 'spread': return { hy: 0.02, lean: 0.06, open: 1, wing: 0.55 + 0.12 * Math.sin(t * 4) };
    default: return {};
  }
}
