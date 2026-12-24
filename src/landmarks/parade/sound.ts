import type { Note, Voice } from './score';
import { VOICES } from './score';

/** The sound of the band. It takes any sound engine, so that the tests can listen to it without loudspeakers. Every voice of the piece has a way of its own to the ear: how loud, from which side, and how
 *  much the air in between takes away. */
interface Way { in: GainNode; air: BiquadFilterNode; pan: StereoPannerNode; k: number }
/** What the body of an instrument makes louder, whatever note it plays: frequency, sharpness, decibels. */
const BODY: Partial<Record<Voice, [number, number, number]>> = { trumpet: [1750, 0.8, 8], bone: [720, 0.8, 6], tuba: [290, 0.7, 7], piccolo: [2600, 0.6, 3] };
/** All of them together: a little louder than the songs of the game. */
const LOUD = 1.35;
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12), { min, max } = Math;
/** How loud each is at its loudest. */
const LEVEL: Record<Voice, number> = { snare: 0.27, bass: 0.27, cymbal: 0.14, tuba: 0.115, bone: 0.085, trumpet: 0.078, piccolo: 0.055 };

export class Sound {
  private ways: Record<Voice, Way>; private noise: AudioBuffer; private shake: OscillatorNode; private wet: BiquadFilterNode; private echo: GainNode; private all: GainNode;
  /** When the notes that sound now are over. */
  private ends: number[] = [];
  /** The most sounds at once so far. */
  most = 0;
  constructor(private c: BaseAudioContext, out: AudioNode, /** At most this many at once: phones have fewer. */ private room = 40) {
    this.all = c.createGain(); this.all.gain.value = LOUD; this.wet = c.createBiquadFilter(); this.wet.type = 'lowpass'; this.wet.frequency.value = 19000; this.wet.Q.value = 0.4;
    this.all.connect(this.wet).connect(out);
    // Under a bridge it comes back from the walls.
    const d = c.createDelay(0.4), back = c.createGain(), dull = c.createBiquadFilter(); this.echo = c.createGain(); this.echo.gain.value = 0; d.delayTime.value = 0.083; back.gain.value = 0.52; dull.type = 'lowpass'; dull.frequency.value = 2300;
    this.wet.connect(this.echo).connect(d).connect(dull).connect(back).connect(d); dull.connect(out);
    this.shake = c.createOscillator(); this.shake.frequency.value = 5.1; this.shake.start();
    this.ways = Object.fromEntries(VOICES.map((v) => { const g = c.createGain(), air = c.createBiquadFilter(), pan = c.createStereoPanner(); g.gain.value = 0; air.type = 'lowpass'; air.frequency.value = 18000; air.Q.value = 0.3; const q = BODY[v]; if (q) { const b = c.createBiquadFilter(); b.type = 'peaking'; [b.frequency.value, b.Q.value, b.gain.value] = q; g.connect(b).connect(air); } else g.connect(air); air.connect(pan).connect(this.all); return [v, { in: g, air, pan, k: 0 }]; })) as Record<Voice, Way>;
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const n = this.noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  }
  /** Where a voice comes from: how much of it arrives, 0 to 1, the side, -1 left to 1 right, and how far away it is. Every frame. */
  from(v: Voice, k: number, side: number, far: number) {
    const w = this.ways[v], t = this.c.currentTime; w.k = k; w.in.gain.setTargetAtTime(k, t, 0.09); w.pan.pan.setTargetAtTime(max(-0.8, min(0.8, side)), t, 0.09); w.air.frequency.setTargetAtTime(max(900, 18000 * Math.exp(-far / 38)), t, 0.12);
  }
  /** 0 in the open, 1 under a bridge; and 1 when they stand in water up to the instruments. */
  place(under: number, water: number) { const t = this.c.currentTime; this.echo.gain.setTargetAtTime(under * 0.34, t, 0.25); this.wet.frequency.setTargetAtTime(19000 * Math.exp(-3.9 * water), t, 0.2); }
  /** Quiet at once, such as before a teleport. */
  hush(t = 0.05) { const g = this.all.gain, n = this.c.currentTime; g.cancelScheduledValues(n); g.setTargetAtTime(0, n, t); }
  open() { const g = this.all.gain, n = this.c.currentTime; g.cancelScheduledValues(n); g.setTargetAtTime(LOUD, n, 0.03); }
  close() { this.hush(0.03); setTimeout(() => { try { this.shake.stop(); } catch { /* it had not begun */ } this.wet.disconnect(); this.echo.disconnect(); this.all.disconnect(); }, 400); }

  /** Sounds at a moment. */
  get now() { const t = this.c.currentTime; return this.ends.filter((e) => e > t).length; }
  private take(from: number, end: number, n: number) {
    const e = this.ends; let k = 0; for (let i = e.length - 1; i >= 0; i--) if (e[i] < this.c.currentTime) { e[i] = e[e.length - 1]; e.pop(); } else if (e[i] > from) k++;
    if (k + n > this.room) return false;
    for (let i = 0; i < n; i++) e.push(end); this.most = max(this.most, k + n); return true;
  }

  /** Play a note at a time of the sound engine. `long` is how many seconds a beat has. */
  play(v: Voice, n: Note, at: number, long: number) {
    const w = this.ways[v]; at = max(at, this.c.currentTime + 0.004);
    if (w.k < 0.004) return;
    if (v === 'snare') this.snare(w.in, n, at, long); else if (v === 'bass') this.boom(w.in, n.v, at); else if (v === 'cymbal') this.crash(w.in, n, at, long); else if (v === 'piccolo') this.pipe(w.in, n, at, long); else this.horn(v, w.in, n, at, long);
  }

  /** Brass: a string of buzzing waves behind a filter that opens as the note gets loud. */
  private horn(v: 'tuba' | 'bone' | 'trumpet', out: AudioNode, n: Note, at: number, long: number) {
    const { c } = this, f = hz(n.n), len = n.d * long, two = n.desk === 0, low = v === 'tuba', late = (low ? 0.012 : 0.006) + Math.random() * (n.desk ? 0.018 : 0.009), t = at + late;
    const stay = max(0.06, len * (n.d < 0.75 ? 0.72 : 0.9)), end = t + stay + (low ? 0.16 : 0.11); if (!this.take(t, end, two ? 2 : 1)) return;
    const g = c.createGain(), b = c.createBiquadFilter(), top = LEVEL[v] * n.v, bright = (low ? 12 : v === 'bone' ? 11 : 10.5) * (0.55 + 0.6 * n.v), rise = low ? 0.042 : n.d < 0.4 ? 0.02 : 0.03;
    g.gain.setValueAtTime(0, c.currentTime); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(top, t + rise); g.gain.setTargetAtTime(top * (n.d > 1 ? 0.78 : 0.7), t + rise, 0.09); g.gain.setTargetAtTime(0, t + stay, low ? 0.034 : 0.022);
    b.type = 'lowpass'; b.Q.value = 0.9; const F = b.frequency, cap = low ? 1900 : 9500; F.setValueAtTime(min(cap, f * 1.3), t); F.linearRampToValueAtTime(min(cap, f * bright), t + rise * 1.6); F.setTargetAtTime(min(cap, f * bright * 0.7), t + rise * 1.6, 0.11); F.setTargetAtTime(f * 1.4, t + stay, 0.04);
    let vib: GainNode | null = null;
    if (n.d * long > 0.62 && !low) { vib = c.createGain(); vib.gain.setValueAtTime(0, t); vib.gain.setValueAtTime(0, t + 0.24); vib.gain.linearRampToValueAtTime(v === 'bone' ? 11 : 15, t + 0.5); this.shake.connect(vib); }
    const last: OscillatorNode[] = [];
    for (let i = 0; i < (two ? 2 : 1); i++) {
      const o = c.createOscillator(); o.type = i && low ? 'sine' : 'sawtooth'; const off = (i ? 1 : -1) * (low ? 0 : 5) + (Math.random() - 0.5) * 7;
      o.frequency.setValueAtTime(f * (n.smear ? 0.76 : 0.982), t); if (n.smear) o.frequency.exponentialRampToValueAtTime(f, t + min(0.34, len * 0.55)); else o.frequency.setTargetAtTime(f, t, 0.014);
      o.detune.value = off; if (vib) vib.connect(o.detune); o.connect(b); o.start(t + (i && !low ? 0.007 : 0)); o.stop(end); last.push(o);
    }
    b.connect(g).connect(out); last[0].onended = () => { g.disconnect(); if (vib) { this.shake.disconnect(vib); vib.disconnect(); } };
  }
  private pipe(out: AudioNode, n: Note, at: number, long: number) {
    const { c } = this, f = hz(n.n), len = n.d * long, t = at + Math.random() * 0.008, stay = max(0.045, len * 0.82), end = t + stay + 0.08; if (!this.take(t, end, 2)) return;
    const g = c.createGain(), top = LEVEL.piccolo * n.v; g.gain.setValueAtTime(0, c.currentTime); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(top, t + 0.016); g.gain.setTargetAtTime(top * 0.8, t + 0.016, 0.06); g.gain.setTargetAtTime(0, t + stay, 0.015);
    const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.012, t); o.frequency.setTargetAtTime(f, t, 0.012); o.detune.value = (Math.random() - 0.5) * 9; o.connect(g); o.start(t); o.stop(end);
    const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = min(9000, f * 2); b.Q.value = 2; a.gain.value = 0.35; s.connect(b).connect(a).connect(g); s.start(t, Math.random()); s.stop(end);
    let vib: GainNode | null = null; if (len > 0.4) { vib = c.createGain(); vib.gain.setValueAtTime(0, t + 0.12); vib.gain.linearRampToValueAtTime(20, t + 0.35); this.shake.connect(vib).connect(o.detune); }
    g.connect(out); o.onended = () => { g.disconnect(); if (vib) { this.shake.disconnect(vib); vib.disconnect(); } };
  }
  private burst(out: AudioNode, t: number, level: number, fall: number, type: BiquadFilterType, f: number, q: number, rise = 0.0012) {
    const { c } = this, end = t + rise + fall * 6.5; if (!this.take(t, end, 1)) return;
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q;
    g.gain.setValueAtTime(0, c.currentTime); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + rise); g.gain.setTargetAtTime(0, t + rise, fall);
    s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 1.8); s.stop(end); s.onended = () => g.disconnect();
  }
  private thump(out: AudioNode, t: number, level: number, f: number, to: number, fall: number, type: OscillatorType = 'sine') {
    const { c } = this, end = t + fall * 6.5; if (!this.take(t, end, 1)) return; const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + fall * 2);
    g.gain.setValueAtTime(0, c.currentTime); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + 0.003); g.gain.setTargetAtTime(0, t + 0.003, fall); o.connect(g).connect(out); o.start(t); o.stop(end); o.onended = () => g.disconnect();
  }
  private snare(out: AudioNode, n: Note, at: number, long: number) {
    const L = LEVEL.snare * n.v, t = at + Math.random() * 0.004;
    if (n.n === 2) { this.thump(out, t, L * 0.8, 1350, 1150, 0.011, 'triangle'); this.burst(out, t, L * 0.4, 0.009, 'bandpass', 2700, 1.4); return; }
    if (n.n === 1) { for (let i = 0; i < 2; i++) this.burst(out, t + (i * long) / 8, L * (1 - 0.15 * i), 0.024, 'bandpass', 3100, 0.45); return; }
    this.burst(out, t, L, n.v > 0.5 ? 0.034 : 0.02, 'bandpass', 2600 + 500 * n.v, 0.42); if (n.v > 0.5) this.thump(out, t, L * 0.75, 270, 176, 0.026, 'triangle');
  }
  private boom(out: AudioNode, v: number, t: number) { const L = LEVEL.bass * v; this.thump(out, t, L, 104, 51, 0.085); this.burst(out, t, L * 0.3, 0.012, 'lowpass', 700, 0.5); }
  private crash(out: AudioNode, n: Note, t: number, long: number) { const L = LEVEL.cymbal * n.v, fall = n.d > 1 ? 0.34 : 0.085; void long; this.burst(out, t, L, fall, 'highpass', 5200, 0.4, 0.003); this.burst(out, t, L * 0.8, fall * 0.6, 'bandpass', 3600, 1.1, 0.002); }
}
