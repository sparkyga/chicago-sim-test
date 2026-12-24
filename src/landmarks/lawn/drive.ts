/** Golf balls through the air, and what one swing does to them. No graphics here, so it can be played by tests.
 *  World metres: x east, y up, z south. */
export interface Club { id: 'wedge' | 'iron' | 'hybrid' | 'wood' | 'driver'; name: string; /** Yards of a full clean hit in still air on level ground, roughly. */ yards: number; /** Ball speed in m/s, launch angle, spin in rad/s. */ v: number; up: number; spin: number }
export const YARD = 0.9144;
export const CLUBS: Club[] = [
  { id: 'wedge', name: 'Wedge', yards: 60, v: 25.4, up: 0.80, spin: 620 },
  { id: 'iron', name: 'Iron', yards: 112, v: 37.6, up: 0.45, spin: 640 },
  { id: 'hybrid', name: 'Hybrid', yards: 162, v: 48.6, up: 0.30, spin: 480 },
  { id: 'wood', name: 'Wood', yards: 191, v: 54.8, up: 0.245, spin: 400 },
  { id: 'driver', name: 'Driver', yards: 232, v: 67.6, up: 0.222, spin: 275 },
];

export interface Shot { x: number; y: number; z: number; vx: number; vy: number; vz: number; spin: number; /** Spin axis tipped to the side: positive bends the ball to the right. */ side: number; state: 'fly' | 'roll' | 'rest'; t: number; /** Where it came down first, and when. */ land: [number, number] | null; down: number; net: boolean }
export interface Field { ground: (x: number, z: number) => number; /** Metres per second, world x and z. */ wind: [number, number]; /** True where the ball has hit a net on its way from the first point to the second. */ net?: (x0: number, z0: number, x1: number, z1: number, y: number) => boolean; /** Sand and the like: how much of a landing is left, 1 on grass. 0 swallows the ball. */ soft?: (x: number, z: number) => number; /** Something in the way that only the real ball meets, not one that is tried out. */ touch?: (s: Shot) => void }

const G = 9.81, R = 0.02135, KD = (0.5 * 1.2 * Math.PI * R * R) / 0.0459;
export const STEP = 1 / 200;

// ------------------------------------------------------------------ one swing --
/** Seconds of holding for a full swing, for the most there is, and how much that is. Past it the club sinks again. */
export const FULL = 0.95, MOST = 1.05, OVER = 1.1;
/** Share of a full swing after holding for t seconds. */
export const power = (t: number) => (t <= FULL ? Math.max(0, t / FULL) : t <= MOST ? 1 + ((t - FULL) / (MOST - FULL)) * (OVER - 1) : Math.max(0.5, OVER - (t - MOST) * 0.42));
/** And the other way round. */
export const holdFor = (p: number) => (p <= 1 ? p * FULL : FULL + ((p - 1) / (OVER - 1)) * (MOST - FULL));
/** A tap this near to the moment is a pure hit, in seconds. After the moment one is still heard for `LATE` seconds. No tap at all counts like one that is `NONE` off. */
export const PURE = 0.02, LATE = 0.13, NONE = 0.17;

/** What the ball lies on: share of the length that is left, and how much smaller the moment is and larger the spread. */
export interface Lie { name: string; keep: number; hard: number }
export const TEE: Lie = { name: 'Tee', keep: 1, hard: 1 };

/** Half of the moment in which a tap is pure. Bad ground makes it shorter, and so does swinging for more than there is: 9 thousandths at 110 %. */
export const pure = (hard = 1, p = 1) => PURE / hard / (1 + 12 * Math.max(0, p - 1));
/** What a tap does that is `e` seconds late (less than 0: early): share of the speed, the bend, and what it sounds like. */
export function tapped(e: number, hard = 1, p = 1) {
  const q = Math.max(0, Math.abs(e) - pure(hard, p)), over = 1 + 10 * Math.max(0, p - 1);
  return { keep: 1 - Math.min(0.5, 1.5 * over * q), bend: Math.max(-0.5, Math.min(0.5, -Math.sign(e) * q * 2.4 * Math.sqrt(over))), how: (q === 0 ? 'pure' : e < 0 ? 'thin' : 'fat') as 'pure' | 'thin' | 'fat' };
}
/** One word for it. */
export const wordFor = (e: number | null, hard = 1, p = 1) => { if (e === null) return 'No tap'; const q = Math.abs(e) - pure(hard, p); return q <= 0 ? 'Pure' : `${q < 0.03 ? 'A hair ' : q < 0.08 ? '' : 'Much too '}${e < 0 ? 'early' : 'late'}`.replace(/^./, (c) => c.toUpperCase()); };

/** Clubs for one place. How far each of them goes there is tried once: from a tee `drop` metres above the grass a ball flies farther. */
export class Bag {
  private table: [number, number][][] = [];
  constructor(readonly drop = 0) {}
  private of(i: number) {
    return (this.table[i] ??= Array.from({ length: 26 }, (_, k) => { const c = CLUBS[i], v = c.v * (0.12 + k * 0.041), s = fly(launch(c, [0, this.drop + 0.05, 0], v, 0, 0), { ground: () => 0, wind: [0, 0] }); return [Math.hypot(s.x, s.z) / YARD, v]; }));
  }
  /** Yards of a full hit. */
  full(i: number) { return this.yards(i, CLUBS[i].v); }
  yards(i: number, v: number) { const t = this.of(i); let j = 1; while (j < t.length - 1 && t[j][1] < v) j++; const [a, b] = [t[j - 1], t[j]]; return a[0] + ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]); }
  /** Ball speed that goes this far. */
  speed(i: number, yards: number) { const t = this.of(i); let j = 1; while (j < t.length - 1 && t[j][0] < yards) j++; const [a, b] = [t[j - 1], t[j]]; return Math.max(1, a[1] + ((b[1] - a[1]) * (yards - a[0])) / (b[0] - a[0] || 1)); }
  /** The shortest club that goes this far. */
  pick(yards: number) { for (let i = 0; i < CLUBS.length; i++) if (this.full(i) >= yards * 0.99) return i; return CLUBS.length - 1; }

  /** Hit a ball: share of a full swing, the tap (null: none), and a heading as the player uses it, 0 north, positive to the left. */
  strike(i: number, p: number, e: number | null, at: [number, number, number], yaw: number, lie: Lie = TEE, rnd: () => number = Math.random): Shot {
    const g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.732, q = tapped(e ?? (rnd() < 0.5 ? -NONE : NONE), lie.hard, p);
    return launch(CLUBS[i], at, this.speed(i, this.full(i) * p) * lie.keep * q.keep * (1 + g() * 0.006 * lie.hard), yaw - q.bend * 0.1 + g() * 0.004 * lie.hard, q.bend);
  }
}

export function launch(c: Club, at: readonly [number, number, number], v: number, yaw: number, bend: number): Shot { const h = v * Math.cos(c.up); return { x: at[0], y: at[1], z: at[2], vx: -Math.sin(yaw) * h, vy: v * Math.sin(c.up), vz: -Math.cos(yaw) * h, spin: c.spin, side: bend, state: 'fly', t: 0, land: null, down: 0, net: false }; }

// ------------------------------------------------------------------ the flight --
export function step(s: Shot, f: Field, dt = STEP) {
  if (s.state === 'rest') return;
  s.t += dt;
  const x0 = s.x, z0 = s.z;
  if (s.state === 'fly') {
    const rx = s.vx - f.wind[0], ry = s.vy, rz = s.vz - f.wind[1], v = Math.hypot(rx, ry, rz) || 1e-6, S = (s.spin * R) / v, cl = Math.min(0.3, 1.35 * S), cd = 0.225 + 0.32 * Math.min(0.35, S), d = KD * cd * v * dt, l = KD * cl * v * dt;
    // Lift is square to the path; tipping the spin axis turns part of it sideways.
    const hv = Math.hypot(rx, rz) || 1e-6, ux = rx / hv, uz = rz / hv, cs = Math.cos(s.side), sn = Math.sin(s.side);
    const ox = -ux * ry * cs - uz * v * sn, oy = hv * cs, oz = -uz * ry * cs + ux * v * sn;
    s.vx += -rx * d + ox * l; s.vy += -ry * d + oy * l - G * dt; s.vz += -rz * d + oz * l;
    s.spin *= 1 - 0.05 * dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    if (caught(s, f, x0, z0)) s.vy *= 0.3;
    const g = f.ground(s.x, s.z);
    if (s.y <= g + R && s.vy < 0) {
      if (!s.land) { s.land = [s.x, s.z]; s.down = s.t; }
      s.y = g + R;
      const up = -s.vy, soft = f.soft?.(s.x, s.z) ?? 1, keep = Math.max(0.12, 0.62 - 0.0004 * s.spin - 0.012 * up) * soft;
      if (!soft) { s.vx = s.vy = s.vz = 0; s.state = 'rest'; return; }
      s.vx *= keep; s.vz *= keep; s.vy = up * 0.26 * soft; s.spin *= 0.45; s.side *= 0.3;
      if (s.vy < 0.7) { s.vy = 0; s.state = 'roll'; }
    }
  } else {
    const v = Math.hypot(s.vx, s.vz), e = 0.4, gx = (f.ground(s.x + e, s.z) - f.ground(s.x - e, s.z)) / (2 * e), gz = (f.ground(s.x, s.z + e) - f.ground(s.x, s.z - e)) / (2 * e), cut = (1.55 + 0.06 * v) * dt;
    if (v <= cut || f.soft?.(s.x, s.z) === 0) { s.vx = s.vz = 0; s.state = 'rest'; return; }
    s.vx -= (s.vx / v) * cut + gx * 7 * dt; s.vz -= (s.vz / v) * cut + gz * 7 * dt;
    s.x += s.vx * dt; s.z += s.vz * dt; caught(s, f, x0, z0); s.y = f.ground(s.x, s.z) + R;
  }
}
/** A net in the way takes the ball. Asked before the ground is: behind a net it may be higher. */
function caught(s: Shot, f: Field, x0: number, z0: number) { if (s.net || !f.net?.(x0, z0, s.x, s.z, s.y)) return false; s.net = true; s.x = x0; s.z = z0; s.vx *= -0.06; s.vz *= -0.06; s.spin = 0; return true; }

export function fly(s: Shot, f: Field, limit = 25) { for (let k = 0; k * STEP < limit && s.state !== 'rest'; k++) step(s, f); return s; }

// ------------------------------------------------------------------ at the flag --
/** Points for a ball that ends `off` metres from a flag which is `far` metres away: 10 within 2 % of the way, none from 15 %. */
export const points = (off: number, far: number) => Math.round(10 * (1 - Math.max(0, Math.min(1, (off - 0.02 * far) / (0.13 * far)))));
/** A wind for golf: the one outside, but never more than 4 m/s. */
export const mild = ([x, z]: readonly [number, number]): [number, number] => { const v = Math.hypot(x, z), k = v > 4 ? 4 / v : 1; return [x * k, z * k]; };
