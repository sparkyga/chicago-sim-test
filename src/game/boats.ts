import type { World } from '../world/world';
import type { Drive, Vehicle } from './vehicles';

/** How boats drive and float. The wheels, wings and walls are elsewhere: this only turns keys into speed, heading, height and tilt. */
export class Hull {
  /** Seconds the water has been moving, for the waves. */
  t = Math.random() * 10;
  private tilt = 0;

  constructor(private v: Vehicle, private W: World) {}

  /** Back to rest, after being put somewhere. */
  still() { this.tilt = 0; }

  /** Throttle, rudder and grip: sets vx, vz and yaw. */
  drive(h: number, q: Drive) {
    const V = this.v, d = V.def, u = this.engine(h, q), turn = Math.max(0.25 * Math.abs(q.fwd), 0.7 * Math.abs(q.side) /* bow thruster: on the spot */, Math.min(1, Math.abs(V.speed) / 5)) * (V.speed < -0.3 ? -1 : 1);
    const lock = Math.min(d.lock, Math.atan((d.grip * 4.5 * d.base) / Math.max(1, V.speed * V.speed)));
    V.steer += (q.side * lock - V.steer) * (1 - Math.exp(-4 * h));
    V.yaw += (Math.max(4, Math.abs(V.speed)) / d.base) * Math.tan(V.steer) * turn * 0.42 * h;
    const s = Math.sin(V.yaw), c = Math.cos(V.yaw), lat = (V.vx * c - V.vz * s) * Math.exp(-d.grip * h);
    V.vx = -s * u + c * lat; V.vz = -c * u - s * lat;
    if (V.grounded && q.jump && d.jump) { V.vy = d.jump; V.grounded = false; }
  }

  private engine(h: number, q: Drive) {
    const V = this.v, d = V.def, max = q.boost ? d.fast : d.top;
    let v = V.speed;
    if (q.brake) v -= Math.sign(v) * Math.min(Math.abs(v), d.brake * h);
    else if (q.fwd > 0) v += v < max ? d.accel * (v < 0 ? 2 : Math.max(0.12, Math.min(1, ((max - v) / max) * 2.2))) * h : -Math.min(v - max, 3 * h);
    else if (q.fwd < 0) v = v > 0.4 ? Math.max(0, v - d.brake * h) : Math.max(-d.back, v - d.accel * 0.6 * h);
    else v -= Math.sign(v) * Math.min(Math.abs(v), (0.7 + Math.abs(v) * 0.12) * h);
    return v;
  }

  /** Height, pitch and roll on the water. */
  float(h: number) {
    const V = this.v, d = V.def, level = this.W.surface(V.x, V.z).y, [bob, p, r] = this.waves(level), plane = Math.min(1, Math.abs(V.speed) / d.fast);
    this.t += h;
    V.vy -= 12 * h;
    V.y += V.vy * h;
    if (V.y <= bob || V.grounded) { if (!V.grounded && V.vy < -2) V.bump = Math.max(V.bump, 0.3); V.y += (bob + plane * 0.14 - V.y) * (1 - Math.exp(-8 * h)); V.vy = 0; V.grounded = true; }
    V.pitch += (p + plane * 0.11 - (V.grounded ? 0 : V.vy * 0.05) - V.pitch) * (1 - Math.exp(-5 * h));
    this.tilt += (r - V.steer * Math.min(1, Math.abs(V.speed) / 9) * 0.5 - this.tilt) * (1 - Math.exp(-5 * h));
    V.roll = this.tilt;
  }

  /** Height, pitch and roll of the water at the hull. */
  private waves(level: number): [number, number, number] {
    const V = this.v, A = 0.02 + 0.16 * this.W.open(V.x, V.z) * Math.min(1, V.wind / 9), t = this.t, s = 9 / V.def.base;
    return [level + A * (Math.sin(t * 1.5 + V.x * 0.12) + 0.5 * Math.sin(t * 2.3 + V.z * 0.2)), A * 0.32 * Math.sin(t * 1.7 + 0.9) * Math.min(1.3, s / 3), A * 0.4 * Math.sin(t * 1.25 + V.z * 0.1) * Math.min(1.3, s / 3)];
  }
}
