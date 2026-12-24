/** What people do with their hands and their time while nobody talks to them: slow loops of 12 to 25 seconds, uneven, with pauses, so that one can watch for a while before anything comes again.
 *  Most of them are for trunk, head and arms and lie on top of somebody who stands (`Person.over`); those marked WHOLE take the feet along (`Person.motion`).
 *  What is held is in game/trades.ts. A hand with a `bar` holds a thing that runs from the little finger to the thumb: a cup or a pole stands upright with [0, 1, 0].
 *  Look at them: node tests/tools/strip.mjs out.png --sides front,quarter --n 16 --to 16 trade:coffee */
import { alive, bell, drift, hand, ramp, span, tip } from './cut';
import { flow, type Stage } from './flow';
import { drawn } from './gestures';
import type { Sketch } from './modes';
import { B, type Body } from './rig';
import { nudge } from './solve';

const { sin, cos, max, PI } = Math, A = 0.075;
export type Fill = (s: Sketch) => void;
/** One pose on top of another. */
const on = (f: Fill, more: Fill): Fill => (s) => { f(s); more(s); };
/** The head: down, left, to the right side. */
const gaze = (s: Sketch, look: number, face = 0, tilt = 0) => { s.p.look = look; s.p.face = face; s.p.tilt = tilt; };
/** Everything a loop needs so that it lives: a breath and a wandering look, more of it where `free` says so. */
const live = (k = 1, seed = 0.3, more?: (t: number, b: Body) => void) => (t: number, b: Body) => { alive(b, t, k, seed, true); more?.(t, b); };
const loop = (stages: Stage[], top?: (t: number, b: Body) => void) => flow(stages, { back: 0, loose: true, top: top ?? live() });

// ---------------------------------------------------------------- something to drink --
const cup: Fill = (s) => { s.hand(0, 0.27, 1.12, 0.13).bar(0, 0.04, 1, -0.06).bend(0, -0.45, -1, 0.7); s.p.grip[0] = 0.72; };
const atLips: Fill = (s) => { s.hand(0, 0.205, 1.425, 0.035).bar(0, 0.02, 1, -0.05).bend(0, -0.1, -1, 0.75); s.p.grip[0] = 0.72; gaze(s, 0.3); s.p.lean = 0.05; };
/** Coffee to go: still too hot, then not any more. */
export const COFFEE = loop([
  { t: 0, p: on(cup, (s) => gaze(s, 0.05, 0.25)), hold: 2.6 }, { t: 0.8, p: atLips, hold: 1.7 }, { t: 1.5, p: on(cup, (s) => { s.hand(0, 0.26, 1.24, 0.09); gaze(s, 0.1, -0.2); }), hold: 1.6 },
  { t: 2.2, p: on(atLips, (s) => { s.hand(0, 0.165, 1.485, 0.03).bar(0, -0.62, 0.78, -0.05); gaze(s, -0.12); s.p.lean = -0.02; }), hold: 0.75 }, { t: 3.0, p: on(cup, (s) => { gaze(s, -0.12, 0.05); s.p.chest[1] = -0.05; }), hold: 1.2 },
  { t: 3.7, p: on(cup, (s) => { s.hand(1, 0.25, 1.09, 0.02).palm(1, -0.2, 0.2, 1).tips(1, 0.8, 0.2, 0.55); s.p.grip[1] = 0.55; gaze(s, 0.2, -0.3); }), hold: 5.2 }, { t: 4.6, p: on(cup, (s) => gaze(s, 0.05, 0.25)) },
], live(1, 0.4, (t, b) => { const u = t % 17.65, p = span(u, 3.5, 3.7, 4.0, 4.2) + span(u, 4.4, 4.55, 4.9, 5.1); if (p) { nudge(b, B.chest, -0.03 * p); b.solve(); } tip(b, 0.25 * drift(t * 0.8, 0.2) * (1 - span(u, 3, 3.4, 5.2, 5.6)), 0); }));
/** Holding it, while one listens or talks with the other hand. */
export const CUP_STILL = loop([{ t: 0, p: cup, hold: 4 }, { t: 1, p: on(cup, (s) => s.hand(0, 0.26, 1.09, 0.15)), hold: 3 }, { t: 2, p: cup }]);

// ------------------------------------------------------------------------- to read --
const book: Fill = (s) => { s.hand(1, 0.285, 1.13, -0.1).palm(1, -0.62, 0.74, 0.12).tips(1, 0.62, 0.56, 0.5).bend(1, -0.45, -1, -0.5); s.p.grip[1] = 0.35; s.hand(0, 0.27, 1.1, 0.13).palm(0, -0.6, 0.7, -0.3).tips(0, 0.65, 0.5, -0.5).bend(0, -0.45, -1, 0.5); s.p.grip[0] = 0.4; gaze(s, 0.68, 0.03); s.p.lean = 0.05; };
/** A page, a page, a thought. */
export const READ = loop([
  { t: 0, p: book, hold: 5.5 }, { t: 0.35, p: on(book, (s) => { s.hand(0, 0.31, 1.17, 0.07).tips(0, 0.75, 0.1, -0.75).palm(0, -0.3, -0.9, 0); s.p.grip[0] = 0.25; s.p.point[0] = 0.6; }) }, { t: 0.7, p: on(book, (s) => { s.hand(0, 0.3, 1.2, -0.05).tips(0, 0.7, 0.1, -0.7).palm(0, 0, -1, -0.2); s.p.grip[0] = 0.25; }) }, { t: 1.15, p: book, hold: 5 },
  { t: 1.8, p: on(book, (s) => { s.hand(1, 0.27, 1.06, -0.12); s.hand(0, 0.14, 1.36, 0.06).palm(0, -0.6, 0.5, -0.4).tips(0, -0.1, 0.8, -0.5).bend(0, -0.2, -1, 0.6); s.p.grip[0] = 0.65; gaze(s, -0.12, 0.35, 0.08); }), hold: 2.4 }, { t: 2.5, p: on(book, (s) => gaze(s, 0.68, -0.04, 0.04)), hold: 5 }, { t: 3.4, p: book },
], live(0.7, 0.2, (t, b) => { const u = t % 21.3; tip(b, 0.06 * sin(t * 1.15) * (1 - span(u, 12, 12.6, 15, 15.4)), 0.02 * sin(t * 0.7)); }));
/** The book shut over a finger, against the chest. */
export const BOOK_STILL = loop([{ t: 0, p: (s) => { s.hand(1, 0.19, 1.12, -0.09).palm(1, -1, 0.1, 0.2).tips(1, 0.1, 0.55, 0.85).bend(1, -0.5, -0.8, -0.7); s.p.grip[1] = 0.4; }, hold: 6 }, { t: 1, p: (s) => { s.hand(1, 0.2, 1.1, -0.1).palm(1, -1, 0.1, 0.2).tips(1, 0.1, 0.55, 0.85).bend(1, -0.5, -0.8, -0.7); s.p.grip[1] = 0.4; }, hold: 3 }, { t: 2, p: (s) => { s.hand(1, 0.19, 1.12, -0.09).palm(1, -1, 0.1, 0.2).tips(1, 0.1, 0.55, 0.85).bend(1, -0.5, -0.8, -0.7); s.p.grip[1] = 0.4; } }]);

// -------------------------------------------------------------------- a broom: WHOLE --
/** Where the stick runs in the right fist: from the bristles up to the other end. */
function stick(s: Sketch, x: number, z: number, lean: number, side: number) { // the foot of the broom at x, z; the stick leans back by `lean` and to the right by `side`
  const y = 1.2, ux = -lean, uz = side, l = Math.hypot(ux, 1, uz), p = (h: number) => [x + (ux / l) * h, 0.03 + h / l, z + (uz / l) * h] as const, lo = p(y - 0.25), hi = p(y + 0.11);
  s.hand(0, ...lo).bar(0, ux, 1, uz).hand(1, ...hi).bar(1, ux, 1, uz); s.p.grip[0] = s.p.grip[1] = 0.95;
}
/** Eight or nine strokes, then a look at how much is left, chin on the hands. */
export const SWEEP = drawn((s, t) => {
  const L = 21, u = t % L, p = s.p, work = span(u, 0.2, 0.9, 11.6, 12.3) + span(u, 16.2, 16.9, 20.4, 20.9), a = u * (2 * PI / 1.35), w = cos(a), far = 0.5 + 0.5 * w, rest = 1 - work, step = Math.floor(u / 2.7) % 2 ? 1 : -1;
  // A stroke goes from the right across to the left, quick there and slow back; the weight goes along.
  const q = sin(a) + 0.25 * sin(2 * a), z = (0.02 - 0.3 * q) * work + 0.1 * rest, x = 0.67 * work + 0.36 * rest + 0.05 * w * work;
  s.hip(0.01 * w * work, 0.9 - 0.028 * work - 0.01 * far * work, -0.05 * q * work + 0.03 * rest); p.lean = 0.2 * work + 0.07 * rest; p.twist = 0.3 * q * work - 0.05 * rest; p.hips[0] = 0.12 * q * work; p.hips[2] = 0.05 * q * work - 0.05 * rest;
  p.look = 0.62 * work + 0.1 * rest; p.face = 0.2 * q * work + 0.5 * drift(t * 0.9, 0.3) * rest;
  s.foot(0, 0.06 + 0.06 * step * work, A, 0.15, 0, 0.15).foot(1, -0.04 - 0.05 * step * work, A, -0.14, 0, 0.12);
  // Lifted a little on the way back.
  stick(s, x, z, 0.3 * work + 0.1 * rest, 0.2 * work + (0.24 * q - 0.1) * work + 0.02 * rest);
  const up = 0.05 * max(0, -cos(a)) * work + 0.02 * rest; p.hands[0][1] += up; p.hands[1][1] += up;
}, { top: live(0.8, 0.6, (t, b) => { const u = t % 21, wipe = span(u, 13.2, 13.7, 14.9, 15.3); if (wipe) { const h = B.head * 3; hand(b, 1, { at: [b.p[h] + 0.12, b.p[h + 1] + 0.15, b.p[h + 2] - 0.02 + 0.05 * sin(t * 6)], palm: [-1, 0, 0], tips: [0, 0.35, 1], bend: [0, -0.3, -1], k: wipe }); } }) });
/** Upright beside the foot, one hand on it. */
export const POLE_STILL = loop([{ t: 0, p: (s) => { s.hand(0, 0.24, 1.12, 0.27).bar(0, 0.02, 1, 0.02).bend(0, -0.5, -0.8, 0.8); s.p.grip[0] = 0.95; }, hold: 5 }, { t: 1, p: (s) => { s.hand(0, 0.24, 1.14, 0.265).bar(0, 0.03, 1, 0.01).bend(0, -0.5, -0.8, 0.8); s.p.grip[0] = 0.95; }, hold: 4 }, { t: 2, p: (s) => { s.hand(0, 0.24, 1.12, 0.27).bar(0, 0.02, 1, 0.02).bend(0, -0.5, -0.8, 0.8); s.p.grip[0] = 0.95; } }]);

// ----------------------------------------------------------- a pole one leans on --
const poled: Fill = (s) => { s.hand(0, 0.24, 1.16, 0.2).bar(0, 0.02, 1, 0.0).bend(0, -0.4, -0.9, 0.8); s.p.grip[0] = 0.95; };
const leant: Fill = (s) => { poled(s); s.hand(0, 0.24, 1.3, 0.12).hand(1, 0.23, 1.385, 0.1).palm(1, 0, -1, 0.1).tips(1, 0.2, -0.05, 1).bend(1, -0.1, -0.5, -1); s.p.grip[1] = 0.45; s.p.lean = 0.12; s.p.chest[2] = 0.05; };
/** A fork, and the farm around it. Both hands on it, a hand across the brow, a look at the animals. */
export const LEAN_ON = loop([
  { t: 0, p: on(leant, (s) => gaze(s, 0.02, 0.4)), hold: 6 }, { t: 0.9, p: on(leant, (s) => { s.hand(1, 0.225, 1.4, 0.1); gaze(s, 0.12, -0.45, -0.05); }), hold: 5 }, { t: 1.7, p: on(poled, (s) => { s.hand(1, 0.15, 1.62, -0.04).palm(1, -1, 0, 0.1).tips(1, 0, 0.4, 1).bend(1, 0, -0.2, -1); s.p.grip[1] = 0.15; gaze(s, -0.05, 0.1); }), hold: 0.2 }, { t: 2.15, p: on(poled, (s) => { s.hand(1, 0.14, 1.63, -0.16).palm(1, -1, 0, 0.1).tips(1, 0, 0.4, 1).bend(1, 0, -0.2, -1); s.p.grip[1] = 0.15; gaze(s, -0.05, 0.1); }) },
  { t: 2.9, p: on(poled, (s) => { s.hand(1, 0.02, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); s.p.grip[1] = 0.12; gaze(s, 0, 0.6); }), hold: 5.5 }, { t: 3.9, p: on(leant, (s) => gaze(s, 0.02, 0.4)) },
], live(1, 0.7, (t, b) => tip(b, 0.3 * drift(t * 0.7, 0.6), 0.03 * sin(t * 0.8))));
const aside: Fill = (s) => { poled(s); s.hand(0, 0.2, 1.13, 0.36).bend(0, -0.6, -0.8, 0.6); };
/** A sign on a pole that nobody needs just now: it is turned round, and round again, and somebody is let through who is not there. */
export const FLAGGING = loop([
  { t: 0, p: on(aside, (s) => { s.hand(1, 0.02, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); gaze(s, 0, 0.5); }), hold: 5 }, { t: 0.8, p: on(aside, (s) => { s.hand(1, 0.05, 0.865, -0.265); gaze(s, 0, -0.6); }), hold: 1.2 },
  { t: 1.4, p: on(aside, (s) => { s.hand(1, 0.36, 1.18, -0.34).palm(1, -0.2, 0.9, 0.4).tips(1, 1, 0.1, -0.2).bend(1, -0.5, -1, -0.5); s.p.grip[1] = 0.1; s.p.twist = -0.1; gaze(s, 0.02, -0.35); }) }, { t: 1.8, p: on(aside, (s) => { s.hand(1, 0.2, 1.3, 0.02).palm(1, -0.6, 0.6, 0.4).tips(1, 0.3, 0.3, 1).bend(1, -0.3, -1, -0.8); s.p.grip[1] = 0.1; s.p.twist = 0.06; gaze(s, 0.02, 0.05); }) }, { t: 2.25, p: on(aside, (s) => { s.hand(1, 0.36, 1.18, -0.34).palm(1, -0.2, 0.9, 0.4).tips(1, 1, 0.1, -0.2).bend(1, -0.5, -1, -0.5); s.p.grip[1] = 0.1; s.p.twist = -0.1; gaze(s, 0.02, -0.2); }) }, { t: 2.65, p: on(aside, (s) => { s.hand(1, 0.21, 1.28, 0.0).palm(1, -0.6, 0.6, 0.4).tips(1, 0.3, 0.3, 1).bend(1, -0.3, -1, -0.8); s.p.grip[1] = 0.1; gaze(s, 0.02, 0.2); }) },
  { t: 3.4, p: on(aside, (s) => gaze(s, 0.1, 0.4)), hold: 4 }, { t: 4.1, p: on(aside, (s) => { s.hand(1, 0.17, 1.49, 0.02).palm(1, -1, 0, 0).tips(1, 0, 0.75, 0.6).bend(1, 0.1, -0.6, -1); s.p.grip[1] = 0.3; gaze(s, -0.3, 0.1); s.p.chest[1] = -0.1; }), hold: 1.6 }, { t: 4.9, p: on(aside, (s) => gaze(s, 0.2, 0.2)), hold: 3 }, { t: 5.7, p: on(aside, (s) => { s.hand(1, 0.02, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); gaze(s, 0, 0.5); }) },
], live(1, 0.1));

// -------------------------------------------------------------------- lists and clocks --
const board: Fill = (s) => { s.hand(1, 0.23, 1.1, -0.16).palm(1, -0.25, 0.95, 0.15).tips(1, 0.85, 0.1, 0.55).bend(1, -0.6, -1, -0.45); s.p.grip[1] = 0.6; };
const write: Fill = (s) => { board(s); s.hand(0, 0.29, 1.19, 0.09).palm(0, -0.3, -0.9, -0.3).tips(0, 0.45, -0.35, -0.85).bend(0, -0.4, -0.9, 0.8); s.p.grip[0] = 0.75; gaze(s, 0.62, 0.08); s.p.lean = 0.06; };
/** Looks, counts with the pen, writes it down, looks again and does not quite believe it. */
export const LIST = loop([
  { t: 0, p: write, hold: 3.4 }, { t: 0.7, p: on(board, (s) => { s.hand(0, 0.38, 1.33, 0.2).palm(0, -0.1, -0.8, -0.6).tips(0, 1, 0.1, 0).bend(0, -0.3, -1, 0.7); s.p.grip[0] = 0.85; s.p.point[0] = 0.8; gaze(s, 0, 0.35); }), hold: 3 }, { t: 1.4, p: write, hold: 2 },
  { t: 2.1, p: on(board, (s) => { s.hand(0, 0.135, 1.62, 0.055).palm(0, -0.25, -0.95, 0).tips(0, 0.1, 0.05, -1).bend(0, 0.05, -0.3, 1); s.p.grip[0] = 0.12; gaze(s, 0, -0.5); s.p.twist = -0.12; }), hold: 4 }, { t: 2.9, p: on(board, (s) => { s.hand(0, 0.19, 1.31, 0.07).palm(0, -0.8, 0, -0.5).tips(0, 0, 0.75, -0.6).bend(0, -0.4, -1, 0.6); s.p.grip[0] = 0.8; gaze(s, 0.4, 0, 0.1); }), hold: 2.5 }, { t: 3.6, p: write },
], live(0.8, 0.5, (t, b) => {
  const u = t % 18.5, w = span(u, 0.1, 0.3, 3.2, 3.5) + span(u, 7.8, 8.1, 9.7, 9.9), c = span(u, 4.2, 4.4, 6.9, 7.1), h = B.handR * 3, no = span(u, 16, 16.3, 17.4, 17.7);
  if (w) hand(b, 0, { at: [b.p[h] + 0.006 * sin(t * 17), b.p[h + 1], b.p[h + 2] - 0.02 + 0.022 * sin(t * 1.9) + 0.006 * cos(t * 23)], k: w }); if (c) { const q = max(0, sin(t * 6.5)) * c; hand(b, 0, { at: [b.p[h] + 0.03 * q, b.p[h + 1] - 0.02 * q, b.p[h + 2] - 0.09 + 0.09 * sin(u * 0.9)] }); tip(b, 0.22 * sin(u * 0.9 + 2) * c, 0.05 * q); } if (no) tip(b, 0.16 * sin(t * 8) * no, 0);
}));
/** The board against the hip. */
export const BOARD_STILL = loop([{ t: 0, p: on(board, (s) => s.hand(1, 0.17, 1.03, -0.21)), hold: 5 }, { t: 1, p: on(board, (s) => s.hand(1, 0.18, 1.04, -0.2)), hold: 4 }, { t: 2, p: on(board, (s) => s.hand(1, 0.17, 1.03, -0.21)) }]);
const watch: Fill = (s) => { s.hand(0, 0.27, 1.17, 0.07).palm(0, -0.8, 0.6, -0.1).tips(0, 0.5, 0.6, -0.6).bend(0, -0.45, -1, 0.5); s.p.grip[0] = 0.65; };
/** A stopwatch: out over the water, down on the dial, a click, out again. The clock does not mind. */
export const TIME = loop([
  { t: 0, p: on(watch, (s) => { s.hand(1, 0.03, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); gaze(s, -0.02, 0.5); }), hold: 4.2 }, { t: 0.5, p: on(watch, (s) => { s.hand(1, 0.03, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); gaze(s, 0.7, 0.05); }), hold: 1.7 }, { t: 1, p: on(watch, (s) => gaze(s, 0, -0.35)), hold: 3 },
  { t: 1.8, p: on(watch, (s) => { s.hand(0, 0.27, 1.26, 0.12); s.hand(1, 0.14, 1.62, -0.05).palm(1, 0.25, -0.95, 0).tips(1, 0.1, 0.05, 1).bend(1, 0.05, -0.3, -1); s.p.grip[1] = 0.1; gaze(s, 0, 0.1); }), hold: 3.4 }, { t: 2.5, p: on(watch, (s) => gaze(s, 0.68, 0.05)), hold: 1.8 }, { t: 3.3, p: on(watch, (s) => { s.hand(1, 0.03, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); gaze(s, -0.02, 0.5); }) },
], live(0.9, 0.9, (t, b) => { const u = t % 17.4; tip(b, 0, 0.1 * bell(u, 5.7, 0.35) + 0.1 * bell(u, 16, 0.35)); }));
export const WATCH_STILL = loop([{ t: 0, p: on(watch, (s) => s.hand(0, 0.24, 1.08, 0.12)), hold: 5 }, { t: 1, p: on(watch, (s) => s.hand(0, 0.24, 1.1, 0.11)), hold: 4 }, { t: 2, p: on(watch, (s) => s.hand(0, 0.24, 1.08, 0.12)) }]);

// ------------------------------------------------------------------------ talking to others --
/** On the phone, and the other end does most of the talking. */
export const CALL = loop([
  { t: 0, p: (s) => { s.hand(0, 0.06, 1.51, 0.165).palm(0, 0.1, 0, -1).tips(0, 0.05, 1, 0.05).bend(0, 0.25, -1, 0.7); s.p.grip[0] = 0.5; gaze(s, 0.2, -0.15, 0.1); s.hand(1, 0.02, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); }, hold: 4.5 },
  { t: 0.6, p: (s) => { s.hand(0, 0.06, 1.51, 0.165).palm(0, 0.1, 0, -1).tips(0, 0.05, 1, 0.05).bend(0, 0.25, -1, 0.7); s.p.grip[0] = 0.5; gaze(s, 0, 0.3, 0.06); s.hand(1, 0.33, 1.12, -0.3).palm(1, -0.1, 1, 0).tips(1, 0.9, 0.1, -0.4).bend(1, -0.6, -1, -0.4); s.p.grip[1] = 0.1; }, hold: 1.7 }, { t: 1.1, p: (s) => { s.hand(0, 0.06, 1.51, 0.165).palm(0, 0.1, 0, -1).tips(0, 0.05, 1, 0.05).bend(0, 0.25, -1, 0.7); s.p.grip[0] = 0.5; gaze(s, 0.35, 0.1, 0.1); s.hand(1, 0.36, 0.98, -0.2).palm(1, 0, -1, 0).tips(1, 1, -0.3, 0).bend(1, -0.6, -1, -0.4); s.p.grip[1] = 0.7; s.p.point[1] = 1; }, hold: 1.6 },
  { t: 1.8, p: (s) => { s.hand(0, 0.06, 1.51, 0.165).palm(0, 0.1, 0, -1).tips(0, 0.05, 1, 0.05).bend(0, 0.25, -1, 0.7); s.p.grip[0] = 0.5; gaze(s, 0.1, -0.45, 0.12); }, hold: 5 }, { t: 2.5, p: (s) => { s.hand(0, 0.06, 1.51, 0.165).palm(0, 0.1, 0, -1).tips(0, 0.05, 1, 0.05).bend(0, 0.25, -1, 0.7); s.p.grip[0] = 0.5; s.hand(1, 0.14, 1.6, -0.03).palm(1, -1, 0, 0.1).tips(1, 0, 0.5, 0.9).bend(1, 0.1, -0.5, -1); s.p.grip[1] = 0.2; gaze(s, 0.45, 0, 0.05); s.p.lean = 0.06; }, hold: 1.8 },
  { t: 3.3, p: (s) => { s.hand(0, 0.06, 1.51, 0.165).palm(0, 0.1, 0, -1).tips(0, 0.05, 1, 0.05).bend(0, 0.25, -1, 0.7); s.p.grip[0] = 0.5; gaze(s, 0.2, -0.15, 0.1); s.hand(1, 0.02, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); } },
], live(1, 0.35, (t, b) => { const u = t % 18, n = span(u, 1, 1.2, 2.2, 2.5) + span(u, 11, 11.2, 12, 12.3), h = B.handL * 3, w = span(u, 5.2, 5.4, 6.6, 6.8) + span(u, 7.4, 7.6, 8.9, 9.1); if (n) tip(b, 0, 0.09 * max(0, sin(t * 9)) * n); if (w) hand(b, 1, { at: [b.p[h], b.p[h + 1] - 0.05 * max(0, sin(t * 7.5)) * w, b.p[h + 2]] }); }));
/** A radio on a cord: a word into it, an answer that takes its time. */
export const RADIO = loop([
  { t: 0, p: (s) => { s.hand(0, 0.24, 1.08, 0.13).bar(0, 0.1, 1, -0.1).bend(0, -0.45, -1, 0.7); s.p.grip[0] = 0.8; gaze(s, 0.0, 0.45); }, hold: 6 }, { t: 0.6, p: (s) => { s.hand(0, 0.19, 1.43, 0.07).bar(0, -0.15, 1, 0.05).bend(0, 0, -1, 0.7); s.p.grip[0] = 0.8; gaze(s, 0.12, -0.2, 0.05); }, hold: 1.8 }, { t: 1.2, p: (s) => { s.hand(0, 0.12, 1.49, 0.15).bar(0, 0.05, 1, -0.05).bend(0, 0.1, -1, 0.8); s.p.grip[0] = 0.8; gaze(s, 0.1, 0.1, 0.14); }, hold: 2.4 },
  { t: 1.9, p: (s) => { s.hand(0, 0.24, 1.06, 0.14).bar(0, 0.1, 1, -0.1).bend(0, -0.45, -1, 0.7); s.p.grip[0] = 0.8; s.hand(1, 0.21, 1.17, 0.0).palm(1, -0.6, 0.6, 0.3).tips(1, 0.35, 0.2, 0.9).bend(1, -0.4, -0.8, -0.8); s.p.grip[1] = 0.4; gaze(s, 0.6, 0.1); }, hold: 1.4 }, { t: 2.6, p: (s) => { s.hand(0, 0.24, 1.08, 0.13).bar(0, 0.1, 1, -0.1).bend(0, -0.45, -1, 0.7); s.p.grip[0] = 0.8; gaze(s, -0.1, -0.5); }, hold: 4 }, { t: 3.5, p: (s) => { s.hand(0, 0.24, 1.08, 0.13).bar(0, 0.1, 1, -0.1).bend(0, -0.45, -1, 0.7); s.p.grip[0] = 0.8; gaze(s, 0.0, 0.45); } },
], live(1, 0.15, (t, b) => { const u = t % 19.1, w = span(u, 6.7, 6.9, 8.2, 8.4); if (w) tip(b, 0.03 * sin(t * 5) * w, 0.05 * sin(t * 11) * w); }));

// ------------------------------------------------------------------------- waiting for guests --
const folded: Fill = (s) => { s.hand(0, 0.19, 0.95, 0.035).hand(1, 0.175, 0.935, -0.035).tips(0, 0.15, -0.55, -0.8).tips(1, 0.2, -0.6, 0.8).palm(0, -1, 0, 0).palm(1, -1, 0, 0); };
/** Half way between the back and the front: round the hips, not through them. */
const beside: Fill = (s) => { s.hand(0, -0.02, 0.93, 0.3).hand(1, -0.02, 0.93, -0.3).bend(0, -0.8, 0, 0.8).bend(1, -0.8, 0, -0.8); };
const behind: Fill = (s) => { s.hand(0, -0.165, 0.94, 0.05).hand(1, -0.18, 0.92, -0.05).bend(0, -0.9, 0, 0.7).bend(1, -0.9, 0, -0.7).tips(0, -0.1, -0.5, -0.85).tips(1, -0.1, -0.5, 0.85); s.p.chest[1] = -0.04; };
/** Hands behind the back and the head far back: somebody who has looked up here every day for years and still does. */
export const DOME = loop([
  { t: 0, p: on(behind, (s) => gaze(s, 0, 0.3)), hold: 5 }, { t: 1.2, p: on(behind, (s) => { gaze(s, -1.15, 0.2, 0.05); s.p.lean = -0.1; }), hold: 4.5 }, { t: 2.2, p: on(behind, (s) => { gaze(s, -1.05, -0.35, -0.05); s.p.lean = -0.1; }), hold: 3 }, { t: 3.2, p: on(behind, (s) => gaze(s, 0.05, -0.3)), hold: 4 }, { t: 3.75, p: on(beside, (s) => gaze(s, 0.15, -0.1)) }, { t: 4.3, p: on(folded, (s) => gaze(s, 0.25, 0.05)), hold: 4.5 }, { t: 4.85, p: on(beside, (s) => gaze(s, 0.12, 0.2)) }, { t: 5.4, p: on(behind, (s) => gaze(s, 0, 0.3)) },
], live(1, 0.55));
/** This way, up the stairs; and a vest that has to sit right. */
export const WELCOME = loop([
  { t: 0, p: on(folded, (s) => gaze(s, 0, 0.35)), hold: 5 }, { t: 0.6, p: (s) => { s.hand(0, 0.34, 1.14, 0.42).palm(0, 0, 1, -0.1).tips(0, 0.7, 0.05, 0.7).bend(0, -0.6, -1, 0.3); s.p.grip[0] = 0.06; s.hand(1, 0.17, 0.98, -0.06).palm(1, -1, 0, 0).tips(1, 0.1, -0.3, 1); s.p.twist = -0.18; gaze(s, 0.02, 0.15, 0.06); s.p.lean = 0.06; }, hold: 1.5 }, { t: 1.4, p: on(folded, (s) => gaze(s, 0.05, -0.35)), hold: 5 },
  { t: 2.1, p: (s) => { s.hand(0, 0.155, 1.07, 0.085).hand(1, 0.155, 1.07, -0.085).palm(0, -1, 0, -0.3).palm(1, -1, 0, 0.3).tips(0, 0.05, -0.2, -1).tips(1, 0.05, -0.2, 1).bend(0, -0.3, -0.5, 1).bend(1, -0.3, -0.5, -1); s.p.grip[0] = s.p.grip[1] = 0.8; gaze(s, 0.7); }, hold: 0.7 }, { t: 2.6, p: (s) => { s.hand(0, 0.15, 0.98, 0.1).hand(1, 0.15, 0.98, -0.1).palm(0, -1, 0, -0.3).palm(1, -1, 0, 0.3).tips(0, 0.05, -0.2, -1).tips(1, 0.05, -0.2, 1).bend(0, -0.3, -0.5, 1).bend(1, -0.3, -0.5, -1); s.p.grip[0] = s.p.grip[1] = 0.8; gaze(s, 0.55); s.p.chest[1] = -0.05; } }, { t: 3.3, p: on(folded, (s) => gaze(s, -0.02, 0.1)), hold: 4 }, { t: 4.2, p: on(folded, (s) => gaze(s, 0, 0.35)) },
], live(1, 0.25, (t, b) => tip(b, 0.2 * drift(t * 0.8, 0.9), 0.1 * bell(t % 20.4, 6.4, 0.5))));

// ---------------------------------------------------------------------- crumbs, rags, leaves --
/** A bag in one hand, crumbs from the other: into the bag, a turn of the wrist, and a look at who gets there first. */
export const CRUMBS = (() => {
  const bag: Fill = (s) => { s.hand(1, 0.26, 1.04, -0.07).bar(1, 0.1, 1, 0.1).bend(1, -0.5, -1, -0.5); s.p.grip[1] = 0.75; };
  const dip: Fill = (s) => { bag(s); s.hand(0, 0.27, 1.19, -0.03).palm(0, -0.3, -0.3, -1).tips(0, 0.15, -1, -0.15).bend(0, -0.2, -0.6, 1); s.p.grip[0] = 0.6; gaze(s, 0.72, 0.06); s.p.lean = 0.05; }, back: Fill = (s) => { bag(s); s.hand(0, -0.08, 0.93, 0.33).bend(0, -1, -0.4, 0.4); s.p.grip[0] = 0.75; gaze(s, 0.3); s.p.twist = -0.16; s.p.lean = 0.06; }, gone: Fill = (s) => { bag(s); s.hand(0, 0.43, 1.06, 0.2).palm(0, 0.35, 0.9, -0.1).tips(0, 0.95, 0.15, -0.1).bend(0, -0.6, -1, 0.4); s.p.grip[0] = 0.05; gaze(s, 0.42, -0.02); s.p.twist = 0.14; s.p.lean = 0.12; };
  return loop([{ t: 0, p: dip, hold: 0.7 }, { t: 0.5, p: back }, { t: 0.82, p: gone, hold: 0.5 }, { t: 1.5, p: on(bag, (s) => { gaze(s, 0.4, 0.25, 0.05); }), hold: 3.6 }, { t: 2.1, p: dip, hold: 0.5 }, { t: 2.6, p: back }, { t: 2.92, p: gone, hold: 0.4 }, { t: 3.7, p: on(bag, (s) => { s.hand(0, 0.02, 1.0, 0.225).bend(0, -0.35, 0, 1).tips(0, 0.75, -0.45, -0.5).palm(0, 0, 0, -1); gaze(s, 0.35, -0.35); }), hold: 5.5 }, { t: 4.6, p: dip }], live(0.9, 0.8, (t, b) => { const u = t % 15.8, r = span(u, 0.05, 0.2, 0.6, 0.75) + span(u, 6.95, 7.1, 7.3, 7.45), h = B.handR * 3; if (r) hand(b, 0, { at: [b.p[h], b.p[h + 1] + 0.012 * sin(t * 21) * r, b.p[h + 2]] }); }));
})();
/** Oil on the hands. It has been there since the war. */
export const RAG = loop([
  { t: 0, p: (s) => { s.hand(0, 0.27, 1.07, 0.04).hand(1, 0.25, 1.05, -0.045).palm(0, -0.2, -0.6, -0.8).palm(1, -0.2, 0.6, 0.8).tips(0, 0.6, 0.1, -0.75).tips(1, 0.65, 0.15, 0.7).bend(0, -0.5, -0.9, 0.7).bend(1, -0.5, -0.9, -0.7); s.p.grip[0] = 0.65; s.p.grip[1] = 0.5; gaze(s, 0.6); }, hold: 4.2 }, { t: 0.6, p: (s) => { s.hand(0, 0.17, 1.02, 0.18).bend(0, -0.6, -0.9, 0.5); s.hand(1, 0.33, 1.2, -0.1).palm(1, -0.95, 0.25, 0.1).tips(1, 0.2, 0.9, 0.35).bend(1, -0.4, -1, -0.5); s.p.grip[0] = 0.75; s.p.grip[1] = 0.05; gaze(s, 0.42, -0.02, 0.08); }, hold: 1.6 },
  { t: 1.2, p: (s) => { s.hand(0, 0.27, 1.07, 0.04).hand(1, 0.25, 1.05, -0.045).palm(0, -0.2, -0.6, -0.8).palm(1, -0.2, 0.6, 0.8).tips(0, 0.6, 0.1, -0.75).tips(1, 0.65, 0.15, 0.7).bend(0, -0.5, -0.9, 0.7).bend(1, -0.5, -0.9, -0.7); s.p.grip[0] = 0.65; s.p.grip[1] = 0.5; gaze(s, 0.05, 0.45); }, hold: 3.6 }, { t: 2, p: (s) => { s.hand(0, 0.06, 0.88, 0.27); s.p.grip[0] = 0.75; s.hand(1, 0.02, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); gaze(s, -0.05, 0.3); }, hold: 6 },
  { t: 2.9, p: (s) => { s.hand(0, 0.27, 1.07, 0.04).hand(1, 0.25, 1.05, -0.045).palm(0, -0.2, -0.6, -0.8).palm(1, -0.2, 0.6, 0.8).tips(0, 0.6, 0.1, -0.75).tips(1, 0.65, 0.15, 0.7).bend(0, -0.5, -0.9, 0.7).bend(1, -0.5, -0.9, -0.7); s.p.grip[0] = 0.65; s.p.grip[1] = 0.5; gaze(s, 0.6); } },
], live(0.9, 0.45, (t, b) => { const u = t % 18.3, w = 1 - ramp(u, 4.2, 4.5) + span(u, 6.9, 7.2, 10.3, 10.8) + ramp(u, 18, 18.3), h = B.handR * 3; if (w > 0) hand(b, 0, { at: [b.p[h] + 0.028 * sin(t * 6.1) * w, b.p[h + 1] + 0.012 * cos(t * 6.1) * w, b.p[h + 2] + 0.018 * sin(t * 6.1) * w] }); }));
/** A spray bottle, a leaf turned over, and what it says there. */
export const LEAVES = loop([
  { t: 0, p: (s) => { s.hand(0, 0.33, 1.2, 0.14).bar(0, 0.1, 1, 0).bend(0, -0.35, -1, 0.7); s.p.grip[0] = 0.75; gaze(s, 0.25, 0.05); s.hand(1, 0.02, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); }, hold: 2.6 }, { t: 0.7, p: (s) => { s.hand(0, 0.32, 1.28, 0.3).bar(0, 0.1, 1, 0).bend(0, -0.35, -1, 0.7); s.p.grip[0] = 0.75; s.p.twist = -0.22; gaze(s, 0.12, -0.35); }, hold: 2 },
  { t: 1.6, p: (s) => { s.hand(0, 0.1, 0.9, 0.27).bar(0, 0.7, 0.5, 0); s.p.grip[0] = 0.75; s.hand(1, 0.4, 1.24, -0.1).palm(1, -0.2, 0.9, 0.3).tips(1, 0.9, 0.2, 0.1).bend(1, -0.4, -1, -0.5); s.p.grip[1] = 0.45; s.p.lean = 0.17; gaze(s, 0.3, 0.05, 0.1); }, hold: 3 }, { t: 2.3, p: (s) => { s.hand(0, 0.1, 0.9, 0.27).bar(0, 0.7, 0.5, 0); s.p.grip[0] = 0.75; s.hand(1, 0.4, 1.3, -0.08).palm(1, -0.8, -0.3, 0.4).tips(1, 0.5, 0.7, 0.3).bend(1, -0.4, -1, -0.5); s.p.grip[1] = 0.45; s.p.lean = 0.2; gaze(s, 0.1, 0.02, -0.12); }, hold: 2.6 },
  { t: 3.1, p: (s) => { s.hand(0, 0.12, 0.93, 0.26).bar(0, 0.7, 0.5, 0); s.p.grip[0] = 0.75; s.hand(1, 0.02, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); gaze(s, -0.25, 0.3); }, hold: 3.6 }, { t: 4, p: (s) => { s.hand(0, 0.33, 1.2, 0.14).bar(0, 0.1, 1, 0).bend(0, -0.35, -1, 0.7); s.p.grip[0] = 0.75; gaze(s, 0.25, 0.05); s.hand(1, 0.02, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); } },
], live(0.9, 0.65, (t, b) => { const u = t % 17.8, h = B.handR * 3; let p = 0; for (const k of SPRAYS) p += bell(u, k, 0.26); if (p) hand(b, 0, { at: [b.p[h] + 0.018 * p, b.p[h + 1], b.p[h + 2]] }); }));
/** When the bottle goes off, and how long that round is. */
export const SPRAYS: readonly number[] = [0.7, 1.25, 1.8, 3.6, 4.15], SPRAY_ROUND = 17.8;

/** Number plates of iron: up from the pile, onto the hook, a pat, a step back to see whether it is straight. WHOLE */
export const PLATES = flow([
  { t: 0, p: (s) => { s.hip(0.02, 0.9, 0).hand(0, 0.26, 1.08, 0.17).hand(1, 0.26, 1.08, -0.17).palm(0, 0, 0.1, -1).palm(1, 0, 0.1, 1).tips(0, 1, 0.12, 0).tips(1, 1, 0.12, 0); gaze(s, 0.45); s.p.lean = 0.05; s.p.grip[0] = s.p.grip[1] = 0.5; }, hold: 0.8 }, { t: 0.9, p: (s) => { s.hip(0.05, 0.915, 0).hand(0, 0.36, 1.66, 0.17).hand(1, 0.36, 1.66, -0.17).palm(0, 0, 0.1, -1).palm(1, 0, 0.1, 1).tips(0, 1, 0.12, 0).tips(1, 1, 0.12, 0).foot(0, 0.03, A + 0.02, 0.11, -0.25).foot(1, 0, A + 0.02, -0.11, -0.25); gaze(s, -0.45); s.p.lean = 0.06; s.p.grip[0] = s.p.grip[1] = 0.5; }, hold: 0.9 },
  { t: 1.5, p: (s) => { s.hip(0.03, 0.91, 0).hand(0, 0.38, 1.6, 0.1).palm(0, 1, 0, 0).tips(0, 0.1, 1, 0); gaze(s, -0.4); s.p.grip[0] = 0.08; }, hold: 0.7 }, { t: 2.3, p: (s) => { s.hip(-0.03, 0.905, 0.02).hand(0, 0.02, 1.0, 0.225).bend(0, -0.35, 0, 1).tips(0, 0.75, -0.45, -0.5).palm(0, 0, 0, -1).hand(1, 0.02, 1.0, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1).foot(0, -0.1, A, 0.13).foot(1, 0.02, A, -0.13); gaze(s, -0.3, 0.05, 0.12); s.p.lean = -0.04; }, hold: 3.6 },
  { t: 3.3, p: (s) => { s.hip(-0.12, 0.66, 0.06).hand(0, 0.34, 0.56, 0.3).hand(1, 0.36, 0.56, 0.0).palm(0, 0, 0.1, -1).palm(1, 0, 0.1, 1).tips(0, 1, 0.12, 0).tips(1, 1, 0.12, 0).foot(0, 0.03, A + 0.012, 0.17).foot(1, 0, A + 0.012, -0.12); s.p.lean = 0.72; s.p.twist = -0.3; gaze(s, 0.3, -0.2); s.p.grip[0] = s.p.grip[1] = 0.55; }, hold: 0.5 }, { t: 4.2, p: (s) => { s.hip(0.02, 0.9, 0).hand(0, 0.26, 1.08, 0.17).hand(1, 0.26, 1.08, -0.17).palm(0, 0, 0.1, -1).palm(1, 0, 0.1, 1).tips(0, 1, 0.12, 0).tips(1, 1, 0.12, 0); gaze(s, 0.45); s.p.lean = 0.05; s.p.grip[0] = s.p.grip[1] = 0.5; } },
], { back: 0, loose: true, top: live(0.7, 0.3, (t, b) => { const u = t % 10.7, p = bell(u, 3.4, 0.22) + bell(u, 3.75, 0.22), h = B.handR * 3; if (p) hand(b, 0, { at: [b.p[h] - 0.05 * p, b.p[h + 1], b.p[h + 2]] }); }) });
/** In which part of a round there is a plate in the hands. */
export const PLATE_THERE = (t: number) => { const u = t % 10.7; return u < 2.5 || u > 8.45; };

// -------------------------------------------------------------------------------- sitting: WHOLE --
/** On a chair or a bench whose seat is `h` metres above the floor; `f` fills in what the hands and the head do. */
export const seated = (h: number, f: Fill): Fill => (s) => { s.p.seat = true; s.hip(-0.02, h + 0.095, 0).foot(0, 0.4, A, 0.13, 0, 0.1).foot(1, 0.41, A, -0.13, 0, 0.1).hand(0, 0.27, h + 0.22, 0.135).hand(1, 0.28, h + 0.22, -0.13).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, -0.05, -0.25).tips(1, 1, -0.05, 0.25); s.p.lean = -0.05; s.p.hips[1] = -0.05; s.p.grip[0] = s.p.grip[1] = 0.22; f(s); };
/** Against oneself: chin on a fist, a hand that hovers, a move, and then the whole thing from the other side. The board is in front, `top` metres high. */
export function chess(h: number, top: number) {
  const think: Fill = (s) => { s.p.lean = 0.32; s.hand(0, 0.25, h + 0.525, 0.045).palm(0, -0.9, -0.3, -0.3).tips(0, -0.35, 0.9, -0.25).bend(0, 0.3, -1, 0.5); s.p.grip[0] = 0.95; s.hand(1, 0.42, top + 0.03, -0.16).palm(1, 0, -1, 0).tips(1, 0.6, -0.05, 0.8); gaze(s, 0.4, 0.05, 0.07); };
  const over: Fill = (s) => { s.p.lean = 0.34; s.hand(0, 0.62, top + 0.16, 0.08).palm(0, 0, -1, -0.1).tips(0, 0.75, -0.65, 0).bend(0, -0.3, -0.9, 0.8); s.p.grip[0] = 0.5; s.hand(1, 0.42, top + 0.03, -0.16).palm(1, 0, -1, 0).tips(1, 0.6, -0.05, 0.8); gaze(s, 0.62); };
  return flow([
    { t: 0, p: seated(h, think), hold: 6 }, { t: 0.8, p: seated(h, over), hold: 1.2 }, { t: 1.1, p: seated(h, on(over, (s) => s.hand(0, 0.62, top + 0.085, 0.08))), hold: 0.25 }, { t: 1.45, p: seated(h, on(over, (s) => s.hand(0, 0.7, top + 0.17, -0.02))) }, { t: 1.8, p: seated(h, on(over, (s) => s.hand(0, 0.74, top + 0.09, -0.06))), hold: 0.3 },
    { t: 2.6, p: seated(h, (s) => { s.p.lean = -0.12; s.hand(0, 0.2, h + 0.25, 0.1).hand(1, 0.22, h + 0.25, -0.06); gaze(s, 0.25, 0.02, -0.06); }), hold: 3.5 }, { t: 3.5, p: seated(h, on(over, (s) => { s.p.twist = -0.1; s.p.chest[2] = 0.12; s.hand(0, 0.36, top + 0.03, 0.2).palm(0, 0, -1, 0).tips(0, 0.8, -0.05, -0.6); gaze(s, 0.5, 0.25, 0.2); })), hold: 4 }, { t: 4.5, p: seated(h, think) },
  ], { back: 0, loose: true, top: live(0.6, 0.2, (t, b) => { const u = t % 19.75, h2 = B.handR * 3, w = span(u, 6.9, 7.1, 7.8, 8); if (w) hand(b, 0, { at: [b.p[h2] + 0.03 * sin(t * 2.6) * w, b.p[h2 + 1], b.p[h2 + 2] + 0.05 * sin(t * 1.9) * w] }); tip(b, 0, 0, 0.03 * sin(t * 0.6)); }) });
}
/** On a bench by a playground: an eye on somebody small, the phone, and the eye again. */
export function minding(h: number) {
  const phone: Fill = (s) => { s.hand(0, 0.3, h + 0.33, 0.08).palm(0, -0.7, 0.7, -0.1).tips(0, 0.6, 0.65, -0.35).bend(0, -0.6, -0.8, 0.5); s.p.grip[0] = 0.5; gaze(s, 0.75, 0.02); s.p.lean = 0.06; };
  return flow([
    { t: 0, p: seated(h, (s) => { gaze(s, 0.05, 0.4); }), hold: 5.5 }, { t: 0.8, p: seated(h, phone), hold: 5 }, { t: 1.2, p: seated(h, on(phone, (s) => { gaze(s, 0, -0.3); s.p.lean = 0; })), hold: 1.6 }, { t: 1.6, p: seated(h, phone), hold: 2.6 },
    { t: 2.3, p: seated(h, (s) => { s.p.lean = 0.12; s.hand(1, 0.16, h + 0.95, -0.3).palm(1, 1, 0, 0.1).tips(1, 0, 1, -0.1).bend(1, 0, -1, -0.6); s.p.grip[1] = 0.05; gaze(s, -0.02, 0.15); }), hold: 1.5 }, { t: 3.1, p: seated(h, (s) => { s.p.lean = -0.1; s.foot(0, 0.5, 0.17, -0.1, 0.25, -0.1).foot(1, 0.36, A, -0.1); s.p.knee[0] = -0.35; s.hand(0, 0.29, h + 0.27, 0.06).hand(1, 0.25, h + 0.28, -0.02).tips(0, 0.8, 0, -0.6).tips(1, 0.6, 0, 0.8); gaze(s, 0.02, 0.25, 0.06); }), hold: 6 }, { t: 4.1, p: seated(h, (s) => { gaze(s, 0.05, 0.4); }) },
  ], { back: 0, loose: true, top: live(0.9, 0.7, (t, b) => { const u = t % 26.3, w = span(u, 17, 17.2, 18.3, 18.5), h2 = B.handL * 3; if (w) hand(b, 1, { at: [b.p[h2], b.p[h2 + 1], b.p[h2 + 2] + 0.06 * sin(t * 11) * w], palm: [1, 0, 0.1], tips: [0, 1, -0.3 * sin(t * 11) * w] }); }) });
}

// ------------------------------------------------------------------- one person's own: OVER --
/** Binoculars: a slow look along the branches, down, a look without them, and up again in a hurry. The tubes run through the right fist, the thumb toward the eyes. */
const lens: Fill = (s) => { for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.205, 1.525, z * 0.085).bend(i, 0.05, -1, z * 0.75).palm(i, 0, 0, -z).tips(i, 0.12, 1, 0); s.p.grip[i] = 0.6; } gaze(s, -0.05); s.p.lean = -0.01; };
const chest: Fill = (s) => { s.hand(0, 0.2, 1.13, 0.1).palm(0, 0.15, 0.25, -1).tips(0, 1, -0.15, 0.1).bend(0, -0.35, -1, 0.5); s.p.grip[0] = 0.6; };
export const BIRDS = loop([
  { t: 0, p: lens, hold: 6.4 }, { t: 0.7, p: on(chest, (s) => { gaze(s, -0.18, 0.55, 0.05); s.p.twist = 0.1; }), hold: 2.4 }, { t: 1.2, p: on(chest, (s) => { gaze(s, -0.3, -0.45, -0.1); s.p.twist = -0.14; s.p.lean = 0.05; }), hold: 1.1 },
  { t: 1.62, p: on(lens, (s) => { s.p.twist = -0.12; s.p.face = -0.12; s.p.lean = 0.05; }), hold: 4.6 }, { t: 2.4, p: on(chest, (s) => { gaze(s, 0.22, 0.1); }), hold: 2.2 }, { t: 3.2, p: lens },
], live(0.5, 0.4, (t, b) => { const u = t % 19.9, w = span(u, 0.6, 1.8, 5.2, 6.4), no = span(u, 16.6, 16.9, 17.7, 18.1); if (w) { const a = 0.2 * sin((u - 0.6) * 1.05) * w; nudge(b, B.spine, 0, a * 0.5); nudge(b, B.chest, 0, a * 0.5); } if (no) tip(b, 0.13 * sin(u * 9.5) * no, 0); }));
export const BIRDS_STILL = loop([{ t: 0, p: chest, hold: 5 }, { t: 1, p: on(chest, (s) => { s.hand(0, 0.21, 1.115, 0.1); }), hold: 3 }, { t: 2, p: chest }]);
/** A leash in the left hand, and somebody small at the other end, one step to the left. */
const leash: Fill = (s) => { s.hand(1, 0.13, 0.93, -0.25); s.p.grip[1] = 0.95; };
export const LEASH = loop([
  { t: 0, p: on(leash, (s) => gaze(s, 0.02, -0.25)), hold: 4.5 }, { t: 0.7, p: on(leash, (s) => { gaze(s, 0.62, 0.95, 0.08); s.p.twist = 0.12; }), hold: 2.6 }, { t: 1.3, p: on(leash, (s) => gaze(s, -0.04, 0.2)), hold: 3.4 },
  { t: 1.48, p: on(leash, (s) => { s.hand(1, 0.15, 0.84, -0.47); s.p.lean = 0.06; s.p.chest[2] = -0.1; s.p.shrug[1][0] = -0.1; gaze(s, 0.3, 0.5); }), hold: 0.25 }, { t: 1.95, p: on(leash, (s) => { s.hand(1, 0.05, 0.98, -0.23); gaze(s, 0.62, 1.0, 0.12); s.p.twist = 0.15; }), hold: 0.6 },
  { t: 2.4, p: on(leash, (s) => { s.p.lean = 0.2; s.hand(0, 0.24, 0.74, 0.15).palm(0, -0.8, -0.3, -0.5).tips(0, 0.35, -0.9, 0); gaze(s, 0.6, 1.0, 0.1); s.p.twist = 0.2; }), hold: 1.7 }, { t: 3.2, p: on(leash, (s) => gaze(s, 0.02, -0.25)) },
], live(0.8, 0.6, (t, b) => { const u = t % 16.25, p = bell(u, 14.2, 0.26) + bell(u, 14.55, 0.26) + bell(u, 14.95, 0.26), h = B.handR * 3; if (p) hand(b, 0, { at: [b.p[h] + 0.05 * p, b.p[h + 1] + 0.035 * p, b.p[h + 2] + 0.04 * p] }); })); // two pats on the knee
export const LEASH_STILL = loop([{ t: 0, p: leash, hold: 4 }, { t: 0.9, p: on(leash, (s) => { s.hand(1, 0.14, 0.92, -0.27); }), hold: 3 }, { t: 1.8, p: leash }]);
/** A metal detector in the left hand: slow arcs over the sand, and now and then a place that is worth a second look. */
const over = (z: number): Fill => (s) => { s.hand(1, 0.17, 0.985, -0.21 + z * 0.12).tips(1, 0.64, -0.77, z * 0.34).palm(1, 0, 0, 1).bend(1, -0.9, -0.3, -0.3); s.p.grip[1] = 0.85; s.p.lean = 0.13; s.p.twist = -z * 0.12; gaze(s, 0.55, 0.12 - z * 0.22); };
export const DETECT = drawn((s, t) => {
  const L = 22, u = t % L, a = ((u * 2 * PI) / 3.1), find = span(u, 10.6, 11.2, 14.6, 15.2), up = span(u, 15.6, 16.3, 19.6, 20.4), z = sin(a) * 0.85 * (1 - find) + find * (0.3 + 0.16 * sin(u * 7.2)), k = 1 - up;
  over(z * k)(s); s.p.lean += 0.13 * find - 0.12 * up; s.p.look += 0.16 * find - 0.5 * up; s.p.face += up * 0.35 * drift(u * 0.8, 0.2); s.p.tilt = 0.12 * find;
  if (up) { s.p.hands[1][1] += 0.12 * up; s.hand(0, -0.13 * up + 0.05 * (1 - up), 0.87 + 0.15 * up, 0.265 - 0.12 * up).bend(0, -0.7, 0, 1); s.p.hips[1] = -0.06 * up; } else if (find) s.hand(0, 0.05 + 0.11 * find, 0.87 - 0.02 * find, 0.265 - 0.02 * find);
}, { top: live(0.5, 0.8) });
export const DETECT_STILL = loop([{ t: 0, p: on(over(0), (s) => { s.p.lean = 0.02; gaze(s, 0); }), hold: 5 }, { t: 1, p: on(over(0.1), (s) => { s.p.lean = 0.02; gaze(s, 0); }), hold: 4 }, { t: 2, p: on(over(0), (s) => { s.p.lean = 0.02; gaze(s, 0); }) }]);
/** A ball on the strings, up and down, until it is boring; then into the other hand and a look at the court. */
export const BOUNCE = 0.62, BOUNCES = 17, JUGGLE_ROUND = BOUNCE * BOUNCES + 6.2;
export const JUGGLE = drawn((s, t) => {
  const u = t % JUGGLE_ROUND, on = 1 - span(u, BOUNCE * BOUNCES + 0.1, BOUNCE * BOUNCES + 0.6, JUGGLE_ROUND - 0.9, JUGGLE_ROUND - 0.3), w = (u / BOUNCE) % 1, hit = bell(w, 0.02, 0.42) + bell(w, 1.02, 0.42), n = Math.floor(u / BOUNCE), side = 0.05 * sin(n * 2.4) * on, off = 1 - on;
  s.hand(0, 0.33 - 0.16 * off, 1.045 + 0.055 * hit * on - 0.12 * off, 0.2 + side + 0.06 * off).palm(0, 0, 1 - 0.8 * off, 0.05 - 0.9 * off).tips(0, 0.95, 0.03 - 0.75 * off, -0.25).bend(0, -0.7, -1, 0.5); s.p.grip[0] = 0.9;
  const get = span(u, BOUNCE * BOUNCES - 0.35, BOUNCE * BOUNCES - 0.02, JUGGLE_ROUND - 1.0, JUGGLE_ROUND - 0.35);
  s.hand(1, 0.06 + 0.33 * get * (1 - 0.35 * off), 0.88 + (0.3 - 0.12 * off) * get, -0.26 + 0.28 * get * (1 - 0.55 * off)).palm(1, 0, get, 1 - get).tips(1, 0.9 * get, -(1 - get), 0.2 * get); s.p.grip[1] = 0.25 + 0.4 * get;
  s.p.look = 0.42 * on - 0.12 * hit * on + 0.02; s.p.face = 0.12 * on * -1 + off * (0.45 * drift(t * 0.7, 0.4) - 0.25); s.p.lean = 0.05 * on; s.p.twist = -0.05 * on;
}, { top: live(0.5, 0.2) });
export const RACKET_STILL = loop([{ t: 0, p: (s) => { s.hand(0, 0.08, 0.9, 0.27).tips(0, 0.35, -0.93, 0.1).palm(0, -0.2, 0, -1); s.p.grip[0] = 0.9; }, hold: 4 }, { t: 0.9, p: (s) => { s.hand(0, 0.1, 0.9, 0.27).tips(0, 0.45, -0.88, 0.1).palm(0, -0.2, 0, -1); s.p.grip[0] = 0.9; }, hold: 3 }, { t: 1.8, p: (s) => { s.hand(0, 0.08, 0.9, 0.27).tips(0, 0.35, -0.93, 0.1).palm(0, -0.2, 0, -1); s.p.grip[0] = 0.9; } }]);
/** A roll of tickets in the left hand. One comes off, is held against the light, and goes on the pile. Then nobody comes for a while. */
const roll: Fill = (s) => { s.hand(1, 0.25, 1.1, -0.09).palm(1, 0, 0.5, 0.9).tips(1, 0.75, 0.1, 0.65).bend(1, -0.5, -0.9, -0.6); s.p.grip[1] = 0.6; gaze(s, 0.5, 0.05); s.p.lean = 0.05; };
const pull: Fill = on(roll, (s) => { s.hand(0, 0.29, 1.12, 0.02).palm(0, 0, -0.4, -1).tips(0, 0.7, 0.1, -0.7).bend(0, -0.5, -0.8, 0.7); s.p.grip[0] = 0.75; });
export const TICKET_AT = 1.3, TICKET_DOWN = 5.05;
export const TICKETS = loop([
  { t: 0, p: pull, hold: 0.7 }, { t: 0.4, p: on(roll, (s) => { s.hand(0, 0.3, 1.14, 0.17).palm(0, 0, -0.4, -1).tips(0, 0.8, 0.2, -0.4).bend(0, -0.5, -0.8, 0.7); s.p.grip[0] = 0.75; }), hold: 0.4 },
  { t: 1.0, p: on(roll, (s) => { s.hand(0, 0.27, 1.45, 0.14).palm(0, -0.8, 0, -0.6).tips(0, 0.15, 0.95, -0.25).bend(0, -0.1, -1, 0.6); s.p.grip[0] = 0.75; gaze(s, -0.16, -0.12, 0.08); s.p.lean = -0.02; }), hold: 1.3 },
  { t: 1.7, p: on(roll, (s) => { s.hand(0, 0.36, 1.03, 0.24).palm(0, 0, -1, 0).tips(0, 0.95, -0.1, -0.1).bend(0, -0.6, -0.4, 1); s.p.grip[0] = 0.6; gaze(s, 0.55, -0.3); s.p.lean = 0.08; }), hold: 0.6 },
  { t: 2.5, p: on(roll, (s) => { gaze(s, 0.02, 0.35); s.p.lean = 0; }), hold: 3.2 }, { t: 3.3, p: on(roll, (s) => { s.hand(0, 0.12, 1.6, 0.115).palm(0, -0.6, 0.1, -0.8).tips(0, 0.1, 0.9, -0.4).bend(0, 0.1, -0.7, 0.8); s.p.grip[0] = 0.6; s.p.point[0] = 0.5; gaze(s, 0.02, -0.1); }), hold: 0.35 }, { t: 4.1, p: on(roll, (s) => { gaze(s, -0.02, -0.4, 0.06); }), hold: 3.6 }, { t: 4.9, p: pull },
], live(0.7, 0.9));
export const ROLL_STILL = loop([{ t: 0, p: (s) => { roll(s); gaze(s, 0); s.p.lean = 0; }, hold: 4 }, { t: 0.9, p: (s) => { roll(s); s.hand(1, 0.24, 1.08, -0.1); gaze(s, 0); s.p.lean = 0; }, hold: 3 }, { t: 1.8, p: (s) => { roll(s); gaze(s, 0); s.p.lean = 0; } }]);

// ---------------------------------------------------- once in a while, with the arms and the head: OVER --
const lax: Fill = (s) => { s.hand(0, 0.05, 0.87, 0.265).hand(1, 0.05, 0.87, -0.265); };
const once = (keys: { t: number; p: Fill; hold?: number }[], top?: (t: number, b: Body) => void) => flow([{ t: 0, p: lax }, ...keys, { t: keys[keys.length - 1].t + 0.65, p: lax }], { loose: true, top: top ? (t, b) => { top(t, b); b.solve(); } : undefined });
/** The sun is behind whoever they talk to: a flat hand over the eyes. */
export const SHADE = once([{ t: 0.42, p: (s) => { s.hand(0, 0.135, 1.675, 0.075).palm(0, 0.05, -1, 0).tips(0, 0.4, 0.12, -1).bend(0, 0.25, -0.45, 1); s.p.grip[0] = 0.02; gaze(s, -0.05, 0, 0.05); s.p.lean = 0.04; }, hold: 2.6 }], (t, b) => tip(b, 0.05 * sin(t * 1.7), 0));
/** The same with the head in the neck, for somebody in the air. */
export const SHADE_UP = once([{ t: 0.55, p: (s) => { s.hand(0, 0.075, 1.73, 0.085).palm(0, 0.65, -0.75, 0).tips(0, 0.3, 0.3, -0.9).bend(0, 0.35, -0.2, 1); s.p.grip[0] = 0.02; gaze(s, -0.62); s.p.lean = -0.09; }, hold: 3.6 }]);
/** Cold hands: rubbed, blown into, and back into the sleeves. */
export const RUB = once([
  { t: 0.4, p: (s) => { s.hand(0, 0.27, 1.13, 0.02).hand(1, 0.27, 1.13, -0.02).palm(0, 0, 0, -1).palm(1, 0, 0, 1).tips(0, 0.9, 0.45, 0).tips(1, 0.9, 0.45, 0); s.p.grip[0] = s.p.grip[1] = 0.12; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.22; s.p.lean = 0.05; gaze(s, 0.25); }, hold: 1.7 },
  { t: 0.85, p: (s) => { s.hand(0, 0.215, 1.36, 0.045).hand(1, 0.215, 1.36, -0.045).palm(0, -0.55, 0, -0.85).palm(1, -0.55, 0, 0.85).tips(0, -0.1, 1, -0.1).tips(1, -0.1, 1, 0.1); s.p.grip[0] = s.p.grip[1] = 0.45; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.26; s.p.lean = 0.1; gaze(s, 0.2); }, hold: 1.1 },
], (t, b) => { const w = span(t, 0.35, 0.5, 2, 2.2), q = 0.045 * sin(t * 24) * w; if (w) for (const i of [0, 1] as const) { const h = (i ? B.handL : B.handR) * 3, z = i ? -1 : 1; hand(b, i, { at: [b.p[h] + z * q * 0.6, b.p[h + 1] + z * q * 0.75, b.p[h + 2]] }); } const c = span(t, 0.3, 0.6, 3.4, 3.8); nudge(b, B.spine, 0, 0.012 * sin(t * 31) * c); });
/** Arms around oneself, from one foot to the other. */
export const HUG = once([{ t: 0.5, p: (s) => { s.hand(0, 0.17, 1.2, -0.13).hand(1, 0.2, 1.14, 0.13).palm(0, -0.8, 0, -0.5).palm(1, -0.8, 0, 0.5).tips(0, -0.2, 0.35, -1).tips(1, -0.2, 0.35, 1).bend(0, 0.1, -1, 0.5).bend(1, 0.1, -1, -0.5); s.p.grip[0] = s.p.grip[1] = 0.3; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.26; s.p.lean = 0.07; gaze(s, 0.12); }, hold: 3.2 }],
  (t, b) => { const w = span(t, 0.5, 0.9, 3.5, 3.9); nudge(b, B.spine, 0, 0.014 * sin(t * 33) * w, 0.05 * sin(t * 4.4) * w); nudge(b, B.head, 0, 0, -0.04 * sin(t * 4.4) * w); });
/** Is that rain? A hand out, and a look up. */
export const DROPS = once([{ t: 0.5, p: (s) => { s.hand(0, 0.36, 1.12, 0.3).palm(0, 0, 1, 0).tips(0, 0.9, 0, 0.35).bend(0, -0.4, -1, 0.5); s.p.grip[0] = 0.06; gaze(s, 0.3, -0.2); }, hold: 0.7 }, { t: 0.95, p: (s) => { s.hand(0, 0.35, 1.13, 0.3).palm(0, 0, 1, 0).tips(0, 0.9, 0, 0.35).bend(0, -0.4, -1, 0.5); s.p.grip[0] = 0.06; gaze(s, -0.5); s.p.lean = -0.05; }, hold: 1.1 }]);
/** Something shoots past: back, shoulders up, hands before the chest, and a breath when it is over. */
export const FLINCH = flow([{ t: 0, p: lax }, { t: 0.13, p: (s) => { s.hand(0, 0.27, 1.3, 0.2).hand(1, 0.29, 1.25, -0.17).palm(0, 1, 0.1, -0.2).palm(1, 1, 0.1, 0.2).tips(0, 0.1, 1, -0.1).tips(1, 0.1, 1, 0.1).bend(0, -0.3, -0.8, 0.8).bend(1, -0.3, -0.8, -0.8); s.p.lean = -0.24; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.3; gaze(s, 0.3, -0.25, 0.12); s.p.grip[0] = s.p.grip[1] = 0.05; }, hold: 0.45 },
  { t: 0.6, p: (s) => { s.hand(0, 0.19, 1.17, 0.06).palm(0, -1, 0, -0.1).tips(0, 0.05, 0.3, -1).bend(0, 0, -0.9, 0.7).hand(1, 0.1, 0.9, -0.27); s.p.lean = 0.05; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.08; gaze(s, 0.15); }, hold: 0.8 }, { t: 1.25, p: lax }], { back: undefined });
