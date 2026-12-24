import { Sketch } from '../../anim/modes';
import type { Pose } from '../../anim/solve';
import type { Emote } from '../../game/emotes';

const S = new Sketch(), { sin, cos, abs, min, max, PI } = Math;
/** Arms straight ahead, the backs of the hands together: a sea lion that wants a herring. Chin up for the bark. */
function pose(t: number): Pose {
  S.rest(); const p = S.p, k = min(1, t / 0.25) * min(1, max(0, (2.5 - t) / 0.3)), c = abs(sin(((t - 0.28) * PI) / 0.36)), o = 0.035 + 0.13 * c, up = t > 0.55 && t < 1.05 ? sin(((t - 0.55) / 0.5) * PI) : 0;
  S.hand(0, 0.42 * k + 0.05, 1.02 + 0.14 * k + 0.02 * c, (0.03 + o) * k + 0.22 * (1 - k)).hand(1, 0.42 * k + 0.05, 1.02 + 0.14 * k + 0.02 * c, -(0.03 + o) * k - 0.22 * (1 - k)).bend(0, -0.35, -1, 0.35).bend(1, -0.35, -1, -0.35).palm(0, 0, 0.1, 1).palm(1, 0, 0.1, -1).tips(0, 1, -0.25, 0).tips(1, 1, -0.25, 0);
  p.grip[0] = p.grip[1] = 0.05; p.lean = -0.05 * k - 0.08 * up; p.look = (0.22 + 0.3 * up) * k; p.tilt = 0.05 * sin(t * 5); p.hips[1] = 0.12 * sin(t * 8.7) * k; void cos; return p;
}
export const ORK: Emote = { id: 'ork', name: 'Ork', need: { quest: 'seventeen', text: 'Party of seventeen' }, length: 2.5, walks: true, sound: [0.28, 0.64, 1.0, 1.36, 1.72].map((t) => ['clap', t]), icon: 'M2.6 19.4c4.4.6 9 .2 12-2.6 2.3-2.2 1.9-5.4.9-7.6-.7-1.700.3-4.200 2.300-4.200 1.500 0 2.500.9 3.400 2.200l-2.800.9c.3 4-.1 8.100-3.400 10.700M12.200 14.600l-1.600 4.800 3-.8M18.100 6.500h.01', pose };
