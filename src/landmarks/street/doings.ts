import { aside, chatting, CHATS, sitting, STANDS, type Sit } from '../../anim/company';
import type { Motion } from '../../anim/clips';
import { sitDown, standUp } from '../../anim/made';
import { ASIDES, BOB, habit, LACE, PATS, SCREEN, type Aside, type Habit, type HabitName, type Head } from '../../anim/onway';
import { held, type Speech } from '../../anim/speech';
import { BACK, mirrored } from '../../game/manners';
import { People, WEAR, type Person } from '../../render/people';
import type { Prop } from '../../render/held';
import type { Notice } from '../../game/passing';
import type { Walker, You } from './walkers';

/** What passers-by do besides walking: carry a coffee, read on a phone, talk to whoever is along, hold a child by the hand, put up an umbrella; stop for a shop window or a shoelace, meet somebody they know.
 *  Where they go is up to `Walkers`; here is only what hands, eyes and head do on the way, and when they stand still for a moment. Nobody does two things at once, and nobody the same thing twice in a row. */

type Pause = 'window' | 'screen' | 'picture' | 'lace' | 'pats' | 'sky' | 'chat';
interface Stop { what: Pause; t: number; long: number; /** The way they face, or null to stay. */ yaw: number | null; over: Motion | null; whole: Motion | null; eye: boolean; /** The other one of a chat. */ o: Walker | null; /** Where they step first, out of the way of the others, and for how long they have been trying. */ to: Spot | null; tries: number }
/** A place at the edge of a sidewalk: `x`, `z`, and the way that is out to that edge. */
export interface Spot { x: number; z: number; yaw: number }
/** What one of them does at the moment. */
export interface Own {
  name: HabitName | ''; habit: Habit | null; clock: number; jogs: boolean;
  /** Something small in between, seconds into it, and seconds until the next. */
  aside: Aside | ''; at: number; next: number; last: string;
  stop: Stop | null;
  /** A point they look at, for how long, and how long until they look at something again. */
  eye: { x: number; y: number; z: number }; gaze: number; rest: number;
  nod: Head;
  /** Of two: who talks, what, since when, and the pause after it; what the other one's head does; whether they hold hands. */
  turn: 0 | 1; says: Speech | null; said: number; quiet: number; line: number; nod2: Head; eye2: { x: number; y: number; z: number }; eye3: { x: number; y: number; z: number }; hands: boolean; held: boolean;
  /** Near enough to be seen doing it. */
  near: boolean; kerb: number; sat: number; /** The same for the other one of two on a bench, and which conversation they have there, or -1. */ sat2: number; talk: number; nod3: Head; /** Seconds that something has been loud. */ heard: number; /** Seconds they have been close by: things come into hands that are there already. */ sinceNear: number;
}
const { hypot, sin, cos, atan2, abs, max, min, PI } = Math, NEAR = 21, STROLL = 24, SEEN = 35, wrap = (a: number) => atan2(sin(a), cos(a));
const SITS: Sit[] = ['ease', 'phone', 'book', 'folded', 'phone', 'ease', 'doze', 'phone'], FRONT = 0.34, DOWN = 1.8, UP = 1.4;
const HANDY: Prop[] = ['brolly', 'brolly', 'redbrolly'];

export class Doings {
  /** People are seen doing things from farther away, too; not on a phone, where a figure with bones costs more and nobody can tell. */
  wide = true;
  /** Rain, and snow on the ground, from 0 to 1; whether it is cold, and the hour. */
  rain = 0; slick = 0; cold = false; hour = 12; warm = false;
  /** What the player is to them: `g.passing.mind`. */
  mind: ((p: Person, dt: number, sits: boolean, busy: boolean) => Notice | null) | null = null;
  /** Something loud goes by, such as a train overhead: some look up. */
  loud: { x: number; y: number; z: number } | null = null;
  /** Something that one hears from `far` metres away: a horn, a siren that comes by (call it again and again while it lasts). Most look over, one after the other, and then go on. */
  notice(x: number, y: number, z: number, far: number) { const N = this.news; if (N.t > 4 || hypot(N.x - x, N.z - z) > 15 + 30 * N.t) N.since = 0; N.x = x; N.y = y; N.z = z; N.far = far; N.t = 0; }
  private news = { x: 0, y: 0, z: 0, far: 0, /** Seconds since it was last heard, and since it began. */ t: 99, since: 99 };
  /** Time goes by, once a frame. */
  tick(dt: number) { this.news.t += dt; this.news.since += dt; }

  constructor(private all: readonly Walker[], private rnd: () => number, private doors: () => readonly { x: number; z: number; out: number }[],
    /** A free place at the wall or at the curb, so many metres on: see `Walkers.edge`. */ private edge: (w: Walker, side: 'wall' | 'curb', on: number) => Spot | null) {}

  /** Somebody new. */
  own(p: Person): Own {
    const r = this.rnd, o: Own = { name: '', habit: null, clock: 20 * r(), jogs: false, aside: '', at: 0, next: 2 + 14 * r(), last: '', stop: null, eye: { x: 0, y: 0, z: 0 }, gaze: 0, rest: 2 + 8 * r(), nod: [0, 0, 0], turn: 0, says: null, said: 0, quiet: 1 + 4 * r(), line: Math.floor(200 * r()), nod2: [0, 0, 0], eye2: { x: 0, y: 0, z: 0 }, eye3: { x: 0, y: 0, z: 0 }, hands: false, held: false, near: false, kerb: 0, sat: 0, sinceNear: 0, sat2: -1, talk: -1, nod3: [0, 0, 0], heard: 0 };
    this.take(o, p.folk.wear); return o;
  }
  /** What they have with them, by the weather and the hour. */
  private take(o: Own, wear: number) {
    const r = this.rnd(), free = !(wear & WEAR.bag), set = (n: HabitName | '') => { o.name = n; o.habit = n ? habit(n, free && this.rnd() < 0.5) : null; };
    if (this.rain > 0.2 && r < 0.62) return set('brolly');
    const q = this.rnd(); if (q < 0.17 && !this.rain) { // something one does not see every minute, and never twice at a time
      const l = ([this.warm && !this.cold ? 'ice' : 'flowers', 'flowers', 'pizza', 'case', 'reads', 'case'] as HabitName[]).filter((n) => !this.all.some((w) => w.own.name === n)), n = l[Math.floor(l.length * this.rnd())]; if (n && (n === 'flowers' || n === 'ice' || free)) return set(n);
    }
    if (this.cold) return set(r < 0.42 ? free ? 'pockets' : 'pocket' : r < 0.52 && free ? 'hug' : r < 0.66 ? 'cup' : r < 0.74 ? 'text' : r < 0.8 ? 'call' : '');
    set(r < 0.13 ? 'text' : r < (this.hour < 12 ? 0.3 : 0.21) ? 'cup' : r < 0.38 ? 'call' : r < 0.47 && free ? 'pockets' : r < 0.6 ? 'pocket' : r < 0.68 ? 'tune' : '');
  }
  /** How they walk, by age, build, shoes, the hour and the ground. Gives the pace that goes with it. */
  gait(p: Person, old: boolean): number {
    const r = this.rnd(), v = this.rnd(), wear = p.folk.wear, set = (s: string | undefined, a: number, b: number) => { p.style = s; return a + (b - a) * v; };
    if (old) return r < 0.55 ? set('elder', 0.78, 0.98) : r < 0.75 ? set('old', 0.6, 0.72) : r < 0.88 ? set('sore', 0.85, 1.0) : set('upright', 1.2, 1.4);
    if (this.slick > 0.3 && r < 0.55) return r < 0.2 ? set('ice', 0.75, 0.9) : set('boots', 1.05, 1.25);
    if (this.rain > 0.3 && r < 0.4) return set('brisk', 1.5, 1.7);
    if (wear & WEAR.skirt && !this.cold && r < 0.45) return set('heels', 1.12, 1.28);
    if (this.warm && r < 0.25) return set('sandals', 1.0, 1.15);
    if (p.scale > 1.035 && r < 0.4) return set('broad', 1.1, 1.25);
    const rush = this.hour > 6.5 && this.hour < 9.5 || this.hour > 16 && this.hour < 18.5 ? 0.16 : 0.07;
    if (r < rush) return set('brisk', 1.5, 1.72);
    if ((p.folk.build ?? 0) > 0.6 && r < 0.6) return set('broad', 1.05, 1.22);
    if (r < 0.27) return this.cold ? set('cold', 1.3, 1.5) : set('amble', 0.92, 1.05);
    if (r < 0.4) return set('slouch', 1.08, 1.22); if (r < 0.415) return set('limp', 0.8, 0.95); if (r < 0.52) return set('upright', 1.32, 1.48); if (r < 0.6) return set('jaunty', 1.25, 1.4); if (r < 0.67) return set('stroll', 1.1, 1.25); if (r < 0.71) return set('swagger', 0.95, 1.1);
    return set(undefined, 1.15, 1.55);
  }
  /** Running for the sake of it. */
  jog(w: Walker) {
    const o = w.own, f = w.p.folk; o.jogs = true; o.name = ''; o.habit = null; w.p.style = 'plain'; w.pace = 2.6 + 0.5 * this.rnd(); w.run = w.pace; f.wear &= ~(WEAR.bag | WEAR.skirt | WEAR.dress | WEAR.backpack | WEAR.coat | WEAR.short | WEAR.long | WEAR.puffy | WEAR.scarf);
    if (!this.cold) { f.wear |= WEAR.shorts; return; }
    f.wear |= WEAR.sleeves | WEAR.gloves | WEAR.beanie | WEAR.snug; f.low = [0x26282b, 0x1f2a3a, 0x2d2b33][Math.floor(3 * w.p.phase)]; f.top = [0xb8c24a, 0xc9693f, 0x4a90a8, 0xa8455a, 0x3c4046][Math.floor((w.p.phase * 31) % 5)]; f.build = min(f.build ?? 0.15, 0.3); // tights, a bright top, a thin hat
  }
  /** Two of them. */
  couple(w: Walker, child: boolean) {
    const o = w.own, r = this.rnd(); o.hands = child ? r < 0.75 : r < 0.22; if (o.hands) w.p.folk.wear &= ~WEAR.bag; // it would hang from the hand that has the other's
    if (o.name === 'text' || o.name === 'call' || o.name === 'reads' || o.name === 'pizza' || o.name === 'pockets' || o.name === 'hug' || (o.hands && o.name === 'tune')) { o.name = ''; o.habit = null; }
    if (!child && !o.hands && this.rnd() < 0.3 && !this.rain) this.halt(w, 'chat', 20 + 25 * this.rnd(), null);
  }
  /** How fast they are at the moment, as a part of their pace. */
  pace(w: Walker) { const o = w.own; return (o.habit?.pace ?? 1) * (1 + 0.05 * sin(o.clock * 0.23 + w.p.phase * 40)) * (this.rain > 0.3 && !o.habit?.prop && !w.mate ? 1.22 : 1); }
  /** Do they have something in the right hand? */
  full(w: Walker) { return !!w.own.habit?.prop; }

  private halt(w: Walker, what: Pause, long: number, o: Walker | null, yaw: number | null = null) {
    const n = Math.floor(97 * this.rnd()); w.own.aside = ''; w.own.says = null; w.own.last = what;
    const over = what === 'chat' ? chatting(n % CHATS, 0) : what === 'screen' ? SCREEN : what === 'picture' ? STANDS.picture() : what === 'window' && !this.full(w) ? (n % 3 ? STANDS.study() : n % 2 ? STANDS.thereRight() : null) : null;
    w.own.stop = { what, t: 0, long, yaw, over, whole: what === 'lace' ? LACE : what === 'pats' ? PATS : null, eye: false, o, to: null, tries: 0 };
    if (o) { o.own.aside = ''; o.own.last = what; o.own.stop = { what, t: 0, long, yaw: null, over: chatting(n % CHATS, 1), whole: null, eye: false, o: w, to: null, tries: 0 }; }
    // Not in the middle of the sidewalk: to the window, or to the curb with a phone, a shoelace or somebody they talk to.
    const S = w.own.stop; if (what === 'sky') { const P = w.p; S.to = { x: P.x - sin(P.yaw) * 0.55, z: P.z - cos(P.yaw) * 0.55, yaw: P.yaw }; return; } // a step to come to a halt
    if (o) {
      const a = this.edge(w, 'curb', 0.1), b = a && this.edge(w, 'curb', 1.05); if (a && b) { S.to = a; o.own.stop!.to = b; } else { w.own.stop = o.own.stop = null; o.own.next = 9; }
    } else if (what !== 'window' && !w.mate) { S.to = this.edge(w, 'curb', 1.3) ?? this.edge(w, 'wall', 1.3); if (!S.to) { w.own.stop = null; return; } /* no room: another time */ if (yaw !== null) S.yaw = what === 'picture' ? S.to.yaw + PI + 0.8 * (this.rnd() - 0.5) : yaw; }
  }
  /** Whoever is taken away leaves nobody talking to the air. */
  gone(w: Walker) { const o = w.own.stop?.o; if (o) { o.own.stop = null; o.own.next = 10; } w.own.stop = null; }

  /** May they stop, and what for? `room` says that they are on a sidewalk with some of it before and behind them. */
  pause(w: Walker, dt: number, you: You, room: boolean) {
    const o = w.own; if (o.stop) return true;
    if (o.jogs || (o.next -= dt) > 0 || !room || w.p.led || o.aside) return false;
    const P = w.p, r = this.rnd(), d = hypot(P.x - you.x, P.z - you.z); o.next = 6 + 14 * this.rnd();
    if (d > 60 || d < 4.5) return false; // whoever is next to the player has eyes for them
    if (r < 0.5 || w.mate && r < 0.65) { this.small(w); return false; }
    const free = !this.full(w) && !w.mate, wet = this.rain > 0.15, q = this.rnd();
    if (q < 0.5 && this.hour > 8 && this.hour < 22) for (const D of this.doors()) {
      if (D.out > 1 || o.last === 'window') continue; // shops have their doors at the sidewalk
const dx = D.x - P.x, dz = D.z - P.z, on = -sin(P.yaw) * dx - cos(P.yaw) * dz; if (on < -1 || on > 6 || hypot(dx, dz) > 8) continue;
      const to = this.edge(w, 'wall', max(0.8, on + (on < 3 ? 1.5 : -1.5))); if (!to) continue; // beside the door, where the window is
      this.halt(w, 'window', 5 + 6 * this.rnd(), null, to.yaw); w.own.stop!.to = to; return true;
    }
    if (!free || wet) { this.small(w); return false; }
    const what: Pause = q < 0.62 ? 'screen' : q < 0.72 && !this.cold ? 'picture' : q < 0.84 ? 'lace' : q < 0.92 ? 'pats' : 'sky';
    if (what === o.last) return false;
    this.halt(w, what, what === 'screen' ? 5 + 7 * this.rnd() : what === 'picture' ? STANDS.picture().length : what === 'lace' ? LACE.length : what === 'pats' ? PATS.length : 3 + 2 * this.rnd(), null, what === 'picture' || what === 'screen' ? P.yaw + (this.rnd() - 0.5) * 2.2 : null);
    return !!o.stop;
  }
  /** A small thing without stopping. */
  private small(w: Walker) {
    const o = w.own; if (o.habit && o.habit.motion.arms![0] > 0) return;
    const wear = w.p.folk.wear, l = [wear & WEAR.backpack ? 'strap' : 'hair', 'watch', this.cold ? 'sneeze' : this.warm ? 'brow' : 'hair', 'sneeze', 'strap', 'watch'] as Aside[], a = l[Math.floor(l.length * this.rnd())];
    if (a === o.last || (a === 'hair' && wear & (WEAR.cap | WEAR.beanie)) || (a === 'watch' && (o.name || o.hands || wear & WEAR.bag)) || (a === 'strap' && !(wear & (WEAR.backpack | WEAR.bag)))) return;
    o.aside = a; o.at = 0; o.last = a;
  }
  /** Two come toward each other: now and then they know each other, and a few of these stop for a word. */
  meets(w: Walker, room: boolean) {
    const o = w.own; if (!room || o.jogs || w.mate || w.p.led || o.stop || o.aside || o.last === 'chat' || w.way) return;
    const P = w.p, fx = -sin(P.yaw), fz = -cos(P.yaw);
    for (const q of this.all) {
      if (q === w || q.mate || q.way || q.own.jogs || q.own.stop || q.p.led || q.wave > 0 || q.own.last === 'chat' || abs(q.p.x - P.x) > 2.4 || abs(q.p.z - P.z) > 2.4 || abs(q.p.y - P.y) > 0.4) continue;
      const dx = q.p.x - P.x, dz = q.p.z - P.z, d = hypot(dx, dz); if (d < 1.1 || d > 2.4 || (dx * fx + dz * fz) / d < 0.8 || cos(q.p.yaw - P.yaw) > -0.7) continue;
      const know = (P.phase * 31.7 + q.p.phase * 57.3) % 1; // the same answer in every frame
      if (know < 0.12 && d < 1.45 && !this.full(w) && !this.full(q) && !this.rain) { this.halt(w, 'chat', 12 + 22 * this.rnd(), q); return; }
      if (know > 0.12 && know < 0.34 && this.off(w) && this.off(q)) for (const k of [w, q]) { const O = k.own, y = k === w ? q : w; if (O.gaze <= 0) { this.at(O, y.p.x, y.p.y + 1.55 * y.scale, y.p.z, 1.2); if (know > 0.22) O.nod[1] = 0; if (know > 0.26 && !O.habit) { O.aside = 'hello'; O.at = 0; O.last = 'hello'; } } }
    }
  }
  private off(w: Walker) { return w.own.last !== 'hello'; }
  private at(o: Own, x: number, y: number, z: number, long: number) { o.eye.x = x; o.eye.y = y; o.eye.z = z; o.gaze = long; o.rest = long + 4 + 13 * this.rnd(); }

  /** On the way to where they will stand: true once they are there, or cannot get there. `got` is how far they came with the last step. */
  there(w: Walker, dt: number, got: number) {
    const S = w.own.stop!, to = S.to; if (!to) return true;
    S.tries += got < 0.3 * w.pace * dt ? dt : 0;
    if (S.o && S.o.own.stop?.o !== w) { w.own.stop = null; return false; }
    if (hypot(to.x - w.p.x, to.z - w.p.z) > 0.12 && S.tries < 1.2) return false;
    S.to = null; return true;
  }
  /** They stand for a moment. Gives false when that is over; `back` that they turn round then. */
  stand(w: Walker, dt: number, you: You): 'stays' | 'goes' | 'back' {
    const o = w.own, S = o.stop!, P = w.p; S.t += dt; P.mode = 'stand'; w.vx = w.vz = 0;
    const p = S.o?.p ?? (S.what === 'chat' ? w.mate : null);
    if (p) { const a = atan2(P.x - p.x, P.z - p.z); P.yaw += max(-2.6 * dt, min(2.6 * dt, wrap(a - P.yaw) * (1 - Math.exp(-5 * dt)))); } else if (S.yaw !== null) P.yaw += max(-2.6 * dt, min(2.6 * dt, wrap(S.yaw - P.yaw) * (1 - Math.exp(-5 * dt))));
    // Somebody wants to get past, or the other one has gone.
    if (S.what === 'chat' && ((S.o && S.o.own.stop?.o !== w) || (!S.o && !w.mate))) S.t = S.long;
    if (S.whole ? S.t < S.whole.length - 0.02 : S.t < S.long) { void you; return 'stays'; }
    o.stop = null; o.next = 14 + 20 * this.rnd(); o.rest = 1; if (S.o && S.o.own.stop?.o === w) S.o.own.stop.t = max(S.o.own.stop.t, S.o.own.stop.long - 0.4);
    return S.what === 'pats' ? 'back' : 'goes';
  }

  /** What one sees of all that. After everybody has moved, once in a frame. */
  wear(w: Walker, dt: number, you: You, kerb: { x: number; z: number } | null, crossing: boolean) {
    const o = w.own, P = w.p, d = hypot(P.x - you.x, P.z - you.z); o.clock += dt;
    // Umbrellas go up one after the other, and down again.
    if (!o.jogs && !o.stop && w.doing !== 'sit' && !(w.mate && o.hands && o.name === 'brolly')) {
      if (this.rain > 0.25 && o.name !== 'brolly' && (P.phase * 7.7) % 1 < 0.62 && this.rnd() < 0.25 * dt) { o.name = 'brolly'; o.habit = habit('brolly'); } else if (this.rain < 0.06 && o.name === 'brolly' && this.rnd() < 0.2 * dt) { o.name = ''; o.habit = null; }
    }
    { const E = People.ahead, a = E.on ? (P.x - you.x) * E.x + (P.z - you.z) * E.z : 0, more = o.near ? 2 : 0; o.near = d < NEAR + more || (this.wide && d < (P.mode === 'walk' ? STROLL : SEEN) + more && a > (o.near ? 0.45 : 0.55) * d); } // farther off only those in the picture o.sinceNear = o.near ? o.sinceNear + dt : 0;
    const nod = o.nod; nod[0] = nod[1] = nod[2] = 0; P.nod = nod;
    const brolly = o.name === 'brolly' ? HANDY[Math.floor(P.phase * 997) % HANDY.length] : null;
    if (w.way && w.doing === 'sit' && P.mode === 'sit') return; // see `bench`
    if (!o.near) { P.over = brolly ? o.habit!.motion : null; P.prop = brolly; P.lives = false; P.look = null; if (!(o.stop?.whole && !o.stop.to) && P.motion) P.motion = null; if (w.mate) { w.mate.over = null; w.mate.lives = false; w.mate.nod = null; w.mate.look = null; if (w.mate.led) w.mate.led = null; } if (w.third) { w.third.over = w.third.look = w.third.nod = null; w.third.lives = false; } this.hold(w, false); return; }
    let over: Motion | null = o.habit?.motion ?? null, prop: Prop | null = brolly ?? o.habit?.prop ?? null, look = false; const S = o.stop && !o.stop.to ? o.stop : null, stands = P.mode === 'stand';
    P.motion = S?.whole && S.t < S.whole.length ? S.whole : null;
    if (P.mode === 'wave') { if (prop && over) over = lefty(over); else over = null; } // whoever holds something waves with the other hand
    else if (P.motion) { over = null; if (!brolly) prop = null; }
    else if (S) {
      if (S.what === 'screen' || S.what === 'picture') { over = S.t < 0.3 ? null : S.over; prop = 'phone'; } else if (S.what === 'chat') { if (!this.full(w) && !S.o?.own.stop?.to) over = S.over; } else if (S.over) over = S.over;
      if (S.what === 'sky') { o.eye.x = P.x - sin(P.yaw) * 6 + 2; o.eye.y = P.y + 6; o.eye.z = P.z - cos(P.yaw) * 6; look = S.t > 0.2 && S.t < S.long - 0.4; }
    } else if (kerb && (stands || w.early > 0)) { // the light is red
      o.kerb += dt;
      if (o.name === 'text') { over = SCREEN; } else if (o.name === 'pizza') { /* both hands are under it */ } else if (!o.habit?.prop && o.kerb > 1.8 + 2 * P.phase) over = this.waits(w);
      // Left, right, at the light, and then at nothing for a while; those who have stepped off look where the cars come from.
      const u = (o.kerb + 5 * P.phase) % (9 + 5 * P.phase), busy = o.name === 'text' || o.name === 'call';
      if (w.early > 0 || (!w.mate && !busy && u < 2.6)) { const s = (w.early > 0 ? w.early % 1.6 < 0.9 : u < 1.3) ? 5 : -5; o.eye.x = P.x - sin(P.yaw) * 5 + cos(P.yaw) * -s; o.eye.y = P.y + 1.3; o.eye.z = P.z - cos(P.yaw) * 5 - sin(P.yaw) * -s; look = true; }
      else if (!busy && u > 4 && u < 6.5) { o.eye.x = kerb.x; o.eye.y = P.y + 2.9; o.eye.z = kerb.z; look = true; }
    } else if (stands && w.way && w.doing === 'wait') { if (o.name === 'text') over = SCREEN; else if (!o.habit?.prop) over = this.waits(w); } else if (w.heed > 0) { if (o.name === 'text') over = SCREEN; else if (!o.habit?.prop && (o.kerb += dt) > 2.4) over = this.waits(w); } else o.kerb = 0;
    if (!stands) o.kerb = 0;
    if (o.aside && !o.stop && !P.motion) { const a = ASIDES[o.aside]; o.at += dt; if (o.at < a.motion.length) { over = a.motion; a.head(o.at, nod); } else o.aside = ''; }
    else if (!S && P.mode === 'walk' && o.habit?.head) o.habit.head(o.clock, nod);
    // The eyes: whoever is met, a window, a car, a tree; both ways when stepping off the curb.
    if (!look && !S) {
      o.gaze -= dt; o.rest -= dt;
      if (o.gaze > 0) look = true; else if (o.rest < 0 && P.mode === 'walk' && o.name !== 'text') {
        const s = this.rnd() < 0.5 ? 1 : -1, up = this.rnd(), a = crossing ? 5 : 4 + 5 * this.rnd(), b = 3 + 3 * this.rnd();
        this.at(o, P.x - sin(P.yaw) * a + cos(P.yaw) * s * b, P.y + (crossing ? 1.2 : up < 0.25 ? 6 : 0.6 + 1.3 * up), P.z - cos(P.yaw) * a - sin(P.yaw) * s * b, 0.9 + 1.4 * this.rnd());
      }
      const L = this.loud; o.heard = L ? o.heard + dt : 0;
      if (L && L.y > P.y + 3 && (P.phase * 19.3) % 1 < 0.4 && P.mode !== 'wave' && o.heard > 0.3 + P.phase && o.heard < 2.6 + P.phase && hypot(L.x - P.x, L.z - P.z) < 45) { o.eye.x = L.x; o.eye.y = L.y; o.eye.z = L.z; look = true; }
    }
    { const N = this.news, a = P.phase, u = N.since - 0.25 - 0.9 * ((a * 13.3) % 1); if (N.t < 2.2 && u > 0 && (a * 23.9) % 1 < 0.7 && S?.what !== 'chat' && !P.motion && (N.t < 0.3 + 1.4 * a || u < 1.1 + a) && hypot(N.x - P.x, N.z - P.z) < N.far) { o.eye.x = N.x; o.eye.y = N.y; o.eye.z = N.z; look = true; } }
    P.look = look ? o.eye : null; P.lives = stands && !P.motion;
    // And the player.
    const n = P.mode !== 'wave' && !P.motion && this.mind ? this.mind(P, dt, false, !!prop || !!S) : null;
    if (P.nod !== nod && P.nod) { nod[1] += P.nod[1]; P.nod = nod; }
    if (n) { if (n.look && S?.what !== 'chat') P.look = n.look; if (n.over) over = n.over; }
    if (w.mate) over = this.two(w, w.mate, dt, over); else this.hold(w, false);
    if (w.third) this.three(w, w.third);
    P.over = over; P.prop = o.sinceNear < 0.45 && !brolly ? null : prop;
  }
  private waits(w: Walker): Motion { const k = (w.p.phase * 11.3) % 1; if (w.own.jogs) return STANDS.wrist(); /* the time is running */ return this.cold && k < 0.45 ? STANDS.cold() : k < 0.55 ? BOB : k < 0.75 ? STANDS.wrist() : k < 0.88 ? STANDS.peerLeft() : STANDS.peerRight(); }

  /** Side by side: they take turns, look at each other now and then, and hold hands. The other one is on the left. */
  private two(w: Walker, M: Person, dt: number, over: Motion | null): Motion | null {
    const o = w.own, P = w.p, S = o.stop && !o.stop.to ? o.stop : null, nod = o.nod, nod2 = o.nod2; nod2[0] = nod2[1] = nod2[2] = 0; M.nod = nod2; M.prop = null; M.look = null; M.over = null; M.lives = M.mode === 'stand';
    if (S?.what === 'chat') { this.hold(w, false); M.over = chatOf(S.over!); return over; }
    const ex = M.x - P.x, ez = M.z - P.z, side = hypot(ex, ez) < 0.95 && abs(ex * sin(P.yaw) + ez * cos(P.yaw)) < 0.42, up = o.eye2;
    this.hold(w, o.hands && side && P.mode !== 'wave');
    if (S) { if (S.what === 'window') { M.over = null; if (S.yaw !== null) M.look = this.toward(up, P, S.yaw); } return over; }
    if (P.mode === 'wave') return over;
    if (o.says) {
      const s = o.says, me = o.turn === 0, a = me ? nod : nod2, b = me ? nod2 : nod; o.said += dt;
      if (o.said >= s.length) { o.says = null; o.quiet = this.rnd() < 0.7 ? 0.3 + 0.9 * this.rnd() : 4 + 9 * this.rnd(); if (this.rnd() < 0.75) o.turn = me ? 1 : 0; } else {
        s.nod(o.said, a); const u = o.said / s.length, late = (o.said - 0.35) / 1; if (u > 0.75) b[1] += 0.12 * max(0, sin(o.said * 9)) * (1 - u) * 4;
        // Who talks looks over at the end of it, who listens at the beginning.
        if (u > 0.55 || u < 0.12) this.face(me ? o.eye : up, me ? P : M, me ? M : P); if (late > 0 && u < 0.7) this.face(me ? up : o.eye, me ? M : P, me ? P : M);
        if (s.motion && o.said < s.length - 0.4) { if (!me) M.over = s.motion; else if (!over) over = s.motion; }
      }
    } else if (side && (o.quiet -= dt) < 0) { o.says = aside(o.line++, o.turn); o.said = 0; } // the arm that is not on the side of the other
    return over;
  }
  /** The third one looks at whoever talks, nods now and then, and has the hands in the pockets or something to carry. */
  private three(w: Walker, L: Person) {
    const o = w.own, S = o.stop && !o.stop.to ? o.stop : null, u = (o.clock + 7 * L.phase) % 11, n = o.nod3; n[0] = n[2] = 0; n[1] = 0.13 * max(0, sin((u - 2) * 7)) * (u > 2 && u < 3.3 ? 1 : 0); L.nod = n; L.lives = L.mode === 'stand'; L.look = null;
    L.over = L.phase < 0.35 && !(L.folk.wear & WEAR.bag) ? habit('pockets').motion : L.phase < 0.6 ? habit('pocket', true).motion : null;
    if (S?.what === 'chat' || o.says) this.face(o.eye3, L, S ? (sin(o.clock * 0.9) > 0 ? w.p : w.mate!) : o.turn ? w.mate! : w.p);
    if (!S && u > 5) L.look = null;
  }
  private face(e: { x: number; y: number; z: number }, who: Person, to: Person) { e.x = to.x; e.y = to.y + 1.55 * to.scale; e.z = to.z; who.look = e; }
  private toward(e: { x: number; y: number; z: number }, P: Person, yaw: number) { e.x = P.x - sin(yaw) * 5; e.y = P.y + 1.3; e.z = P.z - cos(yaw) * 5; return e; }
  /** Hand in hand: both reach for the place between them. */
  private hold(w: Walker, on: boolean) {
    const o = w.own, P = w.p, M = w.mate; if (P.led && !ours.has(P.led)) on = false; /* a dog has come between: nobody reaches for a hand that has the leash */ if (on === o.held || !M && !o.held) return;
    o.held = on; if (!on) { if (P.led && ours.has(P.led)) P.led = null; if (M?.led && ours.has(M.led)) M.led = null; return; }
    if (P.led) { o.held = false; return; }
    const link = (me: Person, you: Person, hand: 0 | 1) => { const q: [number, number, number] = [0, 0, 0], palm: [number, number, number] = [0, 0, 1], l = { hand, palm, at: () => {
      const dx = (you.x - me.x) / 2, dz = (you.z - me.z) / 2, c = cos(me.yaw), s = sin(me.yaw), k = 1 / me.scale, z = (dx * c - dz * s) * k; if (abs(z) > 0.62 || z * (hand ? -1 : 1) < 0.08) return null;
      const small = min(P.scale, M!.scale), tall = max(P.scale, M!.scale); q[0] = (-dx * s - dz * c) * k + 0.05 * sin(P.stride * 2 * PI) + 0.02; q[1] = ((small < 0.85 ? 0.86 * tall : 0.86 * small) + (P.y + M!.y) / 2 - me.y) * k; q[2] = z; { const a = (-dx * s - dz * c) * k, d = hypot(a, z) || 1; palm[0] = a / d; palm[2] = z / d; } return q;
    } }; ours.add(l); return l; };
    P.led = link(P, M!, 1); M!.led = link(M!, P, 0);
  }

  /** Where the other one on the bench is, as an angle to the left. */
  private side(w: Walker, me: Person) { const a = w.spot!, b = w.spot2!, k = me === w.p ? 1 : -1, dx = (b.x - a.x) * k, dz = (b.z - a.z) * k; return dx * -cos(a.yaw) + dz * sin(a.yaw) > 0 ? 1.1 : -1.1; }
  /** The same as `bench` for the other one of two. */
  bench2(w: Walker, dt: number, left: number): number {
    const o = w.own, M = w.mate!, h = 0.44, s = Number((h / w.mateScale).toFixed(2)); o.sat2 += dt; M.over = M.nod = M.look = null; M.lives = false; M.mode = 'sit'; M.seat = h / w.mateScale; M.prop = null;
    if (left < UP) { M.motion = standUp(s); return FRONT; } if (o.sat2 < DOWN) { M.motion = sitDown(s); return FRONT; }
    M.motion = o.talk < 0 ? sitting('ease', s, 0.5) : chatting(o.talk, 1, { seat: s, left: this.side(w, M) }); return 0;
  }
  /** On a bench: down, something to pass the time, and up again. `left` are the seconds until they go. Gives how far in front of the seat they are. */
  bench(w: Walker, dt: number, left: number): number {
    const o = w.own, P = w.p, h = 0.44; if (o.sat === 0) { o.talk = -1; this.hold(w, false); } o.sat += dt; P.over = null; P.lives = false; P.mode = 'sit'; P.seat = h / w.scale; P.nod = null;
    const s = Number((h / w.scale).toFixed(2)), way = SITS[Math.floor(P.phase * 991) % SITS.length];
    if (left < UP) { P.motion = standUp(s); P.prop = null; P.look = null; return FRONT; }
    if (o.sat < DOWN) { P.motion = sitDown(s); P.prop = null; P.look = null; return FRONT; }
    if (w.mate && w.spot2) { // two sit there and talk, both from the same moment on
      if (o.talk < 0 && o.sat2 > DOWN + 0.4 && left > 6) o.talk = Math.floor(P.phase * 977) % CHATS;
      P.prop = null; P.look = null; P.motion = o.talk < 0 ? sitting('ease', s, 0.3) : chatting(o.talk, 0, { seat: s, left: this.side(w, P) }); return 0;
    }
    P.motion = sitting(way, s, (P.phase * 13.1) % 1); P.prop = way === 'phone' || way === 'book' ? way : null;
    const n = this.mind?.(P, dt, true, false); P.look = n?.look ?? null; return 0;
  }
}
const ours = new WeakSet<object>(), others = new Map<Motion, Motion>(), waves = new Map<Motion, Motion>();
/** A wave of the left arm while the right one goes on holding what it holds. */
function lefty(m: Motion): Motion { let o = waves.get(m); if (!o) waves.set(m, (o = held(mirrored(BACK), m, 0))); return o; }
/** The other half of a conversation. */
function chatOf(m: Motion): Motion { let o = others.get(m); if (!o) { for (let n = 0; n < CHATS; n++) others.set(chatting(n, 0), chatting(n, 1)); o = others.get(m)!; } return o; }
