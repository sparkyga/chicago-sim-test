import { move } from '../../anim/moves';
import { audio } from '../../core/audio';
import { since, stamp } from '../../core/days';
import { EMOTES } from '../../game/emotes';
import type { Game } from '../../game/game';
import type { Hang } from './hang';
import { ID } from './plan';
import { snap, tick, wake } from './sound';
import { go, stands, stop } from './still';

const { ceil } = Math;
/** How long the world stands still, and how long it wants to be left alone afterwards. */
export const MINUTE = 60, REST = 600;
const KEY = 'thirteen:minute', AT = 0.62;
/** The arm goes up, two fingers snap, and it stays there for a breath, as if one did not believe it either. */
const SNAP = move([
  { t: 0, hip: [0, 0.92, 0], rf: [0.1, 0.115, -9], lf: [0.095, -0.115, 9], R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] },
  { t: 0.36, hip: [0, 0.915, 0], cl: -2, cy: -5, look: [-6, 4], R: [0.23, 1.47, 0.33], L: [0.05, 0.885, -0.26], fR: [0.25, 1, -0.1], pR: [0.6, 0, -0.7], gR: 0.35 },
  { t: 0.56, hip: [0, 0.912, 0], cl: -3, cy: -6, look: [-7, 5], R: [0.225, 1.50, 0.335], L: [0.05, 0.885, -0.26], fR: [0.2, 1, -0.1], pR: [0.6, 0, -0.7], gR: 0.5, stop: true },
  { t: 0.66, hip: [0, 0.915, 0], cl: -1, cy: -3, look: [-5, 5], R: [0.29, 1.53, 0.30], L: [0.05, 0.885, -0.26], fR: [0.5, 1, 0], pR: [0.3, -0.5, -0.8], gR: 0.95 },
  { t: 1.5, hip: [0, 0.918, 0], cl: -2, cy: 4, look: [12, 9], R: [0.27, 1.51, 0.31], L: [0.05, 0.885, -0.26], fR: [0.45, 1, 0], pR: [0.3, -0.5, -0.8], gR: 0.8 },
  { t: 2.3, hip: [0, 0.92, 0], R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] },
]);

/** A minute of one's own: the gesture "Hold it". */
export class Minute {
  /** Seconds that are left of it, 0 when there is none. */
  left = 0;
  private due = -1; private ticked = 0;
  constructor(private g: Game, private hang: Hang) {
    const e = { id: 'hold', name: 'Hold it', length: SNAP.length, walks: true, need: { quest: ID, text: '???', hush: true }, icon: 'M12 21.4a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9.4 2.2h5.2M12 2.2v3.2M9.8 10.2v6.4M14.2 10.2v6.4', motion: () => ({ motion: SNAP }), wait: () => this.wait() };
    const i = EMOTES.findIndex((o) => o.id === e.id); if (i < 0) EMOTES.push(e); else EMOTES[i] = e;
    g.onEmote.push((id) => { if (id === 'hold') this.due = AT; });
  }
  /** Why not now, or null. */
  wait(): string | null {
    if (this.left > 0) return 'Still holding';
    const s = REST - since(this.g.store, KEY) * 3600; return s > 0 ? (s > 90 ? `In ${ceil(s / 60)} minutes` : `In ${ceil(s)} seconds`) : this.g.races.on || this.g.act?.game ? 'Not in a game' : stands(this.g) ? 'It stands already' : null;
  }
  update(dt: number) {
    const { g } = this;
    if (this.due >= 0 && (this.due -= dt) < 0) { snap(0.6); if (!this.wait() && !g.act && stop(g)) { stamp(g.store, KEY); this.left = MINUTE; this.ticked = 11; this.hang.begin(); } }
    if (this.left <= 0) return;
    audio.own(); g.ambience.hush = 1;
    this.left -= dt; const n = ceil(this.left); if (n < this.ticked && n > 0 && n <= 10) { this.ticked = n; tick(0.35 + 0.05 * (10 - n)); }
    if (this.left <= 0 || !stands(g) || !g.settled || g.races.on || g.act?.game) { snap(this.left <= 0 ? 0.6 : 0); this.end(); }
  }
  end() { if (this.left === 0 && !this.hang.on) return; this.left = 0; this.g.ambience.hush = 0; this.hang.end(); if (stands(this.g)) go(this.g); wake(); }
}
