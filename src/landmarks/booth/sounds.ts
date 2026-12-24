import { audio } from '../../core/audio';

/** Rings on a rail. */
export function rail(k = 1) { for (let i = 0; i < 9; i++) audio.hiss(4200 + i * 170, 3, 0.03 * k, 0.03, i * 0.045 + Math.random() * 0.02); audio.hiss(900, 0.5, 0.07 * k, 0.4, 0, 0.08, 'bandpass', 1500); }
/** A relay that lights the next lamp. */
export function click(k = 1) { audio.hiss(2600, 2.5, 0.07 * k, 0.02); audio.tone(310, 0.035 * k, 0.05, 'square', 0, 0.002, 290, [900, 1.5]); }
/** The lamp fills up. */
export function rise() { audio.tone(1500, 0.007, 0.9, 'sine', 0, 0.5, 4600); }
export function pop() { audio.play('shutter', 1); audio.hiss(1500, 0.4, 0.3, 0.09, 0.01, 0.002, 'lowpass', 260); audio.tone(5200, 0.012, 0.5, 'sine', 0.05, 0.01, 2400); }
let next = 0;
/** Rollers, a pump, something that has needed oil since the war. */
export function hum(dt: number) { if ((next -= dt) > 0) return; next = 0.17; audio.tone(58 + Math.random() * 3, 0.05, 0.24, 'triangle', 0, 0.03); audio.hiss(620 + Math.random() * 120, 1.6, 0.035, 0.07, 0.02); if (Math.random() < 0.3) audio.tone(840, 0.006, 0.12, 'sine', 0.04, 0.02, 990); }
export function clack() { audio.hiss(1900, 1.2, 0.14, 0.03); audio.tone(420, 0.05, 0.07, 'triangle', 0, 0.002, 330); audio.hiss(3100, 2, 0.05, 0.03, 0.07); }
