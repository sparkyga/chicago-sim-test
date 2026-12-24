/** What the twelve neighbors do with themselves: one quiet loop for each, and on top of it what all of them have in common now and then.
 *  Look at them: node tests/tools/strip.mjs out.png --sides quarter,front --n 10 --to 20 --with src/landmarks/july/sits.ts move:GRILLS */
import type { Motion } from '../../anim/clips';
import { alive, bell, clamp, hand, ramp, span, tip } from '../../anim/cut';
import { flow as flows, type Stage } from '../../anim/flow';
import { seated, type Fill } from '../../anim/habits';
import { B, Body, type V3 } from '../../anim/rig';
import { ANKLE, nudge } from '../../anim/solve';
import { speech, type Speech } from '../../anim/speech';

const { sin, max, PI } = Math;
const loop = (stages: readonly Stage[], top?: (t: number, b: Body) => void, k = 0.9, seed = 0.3, sits = true) => { let at = 0; return flows(stages.map((s) => ({ ...s, t: (at += s.t) })), { back: 0, loose: true, top: (t, b) => { alive(b, t, k, seed, sits); top?.(t, b); } }); };
const on = (...f: Fill[]): Fill => (s) => { for (const g of f) g(s); };
const gaze = (look: number, face = 0, tilt = 0): Fill => (s) => { s.p.look = look; s.p.face = face; s.p.tilt = tilt; };
/** On a seat `h` high, and what is different from sitting straight. */
const at = (h: number, t: number, hold: number, ...f: Fill[]): Stage => ({ t, hold, p: seated(h, on(...f)) });

/** A can in the right fist, resting on the thigh or on its way to the mouth. */
const can = (x: number, y: number, z: number): Fill => (s) => { s.hand(0, x, y, z).bar(0, 0.05, 1, 0.02).bend(0, -0.35, -1, 0.75); s.p.grip[0] = 0.72; };
const sip = (h: number): Fill => (s) => { s.hand(0, 0.165, h + 0.735, 0.035).bar(0, -0.62, 0.78, -0.02).bend(0, 0.15, -0.8, 0.85); s.p.grip[0] = 0.72; };
/** A paper plate on the knees, steadied with one hand. */
const plate = (h: number, x = 0.3): Fill => (s) => { s.hand(1, x - 0.02, h + 0.2, -0.13).palm(1, 0, 0.3, 1).tips(1, 0.9, -0.1, 0.4).bend(1, -0.4, -1, -0.7); s.p.grip[1] = 0.35; };

// ------------------------------------------------------------- one for each --
/** Eddie on the cooler: elbows on the knees, the can between them, and an eye on the block. */
const EDDIE = (h: number) => {
  const lean: Fill = (s) => { s.p.lean = 0.42; s.foot(0, 0.4, ANKLE, 0.19, 0, 0.3).foot(1, 0.36, ANKLE, -0.2, 0, 0.3); s.p.knee[0] = s.p.knee[1] = 0.28; can(0.47, h + 0.17, 0.05)(s); s.hand(1, 0.36, h + 0.185, -0.17).palm(1, 0, -1, 0.15).tips(1, 0.75, -0.5, 0.35).bend(1, -0.3, -0.9, -0.8); s.p.grip[1] = 0.35; };
  const back: Fill = (s) => { s.p.lean = 0.06; s.foot(0, 0.4, ANKLE, 0.19, 0, 0.3).foot(1, 0.36, ANKLE, -0.2, 0, 0.3); s.p.knee[0] = s.p.knee[1] = 0.28; can(0.29, h + 0.24, 0.17)(s); s.hand(1, 0.25, h + 0.215, -0.17).palm(1, 0, -1, 0.1).tips(1, 0.7, -0.2, 0.6).bend(1, -0.3, -0.8, -0.9); };
  return loop([at(h, 0, 6, lean, gaze(-0.18, 0.25)), at(h, 0.9, 3.5, lean, gaze(-0.2, -0.5)), at(h, 1.1, 2.6, back, gaze(-0.02, -0.2)), at(h, 0.8, 1.1, back, sip(h), (s) => { s.p.lean = -0.04; s.p.look = -0.3; }), at(h, 0.8, 4, back, gaze(0, 0.5)), at(h, 1.2, 0, lean, gaze(-0.18, 0.25))]);
};
/** Cards on an ironing board `top` high: a fan of them close to the chest, a long look, and one is played. The two take turns. */
const CARDS = (h: number, top: number, who: 0 | 1) => {
  const fan: Fill = (s) => { s.p.lean = 0.16 + who * 0.1; s.hand(1, 0.27, h + 0.42, -0.02).palm(1, -0.9, 0.25, 0.35).tips(1, 0.15, 0.95, 0.25).bend(1, -0.2, -1, -0.65); s.p.grip[1] = 0.5; if (who) { s.foot(0, 0.12, ANKLE + 0.03, 0.12, -0.4).foot(1, 0.16, ANKLE, -0.1, -0.2); } else { s.foot(0, 0.4, ANKLE + 0.02, 0.02, 0.2, 0.1).foot(1, 0.33, ANKLE, -0.12, 0, 0.1); } };
  const rest: Fill = (s) => { if (who) s.hand(0, 0.43, top + 0.03, 0.17).palm(0, 0, -1, 0).tips(0, 0.7, 0, -0.7); else s.hand(0, 0.3, h + 0.2, 0.15).palm(0, 0, -1, 0).tips(0, 0.9, -0.1, -0.35); s.p.grip[0] = 0.25; };
  const pick: Fill = (s) => { s.hand(0, 0.33, h + 0.5, 0.055).palm(0, -0.3, 0.1, -1).tips(0, 0.05, 0.75, -0.65).bend(0, -0.1, -0.8, 0.9); s.p.grip[0] = 0.6; };
  const play: Fill = (s) => { s.p.lean = 0.36; s.hand(0, 0.58, top + 0.05, 0.03).palm(0, 0, -1, -0.1).tips(0, 0.95, -0.25, -0.1).bend(0, -0.3, -0.7, 0.9); s.p.grip[0] = 0.35; };
  const mull = [at(h, 0, 4.6, fan, rest, gaze(0.5, -0.05)), at(h, 0.6, 2.1, fan, rest, gaze(-0.02, 0.05)), at(h, 0.7, 2.3, fan, rest, gaze(0.52, -0.05, who ? 0.1 : -0.08))], act = [at(h, 0.5, 0.9, fan, pick, gaze(0.5, 0)), at(h, 0.55, 0.28, fan, play, gaze(0.42, 0)), at(h, 0.7, 2.6, fan, rest, gaze(who ? 0.1 : -0.05, 0.05, who ? -0.08 : 0.06))];
  const L = who ? [...act, ...mull] : [...mull, ...act]; L[0] = { ...L[0], t: 0 }; L.push({ ...L[0], t: 0.8, hold: 0 });
  return loop(L, undefined, 0.8, who ? 0.7 : 0.2);
};
/** Fast asleep in a beach recliner: legs up, one hand on the stomach, the other one hanging over the side. */
const ASLEEP = (h: number) => {
  const p: Fill = (s) => {
    s.p.seat = true; s.hip(0, h + 0.1, 0); s.p.lean = -0.86; s.foot(0, 0.86, h + 0.06, 0.12, 1.15, 0.35).foot(1, 0.84, h + 0.115, 0.03, 1.1, 0.1); s.p.knee[0] = 0.15; s.p.knee[1] = 0.1;
    s.hand(0, -0.02, h + 0.37, 0.02).palm(0, -0.55, -0.8, 0).tips(0, 0.25, 0, -1).bend(0, -0.6, -0.5, 0.9).hand(1, -0.36, h + 0.0, -0.4).palm(1, 0, 0, 1).tips(1, 0.1, -1, 0).bend(1, -0.5, -0.1, -1); s.p.grip[0] = 0.2; s.p.grip[1] = 0.35; gaze(0.42, 0.1, 0.22)(s);
  };
  return loop([{ t: 0, hold: 13, p }, { t: 1.4, hold: 9, p: on(p, gaze(0.4, -0.3, -0.18), (s) => { s.hand(0, 0.02, h + 0.36, 0.05); }) }, { t: 1.6, hold: 0, p }], (t, b) => { nudge(b, B.chest, 0.028 * sin(t * 1.35), 0, 0); b.solve(B.chest); }, 0.25, 0.4);
};
/** A very large person who holds still, because a baby sleeps on them. Both hands on its back, one of them pats. */
export const BIG = 1.13;
const HOLDS = (h: number) => {
  const p = (z = 0): Fill => (s) => { s.p.lean = -0.3; s.foot(0, 0.47, ANKLE, 0.25, 0.1, 0.4).foot(1, 0.43, ANKLE, -0.25, 0.05, 0.4); s.p.knee[0] = s.p.knee[1] = 0.45; s.hand(0, 0.32, h + 0.36, -0.03 + z).palm(0, -1, 0.05, -0.15).tips(0, 0.05, 0.35, -1).bend(0, -0.2, -0.9, 0.8).hand(1, 0.25, h + 0.52, 0.05 + z).palm(1, -1, -0.1, 0.15).tips(1, 0.05, 0.4, 1).bend(1, -0.1, -0.9, -0.8); s.p.grip[0] = s.p.grip[1] = 0.15; };
  return loop([at(h, 0, 6, p(), gaze(0.5, 0.05, 0.05)), at(h, 1.1, 5, p(), gaze(0.02, 0.4)), at(h, 1.2, 3, p(), gaze(0.55, -0.02)), at(h, 1.2, 4.5, p(), gaze(-0.05, -0.35)), at(h, 1.2, 0, p(), gaze(0.5, 0.05, 0.05))], (t, b) => {
    const u = (t % 23.2) / 1.05, pat = u > 1 && u < 9 ? max(0, sin(u * 2 * PI)) : 0, r = B.handL * 3; hand(b, 1, { at: [b.p[r] + 0.028 * pat, b.p[r + 1], b.p[r + 2]] });
  }, 0.55, 0.15);
};
/** Too warm: a paper plate for a fan, and the other hand on the handle of the stroller. */
const FANS = (h: number) => {
  const air: Fill = (s) => { s.p.lean = -0.1; s.foot(0, 0.5, ANKLE + 0.02, 0.08, 0.3, 0.1).foot(1, 0.33, ANKLE, -0.12, 0, 0.1); s.hand(0, 0.27, h + 0.66, 0.13).palm(0, -1, 0, -0.25).tips(0, -0.1, 0.95, -0.3).bend(0, 0, -1, 0.7); s.p.grip[0] = 0.55; s.hand(1, 0.27, h + 0.215, -0.12).palm(1, 0, -1, 0).tips(1, 0.85, -0.1, 0.4); };
  const lap: Fill = (s) => { air(s); s.hand(0, 0.3, h + 0.235, 0.08).palm(0, 0, -1, 0).tips(0, 0.85, 0, -0.5).bend(0, -0.4, -1, 0.6); s.p.lean = -0.03; };
  return loop([at(h, 0, 5.5, air, gaze(-0.14, 0.15, 0.06)), at(h, 0.8, 4, air, gaze(0.05, -0.55)), at(h, 0.9, 3.8, lap, gaze(0.12, -0.6)), at(h, 0.9, 3, lap, gaze(0, 0.35)), at(h, 0.8, 0, air, gaze(-0.14, 0.15, 0.06))], (t, b) => {
    const u = t % 19.7, k = max(span(u, -0.2, 0.3, 9.7, 10.4), ramp(u, 19.1, 19.7)); if (k > 0.01) hand(b, 0, { palm: [-1, 0.42 * sin(t * 13) * k, -0.25], tips: [-0.1 - 0.42 * sin(t * 13) * k, 0.95, -0.3] });
  });
};
/** Two on a plank, plates on their knees. One eats and listens, the other one tells it with a fork. */
const EATS = (h: number, who: 0 | 1) => {
  const base: Fill = (s) => { s.p.lean = 0.2; plate(h)(s); if (who) s.foot(0, 0.44, ANKLE + 0.045, -0.02, 0.35, 0.1).foot(1, 0.41, ANKLE, 0.03, 0.1, 0.1); else s.foot(0, 0.3, ANKLE, 0.16, 0, 0.3).foot(1, 0.42, ANKLE, -0.15, 0, 0.2); };
  const down: Fill = (s) => { s.hand(0, 0.33, h + 0.29, 0.08).palm(0, -0.2, -0.6, -0.8).tips(0, 0.75, -0.55, -0.35).bend(0, -0.35, -0.7, 0.9); s.p.grip[0] = 0.7; }, up: Fill = (s) => { s.hand(0, 0.21, h + 0.69, 0.06).palm(0, -0.75, 0.1, -0.6).tips(0, -0.1, 0.75, -0.65).bend(0, 0, -0.8, 0.9); s.p.grip[0] = 0.7; };
  const tell: Fill = (s) => { s.hand(0, 0.38, h + 0.52, 0.17).palm(0, -0.2, 0.2, -1).tips(0, 0.75, 0.6, -0.1).bend(0, -0.35, -0.8, 0.9); s.p.grip[0] = 0.7; }, to = who ? 0.75 : -0.75;
  return who ? loop([at(h, 0, 1.4, base, down, gaze(0.5)), at(h, 0.6, 0.35, base, up, gaze(0.2)), at(h, 0.6, 4, base, down, gaze(0.02, to)), at(h, 0.6, 1.2, base, down, gaze(0.5, 0.1)), at(h, 0.55, 0.35, base, up, gaze(0.2)), at(h, 0.6, 5.5, base, down, gaze(0.05, to, -0.08)), at(h, 0.7, 0, base, down, gaze(0.5))], (t, b) => { const u = t % 16.45, c = span(u, 3, 3.3, 5.2, 5.6) + span(u, 9.6, 9.9, 12, 12.4); if (c > 0.01) tip(b, 0, 0.022 * sin(t * 12) * c + 0.1 * bell(u, 13.6, 0.5)); }, 0.8, 0.6)
    : loop([at(h, 0, 0.9, base, tell, gaze(0, to)), at(h, 0.45, 0.7, base, tell, gaze(-0.05, to * 0.9), (s) => { s.hand(0, 0.44, h + 0.6, 0.24); }), at(h, 0.4, 0.9, base, tell, gaze(0, to), (s) => { s.hand(0, 0.4, h + 0.45, 0.1); }), at(h, 0.5, 0.6, base, tell, gaze(-0.02, 0.15), (s) => { s.hand(0, 0.45, h + 0.62, 0.27); }), at(h, 0.5, 1.6, base, down, gaze(0.02, to)), at(h, 0.6, 2.4, base, down, gaze(0.5)), at(h, 0.6, 0.35, base, up, gaze(0.18)), at(h, 0.6, 3.2, base, down, gaze(0, -0.1)), at(h, 0.6, 0, base, tell, gaze(0, to))], undefined, 0.8, 0.1);
};
/** The kitchen chair the wrong way round, arms on its back, chin on the arms. */
const STRADDLES = (h: number) => {
  const p = (d = 0): Fill => (s) => { s.p.lean = 0.24; s.foot(0, 0.16, ANKLE, 0.34, -0.05, 0.5).foot(1, 0.2, ANKLE, -0.34, 0, 0.5); s.p.knee[0] = s.p.knee[1] = 0.75; s.hand(0, 0.33, h + 0.475, -0.12).palm(0, -0.1, -1, 0).tips(0, 0.15, -0.1, -1).bend(0, 0.25, -0.5, 1).hand(1, 0.35, h + 0.505, 0.11).palm(1, -0.1, -1, 0).tips(1, 0.1, -0.1, 1).bend(1, 0.25, -0.5, -1); s.p.look = d; };
  return loop([at(h, 0, 7, p(0.22), gaze(0.22, 0.3, 0.12)), at(h, 1, 5, p(), gaze(0.02, -0.2)), at(h, 1, 4, p(), gaze(0.1, 0.55, 0.05)), at(h, 1.1, 3, p(), gaze(-0.12, 0.1, -0.08)), at(h, 1, 0, p(0.22), gaze(0.22, 0.3, 0.12))], undefined, 0.8, 0.85);
};
/** Ten years old, on a piano stool that turns: feet off the ground and hands at the edge of the seat. */
const SPINS = (h: number) => {
  const p = (k: number): Fill => (s) => { s.p.lean = 0.12; s.hip(0, h + 0.095, 0).foot(0, 0.3, 0.27 + k * 0.06, 0.09, -0.15).foot(1, 0.32, 0.3 - k * 0.06, -0.09, -0.1); for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.1, h + 0.045, z * 0.225).palm(i, -0.1, -0.35, -z).tips(i, 0.4, -1, 0).bend(i, -0.5, -0.4, z); s.p.grip[i] = 0.55; } };
  return loop([at(h, 0, 0.4, p(0), gaze(0, 0.3)), at(h, 1.3, 0.3, p(1), gaze(-0.2, 0.2)), at(h, 1.3, 0.4, p(-1), gaze(0.35, -0.1)), at(h, 1.4, 0.4, p(0.6), gaze(-0.35, 0)), at(h, 1.3, 0, p(0), gaze(0, 0.3))], undefined, 0.7, 0.5);
};
/** On a bar stool in the open, one heel on its rung, as if the counter were still there. The radio is on the ground, so an ear goes down to it. */
const TENDS = (h: number) => {
  const p: Fill = (s) => { s.p.lean = 0.02; s.hip(-0.02, h + 0.095, 0).foot(0, 0.24, 0.36, 0.11, -0.25, 0.2).foot(1, 0.46, ANKLE + 0.1, -0.13, -0.35, 0.1); s.hand(1, 0.24, h + 0.19, -0.13).palm(1, 0, -1, 0).tips(1, 0.8, -0.35, 0.4); can(0.27, h + 0.25, 0.13)(s); };
  return loop([at(h, 0, 5, p, gaze(0.02, 0.35)), at(h, 0.9, 3.6, p, gaze(0.55, -0.45, 0.2), (s) => { s.p.chest[2] = 0.08; s.p.lean = 0.1; }), at(h, 0.7, 0.9, p, gaze(-0.1, -0.05), (s) => { s.p.lean = -0.06; }), at(h, 0.8, 1, p, sip(h), gaze(-0.28)), at(h, 0.8, 5, p, gaze(0.05, 0.6)), at(h, 1, 0, p, gaze(0.02, 0.35))], undefined, 0.8, 0.95);
};
/** At the grill: the tongs turn something, a step back from the smoke, a look at the block, and the tongs are clicked twice because one has to. */
export const TURNS = 18.4;
const TONGS: Fill = (s) => { s.hand(0, 0.46, 1.02, 0.09).palm(0, -0.1, -0.75, -0.6).tips(0, 0.9, -0.42, -0.1).bend(0, -0.45, -0.75, 0.8); s.p.grip[0] = 0.62; };
const COOKS = () => {
  const hip: Fill = (s) => { s.hand(1, -0.03, 0.98, -0.21).palm(1, 0.1, -0.1, 1).tips(1, 0.75, -0.5, 0.35).bend(1, -0.55, 0.1, -1); s.p.grip[1] = 0.55; }, st = (t: number, hold: number, ...f: Fill[]): Stage => ({ t, hold, p: on(hip, ...f) });
  return loop([st(0, 2.2, TONGS, gaze(0.6), (s) => { s.p.lean = 0.14; }), st(0.5, 0.5, TONGS, gaze(0.6), (s) => { s.p.lean = 0.2; s.hand(0, 0.52, 0.98, 0.0).palm(0, -0.1, -0.2, -1); }), st(0.45, 0.6, TONGS, gaze(0.6), (s) => { s.p.lean = 0.18; s.hand(0, 0.5, 1.07, 0.02).palm(0, 0, 0.7, -0.7); }), st(0.5, 1.6, TONGS, gaze(0.55), (s) => { s.p.lean = 0.14; }),
    st(0.6, 1.5, TONGS, gaze(0.3, 0.45, 0.1), (s) => { s.p.lean = -0.12; s.hand(1, 0.33, 1.33, -0.02).palm(1, 0.2, 0, 1).tips(1, 0.2, 0.9, 0.2).bend(1, -0.2, -0.9, -0.8); s.p.grip[1] = 0.08; }), st(0.8, 4.4, TONGS, gaze(0, -0.5), (s) => { s.hand(0, 0.33, 1.08, 0.2); }), st(0.8, 2.6, TONGS, gaze(0.02, 0.35), (s) => { s.hand(0, 0.33, 1.1, 0.2); }), st(0.75, 0, TONGS, gaze(0.6), (s) => { s.p.lean = 0.14; })],
  (t, b) => { const u = t % TURNS, k = span(u, 6.6, 6.9, 8, 8.3), r = B.handL * 3; if (k > 0.01) hand(b, 1, { at: [b.p[r] + 0.05 * sin(t * 15) * k, b.p[r + 1], b.p[r + 2] + 0.02 * k] }); }, 0.9, 0.4, false);
};

// ------------------------------------------------------ what they have in common --
const TOP = new Body(), HEAD: V3 = [0, 0, 0];
/** One arm of another body, as far as `k`. */
function arm(o: Body, b: Body, i: 0 | 1, k: number) {
  const a = (i ? B.collarL : B.collarR) * 4;
  for (let e = a; e < a + 16; e += 4) { let w = 0; for (let c = 0; c < 4; c++) w += o.q[e + c] * b.q[e + c]; const s = w < 0 ? -k : k, m = 1 - k; let l = 0; for (let c = 0; c < 4; c++) { o.q[e + c] = o.q[e + c] * m + b.q[e + c] * s; l += o.q[e + c] ** 2; } l = 1 / Math.sqrt(l); for (let c = 0; c < 4; c++) o.q[e + c] *= l; }
}
const SWAT = 1.25, WAVE = 2.6, LAUGH = 2.2, UP = 1.1;
/** Somebody's own loop, and on top of it whatever is called for: a slap at a mosquito, a wave, a laugh, eyes to the sky, a few words. It knows no graphics and no game. */
export class Habit implements Motion {
  readonly loop = true; readonly length = 1e9; readonly grips: [number, number] = [0.3, 0.3]; readonly points: [number, number] = [0, 0];
  /** Seconds since each of them began, or below zero. */
  private since = { swat: -1, wave: -1, laugh: -1 };
  private skyTo = 0; private sky = 0; private said: { s: Speech; t: number } | null = null; private last = 0; private stillTo = 0; private still = 0; private held = 0;
  private nod: [number, number, number] = [0, 0, 0];
  /** `busy`: the hand that holds something and keeps out of it. */
  constructor(private base: Motion, readonly seat: number, readonly busy: 0 | 1 | null = null, private asleep = false) {}
  swat() { if (this.since.swat < 0) this.since.swat = 0; }
  wave() { if (!this.asleep && this.since.wave < 0) this.since.wave = 0; }
  laugh() { if (!this.asleep && this.since.laugh < 0) this.since.laugh = 0; }
  /** Eyes to the sky, or down again. */
  up(on: boolean) { this.skyTo = on && !this.asleep ? 1 : 0; }
  /** Stops in the middle of whatever it is, or goes on. */
  stop(on: boolean) { this.stillTo = on && !this.asleep ? 1 : 0; }
  /** Holds out what is in the free hand to somebody at `at`, in their own frame, or takes it back. */
  give(at: V3 | null) { if (at) this.gift = at; this.giveTo = at ? 1 : 0; }
  private gift: V3 = [0.5, 0.9, 0]; private giveTo = 0; private gives = 0;
  say(line: string) { this.said = { s: speech(line, this.busy === 0 ? 'left' : this.busy === 1 ? 'right' : 'both'), t: 0 }; }
  sample(t: number, o: Pick<Body, 'hips' | 'q'>) {
    const b = TOP, dt = clamp(t - this.last, 0, 0.2), n = this.since; this.last = t;
    this.still += clamp(this.stillTo - this.still, -dt * 2.5, dt * 5); this.held += dt * this.still; this.sky += (this.skyTo - this.sky) * (1 - Math.exp(-dt / 0.35));
    this.base.sample(t - this.held, b); for (const i of [0, 1] as const) { this.grips[i] = this.base.grips?.[i] ?? 0.3; this.points[i] = 0; }
    b.solve();
    const s = this.said; let left = 0, down = 0, side = 0;
    if (s) {
      s.t += dt; const L = s.s.length, k = span(s.t, 0, 0.35, L - 0.5, L);
      s.s.nod(s.t, this.nod); left += this.nod[0]; down += this.nod[1]; side += this.nod[2];
      const m = s.s.motion; if (m && k > 0) { m.sample(s.t, W); for (const i of [0, 1] as const) { if (i === this.busy) continue; arm(b, W, i, k); this.grips[i] += ((m.grips?.[i] ?? 0.3) - this.grips[i]) * k; this.points[i] = (m.points?.[i] ?? 0) * k; } }
      if (s.t >= L) this.said = null;
    }
    b.solve();
    // The head knows first: it goes away from the thing in the ear, the hand comes up and claps where it was, and everybody looks into their palm.
    const free = (this.busy === 0 ? 1 : 0) as 0 | 1, z = free ? -1 : 1, h = B.head * 3; HEAD[0] = b.p[h]; HEAD[1] = b.p[h + 1]; HEAD[2] = b.p[h + 2];
    if (n.swat >= 0) {
      const u = (n.swat += dt), up = ramp(u, 0.05, 0.3), hit = ramp(u, 0.3, 0.38), k = up * (1 - ramp(u, 0.85, SWAT)), away = 0.24 * (1 - hit) + 0.095, look = span(u, 0.5, 0.62, 0.9, 1.15), x = look * 0.17, y = look * 0.13;
      hand(b, free, { at: [HEAD[0] + 0.005 + x, HEAD[1] - 0.015 - y, HEAD[2] + z * (away + look * 0.04)], palm: [-look, 0.35 * look, -z * (1 - look * 0.8)], tips: [0.1, 1, -z * 0.12], bend: [0.1, -1, z * 0.7], k });
      this.grips[free] += (0.08 - this.grips[free]) * k; side += -z * 0.2 * bell(u, 0.3, 0.5); left += z * -0.15 * look; down += 0.22 * look; if (u > SWAT) n.swat = -1;
    }
    if (n.wave >= 0) {
      const u = (n.wave += dt), k = span(u, 0, 0.4, WAVE - 0.55, WAVE), w = sin(u * 9.5) * span(u, 0.3, 0.5, 1.7, 2);
      hand(b, free, { at: [HEAD[0] + 0.2, HEAD[1] + 0.06, HEAD[2] + z * (0.25 + 0.05 * w)], palm: [1, 0.05, 0], tips: [0, 1, z * 0.28 * w], bend: [0, -1, z * 0.7], k }); this.grips[free] += (0.06 - this.grips[free]) * k; if (u > WAVE) n.wave = -1;
    }
    this.gives += clamp(this.giveTo - this.gives, -dt * 2, dt * 1.6);
    if (this.gives > 0.001) { const k = ramp(this.gives, 0, 1); hand(b, free, { at: this.gift, palm: [0, 0.4, -z], tips: [1, 0.1, 0], bend: [-0.2, -1, z * 0.6], k }); this.grips[free] += (0.6 - this.grips[free]) * k; }
    if (n.laugh >= 0) { const u = (n.laugh += dt), k = span(u, 0, 0.25, 1.1, LAUGH); nudge(b, B.chest, 0.06 * k + 0.045 * k * sin(u * 24), 0, 0); down -= 0.16 * k; side += 0.05 * k; b.solve(B.chest); if (u > LAUGH) n.laugh = -1; }
    if (this.sky > 0.005) { down -= 0.62 * this.sky; nudge(b, B.chest, 0.05 * this.sky, 0, 0); b.solve(B.chest); }
    if (left || down || side) tip(b, left, down, side); else b.solve();
    o.hips.set(b.hips); o.q.set(b.q);
  }
}
const W = new Body();
export const TIMES = { swat: SWAT, clap: 0.38, wave: WAVE, laugh: LAUGH, up: UP };

export type Sits = 'eddie' | 'cardsL' | 'cardsR' | 'asleep' | 'holds' | 'fans' | 'eatsL' | 'eatsR' | 'straddles' | 'spins' | 'tends' | 'cooks';
/** How high each of them sits. */
export const HIGH: Record<Sits, number> = { eddie: 0.42, cardsL: 0.44, cardsR: 0.44, asleep: 0.31, holds: 0.42, fans: 0.44, eatsL: 0.46, eatsR: 0.46, straddles: 0.45, spins: 0.5 / 0.78, tends: 0.75, cooks: 0 };
export const BOARD = 0.74;
export function habit(w: Sits): Habit {
  const h = HIGH[w];
  switch (w) {
    case 'eddie': return new Habit(EDDIE(h), h, 0);
    case 'cardsL': return new Habit(CARDS(h, BOARD, 0), h, 1);
    case 'cardsR': return new Habit(CARDS(h, BOARD, 1), h, 1);
    case 'asleep': return new Habit(ASLEEP(h), h, null, true);
    case 'holds': return new Habit(HOLDS(h), h, 0);
    case 'fans': return new Habit(FANS(h), h, 0);
    case 'eatsL': return new Habit(EATS(h, 0), h, 0);
    case 'eatsR': return new Habit(EATS(h, 1), h, 0);
    case 'straddles': return new Habit(STRADDLES(h), h);
    case 'spins': return new Habit(SPINS(h), h);
    case 'tends': return new Habit(TENDS(h), h, 0);
    case 'cooks': return new Habit(COOKS(), h, 0);
  }
}
// For the film strips.
const show = (w: Sits, f?: (m: Habit, t: number) => void): Motion => { const m = habit(w); let was = 0; return { loop: true, length: 30, sample(t, o) { if (t < was) was = 0; f?.(m, t); was = t; m.sample(t, o); }, grips: m.grips, points: m.points }; };
export const EDDIES = show('eddie'), CARDSL = show('cardsL'), CARDSR = show('cardsR'), SLEEPS = show('asleep'), HOLDSB = show('holds'), FANSH = show('fans'), EATSL = show('eatsL'), EATSR = show('eatsR'), KITCHEN = show('straddles'), PIANO = show('spins'), BAR = show('tends'), GRILLS = show('cooks');
const from = (at: number, f: (m: Habit) => void) => { let on = false; return (m: Habit, t: number) => { if (t < at) on = false; else if (!on) { on = true; f(m); } }; };
export const SWATS = show('eatsR', from(0.1, (m) => m.swat())), WAVES = show('cardsL', from(0.1, (m) => m.wave())), LAUGHS = show('fans', from(0.1, (m) => m.laugh())), SKY = show('holds', from(0.1, (m) => m.up(true))), SAYS = show('eddie', from(0.1, (m) => m.say('Under the snow was ice. Under the ice was the street.')));
