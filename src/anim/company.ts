/** What people do who are only there: in a train, on a platform, in front of a cage, in the stalls. Slow loops with long pauses, and none of them says "look at me".
 *  Those who sit are whole bodies (`Person.motion`), those who stand lie on top of legs that stand by themselves (`Person.over`). What they hold is `Person.prop`.
 *  Look at them: node tests/tools/strip.mjs out.png --sides front,quarter --n 16 --to 24 idle:doze idle:chat */
import type { Motion } from './clips';
import { alive, bell, clamp, hand, ramp, span, tip } from './cut';
import { flow as flows, type Stage } from './flow';
import { drawn, onHead } from './gestures';
import { seated, type Fill } from './habits';

import { B, Body } from './rig';
import { ANKLE, nudge } from './solve';
import { speech, type Speech } from './speech';
import type { Prop } from '../render/held';

const { sin, max, min, abs } = Math;
/** Stages that say how long the way to them takes, and not when they are reached. */
const flow = (stages: readonly Stage[], o?: Parameters<typeof flows>[1]) => { let at = 0; return flows(stages.map((s) => ({ ...s, t: (at += s.t) })), { loose: true, ...o }); };
const on = (f: Fill, more: Fill): Fill => (s) => { f(s); more(s); };
const kept = new Map<string, Motion>(), once = (name: string, make: () => Motion) => { let m = kept.get(name); if (!m) kept.set(name, (m = make())); return m; };

// ---------------------------------------------------------------- on a seat --
/** Ways to pass the time on a seat. `left` and `right` look out of the window on that side. */
export const SITS = ['ease', 'phone', 'book', 'doze', 'left', 'right', 'folded'] as const;
export type Sit = (typeof SITS)[number];

/** The legs, so that not everybody has theirs side by side: ankles crossed, one ahead, wide, tucked in. */
const LEGS: readonly Fill[] = [
  () => {},
  (s) => { s.foot(0, 0.47, ANKLE + 0.045, -0.02, 0.35, 0.1).foot(1, 0.43, ANKLE, 0.03, 0.1, 0.1); s.p.knee[0] = 0.25; s.p.knee[1] = 0.25; },
  (s) => { s.foot(0, 0.52, ANKLE + 0.01, 0.13, 0.2, 0.15).foot(1, 0.31, ANKLE, -0.12, 0, 0.1); },
  (s) => { s.foot(0, 0.4, ANKLE, 0.2, 0, 0.35).foot(1, 0.39, ANKLE, -0.21, 0, 0.35); s.p.knee[0] = 0.3; s.p.knee[1] = 0.3; },
  (s) => { s.foot(0, 0.27, ANKLE + 0.04, 0.09, -0.45).foot(1, 0.3, ANKLE + 0.03, -0.09, -0.35); },
];
const onLap = (h: number): Fill => (s) => { s.hand(0, 0.26, h + 0.215, 0.05).hand(1, 0.24, h + 0.235, -0.045).palm(0, 0, -1, -0.2).palm(1, 0, -1, 0.2).tips(0, 0.7, 0, -0.7).tips(1, 0.6, 0, 0.8); s.p.grip[0] = s.p.grip[1] = 0.3; };
const crossed = (h: number): Fill => (s) => {
  const y = h + 0.3; s.p.lean = -0.1;
  s.hand(0, 0.165, y + 0.03, -0.075).hand(1, 0.14, y - 0.005, 0.085).bend(0, 0.15, -1, 0.62).bend(1, 0.15, -1, -0.62).tips(0, -0.25, 0.28, -1).tips(1, -0.35, -0.12, 1).palm(0, -1, -0.1, 0.2).palm(1, -1, 0.1, -0.2);
  s.p.grip[0] = 0.15; s.p.grip[1] = 0.3; s.p.shrug[0][1] = s.p.shrug[1][1] = 0.16;
};
const held = (h: number): Fill => (s) => { s.hand(0, 0.29, h + 0.36, 0.055).palm(0, -0.7, 0.7, -0.1).tips(0, 0.6, 0.65, -0.35).bend(0, -0.6, -0.8, 0.5).hand(1, 0.285, h + 0.35, -0.055).palm(1, -0.65, 0.6, 0.4).tips(1, 0.6, 0.6, 0.4).bend(1, -0.6, -0.8, -0.5); s.p.grip[0] = 0.55; s.p.grip[1] = 0.5; s.p.lean = 0.02; };
const reading = (h: number): Fill => (s) => { s.hand(1, 0.27, h + 0.36, -0.09).palm(1, -0.75, 0.65, 0.15).tips(1, 0.55, 0.45, 0.7).bend(1, -0.5, -0.8, -0.7); s.p.grip[1] = 0.4; s.hand(0, 0.3, h + 0.33, 0.07).palm(0, -0.6, 0.6, -0.5).tips(0, 0.7, 0.4, -0.55).bend(0, -0.5, -0.8, 0.7); s.p.grip[0] = 0.3; };
const gaze = (look: number, face = 0, tilt = 0): Fill => (s) => { s.p.look = look; s.p.face = face; s.p.tilt = tilt; };

/** Somebody on a seat `h` metres high, their own legs by `seed` from 0 to 1. The same few loops serve everybody: `Person.phase` says where in it they are. */
export function sitting(way: Sit, h: number, seed: number): Motion {
  const leg = Math.floor(seed * LEGS.length) % LEGS.length, m = once(`${way}${h.toFixed(2)}${leg}`, () => {
    const at = (t: number, hold: number, ...f: Fill[]): Stage => ({ t, hold, p: seated(h, (s) => { LEGS[leg](s); for (const g of f) g(s); }) });
    const loop = (stages: Stage[], top?: (t: number, b: Body) => void) => flow(stages, { back: 0, top: (t, b) => { alive(b, t, 0.8, 0.13 + leg * 0.19, true); top?.(t, b); } });
    const L = onLap(h);
    if (way === 'phone') {
      // Thumbs, something funny, a look whether this is the stop, and thumbs again.
      const P = held(h);
      return loop([at(0, 8, P, gaze(0.72)), at(0.7, 1.7, P, gaze(-0.05, 0.75)), at(0.6, 6, P, gaze(0.74, 0.04, 0.05)), at(0.6, 1.4, P, gaze(0.1, -0.35)), at(0.8, 0, P, gaze(0.72))], (t, b) => {
        const u = t % 19.8, type = max(0, sin(u * 1.3)) * span(u, 0.3, 0.6, 7, 7.6) + max(0, sin(u * 1.7)) * span(u, 11.6, 12, 15, 15.6), laugh = bell(u, 14.4, 0.3) + 0.8 * bell(u, 14.75, 0.3) + 0.5 * bell(u, 15.08, 0.3);
        if (type > 0.02) { const r = B.handR * 3; hand(b, 0, { at: [b.p[r], b.p[r + 1] + 0.004 * sin(t * 17) * type, b.p[r + 2]] }); }
        if (laugh > 0.01) { nudge(b, B.chest, -0.05 * laugh, 0, 0); b.solve(B.chest); }
      });
    }
    if (way === 'book') {
      const P = reading(h);
      return loop([at(0, 9, P, gaze(0.62, 0.05)), at(0.4, 0, P, gaze(0.6, 0.05), (s) => { s.hand(0, 0.34, h + 0.41, 0.03).palm(0, -0.3, -0.9, -0.1).tips(0, 0.6, 0.2, -0.75); }), at(0.4, 0.1, P, gaze(0.6, 0.12), (s) => { s.hand(0, 0.33, h + 0.43, -0.09).palm(0, 0, -1, 0).tips(0, 0.6, 0.1, -0.75); }), at(0.6, 7, P, gaze(0.6, 0.12)), at(0.8, 2.4, P, gaze(-0.05, -0.65, -0.05)), at(0.8, 0, P, gaze(0.62, 0.05))]);
    }
    if (way === 'doze') {
      // The chin sinks, and sinks, and there is the jolt: awake, nobody has seen it, and it begins again.
      return loop([at(0, 1.2, L, gaze(0.2)), at(5, 5, L, gaze(0.78, 0.12, 0.2), (s) => { s.p.lean = 0.06; s.p.chest[2] = 0.05; }), at(0.22, 0.7, L, gaze(-0.2, 0, 0), (s) => { s.p.lean = -0.08; s.hand(0, 0.27, h + 0.26, 0.09).hand(1, 0.25, h + 0.27, -0.08); }), at(0.5, 0.6, L, gaze(0, 0.6)), at(0.6, 0.7, L, gaze(0.02, -0.55)), at(0.7, 1.6, L, gaze(0.1), (s) => { s.p.lean = -0.1; }), at(4.5, 9, L, gaze(0.7, -0.15, -0.24), (s) => { s.p.chest[2] = -0.06; }), at(1.6, 0, L, gaze(0.2))],
        (t, b) => { const u = t % 31.9, deep = span(u, 3, 6, 10.9, 11.1) + span(u, 21, 25, 29, 30.5); nudge(b, B.chest, 0.03 * sin(t * 1.5) * deep, 0, 0); b.solve(B.chest); });
    }
    if (way === 'left' || way === 'right') {
      // Chin on a hand, elbow by the window, and the city goes by.
      const z = way === 'right' ? 1 : -1, i = (z > 0 ? 0 : 1) as 0 | 1, F = -0.95 * z;
      const prop: Fill = (s) => { s.p.lean = 0.05; s.p.twist = -0.28 * z; s.p.chest[2] = 0.11 * z; L(s); s.hand(i, 0.2, h + 0.62, z * 0.2).bend(i, 0.35, -1, z * 0.7).palm(i, -0.5, 0.5, -z * 0.5).tips(i, 0.1, 0.8, -z * 0.5); s.p.grip[i] = 1; };
      const rest: Fill = (s) => { L(s); s.p.twist = -0.12 * z; };
      return loop([at(0, 9, prop, gaze(0.08, F, 0.12 * z)), at(1, 3.5, rest, gaze(0.05, 0.1 * z)), at(0.9, 5.5, rest, gaze(0.02, F * 1.05)), at(1.1, 2.5, rest, gaze(0.3, -0.05)), at(1.1, 0, prop, gaze(0.08, F, 0.12 * z))], (t, b) => {
        const u = t % 24.6, k = 1 - span(u, 9, 9.6, 23.8, 24.5), out = k + span(u, 14.6, 15.2, 20, 20.5);
        // The eyes hang on something that goes by, and jump to the next.
        if (out) { const v = (u / 1.9) % 1; tip(b, z * 0.09 * (v < 0.8 ? 1 - v * 2.5 : -1 + (v - 0.8) * 10) * min(1, out), 0); }
        onHead(b, i, [0.075, -0.13, z * 0.01], [-0.75, 0.1, -z * 0.6], [0.12, 1, -z * 0.12], clamp(k), [0.35, -1, z * 0.6]);
      });
    }
    if (way === 'folded') { const C = crossed(h); return loop([at(0, 8, C, gaze(0.08)), at(0.9, 3, C, gaze(0, 0.7)), at(1, 7, C, gaze(0.25, -0.05, 0.06)), at(0.9, 2.5, C, gaze(-0.18, -0.4)), at(1, 0, C, gaze(0.08))]); }
    return loop([at(0, 7, L, gaze(0.06)), at(0.9, 2.8, L, gaze(0, 0.6)), at(1.1, 6, gaze(0.12, 0.05), (s) => { s.p.lean = -0.09; }), at(0.8, 3, gaze(0.02, -0.5), (s) => { s.p.lean = -0.09; }), at(0.9, 5, L, gaze(0.35, 0.03)), at(0.9, 0, L, gaze(0.06))]);
  });
  if (way === 'phone' || way === 'book') HOLDS.set(m, way);
  return m;
}
/** What belongs into the hands of whoever does that. */
export const HOLDS = new Map<Motion, Prop>();

// ----------------------------------------------------------------- talking --
/** What they talk about is nobody's business; the hands only need the words. */
const TALKS: readonly (readonly string[])[] = [
  ['And then it stood there, this big, right in the middle of the street.', 'No.', 'I’m telling you. Nobody moved. Not one car.', 'How long, do you think?', 'Two trains, maybe three.', 'You always see things like that. I never do.'],
  ['We could walk down there, along the water, and then across.', 'It’s a long way.', 'It’s not. Ten minutes, and there’s coffee at the corner.', 'You said that the last time.', 'The last time it was closed.'],
  ['Is that a new sign up there?', 'It was always there. You never look up.', 'I look up all the time.', 'Then what is on the roof behind it?', 'No idea. A water tank?'],
  ['I only wanted to buy milk.', 'And?', 'And now I have a chair, two lamps, and no milk.', 'How big is the chair?', 'Too big. It’s still in the hallway.'],
  ['You take the brown line, and then the bus.', 'Which one?', 'The one that comes first. They both go there.', 'And if none comes?', 'Then we walk, and it comes from behind.'],
  ['My neighbor grows tomatoes on the back stairs.', 'How many?', 'All of them. Nobody gets past without one.', 'Do you want to swap neighbors?'],
  ['She keeps all of them. Every single one, in a box, by year.', 'What for?', 'Who knows. I asked, and she looked at me like you do now.', 'I would keep one or two, the small ones.', 'That’s how it begins.'],
];
/** One sentence while walking along, with one hand or two: number `n` of a few dozen. */
export function remark(n: number): { motion: Motion; length: number } { const all = TALKS.flat(), s = speech(all[n % all.length], n % 3 ? 'right' : 'left'); return { motion: s.motion!, length: s.length }; }
/** How many different conversations there are for `chatting`. */
export const CHATS = TALKS.length;
const lines = new Map<number, Speech>();
/** The same for two who walk side by side: only the arm that is free, and `nod` for the head. `arm` is 0 for the right one. */
export function aside(n: number, arm: 0 | 1): Speech {
  const all = TALKS.flat(), k = (n % all.length) * 2 + arm; let s = lines.get(k);
  if (!s) { const o = speech(all[n % all.length], arm ? 'left' : 'right'), m = o.motion; lines.set(k, (s = m ? { ...o, nod: o.nod, motion: { length: m.length, loop: false, grips: m.grips, points: m.points, arms: arm ? [0, 1] : [1, 0], sample: (t, b) => m.sample(t, b) } } : o)); }
  return s;
}
interface Turn { who: 0 | 1; at: number; s: Speech }
const scripts = new Map<number, { turns: Turn[]; long: number }>();
function script(n: number) {
  n %= TALKS.length; let c = scripts.get(n);
  if (!c) { let at = 0.4; const turns = TALKS[n].map((line, i) => { const s = speech(line, 'both'), q: Turn = { who: (i % 2) as 0 | 1, at, s }; at += s.length + 0.25 + 0.5 * ((i * 0.37) % 1); return q; }); scripts.set(n, (c = { turns, long: at + 3 })); }
  return c;
}
const NOD: [number, number, number] = [0, 0, 0], W = new Body();
/** One of two people who talk with each other, `who` 0 or 1: they take turns, and whoever listens nods, or doubts it. Give both at the same moment. `seat` for those who sit, `left` where the other one is then, in radians. Without a seat it goes on top of the legs. */
export function chatting(n: number, who: 0 | 1, o: { seat?: number; left?: number } = {}): Motion {
  return once(`chat${n % TALKS.length}${who}${o.seat ?? ''}${(o.left ?? 0).toFixed(1)}`, () => {
    const { turns, long } = script(n), base = o.seat === undefined ? listening(who) : sitting('ease', o.seat, who ? 0.5 : 0.1), grips: [number, number] = [0.3, 0.3], points: [number, number] = [0, 0];
    return { length: long, loop: true, grips, points, sample(t, out) {
      const u = ((t % long) + long) % long, b = W;
      base.sample(t, b); for (const i of [0, 1] as const) { grips[i] = base.grips?.[i] ?? 0.3; points[i] = 0; }
      let left = (o.left ?? 0) * 0.8, down = 0, tilt = 0;
      for (const q of turns) {
        const v = u - q.at, mine = q.who === who;
        if (v < -0.2 || v > q.s.length + 0.5) continue;
        if (!mine) { down += 0.1 * bell(v, q.s.length * 0.45, 0.5) + 0.13 * bell(v, q.s.length * 0.9, 0.45) + 0.08 * bell(v, q.s.length * 0.9 + 0.4, 0.4); tilt += (who ? -0.1 : 0.1) * span(v, 0.5, 1, q.s.length - 0.4, q.s.length + 0.2); continue; }
        if (v < 0 || v >= q.s.length) continue;
        q.s.nod(v, NOD); left += NOD[0]; down += NOD[1]; tilt += NOD[2];
        // Now and then one looks away while thinking of the next word.
        left -= (o.left ?? 0) * 0.7 * bell(v, q.s.length * 0.55, 1.1) + 0.25 * bell(v, q.s.length * 0.55, 1.1) * (o.left ? 0 : 1);
        const m = q.s.motion, k = span(v, 0, 0.4, q.s.length - 0.5, q.s.length);
        if (m && k > 0) { m.sample(v, TOP); for (const i of [0, 1] as const) { arm(b, TOP, i, k); grips[i] += ((m.grips?.[i] ?? 0.3) - grips[i]) * k; points[i] = (m.points?.[i] ?? 0) * k; } }
      }
      b.solve(); if (o.left) { nudge(b, B.chest, 0, o.left * 0.22, 0); b.solve(B.chest); }
      tip(b, left, down, tilt); out.hips.set(b.hips); out.q.set(b.q);
    } };
  });
}
const TOP = new Body();
/** One arm of another body, as far as `k`. */
function arm(o: Body, b: Body, i: 0 | 1, k: number) {
  const a = (i ? B.collarL : B.collarR) * 4;
  for (let e = a; e < a + 16; e += 4) {
    const w = o.q[e] * b.q[e] + o.q[e + 1] * b.q[e + 1] + o.q[e + 2] * b.q[e + 2] + o.q[e + 3] * b.q[e + 3] < 0 ? -k : k;
    let l = 0; for (let c = e; c < e + 4; c++) { o.q[c] = o.q[c] * (1 - k) + b.q[c] * w; l += o.q[c] ** 2; }
    l = 1 / Math.sqrt(l); for (let c = e; c < e + 4; c++) o.q[c] *= l;
  }
}

// ------------------------------------------------------------ on their feet --
const pockets: Fill = (s) => { s.hand(0, 0.075, 0.935, 0.205).hand(1, 0.075, 0.935, -0.205).tips(0, 0.35, -1, -0.25).tips(1, 0.35, -1, 0.25).bend(0, -0.8, 0, 0.75).bend(1, -0.8, 0, -0.75); s.p.grip[0] = s.p.grip[1] = 0.1; };
const front: Fill = (s) => { s.hand(0, 0.2, 0.945, 0.035).hand(1, 0.185, 0.93, -0.035).tips(0, 0.15, -0.55, -0.8).tips(1, 0.2, -0.6, 0.8).palm(0, -1, 0, 0).palm(1, -1, 0, 0); s.p.grip[0] = s.p.grip[1] = 0.3; };
const folded: Fill = (s) => { s.p.lean = -0.03; s.hand(0, 0.185, 1.16, -0.075).hand(1, 0.16, 1.125, 0.085).bend(0, 0.15, -1, 0.62).bend(1, 0.15, -1, -0.62).tips(0, -0.25, 0.28, -1).tips(1, -0.35, -0.12, 1).palm(0, -1, -0.1, 0.2).palm(1, -1, 0.1, -0.2); s.p.grip[0] = 0.15; s.p.grip[1] = 0.3; s.p.shrug[0][1] = s.p.shrug[1][1] = 0.16; };
/** Hands of somebody who listens. */
const listening = (who: 0 | 1) => once(`listen${who}`, () => flow([{ t: 0, p: who ? folded : pockets, hold: 9 }, { t: 1, p: who ? front : (s) => { s.hand(0, 0.015, 0.995, 0.225).bend(0, -0.35, 0, 1).tips(0, 0.75, -0.45, -0.5).palm(0, 0, 0, -1); s.p.grip[0] = 0.12; }, hold: 8 }, { t: 1, p: who ? folded : pockets }], { back: 0, top: (t, b) => alive(b, t, 0.8, 0.2 + who * 0.5, true) }));

const waits = (stages: Stage[], top?: (t: number, b: Body) => void) => flow(stages, { back: 0, top: (t, b) => { alive(b, t, 1, 0.4, true); top?.(t, b); } });
/** Where does it stay? A look down the track on the side of `z`, 1 is right: out from the hips, and back again. */
const peer = (z: 1 | -1) => once(`peer${z}`, () => {
  const out: Fill = (s) => { pockets(s); s.p.spine[1] = 0.2; s.p.chest[1] = 0.22; s.p.twist = -0.4 * z; s.p.face = -1.0 * z; s.p.look = -0.12; };
  return waits([{ t: 0, p: pockets, hold: 7 }, { t: 0.7, p: out, hold: 2.1 }, { t: 0.9, p: on(pockets, (s) => { s.p.look = 0.35; }), hold: 1.4 }, { t: 1, p: front, hold: 8 }, { t: 0.8, p: on(front, (s) => { s.p.face = -0.9 * z; }), hold: 1.6 }, { t: 1, p: pockets }]);
});
/** The wrist, though it has not been a minute. */
const wrist = () => once('wrist', () => {
  const up: Fill = (s) => { s.hand(1, 0.235, 1.2, 0.0).palm(1, -0.45, -0.75, 0.3).tips(1, 0.05, 0.1, 1).bend(1, -0.1, -0.9, -0.9).hand(0, 0.2, 1.17, 0.03).palm(0, -0.3, -0.5, -0.7).tips(0, 0.3, 0.3, -0.9); s.p.grip[1] = 0.4; s.p.look = 0.62; s.p.face = 0.1; };
  return waits([{ t: 0, p: front, hold: 6 }, { t: 0.55, p: up, hold: 1.3 }, { t: 0.7, p: on(pockets, (s) => { s.p.look = -0.25; s.p.face = 0.3; s.p.lean = -0.05; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.12; }), hold: 0.8 }, { t: 0.8, p: pockets, hold: 9 }, { t: 0.55, p: up, hold: 0.8 }, { t: 0.7, p: front }]);
});
const cold = () => once('cold', () => {
  const rub: Fill = (s) => { s.hand(0, 0.25, 1.17, 0.012).hand(1, 0.25, 1.16, -0.02).palm(0, 0, -0.1, -1).palm(1, 0, 0.1, 1).tips(0, 0.6, 0.75, -0.15).tips(1, 0.6, 0.75, 0.15).bend(0, -0.3, -1, 0.6).bend(1, -0.3, -1, -0.6); s.p.grip[0] = s.p.grip[1] = 0.12; s.p.lean = 0.05; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.22; s.p.look = 0.2; };
  const in_: Fill = (s) => { folded(s); s.p.shrug[0][0] = s.p.shrug[1][0] = 0.24; s.p.lean = 0.05; s.p.look = 0.18; };
  return waits([{ t: 0, p: in_, hold: 7 }, { t: 0.7, p: rub, hold: 2.4 }, { t: 0.4, p: on(rub, (s) => { s.hand(0, 0.2, 1.39, 0.03).hand(1, 0.2, 1.38, -0.03); s.p.look = 0.28; }), hold: 1.2 }, { t: 1.2, p: on(pockets, (s) => { s.p.shrug[0][0] = s.p.shrug[1][0] = 0.24; s.p.look = 0.12; }), hold: 8 }, { t: 0.9, p: in_ }], (t, b) => {
    const u = t % 21.8, r = span(u, 7.8, 8, 10, 10.2), shake = bell(u, 4.6, 0.9) + bell(u, 15.5, 1.1);
    if (r) { const h = B.handR * 3, l = B.handL * 3, d = 0.035 * sin(t * 15) * r; hand(b, 0, { at: [b.p[h] + d, b.p[h + 1] + d, b.p[h + 2]] }); hand(b, 1, { at: [b.p[l] - d, b.p[l + 1] - d, b.p[l + 2]] }); }
    if (shake) { nudge(b, B.chest, 0, 0.025 * sin(t * 38) * shake, 0); b.solve(B.chest); }
  });
});
/** A newspaper over the head: the right hand holds it, and the shoulders are up. The day is spoiled, but the hair is not. */
const paper = () => once('paper', () => drawn((s, t) => {
  const d = 0.012 * sin(t * 2.1) + 0.008 * sin(t * 5.3);
  s.hand(0, 0.07, 1.8 + d, 0.09).bend(0, 0.25, -0.35, 1).palm(0, 0.05, 1, 0).tips(0, 0.35, 0.1, -1); s.p.grip[0] = 0.3; s.hand(1, 0.17, 1.17, 0.02).bend(1, -0.1, -1, -0.7).palm(1, -1, 0, 0.1).tips(1, 0, 0.3, 1); s.p.grip[1] = 0.6;
  s.p.shrug[0][0] = 0.2; s.p.shrug[1][0] = 0.24; s.p.lean = 0.09; s.p.look = 0.12; s.p.tilt = -0.04;
}));
/** A picture of whatever is there: the phone comes up, a little to the left, no, back, that is it; then a look at what came out. */
export const PICTURE = 7.4;
const picture = () => once('picture', () => {
  const up = (z: number, x = 0): Fill => (s) => { s.hand(0, 0.36 + x, 1.46, 0.055 + z).palm(0, -0.95, 0.05, -0.2).tips(0, 0.1, 1, -0.15).bend(0, -0.1, -1, 0.7).hand(1, 0.35 + x, 1.43, -0.06 + z).palm(1, -0.8, 0.2, 0.5).tips(1, 0.25, 0.9, 0.3).bend(1, -0.1, -1, -0.7); s.p.grip[0] = 0.5; s.p.grip[1] = 0.45; s.p.look = 0.05; s.p.lean = 0.02; };
  const see: Fill = (s) => { s.hand(0, 0.27, 1.17, 0.05).palm(0, -0.8, 0.55, -0.15).tips(0, 0.5, 0.8, -0.3).hand(1, 0.27, 1.16, -0.05).palm(1, -0.7, 0.5, 0.4).tips(1, 0.55, 0.75, 0.3); s.p.grip[0] = s.p.grip[1] = 0.5; s.p.look = 0.62; };
  return flow([{ t: 0, p: see }, { t: 0.7, p: up(0), hold: 0.5 }, { t: 0.5, p: on(up(-0.06, 0.03), (s) => { s.p.twist = 0.12; s.p.tilt = -0.06; }), hold: 0.5 }, { t: 0.45, p: on(up(0.02, 0.05), (s) => { s.p.lean = 0.07; }), hold: 1.3 }, { t: 0.7, p: see, hold: 1.8 }, { t: 0.9, p: pockets }], { top: (t, b) => alive(b, t, 0.5, 0.4, true) });
});
/** Look, over there. A pointing arm that means it, and a glance at whoever is along. */
const there = (z: 1 | -1) => once(`there${z}`, () => {
  const i = (z > 0 ? 0 : 1) as 0 | 1, arm_ = (x: number, y: number): Fill => (s) => { s.hand(i, 0.47 + x, 1.41 + y, z * 0.2).bend(i, -0.1, -1, z * 0.5).palm(i, 0, -0.7, -z).tips(i, 1, 0.1, 0); s.p.point[i] = 1; s.p.grip[i] = 0.95; s.p.lean = 0.05; s.p.shrug[i][1] = 0.12; s.p.look = -0.03; };
  return flow([{ t: 0, p: () => {} }, { t: 0.6, p: arm_(0, 0), hold: 0.45 }, { t: 0.18, p: arm_(0.03, -0.02) }, { t: 0.18, p: arm_(0, 0.01), hold: 0.3 }, { t: 0.4, p: on(arm_(0, 0), (s) => { s.p.face = z * 0.9; }), hold: 0.9 }, { t: 0.7, p: () => {} }], { top: (t, b) => alive(b, t, 0.6, 0.4, true) });
});
/** Hands behind the back, a slow lean forward: what does it say on that sign? */
const study = () => once('study', () => {
  const back: Fill = (s) => { s.hand(0, -0.165, 0.94, 0.05).hand(1, -0.18, 0.92, -0.05).bend(0, -0.9, 0, 0.7).bend(1, -0.9, 0, -0.7).tips(0, -0.1, -0.5, -0.85).tips(1, -0.1, -0.5, 0.85); };
  const beside: Fill = (s) => { s.hand(0, -0.02, 0.93, 0.3).hand(1, -0.02, 0.93, -0.3).bend(0, -0.8, 0, 0.8).bend(1, -0.8, 0, -0.8); }; // round the hips, not through them
  return waits([{ t: 0, p: back, hold: 4 }, { t: 1, p: on(back, (s) => { s.p.spine[1] = 0.2; s.p.chest[1] = 0.18; s.p.look = -0.1; }), hold: 3.4 }, { t: 0.9, p: on(back, (s) => { s.p.tilt = 0.16; }), hold: 2.6 }, { t: 0.5, p: beside }, { t: 0.6, p: on(folded, (s) => { s.hand(0, 0.19, 1.42, 0.02).palm(0, -1, 0.1, -0.2).tips(0, -0.2, 0.8, -0.4); s.p.grip[0] = 0.75; s.p.look = 0.06; }), hold: 4 }, { t: 0.6, p: beside }, { t: 0.5, p: back }]);
});
export const STANDS = { peerRight: () => peer(1), peerLeft: () => peer(-1), wrist, cold, paper, picture, thereRight: () => there(1), thereLeft: () => there(-1), study } as const;
export type Stand = keyof typeof STANDS;

// ------------------------------------------------------------- an audience --
/** Popcorn: it goes on by itself, only at the good places the hand stops half way. */
export const popcorn = (h: number, seed: number) => {
  const leg = Math.floor(seed * 5) % 5;
  return once(`corn${h.toFixed(2)}${leg}`, () => {
    const pot: Fill = (s) => { LEGS[leg](s); s.hand(1, 0.21, h + 0.27, -0.02).bar(1, 0, 1, 0).bend(1, -0.4, -0.8, -0.8); s.p.grip[1] = 0.6; s.p.look = -0.12; }, dig: Fill = (s) => { pot(s); s.hand(0, 0.2, h + 0.42, 0.03).palm(0, -0.1, -0.6, -0.4).tips(0, 0.05, -1, -0.3).bend(0, -0.3, -0.6, 0.9); s.p.grip[0] = 0.5; }, eat: Fill = (s) => { pot(s); s.hand(0, 0.135, h + 0.64, 0.02).palm(0, -1, 0.1, -0.2).tips(0, -0.4, 0.75, -0.3).bend(0, 0.1, -1, 0.7); s.p.grip[0] = 0.6; };
    const st = (t: number, p: Fill, hold = 0): Stage => ({ t, hold, p: seated(h, p) });
    return flow([st(0, dig, 0.5), st(0.55, eat, 0.35), st(0.5, dig, 0.4), st(0.5, eat, 0.3), st(0.6, dig, 0.3), st(0.4, (s) => { eat(s); s.hand(0, 0.24, h + 0.57, 0.05); }, 2.4), st(0.35, eat, 0.4), st(0.7, (s) => { pot(s); }, 6), st(0.6, dig)], { back: 0, top: (t, b) => alive(b, t, 0.7, 0.6, true) });
  });
};
/** Applause of somebody who sits, with a beat of their own; it thins out by itself. `seed` makes it early or late, quick or slow. */
export const APPLAUSE = 5.6;
export const applause = (h: number, seed: number) => {
  const n = Math.floor(seed * 5) % 5;
  return once(`clap${h.toFixed(2)}${n}`, () => { const f = 2.5 + 0.23 * n, late = 0.12 * ((n * 3) % 5); return drawn((s, t) => {
    const k = span(t, late, late + 0.4, 4.3 + late, 5 + late * 0.5), c = abs(Math.cos((t - late) * f * Math.PI)), y = h + (n % 2 ? 0.56 : 0.48), g = 0.03 + 0.1 * c * (1 - 0.4 * ramp(t, 3, 5));
    seated(h, onLap(h))(s); LEGS[n](s); s.p.look = -0.08; s.p.lean = -0.03 + 0.05 * k;
    { const m = (a: number, b: number) => a + (b - a) * k; s.hand(0, m(0.26, 0.27), m(h + 0.215, y + 0.02 * c), m(0.05, g)).hand(1, m(0.24, 0.27), m(h + 0.235, y - 0.02), m(-0.045, -0.028 - 0.03 * c)).bend(0, m(-0.7, -0.25), m(-0.4, -1), 0.85).bend(1, m(-0.7, -0.25), m(-0.4, -1), -0.85); s.palm(0, m(0, -0.1), m(-1, -0.1), m(-0.2, -1)).palm(1, m(0, 0.1), m(-1, 0.35), m(0.2, 1)).tips(0, m(0.7, 0.62), m(0, 0.8), m(-0.7, -0.1)).tips(1, m(0.6, 0.75), m(0, 0.65), m(0.8, 0.25)); s.p.grip[0] = s.p.grip[1] = 0.12; }
  }, { length: APPLAUSE, top: (t, b) => alive(b, t, 0.5, n * 0.2, true) }); });
};
/** Something funny on the screen: the shoulders shake, the head goes back, and one looks at one's neighbour. `left` says on which side that is. */
export const CHUCKLE = 3.2;
export const chuckle = (h: number, seed: number, left: number) => once(`laugh${h.toFixed(2)}${Math.floor(seed * 5) % 5}${left}`, () => {
  const n = Math.floor(seed * 5) % 5, late = 0.09 * n;
  return drawn((s, t) => { seated(h, onLap(h))(s); LEGS[n](s); const k = span(t, late, late + 0.3, 2.2, 3.1); s.p.lean = -0.05 + 0.14 * k * sin(min(1, t) * 3); s.p.look = -0.12 - 0.16 * span(t, late, late + 0.35, 1, 1.5); s.p.face = left * 0.85 * span(t, 1.1, 1.5, 2.1, 2.7); }, { length: CHUCKLE, top: (t, b) => { const k = span(t, late + 0.1, late + 0.3, 1.7, 2.5), q = sin((t - late) * 27); nudge(b, B.chest, -0.035 * q * k, 0, 0); nudge(b, B.collarR, 0, 0, -0.05 * q * k); nudge(b, B.collarL, 0, 0, 0.05 * q * k); alive(b, t, 0.5, n * 0.2, true); } });
});

