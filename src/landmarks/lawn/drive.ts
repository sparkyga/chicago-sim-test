/** A golf ball from the tee to where it stops. No graphics here, so it can be played by tests.
 *  World metres: x east, y up, z south. */
export interface Club { id: string; name: string; /** Yards of a clean hit in still air, roughly. */ yards: number; /** Ball speed in m/s, launch angle, spin in rad/s. */ v: number; up: number; spin: number }
export const YARD = 0.9144;
export const CLUBS: Club[] = [
  { id: 'wedge', name: 'Wedge', yards: 60, v: 25.4, up: 0.80, spin: 620 },
  { id: 'iron', name: 'Iron', yards: 112, v: 37.6, up: 0.45, spin: 640 },
  { id: 'hybrid', name: 'Hybrid', yards: 162, v: 48.6, up: 0.30, spin: 480 },
  { id: 'wood', name: 'Wood', yards: 191, v: 54.8, up: 0.245, spin: 400 },
  { id: 'driver', name: 'Driver', yards: 232, v: 67.6, up: 0.222, spin: 275 },
];
/** Seconds from the start of the swing to the top, where letting go is right. */
export const TOP = 1.05;

export interface Shot { x: number; y: number; z: number; vx: number; vy: number; vz: number; spin: number; /** Spin axis tipped to the side: positive bends the ball to the right. */ side: number; state: 'fly' | 'roll' | 'rest'; t: number; /** Where it came down first. */ land: [number, number] | null; net: boolean }
export interface Field { ground: (x: number, z: number) => number; /** Metres per second, world x and z. */ wind: [number, number]; /** True where the ball has hit a net on its way from the first point to the second. */ net?: (x0: number, z0: number, x1: number, z1: number, y: number) => boolean }

const G = 9.81, R = 0.02135, KD = (0.5 * 1.2 * Math.PI * R * R) / 0.0459;
export const STEP = 1 / 200;

/** What a release does: `early` is seconds before (negative) or after the top. Returns the share of the full speed and the bend. */
export function timing(early: number) {
  const e = Math.max(0, Math.abs(early) - 0.01), short = early < 0 ? Math.min(1, e / 0.75) : Math.min(1, e / 0.55);
  return { power: 1 - 0.62 * short ** 1.15, bend: Math.max(-0.42, Math.min(0.42, -Math.sign(early) * e * 1.55)), clean: e === 0 };
}

/** Hit a ball. `yaw` is a heading as the player uses it: 0 north, positive to the left. */
export function hit(club: Club, at: [number, number, number], yaw: number, early: number, rnd: () => number = Math.random): Shot {
  const q = timing(early), g = () => rnd() + rnd() + rnd() - 1.5, v = club.v * q.power * (1 + g() * 0.014), face = yaw - q.bend * 0.10 + g() * 0.006, up = club.up * (1 + g() * 0.03) * (0.9 + 0.1 * q.power), h = v * Math.cos(up);
  return { x: at[0], y: at[1], z: at[2], vx: -Math.sin(face) * h, vy: v * Math.sin(up), vz: -Math.cos(face) * h, spin: club.spin * (0.8 + 0.2 * q.power), side: q.bend + g() * 0.02, state: 'fly', t: 0, land: null, net: false };
}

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
    const g = f.ground(s.x, s.z);
    if (s.y <= g + R && s.vy < 0) {
      s.land ??= [s.x, s.z];
      s.y = g + R;
      const up = -s.vy, keep = Math.max(0.12, 0.62 - 0.0004 * s.spin - 0.012 * up);
      s.vx *= keep; s.vz *= keep; s.vy = up * 0.26; s.spin *= 0.45; s.side *= 0.3;
      if (s.vy < 0.7) { s.vy = 0; s.state = 'roll'; }
    }
  } else {
    const v = Math.hypot(s.vx, s.vz), e = 0.4, gx = (f.ground(s.x + e, s.z) - f.ground(s.x - e, s.z)) / (2 * e), gz = (f.ground(s.x, s.z + e) - f.ground(s.x, s.z - e)) / (2 * e), cut = (1.55 + 0.06 * v) * dt;
    if (v <= cut) { s.vx = s.vz = 0; s.state = 'rest'; return; }
    s.vx -= (s.vx / v) * cut + gx * 7 * dt; s.vz -= (s.vz / v) * cut + gz * 7 * dt;
    s.x += s.vx * dt; s.z += s.vz * dt; s.y = f.ground(s.x, s.z) + R;
  }
  if (!s.net && f.net?.(x0, z0, s.x, s.z, s.y)) { s.net = true; s.x = x0; s.z = z0; s.vx *= -0.06; s.vz *= -0.06; s.vy *= 0.3; s.spin = 0; }
}

export function fly(s: Shot, f: Field, limit = 25) { for (let k = 0; k * STEP < limit && s.state !== 'rest'; k++) step(s, f); return s; }
