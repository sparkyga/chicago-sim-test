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
    const c = Math.cos(yaw), s = Math.sin(yaw), cp0 = Math.cos(pitch), cut = this.fresh;
    if (this.fresh) { this.fy = y; this.dist = dist; this.fresh = false; }
    this.fy += (y - this.fy) * (1 - Math.exp(-14 * dt));
    if (Math.abs(this.fy - y) > 1.2) this.fy = y + Math.sign(this.fy - y) * 1.2;
    // Over the shoulder, unless a wall stands there.
    let over = side;
    while (over > 0 && !this.clear(x + c * over, this.fy, z - s * over)) over = Math.max(0, over - 0.05);
    this.side = cut ? over : this.side + (over - this.side) * (1 - Math.exp(-(over < this.side ? 40 : 4) * dt));
    // A trunk that hides whoever is on foot: not when one only passes it, but after a moment the view comes smoothly to this side of it, or leans past one right behind the back.
    const hid = side > 0 && !this.right && !this.back && this.stem(x, y, z, c, s, cp0, dist);
    this.hid = hid ? (cut ? 0.6 : Math.min(0.6, this.hid + dt)) : cut ? 0 : Math.max(0, this.hid - dt);
    const lean = this.hid > 0.25 ? this.past : 0; this.lean = cut ? lean : this.lean + (lean - this.lean) * (1 - Math.exp(-5 * dt)); if (Math.abs(this.lean) < 0.01) this.lean = 0;
    // And farther aside for that, or where a game wants it, as far as there is room.
    let aside = this.right + this.lean;
    while (aside && !this.clear(x + c * (this.side + aside), this.fy, z - s * (this.side + aside))) aside = Math.abs(aside) < 0.05 ? 0 : aside - Math.sign(aside) * 0.05;
    const off = this.side + aside, cp = Math.cos(pitch), bx = s * cp, by = -Math.sin(pitch), bz = c * cp, fx = x + c * off, fz = z - s * off;
    let far = dist;
    for (let d = 0.3; d <= dist + 0.3; d += 0.12) if (!this.clear(fx + bx * d, this.fy + by * d, fz + bz * d)) { far = Math.max(0.12, d - 0.45); break; }
    // And not behind a fence of boards either, unless it looks over it.
    const D = dist + 0.3; for (const f of this.world.collision.fences(fx + bx * D * 0.5, fz + bz * D * 0.5, D * 0.5)) {
      if (!f.blind) continue; const ex = f.bx - f.ax, ez = f.bz - f.az, n = bx * ez - bz * ex; if (Math.abs(n) < 1e-6) continue;
      const d = ((f.ax - fx) * ez - (f.az - fz) * ex) / n, u = ((f.ax - fx) * bz - (f.az - fz) * bx) / n; if (d > 0 && d < D && u > -0.03 && u < 1.03 && this.fy + by * d < f.y1 + 0.2) far = Math.min(far, Math.max(0.4, d - 0.3));
    }
    const goal = this.hid > 0.25 ? Math.min(far, this.before) : far; if (cut) this.dist = goal;
    this.dist += (goal - this.dist) * (1 - Math.exp(-(far < this.dist ? 40 : goal < this.dist ? 6 : 3.5) * dt));
    if (this.dist > far + 0.2) this.dist = far + 0.2;
    this.cam.position.set(fx + bx * this.dist, this.fy + by * this.dist, fz + bz * this.dist);
    this.cam.rotation.set(pitch, yaw, roll);
  }

  /** Behind somebody there is nothing right before the lens, so the picture can begin farther out: finer depth, and leaves one flies through do not fill the view. Up in the air more so. */
  get open() {
    const { x, y, z } = this.cam.position, W = this.world; if (this.dist < 1.6) return undefined;
    const near = this.dist > 7 && y > W.surface(x, z).y + 25 ? 0.8 : 0.3, r = near * 1.9;
    return y - r > W.surface(x, z).y && !W.collision.tight(x, z, y - r, y + r, r) && !W.slab(x, z, y - r, y + r) ? near : undefined;
  }

  /** Seconds that a trunk has stood before the player, how far back the view can be on this side of it, or how far it has to lean to see past, and how far it leans now. */
  private hid = 0; private before = Infinity; private past = 0; private lean = 0;
  /** Does a trunk come between the view, where it would be without it, and the player? */
  private stem(x: number, y: number, z: number, c: number, s: number, cp: number, dist: number) {
    const off = this.side, D = dist * cp; let before = Infinity, past = 0, hid = false; if (D < 1.2) return false;
    for (const q of this.world.collision.columns(x + (s * D + c * off) / 2, z + (c * D - s * off) / 2, D / 2 + 0.7)) {
      if (q.r < 0.14 || q.y1 < y + 0.6 || q.y0 > y) continue; // lamps and signs are thin enough to see past
      const dx = q.x - x, dz = q.z - z, back = dx * s + dz * c, wide = dx * c - dz * s, at = (off * back) / D; // how far behind the player it stands, and how far to the right
      if (back < 0.35 || back > D + q.r + 0.2 || Math.abs(wide - at) > q.r + (back > D * 0.9 ? 0.2 : 0.1)) continue;
      hid = true; const d = back - q.r * 1.2 - 0.2; if (d > 0.9) { before = Math.min(before, d / cp); continue; } // any closer and the player would fade out
      const room = (q.r + 0.2) * D / back, to = [(wide * D) / back + room, (wide * D) / back - room].sort((m, n) => Math.abs(m - off) - Math.abs(n - off))[0]; if (Math.abs(to) < 2.2) past = to - off;
    }
    if (hid) { this.before = before; this.past = past; } return hid;
  }

  /** Nothing solid there. */
  clear(x: number, y: number, z: number) {
    const W = this.world, s = W.surface(x, z);
    return y > s.y + 0.22 && !W.collision.tight(x, z, y - 0.16, y + 0.16, ROOM) && !W.slab(x, z, y - 0.16, y + 0.16);
  }
}
