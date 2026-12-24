import { audio } from '../../core/audio';
import type { Game } from '../../game/game';

/** A few notes at a time, as loud as the birds of the city's own sound and from the right side. */
export class Voices {
  private quiet: Record<string, number> = {};
  constructor(private g: Game) {}
  tick(dt: number) { for (const k in this.quiet) this.quiet[k] -= dt; }

  /** Loudness at a place, or 0 when it is out of earshot, muffled by walls, or the same kind has just been heard. */
  private from(id: string, x: number, z: number, range: number, pause: number) {
    if ((this.quiet[id] ?? 0) > 0 || !audio.on) return 0;
    const L = audio.near(x, z, range) * (this.g.inside ? 0.25 : 1);
    if (L < 0.01) return 0;
    this.quiet[id] = pause;
    const P = this.g.player, dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || 1;
    audio.pan = Math.max(-0.9, Math.min(0.9, ((dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / d) * Math.min(1, d / 3)));
    return L;
  }
  private end() { audio.pan = 0; }

  /** Wings clap when a flock goes up. */
  wings(x: number, z: number, n: number, small = false) {
    const L = this.from('wings', x, z, small ? 22 : 45, 0.5);
    if (!L) return;
    for (let i = 0, t = 0; i < Math.min(26, 6 + n * 2); i++) { t += 0.022 + Math.random() * 0.055; const f = 1 - t / 1.9; if (f < 0) break; audio.hiss(small ? 2600 : 900 + Math.random() * 700, 0.9, (small ? 0.05 : 0.15) * L * f, 0.045, t, 0.004); if (!small && i % 3 === 0) audio.hiss(300, 0.7, 0.10 * L * f, 0.06, t, 0.005, 'lowpass'); }
    this.end();
  }
  honk(x: number, z: number) {
    const L = this.from('honk', x, z, 90, 1.4);
    if (!L) return;
    const f = 300 + Math.random() * 60, v = 0.045 * L;
    for (let i = 0, t = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++, t += 0.42 + Math.random() * 0.2) { audio.tone(f, v * 0.8, 0.10, 'sawtooth', t, 0.02, f * 1.15); audio.tone(f * 1.5, v, 0.16, 'sawtooth', t + 0.10, 0.02, f * 1.3); audio.tone(f * 3, v * 0.3, 0.14, 'square', t + 0.10, 0.02, f * 2.6); }
    this.end();
  }
  hiss(x: number, z: number) { const L = this.from('hiss', x, z, 18, 2.2); if (!L) return; audio.hiss(4200, 0.7, 0.10 * L, 0.7, 0, 0.12, 'bandpass', 2900); this.end(); }
  quack(x: number, z: number, more = false) {
    const L = this.from('quack', x, z, 60, more ? 0.8 : 3);
    if (!L) return;
    const f = 340 + Math.random() * 60;
    for (let i = 0, n = (more ? 3 : 1) + Math.floor(Math.random() * 4); i < n; i++) { const v = 0.05 * L * (1 - i * 0.14), t = i * 0.21; audio.tone(f * 1.12, v, 0.12, 'sawtooth', t, 0.012, f * 0.82); audio.tone(f * 3.3, v * 0.35, 0.09, 'square', t, 0.012, f * 2.5); }
    this.end();
  }
  peep(x: number, z: number) { const L = this.from('peep', x, z, 24, 1.6); if (!L) return; for (let i = 0; i < 3; i++) audio.tone(3100 + Math.random() * 500, 0.02 * L, 0.06, 'sine', i * 0.16 + Math.random() * 0.05, 0.01, 2500); this.end(); }
  squeak(x: number, z: number) { const L = this.from('squeak', x, z, 20, 2.5); if (!L) return; for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) audio.tone(3300 + Math.random() * 600, 0.03 * L, 0.05, 'triangle', i * 0.11, 0.006, 4600); this.end(); }
  /** A bark or two: deep from a big dog, sharp from a small one. */
  bark(x: number, z: number, tall: number) {
    const L = this.from('bark', x, z, 70, 1.2); if (!L) return;
    const f = 330 - 330 * Math.min(0.62, tall); for (let i = 0, n = 1 + Math.floor(Math.random() * 3), t = 0; i < n; i++, t += 0.26 + Math.random() * 0.14) { audio.tone(f * 1.5, 0.07 * L, 0.11, 'sawtooth', t, 0.008, f * 0.75); audio.tone(f * 3.1, 0.03 * L, 0.08, 'square', t, 0.006, f * 1.6); audio.hiss(1100 + f, 0.8, 0.10 * L, 0.09, t, 0.005); }
    this.end();
  }
  splash(x: number, z: number) { const L = this.from('splash', x, z, 40, 0.15); if (!L) return; audio.hiss(1500, 0.5, 0.10 * L, 0.35, 0, 0.01, 'bandpass', 500); this.end(); }
}
