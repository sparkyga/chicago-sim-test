import type { Fly } from './batting';
import { both, type Shot } from './eye';
import { ahead, back } from './plate';
import type { Side } from './swing';
import type { Venue } from './venue';

/** Where the camera is at every moment of a round. Only places and lenses; the springs are in eye.ts. */
const { min, max, hypot } = Math, clamp = (v: number) => min(1, max(0, v)), soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
type V = { x: number; y: number; z: number };
const between = (a: V, b: V, k: number): V => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k) });
/** A place on the field: metres toward centre, to the right, and up. */
const spots = (v: Venue) => { const y = v.flat(v.d.x, v.d.z); return (f: number, r: number, up: number): V => { const [x, z] = ahead(v.d, f, r); return { x, y: y + up, z }; }; };

export interface Scene {
  phase: string; t: number; side: Side; first: boolean; eyes: V; /** Where bat and ball meet, while they do. */ gaze: (V & { k: number }) | null; fly: Fly | null; cut: Shot | null;
  /** Thumbs and messages need the lower part of the screen. */
  small: boolean;
}
/** The batter from behind, the pitcher large in front of both boards. */
export function atBat(v: Venue, s: Side, aspect: number, small: boolean): Shot {
  const spot = spots(v);
  // The board is on the left whichever side one bats from.
  return aspect < 0.9 ? { eye: spot(-10, 0.3 * s, 2.2), at: spot(18, -0.5 * s, small ? -1.25 : -0.4), fov: 28, rate: 5, turn: 8 } : { eye: spot(-9.5, s > 0 ? 0.5 : 0.3, 1.75), at: spot(18, s > 0 ? -0.7 : -0.6, small ? 1 : 1.45), fov: 25 * wide(aspect), rate: 5, turn: 8 };
}
/** The eyes stay on the pitcher and go some of the way down to the bat when it meets the ball. */
export function glance(e: V, rest: V, g: (V & { k: number }) | null): V {
  const l = g ? hypot(g.x - e.x, g.y - e.y, g.z - e.z) : 0;
  return g && l ? between(rest, { x: e.x + ((g.x - e.x) / l) * 18, y: e.y + ((g.y - e.y) / l) * 18, z: e.z + ((g.z - e.z) / l) * 18 }, 0.42 * g.k) : rest;
}
/** A window that is not as wide as usual gets more height. */
const wide = (a: number) => min(1.35, max(1, 1.6 / a));

export function shot(v: Venue, { phase, t, side: s, first, eyes, gaze: g, fly: f, cut, small }: Scene, aspect: number): Shot {
  const spot = spots(v), HOME = v.d, fieldY = v.flat;
  const tall = aspect < 0.9, w = wide(aspect), b = f?.ball;
  if (phase === 'title' && v.title) { const q = v.title(tall), k = 0.012 * t; return { eye: spot(mix(q.eye[0], q.at[0], k), mix(q.eye[1], q.at[1], k), q.eye[2]), at: spot(...q.at), fov: tall ? q.fov : q.fov * w, rate: 9, turn: 9 }; }
  if (phase === 'title') { const k = soft(2.4, 4, t); return { eye: spot(mix(-6.5, tall ? -10 : -9.5, k), mix(9, 0.4, k) * s, mix(5.2, tall ? 2.2 : 1.75, k)), at: spot(mix(60, 18, k), mix(-14, -0.7, k) * s, mix(tall ? 9 : 12, tall ? -0.4 : 1.45, k)), fov: tall ? mix(60, 28, k) : mix(46, 25, k) * w, rate: 6, turn: 9 }; } // the boards low enough for the title above them
  if (phase === 'hero') return tall ? { eye: spot(6.4, -2.6 * s, 1.15), at: spot(0.5, -0.9 * s, 1.05), fov: 44, rate: 3 } : { eye: spot(5.5, -2.6 * s, 1.1), at: spot(0.4, -0.75 * s, 1.35), fov: 34 * w, rate: 3 };
  // The card is on the right, or at the bottom of an upright screen.
  if (phase === 'over') return tall ? { eye: spot(5.4, 0.4 * s, 1.3), at: spot(0, -1.1 * s, 0.1), fov: 46, rate: 2 } : { eye: spot(5.2, -0.1, 1.25), at: spot(0.2, -1.05 * s - (small ? 2.6 : 1.5), 1.05), fov: 36 * w, rate: 2 };
  if (first) {
    const rest = spot(18, 0.6 * s, -0.4), lens = tall ? 66 : 56, near = b ? hypot(b.x - eyes.x, b.y - eyes.y, b.z - eyes.z) : 0, k = b ? soft(2, 13, near) : 0;
    // And then they go after the ball.
    const e = { x: eyes.x, y: eyes.y, z: eyes.z }, at = glance(e, rest, g);
    if (!f || !b || k < 0.01) return { eye: e, at, fov: lens, rate: 16, turn: g ? 22 : 12 };
    const q = f.long ? both(e, b, { x: f.x, y: fieldY(f.x, f.z) + (f.homer ? 4 : 1), z: f.z }, aspect, tall ? 34 : 24, tall ? 72 : 58) : { at: { x: b.x, y: max(b.y, fieldY(b.x, b.z) + 0.4), z: b.z }, fov: max(tall ? 34 : 24, lens * min(1, 40 / max(1, near))) };
    return { eye: e, at: between(at, q.at, k), fov: mix(lens, q.fov, k), rate: 16, turn: 12, lens: 6 };
  }
  const bat = atBat(v, s, aspect, small);
  if (!f || !b) return bat;
  const y0 = fieldY(b.x, b.z);
  if (phase === 'run') { // the camera only leans, and is back for the next pitch
    const k = soft(0.05, 0.6, f.t) * (1 - soft(1.7, 2.35, f.t)), l = hypot(b.x - bat.eye.x, b.z - bat.eye.z);
    return { eye: { ...bat.eye, y: bat.eye.y + 0.7 * k }, at: between(bat.at, { x: b.x, y: min(b.y, y0 + 0.30 * l), z: b.z }, 0.62 * k), fov: mix(bat.fov, tall ? 50 : 42, k), rate: 5, turn: 7, lens: 4 };
  }
  // Held upright, the thumbs take the lower third: ball and landing place between them and the messages.
  if (cut && tall) { const q = both(cut.eye, b, { x: f.x, y: cut.eye.y - 1.8, z: f.z }, aspect, 52, 80); return { eye: cut.eye, at: q.at, fov: q.fov, rate: 1, turn: 12, lens: 4 }; }
  if (cut) return { ...cut, at: between(cut.at, { x: b.x, y: b.y - 0.8, z: b.z }, mix(0.82, 0.45, soft(1, 9, b.y - cut.eye.y))), turn: 7 }; // more and more after the ball, so that it does not come down behind the panel
  if (f.long) {
    // Up and to the side opposite the ball, where its whole arc stands against the sky.
    const [, R] = back(HOME, f.x, f.z), eye = between(bat.eye, spot(-7, R > 0 ? -16.5 : 16.5, 10.3), soft(0, 1.2, f.t)), q = both(eye, b, { x: f.x, y: fieldY(f.x, f.z) + (f.homer ? 4 : 1), z: f.z }, aspect, tall ? 26 : 17 * w, tall ? 68 : 50);
    return { eye, at: q.at, fov: mix(bat.fov, q.fov, soft(0, 0.35, f.t)), rate: 6, turn: mix(6, 11, soft(0, 0.6, f.t)), lens: 8 };
  }
  // On the ground: stay, and turn after it.
  const d = hypot(b.x - HOME.x, b.z - HOME.z);
  return { eye: { ...bat.eye, y: bat.eye.y + 1.1 * soft(0.1, 1, f.t) }, at: between(bat.at, { x: b.x, y: max(y0 + 0.6, b.y), z: b.z }, soft(0.05, 0.4, f.t)), fov: max(tall ? 18 : 13, (tall ? 34 : 30) * min(1, 26 / max(1, d + 6))), rate: 4, turn: mix(6, 10, soft(0, 0.5, f.t)), lens: 5 };
}
