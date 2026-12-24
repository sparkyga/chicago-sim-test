import { audio } from '../../core/audio';
import type { News } from '../../game/flight';
import type { Game } from '../../game/game';
import type { Vehicle } from '../../game/vehicles';
import { BEACH, Crowd } from './crowd';
import { near, Sortie } from './sortie';

export const STUNTS = 'stunts', LENGTH = 60;
const FROM = { x: 2560, y: 55, z: 420, yaw: 0.95, v: 46 };
type Kind = 'Loop' | 'Roll' | 'Half loop' | 'Knife-edge' | 'Low pass' | 'On its back';
/** What a trick is worth close to the beach, the first time. Edge, back and low count by the second. */
const WORTH: Record<Kind, number> = { Loop: 120, 'Half loop': 140, Roll: 50, 'Knife-edge': 45, 'Low pass': 30, 'On its back': 55 };

/** Adds up a minute of tricks. The same one again is worth less each time, until others have come between. Far from the beach nobody sees it. */
export class Judge {
  score = 0; last = ''; private fresh: Partial<Record<Kind, number>> = {}; private run: { k: Kind; t: number } | null = null;
  constructor(private say: (text: string, points: number, k: Kind | null) => void) {}
  /** From 1 in front of the crowd to 0.25 far out. */
  static seen(v: { x: number; z: number }) { const d = Math.hypot(v.x - BEACH.x, v.z - BEACH.z); return Math.max(0.25, Math.min(1, 1.35 - d / 620)); }

  private give(k: Kind, much: number, v: { x: number; z: number }) {
    const f = this.fresh[k] ?? 1, p = Math.round((WORTH[k] * much * f * Judge.seen(v)) / 5) * 5;
    for (const q of Object.keys(this.fresh) as Kind[]) if (q !== k) this.fresh[q] = Math.min(1, this.fresh[q]! + 0.22);
    this.fresh[k] = Math.max(0.2, f * 0.6);
    if (p <= 0) return;
    this.score += p; this.last = k; this.say(k, p, k);
  }
  news(n: News, v: Vehicle) {
    if (n.what === 'loop') this.give('Loop', 1, v); else if (n.what === 'half') this.give('Half loop', 1, v); else if (n.what === 'roll') this.give('Roll', 1, v);
    else if (n.what === 'splash' || n.what === 'wall') { const p = Math.min(this.score, n.what === 'splash' ? 60 : 100); this.score -= p; this.run = null; this.say(n.what === 'splash' ? 'Splash' : 'Ouch', -p, null); }
  }
  /** Holding something: on edge, on its back, or a wing's breadth over the water. It counts when it ends. */
  hold(dt: number, v: Vehicle) {
    const f = v.flight!, T = f.trick, k: Kind | null = v.grounded ? null : T?.there && T.kind === 'edge' ? 'Knife-edge' : T?.there && T.kind === 'over' ? 'On its back' : f.wet && f.over < 5 && f.v > 38 ? 'Low pass' : null, r = this.run;
    if (r && r.k === k) r.t += dt; else { if (r && r.t > 0.7) this.give(r.k, Math.min(4, r.t), v); this.run = k ? { k, t: 0 } : null; }
  }
  finish(v: Vehicle) { const r = this.run; if (r && r.t > 0.7) this.give(r.k, Math.min(4, r.t), v); this.run = null; }
}

export function stunts(g: Game) {
  near(g, FROM.x, FROM.z, () => {
    const crowd = new Crowd(g);
    let t = 0, end = 0, judge: Judge, shown = '', flash = 0;
    const listen = (n: News, v: Vehicle) => { if (!end && v === S.v) judge.news(n, v); };
    const begin = () => {
      judge = new Judge((what, p, k) => { shown = `${what} ${p < 0 ? '−' : '+'}${Math.abs(p)}`; flash = 2.2; if (k) { crowd.cheer(p > 90 ? 0.55 : p > 45 ? 0.3 : 0.16); audio.play('ching', 0.5); } else crowd.aww(); });
      t = end = 0; shown = ''; S.over = false; S.put(FROM); S.v.flight!.smoke = true;
    };
    const S: Sortie = new Sortie(g, 'Sixty seconds', FROM, { again: begin, end: () => { crowd.dispose(); const l = g.garage.pilot.onNews, k = l.indexOf(listen); if (k >= 0) l.splice(k, 1); }, update: (dt) => {
      const v = S.v;
      crowd.update(dt, v); flash -= dt;
      if (end) { if ((end += dt) > 45) S.home(); return; }
      t += dt; judge.hold(dt, v);
      const left = Math.max(0, LENGTH - t);
      if (left <= 10 && Math.ceil(left) !== Math.ceil(left + dt)) audio.tone(left < 0.02 ? 880 : 660, 0.08, 0.12, 'triangle');
      S.note = `0:${String(Math.ceil(left)).padStart(2, '0')}   ${judge.score.toLocaleString('en-US')}${flash > 0 ? `   ${shown}` : Judge.seen(v) < 0.5 ? '   Too far out, nobody sees it' : ''}`;
      if (left > 0 || v.flight!.trick) return; // a loop that has begun may still be finished
      judge.finish(v); end = 0.01; S.over = true;
      const s = judge.score, record = g.games.result(STUNTS, s), m = g.games.medal(STUNTS, s);
      S.note = `${s.toLocaleString('en-US')} points${m ? `, ${['', 'bronze', 'silver', 'gold'][m]}` : ''}`;
      crowd.cheer(Math.min(1, 0.2 + s / 1500)); audio.play(record ? 'fanfare' : 'found');
      g.hud.say(`${s >= 1200 ? 'The beach is on its feet, except for the ones asleep.' : s >= 400 ? 'Good applause. One dog barks.' : 'Polite applause. Somebody asks when it starts.'} ${g.hud.how('R flies it again.', 'Again is on the button.')}`, 5);
    } });
    begin();
    g.garage.pilot.onNews.push(listen);
    g.hud.say(g.hud.how('Q rolls, held it stays on edge. With Space it loops. Stay near the beach.', 'Trick rolls, held it stays on edge. With the thumb up it loops. Stay near the beach.'), 7);
  });
}
