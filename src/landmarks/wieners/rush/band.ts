import { audio } from '../../../core/audio';
import { CHORUS } from './orders';
import type { Bar } from './shift';

/** The music of a night shift, made of the kitchen: an upright bass, brushes that are a lid and a dish towel, and everybody who joins in. A blues of twelve bars in F with straight
 *  eighths, because the half beat belongs to Ro and to the red bottle. The tune on top is played by whoever dresses the hot dogs: seven tubs, seven notes, from low to high. */
const F: Record<string, number> = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const hz = (n: string) => { const m = /^([A-G][b#]?)(\d)$/.exec(n)!; return 440 * 2 ** ((12 * (Number(m[2]) + 1) + F[m[1]] - 69) / 12); };
/** The tune. Without one of them it is the same tune with a hole in it. */
export const TUNE = ['F4', 'Ab4', 'Bb4', 'B4', 'C5', 'Eb5', 'F5'].map(hz);
/** Bass, eight beats for each dog of a round. */
const BASS = ['F2 A2 C3 D3 Eb3 D3 C3 A2', 'F2 A2 C3 D3 Eb3 D3 C3 A2', 'Bb2 D3 F3 G3 Ab3 G3 F3 D3', 'F2 A2 C3 D3 Eb3 D3 C3 B2', 'C3 E3 G3 E3 Bb2 D3 F3 D3', 'F2 A2 C3 A2 C3 G2 C2 E2'].map((l) => l.split(' ').map(hz));
/** Seconds that notes are planned ahead, and how old a picture is when one sees it. */
const AHEAD = 0.13, SEEN = 0.03;

export class Band {
  /** Who plays along: Vern's scraper, the line outside, the sign and a bus. */
  layers = 0;
  private c: AudioContext | null = null; private noise!: AudioBuffer; private room!: GainNode; private bus!: GainNode;
  /** Clock of the sound minus that of the game, made smooth. */
  private off = NaN; private done = -1e9; private lag = 0; private T = 0; private seen = 0;
  /** Pictures since the clock of the sound last moved. */
  private stuck = 0;
  /** It has just stopped while the game goes on: true for one picture, and not again before it has run. */
  get lost() { return this.stuck === 25; }
  /** Nothing but silence, except for what is touched. */
  hush = false;

  /** Is there anything to hear with? Called every frame before anything is planned. `t` is the time of the game. */
  tick(t: number) {
    const d = audio.on ? audio.desk : null; this.T = t;
    if (!d) { this.c = null; this.stuck = 0; return; }
    if (this.c !== d.c) {
      this.c = d.c; this.off = NaN;
      this.noise = d.c.createBuffer(1, d.c.sampleRate * 2, d.c.sampleRate); const q = this.noise.getChannelData(0); let h = 1; for (let i = 0; i < q.length; i++) { h = (h * 16807) % 2147483647; q[i] = (h / 1073741823) - 1; }
      this.room = d.c.createGain(); this.room.connect(d.out); this.fresh();
    }
    const c = d.c, now = c.currentTime, frame = Number(document.timeline?.currentTime ?? performance.now()), into = Math.min(0.1, Math.max(0, (performance.now() - frame) / 1000)), s = now - t - into;
    this.lag = Math.min(0.3, c.outputLatency || c.baseLatency || 0.02);
    // The clock of the sound goes in steps. A mean over many pictures does not, and follows if the two drift apart; after a jump it begins anew.
    if (Number.isNaN(this.off) || Math.abs(s - this.off) > 0.06) this.off = s; else this.off += (s - this.off) * 0.05;
    this.stuck = c.state === 'running' && now === this.seen ? this.stuck + 1 : 0; this.seen = now;
  }
  /** Throw away what has been planned, at once: with a scratch, or for a break. */
  fresh() { if (!this.c) { this.done = -1e9; return; } const c = this.c, old = this.bus; if (old) { old.gain.setTargetAtTime(0, c.currentTime, 0.008); setTimeout(() => old.disconnect(), 200); } this.bus = c.createGain(); this.bus.connect(this.room); this.done = -1e9; }
  stop() { this.fresh(); this.layers = 0; this.hush = false; }
  /** A time of the game on the clock of the sound: heard when it is seen. */
  private at(t: number) { return t + this.off + SEEN - this.lag; }
  get ahead() { return AHEAD + Math.max(0, this.lag - SEEN); }

  // ---------------------------------------------------------------- one sound --
  private out(t: number, level: number, attack: number, decay: number, pan: number, to: AudioNode) {
    const c = this.c!, g = c.createGain(); g.gain.value = 0; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(level, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(to); } else g.connect(to);
    return g;
  }
  private tone(t: number, f: number, level: number, decay: number, o: { type?: OscillatorType; attack?: number; to?: number; bend?: number; pan?: number; dry?: boolean } = {}) {
    const c = this.c; if (!c || t < c.currentTime - 0.04) return;
    t = Math.max(t, c.currentTime); const w = c.createOscillator(), a = o.attack ?? 0.003; w.type = o.type ?? 'sine'; w.frequency.setValueAtTime(f, t);
    if (o.to) w.frequency.exponentialRampToValueAtTime(o.to, t + (o.bend ?? a + decay));
    w.connect(this.out(t, level, a, decay, o.pan ?? 0, o.dry ? this.room : this.bus)); w.start(t); w.stop(t + a + decay + 0.03);
  }
  private hiss(t: number, f: number, q: number, level: number, decay: number, o: { type?: BiquadFilterType; attack?: number; to?: number; pan?: number; dry?: boolean } = {}) {
    const c = this.c; if (!c || t < c.currentTime - 0.04) return;
    t = Math.max(t, c.currentTime); const s = c.createBufferSource(), b = c.createBiquadFilter(), a = o.attack ?? 0.002; s.buffer = this.noise; b.type = o.type ?? 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t);
    if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + a + decay);
    s.connect(b).connect(this.out(t, level, a, decay, o.pan ?? 0, o.dry ? this.room : this.bus)); s.start(t, Math.random() * 1.6); s.stop(t + a + decay + 0.03);
  }

  // ------------------------------------------------------------- the groove --
  /** Plan everything of these bars that is due soon. */
  plan(bars: (Bar | null)[], stops = Infinity) {
    if (!this.c || this.hush) return;
    const until = this.T + this.ahead, from = Math.max(this.done, this.T - 0.02);
    if (until <= from) return;
    for (const b of bars) if (b) for (let i = 0; i < b.beats * 2; i++) { const t = b.at + (i / 2) * b.beat; if (t > from && t <= until && t < stops) this.half(b, i, t); }
    this.done = until;
  }
  private half(b: Bar, i: number, time: number) {
    const t = this.at(time), on = i % 2 === 0, k = i / 2, dog = b.job ? b.n : b.next ? Math.max(0, b.n) : 0, L = this.layers, line = BASS[((b.job ? dog : 5) % CHORUS + CHORUS) % CHORUS];
    if (on) {
      this.bass(t, line[(b.job ? k : 4 + k) % 8], b.beat, k % 4 === 0 ? 1 : 0.86);
      // Dish towel on every beat, the lid on two and four.
      this.hiss(t, 2600, 0.6, 0.024, 0.07, { attack: 0.012, to: 1700 });
      if (k % 2 === 1) { this.hiss(t, 6800, 1.1, 0.030, 0.09, { type: 'highpass' }); this.tone(t, 1310, 0.007, 0.10, { type: 'triangle' }); this.hiss(t, 1100, 1.2, 0.034, 0.05); }
      if (L >= 2 && k % 2 === 1) this.clap(t);
      if (L >= 3 && k === 0) { this.tone(t, hz('F3'), 0.017, 0.26, { type: 'sawtooth', attack: 0.02, pan: -0.5 }); this.tone(t, hz('C4'), 0.013, 0.26, { type: 'sawtooth', attack: 0.02, pan: -0.5 }); }
      if (L >= 3) this.hiss(t, 1900, 5, 0.022, 0.04, { attack: 0.004, pan: 0.5 });
    } else {
      this.hiss(t, 5200, 0.8, 0.010, 0.035, { type: 'highpass' });
      if (L >= 1) this.hiss(t, 2300, 2.2, 0.046, 0.075, { attack: 0.018, to: 3900, pan: -0.3 }); // Vern scrapes the grill
    }
  }
  private bass(t: number, f: number, beat: number, v: number) {
    const l = Math.min(0.5, beat * 0.82);
    this.tone(t, f * 1.06, 0.105 * v, l, { to: f, bend: 0.03, attack: 0.006 }); this.tone(t, f * 2, 0.052 * v, l * 0.6, { type: 'triangle', attack: 0.004 }); this.tone(t, f * 3, 0.024 * v, l * 0.4, { type: 'triangle' }); // small loudspeakers carry only these
    this.hiss(t, 900, 1.4, 0.020 * v, 0.02); // the finger on the string
  }
  private clap(t: number) { for (let i = 0; i < 5; i++) this.hiss(t + Math.random() * 0.018, 1250 + Math.random() * 500, 1.3, 0.032, 0.055, { attack: 0.001, pan: (i - 2) * 0.3 }); }

  // ------------------------------------------------- what somebody does now --
  private get now() { return this.c ? this.c.currentTime : 0; }
  /** A knock of the tongs for tub `i` at a time of the game: the tune, on steel. Louder than the groove in its own octaves also on the beat, and 9 dB below what one plays oneself. The slap at the end. */
  knock(i: number, time: number, soft = 1) { if (!this.c) return; const t = this.at(time), f = TUNE[i] * 2; this.tone(t, f, 0.135 * soft, 0.085, { type: 'triangle', attack: 0.001, pan: 0.35 }); this.tone(t, f * 2.76, 0.042 * soft, 0.03, { attack: 0.001, pan: 0.35 }); this.hiss(t, 3200, 1.5, 0.14 * soft, 0.016, { attack: 0.001, pan: 0.35 }); }
  slap(time: number) { if (!this.c) return; const t = this.at(time); this.hiss(t, 700, 0.8, 0.16, 0.05, { attack: 0.001, pan: 0.35 }); this.tone(t, 180, 0.09, 0.09, { to: 110, pan: 0.35 }); this.hiss(t, 4200, 1.2, 0.04, 0.03, { attack: 0.001, pan: 0.35 }); }

  /** A mallet on a bar: the same for all toppings, so that it is a tune. */
  private bar(t: number, f: number, v: number, bright: number) { this.tone(t, f, 0.165 * v, 0.42, { attack: 0.002, dry: true }); this.tone(t, f * 3.93, 0.050 * v * bright, 0.07, { attack: 0.001, dry: true }); this.tone(t, f * 2, 0.034 * v * bright, 0.24, { dry: true }); }
  /** A topping lands. `off` is how far beside the middle, -1 to 1; `right` if it was ordered. Each has its own noise. */
  top(i: number, off: number, right: boolean) {
    if (!this.c) return;
    const t = this.now, d = { dry: true }, tight = Math.abs(off) < 0.32;
    if (right) this.bar(t, TUNE[i], 1, tight ? 1.25 : 0.7); else { const f = TUNE[i] * 0.955; this.tone(t, f, 0.11, 0.26, { type: 'sawtooth', to: f * 0.9, ...d }); this.tone(t, f * 0.53, 0.09, 0.22, { type: 'square', ...d }); }
    if (right && tight) this.tone(t + 0.012, TUNE[i] * 4, 0.012, 0.22, d);
    switch (i) {
      case 0: this.hiss(t, 900, 1.6, 0.16, 0.10, { attack: 0.012, to: 2900, ...d }); this.hiss(t + 0.05, 420, 2, 0.08, 0.06, d); break; // squirt
      case 1: this.tone(t, 520, 0.12, 0.06, { to: 170, ...d }); this.hiss(t, 620, 1.1, 0.13, 0.05, { to: 260, ...d }); break; // plop
      case 2: for (let k = 0; k < 6; k++) this.hiss(t + k * 0.013 + Math.random() * 0.006, 4200 + Math.random() * 2600, 1.6, 0.07 * (1 - k * 0.11), 0.018, { attack: 0.001, ...d }); break; // crunch
      case 3: this.tone(t, 150, 0.24, 0.11, { to: 72, ...d }); this.hiss(t, 480, 0.8, 0.17, 0.055, { to: 210, ...d }); break; // thump
      case 4: this.hiss(t, 2700, 2.4, 0.22, 0.020, { attack: 0.0008, ...d }); this.tone(t, 1900, 0.05, 0.02, { type: 'square', to: 900, ...d }); this.hiss(t + 0.02, 1300, 1.5, 0.08, 0.03, d); break; // snap
      case 5: for (const k of [0, 0.058]) { this.tone(t + k, 420, 0.12, 0.045, { to: 940, ...d }); this.hiss(t + k, 1700, 1.4, 0.06, 0.014, d); } break; // pop, pop
      default: for (const k of [0, 0.045, 0.092]) this.hiss(t + k, 7600, 0.9, 0.085, 0.026, { type: 'highpass', attack: 0.004, ...d }); // shake
    }
  }
  /** Beside every tub: it lands on the steel. */
  beside() { if (!this.c) return; const t = this.now; this.hiss(t, 620, 0.9, 0.34, 0.08, { to: 260, dry: true }); this.tone(t, 640, 0.045, 0.06, { type: 'triangle', dry: true }); }
  /** One that was ordered has gone by. */
  missed() { if (!this.c) return; const t = this.now; this.tone(t, 175, 0.17, 0.10, { type: 'triangle', to: 120, dry: true }); this.hiss(t, 420, 1, 0.16, 0.05, { dry: true }); }
  /** The paper closes on the eighth beat, with a bell if all is right. */
  wrap(time: number) { if (!this.c) return; const t = this.at(time); for (let k = 0; k < 9; k++) this.hiss(t + k * 0.017 + Math.random() * 0.012, 2600 + Math.random() * 3600, 1.8, 0.050 * (1 - k * 0.07), 0.022, { attack: 0.002 }); }
  bell() { if (!this.c) return; const t = this.now; for (const [f, v, l] of [[2093, 0.050, 0.75], [4186 * 1.004, 0.022, 0.4], [5587, 0.010, 0.2]]) this.tone(t, f, v, l, { attack: 0.001, dry: true }); }
  /** It comes back over the sill. */
  back() { if (!this.c) return; const t = this.now; this.hiss(t, 480, 0.8, 0.42, 0.07, { dry: true, to: 200 }); this.tone(t, 170, 0.20, 0.1, { to: 90, dry: true }); this.hiss(t + 0.05, 1900, 0.9, 0.05, 0.28, { attack: 0.05, to: 900, dry: true }); }
  /** The needle goes across the record, and everybody at the window has an opinion. */
  scratch() {
    if (!this.c) return; const t = this.now, c = this.c;
    this.hiss(t, 700, 3, 0.26, 0.11, { attack: 0.004, to: 3800, dry: true }); this.hiss(t + 0.11, 3400, 3, 0.22, 0.15, { attack: 0.004, to: 420, dry: true }); this.tone(t, 210, 0.07, 0.2, { type: 'sawtooth', to: 900, bend: 0.1, dry: true });
    for (let i = 0; i < 6; i++) {
      const o = c.createOscillator(), f = 135 + i * 27 + (i % 2) * 18, a = c.createBiquadFilter(), b = c.createBiquadFilter(), s = t + 0.34 + i * 0.025; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.12, s); o.frequency.linearRampToValueAtTime(f * 1.2, s + 0.25); o.frequency.exponentialRampToValueAtTime(f * 0.82, s + 1.35);
      a.type = b.type = 'bandpass'; a.frequency.value = 470; a.Q.value = 5; b.frequency.value = 820; b.Q.value = 6; const g = this.out(s, 0.10, 0.14, 1.2, (i - 2.5) * 0.3, this.room); o.connect(a).connect(g); o.connect(b).connect(g); o.start(s); o.stop(s + 1.5);
    }
  }
  /** The last note. */
  close() { if (!this.c) return; const t = this.now + 0.02; this.tone(t, hz('F2'), 0.13, 1.1, { dry: true }); this.tone(t, hz('F3'), 0.055, 0.7, { type: 'triangle', dry: true }); this.tone(t, hz('C4'), 0.035, 0.7, { type: 'triangle', dry: true }); this.hiss(t, 6000, 0.7, 0.06, 0.5, { type: 'highpass', dry: true }); }
}
