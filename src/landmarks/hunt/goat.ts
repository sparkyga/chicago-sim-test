import * as THREE from 'three';
import type { Stance } from '../../anim/quad';
import type { Ground } from '../../anim/steps';
import { Billy } from './billy';

/** The goat when nobody rides it: stands, walks and turns, and chews meanwhile. Position is the ground under its middle, `a` a model angle (0 points east), all in the group it hangs in. */
export class GoatActor {
  private readonly b = new Billy(0.78);
  readonly o = new THREE.Group();
  x = 0; y = 0; z = 0; a = 0;
  private nod = 0; private t = Math.random() * 9; private spin = 0; private seen: number | null = null; private still = 0;
  /** 1 while it walks with its head down, through something low. */
  duck = 0;

  /** Smaller than the one that carries a rider: about 80 cm at the shoulder. `ground` is what it stands on. */
  constructor(private readonly ground: Ground = () => 0) { this.o.add(this.b.herd.mesh); }

  /** Take a step toward a point. True once it is there. */
  walk(dt: number, x: number, z: number, v: number): boolean {
    const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz);
    if (d < 0.03) return true;
    this.face(dt, Math.atan2(-dz, dx), 7);
    const s = Math.min(d, v * dt);
    this.x += (dx / d) * s; this.z += (dz / d) * s;
    this.still = 0;
    return false;
  }

  /** Turn toward an angle, a step at a time. */
  face(dt: number, a: number, rate = 4) {
    let d = (a - this.a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
    const want = Math.max(-2.2, Math.min(2.2, d * rate)); this.spin += (want - this.spin) * (1 - Math.exp(-8 * dt)); this.a += this.spin * dt;
  }
  /** Watch a point: with the head first, and with the feet only when that is not enough. */
  look(dt: number, x: number, z: number) {
    const a = Math.atan2(this.z - z, x - this.x); let d = (a - this.a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
    this.seen = d; if (Math.abs(d) > 0.8 || Math.abs(this.spin) > 0.2) this.face(dt, a - Math.sign(d) * 0.35);
  }

  /** Throw the head up, as it does when it has something to say. */
  bleat() { this.nod = 1; }

  /** Move the model to match. Call once per frame. */
  pose(dt: number) {
    if (!(dt > 0)) return;
    this.t += dt; this.still += dt; this.nod = Math.max(0, this.nod - dt * 1.1);
    const t = this.t, up = Math.sin(Math.min(1, this.nod * 1.4) * Math.PI), chew = this.still > 1.5 && Math.sin(t * 0.55) > -0.3 ? Math.max(0, Math.sin(t * 7)) : 0;
    const w: Partial<Stance> = this.duck ? { neck: -0.75, head: -0.25, sho: 0.10, hip: 0.08, ears: -0.4 } : { neck: 0.16 * up, head: 0.34 * up, jaw: 0.42 * up * (0.75 + 0.25 * Math.sin(t * 31)) + 0.07 * chew * (1 - up), ears: this.seen !== null ? 0.2 : 0 };
    this.b.quad.eye = this.seen; this.b.quad.eyeUp = this.seen === null ? 0 : 0.3; this.seen = null;
    this.o.position.set(this.x, this.y, this.z);
    this.b.update(Math.min(dt, 0.1), this.x, this.y, this.z, this.a, this.ground, w);
    this.spin *= Math.exp(-3 * dt);
  }
  dispose() { this.b.dispose(); }
}
