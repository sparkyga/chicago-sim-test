import type { Bearing, Fowl, FowlBones } from '../../anim/fowl';
import { bearing, stoop } from '../../anim/poise';
import { Body, bonesOf } from '../zoo/body';
import { chicken } from '../zoo/feathered';
import { coarse, shade, type Beast } from '../zoo/rig';

/** Ruth: white, with black in her neck and her tail, a size larger than those in the yard. */
const SIZE = 1.14, INK = 0x1d1b1c;
function look() {
  const b = chicken(0xf7f2e6), m = b.model, tail = m.id.tail1, neck = [0, 1, 2, 3, 4].map((i) => m.id[`n${i}`]).filter((j) => j !== undefined), wings = [m.id.wr, m.id.wl];
  for (let i = 0; i < m.v; i++) {
    const j = m.rig[i * 3], x = m.pos[i * 3], y = m.pos[i * 3 + 1], c = (m.col[i * 4] << 16) | (m.col[i * 4 + 1] << 8) | m.col[i * 4 + 2];
    // The collar is streaked: dark in the middle, open at the throat.
    const k = j === tail ? 1 : neck.includes(j) && y < 0.395 ? Math.min(1, Math.max(0, (y - 0.275) * 22)) * (0.62 + 0.38 * Math.sin(x * 260 + m.pos[i * 3 + 2] * 190)) : wings.includes(j) && x < -0.085 ? 0.9 : 0;
    if (k <= 0) continue;
    const n = shade(c, INK, k); m.col[i * 4] = (n >> 16) & 255; m.col[i * 4 + 1] = (n >> 8) & 255; m.col[i * 4 + 2] = n & 255;
  }
  return b;
}
let made: { body: Body; far: ReturnType<typeof look>['model'] } | null = null;
/** Her body, made once: she sits in the booth by day and in the barn at night. */
export const ruth = () => (made ??= { body: new Body('chicken', look()), far: coarse(0.5, () => { const b = look(); bonesOf('chicken', b); return b.model; }) });

type P3 = [number, number, number];
/** What she is up to. */
export type Mood = 'look' | 'think' | 'aim' | 'peck' | 'cow' | 'blind' | 'dread' | 'triumph' | 'eat' | 'back' | 'lay' | 'proud' | 'sleep' | 'perch';

/** One hen in one room. She goes where she is sent and holds what goes with her mood; the feet follow from that. All places are in the world. */
export class Hen {
  readonly rig: Fowl; private readonly k: FowlBones;
  x = 0; y = 0; z = 0; a = 0;
  /** Where to, and which way she faces there. */ goal: { x: number; z: number; a: number; v: number } | null = null;
  mood: Mood = 'look';
  /** Seconds in this mood, and altogether. */ t = 0; private all = Math.random() * 9;
  /** The point her bill goes to, or her eye. */ aim: P3 = [0, 0, 0];
  /** Whom she looks at. */ eye: P3 = [0, 0, 0];
  /** The eye she looks with: 1 the right one. */ private side = 1; private until = 2; private v = 0;

  constructor(readonly beast: Beast) {
    const { body } = ruth(); this.rig = body.move(SIZE) as Fowl; this.k = body.bones as FowlBones;
    beast.puppet = this.rig.P; beast.size = SIZE;
  }

  /** Be there at once. */
  put(x: number, y: number, z: number, a: number) { this.x = x; this.y = y; this.z = z; this.a = a; this.goal = null; this.v = 0; this.rig.want = this.hold(); this.rig.place(x, y, z, a, () => this.y); this.write(); }
  go(x: number, z: number, a: number, v = 0.75) { this.goal = { x, z, a, v }; }
  be(m: Mood) { if (m === this.mood) return; this.mood = m; this.t = 0; }
  get there() { return !this.goal; }

  /** A point as her body sees it: ahead, up, to the right. */
  private to(p: P3): P3 { const c = Math.cos(this.a), s = Math.sin(this.a), dx = p[0] - this.x, dz = p[2] - this.z; return [dx * c - dz * s, p[1] - this.y, dx * s + dz * c]; }
  /** Turn of the head at which the eye of one side is on a point: a hen looks at you with one of them. */
  private with(p: P3, side: number, most = 2.7) { const [f, , r] = this.to(p); let w = Math.atan2(-r, f) + side * 1.15; if (w > Math.PI) w -= 2 * Math.PI; if (w < -Math.PI) w += 2 * Math.PI; return Math.min(most, Math.max(-most, w)); }
  /** The bill on a point. */
  private bill(p: P3, short = 1): Partial<Bearing> { const [f, u, r] = this.to(p), l = this.k.long * SIZE, d = Math.max(0, Math.hypot(f, r)); const h = u / SIZE; return { dip: 1, hx: (f - this.k.hip[0] * SIZE) / l - (1 - short) * 0.6, hz: r / l, mouth: u / l, pitch: Math.max(-1, Math.min(0.5, (h - 0.36) * 2.2 - (d > 0 ? 0.12 : 0))), yaw: Math.atan2(-r, Math.max(0.05, f)), lean: h < 0.3 ? -0.9 * (0.3 - h) / 0.3 : 0.14 * Math.max(0, h - 0.4) / 0.1, drop: h < 0.12 ? 0.18 : 0 }; }

  private hold(): Partial<Bearing> {
    const { t, k, all } = this, w = (a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    switch (this.mood) {
      case 'look': case 'proud': return { yaw: this.with(this.eye, this.side, 2), tilt: -0.22 * this.side, hy: 0.05, pitch: this.mood === 'proud' ? 0.12 : 0.02, lean: this.mood === 'proud' ? 0.12 : 0 };
      // One foot up, and the head goes from one side to the other.
      case 'think': return { one: 1, yaw: this.with(this.aim, this.side, 1.7), tilt: -0.3 * this.side, hy: 0.08, hx: -0.05 };
      case 'aim': return { yaw: this.with(this.aim, this.side, 1.6), pitch: 0.12, hx: -0.28, hy: 0.10, tilt: -0.15 * this.side, lean: 0.05 };
      case 'peck': return t < 0.13 ? { ...this.bill(this.aim), jaw: 0.05 } : { yaw: this.with(this.aim, this.side, 1.4), hx: -0.12, hy: 0.06 };
      case 'cow': return { yaw: this.over(), hx: -0.30, hy: 0.16, pitch: 0.05, tilt: 0 };
      // The eyes stay on the cow until the last moment, and go back at once.
      case 'blind': return t < 0.12 ? { ...this.bill(this.aim), jaw: 0.05 } : { yaw: this.over(), hx: -0.3, hy: 0.16, pitch: 0.05 };
      // She sees what she has done: nothing moves but the head, a little at a time.
      case 'dread': return { yaw: this.with(this.aim, this.side, 1.7), hy: 0.10 - 0.22 * w(0.9, 1.3), hx: -0.1 - 0.2 * w(0.9, 1.3), one: t < 0.9 ? 1 : 0, tilt: -0.25 * this.side, jaw: t > 1.3 && t < 1.7 ? 0.25 : 0 };
      case 'triumph': return { wing: 0.55 + 0.75 * Math.sin(all * 19), open: 1, lean: 0.24, hy: 0.10, pitch: 0.3, jaw: 0.2 * Math.max(0, Math.sin(all * 11)), tail: 0.3 };
      case 'eat': { const s = stoop(k, -1.0, 0.8, 0.3), n = (t * 2.6) % 1, d = n < 0.45 ? 1 : 0.5; return { ...this.bill(this.aim), lean: s.lean * d, drop: s.drop * d, pitch: -0.9 * d, mouth: (this.aim[1] - this.y) / (k.long * SIZE) + (n < 0.45 ? 0 : 0.5), jaw: n < 0.45 ? 0.2 : 0 }; }
      case 'back': return { hy: 0.02, hx: 0.05, pitch: -0.12, tail: 0.1, lean: -0.04 };
      // Down on the straw, feathers up, a push, and up again.
      case 'lay': return { sit: t < 2.6 ? 0.9 : 0.15, hy: 0.04 + 0.05 * Math.sin(t * 5) * w(0.9, 1.6), pitch: 0.18 * w(1.2, 1.8), wing: 0.10, open: 0.25 * w(0.6, 1.0) * (1 - w(2.5, 2.8)), tail: 0.35 * w(1.0, 1.6), jaw: t > 1.9 && t < 2.3 ? 0.22 : 0 };
      case 'sleep': return { ...bearing('sleep', all, k, 1, false), sit: 0, one: 1 };
      case 'perch': return { sit: 0.8, yaw: this.with(this.eye, this.side, 1.6), hy: 0.02 };
    }
  }
  /** Over her shoulder to whoever is behind her. */
  private over() { const [f, , r] = this.to(this.eye2); return Math.min(2.75, Math.max(-2.75, Math.atan2(-r, f))); }
  /** The cow. */ eye2: P3 = [0, 0, 0];

  update(dt: number) {
    if (!(dt > 0)) return;
    this.t += dt; this.all += dt; const { rig: R, goal: g, mood } = this;
    // Now the one eye, now the other.
    if ((this.until -= dt) < 0) { this.side = -this.side; this.until = mood === 'think' ? 0.35 + Math.random() * 0.3 : mood === 'dread' ? 0.45 : 1.1 + Math.random() * 2.2; }
    let face = this.a, push = 0;
    if (g) { const dx = g.x - this.x, dz = g.z - this.z, d = Math.hypot(dx, dz); if (d < 0.018) { this.x = g.x; this.z = g.z; face = g.a; if (Math.abs(turn(this.a, g.a)) < 0.12) this.goal = null; } else { face = d > 0.05 ? Math.atan2(-dz, dx) : this.a; push = Math.min(g.v, d * 9); const off = Math.abs(turn(this.a, face)); if (off > 0.8) push *= 0.15; const s = Math.min(1, (push * dt) / d); this.x += dx * s; this.z += dz * s; } }
    if (mood === 'triumph') { const r = 0.10, w = this.t * 8.4; this.x += (Math.cos(w) * r - Math.cos(w - 8.4 * dt) * r); this.z += (Math.sin(w) * r - Math.sin(w - 8.4 * dt) * r); face = Math.atan2(-Math.cos(w), -Math.sin(w)); }
    this.v += (push - this.v) * Math.min(1, dt * 12);
    const spin = mood === 'triumph' ? 14 : 9; this.a += Math.max(-spin * dt, Math.min(spin * dt, turn(this.a, face) * Math.min(1, dt * 14)));
    R.want = this.hold(); R.rests = mood === 'sleep'; R.eye = null;
    R.rate = mood === 'triumph' ? 26 : mood === 'peck' || mood === 'blind' ? 20 : mood === 'sleep' ? 2 : 9; R.quick = mood === 'peck' || mood === 'blind' ? 60 : mood === 'eat' ? 30 : mood === 'think' || mood === 'aim' ? 26 : mood === 'cow' ? 22 : mood === 'sleep' || mood === 'back' ? 5 : 16;
    R.update(dt, this.x, this.y, this.z, this.a, () => this.y); this.write();
  }
  private write() { const b = this.beast; b.x = this.x; b.y = this.y; b.z = this.z; b.a = this.a; }
}
/** The short way round from one direction to another. */
const turn = (a: number, b: number) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
