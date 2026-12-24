import { audio } from '../../core/audio';
import { Ball, bank, glass, shoot, window as timing, type Bank, type Hoop } from './ball';
import type { Spot } from './doll';
import { shake } from './look';
import { HOW, type Kind } from './shots';
import { sound } from './sounds';

/** Let go of a ball that is where the hands release it. `off` is counted in halves of the gold: beyond 1 or below -1 it was outside. `aside` in radians. */
export function launch(b: Ball, h: Hoop, kind: Kind, far: number, off: number, aside: number, way: Bank | null, rnd: () => number = Math.random) {
  if (way) glass(b, way, off, aside, rnd); else shoot(b, h, { late: off * timing(far), aside, feet: 0, steep: HOW[kind].steep }, rnd);
}

/** Through a low ring from above, or against the back of it. `s` is where whoever does it stands, and the way they face. */
export function slam(b: Ball, h: Hoop, s: Spot, good: boolean) {
  const dx = -Math.sin(s.yaw), dz = -Math.cos(s.yaw);
  b.x = h.x + (good ? 0 : dx * 0.2); b.z = h.z + (good ? 0 : dz * 0.2); b.y = h.y + (good ? 0.1 : 0.16);
  b.vx = good ? 0 : dx * 1.5; b.vz = good ? 0 : dz * 1.5; b.vy = good ? -4.2 : -5; b.wx = b.wy = b.wz = 0;
  shake(h, good ? 1 : 0.6); sound.dunk(good, audio.near(h.x, h.z, 60));
}

const TRY = new Map<Hoop, Ball>();
/** Does this throw go in? Plays it through on a ball that nobody sees. */
function goes(b: Ball): boolean {
  const h = b.hoops.length === 1 ? b.hoops[0] : null;
  for (let i = 0; i < 200; i++) { b.step(1 / 60); b.touches.length = 0; if (b.made) return h ? b.made === h : true; if (h && b.vy < 0 && b.y < h.y - 0.4) return false; }
  return false;
}
/** The same for somebody of whom it is known already whether they score: tries throws like those of a player, a good or a bad one, until one does what it should. So the
 *  picture is always true. Gives how far off it was. */
export function decided(b: Ball, h: Hoop, kind: Kind, far: number, make: boolean, rnd: () => number = Math.random): number {
  let t = TRY.get(h);
  if (!t) { if (TRY.size > 12) TRY.clear(); TRY.set(h, (t = new Ball([h], { y: () => h.y - 9, bounce: () => 0 }))); }
  const way = kind === 'glass' || kind === 'layup' ? bank(h, b.x, b.y, b.z) : null;
  let off = 0;
  for (let i = 0; i < 90; i++) {
    const wide = !make && rnd() < 0.2;
    off = make || wide ? (rnd() + rnd() - 1) * 0.9 : (rnd() < 0.5 ? -1 : 1) * (1.05 + rnd() * (0.7 + i * 0.03));
    launch(b, h, kind, far, off, wide ? (rnd() < 0.5 ? -1 : 1) * (0.06 + 0.05 * rnd()) : 0, way, rnd);
    t.place(b.x, b.y, b.z); t.vx = b.vx; t.vy = b.vy; t.vz = b.vz; t.wx = b.wx; t.wy = b.wy; t.wz = b.wz;
    if (goes(t) === make) break;
  }
  return off;
}

/** How likely somebody scores: `base` from 3.5 m, less `slope` for every metre more, by the way it is thrown, a little better in their own way, a little worse from call to call. */
export function chance(p: { base: number; slope: number; own: Kind; from?: number }, kind: Kind, far: number, calls = 0) {
  const runs = kind === 'layup' || kind === 'dunk', style = kind === 'under' ? 0.95 : kind === 'hook' ? 0.85 : kind === 'back' ? 0.7 : 1;
  return Math.max(0.08, Math.min(0.97, (p.base - p.slope * ((runs ? 3.5 : far) - 3.5)) * style * (kind === p.own && (runs || far >= (p.from ?? 0)) ? 1.1 : 1) * (1 - 0.02 * calls)));
}
