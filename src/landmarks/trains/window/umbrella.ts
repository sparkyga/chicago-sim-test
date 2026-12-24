import * as THREE from 'three';
import { move } from '../../../anim/moves';
import { audio } from '../../../core/audio';
import { M, solid } from '../../../game/art';
import { EMOTES } from '../../../game/emotes';
import type { Game } from '../../../game/game';
import { dry } from '../../bottle/glass';
import { Shape } from '../../../world/build/shape';

const { sin, cos, PI, min, max, exp, hypot, random } = Math;
const YELLOW = 0xf2b91d, SHADE = 0xdba312, WOOD = 0x6e4a2c, STEEL = 0x8a9096, N = 8, R = 0.56, DEEP = 0.25, LONG = 0.62;
type V = [number, number, number];

/** A yellow umbrella. The fist is at 0, the stick goes up. `flip` 1 is the way it should be, below 0 it has turned inside out. */
export class Brolly {
  readonly root = new THREE.Group();
  private top: THREE.Mesh;
  constructor() {
    const S = new Shape(), C = new Shape();
    S.tube([[0, -0.06, 0], [0, LONG + 0.05, 0]], [0.0055, 0.0055], 6, STEEL); S.tube([[0, LONG + 0.03, 0], [0, LONG + 0.10, 0]], [0.007, 0.003], 6, WOOD);
    S.tube([[0, 0.03, 0], [0, -0.09, 0], [0.012, -0.125, 0], [0.042, -0.14, 0], [0.070, -0.122, 0], [0.076, -0.09, 0]], [0.011, 0.011, 0.011, 0.011, 0.011, 0.010], 7, WOOD);
    // Eight panels between ribs: each hangs in a little between its two, and its edge is an arch.
    const at = (i: number, k: number, sag: number): V => { const a = (i / N) * 2 * PI, r = R * sin(k * 1.25) / sin(1.25), y = -DEEP * (1 - cos(k * 1.25)) / (1 - cos(1.25)); return [cos(a) * r * (1 - 0.055 * sag * k), y + 0.018 * sag * k * k, sin(a) * r * (1 - 0.055 * sag * k)]; };
    for (let i = 0; i < N; i++) for (let s = 0; s < 3; s++) for (let j = 0; j < 5; j++) { const u = i + s / 3, v = i + (s + 1) / 3, a = j / 5, b = (j + 1) / 5, f = (q: number) => sin((q - i) * PI), c = s === 1 ? YELLOW : 0xeeb31a; C.quad(at(u, a, f(u)), at(v, a, f(v)), at(v, b, f(v)), at(u, b, f(u)), c, 0, true); }
    for (let i = 0; i < N; i++) { const p = [0.02, 0.2, 0.4, 0.6, 0.8, 1].map((k) => { const q = at(i, k, 0); q[1] -= 0.003; return q; }); C.tube(p, Array(6).fill(0.0022), 4, STEEL); const e = at(i, 1, 0); C.ball(e[0], e[1], e[2], 0.006, 0.006, 0.006, 5, WOOD); }
    this.top = solid(C); this.top.position.y = LONG + 0.035; this.root.add(solid(S), this.top); this.root.name = 'umbrella';
    this.root.traverse((o) => { o.castShadow = true; }); dry(this.root); // it would be white in no time
  }
  set flip(k: number) { this.top.scale.set(1 - 0.25 * (1 - Math.abs(k)), Math.abs(k) < 0.05 ? 0.05 : k, 1 - 0.25 * (1 - Math.abs(k))); }
  /** Opening: 0 is still folded. */
  set open(k: number) { this.top.scale.set(0.12 + 0.88 * k, 1 + 1.6 * (1 - k), 0.12 + 0.88 * k); }
  /** Into a fist that holds it upright. */
  held() { const g = new THREE.Group(); this.root.position.set(0, -0.072, -0.03); this.root.rotation.z = -PI / 2; g.add(this.root); g.name = 'umbrella'; return g; }
  free() { this.root.removeFromParent(); this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
}

/** Folded and strapped, its tip at 0 and the handle up. */
export function folded() {
  const S = new Shape(), n = 10, rows: [number, number][] = [[0.04, 0.006], [0.10, 0.020], [0.30, 0.036], [0.52, 0.043], [0.60, 0.040], [0.66, 0.012]];
  S.tube([[0, 0, 0], [0, 0.07, 0]], [0.003, 0.006], 6, WOOD); S.tube([[0, 0.6, 0], [0, 0.78, 0]], [0.0055, 0.0055], 6, STEEL);
  S.tube([[0, 0.74, 0], [0, 0.85, 0], [0.012, 0.885, 0], [0.042, 0.90, 0], [0.070, 0.882, 0], [0.076, 0.85, 0]], [0.011, 0.011, 0.011, 0.011, 0.011, 0.010], 7, WOOD);
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { const p = (k: number, q: number): V => { const [y, r] = rows[q], a = (k / n) * 2 * PI + y * 2.2, w = r * (1 + (k % 2 ? 0.12 : -0.12)); return [cos(a) * w, y, sin(a) * w]; }; S.quad(p(i + 1, j), p(i, j), p(i, j + 1), p(i + 1, j + 1), i % 2 ? YELLOW : SHADE, M.FABRIC); }
  S.tube([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i): V => [cos(i * PI / 4) * 0.045, 0.47, sin(i * PI / 4) * 0.045]), Array(9).fill(0.006), 4, SHADE);
  const m = solid(S); m.name = 'umbrella-folded'; dry(m); return m;
}

/** Up it goes, and there it stays: over the head, a little ahead. */
const UP = { R: [0.24, 1.24, 0.13] as V, barR: [-0.10, 1, -0.10] as V, gR: 0.95, eR: [0.1, -1, 0.35] as V };
const HOLD = move([{ t: 0, hip: [0, 0.9, 0], R: [0.05, 0.88, 0.26], L: [0.04, 0.87, -0.27] }, { t: 0.35, R: [0.36, 1.12, 0.12], barR: [0.7, 0.7, 0], gR: 0.95 }, { t: 0.75, ...UP, stop: true }, { t: 0.95, ...UP }]), STAY = move([{ t: 0, hip: [0, 0.9, 0], L: [0.04, 0.87, -0.27], ...UP }, { t: 3, hip: [0, 0.9, 0], ...UP }], { loop: true });
/** Wind that turns it, metres a second. 25 miles an hour. */
const GALE = 11.2;

/** The gesture. It keeps the rain off, walks along, and is put away by making it again. */
export function gesture(g: Game) {
  let b: Brolly | null = null, t = 0, flip = 1, blown = 0, wait = 3, tap = 0, off = false, was = false;
  EMOTES.push({
    id: 'umbrella', name: 'Yellow umbrella', walks: true, need: { count: 'window:umbrella', text: '???', hush: true },
    icon: 'M12 3.2v-1.4M3 12.4a9 9 0 0 1 18 0c-1.6-1.4-3.4-1.4-4.5 0-1.4-1.6-3.2-1.6-4.5 0-1.4-1.6-3.2-1.6-4.5 0-1.2-1.4-3-1.4-4.5 0zM12 12.4v7a1.9 1.9 0 0 0 3.8 0',
    motion: () => ({ motion: HOLD }),
    gear: (A) => {
      off = was; b?.free(); const own = (b = new Brolly()), hand = own.held(); t = 0; flip = 1; blown = 0; own.open = 0; A.hand(0).add(hand);
      audio.hiss(900, 0.7, 0.14, 0.16, 0.45, 0.05, 'bandpass', 2200); audio.tone(190, 0.08, 0.06, 'triangle', 0.62, 0.002, 120);
      return { update: () => {}, done: () => { own.free(); hand.removeFromParent(); if (b === own) b = null; g.roof = 0; } };
    },
  });
  g.each.push((dt) => {
    const m = g.emote, on = m?.e.id === 'umbrella';
    if (off && on) { off = was = false; g.emote = null; g.hud.say('Umbrella away', 1.6); return; } // made again: that puts it away
    off = false; was = on;
    if (!on || !b || !(dt > 0)) return;
    // It is no show: one goes on looking through one's own eyes, and walks.
    t += dt; m.walk = true; m.over ??= { motion: HOLD, t: 0 }; if (t > 0.85 && m.over.motion !== STAY) m.over = { motion: STAY, t: 0, fade: 0.1 };
    const c = g.stage.conditions, wind = hypot(...c.wind), first = g.first;
    g.roof = first ? 1.5 : 4.6;
    if (t < 1.1) { b.open = min(1, max(0, (t - 0.45) / 0.3)); return; }
    // A gust gets under it, it stands the wrong way for a while and comes back by itself.
    if (wind > GALE && !g.inside) { if ((wait -= dt) <= 0) { blown = blown ? 0 : 1; wait = blown ? 2.6 + random() * 2 : 4 + random() * 6; audio.hiss(blown ? 700 : 1500, 0.6, 0.3, 0.14, 0, 0.01, 'bandpass', blown ? 1900 : 600); audio.tone(150, 0.12, 0.07, 'sine', 0.05, 0.002, 90); } } else blown = 0;
    flip += ((blown ? -0.85 : 1) - flip) * (1 - exp(-16 * dt)); b.flip = flip;
    if (c.rain > 0.05 && !g.inside && (tap -= dt) < 0) { tap = 0.02 + random() * 0.10 / (0.2 + c.rain); audio.hiss(1500 + random() * 1700, 1.6, 0.035 + 0.05 * random(), 0.022, 0, 0.001); }
  });
}
