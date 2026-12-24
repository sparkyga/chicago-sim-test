/** Feet. A foot that carries weight stays exactly where it landed, whatever the body does above it. Then it is lifted and swings to the place where it will
 *  be needed next: under the body as it will be by then, and ahead of it by half of the way the body goes while the foot stands. So stride and pace follow
 *  from the speed, turns are stepped around, and nobody slides. Works for two feet and for four. */
export const TAU = Math.PI * 2;
/** Length of a line. Math.hypot does the same many times slower. */
export const hyp = (x: number, y: number, z = 0) => Math.sqrt(x * x + y * y + z * z);
export const gain = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
export const sat = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (a: number, b: number, v: number) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
/** The short way round from one angle to another. */
export const turnBy = (from: number, to: number) => { const d = (to - from) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
const frac = (v: number) => v - Math.floor(v);

/** How a kind of animal goes. Speeds in metres a second for its real size, lengths in heights of its hips. */
export interface Style {
  /** Walking: how much of a stride after the hind foot the forefoot on the same side lands. 0.25 is the even four beats of a horse, a tenth almost the
   *  rolling pace of a camel, and in apes it is 0.7: there the forefoot of the other side comes next. */
  lag: number;
  /** From which speed it trots, and from which it gallops. */ trot: number; gallop: number;
  /** What a gallop looks like. gallop: horses and other hoofed ones; race: dogs and cats, with a long stretch as well as a gathering; bound: squirrel and
   *  rabbit, both forefeet almost at once and then both hind feet ahead of them. */ leap: 'gallop' | 'race' | 'bound' | 'hop';
  /** Long steps or short ones: 1 is what most animals of this size do. */ stride: number; /** At a run it takes so many times as many of them. Animals that are light for their legs step quickly. */ quick: number;
  /** Time a foot is in the air: 1 is what is usual for the size. */ swing: number;
  /** How high the forefeet and the hind feet are lifted. */ lift: [number, number];
  /** How far a leg swings back and forth while it stands: 1 is about once the height of the hips. */ reach: number;
  /** How far it turns in one stride at most, in radians. */ turn: number;
  /** Below its running speed it moves both forefeet and then both hind feet, as a kangaroo does that props itself on its tail. */ crawl?: boolean;
  /** Metres between the lines the feet make come down to this share when it is in a hurry: dogs set one foot before the other. */ narrow: number;
}

/** Moments at which the feet land in a gallop, as parts of the stride: right fore, left fore, right hind, left hind. */
const LEAPS = { gallop: [0.58, 0.42, 0.13, 0], race: [0.44, 0.56, 0.12, 0], bound: [0.50, 0.42, 0.02, 0], hop: [0.5, 0.5, 0, 0] };

export type Ground = (x: number, z: number) => number;

export class Steps {
  readonly n: number;
  /** Places of the toes in the world, and which way each foot points. */
  readonly x: Float64Array; readonly y: Float64Array; readonly z: Float64Array; readonly yaw: Float64Array;
  /** 1 while it carries weight. */ readonly down: Uint8Array;
  /** How far it is with its swing, or with its stand. */ readonly q: Float64Array;
  /** Share of the weight it takes, 0 to 1. */ readonly load: Float64Array;
  /** How far ahead of its usual place under the body it is, in metres, and how far to the right. */ readonly ahead: Float64Array; readonly aside: Float64Array;
  /** How far under the body a foot can go while it stands, in metres, if the legs say so. Whoever walks takes more steps rather than longer ones. */ most = 1e9;
  /** Where the feet belong: forward and to the right of the middle. Whoever sits down moves them. */ readonly home: Float64Array;
  private readonly from: Float64Array; /** Where a foot that is in the air will land: x, y, z. */ readonly to: Float64Array; private readonly rnd: Float64Array; private readonly ready: Uint8Array;
  /** When each foot lands in the stride, on its way from one gait to the next. */ readonly lands: Float64Array;
  private readonly want: Float64Array;
  /** Position within the stride. */ phase = Math.random();
  /** Strides a second. */ rate = 0;
  /** Share of the stride that a foot stands, fore and hind. */ duty: [number, number] = [0.65, 0.65];
  /** 0 walking, 1 running with a moment in the air. */ run = 0;
  /** 0 left and right in turn, 1 leaping. */ leap = 0;
  /** Speed over the ground, its parts, and how fast it turns, measured from where the body really goes. */ speed = 0; vx = 0; vz = 0; spin = 0;
  moving = false;
  private lx = NaN; private lz = 0; private la = 0;
  private way: 'walk' | 'trot' | 'leap' = 'walk';
  private bored = 3 + Math.random() * 9;
  /** Called when a foot takes weight. */ step: ((i: number) => void) | null = null;

  /** `home`: forward and right for each foot, in metres. `tall` is the height of the hips. Four feet come as right fore, left fore, right hind, left hind, two as right and left. */
  constructor(home: number[], public tall: number, readonly style: Style) {
    const n = (this.n = home.length / 2), f = () => new Float64Array(n);
    this.x = f(); this.y = f(); this.z = f(); this.yaw = f(); this.q = f(); this.load = f(); this.ahead = f(); this.aside = f(); this.lands = f(); this.want = f();
    this.home = new Float64Array(home); this.from = new Float64Array(n * 3); this.to = new Float64Array(n * 3); this.rnd = new Float64Array(n * 2);
    this.down = new Uint8Array(n).fill(1); this.ready = new Uint8Array(n);
    this.gait(0, 1); this.lands.set(this.want);
  }

  /** Stand here with all feet in place. */
  settle(X: number, Z: number, a: number, ground: Ground) {
    const c = Math.cos(a), s = Math.sin(a), { home: H } = this;
    for (let i = 0; i < this.n; i++) { const f = H[i * 2], r = H[i * 2 + 1]; this.x[i] = X + c * f + s * r; this.z[i] = Z - s * f + c * r; this.y[i] = ground(this.x[i], this.z[i]); this.yaw[i] = a; this.down[i] = 1; this.load[i] = 1; this.q[i] = 0; this.ahead[i] = this.aside[i] = 0; this.ready[i] = 1; }
    this.lx = X; this.lz = Z; this.la = a; this.vx = this.vz = this.spin = this.speed = 0; this.moving = false;
  }

  /** Which gait belongs to a speed, and when its feet land. */
  private gait(v: number, dt: number) {
    const { style: S, want: W, n } = this, w = this.way;
    // A little slower than it began, so that it does not change its mind all the time.
    this.way = v > S.gallop * (w === 'leap' ? 0.86 : 1) ? 'leap' : v > S.trot * (w === 'walk' ? 1 : 0.86) ? 'trot' : 'walk';
    const run = this.way === 'walk' ? 0 : 1, leap = this.way === 'leap' ? 1 : 0, k = gain(6 / Math.sqrt(this.tall / 0.5 + 0.2), dt);
    this.run += (run - this.run) * k; this.leap += (leap - this.leap) * k;
    if (n === 2) { W[0] = 0; W[1] = leap && S.leap !== 'gallop' ? 0.03 : 0.5; return; }
    if (leap) W.set(LEAPS[S.leap]); else if (S.crawl) W.set([0.52, 0.5, 0.02, 0]); else { const lag = this.way === 'trot' ? (S.lag < 0.14 ? 0 : 0.5) : S.lag; W[3] = 0; W[2] = 0.5; W[1] = lag; W[0] = 0.5 + lag; } // whoever ambles goes on to pace, all others trot
  }

  /** How many strides a second, and how long the feet stand, at a speed `v`, a turn `w` and what they make together, `e`. */
  private tempo(v: number, w: number, e: number, low: number) {
    // Long legs take long steps, and all legs take longer ones at speed.
    const { style: S, tall } = this, long = (S.stride / mix(1, S.quick, this.run)) * 2.4 * tall * (1 - 0.4 * low) * Math.max(0.12, (e * e) / (9.81 * tall)) ** 0.34, air = 1.18 * S.swing * Math.sqrt(tall / 9.81), f = (this.rate = Math.max(e / long, w / S.turn, (v / (this.most * (1 - 0.35 * low) + v * air)) * (1 - this.run)));
    for (let g = 0; g < 2; g++) { const least = mix(0.52, mix(0.40, 0.23, sat((v / S.gallop - 0.9) * 1.1)), this.run) - (g && this.leap > 0.5 ? 0.02 : 0); this.duty[g] = clamp(1 - air * f, least, 0.86); if (v > 0.1) this.duty[g] = Math.max(0.12, Math.min(this.duty[g], (mix(0.92, 1.0, this.leap) * tall * (1 - 0.35 * low) * S.reach * f) / v)); } // no farther than the legs go
    if (v > 0.1 && this.most < 1e8) for (let g = 0; g < 2; g++) this.duty[g] = Math.max(0.12, Math.min(this.duty[g], (this.most * (1 - 0.35 * low) * 1.12 * f) / v));
    return { air, f };
  }

  /** Come down out of the air at a run: every foot is where it would be at the moment the first forefoot lands. */
  land(X: number, Z: number, a: number, vx: number, vz: number, ground: Ground) {
    this.settle(X, Z, a, ground); const v = hyp(vx, vz), { home: H, style: S, n } = this; if (v < 0.3) return;
    this.vx = vx; this.vz = vz; this.speed = v; this.moving = true; this.gait(v, 9); this.lands.set(this.want); const { f } = this.tempo(v, 0, v, 0), c = Math.cos(a), s = Math.sin(a), tight = mix(1, S.narrow, this.run);
    const first = n === 4 && this.leap > 0.5 ? (frac(this.lands[0] - this.lands[1]) < 0.5 ? 1 : 0) : 0; this.phase = this.lands[first];
    for (let i = 0; i < n; i++) {
      const D = this.duty[n === 4 && i < 2 ? 0 : 1], u = frac(this.phase - this.lands[i]), up = u >= D, q = up ? (u - D) / (1 - D) : u / D, back = up ? -(0.5 * D + (u - D)) / f : (0.5 * D - u) / f, hr = H[i * 2 + 1] * tight, x = X + c * H[i * 2] + s * hr, z = Z - s * H[i * 2] + c * hr, o = i * 3;
      this.x[i] = x + vx * back; this.z[i] = z + vz * back; this.y[i] = ground(this.x[i], this.z[i]); this.down[i] = up ? 0 : 1; this.q[i] = q; this.load[i] = up ? 0 : 0.5; this.ready[i] = 1;
      if (up) { this.from[o] = this.x[i]; this.from[o + 1] = this.y[i]; this.from[o + 2] = this.z[i]; this.to[o] = x; this.to[o + 1] = this.y[i]; this.to[o + 2] = z; }
    }
  }

  /** One moment on. The middle of the body is at (X, Z), looking along `a`. `low` is how much of its height it has given up: crouching animals take short steps. */
  update(dt: number, X: number, Z: number, a: number, ground: Ground, low = 0) {
    if (!(dt > 0)) return;
    if (!(hyp(X - this.lx, Z - this.lz) < 1.5 + 40 * dt)) { this.settle(X, Z, a, ground); return; }
    const { n, home: H, style: S, tall } = this, k = gain(16, dt);
    this.vx += ((X - this.lx) / dt - this.vx) * k; this.vz += ((Z - this.lz) / dt - this.vz) * k; this.spin += (turnBy(this.la, a) / dt - this.spin) * k;
    this.lx = X; this.lz = Z; this.la = a;
    let arm = 0; for (let i = 0; i < n; i++) arm = Math.max(arm, hyp(H[i * 2], H[i * 2 + 1]));
    const v = (this.speed = hyp(this.vx, this.vz)), w = Math.abs(this.spin), e = Math.max(v, w * arm * 0.9), was = this.moving;
    this.moving = e > 0.075 * Math.sqrt(tall) * (was ? 0.7 : 1);
    this.gait(v, dt);
    const { air, f } = this.tempo(v, w, e, low);
    const c = Math.cos(a), s = Math.sin(a);
    if (this.moving) {
      if (!was) { // the foot that lags behind most goes first
        let first = 0, far = -1e9;
        for (let i = 0; i < n; i++) { const d = (X + H[i * 2] * c + H[i * 2 + 1] * s - this.x[i]) * this.vx + (Z + H[i * 2 + 1] * c - H[i * 2] * s - this.z[i]) * this.vz + (n === 4 && i > 1 ? 1e-3 : 0); if (this.down[i] && d > far) { far = d; first = i; } }
        this.phase = frac(this.lands[first] + this.duty[n === 4 && first < 2 ? 0 : 1] - 0.01);
        this.ready.fill(0); this.ready[first] = 1;
      }
      this.phase = frac(this.phase + f * dt);
      for (let i = 0; i < n; i++) { const d = clamp(frac(this.want[i] - this.lands[i] + 0.5) - 0.5, -0.45 * f * dt, 0.45 * f * dt); this.lands[i] = frac(this.lands[i] + d); } // no faster, or a foot would never come to its end
    }
    let up = 0;
    for (let i = 0; i < n; i++) if (!this.down[i]) up++;
    const tight = mix(1, S.narrow, this.run);
    let worst = -1, bad = 0.075 * tall;
    for (let i = 0; i < n; i++) {
      const g = n === 4 && i < 2 ? 0 : 1, D = this.duty[g], u = frac(this.phase - this.lands[i]), hf = H[i * 2], hr = H[i * 2 + 1] * tight, hx = X + c * hf + s * hr, hz = Z - s * hf + c * hr, ex = this.x[i] - hx, ez = this.z[i] - hz;
      this.ahead[i] = ex * c - ez * s; this.aside[i] = ex * s + ez * c;
      if (this.down[i]) {
        if (this.moving) {
          if (u < D * 0.86) this.ready[i] = 1;
          this.q[i] = u < D ? u / D : 1;
          // Its time is over, or it is so far behind that the leg would be pulled straight.
          if ((this.ready[i] && u >= D) || hyp(ex, ez) > Math.max(0.62 * tall, (0.72 * D * e) / f)) this.lift(i);
        } else { const d = hyp(ex + this.rnd[i * 2] * tall, ez + this.rnd[i * 2 + 1] * tall); if (d > bad) { bad = d; worst = i; } }
      } else {
        // On its way. The nearer the end, the surer the goal.
        // On the way it lands on its beat, however early or late it left; if it left very late it hurries.
        const was = this.q[i], T = (1 - D) / f, late = was > 0.5 && u < 0.25, left = this.moving ? (late ? 0 : Math.max((1 - u) / f, (1 - was) * 0.45 * T)) : (1 - was) * air * 0.9, q = left <= dt ? 1 : was + (1 - was) * (dt / left), rest = Math.max(0, left - dt), b = a + this.spin * rest, C = Math.cos(b), Q = Math.sin(b), stand = this.moving ? (0.5 * D) / f : 0, o = i * 3;
        const px = C * hf + Q * hr, pz = -Q * hf + C * hr, mx = this.vx + this.spin * pz, mz = this.vz - this.spin * px; // the place under the body moves on with it, and round with it
        this.to[o] = X + this.vx * rest + px + mx * stand - this.rnd[i * 2] * tall; this.to[o + 2] = Z + this.vz * rest + pz + mz * stand - this.rnd[i * 2 + 1] * tall;
        if (q > 0.55 && this.q[i] <= 0.55) this.to[o + 1] = ground(this.to[o], this.to[o + 2]);
        this.q[i] = q;
        const w = q * q * (3 - 2 * q), y0 = this.from[o + 1], y1 = this.to[o + 1], rise = Math.max(0, y1 - y0), high = S.lift[g] * tall * (this.moving ? mix(0.75, 1, sat(v / S.trot)) : 0.55) + rise * 0.55;
        this.x[i] = mix(this.from[o], this.to[o], w); this.z[i] = mix(this.from[o + 2], this.to[o + 2], w);
        // A foot that has to wait for its beat waits under the body, not where it left the ground.
        if (this.moving && v > 0.1) { const back = ((hx - this.x[i]) * this.vx + (hz - this.z[i]) * this.vz) / v, most = ((0.5 * D + 0.08) * v) / f + 0.05 * tall; if (back > most) { this.x[i] += ((back - most) * this.vx) / v; this.z[i] += ((back - most) * this.vz) / v; } }
        this.y[i] = mix(y0, y1, smooth(0, rise > 0.02 ? 0.55 : 1, q)) + high * Math.sin(Math.PI * q ** 0.82) * (1 - 0.25 * q);
        this.yaw[i] += turnBy(this.yaw[i], b) * gain(12, dt);
        if (q >= 1) { this.x[i] = this.to[o]; this.z[i] = this.to[o + 2]; this.y[i] = ground(this.x[i], this.z[i]); this.yaw[i] = b; this.down[i] = 1; this.q[i] = 0; this.ready[i] = this.moving && u > D ? 0 : 1; this.step?.(i); }
      }
      const h = this.down[i] ? (this.moving ? smooth(-0.02, 0.16, this.q[i]) * (1 - smooth(0.82, 1.02, this.q[i])) : 1) : 0;
      this.load[i] += (h - this.load[i]) * gain(this.moving ? 30 * Math.max(1, f) : 9, dt);
    }
    if (this.moving) { this.bored = 3 + Math.random() * 9; return; }
    // At rest: one foot after the other goes where it belongs, and now and then one is set anew for no reason.
    if ((this.bored -= dt) < 0) { this.bored = 5 + Math.random() * 14; const i = Math.floor(Math.random() * n); this.rnd[i * 2] = (Math.random() - 0.5) * 0.16; this.rnd[i * 2 + 1] = (Math.random() - 0.5) * 0.05; }
    if (worst >= 0 && !up) this.lift(worst);
  }

  private lift(i: number) {
    const o = i * 3;
    this.from[o] = this.x[i]; this.from[o + 1] = this.y[i]; this.from[o + 2] = this.z[i]; this.to[o + 1] = this.y[i];
    this.down[i] = 0; this.q[i] = 0; this.ready[i] = 0;
    // No two steps are the same.
    if (this.moving) { this.rnd[i * 2] = (Math.random() - 0.5) * 0.05; this.rnd[i * 2 + 1] = (Math.random() - 0.5) * 0.03; }
  }
  /** Put a foot down somewhere by hand, such as when a leg that was tucked away comes out again. */
  plant(i: number, x: number, y: number, z: number, a: number) { this.x[i] = x; this.y[i] = y; this.z[i] = z; this.yaw[i] = a; this.down[i] = 1; this.q[i] = 0; }
}
