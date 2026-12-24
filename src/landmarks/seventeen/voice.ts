import { audio } from '../../core/audio';

/** The one thing a sea lion has to say. A bark first: a throat that opens and rasps. A note second: the pitch is exact, and it stays. */

const HZ = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
/** Two resonances of a big mouth on a short neck: closed at first, then "or", then shut again on the k. */
const LOW: [number, number] = [430, 690], HIGH: [number, number] = [1080, 1560];
let grit: AudioBuffer | null = null, of: unknown = null;

export interface Bark { /** Seconds the note is held. */ long?: number; /** From now. */ at?: number; /** Size of the animal: a small one has a brighter mouth. */ size?: number; /** Less throat, for a choir. */ clean?: number; /** Metres of open air and water in between: dull, with a tail. */ far?: number; /** -1 left to 1 right. */ side?: number }

/** `midi` 60 is C4. `L` is loudness as for `audio.play`, scaled by distance already. */
export function ork(midi: number, L: number, { long = 0.26, at = 0, size = 0.85, clean = 0, far = 0, side = 0 }: Bark = {}) {
  const d = audio.on && L > 0.003 ? audio.desk : null; if (!d) return;
  const { c, out } = d, t = c.currentTime + at + 0.01, f = HZ(midi), T = 0.05 + long, k = 0.85 / size, end = t + T + 0.12;
  if (of !== c) { of = c; grit = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = grit.getChannelData(0); for (let i = 0, b = 0; i < a.length; i++) a[i] = b = b * 0.4 + (Math.random() * 2 - 1) * 0.6; }
  // The throat: two saws a hair apart, one an octave down for the chest, all of them sliding up into the note.
  const throat = c.createGain(), stop: AudioScheduledSourceNode[] = [];
  for (const [mul, level, det] of [[1, 0.5, -5], [1, 0.42, 6], [0.5, 0.26 * (1 - clean * 0.5), 0]] as const) {
    const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.detune.value = det; g.gain.value = level;
    o.frequency.setValueAtTime(f * mul * 0.78, t); o.frequency.exponentialRampToValueAtTime(f * mul, t + 0.045); o.frequency.setValueAtTime(f * mul, t + T - 0.03); o.frequency.exponentialRampToValueAtTime(f * mul * 0.86, end);
    o.connect(g).connect(throat); o.start(t); o.stop(end + 0.05); stop.push(o);
  }
  // Rasp: the loudness flutters some seventy times a second, and breath comes with it.
  const rasp = c.createGain(), lfo = c.createOscillator(), depth = c.createGain(), hoarse = 0.36 * (1 - 0.75 * clean); lfo.type = 'triangle'; lfo.frequency.value = 58 + f * 0.04; depth.gain.setValueAtTime(hoarse, t); depth.gain.linearRampToValueAtTime(hoarse * 0.45, t + T); rasp.gain.value = 1 - hoarse; lfo.connect(depth).connect(rasp.gain); lfo.start(t); lfo.stop(end + 0.05);
  const air = c.createBufferSource(), ag = c.createGain(); air.buffer = grit; air.loop = true; ag.gain.setValueAtTime(0.5 * (1 - 0.6 * clean), t); ag.gain.exponentialRampToValueAtTime(0.07, t + 0.12); air.connect(ag).connect(rasp); air.start(t, Math.random() * 0.8); air.stop(end + 0.05);
  throat.connect(rasp);
  const env = c.createGain(); env.gain.value = 0; env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + 0.022); env.gain.setTargetAtTime(0.74, t + 0.03, 0.06); env.gain.setTargetAtTime(0, t + T, 0.028);
  // The mouth.
  const mix = c.createGain(); mix.gain.value = 0.42 * L;
  for (const [[a, b], q, level] of [[LOW, 3.2, 1.5], [HIGH, 5, 1.0]] as const) { const m = c.createBiquadFilter(), g = c.createGain(); m.type = 'bandpass'; m.Q.value = q; m.frequency.setValueAtTime(a * k, t); m.frequency.exponentialRampToValueAtTime(b * k, t + 0.07); m.frequency.setValueAtTime(b * k, t + T - 0.04); m.frequency.exponentialRampToValueAtTime(a * k, end); g.gain.value = level; rasp.connect(m).connect(g).connect(env); }
  const body = c.createBiquadFilter(), bg = c.createGain(); body.type = 'lowpass'; body.frequency.value = f * 1.7; bg.gain.value = 0.34; rasp.connect(body).connect(bg).connect(env); // the note itself, for small loudspeakers
  let tail: AudioNode = env;
  if (far) { const dull = c.createBiquadFilter(); dull.type = 'lowpass'; dull.frequency.value = Math.max(700, 2600 - far * 2.6); env.connect(dull); tail = dull; const echo = c.createDelay(1), back = c.createGain(); echo.delayTime.value = 0.34; back.gain.value = 0.22; dull.connect(echo).connect(back).connect(mix); }
  tail.connect(mix); let last: AudioNode = mix; if (side) { const p = c.createStereoPanner(); p.pan.value = side; mix.connect(p); last = p; } last.connect(out);
  stop[0].onended = () => { setTimeout(() => { last.disconnect(); mix.disconnect(); }, far ? 900 : 60); };
}

/** Asleep: in on the note, out on the note, and a whistle in between. */
export function snore(midi: number, L: number) {
  const f = HZ(midi) / 2;
  audio.tone(f, 0.075 * L, 0.9, 'sawtooth', 0, 0.35, f * 1.02, [520, 1.6]); audio.hiss(620, 1.2, 0.16 * L, 0.8, 0, 0.4, 'bandpass', 900);
  audio.tone(f * 2, 0.022 * L, 0.7, 'sine', 1.35, 0.2, f * 1.96); audio.hiss(900, 0.8, 0.1 * L, 0.9, 1.3, 0.15, 'bandpass', 420);
}
