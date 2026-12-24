/** A ball in the air, bouncing and rolling: a baseball, the big soft one of the Chicago parks, the rubber one of the schoolyards.
 *  Nothing here draws or knows the map, so it can be checked with numbers. World metres: x east, y up, z south; seconds; radians. */
export type Make = 'hard' | 'big' | 'rubber';
export interface Ball {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  /** Backspin in radians per second. It decays, and turns into roll at the first bounce. */
  spin: number;
  /** How far the axis of the spin is tipped: positive bends the ball to the right of its way. */
  tilt: number;
  state: 'fly' | 'roll' | 'rest';
  t: number;
  /** Times it has touched something. */
  hits: number;
  /** What kind of ball; a baseball if left out. */
  make?: Make;
}

export const R = 0.0366, MPH = 0.44704, FEET = 3.28084;
/** What a kind of ball is like: radius, mass in kg, drag, whether its spin lifts it, and how lively it is: the share of a baseball's bounce, upward and along. */
export interface Stuff { r: number; m: number; drag: number; lift: boolean; up: number; along: number }
export const STUFF: Record<Make, Stuff> = {
  hard: { r: R, m: 0.145, drag: 0.318, lift: true, up: 1, along: 1 },
  /** 16 inches around: on grass it comes up 0.32 of the way it fell, and keeps 0.66 of its speed. */
  big: { r: 0.065, m: 0.28, drag: 0.43, lift: false, up: 0.32 / 0.42, along: 0.66 / 0.72 },
  /** On asphalt 0.62 and 0.8. */
  rubber: { r: 0.0365, m: 0.145, drag: 0.40, lift: false, up: 0.62 / 0.56, along: 1 },
};
/** Half the density of the air times the ball's cross-section over its mass. */
const thick = (s: Stuff) => (0.5 * 1.2 * Math.PI * s.r * s.r) / s.m, K: Record<Make, number> = { hard: thick(STUFF.hard), big: thick(STUFF.big), rubber: thick(STUFF.rubber) }, G = 9.81;
/** Radius of a ball. */
export const radius = (b: Ball) => STUFF[b.make ?? 'hard'].r;
/** Every ball moves in steps of this length, so that a forecast and the ball itself agree. */
export const STEP = 1 / 240;

/** What stops a ball. */
export interface Surroundings {
  /** Height of whatever lies under a point and not above y. */
  floor: (x: number, z: number, y: number) => number;
  /** Bounce of the floor there: share of the upward speed and of the speed along it that is kept, and slowing down while rolling in m/s². */
  ground: (x: number, z: number) => Ground;
  /** Called after each step with the place before it. May change the ball: walls, nets, roofs. */
  solid?: (b: Ball, x0: number, y0: number, z0: number) => void;
  /** Wind over the open city, metres per second in x and z. */
  wind: readonly [number, number];
  /** Height of the field, from which the shelter below is counted. Wrigley Field if left out. */
  level?: number;
  /** No stands around it: the wind reaches down to the grass. */
  open?: boolean;
}
export interface Ground { up: number; along: number; drag: number }
export const GRASS: Ground = { up: 0.42, along: 0.72, drag: 3 }, DIRT: Ground = { up: 0.5, along: 0.76, drag: 2.2 }, STREET: Ground = { up: 0.56, along: 0.8, drag: 1.1 }, SEATS: Ground = { up: 0.3, along: 0.42, drag: 7 }, SNOW: Ground = { up: 0.12, along: 0.4, drag: 11 };

/** The stands keep the wind off the field: `h` metres above it there is this share of it. In a park only the ground does. */
export const shelter = (h: number, open = false) => { const k = Math.min(1, Math.max(0, h / (open ? 12 : 24))), low = open ? 0.6 : 0.35; return low + (1 - low) * k * k * (3 - 2 * k); };
/** Wind that counts for the ball. A storm would make the game a lottery, so its effect levels off at about 20 mph. */
export function tamed([x, z]: readonly [number, number]): [number, number] { const v = Math.hypot(x, z), k = v > 0.01 ? (9.5 * Math.tanh(v / 9.5)) / v : 1; return [x * k, z * k]; }

/** The only help a batter gets: wind in the face counts half. `aim` is the heading from home over second base. */
export function halved([x, z]: readonly [number, number], aim: number): [number, number] { const ax = Math.sin(aim), az = -Math.cos(aim), out = x * ax + z * az, d = out < 0 ? -out / 2 : 0; return [x + ax * d, z + az * d]; }

/** Leave the bat at speed `v`, `up` above level and `side` to the right of the line to centre field, whose compass heading is `aim`. */
export function launch(x: number, y: number, z: number, aim: number, v: number, up: number, side: number, spin: number, tilt = 0, make: Make = 'hard'): Ball {
  const h = v * Math.cos(up), a = aim + side;
  return { x, y, z, vx: Math.sin(a) * h, vy: v * Math.sin(up), vz: -Math.cos(a) * h, spin, tilt, state: 'fly', t: 0, hits: 0, make };
}
/** Throw a ball so that it is at x, y, z after `t` seconds, for whoever tosses one to somebody else. It counts the drag in, roughly. */
export function lob(b: Ball, x: number, y: number, z: number, t: number) {
  const q = { ...b, spin: 0, tilt: 0, state: 'fly' as const, hits: 0 }, s: Surroundings = { floor: () => -1e9, ground: () => GRASS, wind: [0, 0] };
  let vx = (x - b.x) / t, vy = (y - b.y) / t + (G * t) / 2, vz = (z - b.z) / t;
  for (let n = 0; n < 4; n++) { Object.assign(q, { x: b.x, y: b.y, z: b.z, vx, vy, vz, t: 0, state: 'fly' }); for (let i = Math.round(t / STEP); i > 0; i--) step(q, s); vx += (x - q.x) / t; vy += (y - q.y) / t; vz += (z - q.z) / t; }
  Object.assign(b, { vx, vy, vz, spin: 0, tilt: 0, state: 'fly', hits: 0, t: 0 });
}

/** Height of the field at Wrigley. */
const FIELD = 5.9;

/** One step of `STEP` seconds. */
export function step(b: Ball, s: Surroundings) {
  if (b.state === 'rest') return;
  const dt = STEP, x0 = b.x, y0 = b.y, z0 = b.z, make = b.make ?? 'hard', S = STUFF[make], R = S.r;
  b.t += dt;
  if (b.state === 'fly') {
    const w = shelter(b.y - (s.level ?? FIELD), s.open), rx = b.vx - s.wind[0] * w, ry = b.vy, rz = b.vz - s.wind[1] * w, v = Math.hypot(rx, ry, rz) || 1e-6;
    // Drag and lift as measured for baseballs: lift grows with the spin, and so does drag, a little.
    const u = (Math.abs(b.spin) * R) / v, cd = S.drag + (S.lift ? 0.00028 * Math.abs(b.spin) : 0), cl = S.lift ? ((1.12 * u) / (0.583 + 2.333 * u)) * Math.sign(b.spin) : 0, d = K[make] * cd * v * dt, l = K[make] * cl * v * dt;
    const h = Math.hypot(rx, rz) || 1e-6, ux = rx / h, uz = rz / h, c = Math.cos(b.tilt), q = Math.sin(b.tilt) * v;
    b.vx += -rx * d + (-ux * ry * c - uz * q) * l;
    b.vy += -ry * d + h * c * l - G * dt;
    b.vz += -rz * d + (-uz * ry * c + ux * q) * l;
    b.spin *= 1 - 0.035 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    const f = s.floor(b.x, b.z, Math.max(y0, b.y) + 0.02) + R;
    if (b.y <= f && b.vy < 0) bounce(b, f, s.ground(b.x, b.z));
  } else {
    const v = Math.hypot(b.vx, b.vz), cut = (s.ground(b.x, b.z).drag + 0.0045 * v * v) * dt;
    if (v <= cut) { b.vx = b.vz = 0; b.state = 'rest'; return; }
    b.vx -= (b.vx / v) * cut; b.vz -= (b.vz / v) * cut;
    b.x += b.vx * dt; b.z += b.vz * dt;
    const f = s.floor(b.x, b.z, b.y + 0.12) + R;
    if (f < b.y - 0.06) { b.state = 'fly'; b.vy = 0; } else b.y = f; // over the edge of something
  }
  s.solid?.(b, x0, y0, z0);
}

function bounce(b: Ball, f: number, g: Ground) {
  const down = -b.vy, S = STUFF[b.make ?? 'hard'];
  b.y = f; b.hits++;
  // Backspin bites into the ground: a high fly stops almost where it lands, a ball hit on the ground skips on.
  const bite = Math.min(0.35, Math.max(0, b.spin) * 0.0012 * Math.min(1, down / 12));
  b.vx *= g.along * S.along - bite; b.vz *= g.along * S.along - bite;
  b.vy = down * g.up * S.up * (1 - Math.min(0.3, down * 0.009));
  b.spin *= 0.2; b.tilt = 0;
  if (b.vy < 0.75) { b.vy = 0; b.state = 'roll'; }
}

/** Throw a ball back from something upright. `nx`, `nz` points away from it; `keep` is the share of the speed into it that comes back, `slide` of the speed along it. */
export function deflect(b: Ball, nx: number, nz: number, keep: number, slide: number) {
  const into = b.vx * nx + b.vz * nz;
  if (into >= 0) return false;
  const tx = b.vx - into * nx, tz = b.vz - into * nz;
  b.vx = tx * slide - into * keep * nx; b.vz = tz * slide - into * keep * nz;
  b.vy *= 0.5 + 0.4 * slide; b.spin *= 0.2; b.tilt = 0; b.hits++;
  return true;
}

/** Follow a ball through open air down to a level: how far it would carry with nothing in the way, which is what people mean by the length of a home run. */
export function carry(b: Ball, level: number, wind: readonly [number, number], air: Pick<Surroundings, 'level' | 'open'> = {}): { d: number; t: number; x: number; z: number; top: number } {
  const q = { ...b }, s: Surroundings = { floor: () => -1e9, ground: () => GRASS, wind, ...air };
  let top = q.y;
  for (let i = 0; i < 12 / STEP && (q.y > level || q.vy > 0); i++) { step(q, s); if (q.y > top) top = q.y; }
  return { d: Math.hypot(q.x - b.x, q.z - b.z), t: q.t - b.t, x: q.x, z: q.z, top };
}
