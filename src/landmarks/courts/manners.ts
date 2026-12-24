import type { V3 } from '../../anim/rig';
import { AT, AX, CT, EL, ER, FI, HIP, HT, LF, LH, LK, Move, mix, ON, PA, READY, RF, row, UP, type Key, type Racket, type Row } from './strokes';

/** What players do while no ball is in play: a nod, a turn of the racket in the hand, a fist, a shrug, a finger for out, bouncing the ball before the serve, keeping it up on the strings, lifting it with racket and foot. */
export type Mood = '' | 'nod' | 'twirl' | 'fist' | 'shrug' | 'low' | 'out' | 'clap' | 'wave' | 'strings' | 'bounce' | 'juggle' | 'pick';

const { sin, cos, max, PI, floor } = Math;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), ease = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, G = 9.81, R = 0.034;

const pose = (o: Partial<Record<'hip' | 'h' | 'c' | 'look' | 'g' | 'r' | 'n' | 'l' | 'er' | 'el', number[]>> & { on?: number; up?: number }, base: Row = READY): Row => {
  const w = row(); w.set(base);
  const put = (i: number, a: number[] | undefined, s = 1) => a?.forEach((v, e) => { w[i + e] = v * s; }), D = PI / 180;
  put(HIP, o.hip); put(HT, o.h, D); put(CT, o.c, D); put(LK, o.look, D); put(FI, o.g); put(AX, o.r); put(PA, o.n); put(LH, o.l); put(ER, o.er); put(EL, o.el);
  if (o.l) { w[ON] = 0; w[AT] = 0.2; }
  if (o.on !== undefined) { w[ON] = 1; w[AT] = o.on; }
  w[UP] = o.up ?? 0;
  return w;
};
/** Standing about, the racket hanging from the right hand. */
export const REST = pose({ hip: [0, 0.905, 0], h: [0, 1, 0], c: [0, 2, 0], look: [0, 2], g: [0.08, 0.79, 0.28], r: [0.62, -0.77, 0.1], n: [0, -0.1, -1], l: [0.05, 0.87, -0.26], er: [-0.8, -0.2, 0.5], el: [-0.8, -0.2, -0.5] });
for (const [i, s] of [[RF, 1], [LF, -1]] as const) { REST[i] = 0.09 - 0.03 * s; REST[i + 1] = 0.13 * s; REST[i + 2] = -0.16 * s; REST[i + 3] = 0; }
/** The fist goes up and is pulled down. */
const FIST = pose({ hip: [0.01, 0.875, 0], h: [6, 5, 0], c: [12, 9, 0], look: [4, 2], g: [0.12, 0.88, 0.32], r: [0.8, 0.3, 0.1], n: [0, 0, -1], l: [0.33, 1.36, -0.2], el: [-0.3, -0.9, -0.4] }, REST);
const PULL = pose({ hip: [0, 0.83, 0], h: [14, 9, 0], c: [24, 19, 0], look: [2, -8], g: [0.02, 0.9, 0.34], r: [0.8, 0.35, 0.1], n: [0, 0, -1], l: [0.22, 1.04, -0.25], el: [-0.9, -0.5, -0.5] }, REST);
/** The racket upright in front, to go round in the hand. */
const TWIRL = pose({ hip: [0, 0.9, 0], c: [2, 5, 0], look: [-6, -14], g: [0.27, 0.98, 0.26], r: [0.3, 0.94, -0.1], n: [0, 0, -1], l: [0.06, 0.88, -0.27], er: [-0.8, -0.5, 0.5] }, REST);
/** Both hands out: what can one do. */
const SHRUG = pose({ hip: [-0.01, 0.9, 0], c: [0, -3, 0], look: [8, 6], g: [0.24, 1.06, 0.48], r: [0.62, 0.1, 0.78], n: [0, 1, 0], l: [0.24, 1.08, -0.48], er: [-0.6, -0.8, 0.2], el: [-0.6, -0.8, -0.2], up: 1 }, REST);
const LOW = pose({ hip: [-0.02, 0.89, 0], h: [0, 3, 0], c: [-4, 17, 0], look: [-4, -32], g: [0.14, 0.77, 0.26], r: [0.45, -0.88, 0.1], n: [0, 0, -1], l: [0.03, 0.98, -0.2], el: [-0.5, 0, -0.9] }, REST);
const OUT = pose({ c: [10, 2, 0], look: [0, 4], g: [0.08, 0.79, 0.28], r: [0.62, -0.77, 0.1], n: [0, -0.1, -1], l: [0.16, 1.72, -0.3], el: [0.2, -0.8, -0.6] }, REST);
/** The left hand against the strings. */
const CLAP = pose({ c: [0, 5, 0], g: [0.26, 1.08, 0.14], r: [0.3, 0.88, -0.26], n: [0, 0, -1], l: [0.32, 1.42, -0.33], el: [-0.2, -0.8, -0.6] }, REST);
const WAVE = pose({ hip: [0, 0.9, 0.02], c: [0, 0, 0], look: [0, 6], g: [0.2, 1.62, 0.34], r: [0.05, 1, 0.1], n: [1, 0, 0], l: [0.05, 0.87, -0.26], er: [0, -0.8, 0.6] }, REST);
const STRINGS = pose({ c: [0, 10, 0], look: [2, -28], g: [0.3, 1.0, 0.12], r: [0.42, 0.62, -0.62], n: [-0.6, 0.6, 0.2], l: [0.42, 1.28, -0.16], er: [-0.8, -0.6, 0.5], el: [-0.5, -0.7, -0.6] }, REST);
/** Side-on to the net as for the serve, bent over the ball. */
const BOUNCE = pose({ hip: [-0.03, 0.88, 0], h: [-60, 8, 0], c: [-62, 25, 0], look: [-14, -38], g: [0.14, 0.9, 0.3], r: [0.72, -0.35, 0.3], n: [0, -0.2, -1], l: [0.4, 0.9, 0.0], er: [-0.8, -0.3, 0.5], el: [-0.5, -0.3, -0.8], up: -1 }, REST);
for (const [i, v] of [[RF, [-0.24, 0.12, -85]], [LF, [0.2, -0.05, -45]]] as const) { BOUNCE[i] = v[0]; BOUNCE[i + 1] = v[1]; BOUNCE[i + 2] = (v[2] * PI) / 180; BOUNCE[i + 3] = 0; }
/** The racket lies flat in front, the ball goes up and down on it. */
const JUGGLE = pose({ hip: [-0.01, 0.885, 0.01], c: [6, 6, 0], look: [6, -6], g: [0.34, 0.98, 0.2], r: [0.8, 0.02, -0.55], n: [0, 1, 0], l: [0.1, 1.02, -0.36], er: [-0.8, -0.5, 0.5], el: [-0.7, -0.4, -0.6] }, REST);

const rf: Key['rf'] = [0.06, 0.13, -9, 0], lf: Key['lf'] = [0.12, -0.13, 9, 0];
/** The ball lies outside of the right shoe. The racket comes down on its other side, both go up together, and it flies into the left hand. */
const PICK = new Move([
  { t: 0, hip: [0, 0.905, 0], h: [0, 1, 0], c: [0, 2, 0], look: [-10, -30], g: [0.08, 0.79, 0.28], r: [0.62, -0.77, 0.1], n: [0, -0.1, -1], l: [0.05, 0.87, -0.26], er: [-0.8, -0.2, 0.5], el: [-0.8, -0.2, -0.5], rf, lf },
  { t: 0.42, hip: [0, 0.86, -0.02], h: [-4, 8, 3], c: [-14, 24, 9], look: [-30, -52], g: [0.16, 0.655, 0.32], r: [0, -1, -0.09], n: [0, 0, -1], l: [0.12, 0.98, -0.34], er: [-0.7, 0.2, 0.7], el: [-0.6, -0.4, -0.7], rf, lf },
  { t: 0.52, hip: [0, 0.86, -0.03], h: [-4, 8, 3], c: [-14, 24, 8], look: [-30, -52], g: [0.16, 0.66, 0.31], r: [0, -1, -0.09], n: [0, 0, -1], l: [0.12, 0.98, -0.34], er: [-0.7, 0.2, 0.7], el: [-0.6, -0.4, -0.7], rf: [0.06, 0.13, -9, 12], lf },
  { t: 0.7, hip: [0, 0.9, -0.07], h: [-2, 4, -3], c: [-8, 12, 2], look: [-22, -30], g: [0.2, 0.98, 0.34], r: [0.08, -0.98, -0.1], n: [0, 0.15, -1], l: [0.2, 1.0, -0.26], er: [-0.8, 0.1, 0.6], el: [-0.6, -0.5, -0.6], rf: [0.08, 0.17, -20, 24, 0.24], lf },
  { t: 0.95, hip: [0, 0.905, -0.03], h: [0, 2, 0], c: [0, 5, 0], look: [-4, 8], g: [0.24, 0.96, 0.36], r: [0.7, -0.5, 0.2], n: [0, 0.6, -0.8], l: [0.33, 1.0, -0.06], er: [-0.8, -0.2, 0.5], el: [-0.5, -0.8, -0.4], rf: [0.07, 0.15, -14, 10, 0.05], lf, up: 0.9 },
  { t: 1.25, hip: [0, 0.905, 0], h: [0, 1, 0], c: [2, 6, 0], look: [4, -10], g: [0.1, 0.8, 0.3], r: [0.62, -0.77, 0.1], n: [0, -0.1, -1], l: [0.33, 0.98, -0.08], er: [-0.8, -0.2, 0.5], el: [-0.5, -0.8, -0.4], rf, lf, up: 1 },
  { t: 1.6, hip: [0, 0.905, 0], h: [0, 1, 0], c: [0, 2, 0], look: [0, 2], g: [0.08, 0.79, 0.28], r: [0.62, -0.77, 0.1], n: [0, -0.1, -1], l: [0.16, 0.9, -0.22], er: [-0.8, -0.2, 0.5], el: [-0.8, -0.4, -0.5], rf, lf },
]);
/** Where it lies before it is picked up, and when it is caught. */
const LIES: V3 = [0.13, R, 0.235], UP0 = 0.5, OFF = 0.69, CAUGHT = 1.22;

/** Seconds from one push at the ball to the next, and how long it is in the air of that; the same for the ball on the strings. */
const BEAT = 0.82, FLIGHT = 0.6, HOP = 0.64;
/** How often somebody bounces it before he looks up, and how long he waits then; how often it goes up on the strings. */
const TIMES = 4, PAUSE = 2.6, HOPS = 9;

/** One player's manners: what he is doing, since when, and where the ball is meanwhile. */
export class Manners {
  mood: Mood = ''; t = 0;
  /** The ball in the frame of the figure, when one of these moves has it. Null: it is in the left hand, or not here at all. */
  ball: V3 | null = null;
  /** The left hand is a fist. */
  fist = 0;
  /** The ball touches the ground, the strings or the hand. */
  onball: ((what: 'floor' | 'strings' | 'hand') => void) | null = null;
  private keep: V3 = [0, 0, 0]; private a: V3 = [0, 0, 0]; private beat = -1; private down = false;

  feel(m: Mood) { if (this.mood !== m) { this.mood = m; this.t = 0; this.beat = -1; this.ball = null; this.down = false; } }
  /** Is a move going on that should not be cut off? */
  get busy() { return this.mood === 'pick' || (this.mood === 'juggle' && this.ball !== null); }

  /** Bend the row of somebody who stands: `clock` runs all the time, `own` is this person's number. */
  pose(dt: number, clock: number, own: number, w: Row) {
    const c = clock, a = sin(c * 0.9 + own * 9), b = sin(c * 0.53 + own * 5), t = (this.t += dt);
    w.set(REST); this.fist = 0;
    w[HIP + 2] = 0.03 * b; w[HT + 2] = -0.05 * b; w[CT + 2] = 0.03 * b; w[CT] = 0.06 * a; w[LK] = 0.25 * sin(c * 0.4 + own * 7); w[FI + 1] += 0.006 * a;
    const k = (up: number, end: number, down: number) => ease(t, 0, up) * (1 - ease(t, end, end + down)), over = (end: number) => { if (t > end) this.mood = ''; };
    switch (this.mood) {
      case 'fist': { const q = k(0.16, 1.05, 0.4), p = ease(t, 0.18, 0.32) * (1 - ease(t, 0.42, 0.56)) + ease(t, 0.6, 0.72); mix(w, FIST, q); mix(w, PULL, p * q); this.fist = q; over(1.5); break; }
      case 'nod': { const q = k(0.22, 0.7, 0.4), p = ease(t, 0.2, 0.34) * (1 - ease(t, 0.4, 0.6)); mix(w, FIST, 0.55 * q); mix(w, PULL, 0.6 * p); w[LK + 1] -= 0.34 * p; this.fist = 0.9 * q; over(1.2); break; }
      case 'twirl': { const q = k(0.25, 0.95, 0.4), a = 2 * PI * ease(t, 0.25, 0.95), c = cos(a), s = sin(a); mix(w, TWIRL, q); const x = w[AX], y = w[AX + 1], z = w[AX + 2], l = Math.hypot(x, y, z) || 1, [n0, n1, n2] = [w[PA], w[PA + 1], w[PA + 2]]; w[PA] = n0 * c + ((y * n2 - z * n1) / l) * s; w[PA + 1] = n1 * c + ((z * n0 - x * n2) / l) * s; w[PA + 2] = n2 * c + ((x * n1 - y * n0) / l) * s; over(1.5); break; }
      case 'shrug': mix(w, SHRUG, k(0.28, 0.75, 0.35)); mix(w, LOW, ease(t, 0.8, 1.2) * (1 - ease(t, 1.7, 2.2))); w[LK] += 0.16 * sin(t * 9) * k(0.2, 0.6, 0.3); over(2.3); break;
      case 'low': mix(w, LOW, k(0.4, 1.6, 0.6)); w[LK] += 0.3 * sin(t * 7) * k(0.4, 1.1, 0.4); over(2.3); break;
      case 'out': mix(w, OUT, k(0.25, 1.2, 0.35)); this.fist = 0.6 * k(0.25, 1.2, 0.35); over(1.7); break;
      case 'clap': { const n = floor((t - 0.36) * 3.1 + 0.5); if (t > 0.3 && t < 1.8 && n !== this.beat) { this.beat = n; this.onball?.('strings'); } const q = k(0.25, 1.75, 0.35), hit = max(0, cos((t - 0.36) * 2 * PI * 3.1)) ** 2 * ease(t, 0.2, 0.3); mix(w, CLAP, q); w[LH] += 0.09 * hit * q; w[LH + 2] += 0.21 * hit * q; over(2.2); break; }
      case 'wave': { const q = k(0.3, 2.0, 0.4), s = sin(t * 7.5); mix(w, WAVE, q); w[AX + 2] += 0.45 * s * q; w[FI + 2] += 0.05 * s * q; over(2.5); break; }
      case 'strings': mix(w, STRINGS, k(0.4, 2.2, 0.5)); w[LH] += 0.03 * sin(t * 6) * k(0.4, 2.2, 0.5); w[LH + 1] += 0.02 * sin(t * 4.3) * k(0.4, 2.2, 0.5); over(2.8); break;
      case 'bounce': { // the hand pushes it down, waits a little higher, and takes it up again
        const T = TIMES * BEAT, r = (t - 0.35) % (T + PAUSE), q = ease(t, 0, 0.35), on = t > 0.35 && r < T, u = on ? r % BEAT : BEAT, rest = on ? 0 : ease(r, T, T + 0.4) * (1 - ease(r, T + PAUSE - 0.4, T + PAUSE));
        mix(w, BOUNCE, q);
        const y = u < 0.1 ? -0.1 * sin((u / 0.1) * PI * 0.5) : u < FLIGHT ? -0.1 + 0.08 * ease(u, 0.1, FLIGHT - 0.1) : u < FLIGHT + 0.12 ? -0.02 + 0.1 * ease(u, FLIGHT, FLIGHT + 0.12) : 0.08 - 0.08 * ease(u, FLIGHT + 0.1, BEAT);
        w[LH + 1] += (y + 0.02) * q; w[CT + 1] -= y * 0.35 * q; w[HIP + 1] += y * 0.08 * q;
        w[LK + 1] += 0.72 * rest; w[LK] += 0.2 * rest; w[CT + 1] -= 0.16 * rest; w[LH + 1] += 0.12 * rest; w[UP] += 2 * rest;
        break;
      }
      case 'juggle': { const q = ease(t, 0, 0.4), u = ((t - 0.4) / HOP) % 1, hop = t > 0.4 ? cos(u * 2 * PI) : 1; mix(w, JUGGLE, q); w[FI + 1] += 0.028 * hop * q; w[HIP + 1] += 0.008 * hop * q; w[LK + 1] += 0.13 * sin(u * PI) * q; w[FI + 2] += 0.02 * sin(clock * 2.1) * q; w[FI] += 0.02 * sin(clock * 1.6) * q; break; }
      case 'pick': PICK.at(t, w); over(1.6); break;
    }
  }

  /** After the body has been bent: where the ball is. `palm` is the ball in the left hand, `h` the racket, `long` how far it is from the fist to its middle. */
  after(palm: V3, h: Racket, long: number) {
    const t = this.t, o = this.keep, on = (e: number) => h.g[e] + h.r[e] * long;
    this.ball = null;
    if (this.mood === 'bounce' && t > 0.35) {
      const r = (t - 0.35) % (TIMES * BEAT + PAUSE), n = floor(r / BEAT), u = r - n * BEAT;
      if (r >= TIMES * BEAT || u >= FLIGHT) { if (this.beat >= 0 && this.down) { this.down = false; this.onball?.('hand'); } this.beat = -1; return; }
      if (this.beat < 0) { this.beat = n; this.a = [palm[0], palm[1], palm[2]]; this.down = false; }
      const y0 = this.a[1], v0 = 2.9, t1 = (-v0 + Math.sqrt(v0 * v0 + 2 * G * max(0.05, y0 - R))) / G, T = FLIGHT - t1, k = ease(u, 0.35, FLIGHT);
      o[0] = this.a[0] + (palm[0] - this.a[0]) * k; o[2] = this.a[2] + (palm[2] - this.a[2]) * k;
      if (u < t1) o[1] = y0 - v0 * u - (G * u * u) / 2; else { const d = u - t1; o[1] = R + ((palm[1] - R + (G * T * T) / 2) / T) * d - (G * d * d) / 2; if (!this.down) { this.down = true; this.onball?.('floor'); } }
      this.ball = o;
    } else if (this.mood === 'juggle' && t > 0.25) {
      const r = (t - 0.4) / HOP, n = floor(r), u = (r - n) * HOP;
      if (r < 0) { const k = ease(t, 0.25, 0.4); for (let e = 0; e < 3; e++) o[e] = palm[e] + (on(e) + (e === 1 ? R : 0) - palm[e]) * k; this.ball = o; return; } // from the hand onto the strings
      if (n !== this.beat) { this.beat = n; this.a = [on(0), on(1), on(2)]; if (n < HOPS) this.onball?.('strings'); }
      if (n > HOPS) { this.mood = ''; this.onball?.('hand'); return; }
      const last = n === HOPS, k = u / HOP, to = last ? palm : [on(0), on(1) + R, on(2)] as V3; // the last one goes into the hand
      for (let e = 0; e < 3; e++) o[e] = this.a[e] + (e === 1 ? R : 0) + (to[e] - this.a[e] - (e === 1 ? R : 0)) * k;
      o[1] += (G / 2) * u * (HOP - u);
      this.ball = o;
    } else if (this.mood === 'pick') {
      if (t < UP0) { o[0] = LIES[0]; o[1] = LIES[1]; o[2] = LIES[2]; } else if (t < OFF) { const k = ease(t, UP0, UP0 + 0.05); for (let e = 0; e < 3; e++) { const s = h.g[e] + h.r[e] * (long + 0.125) + h.n[e] * (R + 0.008); o[e] = LIES[e] + (s - LIES[e]) * k; } this.a = [o[0], o[1], o[2]]; this.beat = -1; } else if (t < CAUGHT) {
        if (this.beat < 0) { this.beat = 0; this.onball?.('strings'); }
        const u = t - OFF, T = CAUGHT - OFF, k = u / T; for (let e = 0; e < 3; e++) o[e] = this.a[e] + (palm[e] - this.a[e]) * k; o[1] += (G / 2) * u * (T - u);
      } else { if (this.beat === 0) { this.beat = 1; this.onball?.('hand'); } return; }
      this.ball = o;
    }
  }
}
