import { Line } from '../jobs/run';

/** The paper round without anything to look at: the way, which doors want a paper, and where a paper comes down. The suite plays it with made-up carriers. */

/** From Eugenie and Sedgwick through the Triangle and back, in the order of riding. */
export const WAY = new Line([[943, 795], [1043, 795], [1045, 581], [1138, 579], [1139, 650], [1107, 653], [1101, 712], [1181, 711], [1181, 792], [1043, 795], [943, 795]]);
export const PAPERS = 26, HOUSES = 24, COFFEE = 90, FAST = 100, ENOUGH = 12;
export const MEDALS: [number, number, number] = [300, 450, 600];
/** What a paper earns, in cents. */
export const PAY = { hall: 50, mat: 25, step: 10, window: -100 } as const;
/** Seconds in the air, however far: so it lands ahead by nine tenths of the speed. That is the whole art. */
export const AIR = 0.9;
/** Half the width of a mat, of an open door, and how far from the mat it still lies on the steps. */
export const MAT = 0.8, HALL = 0.6, STEP = 2.1;
/** Held longer than this it goes to the far side of the street. How far each of the two throws can go, in metres to the side. */
export const HOLD = 0.2, NEAR_MOST = 9.8, FAR_LEAST = 8, FAR_MOST = 19;
/** Which houses, counted from 0 along the way, stand open with somebody waiting, and which one has the dog. */
export const OPEN: readonly number[] = [4, 11, 20], DOG = 13;

/** A front door on the way. `n` points out of the house, `s` is where on the way one passes it, `side` 1 on the right. */
export interface Door { x: number; z: number; nx: number; nz: number; s: number; side: 1 | -1; w: number }

/** The front doors that look at the street one rides on: `doors` as x, z, angle out. As many as there are papers for, spread out as evenly as the houses allow. */
export function pick(doors: readonly (readonly [number, number, number])[], count = HOUSES): Door[] {
  const all: Door[] = [], P = WAY.p;
  for (let i = 1; i < P.length - 1; i++) { // the last piece is the first one again
    const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
    for (const [x, z, a] of doors) {
      const along = (x - ax) * ux + (z - az) * uz, w = (x - ax) * -uz + (z - az) * ux, nx = Math.cos(a), nz = -Math.sin(a);
      if (along < 14 || along > l - 5 || Math.abs(w) < 4.5 || Math.abs(w) > 14.5 || (nx * -uz + nz * ux) * -Math.sign(w) < 0.97) continue;
      all.push({ x, z, nx, nz, s: WAY.s[i - 1] + along, side: w > 0 ? 1 : -1, w: Math.abs(w) });
    }
  }
  all.sort((a, b) => a.s - b.s);
  // Two doors of one house, or two houses across from each other: one of them is enough. Whoever has the closest neighbours goes first.
  const before = (i: number) => (i ? all[i].s - all[i - 1].s : 99), after = (i: number) => (i < all.length - 1 ? all[i + 1].s - all[i].s : 99), gap = (i: number) => Math.min(before(i), after(i)) + 0.25 * Math.min(40, before(i) + after(i));
  while (all.length > count) { let k = 0; for (let i = 1; i < all.length; i++) if (gap(i) < gap(k)) k = i; all.splice(k, 1); }
  return all;
}

export type Fate = 'hall' | 'mat' | 'step' | 'window' | 'lawn' | 'wall';
export interface Throw { /** Where it comes down, on the ground. */ x: number; z: number; /** The door it was near, or -1. */ door: number; fate: Fate; /** Metres past the middle of the mat, along the house. */ off: number }

/** Middle of the mat before a door. */
export const matOf = (d: Door): [number, number] => [d.x + d.nx * 0.62, d.z + d.nz * 0.62];

/** A paper leaves the hand at (x, z) of somebody who rides with the velocity (vx, vz) and looks along (hx, hz), to the right (1) or left (-1), `far` or not.
 *  It keeps the speed of the bike and flies out square to it. */
export function toss(doors: readonly Door[], x: number, z: number, vx: number, vz: number, hx: number, hz: number, side: 1 | -1, far: boolean): Throw {
  const rx = -hz * side, rz = hx * side, px = x + vx * AIR, pz = z + vz * AIR; // right of the heading is (-hz, hx)
  let best = -1, near = 6, deep = 0;
  doors.forEach((d, i) => {
    const [mx, mz] = matOf(d), e = (mx - px) * hx + (mz - pz) * hz, w = (mx - px) * rx + (mz - pz) * rz;
    if (w < 1.5 || w > FAR_MOST + 1 || d.nx * rx + d.nz * rz > -0.6 || Math.abs(e) >= near) return;
    near = Math.abs(e); best = i; deep = w;
  });
  if (best < 0) { const w = far ? 12 : 6.5; return { x: px + rx * w, z: pz + rz * w, door: -1, fate: 'lawn', off: 0 }; }
  const d = doors[best], [mx, mz] = matOf(d), open = OPEN.includes(best), w = far ? Math.max(FAR_LEAST, Math.min(FAR_MOST, deep)) : Math.min(NEAR_MOST, deep);
  // Along the front of the house, whichever way the bike pointed.
  const qx = px + rx * w - mx, qz = pz + rz * w - mz, off = qx * -d.nz + qz * d.nx, over = -(qx * d.nx + qz * d.nz), a = Math.abs(off), out = { x: px + rx * w, z: pz + rz * w, door: best, off };
  if (over > 0.7) { // too hard for a house this close: it meets the front
    const k = { ...out, x: d.x + d.nx * 0.12 - d.nz * off, z: d.z + d.nz * 0.12 + d.nx * off };
    return { ...k, fate: a > 1 && a < 3.4 ? 'window' : a <= 1 ? (open ? 'hall' : 'step') : 'wall' };
  }
  if (over < -1.3) return { ...out, fate: over > -STEP - 0.6 && a < 1.2 ? 'step' : 'lawn' };
  return { ...out, fate: open && a <= HALL ? 'hall' : a <= MAT ? 'mat' : a <= STEP ? 'step' : 'lawn' };
}

/** The till. */
export class Till {
  papers = PAPERS;
  /** The best a door has got so far, in cents. */
  readonly got: number[];
  windows = 0; bonus = 0; thrown = 0;
  constructor(readonly houses: number) { this.got = Array.from({ length: houses }, () => 0); }
  /** What this one brings. A second paper at the same door only counts for what it is better. */
  take(t: Throw): number {
    this.papers--; this.thrown++;
    if (t.fate === 'window') { if (t.door === DOG) return 0; this.windows++; return PAY.window; } // that one was broken before
    if (t.door < 0 || t.fate === 'lawn' || t.fate === 'wall') return 0;
    const v = PAY[t.fate], more = Math.max(0, v - this.got[t.door]); this.got[t.door] = Math.max(this.got[t.door], v); return more;
  }
  get served() { return this.got.filter((v) => v > 0).length; }
  get cents() { return Math.max(0, this.got.reduce((a, b) => a + b, 0) + this.windows * PAY.window + this.bonus); }
  /** All of it is thrown, or no door is left ahead. Before the coffee is ready that brings a dollar, for whoever did the work. */
  done(t: number) { if (this.bonus || t > COFFEE || this.served < Math.min(ENOUGH, this.houses / 2)) return false; this.bonus = FAST; return true; }
}
export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
/** Morning edition from 5 to 11, evening edition from 16 to midnight, by the hour in Chicago. In between the bundle is tied. */
export const issue = (hour: number): 'morning' | 'evening' | null => (hour >= 5 && hour < 11 ? 'morning' : hour >= 16 ? 'evening' : null);
