import { STEP, step, type Ball, type Surroundings } from './flight';

/** Getting under a ball: where it comes down and when, who can be there in time, and the rules for whoever holds out a glove. Nothing here draws. */
const { hypot, max, min } = Math;

/** A place on the way of a ball: `t` seconds after the start, `up` metres above the ground there, after so many bounces. */
export interface Spot { x: number; y: number; z: number; t: number; up: number; hops: number }
export interface Way {
  /** Places every `EVERY` seconds: x, y, z, height above the ground. */
  pts: Float32Array; n: number;
  /** Where it first touches something, or null if it never does. */
  down: Spot | null;
  /** Every time it falls past the height of a raised glove: in the air first, then after each hop. */
  hands: Spot[];
  /** Where it was seen last. */
  end: Spot;
}
export const EVERY = 0.05, GLOVE = 1.7;

/** Follow a copy of a ball at once, in the same steps as the ball itself. `ground` is the height of whatever one stands on. `stop` ends it early. */
export function follow(b: Ball, s: Surroundings, ground: (x: number, z: number) => number, seconds = 12, stop?: (q: Ball) => boolean): Way {
  const q = { ...b }, t0 = b.t, most = Math.ceil(seconds / EVERY) + 2, w: Way = { pts: new Float32Array(most * 4), n: 0, down: null, hands: [], end: { x: b.x, y: b.y, z: b.z, t: 0, up: 0, hops: 0 } };
  const spot = (): Spot => ({ x: q.x, y: q.y, z: q.z, t: q.t - t0, up: q.y - ground(q.x, q.z), hops: q.hits - b.hits });
  const put = () => { w.pts.set([q.x, q.y, q.z, q.y - ground(q.x, q.z)], w.n++ * 4); };
  put();
  const per = Math.round(EVERY / STEP);
  let above = q.y - ground(q.x, q.z);
  for (let i = 1; i <= seconds / STEP && q.state !== 'rest' && !stop?.(q); i++) {
    const vy = q.vy;
    step(q, s);
    if (!w.down && q.hits > b.hits) w.down = spot();
    if (i % 4 === 0 || q.vy < 0) { const up = q.y - ground(q.x, q.z); if (vy < 0 && above > GLOVE && up <= GLOVE) w.hands.push(spot()); above = up; }
    if (i % per === 0) put();
  }
  w.end = spot();
  return w;
}
/** Where the ball is `t` seconds after the start, written into `out`. */
export function where(w: Way, t: number, out: number[]) {
  const x = min(w.n - 1, max(0, t / EVERY)), i = min(w.n - 1, Math.floor(x)), j = min(w.n - 1, i + 1), k = x - i;
  for (let e = 0; e < 4; e++) out[e] = w.pts[i * 4 + e] + (w.pts[j * 4 + e] - w.pts[i * 4 + e]) * k;
  return out;
}

export interface Runner { x: number; z: number; /** Metres a second. */ speed: number; /** Seconds before they start. */ notice: number; /** How far the arms reach without a step, and how high. */ reach?: number; high?: number }
/** Where a runner has the ball: `sx`, `sz` the spot below it (away from a wall), `spare` how many seconds they stand there waiting, `far` how many metres are left for the arms. */
export interface Met extends Spot { sx: number; sz: number; spare: number; far: number }
/** The best moment for a runner to have the ball, or null: in the air if they get there, else off the ground. Early, but they rather wait a step than dive, and only jump for what they cannot have lower.
 *  `at` may move the place where they stand. */
export function meet(w: Way, r: Runner, at?: (x: number, z: number) => readonly [number, number]): Met | null {
  const reach = r.reach ?? 0.9, high = r.high ?? 2.3, air = w.down ? w.down.t : 1e9;
  let best: Met | null = null, cost = 1e9;
  const look = (x: number, y: number, z: number, up: number, t: number) => {
    const hops = t >= air ? 1 : 0;
    if (up > high || (hops && best && !best.hops)) return;
    const [sx, sz] = at ? at(x, z) : [x, z], d = hypot(sx - r.x, sz - r.z), go = max(0, t - r.notice) * r.speed, far = max(0, d - go) + hypot(sx - x, sz - z);
    if (far > reach) return;
    const c = t + (far < 0.35 ? 0 : far < 0.75 ? 0.12 : 0.5) + (up > 2.12 ? 0.35 : up < 0.5 && !hops ? 0.08 : 0);
    if (c < cost) { cost = c; best = { x, y, z, t, up, hops, sx, sz, spare: max(0, t - r.notice - d / r.speed), far }; }
  };
  for (const h of w.hands) look(h.x, h.y, h.z, h.up, h.t);
  for (let i = 1; i < w.n && i * EVERY < cost; i++) look(w.pts[i * 4], w.pts[i * 4 + 1], w.pts[i * 4 + 2], w.pts[i * 4 + 3], i * EVERY);
  if (best) return best;
  // Too late for all of it: pick it up where it lies.
  const e = w.end, [sx, sz] = at ? at(e.x, e.z) : [e.x, e.z];
  return hypot(sx - e.x, sz - e.z) > reach + 0.6 ? null : { ...e, t: max(e.t, hypot(sx - r.x, sz - r.z) / r.speed + r.notice), sx, sz, spare: 0, far: 0 };
}

// --------------------------------------------------------- the player's glove --
/** Within `near` metres when the ring closes one catches it. The button in the last `late` seconds reaches `far` metres farther. Pressed too early the glove shuts on nothing for `shut` seconds.
 *  The ring is there for the last `ring` seconds. After a dive it takes `up` seconds to stand again. */
export const GRAB = { near: 1.1, far: 1.2, late: 0.35, shut: 0.8, ring: 2.2, up: 1 };
export type Reach = 'stand' | 'stretch' | 'leap' | 'dive';
export interface Caught { ok: boolean; how: Reach; /** Metres from the figure to the ball, and that way: east, south. */ far: number; dx: number; dz: number }
/** One try at one ball. */
export class Grab {
  /** Seconds the glove stays shut after a press that came too early. */
  shut = 0;
  private asked = -1; private over = false;
  constructor(readonly spot: Spot, readonly rules = GRAB) {}
  /** Every frame until it gives an answer: `t` is the time in the flight, x and z where the figure stands, `speed` how fast it goes; `press` the button went down, `ago` seconds before this frame. */
  update(t: number, dt: number, x: number, z: number, speed: number, press: boolean, ago = 0): Caught | null {
    const { spot, rules: R } = this, left = spot.t - t;
    if (this.over) return null;
    this.shut = max(0, this.shut - dt);
    if (press && this.asked < 0 && this.shut <= 0) { if (left + ago > R.late) this.shut = R.shut - ago; else this.asked = left + ago; }
    const dx = spot.x - x, dz = spot.z - z, far = hypot(dx, dz);
    if (left > 0) return null;
    this.over = true;
    const ok = this.shut <= 0 && far <= R.near + (this.asked >= 0 ? R.far : 0);
    return { ok, how: far <= R.near ? 'stand' : far > R.near + R.far * 0.6 || speed > 4 ? 'dive' : spot.up > 1.9 ? 'leap' : 'stretch', far, dx, dz };
  }
  /** The ring on the ground: its radius in metres, how clear it is, and whether the moment to press has come. */
  ring(t: number): { r: number; a: number; now: boolean } {
    const left = this.spot.t - t, k = max(0, left) / this.rules.ring;
    return { r: this.rules.near * (1 + 3.2 * k), a: left > this.rules.ring || this.over ? 0 : min(1, (this.rules.ring - left) * 4), now: left <= this.rules.late };
  }
}
