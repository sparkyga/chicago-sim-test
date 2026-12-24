import { audio } from '../../core/audio';
import { line, Tune, organ, type Notes } from '../shows/kit';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** One cricket: three quick pulses. `at` is where it sits. */
export function chirp(x: number, z: number, level = 1, hz = 4350, reach = 26) { const v = audio.near(x, z, reach) * level; if (v < 0.01) return; for (let i = 0; i < 3; i++) audio.tone(hz + i * 12, 0.020 * v, 0.028, 'sine', i * 0.052, 0.008); }
/** Crickets all along the block, each with its own time and place. */
export class Crickets {
  private at = Array.from({ length: 9 }, (_, i) => ({ x: -1075 + i * 9.3, z: i % 2 ? -2697.2 : -2712.6, hz: 3900 + (i * 137) % 700, due: Math.random(), pace: 0.62 + ((i * 0.37) % 1) * 0.3 }));
  update(dt: number, k: number) { for (const c of this.at) if ((c.due -= dt) < 0) { c.due = c.pace * rnd(0.94, 1.06); if (Math.random() < 0.03) c.due += rnd(1, 3); if (k > 0.02) chirp(c.x, c.z, 0.8 * k, c.hz, 46); } }
}
export const drop = (level = 1) => { const f = rnd(900, 1500); audio.tone(f, 0.035 * level, 0.07, 'sine', 0, 0.002, f * 1.5); };
/** Water of the sprinkler on the grass, once a stroke. */
export const swish = (v: number) => { audio.hiss(3300, 0.7, 0.045 * v, 0.55, 0, 0.18, 'bandpass', 2300); };
export const buzz = (v: number, to: number) => { audio.tone(610, 0.012 * v, 0.55, 'sawtooth', 0, 0.12, to, [1700, 2]); };
/** The card that sticks out into the spokes. */
export const flap = (v: number) => { audio.hiss(1500, 1.6, 0.12 * v, 0.016, 0, 0.001); };
export const screen = (v: number) => { audio.tone(260, 0.02 * v, 0.35, 'sawtooth', 0, 0.06, 420, [900, 2]); audio.play('door', 0.35 * v); audio.hiss(900, 1, 0.08 * v, 0.06, 0.16); };
export const crackle = (v: number) => { audio.hiss(rnd(4200, 6800), 1.4, 0.05 * v, 0.02, 0, 0.001); };
export const whoosh = (v: number) => { audio.hiss(700, 0.5, 0.10 * v, 1.6, 0, 0.5, 'bandpass', 1500); };
export const chime = () => { for (const [f, t] of [[1568, 0], [2093, 0.09], [2637, 0.2]] as const) audio.tone(f, 0.018, 1.1, 'sine', t, 0.01); };

/** A tune of its own for a truck that is always two streets away, on a music box that wants oil. */
const TRUCK: Notes[] = [line('G5:.5 E5:.5 C5:.5 E5:.5 G5:1 A5:.5 G5:.5 F5:.5 D5:.5 F5:1 .:.5 E5:.5 | G5:.5 E5:.5 C5:.5 E5:.5 A5:1 G5:.5 F5:.5 E5:.5 D5:.5 C5:1 .:1', 0, 0.8), line('C4:1 G4:1 C4:1 G4:1 D4:1 G4:1 B3:1 G3:1 | C4:1 G4:1 F4:1 A3:1 G3:1 B3:1 C4:1 .:1', 0, 0.35)];
export class Truck {
  private tune = new Tune(TRUCK, 132, (f, s, v, at) => { audio.tone(f * 1.006, 0.022 * v * this.v, 0.45 + s * 0.2, 'triangle', at, 0.004); audio.tone(f * 3.01, 0.005 * v * this.v, 0.16, 'sine', at, 0.002); });
  private v = 0;
  /** It comes nearer, thinks about it, and does not. */
  play(t: number, long: number) { const u = t / long; this.v = Math.max(0, Math.sin(Math.PI * Math.min(1, u * 1.05))) ** 1.5; this.tune.play(t % this.tune.length, this.v); if (t % this.tune.length < 0.05 && t > 0.2) this.tune.rewind(); }
}
/** The organ of the ballpark, seven hundred metres away, and the crowd that answers it. */
const ORGAN: Notes[] = [line('C4:.5 E4:.5 G4:.5 C5:.75 .:.25 G4:.5 C5+E4:2 .:1 | C4:.5 E4:.5 G4:.5 C5:.75 .:.25 G4:.5 C5+E4:2 .:1.5', 0, 0.8), line('.:3 C3:1.5 .:3.5 G2+C3:2', 0, 0.6)];
export class FarOrgan {
  private tune = new Tune(ORGAN, 118, (f, s, v, at) => organ(f, s, v * 0.16, at)); private cheered = 0;
  play(t: number) { this.tune.play(t); const n = t > 2.6 ? (t > 6.1 ? 2 : 1) : 0; if (n > this.cheered) { this.cheered = n; audio.hiss(900, 0.5, 0.030, 1.5, 0, 0.35); audio.hiss(500, 0.6, 0.022, 1.8, 0.1, 0.4); } }
}
/** Somebody's radio: a voice one cannot make out, the crowd behind it, and in the eighth inning something happens. */
export class Radio {
  private due = 0; private talk = 0; private hit = false;
  play(t: number, dt: number, x: number, z: number, hitAt: number) {
    const v = audio.near(x, z, 34); if (v < 0.01) return; const up = t > hitAt;
    if ((this.due -= dt) < 0) { this.due = 0.5; audio.hiss(1300, 0.7, (up ? 0.05 : 0.016) * v * (up ? Math.max(0.3, 1 - (t - hitAt) / 7) : 1), 0.8, 0, 0.2); }
    if ((this.talk -= dt) < 0) { const quick = up && t < hitAt + 4; this.talk = quick ? rnd(0.08, 0.13) : Math.random() < 0.12 ? rnd(0.5, 1.1) : rnd(0.13, 0.2); audio.tone((quick ? 205 : 140) * rnd(0.9, 1.15), 0.04 * v, 0.1, 'sawtooth', 0, 0.015, undefined, [rnd(900, 1700), 2.4]); }
    if (up && !this.hit) { this.hit = true; audio.hiss(2100, 1.5, 0.12 * v, 0.04, 0, 0.001); }
  }
}
