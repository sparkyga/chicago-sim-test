import { audio } from '../../core/audio';
import { murmur } from '../../core/murmur';
import { VOICES } from '../zoo/voices';
import type { Noise } from './talk';

/** Noises of a barn in which nothing happens. */
export function noise(n: Noise) {
  const t = audio.tone.bind(audio), h = audio.hiss.bind(audio);
  switch (n) {
    case 'straw': for (let i = 0; i < 9; i++) h(3200 + (i * 731) % 2400, 1.1, 0.035 + 0.02 * ((i * 5) % 3), 0.05 + 0.03 * (i % 3), i * 0.085 + (i % 2) * 0.03, 0.01); break;
    case 'card': h(4200, 0.8, 0.10, 0.045, 0, 0.002); h(1300, 1.2, 0.09, 0.05, 0.05, 0.001); break;
    case 'chew': for (let i = 0; i < 6; i++) { h(1500 + (i % 2) * 500, 1.0, 0.075, 0.07, i * 0.24, 0.012); t(150, 0.02, 0.05, 'triangle', i * 0.24 + 0.07); } break;
    case 'gulp': t(210, 0.09, 0.14, 'sine', 0, 0.02, 95); t(120, 0.05, 0.08, 'sine', 0.13, 0.01, 180); break;
    case 'paper': for (const [at, f] of [[0, 2600], [0.09, 3400], [0.2, 2100], [0.42, 3000]]) h(f, 0.6, 0.085, 0.13, at, 0.03); break;
    case 'hooves': for (const [at, f] of [[0, 150], [0.55, 138], [1.2, 122], [1.55, 118]]) { t(f, 0.20, 0.10, 'triangle', at, 0.002, f * 0.6); h(480, 0.9, 0.16, 0.05, at, 0.001); } break;
    case 'creak': t(310, 0.030, 0.7, 'sawtooth', 1.9, 0.2, 235); t(470, 0.014, 0.6, 'sawtooth', 2.0, 0.2, 360); break;
    case 'ring': for (const at of [0, 1.05]) for (let i = 0; i < 14; i++) { t(1180, 0.030, 0.06, 'triangle', at + i * 0.045, 0.002); t(1490, 0.024, 0.06, 'triangle', at + i * 0.045 + 0.022, 0.002); } break;
    case 'pick': h(1900, 1.4, 0.10, 0.03, 0, 0.001); t(620, 0.05, 0.06, 'triangle', 0, 0.001, 420); t(1180, 0.02, 0.35, 'sine', 0.01); break;
    case 'door': h(300, 0.7, 0.14, 1.3, 0, 0.25, 'bandpass', 420); for (let i = 0; i < 6; i++) t(92, 0.045, 0.06, 'triangle', 0.1 + i * 0.19, 0.004, 70); break;
    case 'steps': for (let i = 0; i < 15; i++) { const L = 0.13 * (1 - i / 18); h(420 + (i % 4) * 120, 0.8, L, 0.05, i * 0.2 + (i % 3) * 0.04, 0.002); } break;
    case 'lion': VOICES.lion(0.20); break;
    case 'laugh': for (const [s, hz, at] of [['Ha ha ha.', 176, 0], ['Ha ha.', 262, 0.12]] as const) setTimeout(() => murmur(s, { hz, quick: 1.9, rough: 0.5 }, 0.8), at * 1000); break;
    case 'match': h(2800, 0.7, 0.08, 0.16, 0, 0.004); h(1400, 0.5, 0.045, 0.9, 0.14, 0.12, 'bandpass', 700); break;
  }
}
/** Everybody back to their places. */
export function scramble() { for (let i = 0; i < 7; i++) { audio.hiss(500 + (i * 311) % 900, 0.8, 0.13, 0.05, i * 0.032, 0.001); audio.tone(130 + (i * 37) % 60, 0.08, 0.05, 'triangle', i * 0.032 + 0.01, 0.001, 80); } audio.hiss(3600, 0.8, 0.07, 0.22, 0.02, 0.02); }
/** A hoof is set down. */
export const hoof = (heavy = 1) => { audio.tone(135 / heavy ** 0.3, 0.16 * heavy, 0.09, 'triangle', 0, 0.002, 78); audio.hiss(460, 0.9, 0.12 * heavy, 0.045, 0, 0.001); };
/** The receiver goes down. */
export const hangUp = () => { audio.hiss(1500, 1.2, 0.13, 0.03, 0, 0.001); audio.tone(1180, 0.05, 0.5, 'triangle', 0.01, 0.002); audio.tone(1490, 0.03, 0.4, 'triangle', 0.02, 0.002); };
