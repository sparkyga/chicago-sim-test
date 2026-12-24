import type { PerspectiveCamera } from 'three';
import type { World } from '../world/world';

/** First and third person view. The third-person camera is pulled in by walls. */
export class Rig {
  /** Current distance behind the focus. */
  dist = 0;
  private fy = 0;
  private fresh = true;
  /** Somebody moves the third-person view to the right and up for a while, in metres, and back to 0 afterwards. */
  right = 0; up = 0;

  constructor(private cam: PerspectiveCamera, private world: World) {}

  /** Skip smoothing on the next frame, after a teleport. */
  cut() { this.fresh = true; }

  first(x: number, y: number, z: number, yaw: number, pitch: number, roll = 0) {
    this.dist = 0.3; // third person pulls back from here
    this.fy = y;
    this.fresh = false;
    this.cam.position.set(x, y, z);
    this.cam.rotation.set(pitch, yaw, roll);
  }

  third(dt: number, x: number, y: number, z: number, yaw: number, pitch: number, dist: number, side = 0, roll = 0) {
    side += this.right; y += this.up;
    if (this.fresh) { this.fy = y; this.dist = dist; this.fresh = false; }
    this.fy += (y - this.fy) * (1 - Math.exp(-14 * dt));
    if (Math.abs(this.fy - y) > 1.2) this.fy = y + Math.sign(this.fy - y) * 1.2;
    const cp = Math.cos(pitch), bx = Math.sin(yaw) * cp, by = -Math.sin(pitch), bz = Math.cos(yaw) * cp, fx = x + Math.cos(yaw) * side, fz = z - Math.sin(yaw) * side;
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
