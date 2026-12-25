import type { Sketch } from '../../anim/modes';
import { Body as Figure } from '../../anim/rig';
import { pose } from '../../anim/solve';
import { WEAR, type Folk, type Mode, type People, type Person } from '../../render/people';
import type { Frame } from './court';
import { Supple } from '../courts/supple';
import { Athlete, type Act } from './figure';
import { hypot, type Man, type P3 } from './match';

/** The people around a court: who they are, and how they walk on, sit down, watch and clap. */

const { min, max, atan2, exp, PI, sin, cos } = Math;
const SHORTS = WEAR.shorts | WEAR.barefoot;

export const JOSS: Folk = { skin: 0x704327, hair: 0x2c1f18, top: 0xc9c2ae, low: 0x4d6b74, accent: 0x9c4f3c, wear: SHORTS | WEAR.cap };
/** What makes a pair different from the others, on top of how strong they are: added to running, digging, hitting; how they like to hit. */
export interface Pair { names: [string, string]; top: number; low: number; looks: [Partial<Folk>, Partial<Folk>]; size: [number, number]; run?: number; dig?: number; hit?: number; argue?: boolean; calm?: boolean; left?: number }
const S = [0xf3cfb3, 0xe3ad88, 0xc78a5f, 0x9a6038, 0x704327, 0x4b2c1c], H = [0x1f1a19, 0x2c1f18, 0x4e3020, 0x7a5232, 0xc9a45c, 0x9a4a2e, 0xa9a7a3], long = WEAR.longHair, cap = WEAR.cap;
export const PAIRS: Pair[] = [
  { names: ['Ruth', 'Omar'], top: 0x7d8f92, low: 0x4b4f58, looks: [{ skin: S[1], hair: H[6], wear: long }, { skin: S[3], hair: H[0] }], size: [0.97, 1.02], run: -0.3, hit: 0.02, calm: true },
  { names: ['Pilar', 'Wes'], top: 0xa8785a, low: 0x3f4d5e, looks: [{ skin: S[2], hair: H[0], wear: long }, { skin: S[0], hair: H[3], wear: cap }], size: [0.92, 0.95], run: 0.35, hit: -0.03 }, // short and quick
  { names: ['Dee', 'Marv'], top: 0x86806a, low: 0x5b4a44, looks: [{ skin: S[4], hair: H[0], wear: long }, { skin: S[1], hair: H[2] }], size: [0.98, 1.03], argue: true }, // the two who argue
  { names: ['Ingrid', 'Sol'], top: 0x6f7f9a, low: 0x3b4146, looks: [{ skin: S[0], hair: H[4], wear: long }, { skin: S[2], hair: H[1] }], size: [1.08, 1.11], run: -0.4, hit: 0.04, dig: -0.03 }, // tall and slow
  { names: ['Hana', 'Gus'], top: 0x7f9476, low: 0x4c5560, looks: [{ skin: S[1], hair: H[0], wear: long }, { skin: S[3], hair: H[6], wear: cap }], size: [0.94, 1.0], dig: 0.05, hit: -0.05 }, // get everything, kill nothing
  { names: ['Tomasz', 'Bea'], top: 0x9a6f74, low: 0x3e4a58, looks: [{ skin: S[0], hair: H[2] }, { skin: S[4], hair: H[1], wear: long }], size: [1.05, 0.97], hit: 0.05, dig: -0.04 },
  { names: ['Kiko', 'Len'], top: 0xb08d4e, low: 0x50565c, looks: [{ skin: S[2], hair: H[1] }, { skin: S[5], hair: H[0], wear: cap }], size: [0.99, 1.01], run: 0.1, left: 1 },
  { names: ['Moira', 'Rafe'], top: 0x64707c, low: 0x6b5b4b, looks: [{ skin: S[0], hair: H[5], wear: long }, { skin: S[2], hair: H[3] }], size: [1.0, 1.06], hit: 0.03 },
  { names: ['Yusuf', 'Cam'], top: 0x8d8f9f, low: 0x35506a, looks: [{ skin: S[3], hair: H[0] }, { skin: S[1], hair: H[4], wear: cap }], size: [1.04, 0.98], run: 0.2, dig: 0.02 },
  { names: ['Greta', 'Ike'], top: 0x9d9382, low: 0x43524a, looks: [{ skin: S[1], hair: H[6], wear: long }, { skin: S[5], hair: H[6] }], size: [0.98, 1.0], run: -0.25, dig: 0.04, calm: true },
];
const COATS = [0x4c5563, 0x6d4f43, 0x4f6152, 0x7b5a3c, 0x574a63, 0x3f5768];
/** Somebody's clothes for the time of the year. */
export function clothes(top: number, low: number, look: Partial<Folk>, cold: boolean, i = 0): Folk {
  const f: Folk = { skin: S[2], hair: H[1], accent: 0x8f9a96, ...look, top, low, wear: (look.wear ?? 0) | SHORTS };
  if (cold) { f.wear = (f.wear & long) | WEAR.coat | WEAR.beanie; f.top = COATS[i % 6]; f.low = 0x343a42; f.accent = [0xb5533c, 0x5f7f97, 0xb79a55, 0x71816a][i % 4]; }
  return f;
}
/** Two of a pair, dressed: in winter their parkas say who belongs together. */
export const dressed = (p: Pair, i: 0 | 1, cold: boolean, k: number): Folk => { const f = clothes(p.top, p.low, p.looks[i], cold, k); return f; };
export const joss = (cold: boolean): Folk => (cold ? { ...JOSS, top: 0x9c5a3a, low: 0x3b3f46, accent: 0xd0c6ae, wear: WEAR.coat | WEAR.beanie } : JOSS);
export const friend = (cold: boolean): Folk => clothes(0xb6b9ad, 0x5a5146, { skin: S[1], hair: H[3], wear: long }, cold, 4);

/** Sitting on the sand with the arms around the knees, or leaning back. */
const onSand = (ph: number) => (s: Sketch, t: number) => {
  const p = s.p, a = sin(t * 0.7 + ph * 9) * 0.02; p.seat = true;
  if (ph < 0.5) { s.hip(-0.1, 0.13, 0); p.lean = 0.28 + a; p.look = -0.12; s.foot(0, 0.42, 0.075, 0.13, 0, 0.1).foot(1, 0.44, 0.075, -0.12, 0, 0.1); s.hand(0, 0.36, 0.42, 0.06).hand(1, 0.35, 0.4, -0.05).tips(0, 0.5, -0.2, -0.8).tips(1, 0.5, -0.2, 0.8); p.grip[0] = p.grip[1] = 0.4; }
  else { s.hip(-0.12, 0.13, 0); p.lean = -0.3 + a; p.look = 0.2; s.foot(0, 0.62, 0.08, 0.15, 0.3, 0.2).foot(1, 0.46, 0.075, -0.13, 0, 0.1); s.hand(0, -0.45, 0.05, 0.26).hand(1, -0.44, 0.05, -0.27).bend(0, -1, 0.1, 0.4).bend(1, -1, 0.1, -0.4).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, -0.8, 0, 0.5).tips(1, -0.8, 0, -0.5); p.grip[0] = p.grip[1] = 0.08; }
};
/** Hands on the knees, blowing. */
export const tired = (s: Sketch, t: number) => { const p = s.p, b = sin(t * 3.4) * 0.012; s.hip(-0.12, 0.79 + b * 0.5, 0); p.lean = 0.95 + b * 2; p.look = -0.35; s.foot(0, 0.02, 0.075, 0.2, 0, 0.1).foot(1, 0.02, 0.075, -0.2, 0, 0.1); s.hand(0, 0.24, 0.55, 0.2).hand(1, 0.24, 0.55, -0.2).bend(0, -0.5, 0.3, 0.9).bend(1, -0.5, 0.3, -0.9).palm(0, -0.2, -0.8, 0).palm(1, -0.2, -0.8, 0); };
/** Sand off the thighs, one after the other. */
export const brush = (s: Sketch, t: number) => { const p = s.p, w = sin(t * 9), k = t % 1.2 < 0.6 ? 0 : 1; p.lean = 0.45; p.look = 0.7; p.hip[1] = 0.86; for (const i of [0, 1] as const) { const z = i ? -1 : 1, on = i === k ? 1 : 0; s.hand(i, 0.2, 0.68 + 0.09 * w * on, z * (0.17 + 0.03 * on)).palm(i, -1, 0, 0).tips(i, 0.1, -1, 0); p.grip[i] = 0.1; } };
/** Both arms out: what was that? */
export const how = (s: Sketch, t: number) => { const p = s.p, b = 0.03 * sin(t * 8) * max(0, 1 - t); p.lean = 0.12; p.look = -0.05; for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.3, 1.12 + b, z * 0.42).palm(i, 0.1, 1, z * 0.2).tips(i, 0.8, 0.1, z * 0.6).bend(i, -0.5, -1, z * 0.4); p.grip[i] = 0.05; } };
/** A fist, low and quick. */
export const fist = (s: Sketch, t: number) => { const p = s.p, k = Math.max(0, Math.sin(Math.min(PI, t * 7))); p.lean = 0.12 - 0.06 * k; p.hip[1] = 0.87; s.hand(0, 0.3, 1.02 + 0.2 * k, 0.16).bend(0, -0.6, -0.8, 0.5); p.grip[0] = 1; s.hand(1, 0.1, 0.98, -0.24); p.grip[1] = 0.7; };

/** Somebody at a court, whatever he does: plays, walks, stands or sits. */
export class Body {
  readonly A: Athlete;
  /** The body as it is drawn. */
  private readonly now = new Figure(); private readonly bones = { body: this.now, grip: [0.27, 0.27] as [number, number] };
  private readonly arms = new Supple(1.3);
  person: Person | null;
  x = 0; z = 0; vx = 0; vz = 0; face = 0;
  /** Plays as this man. */
  man: Man | null = null;
  /** On the way there, and what to do then. */
  goal: { x: number; z: number; face: number; v: number; then: 'stand' | 'bench' | 'sand' | 'gone'; /** Places to pass on the way. */ via: [number, number][] } | null = null;
  rests: 'stand' | 'bench' | 'sand' | 'gone' = 'stand';
  size = 1;
  /** So far away that nobody sees more than that he is there. */
  far = false;
  /** Has the ball in his hands, or gets it in a moment. */
  holds = false;
  /** Between the points: walks and stands like anybody. */
  calm = false;
  /** How he walks and stands then: one of the styles in anim/gait.ts. */
  style = 'plain'; stands = 'plain';
  /** Seconds without anything new to do. */
  idle = 0;
  constructor(private people: People | null, folk: Folk | null, readonly ph = Math.random()) {
    this.A = new Athlete(ph); this.lounge = onSand(ph);
    this.person = people && folk ? people.add({ x: 0, y: 0, z: 0, folk, phase: ph, bones: this.bones }) : null;
  }
  /** In the cold they hug themselves while they stand; in the summer some have their hands on the hips. */
  cool(cold: boolean) { this.style = cold ? 'cold' : 'plain'; this.stands = cold ? 'cold' : this.ph < 0.4 ? 'tired' : 'plain'; return this; }
  put(x: number, z: number, face: number) { this.x = x; this.z = z; this.face = face; this.vx = this.vz = 0; this.A.reset(); this.arms.reset(); return this; }
  dress(f: Folk) { if (this.person) this.person.folk = f; return this; }
  hide(on: boolean) { if (this.person) this.person.hidden = on; }
  act(a: Act | null) { this.A.act = a; }
  send(x: number, z: number, face: number, then: 'stand' | 'bench' | 'sand' | 'gone' = 'stand', v = 1.55, via: [number, number][] = []) { this.goal = { x, z, face, v, then, via }; this.rests = 'stand'; }
  leave() { if (this.person && this.people) this.people.remove(this.person); this.person = null; }

  /** One frame. `look` is what everybody's eyes are on. */
  update(dt: number, f: Frame, t: number, look: P3 | null, ready: number) {
    const m = this.man, p = this.person;
    if (m) { this.x = m.x; this.z = m.z; this.vx = m.vx; this.vz = m.vz; this.face = m.face; this.rests = 'stand'; this.goal = null; } else if (this.goal) {
      const g = this.goal, on = g.via[0], dx = (on ? on[0] : g.x) - this.x, dz = (on ? on[1] : g.z) - this.z, d = hypot(dx, dz), v = on ? g.v : min(g.v, d * 3), k = 1 - exp(-5 * dt);
      this.vx += ((d ? dx / d : 0) * v - this.vx) * k; this.vz += ((d ? dz / d : 0) * v - this.vz) * k; this.x += this.vx * dt; this.z += this.vz * dt;
      this.turn(on || d > 0.35 ? atan2(-dz, dx) : g.face, dt);
      if (on) { if (d < 0.7) g.via = g.via.slice(1); } else if (d < 0.08) { this.x = g.x; this.z = g.z; this.vx = this.vz = 0; this.rests = g.then; this.face = g.face; this.goal = null; }
    } else { this.vx = this.vz = 0; this.idle += dt; }
    const sits = !m && (this.rests === 'bench' || this.rests === 'sand') && !this.goal;
    if (this.far) { this.A.reset(); this.arms.reset(); } else if (!sits || !p) this.A.update(dt, { x: this.x, z: this.z, vx: this.vx, vz: this.vz, face: this.face, doing: m?.doing ?? null, t, look: this.holds && !m?.doing ? null : look, ready: m ? ready * (this.holds ? 0.3 : 1) : 0, holds: this.holds, calm: !m || this.calm, style: hypot(this.vx, this.vz) > 0.2 || m ? this.style : this.stands });
    if (!p) return;
    const [X, Z] = f.world(this.x, this.z); p.x = X; p.z = Z; p.scale = this.size; p.hidden = this.rests === 'gone' && !m;
    p.y = f.y(this.x, this.z) - 0.02 * (sits ? 0 : 1); p.yaw = f.yaw(this.face);
    p.mode = 'stand' as Mode; p.pose = null; p.bones = this.bones; p.seat = undefined;
    if (sits) {
      p.bones = null; if (this.rests === 'bench') { p.mode = 'sit'; p.seat = 0.45 / this.size; } else p.pose = this.sand;
      if (look) { const [u, v] = f.world(look.x, look.z); this.eye.x = u; this.eye.z = v; this.eye.y = f.y0 + look.y; p.look = this.eye; } else p.look = null;
    } else { p.look = null; if (!this.far) { pose(this.now, this.A.S.p); this.arms.settle(this.now, dt); const g = this.A.S.p.grip!; this.bones.grip[0] = g[0]; this.bones.grip[1] = g[1]; } }
  }
  private eye = { x: 0, y: 0, z: 0 };
  private lounge: (s: Sketch, t: number) => void;
  private sand = (t: number) => { const s = this.A.S.rest(); this.lounge(s, t); return s.p; };
  private turn(to: number, dt: number) { const d = atan2(sin(to - this.face), cos(to - this.face)); this.face += d * (1 - exp(-7 * dt)); }
}
