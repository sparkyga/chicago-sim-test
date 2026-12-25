/** What the recordings of walking and running lack. Their actors keep the trunk as still as a board, and one sees them from behind all day: here shoulders turn against the hips and dip toward the leg
 *  that carries, the hips go over to it, elbows come off the ribs, and hands swing beside the thighs instead of being carried before the belly. */
import { after, sway3 } from './quat';
import { B, type Body } from './rig';

/** On the turns `q` of the upper body and the place `H` of the hips. `c` and `s` are cosine and sine of the stride: the right foot is foremost at 0 and carries at a quarter. How much of it there is for
 *  someone who jogs, sprints and walks, 0 to 1 each, and `much` for all of it. */
export function trunk(q: Float32Array, H: Float32Array, c: number, s: number, jog: number, dash: number, walk: number, much = 1) {
  const yaw = -(0.12 * jog + 0.15 * dash + 0.075 * walk) * c * much, dip = (0.075 * jog + 0.045 * dash + 0.04 * walk) * s * much;
  H[2] += (0.017 * jog + 0.006 * walk) * s * much;
  if (jog + dash + walk > 0) { sway3(q, B.spine * 4, dip * 0.45, yaw * 0.4, 0); sway3(q, B.chest * 4, dip * 0.55, yaw * 0.6, 0); sway3(q, B.neck * 4, -dip * 0.7, -yaw * 0.75, 0); }
  if (jog) for (let i = 0, m = -1; i < 2; i++, m = 1) { const u = (i ? B.upperL : B.upperR) * 4; sway3(q, u, m * 0.1 * jog, m * 0.2 * jog, (0.03 + 0.17 * m * c) * jog); after(q, u + 4, 2, (-0.32 + 0.14 * m * c) * jog); }
  else if (walk) for (let i = 0, m = -1; i < 2; i++, m = 1) { const f = 0.5 + 0.5 * m * c; if (f > 0.05) sway3(q, (i ? B.upperL : B.upperR) * 4, m * 0.05 * f * walk, m * 0.36 * f * walk, 0); }
}

/** The same for a body that only plays a recording, at part `u` of its stride: people far away. Solve it afterwards. `plain` is a walk without a character of its own. */
export function loosen(b: Body, u: number, runs: boolean, plain: boolean) { const a = 2 * Math.PI * u; trunk(b.q, b.hips, Math.cos(a), Math.sin(a), runs ? 1 : 0, 0, runs ? 0 : plain ? 1 : 0.4); }
