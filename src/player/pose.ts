import type { Pose } from '../game/avatar';
import type { Climb } from './climb';

type V = [number, number, number];
const mix = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], cl = (v: number) => Math.max(0, Math.min(1, v)), sm = (a: number, b: number, v: number) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };

/** The figure during a climb: hands on the edge, feet against the wall. (x, y, z) is where the feet are now. */
export function climbPose(c: Climb, x: number, y: number, z: number): Pose {
  const [ex, ez] = c.dir, { t, hold } = c, here = (p: V): V => [(p[0] - x) * ex + (p[2] - z) * ez, p[1] - y, (p[2] - z) * ex - (p[0] - x) * ez];
  if (c.kind === 'ladder') {
    // Opposite hand and foot move together, a rung at a time.
    const h = 1.2, u = ((y % h) + h) % h / h, arm = (o: number) => { const q = (u + o) % 1; return q < 0.62 ? 0.46 - (q / 0.62) * 0.62 : -0.16 + sm(0.62, 1, q) * 0.62; }; // held while the body passes, then on to the next rung but one
    const a = arm(0), b = arm(0.5);
    return { hip: [-0.02, 0.98, 0], lean: 0.1, twist: (a - b) * 0.2, hands: [[0.3, 1.42 + a, 0.2], [0.3, 1.42 + b, -0.2]], feet: [[0.24, 0.22 + b * 0.75, 0.13], [0.24, 0.22 + a * 0.75, -0.13]], toe: [0.1, 0.1], look: c.speed < -0.2 ? -0.5 : 0.35 };
  }
  if (c.kind === 'vault') {
    const s = c.side, up = Math.sin(Math.PI * cl(t)), w = s > 0 ? 1 : 0, on = here(c.hands[w]), free: V = [0.15 + 0.2 * up, 1.0 + 0.3 * up, -s * -0.45];
    const plant: V = mix([0.3, 1.0, -s * 0.3], on, hold[w]), hands: [V, V] = w ? [free, plant] : [plant, free];
    // Legs together, drawn up and out to the side the body swings past on.
    const legs = (k: number): V => [0.02 + (k ? -0.15 : 0.12) + up * (0.32 - 0.5 * t), 0.075 + up * 0.42, 0.1 * (k ? -1 : 1) + s * up * 0.34];
    return { hip: [-0.02, 0.9 - up * 0.04, s * up * 0.08], lean: 0.12 + up * 0.42, twist: -s * up * 0.25, hands, feet: [legs(0), legs(1)], toe: [-0.4 * up, -0.4 * up], look: 0.1 };
  }
  const air = c.kind !== 'step', hands = [0, 1].map((i) => { const k = i ? -1 : 1, rest: V = [0.12, air ? 1.15 : 0.95, 0.27 * k]; return mix(rest, here(c.hands[i]), hold[i]); }) as [V, V];
  // Legs: against the wall while one hangs, then a knee over the edge, then straight.
  const over = c.kind === 'step' ? sm(0.05, 0.4, t) - sm(0.7, 1, t) : c.kind === 'over' ? sm(0.5, 0.64, t) - sm(0.7, 0.84, t) : sm(0.55, 0.78, t) - sm(0.86, 1, t), hang = air ? sm(0.05, 0.2, t) - sm(0.55, 0.75, t) : 0, kick = air ? Math.sin(t * 26) * 0.09 * hang : 0;
  const foot = (i: number): V => { const k = i ? -1 : 1, lead = i ? 0.45 : 1; return [0.02 * k + hang * 0.16 + over * 0.3 * lead - over * (i ? 0.35 : 0), 0.075 + hang * (0.16 + (i ? kick : -kick)) + over * 0.42 * lead, 0.1 * k]; };
  return { hip: [-0.1 * hang - 0.05 * over, 0.9 - 0.1 * over, 0], lean: 0.12 * hang + 0.62 * over, hands, feet: [foot(0), foot(1)], toe: [-0.35 * hang, -0.35 * hang - 0.5 * over], look: 0.35 * hang };
}
