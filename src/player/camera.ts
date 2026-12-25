import type { PerspectiveCamera } from 'three';
import type { World } from '../world/world';

/** Room the camera needs to its sides, or the picture would be cut open by a wall right beside it. */
const ROOM = 0.17;

/** First and third person view. The third-person camera is pulled in by walls. */
export class Rig {
  /** Current distance behind the focus. */
  dist = 0;
  private fy = 0;
  private side = 0;
  private fresh = true;
  /** Somebody moves the third-person view to the right and up for a while, in metres, and back to 0 afterwards. */
  right = 0; up = 0;
  /** And farther back. */
  back = 0;

  constructor(private cam: PerspectiveCamera, private world: World) {}

  /** Skip smoothing on the next frame, after a teleport. */
  cut() { this.fresh = true; this.left = this.span = 0; }

  /** What is looked at has just jumped, onto a vehicle or off it: get there within so many seconds. Farther than a few steps it is a cut. */
  glide(seconds = 0.45) { this.due = seconds; }
  private due = 0; private left = 0; private span = 0;
  /** Metres the view still has to go. */
  get away() { const t = this.span ? this.left / this.span : 0, k = t * t * (3 - 2 * t), o = this.off; return this.due ? 9 : Math.hypot(o[0], o[1], o[2]) * k; }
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
    [x, y, z, yaw] = this.ease(dt, x, y, z, yaw);
    y += this.up; dist += this.back;
    const c = Math.cos(yaw), s = Math.sin(yaw), cut = this.fresh;
    if (this.fresh) { this.fy = y; this.dist = dist; this.fresh = false; }
    this.fy += (y - this.fy) * (1 - Math.exp(-14 * dt));
    if (Math.abs(this.fy - y) > 1.2) this.fy = y + Math.sign(this.fy - y) * 1.2;
    // Over the shoulder, unless a wall stands there.
    let over = side;
    while (over > 0 && !this.clear(x + c * over, this.fy, z - s * over)) over = Math.max(0, over - 0.05);
    this.side = cut ? over : this.side + (over - this.side) * (1 - Math.exp(-(over < this.side ? 40 : 4) * dt));
    // And farther aside where a game wants it, as far as there is room.
    let aside = this.right;
    while (aside && !this.clear(x + c * (this.side + aside), this.fy, z - s * (this.side + aside))) aside = Math.abs(aside) < 0.05 ? 0 : aside - Math.sign(aside) * 0.05;
    const off = this.side + aside, cp = Math.cos(pitch), bx = s * cp, by = -Math.sin(pitch), bz = c * cp, fx = x + c * off, fz = z - s * off;
    let far = dist;
    for (let d = 0.3; d <= dist + 0.3; d += 0.12) if (!this.clear(fx + bx * d, this.fy + by * d, fz + bz * d)) { far = Math.max(0.12, d - 0.45); break; }
    // And not behind a fence of boards either, unless it looks over it.
    const D = dist + 0.3; for (const f of this.world.collision.fences(fx + bx * D * 0.5, fz + bz * D * 0.5, D * 0.5)) {
      if (!f.blind) continue; const ex = f.bx - f.ax, ez = f.bz - f.az, n = bx * ez - bz * ex; if (Math.abs(n) < 1e-6) continue;
      const d = ((f.ax - fx) * ez - (f.az - fz) * ex) / n, u = ((f.ax - fx) * bz - (f.az - fz) * bx) / n; if (d > 0 && d < D && u > -0.03 && u < 1.03 && this.fy + by * d < f.y1 + 0.2) far = Math.min(far, Math.max(0.4, d - 0.3));
    }
    this.dist += (far - this.dist) * (1 - Math.exp(-(far < this.dist ? 40 : 3.5) * dt));
    if (this.dist > far + 0.2) this.dist = far + 0.2;
    this.cam.position.set(fx + bx * this.dist, this.fy + by * this.dist, fz + bz * this.dist);
    this.cam.rotation.set(pitch, yaw, roll);
  }

  /** Nothing solid there. */
  clear(x: number, y: number, z: number) {
    const W = this.world, s = W.surface(x, z);
    return y > s.y + 0.22 && !W.collision.tight(x, z, y - 0.16, y + 0.16, ROOM) && !W.slab(x, z, y - 0.16, y + 0.16);
  }
}
