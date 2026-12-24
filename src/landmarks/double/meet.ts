import { ANKLE, HIP, type Pose, stand } from '../../anim/solve';
import type { V3 } from '../../anim/rig';
import { ease } from '../shows/kit';

/** What happens in the middle of the street, second by second. Both make the first gesture. Only one of them makes the second. */

/** The hands meet at CLAP. From BOOT on the other one is somebody else. */
export const CLAP = 0.72, BOOT = 1.9, SHOWN = 3.0, LOOKS = 3.7;
/** With the left boot at hand: both are out at PAIR, one goes over at GIVE. Without: the shoulders go up at PITY. */
export const PAIR = 4.9, GIVE = 6.1, KEEP = 6.9, NOD = 7.4, FULL = 8.8, PITY = 5.1, AWAY = 6.7, SHORT = 7.6, ONLY = 1.8;
/** Where the palm of the right hand is when they meet, ahead and to the right: the middle of the street lies between two of them. */
export const PALM: V3 = [0.43, 1.46, 0.13];
/** A boot held out by its rim. */
export const OUT_R: V3 = [0.4, 1.14, 0.12], OUT_L: V3 = [0.36, 1.12, -0.12];
const BACK_R: V3 = [-0.17, 1.0, 0.2], BACK_L: V3 = [-0.17, 1.0, -0.2], SIDE = (k: number): V3 => [0.05, 0.86, 0.26 * k];

const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** Hand `i` on its way between places, each with the second it is reached and how long the way takes. A detour to the side keeps it out of the body. */
function way(t: number, i: 0 | 1, l: readonly (readonly [number, number, V3])[]): V3 { let p = SIDE(i ? -1 : 1); for (const [at, long, to] of l) { const k = ease(t, at - long, at), q = mix(p, to, k), out = Math.sin(k * Math.PI) * 0.09 * (i ? -1 : 1); if (k > 0) p = [q[0], q[1], q[2] + (Math.sign(to[0]) !== Math.sign(p[0]) ? out : 0)]; } return p; }

/** The one gesture both of them make. */
function five(p: Pose, t: number) {
  const up = ease(t, 0.05, 0.42) * (1 - ease(t, 1.05, 1.65)); if (up <= 0) return;
  const back = ease(t, 0.12, 0.42) * (1 - ease(t, 0.42, CLAP - 0.07)), wrist: V3 = [PALM[0] - 0.045 - 0.27 * back - 0.05 * ease(t, CLAP + 0.08, CLAP + 0.26), PALM[1] - 0.085 + 0.03 * back, PALM[2] + 0.12 * back];
  p.hands[0] = mix(SIDE(1), wrist, up); if (up > 0.35) { p.palm = [[1, 0.05, 0], null]; p.tips = [[0.02, 1, 0.1], null]; p.grip = [0.02, 0.27]; }
  p.twist = 0.12 * up - 0.3 * back; p.lean = 0.05 * up - 0.03 * back; p.shrug = [[0.2 * up, 0.08 * up], [0, 0]];
}
/** Which of three meetings it is. */
export type Kind = 'full' | 'short' | 'only';
export const lengthOf = (k: Kind) => (k === 'full' ? FULL : k === 'short' ? SHORT : ONLY);

/** The player. */
export function mine(t: number, kind: Kind, sway: number): Pose {
  const p = stand(); p.hip = [0, HIP, 0]; p.feet = [[0.03, ANKLE, 0.11], [-0.03, ANKLE, -0.11]]; p.tilt = 0.015 * sway; five(p, t);
  if (kind === 'only') return p;
  p.look = 0.24 * ease(t, SHOWN - 0.2, SHOWN + 0.3) * (1 - ease(t, kind === 'full' ? KEEP + 0.4 : AWAY - 0.2, kind === 'full' ? KEEP + 0.9 : AWAY + 0.3));
  if (kind === 'full') {
    p.hands[1] = way(t, 1, [[PAIR - 0.75, 0.6, BACK_L], [PAIR, 0.65, OUT_L]]); if (t > PAIR - 0.4) { p.bar = [null, [0, 0, -1]]; p.grip = [0.25, 0.9]; }
    const r = way(t, 0, [[GIVE, 0.6, OUT_R]]); if (t > GIVE - 0.6) { p.hands[0] = r; p.bar = [t > GIVE - 0.25 ? [0, 0, 1] : null, [0, 0, -1]]; p.grip = [t > GIVE - 0.1 ? 0.9 : 0.15, 0.9]; }
  } else if (t > LOOKS + 0.3) { // empty hands, and nothing to say about them
    const k = ease(t, LOOKS + 0.4, LOOKS + 0.9) * (1 - ease(t, AWAY - 0.4, AWAY)); if (k > 0) { p.hands = [mix(SIDE(1), [0.27, 1.0, 0.25], k), mix(SIDE(-1), [0.27, 1.0, -0.25], k)]; p.palm = [[0, 1, 0], [0, 1, 0]]; p.tips = [[1, 0, 0.35], [1, 0, -0.35]]; p.grip = [0.14, 0.14]; p.hold = [k, k]; }
  }
  return p;
}

/** The other one. The same, and then not. */
export function theirs(t: number, kind: Kind, sway: number): Pose {
  if (kind === 'only' || t < BOOT) return mine(t, 'only', sway);
  const p = stand(); p.hip = [0, HIP, 0]; p.feet = [[0.03, ANKLE, 0.11], [-0.03, ANKLE, -0.11]]; p.tilt = -0.015 * sway;
  const away = kind === 'full' ? GIVE + 0.35 : AWAY;
  p.hands[0] = way(t, 0, kind === 'full' ? [[SHOWN - 0.6, 0.55, BACK_R], [SHOWN, 0.55, OUT_R], [PAIR, 0.4, [0.44, 1.14, 0.1]], [away + 0.4, 0.6, SIDE(1)]] : [[SHOWN - 0.6, 0.55, BACK_R], [SHOWN, 0.55, OUT_R], [PITY, 0.5, [0.27, 1.02, 0.24]], [away, 0.6, BACK_R], [away + 0.6, 0.5, SIDE(1)]]);
  if (t > SHOWN - 0.6 && t < (kind === 'full' ? GIVE : away + 0.1)) { p.bar = [[0, 0, 1], null]; p.grip = [0.9, 0.27]; }
  p.twist = -0.22 * (ease(t, BOOT, SHOWN - 0.6) - ease(t, SHOWN - 0.6, SHOWN));
  if (kind === 'full') p.look = 0.3 * ease(t, PAIR - 0.3, PAIR + 0.2) * (1 - ease(t, KEEP - 0.2, KEEP + 0.2)) + 0.32 * Math.sin(Math.PI * ease(t, NOD, NOD + 0.6));
  else { // down at one hand, down at the other, and up go the shoulders
    p.look = 0.42 * ease(t, LOOKS, LOOKS + 0.35) * (1 - ease(t, PITY - 0.35, PITY)); p.face = 0.3 * ease(t, LOOKS + 0.1, LOOKS + 0.4) - 0.6 * ease(t, LOOKS + 0.65, LOOKS + 1) + 0.3 * ease(t, PITY - 0.35, PITY);
    const k = ease(t, PITY - 0.3, PITY) * (1 - ease(t, PITY + 0.75, PITY + 1.15)); p.shrug = [[0.42 * k, 0], [0.42 * k, 0]]; p.tilt = 0.17 * k; if (k > 0) { p.hands[1] = mix(SIDE(-1), [0.27, 1.05, -0.3], k); p.palm = [null, [0, 1, 0]]; p.tips = [null, [1, 0, -0.45]]; p.hold = [1, k]; p.grip = [0.9, 0.1]; }
  }
  return p;
}
