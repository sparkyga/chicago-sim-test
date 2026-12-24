/** All sounds are synthesised here; only the songs are files, see core/music.ts. Nothing plays
 *  until the first click, which browsers require anyway. */
type Loop = { set: (level: number, pitch: number) => void; stop: () => void; /** Frames since somebody last set it, and the pitch it had. */ idle: number; pitch: number };

/** Loops that belong to what the player rides. */
const OWN = new Set(['engine', 'motor', 'jet', 'rotor', 'hover', 'prop', 'skid']);
class Audio {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private noise!: AudioBuffer;
  private vol = 0.6;
  private loops = new Map<string, Loop>();
  /** Runs once, inside the first click, with the fresh sound engine. */
  readonly onStart: ((c: AudioContext) => void)[] = [];
  /** Runs with the name of every one-shot sound that can be heard. */
  readonly onPlay: ((name: string) => void)[] = [];
  /** There is a sound engine, whether or not the menu hushes it. */
  get ready() { return !!this.ctx; }
  private ownUntil = 0;
  /** A place is playing music of its own. Call it every frame while that can be heard: the soundtrack gives way until two seconds after the last call. */
  own() { this.ownUntil = performance.now() + 2000; }
  get owned() { return performance.now() < this.ownUntil; }

  /** Call from a click. */
  start() {
    if (this.ctx) { this.wake(); return; }
    if (typeof AudioContext === 'undefined') return;
    const c = (this.ctx = new AudioContext());
    // A phone call or another app takes the sound away, and some phones give it back only after the next touch.
    for (const t of ['pointerup', 'touchend', 'keydown'] as const) addEventListener(t, () => { if (c.state !== 'running' && !document.hidden) this.wake(); }, { capture: true, passive: true });
    const squash = c.createDynamicsCompressor();
    this.out = c.createGain();
    this.out.gain.value = this.vol;
    this.out.connect(squash).connect(c.destination);
    this.noise = c.createBuffer(1, c.sampleRate * 9, c.sampleRate); // long enough that nobody hears it repeat
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const f of this.onStart) f(c);
  }

  set volume(v: number) { this.vol = v; if (this.ctx && !this.hushed) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); }
  get volume() { return this.vol; }
  private ear: [number, number] = [0, 0];
  /** Where the player stands. Set once per frame. */
  listen(x: number, z: number) { this.ear = [x, z]; }
  /** Loudness 0..1 of something at a place that can be heard `range` metres away. */
  near(x: number, z: number, range: number) { const d = Math.hypot(x - this.ear[0], z - this.ear[1]); return d >= range ? 0 : (1 - d / range) ** 2; }
  /** Silence everything while paused. */
  private hushed = false;
  /** Everything that lasts falls silent but the engine under the player, and single sounds go on: the world stands still (`g.hold`). */
  private stood: GainNode | null = null; private held = false;
  hold(on: boolean) { this.held = on; if (this.stood && this.ctx) { const g = this.stood.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(on ? 0 : 1, t, on ? 0.035 : 0.12); } }
  hush(on: boolean) { this.hushed = on; if (this.ctx) this.out.gain.setTargetAtTime(on ? 0 : this.vol, this.ctx.currentTime, 0.08); }
  /** Stop the sound engine while the page is out of sight, such as a locked phone. */
  sleep(on: boolean) { if (!on) this.wake(); else void this.ctx?.suspend().catch(() => {}); }
  private wake() { void this.ctx?.resume().catch(() => {}); } // refused until the next touch

  /** The browser has not allowed any sound yet. */
  get waits() { return this.ctx?.state === 'suspended' && !document.hidden; }
  /** Is anybody listening? */
  get on() { return !!this.ctx && !this.hushed && this.vol > 0; }
  /** The sound engine and the way to the loudspeaker, for whoever builds a longer sound of their own; null before the first click. */
  get desk() { return this.ctx ? { c: this.ctx, out: this.out as AudioNode } : null; }
  /** Side of the next notes, -1 left to 1 right. Set it back to 0 afterwards. */
  pan = 0;

  private env(level: number, attack: number, decay: number, at = 0) {
    const c = this.ctx!, g = c.createGain(), t = c.currentTime + at;
    g.gain.value = 0; // it is 1 until the first event, and noise that begins a sample earlier would click
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    if (this.pan) { const s = c.createStereoPanner(); s.pan.value = this.pan; g.connect(s).connect(this.out); } else g.connect(this.out);
    return g;
  }

  /** One note, for places that bring their own sounds: frequency, loudness, length in seconds, wave shape, start, attack, end frequency; and the only band of it that gets through (frequency, sharpness), as from a small radio. */
  tone(f: number, level: number, decay: number, type: OscillatorType = 'sine', at = 0, attack = 0.005, to = f, band?: readonly [number, number]) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator(), t = this.ctx.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + attack + decay);
    if (band) { const b = this.ctx.createBiquadFilter(); b.type = 'bandpass'; [b.frequency.value, b.Q.value] = band; o.connect(b).connect(this.env(level, attack, decay, at)); } else o.connect(this.env(level, attack, decay, at));
    o.start(t);
    o.stop(t + attack + decay + 0.05);
  }

  /** Filtered noise: centre frequency, sharpness, loudness, length, start, attack, filter, end frequency. */
  hiss(f: number, q: number, level: number, decay: number, at = 0, attack = 0.005, type: BiquadFilterType = 'bandpass', to = f) {
    if (!this.ctx) return;
    const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), t = c.currentTime + at;
    s.buffer = this.noise;
    b.type = type; b.Q.value = q;
    b.frequency.setValueAtTime(f, t);
    if (to !== f) b.frequency.exponentialRampToValueAtTime(to, t + attack + decay);
    s.connect(b).connect(this.env(level, attack, decay, at));
    s.start(t, Math.random());
    s.stop(t + attack + decay + 0.05);
  }

  /** One-shot sounds by name. */
  play(name: string, level = 1) {
    if (!this.ctx || level <= 0.003) return;
    const L = level;
    if (L > 0.15 && !this.hushed) for (const f of this.onPlay) f(name);
    switch (name) {
      case 'step': this.hiss(200 + Math.random() * 60, 0.7, 1.0 * L, 0.07, 0, 0.003, 'lowpass'); this.hiss(1500 + Math.random() * 600, 0.8, 0.2 * L, 0.045, 0.012); break; // heel, then sole
      case 'step-soft': this.hiss(650 + Math.random() * 350, 0.5, 0.22 * L, 0.11, 0, 0.02); break;
      case 'step-snow': this.hiss(200, 0.7, 0.45 * L, 0.05, 0, 0.004, 'lowpass'); this.hiss(1300 + Math.random() * 300, 1.3, 0.34 * L, 0.06, 0, 0.012, 'bandpass', 750); this.hiss(2700, 0.8, 0.14 * L, 0.05, 0.045, 0.012); break;
      case 'step-sand': this.hiss(950 + Math.random() * 200, 0.6, 0.26 * L, 0.12, 0, 0.018, 'bandpass', 480); this.hiss(3300, 0.5, 0.08 * L, 0.1, 0.03, 0.02); break;
      case 'step-gravel': this.hiss(230, 0.7, 0.5 * L, 0.05, 0, 0.003, 'lowpass'); for (const t of [0, 0.022, 0.05]) this.hiss(2100 + Math.random() * 1600, 1.6, 0.13 * L, 0.03, t + Math.random() * 0.01); break;
      case 'step-wood': this.tone(128 + Math.random() * 26, 0.17 * L, 0.08, 'sine', 0, 0.002, 96); this.hiss(430, 1.1, 0.5 * L, 0.045, 0, 0.003, 'lowpass'); this.hiss(1700, 1, 0.08 * L, 0.03, 0.012); break;
      case 'step-water': this.hiss(650 + Math.random() * 200, 0.7, 0.42 * L, 0.14, 0, 0.012, 'bandpass', 1700); this.hiss(3100, 0.6, 0.17 * L, 0.2, 0.05, 0.03); break;
      case 'step-metal': this.tone(310 + Math.random() * 60, 0.05 * L, 0.12, 'triangle'); this.hiss(1800, 2, 0.05 * L, 0.05); break;
      case 'step-ice': this.hiss(2300 + Math.random() * 900, 0.9, 0.16 * L, 0.07, 0.01, 0.012, 'bandpass', 1300); this.hiss(240, 0.8, 0.5 * L, 0.06, 0, 0.003, 'lowpass'); if (Math.random() < 0.1) this.tone(900 + Math.random() * 500, 0.03 * L, 0.12, 'sine', 0.05, 0.004, 420); break; // a crust that gives, and now and then the ice answers
      case 'land': this.hiss(180, 0.8, 0.35 * L, 0.14); break;
      case 'bell': for (const at of [0, 0.16]) { this.tone(2350, 0.16 * L, 0.7, 'sine', at); this.tone(3710, 0.08 * L, 0.45, 'sine', at); } break;
      case 'beep': this.tone(880, 0.10 * L, 0.12, 'square'); this.tone(880, 0.10 * L, 0.12, 'square', 0.18); break;
      case 'horn': for (const f of [392, 494]) this.tone(f, 0.10 * L, 0.45, 'sawtooth', 0, 0.02); break;
      case 'bus-horn': for (const f of [233, 294]) this.tone(f, 0.13 * L, 0.7, 'sawtooth', 0, 0.02); break;
      case 'boat-horn': this.tone(146, 0.22 * L, 1.1, 'sawtooth', 0, 0.06); break;
      case 'honk': this.tone(420, 0.2 * L, 0.18, 'sawtooth', 0, 0.02, 300); this.tone(440, 0.2 * L, 0.2, 'sawtooth', 0.25, 0.02, 290); break;
      case 'train-horn': for (const f of [311, 370, 466]) this.tone(f, 0.07 * L, 0.9, 'sawtooth', 0, 0.04); break;
      case 'chime': this.tone(784, 0.14 * L, 0.6, 'sine'); this.tone(587, 0.14 * L, 0.9, 'sine', 0.42); break; // doors closing
      case 'bleat': for (let i = 0; i < 7; i++) this.tone(430 + (i % 2) * 50 - i * 9, 0.11 * L, 0.09, 'sawtooth', i * 0.075, 0.01); break;
      case 'jingle': [659, 784, 659, 523, 587, 659].forEach((f, i) => this.tone(f, 0.09 * L, 0.2, 'triangle', i * 0.13)); break;
      case 'splash': this.hiss(1400, 0.4, 0.4 * L, 0.55, 0, 0.01, 'bandpass', 400); break;
      case 'bump': this.hiss(140, 0.7, 0.5 * L, 0.2); this.tone(90, 0.2 * L, 0.15, 'sine', 0, 0.003, 50); break;
      case 'mount': this.hiss(700, 1.4, 0.10 * L, 0.08); break;
      case 'door': this.tone(96, 0.3 * L, 0.11, 'sine', 0, 0.002, 58); this.hiss(420, 0.9, 0.4 * L, 0.05, 0, 0.002, 'lowpass'); this.hiss(1900, 2, 0.05 * L, 0.03, 0.018); break; // of a car, falling shut
      case 'pop': this.tone(340, 0.13 * L, 0.10, 'sine', 0, 0.004, 760); break;
      case 'poof': this.hiss(700, 0.5, 0.12 * L, 0.25, 0, 0.01, 'lowpass', 200); break;
      case 'nope': this.tone(196, 0.09 * L, 0.12, 'square'); this.tone(165, 0.09 * L, 0.18, 'square', 0.11); break;
      case 'shutter': this.hiss(3200, 1.4, 0.16 * L, 0.03); this.hiss(2100, 1.4, 0.14 * L, 0.05, 0.07); break;
      case 'click': this.tone(1300, 0.04 * L, 0.03, 'square'); break;
      case 'found': [523, 659, 784].forEach((f, i) => this.tone(f, 0.11 * L, 0.5, 'triangle', i * 0.09)); break;
      case 'level': [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.11 * L, 0.6, 'triangle', i * 0.1)); break;
      case 'dig': this.hiss(1100, 0.6, 0.22 * L, 0.16, 0, 0.03); break;
      case 'key': [1319, 1760, 2637].forEach((f, i) => this.tone(f, 0.09 * L, 0.5, 'sine', i * 0.07)); break;
      case 'creak': this.tone(180, 0.10 * L, 0.7, 'sawtooth', 0, 0.05, 320); break;
      case 'fanfare': [[392, 0], [523, 0.16], [659, 0.32], [784, 0.48], [659, 0.68], [1047, 0.84]].forEach(([f, t]) => { this.tone(f, 0.13 * L, 0.55, 'triangle', t); this.tone(f / 2, 0.08 * L, 0.55, 'sawtooth', t); }); break;
      case 'crack': this.hiss(1900, 1.2, 0.7 * L, 0.07, 0, 0.001); this.tone(720, 0.3 * L, 0.06, 'triangle', 0, 0.001, 420); break; // bat on ball
      case 'cheer': this.hiss(1000, 0.5, 0.4 * L, 2.6, 0, 0.35); this.hiss(1700, 0.8, 0.2 * L, 2.0, 0.1, 0.4); break;
      case 'aww': this.hiss(500, 0.7, 0.25 * L, 1.2, 0, 0.25, 'bandpass', 300); break;
      case 'clap': this.hiss(1500 + Math.random() * 500, 1.1, 0.34 * L, 0.05, 0, 0.001); break;
      case 'thunder': this.hiss(120, 0.5, 0.8 * L, 3.2, 0, 0.08, 'lowpass', 45); break;
      case 'ching': this.tone(1568, 0.10 * L, 0.5); this.tone(2093, 0.10 * L, 0.8, 'sine', 0.08); break;
      case 'roar': this.tone(95, 0.35 * L, 1.1, 'sawtooth', 0, 0.12, 62); this.hiss(240, 0.6, 0.35 * L, 1.1, 0, 0.12); break;
      case 'organ': [[523, 0], [659, 0.14], [784, 0.28], [1047, 0.42], [784, 0.7], [1047, 0.84]].forEach(([f, t]) => { this.tone(f, 0.08 * L, 0.3, 'square', t, 0.01); this.tone(f * 2, 0.04 * L, 0.3, 'sine', t); }); break;
    }
  }

  /** Continuous sound, adjusted every frame. Level 0 fades it out. */
  loop(name: 'engine' | 'motor' | 'jet' | 'rotor' | 'hover' | 'water' | 'wind' | 'rain' | 'train' | 'crowd' | 'surf' | 'hum' | 'drag' | 'line' | 'city' | 'breeze' | 'crickets' | 'cicadas' | 'prop' | 'skid', level: number, pitch = 1) {
    const l = this.loops.get(name);
    if (!this.ctx) return;
    if (l) { l.idle = 0; l.set(level, (l.pitch = pitch)); } else if (level > 0.001) { const n = this.make(name); this.loops.set(name, n); n.set(level, pitch); }
  }
  /** Once per frame. A continuous sound that nobody looks after any more fades out: its place is gone, or the world stands still behind the
   *  veil of a teleport, and the helicopter would be heard until the new place has loaded. */
  beat() { for (const l of this.loops.values()) if (++l.idle > 15) l.set(0, l.pitch); }

  private make(name: string): Loop {
    const c = this.ctx!, g = c.createGain();
    g.gain.value = 0;
    if (this.stood?.context !== c) { this.stood = c.createGain(); this.stood.gain.value = this.held ? 0 : 1; this.stood.connect(this.out); }
    g.connect(OWN.has(name) ? this.out : this.stood);
    const oscs: [OscillatorNode, number][] = [], filters: [BiquadFilterNode, number][] = [], srcs: AudioScheduledSourceNode[] = [];
    const osc = (f: number, type: OscillatorType, lv: number, lp = 0) => {
      const o = c.createOscillator(), a = c.createGain();
      o.type = type; o.frequency.value = f; a.gain.value = lv;
      if (lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = lp; filters.push([b, lp]); o.connect(b).connect(a).connect(g); } else o.connect(a).connect(g);
      o.start(); oscs.push([o, f]); srcs.push(o);
    };
    const air = (f: number, q: number, lv: number, type: BiquadFilterType = 'bandpass', chop = 0) => {
      const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain();
      s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = lv;
      if (chop) { const o = c.createOscillator(), d = c.createGain(); o.frequency.value = chop; d.gain.value = lv * 0.9; o.connect(d).connect(a.gain); o.start(); oscs.push([o, chop]); srcs.push(o); }
      s.connect(b).connect(a).connect(g); s.start(0, Math.random() * 8); filters.push([b, f]); srcs.push(s);
    };
    /** A note that flutters: `fast` beats a second, in bursts that come `slow` times a second. */
    const chirr = (f: number, lv: number, fast: number, slow: number) => {
      const o = c.createOscillator(), a = c.createGain(), b = c.createGain();
      o.frequency.value = f; a.gain.value = 0.5; b.gain.value = 0.5 * lv;
      for (const [hz, to, d] of [[fast, a.gain, 0.5], [slow, b.gain, 0.5 * lv]] as const) { const l = c.createOscillator(), v = c.createGain(); l.frequency.value = hz; v.gain.value = d; l.connect(v).connect(to); l.start(); srcs.push(l); }
      o.connect(a).connect(b).connect(g); o.start(); srcs.push(o);
    };
    switch (name) {
      case 'drag': osc(610, 'triangle', 0.10); osc(1220, 'sawtooth', 0.035, 2600); air(2400, 5, 0.5, 'bandpass', 46); break; // line that a fish pulls off a reel
      case 'line': osc(196, 'triangle', 0.10); osc(293.5, 'sine', 0.05); air(900, 9, 0.22); break; // and one that is about to have enough
      case 'engine': osc(46, 'sawtooth', 0.32, 380); osc(69, 'square', 0.12, 300); break;
      case 'motor': osc(120, 'triangle', 0.16); osc(241, 'sine', 0.06); break;
      case 'jet': air(420, 0.5, 0.75); air(1500, 0.7, 0.28); break;
      case 'rotor': air(170, 0.7, 0.8, 'bandpass', 11); osc(68, 'sawtooth', 0.10, 220); break;
      case 'prop': osc(74, 'sawtooth', 0.3, 520); osc(37, 'square', 0.16, 260); osc(111.6, 'triangle', 0.12); air(240, 0.8, 0.42, 'bandpass', 37); break;
      case 'hover': air(260, 0.7, 0.6, 'bandpass', 23); osc(92, 'sawtooth', 0.12, 260); break;
      case 'water': air(900, 0.5, 0.4); break;
      case 'skid': osc(705, 'sawtooth', 0.10, 1500); osc(738, 'sawtooth', 0.08, 1500); air(1650, 2.4, 0.9); break; // rubber on the street
      case 'wind': air(380, 0.8, 0.6); break;
      case 'rain': air(2600, 0.4, 0.3, 'highpass'); air(800, 0.5, 0.16); break;
      case 'train': air(210, 0.6, 0.7, 'bandpass', 4.6); osc(58, 'sawtooth', 0.12, 200); break;
      case 'crowd': air(620, 0.5, 0.42); air(1200, 0.8, 0.16, 'bandpass', 0.5); break;
      case 'surf': air(520, 0.4, 0.42, 'lowpass', 0.13); air(900, 0.5, 0.12, 'bandpass', 0.09); break;
      case 'city': air(150, 0.4, 0.8, 'lowpass'); air(330, 0.7, 0.16); air(620, 0.8, 0.05, 'bandpass', 0.06); break;
      case 'breeze': air(430, 0.6, 0.4, 'bandpass', 0.11); air(2400, 0.5, 0.05, 'bandpass', 0.17); break;
      case 'crickets': chirr(4350, 0.5, 19, 1.15); chirr(4620, 0.35, 17, 0.83); chirr(4120, 0.25, 21, 0.61); break;
      case 'cicadas': air(5200, 5, 1.1, 'bandpass', 47); air(6300, 6, 0.6, 'bandpass', 0.08); break;
      default: osc(110, 'sine', 0.12); osc(165, 'sine', 0.06);
    }
    let quiet = 0;
    const loop: Loop = {
      idle: 0, pitch: 1,
      set: (level, pitch) => {
        const t = c.currentTime;
        g.gain.setTargetAtTime(level, t, 0.09);
        for (const [o, f] of oscs) o.frequency.setTargetAtTime(f * pitch, t, 0.07);
        for (const [b, f] of filters) b.frequency.setTargetAtTime(f * (0.5 + 0.5 * pitch), t, 0.07);
        if (level > 0.001) quiet = 0; else if (++quiet > 90) loop.stop();
      },
      stop: () => { for (const s of srcs) s.stop(); g.disconnect(); this.loops.delete(name); },
    };
    return loop;
  }
}

export const audio = new Audio();
