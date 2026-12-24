import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import type { Race, Scene } from '../../game/race';
import { Shape } from '../../world/build/shape';

/** A mute swan on the water, +x forward. */
function swan() {
  const S = new Shape(), W = 0xf7f6f1;
  S.ball(0, 0.12, 0, 0.52, 0.24, 0.29, 14, W); S.ball(-0.42, 0.24, 0, 0.26, 0.14, 0.18, 10, W);
  for (const s of [1, -1]) S.ball(-0.1, 0.26, s * 0.17, 0.42, 0.17, 0.11, 10, 0xffffff);
  S.tube([[0.38, 0.16, 0], [0.54, 0.34, 0], [0.5, 0.58, 0], [0.45, 0.76, 0], [0.52, 0.9, 0], [0.62, 0.9, 0]], [0.12, 0.085, 0.066, 0.058, 0.062, 0.05], 9, W);
  S.ball(0.6, 0.9, 0, 0.095, 0.07, 0.062, 9, W); S.tube([[0.66, 0.895, 0], [0.82, 0.85, 0]], [0.036, 0.016], 7, 0xe07b2a, M.GLOSS); S.ball(0.67, 0.935, 0, 0.026, 0.026, 0.026, 6, 0x15181a);
  return S;
}
/** From, to, and seconds there and back. They go by the clock of the race, so that everybody meets the same swans. */
export const LANES: [number, number, number, number, number, number][] = [[1512, 278, 1516, 300, 46, 0], [1540, 318, 1549, 326, 30, 0.3], [1512, 373, 1512, 383, 38, 0.6], [1462, 350, 1474, 344, 34, 0.1], [1458, 318, 1476, 314, 52, 0.45]];

export function lane(i: number, t: number) { const [x0, z0, x1, z1, T, o] = LANES[i], a = (t / T + o) * Math.PI * 2, k = 0.5 - 0.5 * Math.cos(a); return { x: x0 + (x1 - x0) * k, z: z0 + (z1 - z0) * k, a, to: Math.atan2(z0 - z1, x1 - x0) }; }

/** Real swans that do not care about a race. */
export function birds(g: Game, _r: Race): Scene {
  const root = new THREE.Group(), y = g.world.surface(1470, 300).y, first = solid(swan()), all = LANES.map((_, i) => (i ? new THREE.Mesh(first.geometry, first.material) : first)), rest = LANES.map(() => 0);
  for (const m of all) { m.castShadow = true; m.scale.setScalar(1.15); root.add(m); }
  return { root, update(dt, r) {
    const t = r.state === 'run' || r.state === 'over' ? r.t + (r.state === 'over' ? r.clock : 0) : 0;
    all.forEach((m, i) => {
      const { x, z, a, to } = lane(i, t), way = Math.sin(a) >= 0 ? 1 : -1, turn = Math.min(1, Math.abs(Math.sin(a)) * 4);
      m.position.set(x, y + Math.sin(t * 1.7 + i) * 0.015, z); m.rotation.y = to + (way > 0 ? 0 : Math.PI) + (1 - turn) * 1.57 * (Math.cos(a) > 0 ? -1 : 1) * way;
      rest[i] -= dt;
      const v = r.v; if (!v || r.state !== 'run' || rest[i] > 0) return;
      if (v.def.off.some((q) => { const [px, pz] = v.forward(q); return Math.hypot(px - m.position.x, pz - m.position.z) < v.def.r + 0.45; })) { rest[i] = 2.5; v.slow(0.35); r.say('Right of way: the swan', 1.8, true); audio.play('honk', 0.5); g.fx.burst(m.position.x, y + 0.3, m.position.z, 8, 1.4, { color: 0xffffff, alpha: 0.7, life: 0.7, size: 0.12, fall: 5, up: 1.8 }); }
    });
  }, dispose() { first.geometry.dispose(); } };
}
