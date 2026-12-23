import { audio } from '../../../core/audio';
import { U } from '../../../render/materials';
import { folk, WEAR, type Folk, type People, type Person } from '../../../render/people';
import { diamondY, fence, fromHome, toHome, HOME, YAW_OUT, type P2 } from '../plan';

/** Who throws and who fetches: a pitcher and three outfielders in plain practice clothes. */
const { hypot, atan2, min, max, PI, exp } = Math, D = PI / 180;
const turnTo = (from: number, to: number) => { const d = (to - from) % (PI * 2); return d > PI ? d - PI * 2 : d < -PI ? d + PI * 2 : d; };
/** Seconds from the first move of the pitcher until the ball leaves his hand, and until he stands again. */
export const WINDUP = 0.95, THROWN = 1.4;
/** Where on the scale of the pitching motion from 0 to 1 the hand lets go. */
const LET_GO = 0.68;

/** Where a ball is going to be: x, y, z every tenth of a second, and how it ends. */
export interface Track { pts: number[]; /** Index of the first touch of the ground, or -1. */ down: number; over: boolean }
export const EVERY = 0.1;

interface Fielder { p: Person; home: P2; to: P2 | null; wait: number; on: boolean; done: boolean }
/** How fast they go after a ball and back again, and how long it takes them to see where it is going. It is only practice. */
const RUN = 5.6, JOG = 3.2, NOTICE = 0.45;

export class Team {
  readonly pitcher: Person;
  readonly field: Fielder[];
  /** Seconds into the pitching motion, or -1. */
  private motion = -1;
  constructor(people: People) {
    const [x, z] = fromHome(18.3, 0.02);
    this.pitcher = people.add({ x, y: diamondY(x, z), z, yaw: YAW_OUT + PI, mode: 'stand', scale: 1.04, phase: 0.3, folk: this.wear(0) });
    this.field = ([[86, -27], [97, 1], [87, 29]] as const).map(([d, a], i) => { const h = fromHome(d * Math.cos(a * D), d * Math.sin(a * D)), p = people.add({ x: h[0], y: diamondY(h[0], h[1]), z: h[1], yaw: YAW_OUT + PI, scale: [1, 1.03, 0.98][i], phase: 0.2 + i * 0.31, folk: this.wear(i + 1) }); return { p, home: h, to: null, wait: 0, on: false, done: false }; });
  }
  private wear(i: number): Folk {
    const cold = U.uSnow.value > 0.05 || U.uLeaf.value < 0.25;
    return { skin: [0x9a6038, 0xe3ad88, 0x704327, 0xc78a5f][i], hair: [0x1f1a19, 0x4e3020, 0x1f1a19, 0x2c1f18][i], top: [0x4a6086, 0x8d9296, 0x4a6086, 0x8d9296][i], low: [0xb9b8b2, 0xb3b2ac, 0xb9b8b2, 0xb3b2ac][i], accent: 0x33486b, wear: WEAR.cap | (cold ? WEAR.coat : 0) };
  }
  /** Back to where they belong at once, dressed for the weather, for when nobody has been watching. */
  reset() {
    this.motion = -1; this.pitcher.mode = 'stand'; this.pitcher.speed = 0; this.pitcher.folk = this.wear(0);
    this.field.forEach((f, i) => { [f.p.x, f.p.z] = f.home; f.p.y = diamondY(...f.home); f.p.mode = 'stand'; f.p.folk = this.wear(i + 1); f.to = null; f.on = f.done = false; });
  }

  /** Begin to throw. The ball leaves the hand after WINDUP seconds. */
  wind() { this.motion = 0; }
  /** Stop in the middle of it. */
  rest() { this.motion = -1; this.pitcher.mode = 'stand'; }

  /** Send whoever is nearest in time after a ball, and the others a few steps along. */
  chase(t: Track, bounds: (x: number, z: number) => P2 = short) {
    const n = t.pts.length / 3;
    let who: Fielder | null = null, when = 1e9, at: P2 = [0, 0];
    for (const f of this.field) {
      f.done = false; f.on = false;
      for (let i = 3; i < n; i++) {
        const x = t.pts[i * 3], y = t.pts[i * 3 + 1], z = t.pts[i * 3 + 2], g = diamondY(x, z);
        if (y - g > 2.1 && i < n - 1) continue;
        const q = bounds(x, z), need = hypot(q[0] - f.p.x, q[1] - f.p.z) / RUN + NOTICE, time = i * EVERY, late = i === n - 1 ? max(time, need) : time;
        if (need > time && i < n - 1) continue;
        if (late < when) { when = late; who = f; at = q; }
        break;
      }
    }
    for (const f of this.field) {
      f.wait = NOTICE + 0.12 * f.p.phase;
      if (f === who) { f.to = at; f.on = true; } else { const d = hypot(at[0] - f.p.x, at[1] - f.p.z), k = min(0.3, 9 / max(9, d)); f.to = d < 60 ? bounds(f.p.x + (at[0] - f.p.x) * k, f.p.z + (at[1] - f.p.z) * k) : null; }
    }
    return who !== null;
  }
  /** Everyone walks back. */
  home() { for (const f of this.field) { f.to = hypot(f.p.x - f.home[0], f.p.z - f.home[1]) > 0.6 ? f.home : null; f.on = f.done = false; f.wait = 0.2 + 0.4 * f.p.phase; } }

  /** Somebody has the ball if it is within reach. Gives the one who has it. */
  reach(x: number, y: number, z: number): Person | null {
    for (const f of this.field) if (f.on && hypot(f.p.x - x, f.p.z - z) < 1.25 && y - f.p.y < 2.45) { f.on = false; f.done = true; f.to = null; f.p.mode = 'stand'; return f.p; }
    return null;
  }

  /** `eye` is what they look at: the ball in play, or null for the batter. */
  update(dt: number, eye: { x: number; z: number } | null) {
    const q = this.pitcher;
    if (this.motion >= 0) {
      this.motion += dt;
      // A slow start, then the arm comes round.
      const m = this.motion, c = m < WINDUP ? (LET_GO * (m / WINDUP) ** 1.15) : LET_GO + (1 - LET_GO) * min(1, (m - WINDUP) / 0.24);
      q.mode = 'pitch'; q.speed = c;
      if (m > THROWN) { this.motion = -1; q.mode = 'stand'; q.speed = 0; }
    }
    const [mx, mz] = [q.x, q.z];
    q.yaw += turnTo(q.yaw, this.motion < 0 && eye ? atan2(mx - eye.x, mz - eye.z) : YAW_OUT + PI) * (1 - exp(-7 * dt));
    for (const f of this.field) {
      const p = f.p;
      let v = 0, face = eye ? atan2(p.x - eye.x, p.z - eye.z) : atan2(p.x - HOME.x, p.z - HOME.z);
      if ((f.wait -= dt) <= 0 && f.to) {
        const dx = f.to[0] - p.x, dz = f.to[1] - p.z, d = hypot(dx, dz), top = f.on ? RUN : JOG;
        if (d < 0.15) f.to = null; else { v = min(top, d * 3 + 0.4); const s = min(d, v * dt); p.x += (dx / d) * s; p.z += (dz / d) * s; p.y = diamondY(p.x, p.z); face = atan2(-dx, -dz); }
      }
      p.mode = v > 0.2 ? 'walk' : 'stand'; p.speed = v;
      p.yaw += turnTo(p.yaw, face) * (1 - exp(-9 * dt));
      if (v > 2 && audio.near(p.x, p.z, 18) > 0.02 && Math.random() < dt * 5) audio.play('step-soft', 0.4 * audio.near(p.x, p.z, 18));
    }
  }
}
/** The nearest place where a fielder can stand for a ball at x, z: not in the ivy. */
export function short(x: number, z: number): P2 {
  const [f, r] = toHome(x, z), d = hypot(f, r), a = max(-44 * D, min(44 * D, atan2(r, max(0.1, f)))), most = fence(a).d - 1.5;
  return d <= most && Math.abs(atan2(r, f)) < 47 * D ? [x, z] : fromHome(Math.cos(a) * min(d, most), Math.sin(a) * min(d, most));
}
/** Clothes for somebody in the stands. */
export const visitor = (rnd: () => number, cold: boolean): Folk => folk(rnd, { fan: true, cold });
