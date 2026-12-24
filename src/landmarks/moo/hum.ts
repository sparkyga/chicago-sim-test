import { audio } from '../../core/audio';
import { line, pitch, type Notes } from '../shows/kit';

/** Four of them hum. A slow song in three, written for this barn: the cow holds the ground, the pony walks above her, the goat has the tune and the pig answers. */
const TUNE = 'D4:2 G4:1 | B4:2 A4:1 | G4:2 E4:1 | D4:3 | E4:2 G4:1 | B4:1 C5:1 B4:1 | A4:3 | A4:2 .:1 | B4:2 C5:1 | D5:2 B4:1 | C5:1 B4:1 G4:1 | E4:3 | D4:2 G4:1 | A4:2 F#4:1 | G4:3 | G4:2 .:1';
const ANSWER = 'B3:3 | D4:3 | C4:3 | B3:2 A3:1 | C4:3 | D4:2 E4:1 | E4:3 | D4:2 .:1 | G4:3 | G4:3 | E4:3 | C4:2 B3:1 | B3:3 | C4:3 | B3:3 | B3:2 .:1';
const TENOR = 'G3:3 | G3:2 F#3:1 | E3:3 | G3:3 | G3:3 | G3:3 | C#4:3 | C4:2 .:1 | D4:3 | D4:2 G3:1 | G3:3 | G3:3 | G3:3 | F#3:3 | D3:2 E3:1 | D3:2 .:1';
const GROUND = 'G2:3 | G2:3 | C3:3 | G2:3 | C3:3 | G2:3 | A2:3 | D3:2 .:1 | G2:3 | B2:3 | C3:3 | C3:3 | D3:3 | D2:3 | G2:3 | G2:2 .:1';
const BPM = 73;
/** Seconds it lasts. */
export const LENGTH = (48 * 60) / BPM;
const PARTS: { notes: Notes; pan: number; loud: number; open: number; late: number; drift: number }[] = [
  { notes: line(TUNE, 0, 1), pan: -0.2, loud: 0.030, open: 900, late: 0.02, drift: 4 },
  { notes: line(ANSWER, 0, 1), pan: 0.18, loud: 0.022, open: 760, late: 0.06, drift: -7 },
  { notes: line(TENOR, 0, 1), pan: -0.55, loud: 0.026, open: 560, late: 0.03, drift: 2 },
  { notes: line(GROUND, 0, 1), pan: 0.55, loud: 0.050, open: 380, late: 0.09, drift: -3 },
];

/** Begins now; gives a way to make them stop. One string for each of them, so that a note slides into the next as it does in a throat. */
export function hum(level: number): () => void {
  const d = audio.on ? audio.desk : null; if (!d) return () => {};
  const { c, out } = d, t0 = c.currentTime + 0.05, all = c.createGain(), b = 60 / BPM, wave = c.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, 0.42, 0.24, 0.12, 0.07, 0.03, 0.02]));
  all.gain.value = level; all.connect(out); let last: OscillatorNode | null = null;
  PARTS.forEach((p, k) => {
    const o = c.createOscillator(), env = c.createGain(), mouth = c.createBiquadFilter(), lfo = c.createOscillator(), depth = c.createGain(), side = c.createStereoPanner?.();
    o.setPeriodicWave(wave); o.detune.value = p.drift; env.gain.value = 0; mouth.type = 'lowpass'; mouth.frequency.value = p.open; mouth.Q.value = 0.7; lfo.frequency.value = 4.3 + k * 0.37; depth.gain.value = 5 + k; lfo.connect(depth).connect(o.detune);
    const notes = p.notes; let end = 0;
    notes.forEach(([at, n, long], i) => {
      const t = t0 + at * b + p.late, l = long * b, breath = (Math.floor(at / 12) !== Math.floor((notes[i - 1]?.[0] ?? -1) / 12)); // they breathe every four bars
      if (i) o.frequency.setTargetAtTime(pitch(n), t, 0.045); else o.frequency.setValueAtTime(pitch(n), t0);
      env.gain.setTargetAtTime(p.loud * (0.82 + 0.18 * Math.sin(at * 0.4)), t, breath ? 0.16 : 0.07); const next = notes[i + 1], stop = !next || Math.floor(next[0] / 12) !== Math.floor(at / 12); env.gain.setTargetAtTime(stop ? 0 : p.loud * 0.62, t + l * (stop ? 0.80 : 0.72), stop ? 0.12 : 0.10); end = t + l;
    });
    o.connect(env).connect(mouth); if (side) { side.pan.value = p.pan; mouth.connect(side).connect(all); } else mouth.connect(all);
    o.start(t0); lfo.start(t0); o.stop(end + 0.8); lfo.stop(end + 0.8); last = o;
  });
  last!.onended = () => all.disconnect();
  return () => all.gain.setTargetAtTime(0, c.currentTime, 0.05);
}
