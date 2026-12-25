import type { Motion } from '../../anim/clips';
import type { Keyed } from '../../anim/keys';
import { clamp, cos, D, ease, hypot, max, min, PI, sin } from './kit';
import { AROUND, BL, BR, LEVEL, TOOK, type Skips } from './moves';
import { FULL, WHIP } from './skip';

/** Places in the moves: ready, the arm all the way back, watching with the hands on the knee, both feet back; ready again after picking a stone; over the shoulder, and after it. */
const READY = -1.2, BACK = -0.5, WATCH = 1, FEET = 1.42, HOME = 1.78, PICKED = 1.8, TOSS = -0.42, TOSSED = 0.55;
/** An arm that is only half back comes through from the place that is most like it. */
const through = (T: number) => (T < -0.86 ? -0.16 - 0.14 * clamp((T - READY) / 0.34) : -0.3 - 0.2 * clamp((T + 0.86) / 0.36));

/** Feet of somebody who turns on the spot: they stay where they are on the ground until they are too far off, then they take a small step, one after the other. */
class Stance {
  /** Right and left, as `Keyed.feet` wants them. */
  readonly off = [[0, 0, 0, 0], [0, 0, 0, 0]];
  private k = [1, 1]; private from = [[0, 0, 0], [0, 0, 0]];
  /** The figure has turned to the left by so many radians, and the ground with the feet has not. */
  turned(d: number) {
    if (!d) return;
    const c = cos(d), s = sin(d);
    for (const i of [0, 1]) for (const o of [this.off[i], this.from[i]]) { const h = i ? BL : BR, x = h[0] + o[0], z = h[1] + o[1]; o[0] = x * c - z * s - h[0]; o[1] = z * c + x * s - h[1]; o[2] -= d / D; }
  }
  /** `may`: which foot is free to step now. A foot that is on its way through the air by itself just loses what it was off by. */
  update(dt: number, may: (i: number) => boolean, air: (i: number) => boolean) {
    const far = (i: number) => hypot(this.off[i][0], this.off[i][1]) / 0.05 + Math.abs(this.off[i][2]) / 11;
    if (this.k[0] >= 1 && this.k[1] >= 1) { const i = far(0) > far(1) ? 0 : 1; if (far(i) > 1 && may(i)) { this.k[i] = 0; for (let j = 0; j < 3; j++) this.from[i][j] = this.off[i][j]; } }
    for (const i of [0, 1]) {
      const o = this.off[i];
      if (air(i)) { for (let j = 0; j < 4; j++) o[j] *= Math.exp(-14 * dt); this.k[i] = 1; continue; }
      if (this.k[i] >= 1) { o[3] = 0; o[2] = clamp(o[2], -38, 38); continue; }
// Up first, then over, and straight down where it is to stand from now on.
      const was = this.k[i], k = (this.k[i] = min(1, was + dt / 0.19)); o[3] = 0.035 * sin(PI * k);
      if (was < 0.86) { const e = 1 - ease((k - 0.14) / 0.72); for (let j = 0; j < 3; j++) o[j] = this.from[i][j] * e; }
    }
  }
}

/** The figure of somebody who skips stones: down for a stone, a look at it, the arm back for as long as it is told, the throw, and a while of watching. */
export class Skipper {
  mode: 'pick' | 'ready' | 'back' | 'go' | 'out' | 'up' | 'watch' | 'mood' | 'home' | 'stand' | 'away' = 'pick';
  /** What the figure plays, for Avatar. */
  readonly play: { motion: Motion; t: number } = { motion: LEVEL.pick, t: 0 };
  /** True in the one frame in which the stone leaves the hand, in which one goes over the shoulder, in which the hand closes around a new one. */
  gone = false; tossed = false; took = false;
  /** Seconds over which the body should find its way into what comes now, once. */
  jump = 0.25;
  /** Somebody is waiting. And whether there is another stone to take. */
  hurry = false; more = true;
  /** The moves, on level ground or on a bank. */
  moves: Skips = LEVEL;
  /** Feet that stay put while the figure turns with the aim. */
  readonly stance = new Stance();
  private T = 0; private rate = 1; private clock = 0; private feel: 'glad' | 'sad' | null = null;
  /** Which way up from the lunge, which way to look after it, and how one takes it on both feet: never the same twice in a row. */
  private up = 0; private eyes = 0; private end: Keyed | null = null; private how = 0; private last: Record<string, number> = {};
  private other(what: 'up' | 'watch' | 'good' | 'bad' | 'close') { const n = this.moves[what].length, was = this.last[what] ?? -1; let i = Math.floor(Math.random() * (was < 0 ? n : n - 1)); if (was >= 0 && i >= was) i++; return (this.last[what] = i); }

  /** Is there a stone in the hand? */
  get loaded() { const m = this.mode; return m === 'ready' || m === 'back' || m === 'go' || (m === 'pick' && this.T >= TOOK) || (m === 'away' && this.T < 0); }
  /** It has been looked at and may be thrown. */
  get ready() { return this.mode === 'ready'; }
  /** The time in the move. */
  get time() { return this.T; }
  /** The arm goes back; call it in every frame with the seconds it has been held. */
  back(held: number, dt: number) {
    if (this.mode !== 'back') this.mode = 'back';
    const k = clamp(held / FULL), want = held < FULL ? READY + (BACK - READY) * k * (1.5 - 0.5 * k) : BACK - 0.012 * (1 - cos((held - FULL) * 3.4));
    this.T += clamp(want - this.T, -2.6 * dt, 2.6 * dt);
  }
  /** Not after all. */
  drop() { if (this.mode === 'back') { this.mode = 'ready'; this.jump = 0.25; } }
  /** Let go: the arm comes through, and the stone leaves the hand WHIP later. */
  go() { const T = through(this.T); if (Math.abs(T - this.T) > 0.02) this.jump = 0.09; this.T = T; this.rate = -T / WHIP; this.mode = 'go'; }
  /** This one goes over the shoulder. */
  away() { this.mode = 'away'; this.T = TOSS; }
  /** The stone is gone for good. `how` it went: 1 good, -1 a pity, 0 nothing to say. */
  rest(how = 0, close = false) {
    if (this.mode === 'out') { this.feel = how > 0 ? 'glad' : how < 0 ? 'sad' : null; this.mode = 'home'; }
    else if (this.mode === 'up' || this.mode === 'watch') { this.how = how > 0 ? 1 : close ? 2 : how < 0 ? -1 : 0; this.over = true; }
  }
  private over = false;
  /** On both feet, and it is decided: how one takes it, or straight on. */
  private take() {
    this.over = false; const w = this.how === 1 ? 'good' : this.how === 2 ? 'close' : this.how === -1 ? 'bad' : null; this.jump = 0.24; this.T = 0;
    if (w) { this.end = this.moves[w][this.other(w)]; this.mode = 'mood'; } else this.next();
  }
  private next() { this.end = null; this.T = 0; if (this.more) this.mode = 'pick'; else { this.mode = 'stand'; this.T = HOME; } }

  update(dt: number) {
    this.gone = this.tossed = this.took = false; this.clock += dt;
    const fast = this.hurry ? 2.3 : 1, was = this.T;
    switch (this.mode) {
      case 'pick': this.T += dt * (this.hurry ? 2.4 : 1.15); this.took = was < TOOK && this.T >= TOOK; if (this.T >= PICKED) { this.mode = 'ready'; this.T = READY; } break;
      // The stone is weighed a little.
      case 'ready': this.T += (READY + 0.045 * (0.5 - 0.5 * sin(this.clock * 1.9)) - this.T) * min(1, dt * 12); break;
      case 'go': this.T += this.rate * dt; if (this.T >= -1e-6) { this.gone = true; this.T = max(0, this.T); this.mode = 'out'; } break;
      case 'out':
        this.T = min(WATCH, this.T + dt); if (was < 0.02) this.up = this.other('up');
        if (this.T >= (this.up ? 0.62 : WATCH)) { this.mode = 'up'; this.T = 0; }
        break;
      case 'up': this.T += dt * fast * 1.05; if (this.T >= this.moves.up[this.up].to) { if (this.over) this.take(); else { this.mode = 'watch'; this.eyes = this.other('watch'); this.T = 0; } } break;
      case 'watch': { this.T += dt * fast; const w = this.moves.watch[this.eyes]; if (this.over && this.T > 0.25) this.take(); else if (this.T >= w.to) this.T += AROUND[this.eyes] - w.to; break; }
      case 'home':
        this.T += dt * (this.T < WATCH ? 1 : 1.25) * fast;
        if (this.feel && this.T >= WATCH) { this.mode = 'mood'; this.T = 0; } else if (this.T >= HOME) { if (this.more) { this.mode = 'pick'; this.T = 0; } else { this.mode = 'stand'; this.T = HOME; } }
        break;
      case 'mood': this.T += dt * fast; if (this.end) { if (this.T >= this.end.to) this.next(); } else if (this.T >= this.moves[this.feel!].to) { this.feel = null; this.mode = 'home'; this.T = FEET; } break;
      case 'away': this.T += dt * 1.15 * fast; this.tossed = was < 0 && this.T >= 0; if (this.T >= TOSSED) { this.mode = 'pick'; this.T = 0; } break;
    }
    // On both feet one may take a small step; with the arm back only the front foot does. It strides by itself in the throw.
    const both = this.mode === 'watch' || (this.mode === 'mood' && !!this.end) || this.mode === 'ready' || this.mode === 'pick' || this.mode === 'away' || this.mode === 'stand';
    this.stance.update(dt, (i) => both || (i === 1 && this.mode === 'back'), (i) => i === 1 && (this.mode === 'go' || this.mode === 'out' || this.mode === 'up' || this.mode === 'home'));
    const p = this.play, m = this.mode, M = this.moves, k: Keyed = m === 'up' ? M.up[this.up] : m === 'watch' ? M.watch[this.eyes] : m === 'mood' ? this.end ?? M[this.feel!] : M[m === 'pick' || m === 'away' ? m : 'stone']; p.motion = k; p.t = k.at(this.T); k.feet = this.stance.off;
  }
}
