import type { World } from '../../../world/world';
import { WEAR, type People, type Person } from '../../../render/people';

/** Two regulars on the street behind the bleachers. They are there when a ball comes over, they run for it, and one of them has it in the end. */
const { atan2, hypot, max, min } = Math;
export class Hawks {
  private two: Person[] = []; private goal = { x: 0, z: 0 }; private t = 0; private when = 0; private on = false;
  constructor(private people: People, private world: World) {}
  /** A ball comes down at x, z in `seconds`; the camera is at `eye`. */
  come(x: number, z: number, eye: { x: number; z: number }, seconds: number) {
    this.go(); this.on = true; this.goal = { x, z }; this.t = 0; this.when = seconds;
    const dx = x - eye.x, dz = z - eye.z, l = hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    for (const [i, side] of [[0, -1], [1, 1]] as const) {
      // From both sides of the picture, where there is room to run.
      let px = x, pz = z; for (const far of [8.5, 6.5, 4.5, 3]) { px = x - uz * side * far + ux * (i ? 2 : -1); pz = z + ux * side * far + uz * (i ? 2 : -1); if (!this.world.collision.blocked(px, pz, this.world.surface(px, pz).y + 0.3, this.world.surface(px, pz).y + 1.6)) break; }
      this.two.push(this.people.add({ x: px, y: this.world.surface(px, pz).y, z: pz, yaw: atan2(px - x, pz - z), mode: 'stand', scale: i ? 0.97 : 1.05, phase: 0.2 + 0.5 * i, keen: true, folk: i ? { skin: 0x9a6038, hair: 0x1f1a19, top: 0x5b6b52, low: 0x55606a, accent: 0x1d3f8f, wear: WEAR.cap | WEAR.vest } : { skin: 0xf3cfb3, hair: 0xa9a7a3, top: 0x8c98a4, low: 0x2b2d31, accent: 0x1d3f8f, wear: WEAR.cap | WEAR.backpack } }));
    }
  }
  go() { for (const p of this.two) this.people.remove(p); this.two.length = 0; this.on = false; }
  update(dt: number, ball: { x: number; y: number; z: number } | null) {
    if (!this.on) return;
    this.t += dt;
    this.two.forEach((p, i) => {
      const to = this.t > this.when && ball ? ball : this.goal, dx = to.x - p.x, dz = to.z - p.z, l = hypot(dx, dz), stop = i ? 1.5 : 0.5;
      p.look = ball;
      if (l > stop && this.t > 0.15 + 0.2 * i) { const v = min(5.2, 2 + 9 * max(0, this.t - 0.15)), s = min(l - stop, v * dt); p.x += (dx / l) * s; p.z += (dz / l) * s; p.mode = 'walk'; p.speed = v; p.yaw = atan2(-dx, -dz); } else { p.mode = i || this.t < this.when + 0.6 ? 'stand' : 'cheer'; p.speed = 0; }
      p.y = this.world.surface(p.x, p.z).y;
    });
  }
}
