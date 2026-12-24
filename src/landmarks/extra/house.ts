import { bonk, idle, lunch, star, timber } from './moves';
import { CROSSES, FRONTS, type Keys, MIDDLE, ROOM, STEP } from './plan';
import { type Company, type Lens, mix, Reel, seg, soft, wrap } from './reel';

const { sin, PI, min, max, abs } = Math, D = PI / 180;
/** Timber cracks, and then it takes its time. */
const CRACK = 8.2, START = 0.028, PULL = 2.15, SPEED = 1.55;

/** The front of a rooming house comes down on whoever stands before it. It has one open window. */
export class HouseReel extends Reel {
  readonly id = 'house';
  z = -2.3; private v = 0; private yaw = PI / 2;
  /** The front: how far it leans, and how fast. */
  tilt = 0; private w = 0; private down = 0; private braced = 0;
  /** It went over them like a frame. Null until it is down. */
  fits: boolean | null = null;
  get length() { return this.down ? this.down + (this.fits ? 7.2 : 8.2) : 99; }

  protected go(k: Keys) {
    const { t } = this; for (const [s, w] of [[0.3, 'cross'], [3.4, 'other'], [CRACK, 'crack'], [CRACK + 1.1, 'still']] as const) if (this.due(s)) this.note(w);
    if (!this.down && !this.braced) { const g = (k.right ? SPEED : 0) - (k.left ? SPEED : 0); this.v += max(-9 * STEP, min(9 * STEP, g - this.v)); this.z = max(-2.9, min(2.6, this.z + this.v * STEP)); } else this.v = 0;
    if (t > CRACK + 0.3 && !this.down) { if (!this.tilt) this.tilt = START; this.w += PULL * sin(this.tilt) * STEP; this.tilt += this.w * STEP; if (this.tilt > 0.95 && !this.braced && abs(this.z - MIDDLE.attic.z) > ROOM) this.braced = t; if (this.tilt >= PI / 2) { this.down = t; this.tilt = PI / 2; this.fits = abs(this.z - MIDDLE.attic.z) <= ROOM; this.note('down', this.fits ? 1 : 0); } }
    if (this.down) {
      const u = t - this.down, at = (s: number, w: string) => { if (this.due(s, u)) this.note(w); };
      if (this.fits) { this.tilt = PI / 2; at(1.5, 'behind'); at(3.4, 'pot'); at(3.4 + 1.5 + 1.32, 'thud'); } else { at(1.5, 'behind'); at(3.2, 'pull'); at(5.4, 'hole'); this.tilt = PI / 2 * (1 - soft(u, 3.2, 5.3)); }
    }
  }

  pose(c: Company, dt: number) {
    const { t } = this, S = c.star, u = this.down ? t - this.down : -1, J = c.joiner;
    // The house. It bounces a little when it is down, and trembles when it is up again.
    const h = c.set.hinge; h.rotation.z = u >= 0 && u < 1 ? PI / 2 - 0.05 * abs(sin(u * 11)) * Math.exp(-u * 5) : this.tilt + (this.fits === false && u > 5.3 ? 0.03 * Math.exp(-(u - 5.3) * 3) * sin((u - 5.3) * 16) : 0) + (t > CRACK && !this.tilt ? 0.004 * sin(t * 50) : 0);
    c.set.props.visible = t < CRACK;
    if (this.holed !== (this.fits === false && u > 0.02)) { this.holed = !this.holed; c.set.hole(this.holed ? this.z : null); }
    // Behind it, all the time, somebody has lunch.
    J.A.root.visible = c.crate.visible = c.bread.visible = true; J.x = FRONTS + 1.15; J.z = MIDDLE.attic.z - 1.9; J.yaw = PI; c.crate.position.set(J.x + 0.04, 0, J.z); c.bread.position.set(0.02, -0.02, -0.03);
    const chew = u < 0 ? (t % 3.2) : u < 1.2 ? 0.75 : u < 2.2 ? 0.75 + (u - 1.2) * 0.6 : 1.35 + (u - 2.2) * 0.8; J.mind(u > 0.4 ? { x: 0, y: 1.6, z: this.z } : null); J.play(dt, lunch(), chew % 3.2, 0.1); J.hatted = true;
    // Whoever stands on the cross.
    S.A.root.visible = true; S.x = 0; S.y = 0; S.z = this.z; S.hatted = true; S.A.figure.shut = false;
    const moving = abs(this.v) > 0.05, face = moving ? (this.v > 0 ? PI / 2 : -PI / 2) : t < 1 ? PI : 128 * D, rate = 7.5 * dt; this.yaw += max(-rate, min(rate, wrap(face - this.yaw)));
    if (this.braced && !this.down) { S.yaw = this.yaw = PI; S.mind(null); S.play(dt, star(), min(0.36, t - this.braced), 0.06); } else if (u >= 0 && !this.fits) {
      if (u < 2) { S.yaw = PI; S.mind(null); S.play(dt, star(), max(0.36, min(2.1, 0.5 + u)), 0.05); } else { const back = seg(u, 4.4, 4.9) * (1 - seg(u, 6.4, 6.9)); this.yaw = mix(PI, 78 * D, soft(back, 0, 1)); S.yaw = this.yaw; S.walk(dt, 'plain', null, u > 4.6 && u < 6.6 ? 0.95 : 0, u > 4.6 && u < 6.6 ? -0.42 : 0); }
    } else if (u >= 3.4) { const b = u - 3.4; S.yaw = 128 * D; S.mind(null); if (b < 1.45) S.play(dt, bonk(), b, 0.03); else { const m = timber(), q = min(m.length, b - 1.45 + 0.3); S.y = 0.07 * soft(q, 0.8, 1.3); S.play(dt, m, q, 0.1); S.A.figure.shut = true; } }
    else if (moving || (t < CRACK && abs(wrap(face - this.yaw)) > 0.05)) { S.yaw = this.yaw; S.walk(dt, 'plain'); } else { S.yaw = this.yaw; S.mind(u > 1.6 && u < 2.9 ? { x: J.x, y: 1.1, z: J.z } : u > 0.2 || (t > 1 && t < 5) ? { x: -9.5, y: 1.5, z: 0 } : null); if (t > 1) S.play(dt, idle(), t % idle().length, 0.2); else S.walk(dt); }
    S.A.figure.masks();
    // A geranium has been on the sill of the floor above.
    const P = c.pot, q = u - 3.4; if (this.fits && u > 2.5) { const g = (s: number) => 1.86 + 4.9 * s * s; P.visible = q < 6; if (q < 0) { P.position.set(0, g(-q), this.z); P.rotation.set(0, 0, q * 0.6); } else { const o = min(1, q / 0.62); P.position.set(-0.5 * o - 0.1 * min(1, q), max(0.1, 1.86 + 1.1 * q - 6.5 * q * q), this.z + 0.62 * o); P.rotation.set(min(1.5, q * 4), 0, min(1.6, q * 5)); } } else P.visible = false;
  }
  private holed = false;
  /** For a second take: the house is whole again. */
  static mend(c: Company) { c.set.hole(null); }

  lens(): Lens { return { x: -10.6, y: 1.5, z: 0.35, to: [2, 2.75, 0.35], fov: 33 }; }
}
void CROSSES;
