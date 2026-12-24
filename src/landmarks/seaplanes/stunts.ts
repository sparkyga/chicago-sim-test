import { audio } from '../../core/audio';
import type { News } from '../../game/flight';
import type { Game } from '../../game/game';
import type { Vehicle } from '../../game/vehicles';
import { card, judge as verdict } from '../../ui/card';
import { BEACH, Crowd, GATE, over, SHOW } from './crowd';
import { near, Sortie } from './sortie';

export const STUNTS = 'stunts', LENGTH = 60;
/** Out over the lake, nose to the beach and the skyline behind it. */
const FROM = { x: over(-40, 330)[0], y: 50, z: over(-40, 330)[1], yaw: Math.atan2(SHOW.nx, SHOW.nz), v: 46 };
export const PROGRAM = ['Loop', 'Half loop', 'Roll', 'Knife-edge', 'On its back', 'Low pass'] as const;
type Kind = (typeof PROGRAM)[number] | 'Through the gate' | 'Needle';
/** What a trick is worth close to the beach, the first time. Edge, back and low count by the second. The needle is the gate, on edge. */
const WORTH: Record<Kind, number> = { Loop: 120, 'Half loop': 140, Roll: 50, 'Knife-edge': 45, 'Low pass': 30, 'On its back': 55, 'Through the gate': 60, Needle: 150 };
/** Seconds in which the next trick has to come to go on with a series, what each one adds, and the reward for having shown everything. */
const CHAIN = 5, MORE = 0.12, FULL = 250;

/** Adds up a minute of tricks. The same one again is worth less each time, until others have come between; different ones close together are worth more. Far from the beach nobody sees it. */
export class Judge {
  score = 0; last: Kind | '' = ''; chain = 0;
  /** The best single trick and the longest series, for the card. */
  top: { k: Kind; p: number } | null = null; most = 0;
  readonly done = new Set<Kind>();
  private fresh: Partial<Record<Kind, number>> = {}; private run: { k: Kind; t: number } | null = null; private since = 99; private side = 0;
  constructor(private say: (text: string, points: number, k: Kind | null) => void) {}
  /** From 1 in front of the crowd to 0.25 far out. */
  static seen(v: { x: number; z: number }) { const d = Math.hypot(v.x - BEACH.x, v.z - BEACH.z); return Math.max(0.25, Math.min(1, 1.45 - d / 620)); }
  /** What a series makes of the points right now. */
  get times() { return 1 + MORE * this.chain; }
  /** What is being held, and for how long. */
  get holding() { return this.run && this.run.t > 0.5 ? this.run : null; }

  private give(k: Kind, much: number, v: { x: number; z: number }) {
    this.chain = this.since < CHAIN && k !== this.last ? Math.min(6, this.chain + 1) : k === this.last ? 0 : this.since < CHAIN ? this.chain : 0;
    const f = this.fresh[k] ?? 1, p = Math.round((WORTH[k] * much * f * Judge.seen(v) * this.times) / 5) * 5;
    for (const q of Object.keys(this.fresh) as Kind[]) if (q !== k) this.fresh[q] = Math.min(1, this.fresh[q]! + 0.22);
    this.fresh[k] = Math.max(0.2, f * 0.6);
    this.since = 0; this.last = k;
    if (p <= 0) return;
    this.score += p; this.say(k, p, k); this.most = Math.max(this.most, this.chain); if (!this.top || p > this.top.p) this.top = { k, p };
    const had = this.done.size; this.done.add(k);
    if (this.done.size > had && PROGRAM.every((q) => this.done.has(q)) && (PROGRAM as readonly string[]).includes(k)) { this.score += FULL; this.say('Full program', FULL, null); }
  }
  news(n: News, v: Vehicle) {
    if (n.what === 'loop') this.give('Loop', 1, v); else if (n.what === 'half') this.give('Half loop', 1, v); else if (n.what === 'roll') this.give('Roll', 1, v);
    else if (n.what === 'splash' || n.what === 'wall' || n.what === 'thump') { const p = Math.min(this.score, n.what === 'splash' ? 60 : 100); this.score -= p; this.run = null; this.chain = 0; this.say(n.what === 'splash' ? 'Splash' : 'Ouch', -p, null); }
  }
  /** Holding something: on edge, on its back, or a wing's breadth over the water. It counts when it ends. */
  hold(dt: number, v: Vehicle) {
    this.since += dt; if (this.since > CHAIN && !this.run) this.chain = 0;
    const f = v.flight!, T = f.trick, k: Kind | null = v.grounded ? null : T?.there && T.kind === 'edge' ? 'Knife-edge' : T?.there && T.kind === 'over' ? 'On its back' : f.wet && f.over < 5 && f.v > 38 ? 'Low pass' : null, r = this.run;
    if (r && r.k === k) r.t += dt; else { if (r && r.t > 0.7) this.give(r.k, Math.min(4, r.t), v); this.run = k ? { k, t: 0 } : null; }
    // Between the two pylons, whichever way.
    const s = (v.x - SHOW.x) * SHOW.tx + (v.z - SHOW.z) * SHOW.tz, d = (v.x - SHOW.x) * SHOW.nx + (v.z - SHOW.z) * SHOW.nz;
    if (this.side && Math.sign(s) !== this.side && Math.abs(s) < 12 && Math.abs(d) < GATE - 0.8 && f.over < 21) { const b = Math.abs(Math.atan2(Math.sin(v.roll), Math.cos(v.roll))); this.give(Math.abs(b - Math.PI / 2) < 0.6 ? 'Needle' : 'Through the gate', 1, v); }
    this.side = Math.sign(s);
  }
  finish(v: Vehicle) { const r = this.run; if (r && r.t > 0.7) this.give(r.k, Math.min(4, r.t), v); this.run = null; }
}

export function stunts(g: Game) {
  near(g, FROM.x, FROM.z, () => {
    const crowd = new Crowd(g);
    let t = 0, end = 0, judge: Judge, best = 0, tip = 0;
    const begin = () => {
      judge = new Judge((what, p, k) => {
        S.board!.pop(what, `${p < 0 ? '−' : '+'}${Math.abs(p)}`, p > 0);
        if (p > 0) { crowd.cheer(p >= 200 ? 0.9 : p > 90 ? 0.55 : p > 45 ? 0.3 : 0.16); audio.play('ching', 0.5); if (judge.chain > 1) audio.tone(523 * 2 ** (judge.chain / 6), 0.09, 0.3, 'triangle', 0.06); if (k === 'Loop' && !judge.done.has('Half loop') && !tip) tip = t + 5; if (k) S.board!.mark((PROGRAM as readonly string[]).indexOf(k)); } else crowd.aww();
      });
      t = end = tip = 0; best = g.games.best(STUNTS) ?? 0; S.over = false; card(g).close(); S.board!.clear(); S.put(FROM); S.v.flight!.smoke = true;
    };
    const S: Sortie = new Sortie(g, 'Sixty seconds', FROM, { game: STUNTS, music: 'race', board: [...PROGRAM], again: begin, news: (n, v) => { if (!end && v === S.v) judge.news(n, v); }, end: () => crowd.dispose(), update: (dt) => {
      const v = S.v;
      crowd.update(dt, v);
      if (end) { if ((end += dt) > 45) S.home(); return; }
      t += dt; judge.hold(dt, v);
      const left = Math.max(0, LENGTH - t), far = Judge.seen(v) < 0.55, h = judge.holding;
      if (left <= 10 && Math.ceil(left) !== Math.ceil(left + dt)) audio.tone(left < 0.02 ? 880 : 660, 0.08, 0.12, 'triangle');
      S.board!.set(left > 59 ? '1:00' : `0:${String(Math.ceil(left)).padStart(2, '0')}`, judge.score.toLocaleString('en-US'), judge.chain ? `×${judge.times.toFixed(1)}` : best ? `Best ${best.toLocaleString('en-US')}` : '', 1 - left / LENGTH);
      S.board!.say(far ? 'Too far out, nobody sees it' : h ? `${h.k}, ${h.t.toFixed(1)} s` : t < 5 ? S.how('Tap Q to roll. Hold it to stay on edge.', 'Tap Trick to roll. Hold it to stay on edge.', 'Tap A to roll. Hold it to stay on edge.') : t < 11 ? S.how('With Space it loops, with C it goes on its back.', 'With the thumb up it loops, down it goes on its back.', 'Stick up with it loops, down goes on its back.') : t < tip ? S.how('Q once more at the top of a loop: half loop', 'Trick once more at the top of a loop: half loop', 'A once more at the top of a loop: half loop') : '', far);
      if (left > 0 || v.flight!.trick) return; // a loop that has begun may still be finished
      judge.finish(v); end = 0.01; S.over = true;
      const s = judge.score, q = verdict(g, STUNTS, s), n = judge.done, all = PROGRAM.every((k) => n.has(k)), facts: [string, string][] = [['Tricks of the program', `${PROGRAM.filter((k) => n.has(k)).length} of ${PROGRAM.length}`]];
      if (judge.top) facts.push([`Best: ${judge.top.k.toLowerCase()}`, `+${judge.top.p}`]); if (judge.most) facts.push(['Longest series', `×${(1 + MORE * judge.most).toFixed(1)}`]); if (all) facts.push(['Full program', `+${FULL}`]);
      S.board!.away(true);
      card(g).show({ title: 'Sixty seconds', big: s.toLocaleString('en-US'), ...q, dots: [PROGRAM.map((k) => (n.has(k) ? 1 : 0))], facts, who: 'The beach', says: s >= 1700 ? 'is on its feet, except for the ones asleep.' : s >= 1100 ? 'claps. One dog barks.' : s >= 500 ? 'claps politely.' : 'asks when it starts.' }, 40);
      crowd.cheer(Math.min(1, 0.2 + s / 1500)); audio.play(q.record ? 'fanfare' : 'found');
    } });
    begin();
  });
}
