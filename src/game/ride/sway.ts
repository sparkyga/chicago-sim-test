import type { Sketch } from '../../anim/modes';
import { EYES, type Craft } from './craft';
import { clamp, type Feel, soft, Spring } from './feel';

/** What driving does to whoever sits or stands on it, on top of what each vehicle says itself: forward over the hands when it brakes, a moment behind when it goes off, shoulders into the bend and back out of it,
 *  a look over the shoulder before one turns off or sets out, and shoulders that come down when it stands. Hands stay on what they hold, and through one's own eyes nothing of this happens. */
const { abs, min, max, sign, random } = Math;

export class Sway {
  private readonly pitch = new Spring(); private readonly side = new Spring(); private readonly rest = new Spring();
  private glance = 9; private way: 1 | -1 = 1; private far = 1; private free = 0; private was = 0; private hand = 0; private moved = 0;

  stop() { this.pitch.set(0); this.side.set(0); this.rest.set(0); this.glance = 9; this.free = 3; this.moved = 0; this.was = 0; this.hand = 0; }
  private look(way: 1 | -1, far: number) { this.glance = 0; this.way = way; this.far = far; this.free = 5 + 6 * random(); }

  add(dt: number, f: Feel, s: Sketch, c: Craft) {
    const a = abs(f.v), p = s.p, soft1 = 'hands' in c ? 0.55 : 1; // in a car there is a back to lean on
    this.free -= dt; this.glance += dt; this.moved = a > 1.5 ? this.moved + dt : a < 0.2 ? 0 : this.moved;
    // Forward it goes far, back only as far as arms are long.
    const push = f.live && f.air < 0.02 ? clamp(-f.a * 0.016 + 0.05 * f.brake * soft(0.5, 3, a), -0.05, 0.16) : 0, n = this.pitch.to(push, 1.7, 0.5, dt);
    const out = this.side.to(f.live ? clamp(f.c * 0.013, -0.11, 0.11) : 0, 1.5, 0.55, dt);
    // Just come to rest after a while on the way: a breath out.
    if (this.was > 0.35 && a <= 0.35 && f.live) this.rest.v += 0.55;
    const down = clamp(this.rest.to(0, 0.75, 0.75, dt), -0.02, 0.09);
    // Where one is going to turn off, one looks first; and who sets out, sometimes behind.
    const h = abs(f.hand) > 0.25 ? sign(f.hand) : 0;
    if (f.live && this.free < 0 && this.glance > 1) { if (h && !this.hand && a > 2) this.look(h as 1 | -1, 0.9); else if (this.was < 0.3 && a >= 0.3 && f.gas > 0.1 && random() < 0.5) this.look(random() < 0.7 ? 1 : -1, 1.25); }
    this.hand = h; this.was = a;
    if (c.inside) return;
    const g = this.glance < 0.75 ? soft(0, 0.16, this.glance) * (1 - soft(0.42, 0.75, this.glance)) * (1 - EYES.k) : 0, ahead = min(max(0, n) * soft1, max(0, 0.56 - p.lean)), /* who is bent over already has nowhere to go */ back = min(0, n) * soft1;
    p.lean += ahead + 0.35 * back; p.chest[1] += 0.35 * ahead + 0.8 * back + 0.5 * down; p.spine[1] += 0.3 * back; p.look -= 0.58 * ahead + 0.5 * back;
    p.elbow[0] += 0.9 * ahead; p.elbow[1] += 0.9 * ahead; p.shrug[0][0] += 0.35 * ahead - 0.6 * down; p.shrug[1][0] += 0.35 * ahead - 0.6 * down;
    p.chest[2] -= out * soft1; p.spine[2] -= 0.5 * out * soft1; p.tilt += 0.8 * out * soft1;
    p.face += g * this.way * this.far * 0.85; p.twist += g * this.way * this.far * 0.1; p.look += 0.05 * down;
  }
}
