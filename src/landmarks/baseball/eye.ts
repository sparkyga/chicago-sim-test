import * as THREE from 'three';
import type { Game } from '../../game/game';

/** A camera on soft springs: it starts without a jolt, does not swing past its goal, and cuts when told to. */
type V = { x: number; y: number; z: number };
const XYZ = ['x', 'y', 'z'] as const, want = new THREE.Vector3(), to = new THREE.Vector3();
/** Move `q` to `goal` with `v` as its speed; `w` is how stiff the spring is. */
export function glide(q: V, goal: V, v: V, w: number, dt: number) {
  const x = w * dt, k = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  for (const c of XYZ) { const d = q[c] - goal[c], t = (v[c] + w * d) * dt; v[c] = (v[c] - w * t) * k; q[c] = goal[c] + (d + t) * k; }
}
export interface Shot {
  /** Where the camera is and what it looks at. */
  eye: V; at: V;
  /** Height of the picture in degrees, whatever the player's own setting is. */
  fov: number;
  /** How fast eye and look follow; 2 is slow, 16 at once. */
  rate?: number; turn?: number;
  /** How fast the lens follows. */
  lens?: number;
}
export class Eye {
  readonly pos = new THREE.Vector3(); private drift = new THREE.Vector3(); private look = new THREE.Vector3(0, 0, -1); private spin = new THREE.Vector3();
  fov = 60;
  private jump = true;
  constructor(private g: Game) {}
  /** Begin where the camera of the game is now. */
  take() { const c = this.g.stage.camera; this.pos.copy(c.position); this.look.set(0, 0, -1).applyQuaternion(c.quaternion); this.drift.set(0, 0, 0); this.spin.set(0, 0, 0); this.fov = c.fov; this.jump = false; }
  /** The next picture is at its goal at once. */
  cut() { this.jump = true; }
  /** Go on toward a shot and put it into the camera. `ground` keeps it off the grass. */
  go(s: Shot, dt: number, cam: THREE.PerspectiveCamera, ground?: (x: number, z: number) => number) {
    const { g, pos, look } = this, st = g.stage;
    to.set(s.eye.x, s.eye.y, s.eye.z);
    if (this.jump) { pos.copy(to); this.drift.set(0, 0, 0); this.fov = s.fov; } else { glide(pos, to, this.drift, (s.rate ?? 5) * 2, dt); this.fov += (s.fov - this.fov) * (1 - Math.exp(-(s.lens ?? 5) * dt)); }
    want.set(s.at.x, s.at.y, s.at.z).sub(pos).normalize();
    if (this.jump) { look.copy(want); this.spin.set(0, 0, 0); } else { glide(look, want, this.spin, s.turn ?? 9, dt); look.normalize(); }
    this.jump = false;
    cam.position.copy(pos);
    if (ground) cam.position.y = Math.max(cam.position.y, ground(pos.x, pos.z) + 0.4);
    cam.lookAt(want.copy(cam.position).add(look));
    // The stage works the lens out from the player's setting and one number on top of it.
    const base = (cam.fov * g.settings.fov) / (g.settings.fov + st.zoom);
    st.zoom = (g.settings.fov * this.fov) / base - g.settings.fov;
    st.lens();
  }
  /** Give the lens back. */
  release() { const st = this.g.stage; st.zoom = 0; st.lens(); this.g.rig.cut(); }
}
const { abs, atan, atan2, cos, hypot, max, min, PI, sin, tan } = Math, D = PI / 180;
/** The ball and the place where it comes down in one picture, as far as a lens of `most` degrees allows; the ball before all. So one sees the park below it, and whether it will do. */
export function both(eye: V, b: V, to: V, aspect: number, least: number, most: number): { at: V; fov: number } {
  const way = (p: V) => [atan2(p.x - eye.x, eye.z - p.z), atan2(p.y - eye.y, hypot(p.x - eye.x, p.z - eye.z))], [ba, be] = way(b), [ta, te] = way(to), turn = atan2(sin(ba - ta), cos(ba - ta));
  // The lowest quarter of the picture belongs to the panels; on an upright phone they leave only the middle.
  const [q, p] = aspect < 0.9 ? [0.31, 0.64] : [0.26, 0.90], lo = min(be, te), hi = max(be, te), v = min(most * D, max(least * D, (hi - lo) / (p - q), 2 * atan(tan(min(1.2, abs(turn) / 2 + 7 * D)) / aspect))), h = 2 * atan(tan(v / 2) * aspect);
  const el = max(be - (p - 0.5) * v, min(lo + (0.5 - q) * v, (lo + hi) / 2 + (0.5 - (p + q) / 2) * v)), off = h / 2 - 6 * D, az = ta + min(turn + off, max(turn - off, turn / 2));
  return { at: { x: eye.x + 50 * sin(az) * cos(el), y: eye.y + 50 * sin(el), z: eye.z - 50 * cos(az) * cos(el) }, fov: v / D };
}
