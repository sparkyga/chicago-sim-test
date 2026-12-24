import type { Motion } from '../../anim/clips';
import { APPLAUSE, applause, chatting, CHUCKLE, chuckle, HOLDS, popcorn, sitting } from '../../anim/company';
import { alive, bell, tip } from '../../anim/cut';
import { drawn } from '../../anim/gestures';
import { ANKLE } from '../../anim/solve';
import type { Prop } from '../../render/held';
import type { Person } from '../../render/people';
import type { Game } from '../../game/game';
import { TAKEN } from './show';

/** The people who came for the goat. Before it begins they read, talk or look at their phones; then these go away, one later than the others. At the jokes some laugh and look at whoever came with them. */
const SEAT = 0.46;
/** Seconds of the film at which there is something to laugh at, and how many of them do, from 0 to 1. */
const JOKES: [number, number][] = [[13.7, 0.35], [15.2, 0.8], [23.4, 0.3], [30.5, 0.85], [38.7, 0.5], [41.7, 0.75], [47.2, 0.7], [58.3, 0.3], [76.4, 1]];
const dice = (i: number, n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Whoever has somebody beside them, and on which side: 1 is left. They look at the screen, so higher numbers sit to the left. */
const beside = TAKEN.map(([row, k]) => { const o = TAKEN.findIndex(([r, q]) => r === row && Math.abs(q - k) === 1); return { o, left: o < 0 ? 0 : TAKEN[o][1] > k ? 1 : -1 }; });

interface Viewer { p: Person; i: number; rest: Motion; prop: Prop | null; now: number; left: number; late: number; /** Seconds until they turn around, or -1 when they have. */ turns: number }
export class Audience {
  private all: Viewer[]; private f = -1; private clap = 0; private show = false; private star = false;
  constructor(private g: Game, people: Person[]) {
    this.all = people.map((p, i) => { p.seat = SEAT; return { p, i, rest: this.before(i), prop: null, now: 0, left: 0, late: 0, turns: 0 }; });
    for (const v of this.all) this.set(v, v.rest);
  }
  private set(v: Viewer, m: Motion) { if (v.p.motion !== m) v.p.motion = m; v.p.prop = HOLDS.get(m) ?? (m === popcorn(SEAT, dice(v.i, 4)) ? 'corn' : null); }
  /** The lights are on. */
  private before(i: number): Motion {
    const b = beside[i]; if (b.o >= 0) return chatting(Math.min(i, b.o) % 3, b.left > 0 ? 0 : 1, { seat: SEAT, left: b.left });
    return i % 4 === 2 ? popcorn(SEAT, dice(i, 4)) : sitting(i % 3 === 0 ? 'phone' : i % 3 === 1 ? 'book' : 'folded', SEAT, dice(i, 1));
  }
  /** And off. */
  private during(i: number): Motion { return dice(i, 2) < 0.34 || i % 4 === 2 ? popcorn(SEAT, dice(i, 4)) : i % 5 === 4 ? sitting('folded', SEAT, dice(i, 1)) : WATCH[Math.floor(dice(i, 3) * WATCH.length)]; }

  /** One frame. `f` is the second of the film or -1, `on` whether the lights are down, `clap` that there is applause, `jokes` those of another film, and `star` the seat of
   *  somebody whom they have just seen on the screen: they turn around to it. */
  update(dt: number, f: number, on: boolean, clap: boolean, jokes: readonly (readonly [number, number])[] = JOKES, star: { row: number; k: number } | null = null) {
    const joke = f >= 0 ? jokes.findIndex(([t]) => this.f < t && f >= t) : -1, begins = clap && this.clap <= 0, turn = on !== this.show;
    this.f = f; this.show = on; this.clap = clap ? 1 : 0;
    for (const v of this.all) {
      const { i } = v, b = beside[i];
      if (turn) v.late = on ? 0.4 + (i === 0 ? 5 : 2.4 * dice(i, 5)) : 0.6 + 2 * dice(i, 6); // the phone of the first one stays on longest
      if (star && !this.star) v.turns = 0.3 + 1.7 * dice(i, 40) + (i === 4 ? 1.6 : 0); else if (!star && v.turns) { v.turns = 0; v.left = 0; this.set(v, v.rest); }
      if (v.turns > 0 && (v.turns -= dt) <= 0) { v.turns = -1; v.left = 0; this.set(v, turned(star!, TAKEN[i], dice(i, 9))); }
      if (v.turns < 0) { v.p.look = null; continue; }
      if (v.late > 0 && (v.late -= dt) <= 0) { v.rest = on ? this.during(i) : this.before(i); if (v.left <= 0) this.set(v, v.rest); }
      if (begins) { v.left = APPLAUSE - 0.45; this.set(v, applause(SEAT, dice(i, 7))); } else if (joke >= 0 && v.left <= 0 && dice(i, 20 + joke) < jokes[joke][1]) { v.left = CHUCKLE - 0.45; this.set(v, chuckle(SEAT, dice(i, 8), b.left)); }
      if (v.left > 0 && (v.left -= dt) <= 0) this.set(v, v.rest);
      v.p.look = on ? null : this.g.passing.mind(v.p, dt, true)?.look ?? null;
    }
    this.star = !!star;
  }
}
/** Turned around in the seat to have a look at somebody: hips a little, back and neck as far as they go, one arm over the back of the seat. */
function turned(to: { row: number; k: number }, [row, k]: readonly [number, number], seed: number): Motion {
  // Rows go toward the screen, which they face; seats with a higher number are to their left.
  const a = Math.atan2(to.k * 0.54 - k * 0.54, (to.row - row) * 0.9), side = a < 0 ? -1 : 1, far = Math.abs(a), trunk = Math.min(1.45, far * 0.55), neck = Math.min(1.3, far - trunk), begin = 0.7 + 0.3 * seed; let t0 = -1;
  return drawn((s, t) => {
    if (t0 < 0) t0 = t; const u = Math.min(1, (t - t0) / begin), e = u * u * (3 - 2 * u), nod = Math.max(0, Math.sin((t - t0) * 0.9 + seed * 9)) ** 8 * 0.12;
    s.p.seat = true; s.hip(-0.02, SEAT + 0.095, -0.03 * side * e); s.p.hips[0] = side * 0.3 * trunk * e; s.p.twist = side * trunk * 0.75 * e; s.p.lean = -0.02 + 0.05 * e; s.p.face = side * neck * e; s.p.look = 0.03 + nod - (row > to.row ? 0 : 0.02); s.p.tilt = 0.09 * Math.sin((t - t0) * 0.5 + seed * 6) * e;
    s.foot(0, 0.4, ANKLE, 0.13, 0, 0.12).foot(1, 0.38, ANKLE, -0.13, 0, 0.12); const y = SEAT + 0.24, i = side > 0 ? 1 : 0, o = side > 0 ? 0 : 1; s.hand(0, 0.2, y, 0.06).hand(1, 0.2, y, -0.06).palm(0, 0.1, -1, 0).palm(1, 0.1, -1, 0);
    if (far > 1.3) { s.hand(i, 0.2 - 0.36 * e, y + 0.27 * e, side * (-0.06 - 0.22 * e)).palm(i, 0.1, -1, 0); s.hand(o, 0.2 - 0.08 * e, y + 0.02 * e, -side * -0.1); } s.p.grip[0] = s.p.grip[1] = 0.35;
  }, { top: (t, b) => alive(b, t, 0.8, seed, true) });
}
/** Eyes on the screen: hardly anything moves, a little of everything now and then. */
const WATCH = [0.05, 0.3, 0.55, 0.75].map((seed, n) => { const m = sitting('ease', SEAT, seed); return drawn((s, t) => {
  s.p.seat = true; s.hip(-0.02 - 0.03 * n % 0.05, SEAT + 0.095 - 0.02 * (n % 2), 0.012 * Math.sin(t * 0.11 + n)); s.p.lean = -0.12 - 0.03 * (n % 3); s.p.hips[1] = -0.08; s.p.look = -0.14 + 0.02 * Math.sin(t * 0.3); s.p.tilt = 0.06 * Math.sin(t * 0.13 + n * 2);
  s.foot(0, n === 1 ? 0.52 : 0.42, ANKLE, 0.12, 0, 0.12).foot(1, n === 3 ? 0.5 : 0.4, ANKLE, -0.13, 0, 0.12);
  const y = SEAT + 0.24; s.hand(0, 0.22, y, 0.06).hand(1, 0.2, y + 0.02, -0.05).palm(0, 0.1, -1, -0.2).palm(1, 0.1, -1, 0.2).tips(0, 0.6, 0, -0.8).tips(1, 0.5, 0, 0.85); s.p.grip[0] = s.p.grip[1] = 0.35;
  if (n === 2) { s.hand(0, 0.185, SEAT + 0.61, 0.05).palm(0, -0.8, 0.3, -0.4).tips(0, -0.1, 1, -0.2).bend(0, 0.2, -1, 0.7); s.p.grip[0] = 0.9; s.hand(1, 0.17, SEAT + 0.3, 0.1).palm(1, -0.2, -1, 0).tips(1, 0.1, 0, 1); } // a fist at the chin, the elbow in the other hand
}, { top: (t, b) => alive(b, t, 0.8, seed, true) }) ?? m; });

/** At the console: the hands go up and down two rows of keys, one ahead and one behind, a big chord now and then, and the whole back plays along. `on` is what the organ does. */
export function organist(h: number, on: () => boolean): Motion {
  let k = 0, last = 0;
  return drawn((s, t) => {
    const dt = Math.min(0.1, Math.max(0, t - last)); last = t; k += ((on() ? 1 : 0) - k) * (1 - Math.exp(-5 * dt));
    const a = t * 6.9, w = Math.sin(a / 4), bar = (t * 6.9) / (2 * Math.PI) / 4, big = bell(bar % 2, 1.75, 0.36) * k;
    s.p.seat = true; s.hip(0, h + 0.095, 0.02 * w * k).foot(0, 0.33 + 0.07 * Math.max(0, Math.sin(a / 2)) * k, ANKLE + 0.03, 0.12 + 0.05 * w * k, -0.1).foot(1, 0.34 + 0.07 * Math.max(0, -Math.sin(a / 2)) * k, ANKLE + 0.03, -0.12 + 0.05 * w * k, -0.1);
    s.p.lean = 0.1 + 0.13 * k + 0.05 * k * Math.sin(a / 8) - 0.12 * big; s.p.chest[2] = 0.07 * w * k; s.p.twist = 0.08 * w * k; s.p.look = 0.28 * k - 0.06 - 0.3 * big; s.p.face = -0.18 * w * k + (1 - k) * 0.5; s.p.tilt = 0.06 * w * k;
    for (const i of [0, 1] as const) { const z = i ? -1 : 1, p = Math.sin(a + i * 2.1), up = k * (0.018 * Math.max(0, p) + 0.2 * big); s.hand(i, 0.22 + (0.41 + 0.09 * i) * k, h + 0.24 + (0.12 + 0.095 * i) * k + up, z * (0.12 + 0.05 * k) + 0.11 * k * Math.sin(a / (i ? 5 : 4) + i)).palm(i, 0, -1, 0).tips(i, 1, -0.15, -z * 0.15).bend(i, -0.6, -0.7, z * 0.8); s.p.grip[i] = 0.3 + 0.1 * p * k; }
  }, { top: (t, b) => { alive(b, t, 0.6, 0.4, true); tip(b, 0, 0.05 * Math.max(0, Math.sin(t * 6.9)) * k); } });
}
