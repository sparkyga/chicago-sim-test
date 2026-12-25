/** What people do on the way: with a cup, a phone or an umbrella in one hand, with the hands in the pockets, side by side with somebody. Only the arms are taken (`Motion.arms`), so hips, shoulders and head go on
 *  walking and the free arm swings. What the head does meanwhile is said by `head`: turned to the left, down, to the right, for `Person.nod`. Below are the small things for which one stops.
 *  Look at them: node tests/tools/strip.mjs out.png --sides front,side --n 16 --to 16 way:cup way:text stop:lace */
import type { Motion } from './clips';
import { bell, hand, span } from './cut';
import { flow as flows, type Stage } from './flow';
import { drawn } from './gestures';
import type { Fill } from './habits';
import { B, type Body } from './rig';
import { ANKLE, nudge } from './solve';
import type { Prop } from '../render/held';

const { sin, max, PI } = Math;
/** Stages that say how long the way to them takes. */
const flow = (stages: readonly Stage[], o?: Parameters<typeof flows>[1]) => { let at = 0; return flows(stages.map((s) => ({ ...s, t: (at += s.t) })), { loose: true, ...o }); };
const on = (f: Fill, more: Fill): Fill => (s) => { f(s); more(s); };
export type Head = [left: number, down: number, right: number];

/** Something that goes on while one walks. */
export interface Habit {
  motion: Motion; prop?: Prop;
  /** Fills in what the head does at t seconds of the loop. */
  head?: (t: number, o: Head) => void;
  /** How much slower or faster one is with it. */
  pace?: number;
}
const only = (m: Motion, right: number, left: number): Motion => ({ length: m.length, loop: m.loop, grips: m.grips, points: m.points, arms: [right, left], sample: (t, b) => m.sample(t, b) });
const other = (m: Motion): Motion => { const g: [number, number] = [0.3, 0.3], q: [number, number] = [0, 0], a = m.arms ?? [1, 1]; return { length: m.length, loop: m.loop, grips: g, points: q, arms: [a[1], a[0]], sample(t, b) { m.sample(t, b); (b as Body).mirror(); g[0] = m.grips?.[1] ?? 0.3; g[1] = m.grips?.[0] ?? 0.3; q[0] = m.points?.[1] ?? 0; q[1] = m.points?.[0] ?? 0; } }; };

// ----------------------------------------------------------------- walking --
const cup: Fill = (s) => { s.hand(0, 0.25, 1.1, 0.17).bar(0, 0.04, 1, -0.06).bend(0, -0.5, -1, 0.6); s.p.grip[0] = 0.7; }, lips: Fill = (s) => { s.hand(0, 0.2, 1.42, 0.045).bar(0, -0.3, 1, -0.05).bend(0, -0.1, -1, 0.75); s.p.grip[0] = 0.7; };
/** Sips at seconds 5.6 and 15. */
const SIPS = [5.6, 15], CUP = only(flow([{ t: 0, p: cup, hold: 5 }, { t: 0.6, p: lips, hold: 1 }, { t: 0.8, p: cup, hold: 7 }, { t: 0.6, p: lips, hold: 1.3 }, { t: 0.9, p: on(cup, (s) => s.hand(0, 0.2, 1.04, 0.21)), hold: 5 }, { t: 0.8, p: cup }], { back: 0 }), 1, 0);
const screen: Fill = (s) => { s.hand(0, 0.29, 1.19, 0.06).palm(0, -0.8, 0.55, -0.15).tips(0, 0.5, 0.8, -0.3).bend(0, -0.45, -1, 0.6); s.p.grip[0] = 0.5; }, low: Fill = (s) => { s.hand(0, 0.22, 1.03, 0.2).palm(0, -0.6, 0.6, -0.4).tips(0, 0.8, 0.3, -0.4).bend(0, -0.6, -1, 0.5); s.p.grip[0] = 0.55; };
/** Looks at it, looks where the way goes, looks at it; lets it sink; and again. */
const TEXT = only(flow([{ t: 0, p: screen, hold: 11 }, { t: 0.8, p: low, hold: 4.2 }, { t: 0.7, p: screen, hold: 5 }, { t: 0.5, p: on(screen, (s) => s.hand(0, 0.27, 1.24, 0.03)), hold: 3 }, { t: 0.5, p: screen }], { back: 0, top: (t, b) => { const u = t % 25.7, k = max(0, sin(u * 1.3)) * span(u, 1, 1.5, 10, 10.6), h = B.handR * 3; if (k) hand(b, 0, { at: [b.p[h], b.p[h + 1] + 0.004 * sin(t * 17) * k, b.p[h + 2]] }); } }), 1, 0);
const ear: Fill = (s) => { s.hand(0, 0.055, 1.52, 0.17).palm(0, 0.1, 0, -1).tips(0, 0.05, 1, 0.05).bend(0, 0.25, -1, 0.7); s.p.grip[0] = 0.5; };
const EAR = only(flow([{ t: 0, p: ear, hold: 9 }, { t: 0.9, p: on(ear, (s) => s.hand(0, 0.065, 1.535, 0.165)), hold: 7 }, { t: 0.9, p: ear }], { back: 0 }), 1, 0);
const pocket: Fill = (s) => { s.hand(0, 0.075, 0.935, 0.205).hand(1, 0.075, 0.935, -0.205).tips(0, 0.35, -1, -0.25).tips(1, 0.35, -1, 0.25).bend(0, -0.8, 0, 0.75).bend(1, -0.8, 0, -0.75); s.p.grip[0] = s.p.grip[1] = 0.1; };
const POCKETS = drawn((s) => pocket(s), { length: 1e6 }), CROSSED = drawn((s) => { s.hand(0, 0.185, 1.16, -0.075).hand(1, 0.16, 1.125, 0.085).bend(0, 0.15, -1, 0.62).bend(1, 0.15, -1, -0.62).tips(0, -0.25, 0.28, -1).tips(1, -0.35, -0.12, 1).palm(0, -1, -0.1, 0.2).palm(1, -1, 0.1, -0.2); s.p.shrug[0][0] = s.p.shrug[1][0] = 0.2; }, { length: 1e6 });
const shaft: Fill = (s) => { s.hand(0, 0.19, 1.17, 0.13).bar(0, 0.03, 1, -0.02).bend(0, -0.35, -1, 0.65); s.p.grip[0] = 0.92; };
const BROLLY = only(drawn((s, t) => { shaft(s); s.p.hands[0][1] += 0.006 * sin(t * 1.9); s.p.hands[0][2] += 0.008 * sin(t * 1.1); }, { length: 1e6 }), 1, 0);
const BEAT = 2 * PI * 1.9;
const LICKS = [3.2, 7.4, 12.6], ICE = only(flow([{ t: 0, p: cup, hold: 2.8 }, { t: 0.5, p: lips, hold: 0.8 }, { t: 0.6, p: cup, hold: 2.8 }, { t: 0.5, p: lips, hold: 0.8 }, { t: 0.6, p: cup, hold: 3.8 }, { t: 0.5, p: lips, hold: 1.1 }, { t: 0.7, p: cup, hold: 3 }], { back: 0 }), 1, 0);

/** Ways to be on the way. `pocket` is one hand, `pockets` both. Every one has a left-handed twin, see `habit`. */
const HABITS = {
  cup: { motion: CUP, prop: 'cup', pace: 0.95, head: (t, o) => { const u = t % CUP.length; for (const a of SIPS) o[1] -= 0.2 * span(u, a - 0.35, a + 0.1, a + 0.7, a + 1.2); } },
  text: { motion: TEXT, prop: 'phone', pace: 0.86, head: (t, o) => { const u = t % TEXT.length; o[1] += 0.55 * (span(u, 0.2, 0.7, 4.6, 4.9) + span(u, 5.7, 6.1, 10.8, 11.3) + span(u, 16.4, 16.9, 25.2, 25.7)); } },
  call: { motion: EAR, prop: 'phone', pace: 0.93, head: (t, o) => { const u = t % 13; o[1] += 0.12 + 0.07 * bell(u, 2, 0.5) + 0.07 * bell(u, 2.5, 0.5) + 0.1 * bell(u, 8.4, 0.6); o[0] += 0.12 * sin(t * 0.7); o[2] += 0.1; } },
  pockets: { motion: only(POCKETS, 1, 1) }, pocket: { motion: only(POCKETS, 1, 0) },
  hug: { motion: only(CROSSED, 1, 1), pace: 1.05, head: (_, o) => { o[1] += 0.16; } },
  brolly: { motion: BROLLY, prop: 'brolly', pace: 1.04 },
  /** Flowers for somebody, a pizza that is still hot, a cone, a book that cannot wait, a case on wheels. */
  flowers: { motion: only(drawn((s, t) => { s.hand(0, 0.21, 1.16, 0.12).bar(0, 0.12, 1, -0.12).bend(0, -0.4, -1, 0.6); s.p.grip[0] = 0.85; s.p.hands[0][1] += 0.008 * sin(t * 1.3); }, { length: 1e6 }), 1, 0), prop: 'flowers', head: (t, o) => { const u = t % 17; o[1] += 0.3 * span(u, 6, 6.6, 8, 8.7); o[2] += 0.05 * span(u, 6, 6.6, 8, 8.7); } },
  pizza: { motion: only(drawn((s) => { s.hand(0, 0.3, 1.02, 0.1).palm(0, 0, 1, 0).tips(0, 1, 0, -0.12).bend(0, -0.5, -1, 0.7).hand(1, 0.3, 1.02, -0.1).palm(1, 0, 1, 0).tips(1, 1, 0, 0.12).bend(1, -0.5, -1, -0.7); s.p.grip[0] = s.p.grip[1] = 0.08; }, { length: 1e6 }), 1, 1), prop: 'pizza', pace: 1.08, head: (t, o) => { o[1] += 0.18 * span(t % 11, 3, 3.5, 4.4, 5); } },
  ice: { motion: ICE, prop: 'cone', pace: 0.88, head: (t, o) => { const u = t % ICE.length; for (const a of LICKS) o[1] += 0.12 * span(u, a - 0.3, a, a + 0.8, a + 1.2); } },
  reads: { motion: only(drawn((s, t) => { s.hand(1, 0.28, 1.19, -0.09).palm(1, -0.75, 0.65, 0.15).tips(1, 0.55, 0.45, 0.7).bend(1, -0.5, -0.8, -0.7); s.p.grip[1] = 0.4; s.p.hands[1][1] += 0.005 * sin(t * 1.7); }, { length: 1e6 }), 0, 1), prop: 'book', pace: 0.78, head: (t, o) => { const u = t % 19; o[1] += 0.5 * (span(u, 0, 0.5, 9, 9.4) + span(u, 11, 11.5, 18.2, 18.7)); o[0] += 0.12 * span(u, 0, 0.5, 9, 9.4); } },
  case: { motion: only(drawn((s) => { s.hand(0, -0.13, 0.84, 0.25).bar(0, 0.6, 0.8, 0).bend(0, -0.6, 0, 1); s.p.grip[0] = 0.95; }, { length: 1e6 }), 1, 0), prop: 'case' },
  /** Music nobody else hears. */
  tune: { motion: only(POCKETS, 0, 1), head: (t, o) => { const k = 0.4 + 0.6 * span(t % 23, 2, 4, 15, 18); o[1] += 0.055 * k * (0.5 + 0.5 * sin(t * BEAT)); o[2] += 0.05 * k * sin(t * BEAT * 0.5); } },
} satisfies Record<string, Habit>;
export type HabitName = keyof typeof HABITS;
export const HABIT_NAMES = Object.keys(HABITS) as HabitName[];
const twins = new Map<HabitName, Habit>();
/** `left` for the other hand; not for those who hold something, which is drawn for the right one. */
export function habit(n: HabitName, left = false): Habit {
  const h: Habit = HABITS[n]; if (!left || h.prop) return h;
  let o = twins.get(n); if (!o) twins.set(n, (o = { ...h, motion: other(h.motion) })); return o;
}

// ------------------------------------------------- once, without stopping --
const lax: Fill = () => {};
const dab = (m: Motion, r = 1, l = 0) => only(m, r, l);
/** Small things in between, with the arms only and with what the head does. */
export const ASIDES = {
  /** Into the elbow. */
  sneeze: { motion: dab(flow([{ t: 0, p: lax }, { t: 0.45, p: (s) => s.hand(0, 0.2, 1.36, -0.02).tips(0, 0, 0.5, -1).bend(0, 0.3, -0.7, 0.9) }, { t: 0.2, p: (s) => s.hand(0, 0.17, 1.5, -0.16).tips(0, -0.1, 0.35, -1).bend(0, 0.9, -0.1, 0.5), hold: 0.5 }, { t: 0.7, p: lax }])), head: (t: number, o: Head) => { o[1] += -0.22 * bell(t, 0.42, 0.6) + 0.5 * span(t, 0.55, 0.68, 1.1, 1.6); } },
  hair: { motion: dab(flow([{ t: 0, p: lax }, { t: 0.55, p: (s) => s.hand(0, 0.12, 1.66, 0.12).palm(0, -0.8, -0.2, -0.5).tips(0, -0.2, 0.9, -0.4).bend(0, 0.2, -0.2, 1) }, { t: 0.45, p: (s) => s.hand(0, -0.02, 1.69, 0.13).palm(0, -0.2, -0.5, -0.8).tips(0, -0.8, 0.5, -0.3).bend(0, 0.2, 0, 1), hold: 0.1 }, { t: 0.65, p: lax }])), head: (t: number, o: Head) => { o[2] += 0.12 * span(t, 0.3, 0.6, 1, 1.5); } },
  strap: { motion: dab(flow([{ t: 0, p: lax }, { t: 0.5, p: (s) => s.hand(0, 0.13, 1.4, 0.15).tips(0, -0.4, 0.8, -0.1).palm(0, -1, -0.2, -0.1).bend(0, 0, -1, 0.7), hold: 0.25 }, { t: 0.18, p: (s) => s.hand(0, 0.12, 1.44, 0.14).tips(0, -0.4, 0.8, -0.1).palm(0, -1, -0.2, -0.1).bend(0, 0, -1, 0.7), hold: 0.5 }, { t: 0.6, p: lax }])), head: (t: number, o: Head) => { o[2] -= 0.09 * bell(t, 0.9, 0.9); } },
  watch: { motion: dab(flow([{ t: 0, p: lax }, { t: 0.5, p: (s) => s.hand(1, 0.25, 1.2, -0.03).palm(1, -0.45, -0.75, 0.3).tips(1, 0.05, 0.1, 1).bend(1, -0.1, -0.9, -0.9), hold: 0.8 }, { t: 0.55, p: lax }]), 0, 1), head: (t: number, o: Head) => { o[1] += 0.5 * span(t, 0.3, 0.6, 1.2, 1.6); o[0] += 0.08 * span(t, 0.3, 0.6, 1.2, 1.6); } },
  hello: { motion: dab(flow([{ t: 0, p: lax }, { t: 0.4, p: (s) => s.hand(0, 0.26, 1.42, 0.3).palm(0, 1, 0.1, -0.1).tips(0, 0.05, 1, 0.1).bend(0, -0.2, -1, 0.5), hold: 0.55 }, { t: 0.55, p: lax }])), head: (t: number, o: Head) => { o[1] += 0.14 * bell(t, 0.75, 0.5); } },
  brow: { motion: dab(flow([{ t: 0, p: lax }, { t: 0.55, p: (s) => s.hand(0, 0.175, 1.645, -0.05).palm(0, -1, 0, 0).tips(0, 0.1, 0.4, -1).bend(0, 0.3, -0.5, 1) }, { t: 0.5, p: (s) => s.hand(0, 0.145, 1.655, 0.125).palm(0, -1, 0, -0.2).tips(0, -0.1, 0.6, -0.8).bend(0, 0.2, -0.5, 1) }, { t: 0.6, p: lax }])), head: (t: number, o: Head) => { o[1] += 0.18 * span(t, 0.3, 0.6, 1.1, 1.5); } },
} satisfies Record<string, { motion: Motion; head: (t: number, o: Head) => void }>;
export type Aside = keyof typeof ASIDES;

// ---------------------------------------------------------- for a moment --
/** A lace has come undone: down on one knee, two loops, a pull, and up again. The whole body. */
export const LACE = (() => {
  const knee: Fill = (s) => { s.hip(-0.12, 0.43, 0.02).foot(1, 0.2, ANKLE + 0.012, -0.1, 0, 0.05).foot(0, -0.36, ANKLE + 0.075, 0.12, 0.85, 0.05); s.p.lean = 0.72; s.p.look = 0.5; s.p.face = 0.08; };
  const tie = (r: [number, number, number], l: [number, number, number]): Fill => on(knee, (s) => { s.hand(0, ...r).hand(1, ...l).palm(0, -0.2, -0.3, -1).palm(1, -0.2, -0.3, 1).tips(0, 0.3, -1, -0.2).tips(1, 0.3, -1, 0.2).bend(0, -0.3, 0.1, 1).bend(1, -0.3, 0.1, -1); s.p.grip[0] = s.p.grip[1] = 0.55; });
  const A = tie([0.24, 0.17, -0.055], [0.24, 0.17, -0.135]);
  return flow([{ t: 0, p: lax }, { t: 0.35, p: (s) => { s.p.look = 0.7; s.p.lean = 0.08; }, hold: 0.25 }, { t: 0.38, p: (s) => { s.hip(0.0, 0.84, 0.01).foot(1, 0.2, ANKLE + 0.015, -0.1, 0, 0.05).foot(0, -0.17, ANKLE + 0.06, 0.12, 0.5, 0.05).hand(0, 0.2, 0.72, 0.17).hand(1, 0.24, 0.7, -0.17); s.p.lean = 0.35; s.p.look = 0.6; } }, { t: 0.55, p: A, hold: 0.3 }, { t: 0.4, p: tie([0.25, 0.23, 0.0], [0.24, 0.21, -0.16]) }, { t: 0.35, p: tie([0.24, 0.18, -0.12], [0.25, 0.2, -0.08]) }, { t: 0.4, p: A, hold: 0.25 }, { t: 0.32, p: tie([0.24, 0.2, 0.015], [0.24, 0.2, -0.205]), hold: 0.35 },
    { t: 0.4, p: on(knee, (s) => { s.hand(0, 0.02, 0.4, 0.2).hand(1, 0.2, 0.56, -0.1).palm(1, 0, -1, 0).tips(1, 0.8, -0.2, 0.4); s.p.lean = 0.4; s.p.look = 0.1; }) }, { t: 0.5, p: (s) => { s.hip(0.03, 0.8, -0.02).foot(1, 0.2, ANKLE + 0.012, -0.1, 0, 0.05).foot(0, -0.14, ANKLE + 0.075, 0.12, 0.45, 0.05).hand(0, 0.12, 0.8, 0.24).hand(1, 0.2, 0.8, -0.2); s.p.lean = 0.24; } }, { t: 0.3, p: (s) => { s.hip(0.05, 0.9, -0.02).foot(1, 0.13, ANKLE + 0.03, -0.1, 0, 0.05).foot(0, 0.02, ANKLE + 0.03, 0.105); s.p.lean = 0.06; } }, { t: 0.4, p: lax }]);
})();
/** Keys? Phone? Both pockets, the ones behind, a look back: it lies at home. */
export const PATS = (() => {
  const at = (r: [number, number, number], l: [number, number, number], look = 0.35): Fill => (s) => { s.hand(0, ...r).hand(1, ...l).palm(0, 0, 0, -1).palm(1, 0, 0, 1).tips(0, 0.3, -0.9, 0).tips(1, 0.3, -0.9, 0).bend(0, -0.8, 0, 0.8).bend(1, -0.8, 0, -0.8); s.p.grip[0] = s.p.grip[1] = 0.12; s.p.look = look; };
  const out = at([0.08, 0.95, 0.255], [0.08, 0.95, -0.255]), in_ = at([0.075, 0.935, 0.205], [0.075, 0.935, -0.205]), back = at([-0.13, 0.95, 0.19], [-0.13, 0.95, -0.19], 0.1);
  return flow([{ t: 0, p: lax }, { t: 0.4, p: out }, { t: 0.14, p: in_ }, { t: 0.16, p: out }, { t: 0.14, p: in_, hold: 0.2 }, { t: 0.35, p: at([-0.12, 0.96, 0.24], [-0.12, 0.96, -0.24], 0.1) }, { t: 0.14, p: back, hold: 0.25 }, { t: 0.5, p: (s) => { s.hand(0, 0.15, 1.02, 0.36).palm(0, 0, 1, -0.2).tips(0, 0.8, 0, 0.5).hand(1, 0.05, 0.93, -0.25); s.p.look = -0.12; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.16; s.p.tilt = 0.08; }, hold: 0.5 }, { t: 0.5, p: lax }]);
})();
/** On the toes and back, arms hanging: the light takes its time. For somebody who stands (`Person.over`). */
export const BOB = flow([{ t: 0, p: pocket, hold: 3 }, { t: 0.5, p: on(pocket, (s) => { s.p.look = 0.3; }), hold: 1.6 }, { t: 0.8, p: on(pocket, (s) => { s.p.face = 0.7; }), hold: 1.5 }, { t: 0.9, p: on(pocket, (s) => { s.p.face = -0.65; }), hold: 1.7 }, { t: 0.8, p: on(pocket, (s) => { s.p.look = -0.12; s.p.lean = -0.04; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.16; }), hold: 0.6 }, { t: 0.9, p: pocket }], { back: 0, top: (t, b) => { nudge(b, B.chest, 0.012 * sin(t * 1.4), 0.03 * sin(t * 0.5), 0); b.solve(B.chest); } });
/** Reads on a phone and stands with it; an upper body, `head` is in it. */
export const SCREEN = flow([{ t: 0, p: on(screen, (s) => { s.p.look = 0.62; }), hold: 6 }, { t: 0.5, p: on(screen, (s) => { s.p.look = -0.02; s.p.face = 0.4; }), hold: 1.3 }, { t: 0.5, p: on(screen, (s) => { s.p.look = 0.62; s.hand(1, 0.29, 1.17, -0.03).palm(1, -0.7, 0.3, 0.6).tips(1, 0.4, 0.6, 0.7); s.p.grip[1] = 0.7; s.p.point[1] = 1; }), hold: 4 }, { t: 0.6, p: on(screen, (s) => { s.p.look = 0.62; }) }], { back: 0 });
export const STOPS = { lace: LACE, pats: PATS, bob: BOB, screen: SCREEN } as const;
