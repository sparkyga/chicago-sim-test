import { goat, type Model } from '../../game/models';

/** The goat when nobody rides it: stands, walks and turns. Position is the ground under its middle, `a` a model angle (0 points east). */
export class GoatActor {
  private m: Model = goat();
  readonly o = this.m.root;
  x = 0; y = 0; z = 0; a = 0;
  private legs = 0;
  private nod = 0;
  private t = Math.random() * 9;
  private speed = 0;
  /** 1 while it walks with its head down, through something low. */
  duck = 0;
  private low = 0;

  /** Smaller than the one that carries a rider: about 80 cm at the shoulder. */
  constructor() { this.o.rotation.order = 'YZX'; this.o.scale.setScalar(0.78); }

  /** Take a step toward a point. True once it is there. */
  walk(dt: number, x: number, z: number, v: number): boolean {
    const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz);
    if (d < 0.03) { this.speed = 0; return true; }
    this.face(dt, Math.atan2(-dz, dx), 7);
    const s = Math.min(d, v * dt);
    this.x += (dx / d) * s; this.z += (dz / d) * s;
    this.speed = v;
    return false;
  }

  /** Turn toward an angle. */
  face(dt: number, a: number, rate = 4) {
    let d = (a - this.a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
    this.a += d * (1 - Math.exp(-rate * dt));
    if (Math.abs(d) > 0.35) this.speed = Math.max(this.speed, 0.5);
  }
  look(dt: number, x: number, z: number) { this.face(dt, Math.atan2(this.z - z, x - this.x)); }

  /** Throw the head up, as it does when it has something to say. */
  bleat() { this.nod = 1; }

  /** Move the model to match. Call once per frame. */
  pose(dt: number) {
    this.t += dt;
    const v = this.speed;
    this.legs += v * dt * 6.2;
    this.low += (this.duck - this.low) * (1 - Math.exp(-6 * dt));
    this.m.legs.forEach((l, i) => { const w = Math.sin(this.legs + [0, Math.PI, Math.PI, 0][i]) * Math.min(0.5, v * 0.42); l.rotation.z += (w - l.rotation.z) * Math.min(1, dt * 14); });
    this.nod = Math.max(0, this.nod - dt * 1.4);
    const k = Math.sin(Math.min(1, this.nod * 1.6) * Math.PI) * 0.13;
    this.o.position.set(this.x, this.y + Math.abs(Math.sin(this.legs)) * 0.015 * Math.min(1, v) - 0.07 * this.low, this.z);
    this.o.rotation.set(0, this.a, k - 0.36 * this.low + Math.sin(this.t * 0.9) * 0.008);
    this.speed = 0;
  }
}
