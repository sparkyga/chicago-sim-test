import type { Input } from '../core/input';
import type { Floor, World } from '../world/world';

export const RADIUS = 0.34, HEIGHT = 1.8, EYE = 1.66;
/** Size of the player's own body in first person: the eyes of the figure are lower than the camera. */
export const OWN = 1.045, WALK = 3.6;
const RUN = 9, SWIM = 2.4, GRAVITY = 20, JUMP = 6.6, STEP = 0.55, CLIMB_OUT = 2.6;

/** A walking person: vertical cylinder against walls, floors underfoot. */
export class Player {
  x = 0; y = 0; z = 0;
  vx = 0; vy = 0; vz = 0;
  yaw = 0; pitch = 0;
  grounded = false;
  swimming = false;
  autoRun = false;
  running = false;
  /** How fast one walks: some ways to walk are slower. */
  pace = WALK;
  /** What is underfoot. */
  on: Floor = { y: 0, cls: 0, kind: 'ground', prism: null };
  /** Smoothed eye height, so kerbs do not jolt the view. In the air it goes along with the body, or the neck would pass the camera at every take-off. */
  eyeY = EYE;
  /** How far a camera behind the player is late in a jump: it looks as if the figure went ahead of it. */
  late = 0;
  /** Where one stood in the last few metres on foot, to step back to out of a gap that has no way out. */
  private trail: [number, number, number][] = [];
  private pushing = 0;
  /** Wedged in with no place to step back to. Whoever says so on the screen takes it down again. */
  stuck = false;
  private was = { x: 0, y: 0, z: 0 };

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
    const speed = this.swimming ? SWIM : this.running ? RUN : this.pace;
    const l = Math.max(1, Math.hypot(f, r));
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const wx = ((-sin * f + cos * r) / l) * speed, wz = ((-cos * f - sin * r) / l) * speed;
    const n = Math.max(1, Math.ceil(dt / (1 / 90)));
    if (Math.hypot(this.x - this.was.x, this.y - this.was.y, this.z - this.was.z) > 0.01) this.trail.length = this.pushing = 0; // carried or put somewhere since
    const y0 = this.y;
    for (let i = 0; i < n; i++) this.step(dt / n, wx, wz, input);
    this.remember(dt, !!(f || r));
    const k = 1 - Math.exp(-18 * dt);
    if (!this.grounded && !this.swimming) { this.eyeY += this.y - y0; this.late -= this.y - y0; }
    this.was = { x: this.x, y: this.y, z: this.z };
    this.eyeY += (this.y + EYE - this.eyeY) * k;
    this.late = Math.max(-0.7, Math.min(0.7, this.late * (1 - k)));
    if (Math.abs(this.eyeY - this.y - EYE) > 0.7) this.eyeY = this.y + EYE + Math.sign(this.eyeY - this.y - EYE) * 0.7;
  }

  /** Keep the last places in mind, and step back to one if there is no way on, back or up from here. */
  private remember(dt: number, pushes: boolean) {
    const T = this.trail, l = T[T.length - 1];
    if (!l || Math.hypot(this.x - l[0], this.z - l[1]) > 0.5) { this.pushing = 0; if (this.grounded) { T.push([this.x, this.z, this.y]); if (T.length > 16) T.shift(); } return; }
    if (!pushes || this.swimming || (this.pushing += dt) < 1.2) return;
    this.pushing = 0.4;
    for (const jump of [false, true]) for (let k = 0; k < 8; k++) if (this.leads(Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4), jump)) return;
    const { x, y, z } = this;
    while (T.length) {
      const [u, w, v] = T.pop()!;
      if (Math.hypot(u - x, w - z) < 0.3 || Math.abs(v - y) > 8) continue;
      Object.assign(this, { x: u, y: v, z: w, vx: 0, vy: 0, vz: 0 });
      if ([0, 2, 4, 6].some((k) => this.leads(Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4), false))) return;
    }
    Object.assign(this, { x, y, z });
    this.pushing = -8;
    this.stuck = true;
  }
  /** Would one get anywhere in this direction? */
  private leads(dx: number, dz: number, jump: boolean): boolean {
    const { x, y, z, vx, vy, vz, grounded, swimming, on } = this, keys = { held: (...c: string[]) => jump && c.includes('Space') } as unknown as Input;
    for (let i = 0; i < 20; i++) this.step(1 / 60, dx * WALK, dz * WALK, keys);
    const far = Math.hypot(this.x - x, this.z - z) > 0.35;
    Object.assign(this, { x, y, z, vx, vy, vz, grounded, swimming, on });
    return far;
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

    // Near its edge the water is shallow enough to stand in, also at the foot of a harbor wall: out over that as well.
    const step = this.swimming || (s0.water && this.y < s0.y - 0.05) ? CLIMB_OUT : this.grounded ? STEP : 0.25;
    const move = Math.hypot(this.vx, this.vz) * h, parts = Math.max(1, Math.ceil(move / 0.16));
    for (let i = 0; i < parts; i++) {
      const { x, z } = this;
      this.slide(this.vx * h / parts, 0, step);
      this.slide(0, this.vz * h / parts, step);
      let p = W.collision.resolve(this.x, this.z, this.y, this.y + HEIGHT, RADIUS, step);
      // Squeezed out on the far side of a wall: stay, unless something has just moved onto the player.
      if (Math.hypot(p.x - x, p.z - z) > 0.6) { const q = W.collision.resolve(x, z, this.y, this.y + HEIGHT, RADIUS, step); if (!q.hx && !q.hz) { p = { ...q, hx: p.hx, hz: p.hz }; this.vx = this.vz = 0; } }
      if (p.hx || p.hz) {
        const hl = Math.hypot(p.hx, p.hz) || 1, nx = p.hx / hl, nz = p.hz / hl, d = this.vx * nx + this.vz * nz;
        if (d < 0) { this.vx -= d * nx; this.vz -= d * nz; }
      }
      [this.x, this.z] = W.fence(p.x, p.z);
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
