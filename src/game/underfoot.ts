import type { Feel } from '../anim/ways';
import { snowAt, wetAt } from '../render/materials';
import { C } from '../world/classes';
import type { Game } from './game';

const { min, max, hypot, sin, cos } = Math, clamp = (v: number) => max(0, min(1, v));
const SOFT = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.PITCH, C.SAND]);

/** What ground and weather do to the way somebody walks who is at a place and looks that way: sand and snow give, ice and slush are slippery, cold pulls up the shoulders, and one leans against the wind.
 *  Under a roof there is nothing of all that. Fills in `soft`, `slick`, `cold` and `wind`. */
export function underfoot(g: Game, x: number, y: number, z: number, yaw: number, f: Feel) {
  const W = g.world, S = W.floor(x, z, y + 0.6), c = S.cls, q = g.stage.conditions, out = W.ceiling(x, z, y + 1.8) > y + 25;
  f.soft = S.kind === 'ground' && c === C.SAND ? 0.85 : 0; f.slick = c === C.ICE ? 1 : 0; f.cold = f.wind = 0;
  if (!out) return;
  const m = q.time.getUTCMonth(), snow = snowAt(x, z), v = hypot(q.wind[0], q.wind[1]);
  if (snow > 0.3 && c !== C.ICE) { const deep = min(1, (q.snowDepth ?? 0.12) / 0.25); if (SOFT.has(c)) f.soft = max(f.soft, 0.35 + 0.6 * deep); else { f.soft = 0.2 * deep; f.slick = 0.35; } }
  if (wetAt(x, z) > 0.45 && !snow) f.slick = max(f.slick, 0.1);
  f.cold = clamp((m === 11 || m < 2 ? 0.55 : m === 2 || m === 10 ? 0.25 : 0) + (snow > 0.25 ? 0.25 : 0) + (q.rain > 0.1 ? 0.35 : 0) + (q.snow > 0.15 ? 0.2 : 0));
  // From ahead it holds one up, from behind it only pushes a little.
  const a = v > 0.1 ? (q.wind[0] * sin(yaw) + q.wind[1] * cos(yaw)) / v : 0; f.wind = clamp((v - 6) / 9) * (a > 0 ? a : 0.35 * a);
}

/** A railing beside stairs for somebody who goes along it: which hand reaches it (0 right, 1 left) and how far to that side it runs, or null. `slope` is how the way climbs. */
export interface Rail { hand: 0 | 1; out: number }
export function railing(g: Game, x: number, y: number, z: number, yaw: number, slope: number): Rail | null {
  if (Math.abs(slope) < 0.3 || !g.world.onSteps(x, z, y + 0.4)) return null;
  const fx = -sin(yaw), fz = -cos(yaw); let best: Rail | null = null, near = 0.72;
  for (const s of g.world.collision.fences(x, z, 0.8)) {
    const dx = s.bx - s.ax, dz = s.bz - s.az, l = hypot(dx, dz), along = l ? (dx * fx + dz * fz) / l : 0; if (l < 0.7 || Math.abs(along) < 0.96) continue;
    // A drawn railing reaches from 30 cm below its lower end to 1.05 m above the upper one (Builder.rail), at the stations from 12 cm below to about a metre above. Barriers that nobody sees do not, and there is nothing to hold on to.
    const over = s.y1 - s.y0 - Math.abs(slope) * l; if (over < 1 || over > 1.35 + Math.min(0.35, 0.08 * l) || y < s.y0 - 0.2 || y > s.y1 - 0.8) continue;
    const t = ((x - s.ax) * dx + (z - s.az) * dz) / (l * l); if (t < -0.04 || t > 1.04) continue;
    const side = (s.ax + dx * t - x) * -fz + (s.az + dz * t - z) * fx, d = Math.abs(side); if (d > 0.2 && d < near) { near = d; best = { hand: side > 0 ? 0 : 1, out: side }; }
  }
  return best;
}
