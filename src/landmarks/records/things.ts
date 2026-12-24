import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Local } from '../../game/locals';
import type { Shape } from '../../world/build/shape';

/** Small things that more than one of the eight needs. */
const { sin, cos, hypot, PI } = Math, TAU = PI * 2;
/** Flat on the ground, label up, turned by `a`. */
export const flat = (x: number, y: number, z: number, a = 0) => new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z);
/** A hubcap: a dish with seven openings, its middle at the origin, its face along +y. */
export const CAP = 0.185;
export function hubcap(S: Shape, x = 0, y = 0, z = 0) {
  const C = 0xc9ced2, n = 28, ring = [[CAP, -0.012], [CAP - 0.012, 0.010], [0.125, 0.020], [0.115, 0.004], [0.075, 0.012], [0.055, 0.030], [0, 0.036]], p = (r: number, h: number, i: number) => { const a = (i / n) * TAU; return [x + cos(a) * r, y + h, z + sin(a) * r]; };
  for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < n; i++) { const [r0, h0] = ring[j], [r1, h1] = ring[j + 1]; if (r1) S.quad(p(r0, h0, i + 1), p(r0, h0, i), p(r1, h1, i), p(r1, h1, i + 1), j === 2 ? 0x8f969b : C, M.METAL); else S.tri(p(r0, h0, i + 1), p(r0, h0, i), p(0, h1, 0), 0x9d3226, M.GLOSS); }
  for (let i = 0; i < n; i++) S.quad(p(CAP, -0.012, i), p(CAP, -0.012, i + 1), p(CAP - 0.012, 0.004, i + 1), p(CAP - 0.012, 0.004, i), 0x7e868b, M.METAL);
  for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, q = (r: number, e: number) => [x + cos(a + e) * r, y + 0.0165, z + sin(a + e) * r]; S.quad(q(0.118, 0.17), q(0.118, -0.17), q(0.084, -0.2), q(0.084, 0.2), 0x1c1f21); }
}
/** An F sharp, more or less. `v` is how loud, `long` how much it rings on. */
export function ring(v: number, long = 1, at = 0, hard = 1) {
  if (v < 0.004) return;
  for (const [f, l, d] of [[740, 0.050, 1.5], [1109, 0.022, 1.1], [1487, 0.030, 0.9], [2236, 0.018, 0.55], [3370, 0.010 * hard, 0.3], [4810, 0.006 * hard, 0.2]] as const) audio.tone(f * (0.998 + Math.random() * 0.004), l * v, d * long, 'sine', at, 0.001);
  audio.hiss(5200, 0.8, 0.06 * v * hard, 0.05 * long, at, 0.001);
}
/** Wheels over a record that lies in a hole, and over the hole without it. */
export const tock = (v: number) => { if (v < 0.004) return; audio.tone(260 + Math.random() * 14, 0.16 * v, 0.045, 'sine', 0, 0.001, 175); audio.tone(940, 0.03 * v, 0.02, 'triangle', 0, 0.001, 700); audio.hiss(1300, 1.4, 0.13 * v, 0.022, 0, 0.001); };
export const TOCK = (v: number) => { if (v < 0.004) return; audio.tone(92, 0.55 * v, 0.17, 'sine', 0, 0.002, 44); audio.tone(190, 0.16 * v, 0.07, 'triangle', 0, 0.001, 90); audio.hiss(420, 0.8, 0.45 * v, 0.09, 0, 0.001, 'lowpass', 160); audio.hiss(2100, 1, 0.10 * v, 0.06, 0.02); };
/** Somebody who plays a part: they do what their `pose` says, whatever it is right now, and look at whoever comes close unless `busy`. */
export function plays(g: Game, l: Local, busy: () => boolean = () => false) {
  const eye = { x: 0, y: 0, z: 0 }, P = g.player;
  l.led = (q) => { q.yaw = l.yaw; q.mode = l.mode ?? 'stand'; q.pose = l.pose; const d = hypot(P.x - l.x, P.z - l.z); if (d < 4.5 && Math.abs(P.y - q.y) < 2 && !busy()) { eye.x = P.x; eye.y = P.y + 1.55; eye.z = P.z; q.look = eye; } else q.look = null; };
}
