import { BLIND, Chart, N, type Job } from './orders';

/** The rules of a night shift, and nothing else: no picture, no sound, no keys. All times are seconds of the game.
 *  A dog takes a bar of eight beats. On the first seven it stands at one tub after the other, on the eighth the paper closes. */

/** Beats a minute for dog number `n`, counted from 0. */
export const bpm = (n: number) => (n < 43 ? 92 + 1.75 * n : 167.25 + (n - 43));
export const BEATS = 8;
/** How far off a press may be and still belong to a tub. At the start a slow dog forgives nearly everything; later it gets narrower much faster than the beat gets shorter, or
 *  whoever has a sense of rhythm would never stop. Numbers from tests/sim/rushbot.mjs: somebody 90 ms off gets bronze, somebody 40 ms off silver. */
export const reach = (beat: number) => Math.min(0.36 * beat, 0.18 * (beat / 0.53) ** 3);
/** The bottle hangs half a beat behind the tomato. */
export const BOTTLE = 3.5;
/** So many dogs come back, and it is over. */
export const BACK = 3;
/** The first presses of a session show how late this machine is, and how late this player. The judge moves with them, so far and not farther. After that it follows slowly,
 *  because eight presses of a beginner can be off themselves, and because somebody may put down the keyboard and take the phone. */
const FIRST = 8, MOST = 0.08, AFTER = 0.04;
/** With so many dogs served somebody else joins in, and takes half a bar to do it. */
export const JOIN = [10, 20, 30];

export interface Bar {
  /** Number of the dog, or -1 if nothing has to be dressed and Ro only calls the next one. */
  n: number;
  job: Job | null;
  /** What is called in this bar, for the next dog. */
  next: Job | null;
  /** When its first beat is, how long a beat takes, and how many there are. */
  at: number; beat: number; beats: number;
  /** The slip is turned over. */
  blind: boolean;
  /** How far beside the middle of the bun each topping lies: -1 at its front end, 1 at the back, null if there is none. */
  put: (number | null)[];
  /** The bottle was touched. */
  red: boolean;
  /** The first tub at which something went wrong, or -1. */
  bad: number;
  /** Wrapped: was it right? */
  ok: boolean | null;
  /** It was broken off at this time. */
  stop?: number;
}
export type News =
  | { what: 'put'; i: number; off: number; right: boolean; bar: Bar }
  | { what: 'twice' | 'missed'; i: number; bar: Bar }
  | { what: 'beside'; at: number; bar: Bar | null }
  | { what: 'red'; right: boolean; bar: Bar }
  | { what: 'wrap'; right: boolean; bar: Bar }
  | { what: 'join'; n: number }
  | { what: 'over' };

/** What is known about this machine and whoever sits at it. It lives as long as the page. */
export class Ear {
  /** Seconds that presses come late, on top of what the button knows itself. */
  late = 0;
  private seen: number[] = [];
  get learning() { return this.seen.length < FIRST; }
  /** `off` is how far a press was from its tub, before any correction. */
  hear(off: number) {
    if (!this.learning) { this.late = Math.max(-MOST, Math.min(MOST, this.late + (off - this.late) * AFTER)); return; }
    this.seen.push(off);
    if (this.learning) return;
    const s = [...this.seen].sort((a, b) => a - b);
    this.late = Math.max(-MOST, Math.min(MOST, (s[FIRST / 2 - 1] + s[FIRST / 2]) / 2));
  }
}

export class Shift {
  readonly news: News[] = [];
  /** The bar before, this one, and the one after it. */
  was: Bar | null = null; now: Bar; then: Bar | null = null;
  served = 0; back = 0;
  /** Dogs in a row without a mistake, the longest such row, dressed with the slip turned over, and how often the bottle was touched without need. */
  row = 0; best = 0; ear = 0; ketchup = 0;
  over = false;
  /** The clock of the judge: it is always a little behind. */
  private t = -1e9;
  private jobs: Job[] = [];
  /** The next tub of this dog whose moment is not over yet. */
  private i = 0;

  /** It begins at `at` with the first call, a whole bar long for somebody who has never done this. */
  constructor(private chart: Chart, private judge: Ear, at: number, first = false) {
    this.now = this.call(0, at, first ? BEATS : BEATS / 2);
    this.then = this.dog(0, this.now);
  }

  private job(n: number) { for (let i = this.jobs.length; i <= n; i++) this.jobs[i] = this.chart.job(i); return this.jobs[n]; }
  /** What somebody farther back in the line is going to say. */
  look(n: number) { return this.job(n); }
  private bar(n: number, job: Job | null, next: Job, at: number, tempo: number, beats: number): Bar { return { n, job, next, at, beat: 60 / bpm(tempo), beats, blind: n >= BLIND, put: Array(N).fill(null), red: false, bad: -1, ok: null }; }
  /** A bar in which nothing is dressed: Ro calls dog `n`. */
  private call(n: number, at: number, beats: number) { return this.bar(-1, null, this.job(n), at, n, beats); }
  /** Dog `n` in the bar after `b`. */
  private dog(n: number, b: Bar) { return this.bar(n, this.job(n), this.job(n + 1), b.at + b.beats * b.beat, n, BEATS); }

  /** The button went down at `t`. Tell this before `to`. */
  press(t: number) {
    if (this.over) return;
    const { judge, news } = this, j = t - judge.late, b = this.then && j > this.then.at - this.wide(this.then) ? this.then : this.now;
    if (!b.job || b.ok !== null) { news.push({ what: 'beside', at: 0, bar: null }); return; }
    const u = (j - b.at) / b.beat, i = Math.round(u), w = this.wide(b), off = j - b.at - i * b.beat;
    if (i >= 0 && i < N && Math.abs(off) <= w) {
      if (b.put[i] !== null) { news.push({ what: 'twice', i, bar: b }); return; }
      const right = b.job.order.line[i] === 'x';
      b.put[i] = off / w;
      if (right) judge.hear(off + judge.late); else this.fault(b, i);
      news.push({ what: 'put', i, off: off / w, right, bar: b });
    } else if (b.job.red && Math.abs(u - BOTTLE) < 0.25) {
      if (b.red) return;
      b.red = true;
      const right = b.job.red === 'kid';
      news.push({ what: 'red', right, bar: b });
      if (!right) this.scratch(b, j);
    } else news.push({ what: 'beside', at: u, bar: b });
  }
  /** While the machine is still unknown everything nearly counts. */
  private wide(b: Bar) { return this.judge.learning ? 0.42 * b.beat : reach(b.beat); }
  private fault(b: Bar, i: number) { if (b.bad < 0) b.bad = i; }

  /** Everything stops. Then Ro calls the next one. */
  private scratch(b: Bar, j: number) {
    b.ok = false; b.stop = j; if (b.bad < 0) b.bad = 3;
    this.ketchup++; this.row = 0; this.back += 2;
    if (this.back >= BACK) { this.end(); return; }
    this.was = b;
    this.start(b.n + 1, j + 2.2);
  }
  /** Ro calls dog `n` on its own, then it comes. */
  private start(n: number, at: number) { this.now = this.call(n, at, BEATS / 2); this.then = this.dog(n, this.now); this.i = 0; }

  /** After a break, such as a menu or a locked phone: the dog that was on the counter comes again, with another order, or a break would be a good time to read the slip.
   *  What was wrong with it stays wrong. */
  resume(at: number) {
    if (this.over) return;
    const b = this.now;
    b.stop = this.t; this.was = null;
    if (b.job && b.ok === null) {
      if (b.bad >= 0) { b.ok = false; this.row = 0; if (++this.back >= BACK) { this.end(); return; } this.start(b.n + 1, at); return; }
      this.jobs[b.n] = this.chart.other(b.job);
      this.start(b.n, at);
    } else this.start(b.job ? b.n + 1 : this.then!.n, at);
  }
  private end() { this.over = true; this.then = null; this.news.push({ what: 'over' }); }

  /** Go on to this time. */
  to(t: number) {
    if (this.over) return;
    this.t = Math.max(this.t, t - this.judge.late);
    for (;;) {
      const b = this.now;
      if (b.job && b.ok === null) {
        // Tubs whose moment is over.
        const w = this.wide(b);
        while (this.i < N && this.t > b.at + this.i * b.beat + w) { const i = this.i++; if (b.job.order.line[i] === 'x' && b.put[i] === null) { this.fault(b, i); this.news.push({ what: 'missed', i, bar: b }); } }
        if (this.t < b.at + (BEATS - 1) * b.beat) return;
        this.wrap(b);
        if (this.over) return;
      }
      if (!this.then || this.t < this.then.at - this.wide(this.then)) return;
      const c = this.then;
      this.was = b; this.now = c; this.then = this.dog((c.job ? c.n : b.n) + 1, c); this.i = 0;
    }
  }

  private wrap(b: Bar) {
    if (b.job!.red === 'kid' && !b.red) this.fault(b, 3);
    b.ok = b.bad < 0;
    this.news.push({ what: 'wrap', right: b.ok, bar: b });
    if (!b.ok) { this.row = 0; if (++this.back >= BACK) this.end(); return; }
    this.served++; this.best = Math.max(this.best, ++this.row);
    if (b.blind) this.ear++;
    if (!JOIN.includes(this.served)) return;
    // Half a bar for whoever joins in, and the call once more, on its own.
    this.news.push({ what: 'join', n: this.served });
    this.then = this.call(b.n + 1, b.at + b.beats * b.beat, BEATS / 2);
  }
}
