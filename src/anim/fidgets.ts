/** Small things of somebody who stands and waits, the player as well: for trunk, head and arms, on top of legs that stand by themselves . They begin and end with hanging arms.
 *  They are given to the engine below, which picks one now and then. Look at them: node tests/tools/strip.mjs out.png --sides front,quarter --n 16 stop:neck stop:folded */
import type { Motion } from './clips';
import { alive, bell, hand, shoulders, span, tip } from './cut';
import { flow as flows, type Stage } from './flow';
import { drawn, onHead } from './gestures';
import { fidget, PASSING, STYLES } from './gait';
import * as H from './habits';
import { ASIDES } from './onway';
import { B, type Body } from './rig';

const { sin } = Math, lax: H.Fill = () => {};
/** Stages with the time it takes to reach them. A breath and a wandering look come with it. */
const once = (stages: readonly Stage[], top?: (t: number, b: Body) => void) => { let at = 0; return flows(stages.map((s) => ({ ...s, t: (at += s.t) })), { loose: true, top: (t, b) => { alive(b, t, 0.8, 0.37); top?.(t, b); } }); };
const on = (f: H.Fill, more: H.Fill): H.Fill => (s) => { f(s); more(s); };
const pockets: H.Fill = (s) => { s.hand(0, 0.075, 0.935, 0.205).hand(1, 0.075, 0.935, -0.205).tips(0, 0.35, -1, -0.25).tips(1, 0.35, -1, 0.25).bend(0, -0.8, 0, 0.75).bend(1, -0.8, 0, -0.75); s.p.grip[0] = s.p.grip[1] = 0.1; };
const beside: H.Fill = (s) => { s.hand(0, 0.03, 1.0, 0.27).hand(1, 0.03, 1.0, -0.27).tips(0, 0.35, -1, -0.1).tips(1, 0.35, -1, 0.1).bend(0, -0.8, 0, 0.8).bend(1, -0.8, 0, -0.8); }; // over the hips, not through them
const crossed: H.Fill = (s) => { s.p.lean = -0.03; s.hand(0, 0.185, 1.16, -0.075).hand(1, 0.16, 1.125, 0.085).bend(0, 0.15, -1, 0.62).bend(1, 0.15, -1, -0.62).tips(0, -0.25, 0.28, -1).tips(1, -0.35, -0.12, 1).palm(0, -1, -0.1, 0.2).palm(1, -1, 0.1, -0.2); s.p.grip[0] = 0.15; s.p.grip[1] = 0.3; s.p.shrug[0][1] = s.p.shrug[1][1] = 0.16; };
const hips: H.Fill = (s) => { for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.015, 0.995, z * 0.225).bend(i, -0.35, 0, z).tips(i, 0.75, -0.45, -z * 0.5).palm(i, 0, 0, -z); s.p.grip[i] = 0.2; } s.p.lean = -0.03; };
const round: H.Fill = (s) => { s.hand(0, -0.08, 0.97, 0.29).hand(1, -0.08, 0.97, -0.29).tips(0, -0.2, -1, -0.2).tips(1, -0.2, -1, 0.2).bend(0, -0.7, 0, 0.8).bend(1, -0.7, 0, -0.8); }; // round the hips to the back
const behind: H.Fill = (s) => { s.hand(0, -0.185, 0.955, 0.035).hand(1, -0.195, 0.985, -0.03).bend(0, -0.35, 0, 0.9).bend(1, -0.35, 0, -0.9).tips(0, 0, -0.55, -0.85).tips(1, 0, -0.35, 0.95).palm(0, -1, 0, 0).palm(1, -1, 0, 0); s.p.grip[0] = 0.35; s.p.grip[1] = 0.5; s.p.lean = -0.035; };
const clasped: H.Fill = (s) => { s.hand(0, 0.185, 0.925, 0.03).hand(1, 0.2, 0.9, -0.03).bend(0, -0.45, -0.3, 0.85).bend(1, -0.45, -0.3, -0.85).tips(0, 0.2, -0.65, -0.75).tips(1, 0.2, -0.8, 0.6).palm(0, -1, -0.1, 0).palm(1, -1, -0.1, 0); s.p.grip[0] = 0.5; s.p.grip[1] = 0.3; };
const elbow: H.Fill = (s) => { s.hand(0, 0.14, 1.07, -0.15).bend(0, -0.3, -0.9, 0.5).tips(0, -0.05, 0.15, -1).palm(0, -1, 0, 0); s.p.grip[0] = 0.4; s.p.shrug[1][0] = 0.05; };
const chin: H.Fill = (s) => { s.hand(1, 0.17, 1.1, 0.06).bend(1, -0.1, -0.9, -0.6).tips(1, 0, 0.1, 1).palm(1, -1, 0.2, 0).hand(0, 0.175, 1.4, 0.035).bend(0, 0.25, -1, 0.35).tips(0, -0.25, 0.75, -0.5).palm(0, -1, 0.1, -0.2); s.p.grip[0] = 0.45; s.p.grip[1] = 0.3; s.p.look = 0.1; };
/** The same way to stand for a good while, and the head goes here and there. */
const stay = (p: H.Fill, by: H.Fill, long: number, way: number) => once([{ t: 0, p: lax }, { t: 0.45, p: by }, { t: 0.45, p, hold: long * 0.3 }, { t: 0.9, p: on(p, (s) => { s.p.face = 0.5 * way; s.p.spine[1] = 0.05 * way; }), hold: long * 0.25 }, { t: 1, p: on(p, (s) => { s.p.face = -0.3 * way; s.p.look = (s.p.look ?? 0) + 0.16; s.p.tilt = 0.04 * way; }), hold: long * 0.2 }, { t: 0.8, p, hold: long * 0.25 }, { t: 0.45, p: by }, { t: 0.5, p: lax }]);

export const FIDGETS = {
  behind: stay(behind, round, 7, 1), clasped: stay(clasped, (s) => s.hand(0, 0.2, 0.95, 0.16).hand(1, 0.2, 0.95, -0.16), 6, -1), elbow: stay(elbow, (s) => s.hand(0, 0.26, 1.02, 0.08), 6.5, 1), chin: stay(chin, (s) => s.hand(0, 0.3, 1.15, 0.12).hand(1, 0.27, 1.0, -0.08), 5, -1),
  pockets: once([{ t: 0, p: lax }, { t: 0.45, p: beside }, { t: 0.4, p: pockets, hold: 2.2 }, { t: 0.8, p: on(pockets, (s) => { s.p.face = 0.6; s.p.spine[1] = 0.08; }), hold: 1.6 }, { t: 0.9, p: on(pockets, (s) => { s.p.look = 0.35; s.p.shrug[0][0] = s.p.shrug[1][0] = 0.12; }), hold: 1.3 }, { t: 0.7, p: pockets, hold: 1.5 }, { t: 0.4, p: beside }, { t: 0.5, p: lax }]),
  folded: once([{ t: 0, p: lax }, { t: 0.45, p: (s) => s.hand(0, 0.3, 1.0, 0.1).hand(1, 0.28, 0.96, -0.12).bend(0, -0.5, -1, 0.7).bend(1, -0.5, -1, -0.7) }, { t: 0.5, p: crossed, hold: 2.5 }, { t: 0.8, p: on(crossed, (s) => { s.p.face = -0.6; s.p.tilt = 0.05; }), hold: 1.8 }, { t: 0.8, p: on(crossed, (s) => { s.p.look = -0.12; s.p.lean = -0.06; }), hold: 1.8 }, { t: 0.45, p: (s) => s.hand(0, 0.28, 0.98, 0.14).hand(1, 0.27, 0.95, -0.16).bend(0, -0.5, -1, 0.7).bend(1, -0.5, -1, -0.7) }, { t: 0.55, p: lax }]),
  hips: once([{ t: 0, p: lax }, { t: 0.3, p: beside }, { t: 0.35, p: hips, hold: 1.5 }, { t: 0.7, p: on(hips, (s) => { s.p.face = 0.75; s.p.chest[1] = 0.12; }), hold: 1.4 }, { t: 0.9, p: on(hips, (s) => { s.p.face = -0.7; s.p.chest[1] = -0.12; }), hold: 1.4 }, { t: 0.7, p: hips, hold: 0.4 }, { t: 0.55, p: lax }]),
  /** The back of the neck, and the head goes round once. */
  neck: once([{ t: 0, p: lax }, { t: 0.45, p: (s) => s.hand(0, 0.12, 1.45, 0.3).bend(0, 0, -0.4, 1) }, { t: 0.4, p: (s) => { s.hand(0, -0.09, 1.52, 0.09).bend(0, 0.5, 0.1, 1).palm(0, 0.9, 0, -0.4).tips(0, -0.2, 0.3, -0.9); s.p.look = 0.25; }, hold: 1.7 }, { t: 0.45, p: (s) => s.hand(0, 0.12, 1.42, 0.3).bend(0, 0, -0.5, 1) }, { t: 0.55, p: lax, hold: 0.6 }], (t, b) => { const k = span(t, 0.9, 1.2, 2.2, 2.5), h = B.handR * 3; if (k) { hand(b, 0, { at: [b.p[h], b.p[h + 1] + 0.018 * sin(t * 10) * k, b.p[h + 2] + 0.01 * sin(t * 5) * k] }); tip(b, 0, 0, 0.12 * sin((t - 0.9) * 2.6) * k); } }),
  /** Shoulders back, one round and another. */
  roll: once([{ t: 0, p: lax, hold: 3.1 }], (t, b) => { const k = span(t, 0.15, 0.5, 2.4, 2.9), w = (t - 0.15) * 4.9; if (k) { shoulders(b, k * 0.17 * (1 - Math.cos(w)), -0.13 * k * sin(w)); tip(b, 0, -0.08 * k, 0.1 * k * sin(w * 0.5)); } }),
  /** Fingers laced, and the arms pushed out in front. */
  reach: once([{ t: 0, p: lax }, { t: 0.55, p: (s) => { for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.24, 1.14, z * 0.045).palm(i, -1, 0, 0).tips(i, 0.1, 0.3, -z).bend(i, -0.4, -0.6, z); s.p.grip[i] = 0.4; } }, hold: 0.15 }, { t: 0.6, p: (s) => { for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.5, 1.3, z * 0.05).palm(i, 1, 0, 0).tips(i, 0, 0.3, -z).bend(i, 0, -0.5, z); s.p.grip[i] = 0.25; } s.p.look = 0.3; s.p.lean = -0.05; }, hold: 1.0 }, { t: 0.5, p: (s) => { s.hand(0, 0.3, 1.0, 0.24).hand(1, 0.3, 1.0, -0.24); s.p.look = 0.05; } }, { t: 0.5, p: lax }]),
  hair: once([{ t: 0, p: lax }, { t: 0.4, p: (s) => s.hand(0, 0.26, 1.4, 0.24).bend(0, 0, -0.7, 1) }, { t: 0.95, p: (s) => s.hand(0, 0.05, 1.5, 0.26).bend(0, 0, -0.3, 1) }, { t: 0.65, p: lax, hold: 0.4 }], (t, b) => { const d = span(t, 0.5, 1.25, 9, 9.1); tip(b, 0, 0.12 * bell(t, 0.85, 0.9), -0.08 * bell(t, 0.9, 1)); onHead(b, 0, [0.12 - 0.17 * d, 0.2 + 0.02 * bell(d, 0.5, 1), 0.04 + 0.03 * d], [-0.7 + 0.7 * d, -0.7, -0.2], [-0.4, 0.5 - 0.6 * d, -0.75], span(t, 0.3, 0.5, 1.25, 1.5), [0.2, -0.3, 1]); }),
  /** The left cuff wants to be pulled straight, then the right one. */
  cuffs: once([{ t: 0, p: lax }, { t: 0.5, p: (s) => { s.hand(1, 0.27, 1.08, -0.05).tips(1, 0.5, 0.1, 1).palm(1, -0.4, -0.9, 0.2).bend(1, -0.4, -0.8, -0.8).hand(0, 0.27, 1.12, 0.0).tips(0, 0.4, -0.3, -0.9).palm(0, 0, -0.9, 0.3).bend(0, -0.3, -0.8, 0.8); s.p.grip[0] = 0.75; s.p.look = 0.5; s.p.face = 0.1; }, hold: 0.35 }, { t: 0.18, p: (s) => { s.hand(1, 0.25, 1.1, -0.08).tips(1, 0.5, 0.1, 1).palm(1, -0.4, -0.9, 0.2).bend(1, -0.4, -0.8, -0.8).hand(0, 0.28, 1.11, 0.03).tips(0, 0.4, -0.3, -0.9).palm(0, 0, -0.9, 0.3).bend(0, -0.3, -0.8, 0.8); s.p.grip[0] = 0.75; s.p.look = 0.5; s.p.face = 0.1; }, hold: 0.3 }, { t: 0.45, p: (s) => { s.hand(0, 0.27, 1.08, 0.05).tips(0, 0.5, 0.1, -1).palm(0, -0.4, -0.9, -0.2).bend(0, -0.4, -0.8, 0.8).hand(1, 0.28, 1.12, -0.02).tips(1, 0.4, -0.3, 0.9).palm(1, 0, -0.9, -0.3).bend(1, -0.3, -0.8, -0.8); s.p.grip[1] = 0.75; s.p.look = 0.5; s.p.face = -0.1; }, hold: 0.55 }, { t: 0.6, p: lax }]),
  /** Swings the arms and claps them together, front and back: when does it go on? */
  swing: once([{ t: 0, p: lax }, { t: 0.35, p: (s) => s.hand(0, -0.2, 0.9, 0.3).hand(1, -0.2, 0.9, -0.3) }, { t: 0.32, p: (s) => { s.hand(0, 0.33, 1.02, 0.04).hand(1, 0.33, 1.0, -0.04).palm(0, 0, 0, -1).palm(1, 0, 0, 1); s.p.grip[0] = s.p.grip[1] = 0.12; } }, { t: 0.38, p: (s) => s.hand(0, -0.21, 0.92, 0.28).hand(1, -0.21, 0.92, -0.28) }, { t: 0.34, p: (s) => { s.hand(0, 0.33, 1.02, 0.04).hand(1, 0.33, 1.0, -0.04).palm(0, 0, 0, -1).palm(1, 0, 0, 1); s.p.grip[0] = s.p.grip[1] = 0.12; }, hold: 0.5 }, { t: 0.7, p: lax }]),
  /** What is up there? */
  up: once([{ t: 0, p: lax }, { t: 0.7, p: (s) => { s.p.look = -0.55; s.p.face = 0.35; s.p.lean = -0.06; }, hold: 1.3 }, { t: 0.9, p: (s) => { s.p.look = -0.6; s.p.face = -0.35; s.p.lean = -0.07; }, hold: 1.2 }, { t: 0.8, p: lax }]),
  /** Wet in the face: a hand wipes it off, and is shaken. */
  wipe: once([{ t: 0, p: lax }, { t: 0.4, p: (s) => s.hand(0, 0.28, 1.4, 0.16).bend(0, 0, -0.8, 0.8) }, { t: 0.7, p: (s) => { s.hand(0, 0.25, 1.36, 0.1).bend(0, 0, -0.8, 0.8); s.p.look = 0.25; } }, { t: 0.35, p: (s) => { s.hand(0, 0.3, 0.98, 0.32).palm(0, 0, -1, 0).tips(0, 0.8, -0.3, 0.4); s.p.look = 0.1; }, hold: 0.45 }, { t: 0.5, p: lax }], (t, b) => { const d = span(t, 0.5, 1.05, 9, 9.1), k = span(t, 0.3, 0.45, 1.05, 1.25), w = span(t, 1.4, 1.5, 1.75, 1.9), h = B.handR * 3; if (k) onHead(b, 0, [0.14, 0.13 - 0.17 * d, 0.03], [-1, 0, 0], [0, 0.6, -0.8], k, [0.1, -0.8, 0.8]); if (w) hand(b, 0, { at: [b.p[h], b.p[h + 1] + 0.035 * sin(t * 38) * w, b.p[h + 2]] }); }),
} satisfies Record<string, Motion>;
export type Fidget = keyof typeof FIDGETS;

// Everybody who has time does these, the player as well; who is cold, only what warms.
for (const n of ['pockets', 'folded', 'hips', 'neck', 'roll', 'reach', 'hair', 'cuffs', 'swing', 'up', 'behind', 'clasped', 'elbow', 'chin'] as Fidget[]) fidget(`idle:${n}`, FIDGETS[n]);
fidget('idle:rub', H.RUB, ['cold', 'ice']); fidget('idle:hug', H.HUG, ['cold', 'ice']); fidget('idle:warm', FIDGETS.swing, ['cold']); fidget('idle:deep', FIDGETS.pockets, ['cold']);

// And on the way, now and then.
const arms = (m: Motion, r: number, l: number, quick = 1): Motion => ({ length: m.length / quick, loop: false, grips: m.grips, points: m.points, arms: [r, l], sample: (t, b) => m.sample(t * quick, b) });
PASSING.push(
  { name: 'brow', ...ASIDES.brow, worn: true }, { name: 'watch', ...ASIDES.watch, handed: true }, { name: 'sneeze', ...ASIDES.sneeze },
  { name: 'neck', motion: arms(FIDGETS.neck, 1, 0, 1.5), head: (t, o) => { o[1] += 0.2 * span(t, 0.4, 0.7, 1.5, 1.9); o[2] += 0.14 * sin(3.9 * (t - 0.5)) * span(t, 0.5, 0.75, 1.5, 1.9); } },
  /** The arms get heavy: they hang for a few strides and are shaken loose. */
  { name: 'shake', worn: true, motion: arms(drawn((s, t) => { const k = span(t, 0.25, 0.5, 1.9, 2.3); for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.07 + 0.03 * k * sin(t * 27 + i), 0.8 + 0.018 * k * sin(t * 33 + 2 * i), z * (0.29 + 0.012 * k * sin(t * 25 + i))).tips(i, 0.25, -1, 0).bend(i, -0.9, 0, z * 0.5); s.p.grip[i] = 0.12; } }, { length: 2.6 }), 1, 1), head: (t, o) => { o[1] += 0.1 * span(t, 0.3, 0.6, 1.8, 2.3); o[2] += 0.12 * sin(4 * t) * span(t, 0.3, 0.6, 1.8, 2.3); } },
  /** Is somebody coming? Over the shoulder and on. */
  { name: 'back', motion: arms(drawn(() => {}, { length: 1.5 }), 0, 0), head: (t, o) => { o[0] += 1.15 * span(t, 0.1, 0.42, 0.85, 1.25); o[1] += 0.06 * span(t, 0.1, 0.5, 0.8, 1.2); } },
);

// Under an open sky it is the weather that counts. Everybody with time shares one list, so it is changed in place.
fidget('idle:drops', H.DROPS, []); fidget('idle:wipe', FIDGETS.wipe, []); fidget('idle:chafe', H.RUB, []);
const TIME = STYLES.plain.fidget, DRY = [...TIME], WET = ['idle:drops', 'idle:wipe', 'idle:pockets', 'idle:folded', 'idle:up', 'idle:chafe'], ICY = ['idle:chafe', 'idle:pockets', 'idle:folded', 'idle:swing', 'idle:roll', 'idle_look'];
let sky = '';
/** What it is like where the player stands: 'rain', 'cold', or '' for neither. */
export function weather(w: 'rain' | 'cold' | '') { if (w === sky) return; sky = w; TIME.splice(0, TIME.length, ...(w === 'rain' ? WET : w ? ICY : DRY)); }
