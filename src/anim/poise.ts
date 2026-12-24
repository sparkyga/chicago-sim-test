/** What birds do with their heads and bodies while they stand, sit and swim. Lengths in lengths of the neck. */
import { STRETCH, type Bearing, type FowlBones } from './fowl';
import { sat, smooth } from './steps';

export type FowlAct = 'stand' | 'sit' | 'alert' | 'peck' | 'preen' | 'sleep' | 'hiss' | 'dabble' | 'one' | 'filter' | 'call' | 'flap' | 'spread';

/** How a bird gets its bill to the ground when the head hangs down by `pitch`: the body tips over no more than it has to, at most by `most`, and then the legs bend. */
interface Stoop { lean: number; hx: number; drop: number }
const found = new Map<string, Stoop>(), number = new WeakMap<FowlBones, number>(); let count = 0;
export function stoop(k: FowlBones, pitch: number, most: number, least = 0.1, taut = 0.92): Stoop {
  let n = number.get(k); if (n === undefined) number.set(k, (n = count++));
  const key = `${n} ${pitch} ${most} ${least} ${taut}`; let v = found.get(key); if (v) return v;
  const A = k.line[0], H = k.line[k.line.length - 1], T = k.hip[1], L = k.long, mx = k.mouth[0] - H[0], my = k.mouth[1] - H[1], C = Math.cos(pitch), S = Math.sin(pitch), hy = -(mx * S + my * C);
  const root = (lean: number, drop: number): [number, number] => { const c = Math.cos(lean), s = Math.sin(lean), x = A[0] - k.hip[0], y = A[1] - T; return [x * c - y * s - 0.30 * T * Math.sin(-lean), T * (1 - drop) + x * s + y * c]; };
  let lean = -least, drop = 0, r = root(lean, 0);
  while (r[1] - hy > taut * L && lean > -most) r = root((lean -= 0.02), 0);
  while (r[1] - hy > 0.98 * L && drop < 0.45) r = root(lean, (drop += 0.02));
  const d = r[1] - hy, x = r[0] + Math.sqrt(Math.max(0.10 * L * L, (0.95 * STRETCH * L) ** 2 - d * d)) * (taut < 0.75 ? 0.85 : 0.9) + mx * C - my * S;
  found.set(key, (v = { lean, drop, hx: x / L })); return v;
}
/** A place on the feathers: `t` from the rump, 0, to the breast, 1; `u` round the body from the middle of the back, 0, to the right flank, a quarter turn; `deep` below 1 lies under them. */
const feathers = (k: FowlBones, t: number, u: number, deep = 1): Partial<Bearing> => { const { a, b, ra, rb, flat } = k.trunk ?? { a: [-0.1, k.hip[1], 0], b: [0.1, k.hip[1], 0], ra: 0.05, rb: 0.05, flat: 1 }, r = (ra + (rb - ra) * t) * deep; return { pick: 1, bx: a[0] + (b[0] - a[0]) * t, by: a[1] + (b[1] - a[1]) * t + r * Math.cos(u), bz: r * flat * Math.sin(u) }; };
/** The front of the breast, just below the neck. */
const breast = (k: FowlBones, side: number, down: number): Partial<Bearing> => { const [x, y] = k.line[0], r = k.thick?.[0] ?? 0.2 * k.long; return { pick: 1, bx: x + r * (0.92 - 0.1 * down), by: y - r * (0.15 + 0.35 * down), bz: 0.4 * r * side }; };
/** Where a bird preens: round the body, how its head is turned there, and the tilt of the body. */
const SPOTS: [number, number, number, number][] = [
  [0.75, -0.55, 2.3, 0.06], // the shoulder
  [1.35, -0.95, 1.9, 0.02], // the wing
  [2.0, -1.45, 0.35, 0.14], // the breast
  [0.35, -0.40, 2.7, 0.08], // the back
];
/** How far back along the body the bill goes when the neck is to be bent neither sharply nor out of reach. */
const along = new Map<string, number>();
function spot(k: FowlBones, u: number, pitch: number, yaw: number, share: number, most = 1) {
  let n = number.get(k); if (n === undefined) number.set(k, (n = count++));
  const key = `${n} ${u} ${pitch} ${yaw} ${share}`; let v = along.get(key); if (v !== undefined) return v;
  const A = k.line[0], H = k.line[k.line.length - 1], mx = k.mouth[0] - H[0], my = k.mouth[1] - H[1], c = Math.cos(pitch), s = Math.sin(pitch), x = mx * c - my * s, y = mx * s + my * c;
  for (v = most; v > -0.9; v -= 0.02) { const f = feathers(k, v, u); if (Math.hypot(f.bx! - x * Math.cos(yaw) - A[0], f.by! - y - A[1], f.bz! + x * Math.sin(yaw)) > share * k.long) break; }
  along.set(key, v); return v;
}

/** The posture for an activity at a moment `t` of its own time. `side` is the side it prefers, 1 or -1; `grazes` for geese, swans and others that tear at grass rather than peck. */
export function bearing(act: FowlAct, t: number, k: FowlBones, side: number, grazes: boolean, afloat = false, tall = false): Partial<Bearing> {
  switch (act) {
    case 'peck': {
      if (grazes) { // tears at the grass, a tug at a time, and moves the bill on a little
        const tug = Math.max(0, Math.sin(t * 7.3)) ** 3, s = stoop(k, -0.95, tall ? 0.6 : 0.42, tall ? 0.04 : 0.2, 0.7); return { dip: 1, lean: s.lean, drop: s.drop, pitch: -0.95 + 0.1 * tug, mouth: 0.012 + 0.035 * tug, hx: s.hx * (0.95 + 0.05 * Math.sin(t * 0.7)), hz: 0.16 * Math.sin(t * 0.53) + 0.05 * Math.sin(t * 1.9), yaw: -0.25 * Math.sin(t * 0.53), jaw: 0.10 * sat(Math.sin(t * 14.6)) };
      }
      // Two or three quick pecks, then the head comes half up and looks where the next crumb lies.
      const u = (t * 0.62) % 1, n = u < 0.66 ? (u / 0.66) * 3 : -1, w = n < 0 ? 0 : 1 - smooth(0.12, 0.42, Math.abs((n % 1) - 0.5)), z = Math.sin(Math.floor(t * 0.62) * 2.4) * 0.28, s = stoop(k, -1.0, 0.8, 0.3), e = n < 0 ? 0.62 : 1;
      return { dip: 1, lean: s.lean * e, drop: s.drop * e, pitch: -0.95 - 0.1 * w, mouth: n < 0 ? 0.62 : 0.30 * (1 - w), hx: s.hx * (n < 0 ? 0.92 : 1 - 0.1 * Math.abs(z)), hz: z, yaw: -z * 0.8, jaw: 0.25 * w, tail: 0.18 };
    }
    case 'preen': {
      const e = 40 + Math.floor(t / 2.6), n = (e * 7 + (side > 0 ? 1 : 0)) % 4, [u, p, yw, lean] = SPOTS[n], s = e % 5 === 3 ? -side : side, nib = Math.sin(t * 23) * sat(Math.sin(t * 2.7) * 3 + 1.4), draw = (t / 2.6) % 1, f = n === 2 ? breast(k, s, draw + 0.2 * nib) : feathers(k, spot(k, u, p, -yw, 0.72) - 0.15 * draw, (u + 0.10 * draw) * s, 0.98 + 0.05 * nib);
      return { ...f, pitch: p + 0.06 * nib, yaw: -yw * s, lean, tilt: 0.3 * s * (n === 2 ? 0 : 1), jaw: 0.06 + 0.06 * nib, wing: n === 1 ? 0.12 : 0, roll: 0.05 * s };
    }
    case 'sleep': {
      const rest = { sit: tall || afloat ? 0 : 0.95, one: tall ? 1 : 0, lean: 0.012 * Math.sin(t * 1.7) };
      // Pigeons and songbirds only draw in their heads; the others put the bill under the feathers of the back.
      return k.long < 0.13 ? { ...rest, hx: -0.16, hy: -0.42, pitch: -0.12, lean: 0.03 } : { ...rest, ...feathers(k, spot(k, 0.42, -0.22, -2.75, k.long > 0.3 ? 0.62 : 0.80), 0.42 * side, 0.86), pitch: -0.22, yaw: -2.75 * side };
    }
    case 'sit': return { sit: 0.95, hy: -0.16, hx: -0.06 };
    case 'one': return { one: 1, hy: -0.10, hx: -0.04 };
    case 'hiss': return { hx: 0.62 + 0.03 * Math.sin(t * 13), hy: -0.62, pitch: 0.05, lean: -0.14, jaw: 0.36, wing: 0.16, tail: 0.1 };
    case 'alert': return { hy: 0.10, hx: -0.02, lean: 0.06 };
    case 'dabble': { // tail up, or only the bill in the water
      const deep = Math.sin(Math.floor(t / 6) * 5.1) > 0.1; if (deep) return { lean: -1.32 + 0.05 * Math.sin(t * 5), hx: -0.05, hy: -1.75, pitch: -1.5 + 0.12 * Math.sin(t * 6), tail: 0.25 };
      if (k.long > 0.3) return { lean: -0.05, hx: 0.80, hy: -0.76, pitch: -0.75 + 0.06 * Math.sin(t * 5), hz: 0.15 * Math.sin(t * 0.8), jaw: 0.10 * sat(Math.sin(t * 15)) };
      return { lean: -0.06, hx: 0.34, hy: -0.58 + 0.02 * Math.sin(t * 9), pitch: -0.42, yaw: 0.25 * Math.sin(t * 1.3), jaw: 0.10 * sat(Math.sin(t * 19)) };
    }
    case 'filter': { const s = stoop(k, -2.05, 0.5, 0.04); return { dip: 1, lean: s.lean, drop: s.drop, pitch: -2.05 + 0.04 * Math.sin(t * 8), mouth: 0.04, hx: s.hx, hz: 0.22 * Math.sin(t * 1.1), yaw: -0.3 * Math.sin(t * 1.1), jaw: 0 }; } // a flamingo: upside down, sweeping
    case 'call': return { hy: 0.08, hx: 0.06, pitch: 0.42, jaw: 0.42, lean: 0.08 };
    case 'flap': return { hy: 0.06, lean: 0.5, open: 1, wing: 0.55 + 0.75 * Math.sin(t * 16), jaw: 0 };
    case 'spread': return { hy: 0.02, lean: 0.06, open: 1, wing: 0.55 + 0.12 * Math.sin(t * 4) };
    default: return {};
  }
}
