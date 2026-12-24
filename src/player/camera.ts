import type { PerspectiveCamera } from 'three';
import type { World } from '../world/world';

/** First and third person view. The third-person camera is pulled in by walls. */
export class Rig {
  /** Current distance behind the focus. */
  dist = 0;
  private fy = 0;
  private fresh = true;

  constructor(private cam: PerspectiveCamera, private world: World) {}

  /** Skip smoothing on the next frame, after a teleport. */
  cut() { this.fresh = true; this.left = this.span = 0; }

  /** What is looked at has just jumped, onto a vehicle or off it: get there within so many seconds. Farther than a few steps it is a cut. */
  glide(seconds = 0.45) { this.due = seconds; }
  private due = 0; private left = 0; private span = 0;
  /** What was looked at last, and how far that was from what should have been: place and turn. */
  private readonly last = [0, 0, 0, 0]; private readonly off = [0, 0, 0, 0];
  private ease(dt: number, x: number, y: number, z: number, yaw: number) {
    const l = this.last, o = this.off;
    if (this.due) {
      const d = Math.hypot(l[0] - x, l[1] - y, l[2] - z);
      if (d < 8 && !this.fresh) { this.left = this.span = this.due; o[0] = l[0] - x; o[1] = l[1] - y; o[2] = l[2] - z; o[3] = Math.atan2(Math.sin(l[3] - yaw), Math.cos(l[3] - yaw)); } else this.left = 0;
      this.due = 0;
    }
    this.left = Math.max(0, this.left - dt);
    const t = this.span ? this.left / this.span : 0, k = t * t * (3 - 2 * t);
    l[0] = x + o[0] * k; l[1] = y + o[1] * k; l[2] = z + o[2] * k; l[3] = yaw + o[3] * k;
    return l;
  }

  first(x: number, y: number, z: number, yaw: number, pitch: number, roll = 0, dt = 0) {
    [x, y, z, yaw] = this.ease(dt, x, y, z, yaw);
    this.dist = 0.3; // third person pulls back from here
    this.fy = y;
    this.fresh = false;
    this.cam.position.set(x, y, z);
    this.cam.rotation.set(pitch, yaw, roll);
  }

  third(dt: number, x: number, y: number, z: number, yaw: number, pitch: number, dist: number, side = 0, roll = 0) {
    x += Math.cos(yaw) * side; z -= Math.sin(yaw) * side;
    [x, y, z, yaw] = this.ease(dt, x, y, z, yaw);
    if (this.fresh) { this.fy = y; this.dist = dist; this.fresh = false; }
    this.fy += (y - this.fy) * (1 - Math.exp(-14 * dt));
    if (Math.abs(this.fy - y) > 1.2) this.fy = y + Math.sign(this.fy - y) * 1.2;
    const cp = Math.cos(pitch), bx = Math.sin(yaw) * cp, by = -Math.sin(pitch), bz = Math.cos(yaw) * cp, fx = x, fz = z;
    let far = dist;
    for (let d = 0.5; d <= dist + 0.3; d += 0.12) if (!this.clear(fx + bx * d, this.fy + by * d, fz + bz * d)) { far = Math.max(0.35, d - 0.55); break; }
    this.dist += (far - this.dist) * (1 - Math.exp(-(far < this.dist ? 40 : 3.5) * dt));
    if (this.dist > far + 0.2) this.dist = far + 0.2;
    this.cam.position.set(fx + bx * this.dist, this.fy + by * this.dist, fz + bz * this.dist);
    this.cam.rotation.set(pitch, yaw, roll);
  }

  private clear(x: number, y: number, z: number) {
    const W = this.world, s = W.surface(x, z);
    return y > s.y + 0.22 && !W.collision.blocked(x, z, y - 0.16, y + 0.16) && !W.slab(x, z, y - 0.16, y + 0.16);
  }
}
