import { audio } from '../../core/audio';
import type { Noise } from './trick';

/** Cards, cloth, forks, and a man who hums under a napkin. */
export function noise(what: Noise | 'fork' | 'glass' | 'throw' | 'door', k = 1) {
  const r = Math.random;
  switch (what) {
    case 'card': audio.hiss(2500 + 700 * r(), 1.1, 0.075 * k, 0.035); audio.tone(210 + 50 * r(), 0.03 * k, 0.04, 'triangle'); break;
    case 'riffle': for (let i = 0; i < 26; i++) audio.hiss(2900 + 900 * r(), 2, 0.035 * k * (0.6 + 0.4 * r()), 0.012, i * 0.0135 + r() * 0.004); audio.hiss(1500, 0.7, 0.05 * k, 0.12, 0.38, 0.03); break;
    case 'slide': audio.hiss(1500, 0.7, 0.07 * k, 0.5, 0.55, 0.25, 'bandpass', 2300); for (let i = 0; i < 9; i++) audio.hiss(3000, 2, 0.02 * k, 0.02, 0.6 + i * 0.06 + r() * 0.03); break;
    case 'square': audio.tone(170, 0.07 * k, 0.05, 'triangle'); audio.hiss(1900, 1, 0.09 * k, 0.03); break;
    case 'slap': audio.hiss(1100, 0.6, 0.34 * k, 0.09); audio.hiss(3400, 0.9, 0.16 * k, 0.05); audio.tone(118, 0.16 * k, 0.11, 'triangle'); for (let i = 0; i < 16; i++) audio.hiss(2100 + 1500 * r(), 1.4, 0.05 * k * r(), 0.03, 0.02 + r() * 0.24); break;
    case 'burst': case 'throw': audio.hiss(900, 0.6, 0.13 * k, 0.2, 0, 0.03, 'bandpass', 2600); for (let i = 0; i < 12; i++) audio.hiss(2600 + 900 * r(), 2, 0.03 * k, 0.018, i * 0.011); break;
    case 'leaf': audio.hiss(2700 + 1200 * r(), 1.3, 0.022 * k, 0.03, r() * 0.05); break;
    case 'tap': audio.tone(300, 0.05 * k, 0.035, 'triangle'); audio.hiss(1700, 1.2, 0.04 * k, 0.02); break;
    case 'cloth': audio.hiss(620, 0.5, 0.07 * k, 0.24, 0, 0.08, 'bandpass', 380); break;
    case 'peel': audio.hiss(2200, 1.6, 0.05 * k, 0.12, 0, 0.05, 'bandpass', 3600); audio.hiss(3800, 2, 0.05 * k, 0.02, 0.17); break;
    case 'ceiling': audio.hiss(1300, 0.8, 0.2 * k, 0.06); audio.tone(150, 0.1 * k, 0.09, 'triangle'); break;
    // A slow waltz of his own that never gets to its end.
    case 'hum': { const T = [[0, 146.8, 0.9], [1, 185, 0.45], [1.5, 196, 0.45], [2, 220, 1.4], [3.6, 196, 0.45], [4.1, 185, 0.45], [4.6, 164.8, 1.4], [6.2, 146.8, 0.45], [6.7, 164.8, 0.45], [7.2, 185, 2]] as const; for (const [t, f, l] of T) { audio.tone(f, 0.03 * k, l * 1.1, 'triangle', t, 0.09, f * 0.995); audio.tone(f * 2, 0.007 * k, l, 'sine', t, 0.12); } break; }
    case 'fork': audio.tone(2300 + 900 * r(), 0.012 * k, 0.16, 'sine'); audio.tone(3700 + 1200 * r(), 0.007 * k, 0.1, 'sine', 0.004); audio.hiss(4200, 2, 0.012 * k, 0.02); break;
    case 'glass': audio.tone(1300 + 300 * r(), 0.012 * k, 0.22, 'sine'); audio.tone(190, 0.02 * k, 0.05, 'triangle'); break;
    case 'door': audio.tone(1568, 0.03 * k, 0.6, 'sine'); audio.tone(2093, 0.02 * k, 0.5, 'sine', 0.1); break;
    case 'step': break;
  }
}
