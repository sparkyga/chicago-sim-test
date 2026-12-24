import { audio } from '../../core/audio';
import type { Make } from './flight';

/** What a bat sounds like. Click, wood, thump; a thin one only buzzes. `q` from 0 to 1 is how well the ball was hit. `echo` gives seconds and strength of what comes back from stands or houses. */
export function crack(q: number, make: Make = 'hard', echo: readonly (readonly [number, number])[] = []) {
  if (make === 'big') { // a melon: no click, a lot of thump
    audio.hiss(1100, 0.9, 0.16 + 0.34 * q, 0.06, 0, 0.001); audio.hiss(420, 0.8, 0.22 + 0.3 * q, 0.10, 0, 0.001);
    audio.tone(250 + 90 * q, 0.20 + 0.14 * q, 0.09, 'triangle', 0, 0.001, 130 + 60 * q); audio.tone(118, 0.18 + 0.30 * q, 0.17, 'sine', 0, 0.001, 58);
  } else {
    audio.hiss(3300, 0.9, 0.10 + 0.22 * q, 0.03, 0, 0.001);
    audio.hiss(1900, 1.2, 0.20 + 0.52 * q, 0.07, 0, 0.001); audio.tone(430 + 330 * q, 0.14 + 0.18 * q, 0.07, 'triangle', 0, 0.001, 260 + 190 * q);
    if (q > 0.3) audio.tone(150, 0.32 * q, 0.16, 'sine', 0, 0.001, 68);
    else for (let i = 0; i < 5; i++) audio.tone(96 + (i % 2) * 9, 0.05 * (1 - q), 0.05, 'sawtooth', 0.02 + i * 0.035, 0.004); // it stings in the hands
  }
  for (const [at, l] of echo) audio.hiss(1250, 0.8, l * (0.25 + 0.75 * q), 0.09, at, 0.004);
}
