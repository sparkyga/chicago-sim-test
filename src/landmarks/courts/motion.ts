import { nail, type Drive } from './drive';
import { mix, row, span, take, type Row } from './moves';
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
/** What the body does right now. `size` is the height of the figure: 1 is the player. */
export function motion(m: Swing, out: Row, size = 1): Row {
  const how = HOW[m.kind], [arms, legs] = moment(m), last = span(how.move)[1], up = how.move === 'back' || how.move === 'dunk' ? last : 0.62;
  // The arm stays up until it is known what comes of it. Then it comes down, after a miss with the shoulders.
  // It is never quite still: it sinks a little while the ball flies.
  const flown = m.out - (m.end ? m.since : 0), slow = m.out > up && up < last ? min(0.13, max(0, flown - up) * 0.17) : 0;
  take(how.move, m.out < 0 ? arms : min(up, arms) + slow, out, legs);
  if (m.end && m.out > up && up < last) {
    take(how.move, min(last, up + slow + m.since * 0.8), A);
    // Not the same each time: a miss is the shoulders, or the head when it was the iron; a good one mostly nothing at all, sometimes a fist or both arms.
    const then = how.move === 'layup' ? null : m.end < 0 ? (m.way ? 'argh' : 'sag') : m.way === 1 ? 'fist' : m.way === 2 ? 'arms' : null;
    if (then) mix(A, take(then, m.since, Z), 1, A);
    mix(out, A, smooth(0, 0.12, m.since), out);
  }
  if (m.drive) nail(m.drive, m.t, out, size);
  return out;
}
