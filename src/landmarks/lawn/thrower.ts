import type { Keyed } from '../../anim/keys';
import type { Motion } from '../../anim/clips';
import { clamp, cos, ease, max, min } from './kit';
import { EDGE, GOES, NO, OFF, THERE, YES } from './moves';
import type { Shot } from './toss';

/** From letting go of the button to the bag leaving the hand, seconds. */
export const WHIP = 0.17;
/** Degrees of the arm on the way back and on the way through, by the time of the keys: an arm that is only half back comes through from there. */
const BACKWARD = [[-1, 40], [-0.68, 2], [-0.48, -32], [-0.3, -58]], FORWARD = [[-58, -0.3], [-46, -0.21], [-14, -0.13], [22, -0.06], [52, 0]];
const along = (rows: number[][], v: number) => { let i = 0; while (i < rows.length - 2 && v > rows[i + 1][0]) i++; const [a, b] = [rows[i], rows[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((v - a[0]) / (b[0] - a[0])); };
/** Places in the move: the finish that is held, both feet back, the next bag is in the right hand, the end. */
const HELD = 0.8, LETS = 0.5, HOME = 1.42, TAKEN = 1.66, END = 2.05;

/** The figure of somebody who throws bags: stands ready, takes the arm back for as long as it is told, lets go, holds the finish, takes the next bag. */
export class Thrower {
  shot: Shot = 'slide';
  mode: 'ready' | 'back' | 'go' | 'out' | 'mood' | 'again' = 'ready';
  /** What the figure plays, for Avatar and for Person. */
  readonly play: { motion: Motion; t: number };
  /** True in the one frame in which the bag leaves the hand. */
  gone = false;
  /** Seconds over which the body should find its way into what comes now, once. */
  jump = 0;
  /** Another bag to take from the left hand. */
  more = true;
  private T = -1; private rate = 1; private clock = Math.random() * 9; private feel: Keyed | null = null; private feelT = 0;
  /** What one does while the bag is on its way, and how long already; another one each time. */
  private goes = Math.random() < 0.5 ? 0 : 1; private goesT = 0; private turn = Math.random() < 0.5;

  constructor(private moves: Record<Shot, Keyed>) { this.play = { motion: moves.slide, t: 0 }; }

  /** Is there a bag in the right hand? */
  get loaded() { return this.mode === 'ready' ? this.more : this.mode === 'back' || this.mode === 'go' || (this.mode === 'again' && this.more && this.T > TAKEN); }
  /** Stand ready at once. */
  reset() { this.mode = 'ready'; this.T = -1; this.gone = false; this.more = true; this.show(); }
  /** The arm goes back; call it in every frame with the seconds it has been held. */
  back(held: number, dt: number) {
    if (this.mode !== 'back') { this.mode = 'back'; this.rate = 0; }
    // Whoever is in a hurry steps back quickly first.
    if (this.T >= 0) { this.T += dt * 3.6; if (this.T >= END) this.T = -1 + (this.T - END) * 0.4; return; }
    const want = held < 0.8 ? -1 + 0.7 * ease(held / 0.8) : -0.3 - 0.012 * (1 - cos((held - 0.8) * 3.4));
    this.T += clamp(want - this.T, -2.6 * dt, 2.6 * dt);
  }
  /** Not after all. */
  drop() { if (this.mode === 'back') { this.mode = 'ready'; this.jump = 0.25; } }
  /** Let go: the arm comes through. */
  go() { const T = this.T >= 0 ? -0.05 : along(FORWARD, along(BACKWARD, this.T)); if (Math.abs(T - this.T) > 0.02) this.jump = 0.1; this.T = T; this.rate = max(0.02, -T) / WHIP; this.mode = 'go'; }
  /** The bag lies still. `how` it went: 1 good, -1 a pity, 0 nothing to say. */
  rest(how = 0, edge = false) {
    if (this.mode !== 'out') return;
    this.turn = !this.turn; this.feel = how > 0 ? (this.turn ? YES : THERE) : how < 0 ? (edge ? EDGE : this.turn ? NO : OFF) : null; this.feelT = 0; this.jump = 0.24;
    if (this.feel) this.mode = 'mood'; else { this.mode = 'again'; this.T = max(this.T, 0.95); }
  }

  update(dt: number) {
    this.gone = false; this.clock += dt;
    switch (this.mode) {
      // A bag in the hand is weighed a little.
      case 'ready': { const w = -1 + (this.more ? 0.05 : 0.01) * (0.5 - 0.5 * cos(this.clock * 2.1)); this.T += (w - this.T) * min(1, dt * 12); break; }
      case 'go': this.T += this.rate * dt; if (this.T >= 0) { this.gone = true; this.T = 0; this.goesT = 0; this.mode = 'out'; } break;
      case 'out': { const was = this.T; this.T = min(HELD, this.T + dt); if (was < LETS && this.T >= LETS) { this.goes = 1 - this.goes; this.goesT = 0; this.jump = 0.3; } else this.goesT += dt; break; }
      case 'mood': this.feelT += dt; if (this.feelT >= this.feel!.length) { this.mode = 'again'; this.T = 0.95; } break;
      case 'again': this.T = max(HELD, this.T) + dt * 1.15; if (!this.more) this.T = min(HOME, this.T); else if (this.T >= END) { this.mode = 'ready'; this.T = -1; } break;
    }
    this.show();
  }
  private show() { const p = this.play; if (this.mode === 'mood') { p.motion = this.feel!; p.t = this.feelT; } else if (this.mode === 'out' && this.T >= LETS) { const k = GOES[this.goes], l = k.length; p.motion = k; p.t = this.goesT < l ? this.goesT : l - 1 + Math.abs(((this.goesT - l) % 2) - 1); } else { const m = this.moves[this.shot]; p.motion = m; p.t = m.at(this.T); } }
}
