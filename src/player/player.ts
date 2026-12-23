import type { Input } from '../core/input';
import type { Floor, World } from '../world/world';

export const RADIUS = 0.34, HEIGHT = 1.8, EYE = 1.66;
const WALK = 3.6, RUN = 9, SWIM = 2.4, GRAVITY = 20, JUMP = 6.6, STEP = 0.55, CLIMB_OUT = 2.6;

/** A walking person: vertical cylinder against walls, floors underfoot. */
export class Player {
  x = 0; y = 0; z = 0;
  vx = 0; vy = 0; vz = 0;
  yaw = 0; pitch = 0;
  grounded = false;
  swimming = false;
  autoRun = false;
  running = false;
  /** What is underfoot. */
  on: Floor = { y: 0, cls: 0, kind: 'ground', prism: null };
  /** Smoothed eye height, so kerbs do not jolt the view. */
  eyeY = EYE;

  constructor(private world: World) {}

  /** Put the player on the street, on a bridge over water, or on a roof if a building is there. */
  place(x: number, z: number, yaw = this.yaw) {
    [this.x, this.z] = this.world.clampToPlay(x, z);
    this.yaw = yaw;
    this.vx = this.vy = this.vz = 0;
    const s = this.world.surface(this.x, this.z), up = this.world.floor(this.x, this.z, 1e4);
    this.y = up.kind === 'roof' || s.water ? up.y : this.world.floor(this.x, this.z, s.y + 0.6).y;
    if (s.water && up.kind === 'water') this.y = Math.max(this.y, s.y - 1.3);
    this.eyeY = this.y + EYE;
  }

  update(dt: number, input: Input) {
    let [f, r] = input.move();
    if (f < -0.4) this.autoRun = false;
    if (this.autoRun) f = 1;
    const turn = (input.held('ArrowLeft') ? 1 : 0) - (input.held('ArrowRight') ? 1 : 0);
    this.yaw += turn * 1.9 * dt;
    this.running = input.held('ShiftLeft', 'ShiftRight');
    const speed = this.swimming ? SWIM : this.running ? RUN : WALK;
    const l = Math.max(1, Math.hypot(f, r));
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const wx = ((-sin * f + cos * r) / l) * speed, wz = ((-cos * f - sin * r) / l) * speed;
    const n = Math.max(1, Math.ceil(dt / (1 / 90)));
    for (let i = 0; i < n; i++) this.step(dt / n, wx, wz, input);
    this.eyeY += (this.y + EYE - this.eyeY) * (1 - Math.exp(-18 * dt));
    if (Math.abs(this.eyeY - this.y - EYE) > 0.7) this.eyeY = this.y + EYE + Math.sign(this.eyeY - this.y - EYE) * 0.7;
  }

  private step(h: number, wx: number, wz: number, input: Input) {
    const W = this.world;
    const k = 1 - Math.exp(-(this.grounded ? 14 : this.swimming ? 5 : 2.5) * h);
    this.vx += (wx - this.vx) * k;
    this.vz += (wz - this.vz) * k;
    const s0 = W.surface(this.x, this.z);
    this.swimming = s0.water && this.y < s0.y - 0.9;
    if (this.swimming) {
      const target = s0.y - 1.3;
      this.vy += ((Math.max(target, s0.y - W.depth(this.x, this.z, s0.cls)) - this.y) * 6 - this.vy) * (1 - Math.exp(-6 * h));
    } else this.vy -= GRAVITY * h;
    if (this.grounded && input.held('Space') && !this.swimming) { this.vy = JUMP; this.grounded = false; }

    const step = this.swimming ? CLIMB_OUT : this.grounded ? STEP : 0.25;
    const move = Math.hypot(this.vx, this.vz) * h, parts = Math.max(1, Math.ceil(move / 0.16));
    for (let i = 0; i < parts; i++) {
      this.slide(this.vx * h / parts, 0, step);
      this.slide(0, this.vz * h / parts, step);
      const p = W.collision.resolve(this.x, this.z, this.y, this.y + HEIGHT, RADIUS, step);
      if (p.hx || p.hz) {
        const hl = Math.hypot(p.hx, p.hz) || 1, nx = p.hx / hl, nz = p.hz / hl, d = this.vx * nx + this.vz * nz;
        if (d < 0) { this.vx -= d * nx; this.vz -= d * nz; }
      }
      [this.x, this.z] = W.clampToPlay(p.x, p.z);
    }
    const from = this.y;
    this.y += this.vy * h;
    if (this.vy > 0) {
      const c = W.ceiling(this.x, this.z, this.y + 0.9);
      if (this.y + HEIGHT > c) { this.y = c - HEIGHT; this.vy = 0; }
    }
    this.on = W.floor(this.x, this.z, Math.max(from, this.y) + step + 0.02); // from where the fall began, or a fast one would pass through a roof
    const floor = this.on.y;
    if (this.y <= floor) {
      this.y = floor;
      this.vy = Math.max(0, this.vy);
      this.grounded = !this.swimming;
    } else if (this.grounded && this.vy <= 0 && this.y - floor < 0.4) this.y = floor; // stay glued when walking down
    else this.grounded = false;
  }

  /** Move along one axis unless the ground ahead rises more than a step. */
  private slide(dx: number, dz: number, step: number) {
    const x = this.x + dx, z = this.z + dz;
    const s = this.world.surface(x, z), y = s.water ? this.y : Math.max(this.y, s.y); // the head goes up with the ground, or a slope under a bridge would wedge it in
    if ((!s.water && s.y > this.y + step) || this.world.slab(x, z, y + step, y + HEIGHT - 0.1)) { if (dx) this.vx = 0; else this.vz = 0; return; }
    this.x = x;
    this.z = z;
  }
}
