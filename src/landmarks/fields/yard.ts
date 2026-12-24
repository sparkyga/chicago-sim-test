import { U } from '../../render/materials';
import { C } from '../../world/classes';
import type { World } from '../../world/world';
import { deflect, DIRT, GRASS, radius, SNOW, STREET, type Ball, type Ground } from '../baseball/flight';
import { back, type Diamond } from '../baseball/plate';
import type { Event, Rules } from '../baseball/venue';
import { inPlay, lineAt, type Field } from './plan';

/** A field in a park as a ball meets it: grass, dirt, the line with the pennants, the backstop, and whatever else stands around there. */
const SOFT = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.PITCH]), LOOSE = new Set<number>([C.SAND, C.DIRT, C.PLAYGROUND]);
export class Yard implements Rules {
  wind: [number, number] = [0, 0];
  readonly level: number; readonly open = true;
  /** Fair or foul, once it has touched the ground; over the line on the fly; over it after a bounce. */
  ruling: 'fair' | 'foul' | null = null; homer = false; under = false;
  /** There is no outside: whatever goes over the line lands in the park or on the street behind it. */
  readonly street = false;
  get gone() { return this.homer; }
  say: (e: Event, b: Ball) => void = () => {};
  /** `solid` false leaves out everything that stands around, for forecasts of what happens on the field. */
  constructor(private W: World, private p: Field, private d: Diamond, private hard = true) { this.level = W.surface(p.x, p.z).y; }
  reset() { this.ruling = null; this.homer = this.under = false; this.ux = 1e9; }

  /** Between the lines there is nothing but the field; elsewhere there may be cars and roofs. */
  floor = (x: number, z: number, y: number) => { const g = this.d.y(x, z); if (!this.homer) { const [f, r] = back(this.d, x, z); if (!this.hard || inPlay(f, r) || Math.hypot(f, r) < 7) return g; } return Math.max(g, this.W.floor(x, z, y).y); };
  private on: Ground = GRASS; private ux = 1e9; private uz = 0;
  ground = (x: number, z: number) => {
    if (Math.abs(x - this.ux) + Math.abs(z - this.uz) < 0.5) return this.on;
    this.ux = x; this.uz = z;
    const [f, r] = back(this.d, x, z), { dirt, base, hard } = this.p, l = Math.hypot(f - dirt[0], r), bare = l < dirt[1] && (!hard || Math.max(f + r, f - r) > base * Math.SQRT2 - 1.3);
    if (U.uSnow.value > 0.3 && Math.hypot(f - base * Math.SQRT1_2, r) > base * 0.95) return (this.on = SNOW); // the infield has been shoveled
    const c = this.W.classAt(x, z);
    return (this.on = bare || LOOSE.has(c) ? DIRT : SOFT.has(c) ? GRASS : STREET);
  };
  solid = (b: Ball, x0: number, y0: number, z0: number) => {
    const [f, r] = back(this.d, b.x, b.z), l = Math.hypot(f, r);
    if (this.ruling === null && b.hits > 0) { this.ruling = inPlay(f, r) ? 'fair' : 'foul'; this.say(this.ruling, b); }
    if (!this.homer && !this.under && l > 30 && inPlay(f, r) && l > lineAt(this.p, Math.atan2(r, f))) {
      if (b.hits === 0) { this.homer = true; this.ruling = 'fair'; this.say('over', b); } else if (this.ruling === 'fair') this.under = true;
    }
    if (!this.hard || b.y - this.level > 14) return;
    const R = radius(b), lo = b.y - R, hi = b.y + R, K = this.W.collision;
    if (!K.blocked(b.x, b.z, lo, hi)) return;
    const q = K.resolve(b.x, b.z, lo, hi, R + 0.02, 0), h = Math.hypot(q.hx, q.hz);
    b.x = x0; b.y = y0; b.z = z0;
    if (h > 1e-3 && deflect(b, q.hx / h, q.hz / h, 0.3, 0.6)) this.say('thud', b); else { b.vx *= -0.3; b.vz *= -0.3; b.hits++; }
  };
}
