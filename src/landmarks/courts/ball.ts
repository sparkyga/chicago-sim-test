/** Basketball without graphics: flight, spin, rim, board, post, net and ground.
 *  Metres and seconds, y up. Nothing here knows about the screen, so tests can play thousands of shots. */

export const G = 9.81;
/** Ball radius, height of the rim, radius of the ring (middle of the wire) and of the wire. */
export const R = 0.12, RIM = 3.05, RING = 0.2366, WIRE = 0.009;
/** Board: face behind the ring's centre, thickness, half width, bottom and top. */
export const BOARD = { at: 0.381, thick: 0.05, half: 0.9, y0: 2.9, y1: 3.95 };
/** Free throws are taken this far from the ring's centre. */
export const LINE = 4.19;

export interface Hoop {
  /** Under the ring's centre, and the height of the ring in the world. */
  x: number; z: number; y: number;
  /** Unit vector from the board out into the court. */
  dx: number; dz: number;
  /** From the ring's centre back to the post. */
  back: number;
}
/** What the ball rolls on. */
export interface Ground {
  y: (x: number, z: number) => number;
  /** 1 on asphalt, less on grass or snow. */
  bounce: (x: number, z: number) => number;
  /** Chain-link around it. */
  walls?: Wall[];
}
/** A piece of fence: where it begins, its direction and length, and how high it goes in the world. */
export interface Wall { x: number; z: number; ux: number; uz: number; l: number; top: number }
export type Touch = 'floor' | 'rim' | 'board' | 'post' | 'net' | 'fence';

export class Ball {
  x = 0; y = R; z = 0;
  vx = 0; vy = 0; vz = 0;
  /** Spin, radians per second about each axis. */
  wx = 0; wy = 0; wz = 0;
  still = false;
  /** Touches since they were last read, with the speed of each. */
  readonly touches: { what: Touch; speed: number; hoop: Hoop | null }[] = [];
  /** The hoop whose ring the ball is dropping through. */
  private inside: Hoop | null = null;
  /** The last basket made. Whoever counts it sets it back to null. */
  made: Hoop | null = null;
  private jam = 0;
  private spare = 0;

  constructor(readonly hoops: Hoop[], readonly ground: Ground) {}

  place(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; this.vx = this.vy = this.vz = this.wx = this.wy = this.wz = 0; this.still = false; this.inside = this.made = null; this.jam = 0; this.touches.length = 0; }

  /** Move on by dt in steps of a 240th of a second. */
  step(dt: number) {
    if (this.still) return;
    this.spare = Math.min(0.1, this.spare + dt);
    while (this.spare >= H && !this.still) { this.spare -= H; this.tick(); }
  }

  private note(what: Touch, speed: number, hoop: Hoop | null) { if (this.touches.length < 12) this.touches.push({ what, speed, hoop }); }

  /** Bounce off something with this normal: bounciness and grip. The shell of the ball trades spin for speed. */
  private hit(nx: number, ny: number, nz: number, e: number, grip: number) {
    const vn = this.vx * nx + this.vy * ny + this.vz * nz;
    if (vn >= 0) return 0;
    // Speed of the ball's skin where it touches.
    const cx = this.vx - R * (this.wy * nz - this.wz * ny), cy = this.vy - R * (this.wz * nx - this.wx * nz), cz = this.vz - R * (this.wx * ny - this.wy * nx);
    const cn = cx * nx + cy * ny + cz * nz, tx = cx - cn * nx, ty = cy - cn * ny, tz = cz - cn * nz, t = Math.hypot(tx, ty, tz), jn = -(1 + e) * vn;
    this.vx += jn * nx; this.vy += jn * ny; this.vz += jn * nz;
    if (t > 1e-6) {
      const jt = Math.min(grip * jn, 0.4 * t) / t, jx = -tx * jt, jy = -ty * jt, jz = -tz * jt, k = 1.5 / R;
      this.vx += jx; this.vy += jy; this.vz += jz;
      this.wx -= k * (ny * jz - nz * jy); this.wy -= k * (nz * jx - nx * jz); this.wz -= k * (nx * jy - ny * jx);
    }
    return -vn;
  }

  private tick() {
    const y0 = this.y;
    this.vy -= G * H;
    this.x += this.vx * H; this.y += this.vy * H; this.z += this.vz * H;
    for (const h of this.hoops) {
      const ox = this.x - h.x, oz = this.z - h.z, top = this.y - h.y;
      if (ox * ox + oz * oz > 9 || top > 1.4) continue;
      this.around(h, ox, oz, top, y0 - h.y);
    }
    if (this.ground.walls) for (const w of this.ground.walls) {
      const dx = this.x - w.x, dz = this.z - w.z, d = dx * -w.uz + dz * w.ux;
      if (d > R || d < -R || this.y > w.top + R) continue;
      const t = dx * w.ux + dz * w.uz;
      if (t < -0.05 || t > w.l + 0.05) continue;
      // It gives, and takes most of the speed.
      const s = d < 0 ? -1 : 1, nx = -w.uz * s, nz = w.ux * s, k = R - d * s;
      this.x += nx * k; this.z += nz * k;
      const v = this.hit(nx, 0, nz, 0.34, 0.3);
      if (v > 0.4) this.note('fence', v, null);
    }
    const g = this.ground.y(this.x, this.z);
    if (this.y - R <= g) this.floor(g);
  }

  /** Everything that belongs to one basket. s runs out from the board, l along it, both from the ring's centre. */
  private around(h: Hoop, ox: number, oz: number, top: number, was: number) {
    const s = ox * h.dx + oz * h.dz, l = -ox * h.dz + oz * h.dx, d = Math.hypot(ox, oz);
    /** Push out of a solid along (ns, ny, nl) and bounce. */
    const push = (what: Touch, ns: number, ny: number, nl: number, gap: number, e: number, grip: number) => {
      const nx = ns * h.dx - nl * h.dz, nz = ns * h.dz + nl * h.dx;
      this.x += nx * gap; this.y += ny * gap; this.z += nz * gap;
      const v = this.hit(nx, ny, nz, e, grip);
      if (v > 0.15) this.note(what, v, h);
    };
    // Ring: a wire bent into a circle.
    if (d > 1e-5 && Math.abs(top) < R + WIRE) {
      const k = d - RING, m = Math.hypot(k, top);
      if (m < R + WIRE && m > 1e-5) push('rim', (k * s) / (d * m), top / m, (k * l) / (d * m), R + WIRE - m, 0.5, 0.4);
    }
    // Board and the bracket between board and ring: nearest point of a box.
    const box = (s0: number, s1: number, b0: number, b1: number, w: number, what: Touch, e: number) => {
      const ps = Math.max(s0, Math.min(s1, s)), pt = Math.max(b0, Math.min(b1, top)), pl = Math.max(-w, Math.min(w, l)), ds = s - ps, dt = top - pt, dl = l - pl, m = Math.hypot(ds, dt, dl);
      if (m < R && m > 1e-6) push(what, ds / m, dt / m, dl / m, R - m, e, 0.35);
    };
    if (s < 0.1) {
      box(-BOARD.at - BOARD.thick, -BOARD.at, BOARD.y0 - RIM, BOARD.y1 - RIM, BOARD.half, 'board', 0.66);
      box(-BOARD.at, -RING, -0.07, -0.01, 0.05, 'rim', 0.4);
      // Post, and the arm that carries the board.
      const ps = s + h.back, pd = Math.hypot(ps, l);
      if (top < 0.35 && pd < R + 0.08 && pd > 1e-5) push('post', ps / pd, 0, l / pd, R + 0.08 - pd, 0.6, 0.4);
      const as = Math.max(-h.back, Math.min(-BOARD.at - BOARD.thick, s)), at = top - 0.32, am = Math.hypot(s - as, at, l);
      if (am < R + 0.06 && am > 1e-5) push('post', (s - as) / am, at / am, l / am, R + 0.06 - am, 0.5, 0.4);
    }
    // Through the ring from above.
    if (was >= 0 && top < 0 && this.vy < 0 && d < RING) this.inside = h;
    if (this.inside !== h) return;
    if (top > 0.1 || d > RING + 0.05 && top > -0.2) { this.inside = null; return; }
    if (top < -0.02 && top > -0.5 && d < RING) {
      // The net takes the sideways speed out and slows the fall.
      const k = 1 - Math.exp(-9 * H), f = 1 - Math.exp(-13 * H);
      this.vx -= this.vx * k + ox * 0.12; this.vz -= this.vz * k + oz * 0.12;
      if (this.vy < -3) this.vy += (-3 - this.vy) * f;
    }
    if (top < -0.14) { this.note('net', Math.abs(this.vy), h); this.made = h; this.inside = null; }
  }

  private floor(g: number) {
    const b = this.ground.bounce(this.x, this.z);
    this.y = g + R;
    if (this.vy < -0.55) {
      const v = this.hit(0, 1, 0, 0.77 * b, 0.55);
      this.note('floor', v, null);
      return;
    }
    // Rolling: slowly on asphalt, soon over on grass.
    this.vy = 0;
    const v = Math.hypot(this.vx, this.vz), slow = (0.6 + 3.2 * (1 - b)) * H;
    if (v <= slow) { this.vx = this.vz = this.wx = this.wy = this.wz = 0; this.still = true; return; }
    const k = 1 - slow / v;
    this.vx *= k; this.vz *= k;
    this.wx = this.vz / R; this.wz = -this.vx / R; this.wy *= 0.99;
  }

  /** A ball that has come to rest between ring and board gets a nudge. */
  loosen(dt: number, rnd: () => number) {
    const high = !this.still && this.y - this.ground.y(this.x, this.z) > 1.5 && Math.hypot(this.vx, this.vy, this.vz) < 0.5;
    this.jam = high ? this.jam + dt : 0;
    if (this.jam < 0.7) return;
    this.jam = 0;
    const a = rnd() * 6.2832;
    this.vx += Math.cos(a) * 1.4; this.vz += Math.sin(a) * 1.4; this.vy += 1.2;
  }

  get speed() { return Math.hypot(this.vx, this.vy, this.vz); }
}
const H = 1 / 240;

/** Seconds from pressing to the top of the shooting motion. */
export const TOP = 0.68;
/** Share of launch speed gained per second of being late, lost per second of being early. */
const PULL = 0.38;
/** A shot aims this far beyond the middle of the ring, from every distance. The back of the ring and the board forgive more than the front does, so only then are
 *  the early and the late half of the gold worth about the same. */
const PAST = 0.045;

export interface Shot {
  /** Seconds between letting go and the top of the motion. Negative is early. */
  late: number;
  /** Radians off to the side, positive to the right, after the help has been taken off. */
  aside: number;
  /** Speed of the feet. */
  feet: number;
  /** A higher arc than usual: 1 is a jump shot. */
  steep?: number;
}

/** How far off the top of the motion a release may be and still go in most of the time, in seconds. For the size of the mark beside the ball. */
export const window = (d: number, feet = 0) => Math.max(0.012, Math.min(0.12, (0.21 / Math.max(1.4, d)) * (1 - 0.1 * Math.min(4, feet)))) * 1.02;

/** Looking roughly at a hoop is enough: small errors are forgiven and larger ones shrink. */
export const helped = (off: number) => Math.sign(off) * Math.max(0, Math.abs(off) - 0.06) * 0.45;

const normal = (rnd: () => number) => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.283185 * rnd());

/** Speed that takes the ball from here through a point, on a comfortable arc. `k` makes the arc steeper. */
function arc(d: number, h: number, k: number): [number, number] {
  const q = h / d, tan = (q + Math.sqrt(1 + q * q)) * k, v = Math.sqrt((G * d * d) / (2 * (d * tan - h)));
  return [v, v * tan];
}

/** Where the ball leaves the hands of someone standing at (x, z): a little in front, and never right under the ring. */
export function release(h: Hoop, x: number, z: number): [number, number] {
  const ox = h.x - x, oz = h.z - z, d = Math.hypot(ox, oz);
  if (d > 0.98) return [x + (ox / d) * 0.3, z + (oz / d) * 0.3];
  const k = Math.max(0, -(ox * h.dx + oz * h.dz)) < 0.15 || d < 0.05;
  return k ? [h.x + h.dx * 0.68, h.z + h.dz * 0.68] : [h.x - (ox / d) * 0.68, h.z - (oz / d) * 0.68];
}

/** Let go of the ball toward a hoop. The ball must already be where the hands release it. */
export function shoot(b: Ball, h: Hoop, s: Shot, rnd: () => number = Math.random) {
  const ox = h.x - b.x, oz = h.z - b.z, d = Math.hypot(ox, oz), rise = h.y - b.y, far = Math.max(0, d - 5);
  // A release far off the top is a wild one, or a ball held much too long would always go in off the glass.
  const pure = Math.abs(s.late) < 0.014 && s.feet < 0.6, wild = Math.max(0, Math.abs(s.late) - 0.05);
  const shaky = (pure ? 0.0015 + far * 0.0006 : 0.003 + 0.0035 * s.feet + far * 0.0011) + wild * 0.15;
  const power = 1 + PULL * s.late * (s.late < 0 ? 0.8 : 1) + normal(rnd) * shaky, side = s.aside + normal(rnd) * ((pure ? 0.002 + far * 0.0011 : 0.005 + 0.007 * s.feet + far * 0.0024) + wild * 0.5);
  let [vh, vy] = arc(d + PAST, rise, (1.42 - Math.min(0.24, 0.03 * far)) * (s.steep ?? 1));
  // From close in the ball has to go up steeply to clear the front of the ring.
  const up = rise + 0.62, high = Math.sqrt(2 * G * up);
  if (vy < high) { vy = high; vh = (d + 0.01) / (vy / G + Math.sqrt((2 * (up - rise)) / G)); }
  const a = Math.atan2(oz, ox) + side, v = vh * power;
  b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = vy * power;
  // Backspin: the top of the ball runs back toward the shooter.
  b.wx = -Math.sin(a) * 15; b.wy = 0; b.wz = Math.cos(a) * 15;
  b.still = false; b.made = null;
}

// ------------------------------------------------------------- off the glass --
/** A throw against the board: how fast, which way, and the least and the most power (1 is as computed) with which it touches the glass and drops in. */
export interface Bank { v: number; vy: number; a: number; lo: number; hi: number }
const TRY = new Map<Hoop, Ball>();
/** Would this throw go in, and touch the board on the way? Plays it through, which takes a thirtieth of a millisecond. */
function banks(h: Hoop, x: number, y: number, z: number, vx: number, vy: number, vz: number, a: number, spin: number) {
  let b = TRY.get(h);
  if (!b) { TRY.clear(); TRY.set(h, (b = new Ball([h], { y: () => h.y - 9, bounce: () => 0 }))); }
  b.place(x, y, z); b.vx = vx; b.vy = vy; b.vz = vz; b.wx = -Math.sin(a) * spin; b.wz = Math.cos(a) * spin;
  let glass = false;
  for (let i = 0; i < 180 && !b.made && !(b.vy < 0 && b.y < h.y - 0.3); i++) { b.step(1 / 60); glass ||= b.touches.some((q) => q.what === 'board'); b.touches.length = 0; }
  return !!b.made && glass;
}
const SOFT = 8;
/** Find the way in off the glass from here, or null where there is none: from beside or behind the board. */
export function bank(h: Hoop, x: number, y: number, z: number): Bank | null {
  // Out from the board and along it, from the middle of the ring.
  const ox = x - h.x, oz = z - h.z, s = ox * h.dx + oz * h.dz, l = -ox * h.dz + oz * h.dx, wall = R - BOARD.at;
  if (s < 0.2) return null;
  let best: Bank | null = null;
  for (const [up, k] of [[0.4, 0.62], [0.5, 0.55], [0.34, 0.72], [0.55, 0.48]]) {
    // The ball meets the board where the way in and the way out cross; on the way out it is only `k` times as fast.
    const lc = (l * -wall) / ((s - wall) * k - wall), px = h.x + h.dx * wall - h.dz * lc, pz = h.z + h.dz * wall + h.dx * lc, d = Math.hypot(px - x, pz - z), a = Math.atan2(pz - z, px - x), [v, vy] = arc(d, h.y + up - y, 1.22), ok = (p: number) => banks(h, x, y, z, Math.cos(a) * v * p, vy * p, Math.sin(a) * v * p, a, SOFT);
    // The longest stretch without a gap, first roughly, then its ends.
    let from = 0, lo = 0, hi = 0;
    const step = d > 1.8 ? 0.005 : 0.01;
    for (let p = 0.9; p < (d > 1.8 ? 1.1 : 1.2); p += step) if (ok(p)) { if (!from) from = p; if (p - from >= hi - lo) { lo = from; hi = p; } } else from = 0;
    if (!hi) continue;
    if (ok(lo - step / 2)) lo -= step / 2; if (ok(hi + step / 2)) hi += step / 2;
    if (!best || hi - lo > best.hi - best.lo) best = { v, vy, a, lo, hi };
    if (best.hi - best.lo > 0.06) break;
  }
  return best;
}
/** Throw it there. `late` is counted in halves of the gold: from -1 to 1 it goes in nearly always. */
export function glass(b: Ball, q: Bank, late: number, aside = 0, rnd: () => number = Math.random) {
  const p = (q.lo + q.hi) / 2 + ((q.hi - q.lo) / 2) * (late * 1.04 + normal(rnd) * 0.12), a = q.a + aside * 0.4;
  b.vx = Math.cos(a) * q.v * p; b.vz = Math.sin(a) * q.v * p; b.vy = q.vy * p;
  b.wx = -Math.sin(a) * SOFT; b.wy = 0; b.wz = Math.cos(a) * SOFT; b.still = false; b.made = null;
}

/** A missed ball takes its first bounce a little toward the player, so that nobody has to run after it all the time. `k` is how much. */
export function rebound(b: Ball, x: number, z: number, k = 0.4) {
  const d = Math.hypot(x - b.x, z - b.z) || 1, v = Math.max(1.6, Math.min(3, Math.hypot(b.vx, b.vz)));
  b.vx += (((x - b.x) / d) * v - b.vx) * k; b.vz += (((z - b.z) / d) * v - b.vz) * k;
}

/** After a basket the ball bounces back toward whoever made it, gently enough to walk into. */
export function kindly(b: Ball, x: number, z: number) {
  const d = Math.hypot(x - b.x, z - b.z);
  if (d < 0.4) return;
  const a = Math.atan2(z - b.z, x - b.x), v = Math.min(3.5, 0.7 + d * 0.55);
  b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v;
  b.wx = b.vz / R; b.wz = -b.vx / R;
}
