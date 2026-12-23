import { B, NUMS, PITCH, Q, ROLL, SIZE, X, Y, YAW, Z } from './skin';

export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const sat = (v: number) => clamp(v, 0, 1);
/** The short way round from one heading to another. */
export const turnBy = (from: number, to: number) => { const d = (to - from) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
/** Share of the way to go in dt seconds. */
export const gain = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
/** Yaw that looks along (dx, dz). 0 is north, positive turns left. */
export const heading = (dx: number, dz: number) => Math.atan2(-dx, -dz);
export const smooth = (a: number, b: number, v: number) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** A row of numbers from 0 to 1 that is always the same for the same seed. */
export const dice = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** What an animal knows about the ground under it. See Land.foot. */
export interface Lie { /** Where it was looked up, and how good the map was then. */ x: number; z: number; age: number; /** Height. */ y: number; /** Rise per metre to the east and to the south, and where that was looked up. */ e: number; s: number; u: number; v: number }
export const lie = (): Lie => ({ x: 1e9, z: 0, age: -1, y: 0, e: 0, s: 0, u: 1e9, v: 0 });

/** What the motions have to know about a bird: measures of the resting body in metres, angles in radians. */
export interface Build {
  /** Middle of the body and hips above the ground, water line, back or head for the shadow, half length, half width. */
  body: number; hip: number; water: number; tall: number; long: number; wide: number;
  /** How far the body points up at rest. In the air it lies level. */ tilt: number;
  /** Wing beats a second, how far the wings swing, speed in the air and on foot. */ beat: number; power: number; fly: number; walk: number;
  /** Lean, two bends of the neck and the head that bring the bill to the ground. */ peck: [number, number, number, number];
  /** How much the head nods while it walks: 1 is a pigeon. */ bob: number;
  /** Goes on both feet at once. */ hops?: boolean;
}
export type Act = 'stand' | 'sit' | 'alert' | 'peck' | 'preen' | 'sleep' | 'hiss' | 'dabble';

/** One bird: its place, and the motion of its body. What it does and why is up to the flock. */
export class Bird {
  readonly p = new Float32Array(NUMS);
  act: Act = 'stand';
  /** How far up the ladder from standing to flying: 0 on its feet, 1 on its wings. */
  air = 0;
  /** Afloat: no legs to be seen. */
  afloat = false;
  /** Metres per second over the ground, for the legs. */
  pace = 0;
  readonly lie = lie();
  private stride = Math.random();
  private step = 0;
  private wings = Math.random();
  private aim = new Float32Array(NUMS);
  private t = Math.random() * 50;
  private glance = 0; private look = 0;
  /** Which way it tucks its head. */
  readonly side = Math.random() < 0.5 ? 1 : -1;
  size: number;

  constructor(readonly k: Build, look: number, size = 1) { this.p[SIZE] = this.size = size; this.p[7] = look; this.p[27] = Math.random(); }

  get x() { return this.p[X]; } get y() { return this.p[Y]; } get z() { return this.p[Z]; } get yaw() { return this.p[YAW]; }
  put(x: number, y: number, z: number, yaw = this.yaw) { const p = this.p; p[X] = x; p[Y] = y; p[Z] = z; p[YAW] = yaw; }
  /** Turn towards a heading at most `rate` radians a second. Gives what is left. */
  turn(to: number, rate: number, dt: number) { const d = turnBy(this.yaw, to), s = clamp(d, -rate * dt, rate * dt); this.p[YAW] += s; return Math.abs(d - s); }

  /** Pose for standing, walking and swimming. `mind` is a heading worth a look, or null. */
  ground(dt: number, mind: number | null = null) {
    const { p, k, aim: A, act } = this, s = this.size;
    this.t += dt;
    A.fill(0, 8, 27);
    let rate = 7;
    // Birds do not turn their eyes, they turn their heads, and they do it in jerks.
    if ((this.look -= dt) < 0) { this.look = 0.5 + Math.random() * 1.8; this.glance = Math.random() < 0.3 ? 0 : (Math.random() - 0.5) * 2.2; }
    const at = mind === null ? this.glance : clamp(turnBy(this.yaw, mind), -1.6, 1.6);
    switch (act) {
      case 'peck': { // pick, pick, look up; a goose only tugs at the grass
        const c = (this.t * 1.55) % 1, d = k.hip > 0.2 ? 1.03 + 0.05 * Math.sin(this.t * 7) : c < 0.55 ? 0.98 + 0.22 * Math.sin((c / 0.55) * Math.PI * 4) : 0.5 + 0.4 * Math.abs(Math.cos((c - 0.55) * 7)); [A[B.LEAN], A[B.N1], A[B.N2], A[B.HEAD]] = [k.peck[0] * d, k.peck[1] * d, k.peck[2] * d, k.peck[3] * d]; A[B.TURN] = 0.35 * Math.sin(this.t * 0.9); rate = 15; break; }
      // Laid back over the shoulder, the bill in the feathers of the back.
      case 'preen': { const w = Math.sin(this.t * 11) * 0.07; [A[B.N1], A[B.N2], A[B.HEAD], A[B.TURN]] = k.hip > 0.2 ? [0.95 + w, 1.0, -1.75 - w, 2.35 * this.side] : [0.95 + w, 0.3, -0.9 - w, 2.1 * this.side]; A[B.LEAN] = 0.08; rate = 4; break; }
      case 'sleep': [A[B.N1], A[B.N2], A[B.HEAD], A[B.TURN]] = k.hip > 0.2 ? [1.0, 1.05, -2.0, 2.6 * this.side] : [1.1, 0.5, -1.3, 2.9 * this.side]; A[B.SIT] = 0.75; A[B.LEAN] = 0.012 * Math.sin(this.t * 1.7); rate = 2.5; break;
      case 'hiss': A[B.LEAN] = -0.16; A[B.N1] = -1.12; A[B.N2] = -0.28; A[B.HEAD] = 1.18 + 0.05 * Math.sin(this.t * 13); A[B.JAW] = 0.34; A[B.TURN] = at * 0.6; A[B.OPEN] = 0; rate = 5; break;
      case 'dabble': A[B.N1] = -0.5; A[B.HEAD] = 0.15 * Math.sin(this.t * 6); rate = 4; break;
      case 'alert': A[B.N1] = 0.10; A[B.N2] = 0.06; A[B.HEAD] = -0.10; A[B.LEAN] = 0.07; A[B.TURN] = at; rate = 9; break;
      default: A[B.TURN] = at; A[B.HEAD] = 0.05 * Math.sin(this.t * 0.7); if (act === 'sit') A[B.SIT] = 0.8; rate = 11;
    }
    // Legs, and the head that stays where it is while the body walks on.
    const long = 4 * k.hip * 0.48 * s, moving = this.pace > 0.02;
    this.step += ((moving ? 1 : 0) - this.step) * gain(9, dt);
    const a = this.step;
    if (k.hops) {
      if (moving || this.stride > 0.02) this.stride += dt * (moving ? this.pace / (long * 0.9) : 3);
      if (this.stride >= 1) this.stride = moving ? this.stride % 1 : 0;
      const u = Math.sin(this.stride * Math.PI) * a, h = 0.55 * Math.cos(this.stride * Math.PI) * a;
      A[B.HR] = A[B.HL] = -h; A[B.KR] = A[B.KL] = -0.5 * u; this.hop = 0.55 * k.hip * u * s;
    } else {
      this.stride = (this.stride + (dt * this.pace) / long) % 1;
      const w = this.stride * TAU, sn = Math.sin(w), cs = Math.cos(w), f = (this.stride * 2) % 1;
      if (!this.afloat) { A[B.HR] = 0.5 * sn * a; A[B.HL] = -0.5 * sn * a; A[B.KR] = -0.85 * Math.max(0, cs) * a; A[B.KL] = -0.85 * Math.max(0, -cs) * a; A[B.TILT] = (k.wide / k.hip) * 0.10 * sn * a; }
      // For most of every step the head hangs in the air where it was, then it is thrown forward.
      if (act !== 'peck' && !this.afloat) A[B.BOB] = (f < 0.62 ? 1 - (2 * f) / 0.62 : -1 + 2 * smooth(0.62, 1, f)) * 0.155 * k.bob * long / s * a;
      this.hop = 0;
    }
    if (this.afloat) { A[B.SIT] = 1.1; A[B.LEAN] += 0.02 * Math.sin(this.t * 1.3); A[B.TILT] = 0.025 * Math.sin(this.t * 1.05); }
    const e = gain(rate, dt), q = gain(70, dt);
    for (let i = 8; i < 27; i++) p[i] += (A[i] - p[i]) * (i >= B.HR && i <= B.KL || i === B.BOB || i === B.TILT ? q : e);
    const up = act === 'dabble' ? -1.25 + 0.06 * Math.sin(this.t * 5) : 0;
    p[PITCH] += (up - p[PITCH]) * gain(4, dt); p[ROLL] -= p[ROLL] * gain(8, dt);
  }
  /** Height of a hop, for whoever sets the place. */
  hop = 0;
  /** How far the body hangs below its standing height: in the water, or on folded legs. */
  get low() { return (this.afloat ? this.k.water : this.p[B.SIT] * this.k.hip * 0.82) * this.size; }

  /** Pose in the air. `climb` is the vertical speed, `effort` runs from gliding, 0, to beating hard, 1; `brake` is landing. */
  fly(dt: number, climb: number, bank: number, effort: number, brake: number, reach = 1) {
    const { p, k } = this, e = gain(9, dt), beat = k.beat * (0.8 + 0.35 * effort) * TAU;
    this.t += dt;
    this.wings = (this.wings + dt * beat) % TAU;
    const w = this.wings, A = k.power * smooth(0.04, 0.6, effort) * (1 + 0.25 * brake), c = Math.cos(w), up = Math.max(0, -Math.sin(w)), rest = k.beat > 5 ? 0.30 : 0.10;
    const set = (i: number, v: number, g = e) => { p[i] += (v - p[i]) * g; };
    set(B.OPEN, reach, gain(16, dt)); set(B.FLAP, A > 0.05 ? 0.12 + A * c : rest + 0.02 * Math.sin(this.t * 1.9), gain(60, dt)); set(B.TIP, A > 0.05 ? -0.42 * A * Math.cos(w - 0.9) : -rest * 0.75, gain(60, dt)); set(B.SWEEP, A * 0.55 * up + (climb < -2.5 ? 0.35 : 0), gain(40, dt));
    const neck = lerp(k.hip > 0.2 ? 1.15 : 0.62, 0.62, brake) + 0.1 * effort; // geese stretch it out
    set(B.LEAN, -k.tilt); set(B.N1, -neck); set(B.N2, -0.16); set(B.HEAD, k.tilt + neck + 0.1); set(B.TURN, clamp(bank * -0.5, -0.4, 0.4)); // the bill stays level
    set(B.HR, lerp(-0.95, 0.35, brake)); set(B.HL, lerp(-0.95, 0.35, brake)); set(B.KR, lerp(-0.75, 0.05, brake)); set(B.KL, lerp(-0.75, 0.05, brake));
    set(B.SIT, 1 - sat(brake * 2)); set(B.BOB, 0); set(B.JAW, 0); set(B.TILT, 0); set(B.FAN, clamp(0.12 + 0.4 * Math.abs(bank) + 0.9 * brake, 0, 1)); set(B.TAIL, -0.35 * brake);
    set(PITCH, clamp(climb * 0.07, -0.35, 0.7) + 0.55 * brake, gain(7, dt)); set(ROLL, clamp(bank, -0.95, 0.95), gain(6, dt));
    p[B.BOB] = 0;
    return -0.018 * k.power * A * c * (k.long / 0.13); // the body goes up as the wings go down
  }
}
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** What the motions have to know about a four-legged animal. */
export interface Frame {
  body: number; tall: number; long: number; wide: number; /** Where the hips are, forward of the middle. */ hips: number; /** Length of a leg. */ leg: number; walk: number; run: number;
  /** Length of a stride in legs, at a walk and flat out. */ step: [number, number];
  /** Both hind legs at once, back arched, at any speed. The others trot until they are in a hurry. */ bounds: boolean;
  /** How high it leaps, in legs. */ leap: number;
}
export type Mood = 'stand' | 'sit' | 'eat' | 'dig' | 'low' | 'look' | 'freeze';

/** One four-legged animal. */
export class Critter {
  readonly p = new Float32Array(NUMS);
  mood: Mood = 'stand';
  pace = 0;
  /** Heading worth a look, or null. */
  mind: number | null = null;
  /** Clinging to something steep: all of the body follows the pitch. */
  steep = false;
  readonly lie = lie();
  /** The body on sloping ground: nose up, right side down. */
  private rise = 0; private lean = 0;
  private aim = new Float32Array(NUMS);
  /** The posture without the legs' work, the posture of the stride, and how much of the stride shows. */
  private rest = new Float32Array(NUMS); private gait = new Float32Array(NUMS); private go = 0; private hurry = 0;
  private stride = Math.random();
  private t = Math.random() * 50;
  private glance = 0; private look = 0; private flick = 0;
  hop = 0;
  constructor(readonly k: Frame, look: number, readonly size = 1) { this.p[SIZE] = size; this.p[7] = look; this.p[27] = Math.random(); }

  get x() { return this.p[X]; } get y() { return this.p[Y]; } get z() { return this.p[Z]; } get yaw() { return this.p[YAW]; }
  put(x: number, y: number, z: number, yaw = this.yaw) { const p = this.p; p[X] = x; p[Y] = y; p[Z] = z; p[YAW] = yaw; }
  turn(to: number, rate: number, dt: number) { const d = turnBy(this.yaw, to), s = clamp(d, -rate * dt, rate * dt); this.p[YAW] += s; return Math.abs(d - s); }
  /** Stand on the ground at height y, along its slope. */
  stand(y: number) {
    const { lie: l, yaw, k } = this, s = Math.sin(yaw), c = Math.cos(yaw), up = -l.e * s - l.s * c;
    this.rise = Math.atan(up); this.lean = -Math.atan(l.e * c - l.s * s);
    this.put(this.x, y + this.hop + up * k.hips * this.size, this.z); // it is the hips that the body turns about
  }

  /** Pose from mood and pace. `tail` is how high the tail is carried at rest. */
  pose(dt: number, tail = 0) {
    const { p, k, aim: A, rest: R, gait: G, mood } = this, moving = this.pace > 0.03;
    this.t += dt;
    A.fill(0, 8, 27);
    if ((this.look -= dt) < 0) { this.look = 0.6 + Math.random() * 2.2; this.glance = Math.random() < 0.35 ? 0 : (Math.random() - 0.5) * 1.5; if (Math.random() < 0.4) this.flick = 0.7; }
    this.flick = Math.max(0, this.flick - dt);
    const at = this.mind !== null ? clamp(turnBy(this.yaw, this.mind), -1.3, 1.3) : this.glance, twitch = this.flick > 0 ? Math.sin(this.flick * 26) * this.flick : 0;
    let rate = 9;
    A[Q.T1] = tail; A[Q.T2] = -0.85 * tail; // up, and over backwards at the end
    if (moving) { A[Q.TURN] = this.mind !== null ? at * 0.7 : 0; rate = 14; } else {
      A[Q.TURN] = at;
      if (mood === 'sit' || mood === 'eat') {
        A[Q.REAR] = k.bounds ? 0.98 : 0.6; A[Q.NECK] = -0.48; A[Q.HEAD] = -0.42; A[Q.T1] = A[Q.REAR] + 1.75 + 0.5 * twitch; A[Q.T2] = -1.0 - 0.8 * twitch;
        A[Q.FR] = A[Q.FL] = 0.55; A[Q.FRK] = A[Q.FLK] = 1.15;
        if (mood === 'eat') { const n = Math.sin(this.t * 23) * 0.05; A[Q.HEAD] += n - 0.1; A[Q.FR] += 0.12 - n; A[Q.FL] += 0.12 - n; A[Q.TURN] = 0; }
      } else if (mood === 'dig') { const n = Math.sin(this.t * 17); A[Q.NECK] = -0.75; A[Q.HEAD] = 0.1; A[Q.REAR] = -0.12; A[Q.FR] = 0.35 * n + 0.2; A[Q.FL] = -0.35 * n + 0.2; A[Q.TURN] = 0; A[Q.T2] += 0.3 * twitch; } else if (mood === 'low') { A[Q.NECK] = -0.55; A[Q.HEAD] = 0.05 + 0.07 * Math.sin(this.t * 9); A[Q.TURN] = 0.25 * Math.sin(this.t * 0.8); A[Q.EARS] = 0.12; } else if (mood === 'look') { A[Q.NECK] = 0.12; A[Q.HEAD] = -0.10; } else if (mood === 'freeze') { A[Q.TURN] = 0; A[Q.NECK] = 0.05; A[Q.T2] += 0.9 * twitch; rate = 14; }
      A[Q.SPINE] = 0.012 * Math.sin(this.t * 5);
    }
    this.go += ((moving ? 1 : 0) - this.go) * gain(15, dt);
    if (this.go > 0.01) this.run(dt, tail); else this.hop = 0;
    const e = gain(rate, dt), u = this.go > 0.01 ? this.go : 0;
    for (let i = 8; i < 27; i++) { R[i] += (A[i] - R[i]) * e; p[i] = R[i] + G[i] * u; }
    if (!this.steep) { p[PITCH] += (this.rise - p[PITCH]) * gain(12, dt); p[ROLL] += (this.lean - turnBy(0, p[ROLL])) * gain(12, dt); }
  }

  /** What the stride adds to the posture. */
  private run(dt: number, tail: number) {
    const { k, gait: G } = this, s = this.size, fast = sat((this.pace - k.walk * 1.4) / (k.run - k.walk * 1.4)), step = lerp(k.step[0], k.step[1], fast);
    this.stride = (this.stride + (dt * this.pace) / (step * k.leg * s)) % 1;
    this.hurry += ((k.bounds || fast > 0.6 ? 1 : 0) - this.hurry) * gain(8, dt);
    const g = this.hurry, t = 1 - g, w = this.stride * TAU, wave = (at: number) => Math.cos(w - at * TAU); // 1 at that moment of the stride, -1 half a stride later
    const a = Math.min(0.62, step / 4.1), b = lerp(0.62, 0.95, fast);
    /** Forward at one moment, back half a stride later, and lifted on the way forward: at a trot, and in leaps. */
    const leg = (i: number, trot: number, leap: number, lift: number) => { G[i] = a * wave(trot) * t + b * wave(leap) * g; G[i + 1] = -lift * (Math.max(0, wave(trot - 0.25)) * t + 1.3 * Math.max(0, wave(leap - 0.25)) * g); };
    leg(Q.FR, 0.25, 0.38, 0.75); leg(Q.FL, 0.75, 0.47, 0.75); leg(Q.HR, 0.75, 0.85, 0.6); leg(Q.HL, 0.25, 0.88, 0.6);
    // In leaps: off the hind legs, stretched out in the air, down on the forelegs, and the back rounds while the hind ones come up beside them.
    const r = b * g * (0.45 + 0.9 * k.leap);
    G[Q.SPINE] = -0.36 * r * wave(0.88); G[Q.REAR] = 0.24 * r * wave(0.2); G[Q.NECK] = -0.22 * r * wave(0.2);
    G[Q.EARS] = 0.35 * fast; G[Q.WAG] = 0.12 * wave(0.25) * t;
    G[Q.T1] = -0.75 * tail * fast + 0.14 * wave(0) * g; G[Q.T2] = 0.85 * tail * fast + 0.24 * wave(0.12) * g;
    this.hop = k.leg * s * (0.035 * Math.abs(wave(0)) * t + k.leap * lerp(0.7, 1, fast) * Math.max(0, wave(0.36)) * g) * this.go;
  }
}
