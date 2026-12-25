import { nail, type Drive } from './drive';
import { at, mix, row, span, take, type Row } from './moves';
import { HOW, type Kind } from './shots';

const { min, max } = Math, smooth = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** A shot from the press to the end of the follow-through, as far as the body is concerned. */
export interface Swing {
  kind: Kind; rise: number;
  /** Seconds since it began. */
  t: number;
  /** Seconds since the ball left, or -1, and the place in the motion of the arms at that moment. */
  out: number; from: number;
  /** What came of it: 1, -1, or 0 while nobody knows, and for how long it has been known. */
  end: number; since: number;
  /** Which of the ways to take it. */
  way?: number;
  /** What the legs do in a jump shot: 0 hang, 1 one of them kicks back, 2 hardly leave the ground, wide apart. And how long the arm stays up: 0 until one knows, 1 only for a moment, 2 until one knows, and the whole body leans the way the ball should go. */
  legs?: number; stays?: number;
  /** On the way to the ring. */
  drive: Drive | null;
}
/** Seconds in the motion for the arms (they stay up when nobody lets go, and hurry when somebody does so early) and for the legs. */
export function moment(m: Swing): [number, number] {
  const legs = m.t - m.rise, over = max(0, legs);
  if (m.out < 0) return [legs < 0 ? (m.kind === 'catch' ? legs * (0.62 / 0.52) : legs) : -0.27 * smooth(0.25, 0.6, over), legs < 0 && m.kind === 'catch' ? legs * (0.62 / 0.52) : legs];
  const u = min(0.1, m.out) / 0.1;
  return [m.out >= 0.1 ? m.out : m.from + (0.1 - m.from) * u, legs];
}
const A = row(), Z = row();
/** Not every jump shot has the same legs. Hips, back and arms stay what they are, or the ball would leave from somewhere else. */
function ways(m: Swing, t: number, r: Row) {
  const air = smooth(-0.24, -0.08, t) * (1 - smooth(0.1, 0.26, t)), R = at.feet(r, 0), L = at.feet(r, 1);
  if (m.legs === 1) at.foot(r, 0, R[0] - 0.2 * air, R[2], R[1] + 0.1 * air, at.toe(r, 0) - 0.35 * air); // the right shin swings back
  else { const w = smooth(-0.6, -0.3, t) * (1 - smooth(0.7, 1.1, t)); at.foot(r, 0, R[0] - 0.05 * w, R[2] + 0.05 * w, R[1] - 0.06 * air); at.foot(r, 1, L[0] - 0.02 * w, L[2] - 0.05 * w, L[1] - 0.06 * air); }
}
/** What the body does right now. `size` is the height of the figure: 1 is the player. */
export function motion(m: Swing, out: Row, size = 1): Row {
  const how = HOW[m.kind], [arms, legs] = moment(m), last = span(how.move)[1], up = how.move === 'back' || how.move === 'dunk' ? last : 0.62;
  // The arm stays up until it is known what comes of it. Then it comes down, after a miss with the shoulders.
  // It is never quite still: it sinks a little while the ball flies.
  const flown = m.out - (m.end ? m.since : 0), slow = m.out > up && up < last ? min(0.13, max(0, flown - up) * 0.17) : 0;
  take(how.move, m.out < 0 ? arms : min(up, arms) + slow, out, legs);
  if (how.move === 'jump' && m.legs) ways(m, legs, out);
  // Some are sure at once and let the arm fall. Others help the ball along with the whole body.
  const fell = m.stays === 1 && up < last ? max(0, flown - 0.8) : 0;
  if (fell > 0) take(how.move, min(last, up + slow + fell * 0.8), out);
  if (m.stays === 2 && up < last && m.out > 0.3) { const w = smooth(0.3, 0.8, flown) * (1 - smooth(0, 0.35, m.end ? m.since : 0)); at.tilt(out, 0.23 * w * (m.legs === 1 ? -1 : 1)); }
  if (m.end && m.out > up && up < last) {
    take(how.move, min(last, up + slow + m.since * 0.8), A);
    // Not the same each time: a miss is the shoulders, or the head when it was the iron; a good one mostly nothing at all, sometimes a fist or both arms.
    const then = how.move === 'layup' ? null : m.end < 0 ? (m.way ? 'argh' : 'sag') : m.way === 1 ? 'fist' : m.way === 2 ? 'arms' : null;
    if (then) mix(A, take(then, m.since, Z), 1, A);
    if (!then && fell > 0) return out;
    mix(out, A, smooth(0, fell > 0 ? 0.32 : 0.12, m.since), out);
  }
  if (m.drive) nail(m.drive, m.t, out, size);
  return out;
}
