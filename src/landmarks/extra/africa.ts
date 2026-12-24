import type { Star } from './lion';
import { fright, idle, recoil, statue, tremble, tug } from './moves';
import { type Keys, STEP } from './plan';
import { type Company, type Lens, mix, Reel, soft } from './reel';

const { sin, PI, min, max } = Math;
/** Where one begins, how near is near enough, and where the lion sits. */
const FROM = -2.55, NEAR = -0.35, SEAT = { x: 0.55, z: 1.5 }, CREEP = 0.52, FLEE = 4.6;
/** When it looks round, and for how long: from second, to second. */
const LOOKS: [number, number][] = [[3.0, 4.7], [6.8, 8.4], [10.0, 11.9], [14.2, 15.7], [17.2, 19.0], [21.4, 22.8]], PATIENCE = 25;
/** Seconds before its eyes have arrived. */
const LATE = 0.42;

/** Creep up on a lion that would rather be asleep. Whoever moves while it looks jumps out of their skin and begins again; in the end it comes by itself. */
export class AfricaReel extends Reel {
  readonly id = 'africa'; z = FROM; scares = 0;
  private run = 0; private scared = -1; private moving = false; private still = 0; private met = 0; private frozen = 0; private from = NEAR;
  get length() { return this.met ? this.met + 13.6 : 60; }
  /** Does it look at whoever creeps? */
  private look(t: number) { return !this.met && LOOKS.some(([a, b]) => t >= a && t < b); }

  protected go(k: Keys) {
    const { t } = this, was = this.look(t - STEP), now = this.look(t); if (this.due(0.3)) this.note('creep'); if (now && !was) { this.note('look'); if (!this.moving && this.scared < 0) this.frozen++; }
    if (this.scared >= 0) { // up, and away
      const u = t - this.scared; if (u > 0.72) this.z = max(FROM, this.z - FLEE * STEP); if (u > 0.72 && this.z <= FROM && u > 2.0) this.scared = -1; return;
    }
    if (this.met) { this.after(t - this.met); return; }
    const on = k.right && !k.left, back = k.left && !k.right; this.moving = on || back; this.still = this.moving ? 0 : this.still + STEP;
    if (this.moving) { this.z = max(FROM - 0.1, min(NEAR, this.z + (on ? CREEP : -CREEP) * STEP)); this.run += STEP; }
    const seen = LOOKS.find(([a, b]) => t >= a + LATE && t < b);
    if (seen && this.moving && this.z > FROM + 0.25) { this.scared = t; this.scares++; this.moving = false; this.note('scare', this.scares); return; }
    if (!now && this.z >= NEAR - 0.01 || t > PATIENCE) { this.met = t; this.from = this.z; this.moving = false; this.note('met', t > PATIENCE ? 0 : 1); }
  }
  private after(u: number) { for (const [s, w] of [[3.5, 'yawn'], [7.4, 'chin'], [8.5, 'fear'], [12.3, 'snore']] as const) if (this.due(s, u)) this.note(w); }

  pose(c: Company, dt: number) {
    const { t } = this, S = c.star, L = c.lion, u = this.met ? t - this.met : -1; c.africa.root.visible = true; L.herd.mesh.visible = true; S.A.root.visible = true; S.x = 0; S.z = this.z; S.y = 0;
    // The lion sits with its breast to the camera and looks away to the right, then round to the left. Later it gets up, comes over, yawns, and lies down.
    const goal = this.from + 1.78 - 0.28 * soft(u, 5.5, 6.8), turn = soft(u, 0.9, 2.3), way = soft(u, 0.9, 3.1), far = this.look(t), x = mix(SEAT.x, 0.0, way), z = mix(SEAT.z, goal, way), a = mix(PI, PI / 2, turn), yawn = soft(u, 3.5, 4.1) * (1 - soft(u, 4.9, 5.4)), down = u > 5.4;
    if (this.fresh !== L) { this.fresh = L; L.place(SEAT.x, SEAT.z, PI); }
    const scared = this.scared >= 0 ? t - this.scared : -1, roar = scared >= 0 ? soft(scared, 0, 0.12) * (1 - soft(scared, 0.7, 1.1)) : 0;
    L.update(dt, x, z, a, u < 0 ? 'sit' : down ? 'lie' : 'stand', t, u < 0 ? { jaw: 0.5 * roar, neck: 0.4 } : down ? (u > 7.2 ? { dip: 1, mouth: 0.13, head: -0.12, nyaw: 0 } : { neck: 0.2 }) : { jaw: 0.75 * yawn, neck: 0.12 + 0.18 * yawn, head: 0.45 * yawn }, u < 0 ? (far ? -1.15 : 0.75 + 0.35 * sin(t * 0.7)) : 0, u > 8);
    // The hat: up when its owner goes up, and after them when they run.
    S.hatted = true;
    if (scared >= 0 && scared < 1.9) { const q = scared, y0 = 1.62, z0 = this.z, k = soft(q, 0.95, 1.85); if (q > 0.04) { S.hatted = false; if (q < 0.1) this.lost = z0; const zz = mix(this.lost, this.z, k), y = q < 0.95 ? y0 + 1.15 * soft(q, 0.04, 0.5) + 0.05 * sin(q * 9) : mix(y0 + 1.15, 1.5, k * k); S.hat.position.set(0, y, zz); S.hat.rotation.set(0.25 * sin(q * 8), q * 13, 0); } }
    S.A.figure.shut = false; S.A.figure.masks(); S.yaw = PI / 2;
    if (scared >= 0) { S.mind(null); if (scared < 0.72) S.play(dt, fright(), scared, 0.03); else if (this.z > FROM + 0.02) { S.yaw = -PI / 2; S.walk(dt, 'plain'); } else { S.yaw = PI / 2; S.walk(dt, 'plain', null, 0, 0.05); } return; }
    if (u >= 0) {
      if (u < 3.4) { S.mind({ x, y: 1.1, z: z - 0.8 }); S.play(dt, tremble(), t % 0.32, 0.15); } else if (u < 5.6) { S.mind(null); S.play(dt, recoil(), min(2.9, u - 3.4), 0.1); } else if (u < 8.8) { S.mind(u > 7.6 ? { x: -9.5, y: 1.5, z: 0 } : null); S.play(dt, tug(), 0, 0.35); } else { S.mind(null); S.play(dt, tug(), min(4.35, u - 8.8), 0.2); }
      return;
    }
    if (this.moving) { S.mind(null); S.walk(dt, 'sneak', null, 0, 0.05); } else if (far && this.z > FROM + 0.1) { S.mind(null); S.play(dt, statue(this.frozen - 1), min(2.9, this.still), 0.09); } else { S.mind({ x: SEAT.x, y: 1.1, z: SEAT.z }); S.play(dt, idle(), t % idle().length, 0.18); }
  }
  private fresh: Star | null = null; private lost = 0;

  lens(): Lens { return { x: -9.5, y: 1.5, z: -0.2, to: [0, 1.45, -0.25], fov: 26 }; }
}
