import type { Actor } from './cast';
import { inspect, salute, timber } from './moves';
import { type Keys } from './plan';
import { type Company, type Lens, mix, Reel, seg, soft, Target, wrap } from './reel';

const { sin, cos, PI, min, max, atan2 } = Math, D = PI / 180;
/** The carpenter stops here, behind the mark and to the right of it. From here the mark lies at this angle, and somebody who is to be hit in the face looks that way. */
const AT = { x: 1.15, z: 1.0 }, MARK = atan2(-AT.z, -AT.x) + 2 * PI, FACE = 129 * D;
/** Where the law stands when it matters: in the way of the last swing, just after the mark. */
const POST = { x: 0.02, z: -0.98 };

/** When what begins. Turns: from second, to second, from angle, to angle. 90 looks to the right, 180 into the camera. */
const IN = 4.0, TURNS: [number, number, number, number][] = [[4.9, 5.95, 90, 270], [7.7, 8.7, 270, 90], [12.1, 13.5, 90, -90], [17.5, 18.5, -90, 90]];
const DOWN: [number, number] = [10.7, 11.5], UP: [number, number] = [14.2, 15.0], OUT = 19.9, END = 23;

/** One plank, one carpenter, and somebody who was told to stand there. Three times it comes at the height of the head, once at the knees. Whoever is not hit at the end leaves the plank to the law. */
export class PlankReel extends Reel {
  readonly id = 'plank'; readonly length = END; readonly who = new Target();
  /** The last swing has met somebody: since when, and whom. */
  private stuck = 0; private lawDown = 0; private turned = 90 * D;

  protected go(k: Keys) {
    const { t, who } = this, was = this.turned;
    who.step(k);
    for (const [s, w] of [[4.15, 'lunch'], [6.75, 'not'], [10.6, 'morning'], [16.6, 'lunch2']] as const) if (this.due(s)) this.note(w);
    const now = (this.turned = this.angle());
    // Both ends of the plank come round.
    for (const [i, [a, b]] of TURNS.entries()) if (t > a && t < b + 2) for (const end of [0, PI]) {
      const p = wrap(was + end - MARK), q = wrap(now + end - MARK); if (Math.abs(p) > 1 || Math.abs(q) > 1 || p * q > 0 || p === q || this.passed === i) continue;
      this.passed = i; this.note('whoosh', i);
      if (who.meets(i === 2)) { who.hit(i === 0 ? 'spin' : i === 1 ? 'plant' : i === 2 ? 'swept' : 'timber'); this.note('hit', i); if (i === 3) this.stuck = t; } else this.note('miss', i);
    }
    // Then it is the turn of the law.
    if (!this.stuck && !this.lawDown && t > TURNS[3][0]) { const d = atan2(POST.z - AT.z, POST.x - AT.x), p = wrap(was + PI - d), q = wrap(now + PI - d); if (p < 0 && q >= 0 && Math.abs(q) < 1) { this.lawDown = t; this.note('law'); } }
    if (who.fall) { const f = who.fall, thud = { spin: 9, plant: 0.54, swept: 0.52, timber: 1.32 }[f.how]; if (this.due(thud, f.t)) this.note('thud'); if (f.how === 'spin' && this.due(1.46, f.t)) this.note('pop'); if (f.how === 'swept' && this.due(1.02, f.t)) this.note('pop'); }
    if (this.lawDown && this.due(1.32, t - this.lawDown)) this.note('thud', 2);
  }
  private passed = -1;

  /** Which way the carpenter looks. When the last swing has hit somebody the plank springs back, waits, and goes over the back of the law, which has bent down to look. */
  private angle() {
    const { t } = this; let a = 90;
    for (const [i, [s, e, from, to]] of TURNS.entries()) if (t >= s) {
      if (i === 3 && this.stuck) { const h = MARK / D - 180, u = t - this.stuck; a = h - 11 * (1 - Math.exp(-u * 7)) * (1 + 0.5 * Math.exp(-u * 3) * sin(u * 14)); if (u > 1.9) a = mix(a, to, soft(u, 1.9, 2.8)); } else { const u = seg(t, s, e); a = mix(from, to, u * u * u * (u * (u * 6 - 15) + 10)); }
    }
    return a * D;
  }

  pose(c: Company, dt: number) {
    const { t, who } = this, J = c.joiner, L = c.law, S = c.star, th = this.turned, out = this.stuck ? this.stuck + 3.3 : OUT;
    // The carpenter comes in from the left, and goes out to the right, whistling.
    J.A.root.visible = true; J.x = AT.x; J.z = t < IN ? mix(-5.4, AT.z, 1 - (1 - seg(t, 0, IN)) ** 1.12) : AT.z + 1.45 * max(0, t - out) * min(1, (t - out) / 0.5); J.yaw = th;
    const low = soft(t, DOWN[0], DOWN[1]) * (1 - soft(t, UP[0], UP[1])), lift = soft(t, 11.35, 11.65) * (1 - soft(t, 12.95, 13.4)), cap = soft(t, 11.05, 11.35) * (1 - soft(t, 13.4, 13.8));
    const y = mix(1.5, 0.66, low), hx = mix(0.3, 0.02, low), left: [number, number, number] | null = cap > 0.001 ? [mix(0.05, 0.13, cap) + 0.2 * lift, mix(0.9, 1.63, cap) + 0.2 * lift, mix(-0.28, -0.15, cap) - 0.12 * lift] : null;
    const hears = (t > 4.2 && t < 4.95) || (t > 6.8 && t < 7.75) || (t > 16.7 && t < 17.5), at = hears ? (t < 7 ? 1.1 : t < 9 ? 0.5 : -0.7) : 0;
    J.walk(dt, 'heavy', { hands: [[hx, y - 0.02, 0.23], left], bar: [[1, 0, 0], null], palm: [null, [0.4, -0.2, 0.9]], grip: [0.9, 0.6] }, low > 0.3 && t < 14 ? this.toward(J, L) : at, 0);
    // The cap in the hand of somebody polite.
    if (cap > 0.98 && J.hatted) this.grab(J); else if (cap <= 0.98 && !J.hatted) J.hatted = true;
    // The plank lies on the shoulder and swings with it.
    const P = c.plank, sc = J.scale, sh = J.A.part('back'), bob = (sh.position.y - 1.17) * sc, f = [cos(th), sin(th)], r = [-sin(th), cos(th)], side = mix(0.2, 0.26, low), py = mix(1.6, 0.52, low) + bob * (1 - low * 0.6);
    P.visible = true; P.position.set(J.x + r[0] * side * sc + f[0] * 0.05, py, J.z + r[1] * side * sc + f[1] * 0.05); P.rotation.set(mix(0, PI / 2, low) * 0, -th, sin(t * 6.1) * 0.012 * (1 - low) + this.shake(t), 'YXZ');
    // The law comes in from the right, behind everything, and takes an interest.
    this.police(c, L, dt);
    // Whoever stands on the mark looks at the plank, as far as one may, and now and then into the camera.
    S.x = 0; S.z = 0; const cam = { x: -9.5, y: 1.5, z: 0 }, bored = t < 1.6 || (t > 6.1 && t < 6.9) || (t > 9.4 && t < 10.3) || (t > 15.3 && t < 16.4) || (this.lawDown > 0 && t > this.lawDown + 2.2);
    who.pose(S, dt, FACE, t, bored ? cam : this.lawDown && t > this.lawDown + 0.4 ? { x: POST.x + 1, y: 0.2, z: POST.z - 1 } : t > 13.4 && t < 15.3 ? { x: L.x, z: L.z } : { x: J.x, y: 1.6, z: J.z });
  }
  /** Wood remembers a head for a while. */
  private shake(t: number) { let a = 0; for (const [s, w] of this.log) if ((w === 'hit' || w === 'law') && t > s && t < s + 1) a += 0.05 * Math.exp(-(t - s) * 5) * sin((t - s) * 60); return a; }
  private grab(J: Actor) { const p = J.A.hand(1); p.add(J.hat); J.hat.position.set(-0.03, -0.24, 0.1); J.hat.rotation.set(0.5, 0, 0.3); }
  private toward(a: Actor, b: Actor) { return max(-1.1, min(1.1, wrap(a.yaw - atan2(b.z - a.z, b.x - a.x)))); }

  private police(c: Company, L: Actor, dt: number) {
    const { t } = this, WAY: [number, number, number][] = [[8.7, 2.35, 5.2], [12.2, 2.35, 0.9], [14.1, 1.9, -1.7], [15.1, 1.9, -1.7], [16.3, POST.x, POST.z]];
    if (t < WAY[0][0]) { L.A.root.visible = false; return; }
    L.A.root.visible = true;
    let i = 0; while (i + 2 < WAY.length && t > WAY[i + 1][0]) i++;
    const [a, x0, z0] = WAY[i], [b, x1, z1] = WAY[i + 1], u = seg(t, a, b); L.x = mix(x0, x1, u); L.z = mix(z0, z1, u);
    const goal = t < 16.2 && (x0 !== x1 || z0 !== z1) ? atan2(z1 - z0, x1 - x0) : 118 * D, d = wrap(goal - L.yaw); L.yaw = t < 8.8 ? -PI / 2 : L.yaw + max(-5 * dt, min(5 * dt, d));
    if (this.lawDown) { const m = timber(), u = t - this.lawDown + 0.0; L.mind(null); L.yaw = 118 * D; L.play(dt, m, min(u, m.length), 0.03); this.helmet(L, u); return; }
    L.hatted = true;
    const s = this.stuck ? t - this.stuck : -1;
    if (s > 0.9 && s < 3.4) { L.mind(null); L.yaw = 28 * D; L.play(dt, inspect(), min(s - 0.9, 2.4), 0.2); return; }
    if (t > 16.5 && t < 17.9 && !this.stuck) { L.mind({ x: 0, z: 0 }); L.play(dt, salute(), t - 16.5, 0.2); return; }
    const J = c.joiner; L.walk(dt, 'march', null, t < 12.6 ? this.toward(L, J) * 0.8 : t > 16 ? this.toward(L, c.star) : this.who.fall ? this.toward(L, c.star) : 0, 0);
  }
  private helmet(L: Actor, t: number) { const u = seg(t, 0.02, 0.9), th = L.yaw; L.hatted = false; const h = L.hat, r = 0.3 + 1.5 * u; h.position.set(L.x - cos(th) * r * 0.5 - 0.3 * u, mix(1.55, -0.12, u) + 4 * 0.9 * u * (1 - u), L.z - sin(th) * r - 0.4 * u); h.rotation.set(u * 9, 0, u < 1 ? u * 5 : 0.2); }

  lens(): Lens { const p = -0.75 * soft(this.t, 15.6, 17.4) + (this.stuck ? 0.25 : 0.5) * soft(this.t, OUT, OUT + 1.4); return { x: -9.5, y: 1.5, z: 0.2 * p, to: [0, 1.24, 0.22 + p], fov: 22 }; }
}
