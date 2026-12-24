import { WEAR, type Person } from '../../render/people';
import type { World } from '../../world/world';
import { Band as Animals, type Draw, type Scene } from '../animals/band';
import { BUILDS, FRAMES, LOOKS } from '../animals/kinds';
import type { Land } from '../animals/land';
import { Bird, Critter } from '../animals/moves';
import { LONG, type Band } from './band';
import { spot, under, type Spot } from './trail';

const { hypot, atan2, abs, min, max, exp, sin, cos } = Math;
/** Who joins at the back, after how many metres, how far behind the last rank they walk and how far to the side. */
const WHO = [
  { id: 'mail', after: 70, back: 1.9, side: 0.15 }, { id: 'dog', after: 140, back: 3.1, side: -0.45 }, { id: 'goose', after: 215, back: 4.2, side: 0.35 }, { id: 'goose', after: 215, back: 4.9, side: -0.1 },
] as const;
/** Where they listen, seen from the lawn chair: ahead of it and to its right. */
const HEAR = [[-0.5, -1.6], [0.7, 1.25], [1.6, -2.5], [2.0, -3.1]] as const;

interface One { n: number; x: number; y: number; z: number; yaw: number; v: number; here: boolean; at: Spot; goal: { x: number; z: number; yaw: number } | null }
/** A mail carrier with the bag, a dog, and two geese that live by the lake. None of them in step, all of them serious. */
export class Joiners extends Animals {
  readonly all: One[] = WHO.map((_, n) => ({ n, x: 0, y: 0, z: 0, yaw: 0, v: 0, here: false, at: spot(), goal: null }));
  private mail: Person | null = null; private dog = new Critter(FRAMES.labrador, LOOKS.labrador, 1); private geese = [0.98, 1.06].map((k) => new Bird(BUILDS.goose, LOOKS.goose, k));
  private t = 0;
  constructor(private W: World, private band: Band) { super('goose'); }
  /** They come up from behind, where nobody looks. `far` is how many metres the band has walked. */
  follow(dt: number, far: number, hidden: (x: number, y: number, z: number) => boolean) {
    const b = this.band, T = b.trail; this.t += dt;
    for (const o of this.all) {
      const w = WHO[o.n], s = b.head - LONG - w.back; if (!o.here) { if (far < w.after || s - 9 < T.start || b.ring || b.wet > 0.2) continue; const a = T.at(s - 9, o.at); if (!hidden(a.x, a.y + 0.6, a.z)) continue; o.here = true; o.x = a.x; o.y = a.y; o.z = a.z; o.yaw = atan2(-a.tx, -a.tz); o.v = 1; if (w.id === 'mail') this.mail = b.people.add({ x: o.x, y: o.y, z: o.z, yaw: o.yaw, mode: 'walk', style: 'hurried', phase: 0.77, scale: 1.01, folk: { skin: 0xc78a5f, hair: 0x4e3020, top: 0x8fa9c6, low: 0x2c3a55, accent: 0x2c4a7a, wear: WEAR.cap | WEAR.bag } }); }
      if (o.goal) { this.go(o, o.goal.x, o.goal.z, dt, 1.5, o.goal.yaw); continue; }
      // Each at a pace of their own, now a little closer, now a little farther behind.
      const a = T.at(max(T.start, s - 0.25 * sin(this.t * 0.5 + o.n * 2)), o.at), side = w.side + 0.15 * sin(this.t * 0.37 + o.n), room = side > 0 ? a.r : a.l, k = Math.sign(side) * min(abs(side), room); this.go(o, a.x - a.tz * k, a.z + a.tx * k, dt, b.v + 1.6, atan2(-a.tx, -a.tz));
    }
    this.pose(dt);
  }
  private go(o: One, x: number, z: number, dt: number, most: number, yaw: number) {
    const dx = x - o.x, dz = z - o.z, d = hypot(dx, dz), want = d < 0.12 && o.v < 0.3 ? 0 : min(most, d * 1.6); o.v += (want - o.v) * (1 - exp(-4 * dt)); if (o.v < 0.12 && d < 0.4) o.v = 0;
    const to = o.v > 0.25 ? atan2(-dx, -dz) : yaw, t = atan2(sin(to - o.yaw), cos(to - o.yaw)); o.yaw += t * (1 - exp(-5 * dt)); const step = min(d, o.v * dt); if (d > 1e-4) { o.x += (dx / d) * step; o.z += (dz / d) * step; }
    const y = under(this.W, o.x, o.z, o.y); if (abs(y - o.y) < 1) o.y += (y - o.y) * (1 - exp(-14 * dt));
  }
  private pose(dt: number) {
    const [m, d, ...g] = this.all, p = this.mail; if (p) { p.x = m.x; p.y = m.y; p.z = m.z; p.yaw = m.yaw; p.mode = m.v > 0.1 ? 'walk' : 'stand'; p.speed = m.v; }
    const c = this.dog; c.put(d.x, d.y, d.z, d.yaw); c.pace = d.v; c.mood = d.v > 0.1 ? 'stand' : 'sit'; if (d.v < 0.1) c.body.wag = 0.12; if (d.here) c.live(dt);
    g.forEach((o, i) => { const q = this.geese[i]; q.put(o.x, o.y, o.z, o.yaw); q.pace = o.v; q.act = o.v > 0.1 ? 'stand' : 'alert'; if (o.here && dt > 0) { if (Math.random() < dt * 0.05) q.cry = 0.35; q.ground(dt); } });
    const l = this.all.find((o) => o.here) ?? this.all[0]; this.x = l.x; this.y = l.y; this.z = l.z;
  }
  /** Take places around the chair. */
  listen(x: number, z: number, yaw: number) { const fx = -sin(yaw), fz = -cos(yaw); for (const o of this.all) { const [a, r] = HEAR[o.n], u = x + fx * a - fz * r, w = z + fz * a + fx * r; o.goal = { x: u, z: w, yaw: atan2(-(x + fx * 6 - u), -(z + fz * 6 - w)) }; } }
  get many() { return this.all.filter((o) => o.here).length; }

  update(_s: Scene) { /* the band leads them */ }
  seen() { return []; }
  draw(d: Draw, _land: Land) { if (this.all[1].here) d.beast(this.dog, 'labrador', this.all[1].y, 1); this.geese.forEach((q, i) => { const o = this.all[2 + i]; if (o.here) d.bird(q, 'goose', o.y, 1); }); }
  leave() { this.gone = true; if (this.mail) { this.band.people.remove(this.mail); this.mail = null; } for (const o of this.all) o.here = false; }
}
