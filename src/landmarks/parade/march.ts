import { audio } from '../../core/audio';
import { HOME, SCALE, VOICES, WALKING, type Note, type Score, type Voice } from './score';
import { Sound } from './sound';

const { min, max, abs, floor, ceil, round } = Math;
/** Metres a second at a walk. Any faster, and with every step a leg would be at its end. */
export const PACE = 1.75;
/** Beats a minute for a speed in metres a second. */
export const tempo = (v: number) => (v < PACE ? 104 + (max(1.1, v) - 1.1) * (26 / (PACE - 1.1)) : 130 + (min(3.6, v) - PACE) * (38 / (3.6 - PACE)));
/** What the drums do while everybody marks time, and when they wait at a light. */
const TAPS: Record<'mark' | 'wait', Partial<Record<Voice, Note[]>>> = {
  mark: { snare: [0, 1, 2, 2.5, 3].map((t) => ({ t, d: 0.25, n: 2, v: t % 2 ? 0.45 : 0.62, desk: 0 })), bass: [{ t: 0, d: 1, n: 0, v: 0.42, desk: 0 }] },
  wait: { snare: [{ t: 0, d: 0.25, n: 2, v: 0.5, desk: 0 }, { t: 2, d: 0.25, n: 2, v: 0.4, desk: 0 }] },
};
export type Mode = 'silent' | 'mark' | 'wait' | 'play';

/** Keeps the time for feet, hands and notes. Beats only ever count up; a stride has two of them, and the left foot lands on the even ones. */
export class March {
  /** Beats since it began, and how fast they come. */
  b = 0; bpm = 130;
  mode: Mode = 'silent';
  private score: Score = WALKING; /** Beat at which the piece would have begun. */ private off = 0;
  private from = 0; private planned = 0; private next: Mode | null = null; private at = 0; private where = 0;
  sound: Sound | null = null; private skew = NaN; private time = 0;
  /** How many beats the tuba is behind. */
  lag = 0;
  /** One trumpet is frozen: it has a single note left. */
  frozen = false;
  /** The piece has come to its end. */
  over = false;
  /** Somebody practices scales, since this beat. */
  practice = -1;
  /** For the tests: every note that was planned. */
  heard: ((v: Voice, n: Note, beat: number) => void) | null = null;
  constructor(private phone: boolean) {}

  /** Where the piece is, in beats, or -1 while nobody plays it. */
  get pos() { return this.mode === 'play' ? this.wrap(this.b - this.off) : -1; }
  private wrap(p: number) { const S = this.score; return S.again >= 0 && p >= S.length ? S.again + ((p - S.again) % (S.length - S.again)) : p; }
  get piece() { return this.score; }

  /** From the next beat of a kind on, 1 for any, 2 for a left foot, do something else. Playing goes on where it was broken off, at the beginning of that bar; `fresh` begins again. */
  go(m: Mode, every = 2, fresh = false, score = WALKING, from = 0) {
    if (fresh || score !== this.score) { this.where = from; this.score = score; this.over = false; if (this.mode === 'play') this.mode = 'silent'; } else if (this.mode === m && !this.next || this.next === m) return;
    this.next = m; this.at = ceil((this.b + 0.02) / every) * every;
  }
  private turn() {
    if (this.mode === 'play') this.where = floor(this.wrap(this.at - this.off) / 4 + 0.01) * 4;
    this.mode = this.next!; this.next = null; this.practice = -1;
    if (this.mode === 'play') this.off = this.at - this.where; else this.off = this.at;
    this.planned = max(this.planned, this.at - 1e-6); this.from = this.at;
  }
  /** Beats until the next note of a voice, since the last one, and how hard the next one is. For arms and sticks. `mine` picks notes. */
  reach(v: Voice, o: { to: number; since: number; v: number; n: number }, mine?: (n: Note) => boolean) {
    o.to = 9; o.since = 9; o.v = 0; o.n = 0; const L = this.list(v); if (!L) return o;
    const long = this.mode === 'play' ? this.score.length : 4, p = this.mode === 'play' ? this.pos : (((this.b - this.off) % 4) + 4) % 4; let i = this.seek(L, p);
    for (let k = i, n = 0; n < 9; k++, n++) { let q = L[k], w = 0; if (!q) { if (!L.length) break; q = L[k - L.length] ?? L[0]; w = this.mode === 'play' ? (this.score.again < 0 ? 99 : 99) : long; } if (mine && !mine(q)) continue; o.to = q.t + w - p; o.v = q.v; o.n = q.n; break; }
    for (let k = i - 1, n = 0; n < 9 && k >= 0; k--, n++) { const q = L[k]; if (mine && !mine(q)) continue; o.since = p - q.t; break; }
    return o;
  }
  /** The note a player has now or next, within `ahead` beats. */
  note(v: Voice, desk: number, ahead = 0.4): Note | null { const L = this.list(v); if (!L || this.mode !== 'play') return null; const p = this.pos; let i = max(0, this.seek(L, p) - 7), last: Note | null = null; for (; i < L.length && L[i].t < p + ahead; i++) if (L[i].desk === desk) last = L[i]; return last; }
  private list(v: Voice) { return this.mode === 'play' ? this.score.notes[v] : this.mode === 'silent' ? null : TAPS[this.mode][v] ?? null; }
  private seek(L: Note[], p: number) { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m].t < p) a = m + 1; else b = m; } return a; }
  /** Does a voice have its instruments up, now or in a beat? */
  up(v: Voice) { if (this.mode !== 'play') return this.mode === 'mark' && (v === 'snare' || v === 'bass') || this.mode === 'wait' && v === 'snare'; const p = this.pos; for (const u of this.score.up) if (u.voice === v && p > u.from - 1.2 && p < u.to - 0.3) return true; return false; }

  /** One frame. `bpm` is the pace that is wanted; it takes about a bar to get there. */
  update(dt: number, bpm = this.bpm) {
    if (dt <= 0) return;
    const step = (dt * this.bpm) / 60; this.bpm += (bpm - this.bpm) * (1 - Math.exp(-step / 1.4));
    this.b += step; this.time += dt;
    if (this.next && this.b >= this.at - 0.12 * this.bpm / 60) { if (this.mode !== 'silent') this.plan(this.at); if (this.b >= this.at || this.mode === 'silent' || this.next !== 'silent') this.turn(); }
    if (this.mode === 'play' && this.score.again < 0 && this.b - this.off > this.score.length + 1) { this.over = true; this.mode = 'silent'; }
    this.listen();
    // Notes are given to the sound engine a little before their time, so that no slow frame is heard.
    this.plan(this.b + (0.13 * this.bpm) / 60);
  }
  /** The sound engine comes with the first click, and its clock runs beside the one of the game. */
  private listen() {
    const d = audio.desk; if (!d) return; this.sound ??= new Sound(d.c, d.out, this.phone ? 24 : 40);
    const now = d.c.currentTime - this.time; if (!(abs(now - this.skew) < 0.07)) this.skew = now; else this.skew += (now - this.skew) * 0.04;
  }
  private plan(to: number) {
    const from = this.planned; if (to <= from) return; this.planned = to; if (this.mode === 'silent') return;
    const S = this.score, play = this.mode === 'play', o = this.off;
    for (const v of VOICES) {
      const L = this.list(v); if (!L?.length) continue; const lag = v === 'tuba' ? this.lag : 0;
      let b = max(from, this.from - 1e-6);
      while (b < to) { // in pieces, over the seam where it begins again
        const raw = b - o, p = play ? this.wrap(raw + 1e-7) : (((raw + 1e-7) % 4) + 4) % 4, end = play ? S.length : 4, n = min(to - b, end - p); if (n <= 1e-9) { if (play && S.again < 0) break; b += 1e-6; continue; }
        for (let i = this.seek(L, p); i < L.length && L[i].t < p + n; i++) this.give(v, L[i], b + L[i].t - p, lag);
        b += n + (b + n < to ? 1e-7 : 0); if (play && S.again < 0 && p + n >= end) break;
      }
    }
    if (this.practice >= 0) for (const n of SCALE) { const t = this.practice + n.t; if (t > from && t <= to) this.give('trumpet', n, t, 0); }
  }
  private give(v: Voice, n: Note, beat: number, lag: number) {
    this.heard?.(v, n, beat); const s = this.sound; if (!s || !audio.on) return; const long = 60 / this.bpm, at = this.skew + this.time + (beat + lag - this.b) * long;
    s.play(v, n, at, long);
    if (this.frozen && v === 'trumpet' && n.desk === 0 && n.n % 12 === 5) s.play(v, { ...n, n: 65, d: min(0.4, n.d), v: 0.8, desk: 1 }, at + 0.02, long);
  }
  /** A roll on the snare, over so many beats from now. */
  roll(beats: number, v = 0.7) { const s = this.sound; if (!s || !audio.on) return; const long = 60 / this.bpm, n = round(beats * 4); for (let i = 0; i < n; i++) s.play('snare', { t: 0, d: 0.25, n: i === n - 1 ? 0 : 1, v: v * (i === n - 1 ? 1.2 : 0.3 + (0.7 * i) / n), desk: 0 }, this.skew + this.time + (i * long) / 4, long); }
  tap(v = 0.6) { this.sound?.play('snare', { t: 0, d: 0.25, n: 2, v, desk: 0 }, this.skew + this.time, 0.5); }
  /** A lone tuba on its way home. Its own time: `t` seconds since it began, `was` a frame ago. */
  lonely(t: number, was: number) { const long = 0.62; for (const n of HOME) { const L = 33 * long, at = n.t * long; for (const k of [floor(was / L), floor(t / L)]) if (k * L + at > was && k * L + at <= t) { this.heard?.('tuba', n, -1); if (audio.on) this.sound?.play('tuba', n, this.skew + this.time + 0.03, long); return; } } }
  quiet() { this.mode = 'silent'; this.next = null; this.practice = -1; this.planned = this.b; }
  dispose() { this.sound?.close(); this.sound = null; }
}
