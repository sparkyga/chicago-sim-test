import { C } from '../../world/classes';
import type { Drive, Vehicle } from '../vehicles';

const { min, max, abs, exp, ceil, atan2, sin, cos, PI } = Math;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 before a, 1 after b, smooth between. */
export const soft = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wrap = (a: number) => atan2(sin(a), cos(a));
/** Share of the way that something with a delay of `t` seconds covers in dt. */
export const lag = (dt: number, t: number) => 1 - exp(-dt / t);

/** Something that follows late and swings past its goal: a car body on its springs, a trunk above the hips. */
export class Spring {
  x = 0; v = 0;
  /** `hz` how quickly it answers, `firm` 1 without swinging past, 0.3 for something loose. */
  to(goal: number, hz: number, firm: number, dt: number) {
    const n = max(1, ceil(dt / 0.008)), h = dt / n, w = 2 * PI * hz, k = w * w, c = 2 * firm * w;
    for (let i = 0; i < n; i++) { this.v += ((goal - this.x) * k - this.v * c) * h; this.x += this.v * h; }
    return this.x;
  }
  /** Kept between two stops. */
  within(a: number, b: number) { if (this.x < a) { this.x = a; this.v = max(0, this.v); } else if (this.x > b) { this.x = b; this.v = min(0, this.v); } return this.x; }
  set(x: number) { this.x = x; this.v = 0; }
}

/** Ground that shakes whoever rolls over it: height of its bumps in metres, by class. Pavement has next to none. */
const ROUGH = new Float32Array(64);
for (const [c, h] of [[C.LAWN, 0.007], [C.GRASS, 0.008], [C.MEADOW, 0.013], [C.WOODS, 0.016], [C.FLOWERS, 0.012], [C.SAND, 0.008], [C.ROCK, 0.018], [C.BALLAST, 0.02], [C.DIRT, 0.01], [C.PITCH, 0.005], [C.INFIELD, 0.005], [C.PATH, 0.003], [C.PLAZA, 0.0015], [C.PAVED, 0.0015], [C.BOARDWALK, 0.004], [C.TIES, 0.02], [C.STEPS, 0.02]]) ROUGH[c] = h;

/** What a rider feels of a vehicle, once a frame: worked out from how it has moved, whoever or whatever moves it, and from what the driver wants of it. */
export class Feel {
  /** Metres a second ahead; how that changes; turning to the left in rad/s; the pull of a turn to the left in m/s². */
  v = 0; a = 0; w = 0; c = 0;
  /** Angle of the front wheels to the left; right side down; nose up. */
  steer = 0; roll = 0; pitch = 0;
  /** The driver: throttle from -1 (back) to 1, wheel from -1 (right) to 1 (left), brake from 0 to 1, with everything there is. */
  gas = 0; hand = 0; brake = 0; flat = false; jump = false;
  /** Somebody is driving; seconds since they began; seconds it has stood still; seconds on the way. */
  live = false; on = 0; still = 9; going = 0;
  /** Seconds off the ground, speed upward, seconds since it came down, and how hard that was in m/s. */
  air = 0; vy = 0; down = 9; hit = 0;
  /** Metres covered, and seconds. */
  far = 0; t = Math.random() * 20;
  /** Up and down of the ground under the wheels in this moment, beyond a smooth slope: metres and how rough it is. */
  bump = 0; rough = 0;
  /** What was knocked up or down in this frame, in metres: a curb, a landing. The rest of the body takes it up on springs. */
  jolt = 0;
  /** The same as a shove, in m/s: how much faster or slower it goes up than a moment ago, the other way round. For whatever stands on it with soft knees. */
  kick = 0;
  /** Seconds since the horn was pressed. */
  horn = 9;
  private y = NaN; private up = 0; private yaw = 0; private was = 0; private low = 0;

  /** Start again: it has been put somewhere. */
  reset() { this.y = NaN; this.a = this.w = this.c = this.air = this.jolt = 0; this.down = 9; this.still = 9; }

  update(dt: number, v: Vehicle, q: Drive) {
    if (!(dt > 0)) return;
    this.t += dt; this.horn += dt;
    const s = v.speed, k = lag(dt, 0.07), fresh = Number.isNaN(this.y) || abs(v.y - this.y) > 2.5;
    if (fresh) { this.was = s; this.yaw = v.yaw; this.y = v.y; this.up = 0; }
    { const u = this.up; this.up += ((v.y - this.y) / dt - u) * lag(dt, 0.025); this.kick = fresh ? 0 : clamp(u - this.up, -4, 4); }
    this.a += (clamp((s - this.was) / dt, -16, 16) - this.a) * k; this.w += (clamp(wrap(v.yaw - this.yaw) / dt, -4, 4) - this.w) * k; this.c = clamp(s * this.w, -14, 14);
    this.v = s; this.steer = v.steer; this.roll = v.roll; this.pitch = v.pitch; this.vy = v.vy; this.far += s * dt;
    this.live = v.live; this.on = v.live ? this.on + dt : 0;
    const e = lag(dt, 0.05), back = q.fwd < 0 && s > 0.4, stop = q.brake && abs(s) > 0.1;
    this.gas += ((v.live && !back && !q.brake ? q.fwd : 0) - this.gas) * e; this.hand += ((v.live ? q.side : 0) - this.hand) * lag(dt, 0.06); this.brake += ((v.live && (back || stop) ? (stop ? 1 : -q.fwd) : 0) - this.brake) * e; this.flat = v.live && q.boost && q.fwd > 0.3; this.jump = v.live && q.jump;
    this.still = abs(s) < 0.15 ? this.still + dt : 0; this.going = abs(s) > 0.6 ? this.going + dt : 0;
    // Off the ground and down again.
    if (v.grounded) { if (this.air > 0.05) { this.hit = max(0, -this.low); this.down = 0; } else this.down += dt; this.air = 0; this.low = 0; } else { this.air += dt; this.low = min(this.low, v.vy); }
    // Knocks: what the slope does not explain. And the grain of the ground, by the metre.
    const rise = v.y - this.y, slope = sin(v.pitch) * s * dt;
    this.jolt = v.grounded && !fresh ? clamp(rise - slope, -0.3, 0.3) : 0; if (abs(this.jolt) < 0.002) this.jolt = 0;
    const r = v.grounded ? ROUGH[v.cls] : 0, x = this.far;
    this.rough += (r - this.rough) * lag(dt, 0.12);
    this.bump = this.rough * soft(0.3, 3, abs(s)) * (sin(x * 3.1) + 0.7 * sin(x * 5.3 + 1.3) + 0.5 * sin(x * 8.9 + 0.4));
    this.y = v.y; this.yaw = v.yaw; this.was = s;
  }
}
