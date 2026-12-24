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
  take(how.move, m.out < 0 ? arms : min(up, arms), out, legs);
  if (m.end && m.out > up && up < last) {
    take(how.move, min(last, up + m.since * 0.8), A);
    if (m.end < 0 && how.move !== 'layup') mix(A, take('sag', m.since, Z), 1, A);
    mix(out, A, smooth(0, 0.12, m.since), out);
  }
  if (m.drive) nail(m.drive, m.t, out, size);
  return out;
}
