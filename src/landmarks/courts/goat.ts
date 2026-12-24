import { key, type Key } from '../../core/input';
import { blink } from '../../ui/blink';
import { card, judge } from '../../ui/card';
import type { Hoop } from './ball';
import { letter } from './cue';
import type { Court } from './data';
import { chalk, CUE, type Hoops, type Round, type Yard } from './hoops';
import { beaten, CREDIT, type Regular } from './regulars';
import type { Step } from './shooter';
import { HOW, type Kind, type Shot } from './shots';
import { sound } from './sounds';
import { chance } from './throw';

const { sin, cos, atan2, hypot, max, min } = Math;
const WORD = 'GOAT', SHOOT = key('Space', 'Space', 'Shoot'), SKIP = key('Space', 'Space', 'Skip'), STOP = key('KeyE', 'E', 'Stop'), VIEW = key('KeyV', 'V', 'View'), OVER: Key[] = [key('Space', 'Space', 'Again'), key('KeyE', 'E', 'Leave'), VIEW];
/** How close to the X one has to stand. A call has to come from farther out than CLOSE. And the X lies in front of the feet. */
const REACH = 0.8, CLOSE = 1.8, AHEAD = 0.34;
/** How somebody stands so far: "G-O". */
export const spelled = (n: number) => WORD.slice(0, n).split('').join('-');
const runs = (k: Kind) => k === 'layup' || k === 'dunk';

/** What has to be done: from where, and how. */
interface Call { x: number; z: number; yaw: number; far: number; kind: Kind }

/** Goat against the regular of a court. One calls a spot and a way to shoot, both do it. If only one of them scores, the other gets a letter, and with G-O-A-T it is over.
 *  The calls alternate and the regular begins; from call to call the gold gets a little smaller. */
export class Goat implements Round {
  title = 'Goat'; keys: Key[] = [STOP, VIEW]; note = '';
  readonly free = true; shrink = 1; style: Kind | null = null; ready = false;
  readonly watch: Regular;
  /** Calls so far, and the letters of the player and the regular. */
  calls = 0; mine = 0; theirs = 0;
  phase: 'theirs' | 'answer' | 'call' | 'wait' | 'over' | 'card' = 'wait';
  called: Call | null = null;
  private script: Step | null = null;
  private shot: Shot | null = null;
  private turn = ''; private off: (() => void) | null = null;
  private dt = 0; private quiet = 0;

  /** `i` is the ball of the player, `rnd` decides what the regular does. */
  constructor(private H: Hoops, private y: Yard, readonly hoop: Hoop, readonly court: Court, private i: number, regular: Regular, private rnd: () => number = Math.random) { this.watch = regular; }

  begin() {
    const { H } = this;
    if (H.round !== this) { H.enter(this.y); H.round = this; }
    card(H.g).close();
    this.calls = this.mine = this.theirs = 0; this.shot = null; this.called = null; this.phase = 'wait'; this.ready = false; this.style = null; this.shrink = 1; this.turn = `${this.who.name} begins`;
    this.script = this.game();
  }
  /** Both of them in front of the ring, the player a little farther back, so that the first call is in the picture. */
  private lineup() {
    const { H, hoop: h, court: c, watch: r, y, i } = this, at = (out: number, side: number): [number, number] => [h.x + h.dx * out - h.dz * side, h.z + h.dz * out + h.dx * side], l = (x: number, z: number) => (x - h.x) * -h.dz + (z - h.z) * h.dx, P = H.g.player, side = l(P.x, P.z) > 0 ? 1 : -1;
    let far = 7; while (far > 4.6 && c.off(...at(far, 1.6 * side))) far -= 0.3;
    const [x, z] = at(far - 0.3, 1.6 * side);
    this.wipe(); this.names();
    r.put(...at(3.4, -1.5 * side), 0); r.toward(x, z); r.run(null);
    H.stand(x, z, atan2(x - h.x, z - h.z)); H.give(y.balls[i], i);
  }
  private get who() { return this.watch.who; }

  tick(dt: number) {
    const { H } = this, P = H.g.player;
    this.dt = dt; this.quiet -= dt;
    const now = this.script; // which may begin another one: the next game
    if (now?.next().done && this.script === now) this.script = null;
    if (H.round !== this) return;
    // Where the player may shoot from.
    const c = this.called, d = hypot(P.x - this.hoop.x, P.z - this.hoop.z), held = H.state === 'hands' || H.state === 'load';
    this.ready = this.phase === 'answer' ? !!c && (runs(c.kind) || this.on(c)) : this.phase === 'call' && (d >= CLOSE || hypot(P.vx, P.vz) > 2.5);
    if (this.phase === 'answer' && c && !runs(c.kind)) this.mark(c, 1, this.on(c) && held ? 1 : 0);
    if (this.phase === 'call' && H.g.input.hit('Space') && !this.ready && H.state === 'hands') this.turn = 'Your call, but from 6 feet at least';
    // Their ball comes back by itself, so that the game goes on.
    if (H.state === 'loose' && H.t > 1.4 && H.shots.every((s) => s.by || s.done)) H.back(0.9);
    if (this.phase === 'card') { this.keys = OVER; return; }
    // The keys, and what is going on.
    const act = this.phase === 'answer' || this.phase === 'call';
    this.keys = this.phase === 'call' ? [SHOOT, key('KeyC', 'C', HOW[H.style].name), STOP, VIEW] : act ? [this.ready || H.state === 'load' ? SHOOT : SKIP, STOP, VIEW] : this.skips ? [SKIP, STOP, VIEW] : [STOP, VIEW];
    this.note = this.turn; this.title = this.stand;
  }
  /** The letters so far: "You G-O, Curtis G". */
  private get stand() { const l = [['You', this.mine], [this.who.name, this.theirs]].filter(([, n]) => n) as [string, number][]; return l.length ? l.map(([w, n]) => `${w} ${spelled(n)}`).join(', ') : 'Goat'; }
  private on(c: Call) { const P = this.H.g.player; return hypot(P.x - c.x, P.z - c.z) < REACH; }

  // --------------------------------------------------------------- signs --
  /** The X in front of the feet. */
  private mark(c: Call, k: number, gold = 0) {
    const x = c.x - sin(c.yaw) * AHEAD, z = c.z - cos(c.yaw) * AHEAD;
    this.y.cues.show(CUE.X, x, this.court.at(x, z) + 0.02, z, 0.19, 0.9 * k, letter('X'), gold || chalk(this.court, x, z), c.yaw);
  }
  /** Beside the key: names, and below them the letters somebody has collected. The player's on the right. */
  private write(first: number, text: string, side: 1 | -1, out: number, size: number, alpha = 0.85) {
    const { hoop: h, court: c, y } = this, l = side * (c.key + 1.25), yaw = atan2(h.dx, h.dz), w = size * 1.12, from = -((text.length - 1) * w) / 2;
    [...text].forEach((t, i) => { const a = l + from + i * w, x = h.x + h.dx * out + h.dz * a, z = h.z + h.dz * out - h.dx * a; y.cues.show(first + i, x, c.at(x, z) + 0.02, z, size, alpha, letter(t), chalk(c, x, z), yaw); });
  }
  private names() { this.write(CUE.NAME, 'YOU', 1, 0.55, 0.15); this.write(CUE.NAME + 3, this.who.name.toUpperCase(), -1, 0.55, 0.15); }
  private letters() { this.write(CUE.LETTER, WORD.slice(0, this.mine), 1, 1.85, 0.24); this.write(CUE.LETTER + 4, WORD.slice(0, this.theirs), -1, 1.85, 0.24); }
  private wipe() { this.y.cues.hide(CUE.X); for (let i = CUE.LETTER; i < CUE.SHADE; i++) this.y.cues.hide(i); }

  // --------------------------------------------------------------- the game --
  private pick<T>(a: T[]) { return a[Math.floor(this.rnd() * a.length)]; }
  private say(text: string, seconds = 3.4, much = 1) {
    if (!text || (much < 1 && (this.quiet > 0 || this.rnd() > much))) return;
    this.quiet = seconds;
    const { hud } = this.H.g;
    for (const n of hud.root.querySelectorAll?.('.speech') ?? []) n.remove(); // one thing at a time
    hud.line(this.who.name, text, seconds);
  }
  /** Is there something that Space can skip? */
  private skips = false;
  /** Wait for something. With `skip`, Space gets there at once, behind a moment of black. */
  private *until(f: () => boolean, skip?: () => void): Step {
    const { input } = this.H.g;
    this.skips = !!skip;
    while (!f()) {
      if (skip && input.hit('Space')) { input.eat('Space'); this.skips = false; yield* this.cut(skip); break; }
      yield;
    }
    this.skips = false;
  }
  private *cut(f: () => void): Step { let done = false; this.off = blink(this.H.g, () => { this.off = null; done = true; f(); }, 0.22); while (!done) yield; }
  private *pause(seconds: number): Step { for (let t = 0; t < seconds; t += this.dt) yield; }

  private *game(): Step {
    const { who } = this, met = this.H.g.store.data.counts[`goat:${who.id}`] ?? 0;
    yield* this.cut(() => this.lineup());
    this.say(met ? who.goat.again : who.goat.begin);
    yield* this.pause(1.2);
    while (this.mine < 4 && this.theirs < 4) {
      this.shrink = max(0.5, 1 - 0.04 * this.calls);
      yield* this.calls % 2 ? this.yours() : this.regulars();
      this.calls++;
    }
    yield* this.finish();
  }

  /** The regular calls. */
  private *regulars(): Step {
    const { H, watch: r, who, hoop: h } = this, L = who.calls;
    let k = this.rnd() * L.reduce((s, l) => s + l[1], 0);
    const [kind, , near, far] = L.find((l) => (k -= l[1]) <= 0) ?? L[0], [x, z] = r.place(near, far, runs(kind) ? 0.6 : kind === 'glass' ? 0.95 : 1.15, (x, z) => 2.5 * this.shows(x, z)), yaw = atan2(x - h.x, z - h.z), c: Call = { x, z, yaw, far: hypot(x - h.x, z - h.z), kind };
    this.phase = 'theirs'; this.style = null; this.called = null; this.turn = `${who.name} calls`;
    this.y.cues.hide(CUE.X);
    yield* this.go(c);
    this.turn = `${who.name}: ${HOW[kind].say}`;
    this.say(this.pick(who.goat.call[kind] ?? who.goat.call.any), 4);
    if (!runs(kind)) { r.run(r.chalk((p) => this.mark(c, p))); yield* this.until(() => r.idle); }
    this.mark(c, runs(kind) ? 0 : 1);
    const made = yield* this.throws(c);
    if (!made) this.say(this.pick(who.goat.bad), 2.4, 0.6); else this.say(this.pick(who.goat.good), 2.4, 0.35);
    // Now the player.
    this.clear(c);
    this.called = c; this.style = kind; this.phase = 'answer'; this.shot = null;
    this.turn = runs(kind) ? `Your turn: ${HOW[kind].say}, run at the ring` : `Your turn: ${HOW[kind].say}, from the X`;
    while (!this.shot) {
      // Too far to walk? Space does it.
      if (!runs(kind) && !this.on(c) && H.state !== 'load' && H.g.input.hit('Space')) { H.g.input.eat('Space'); yield* this.cut(() => { H.stand(c.x, c.z, c.yaw); if (H.state !== 'hands') H.give(this.y.balls[this.i], this.i); }); }
      yield;
    }
    const s: Shot = this.shot;
    this.phase = 'wait'; this.turn = 'Your shot';
    yield* this.until(() => s.done);
    if (made && s.made) this.say(this.pick(who.goat.praise), 2.4, 0.6);
    yield* this.score(s.made, made);
  }
  /** Would the player see somebody there, or is their own back in the way? 0 to 1. */
  private shows(x: number, z: number) {
    const { g } = this.H, c = g.stage.camera.position, P = g.player, a = atan2(x - c.x, z - c.z), d = (b: number) => { const e = Math.abs(b) % (2 * Math.PI); return e > Math.PI ? 2 * Math.PI - e : e; };
    return min(1, d(a - atan2(-sin(P.yaw), -cos(P.yaw))) < 0.8 ? 1 : 0.3) * (g.first ? 1 : min(1, d(a - atan2(P.x - c.x, P.z - c.z)) / 0.16));
  }
  /** The player calls: whatever they shoot, from wherever they stand. */
  private *yours(): Step {
    const { H, watch: r, who, hoop: h } = this;
    this.y.cues.hide(CUE.X); this.called = null; this.style = null; this.shot = null; this.phase = 'call'; this.turn = 'Your call: any spot, any style';
    this.clear(null);
    yield* this.until(() => !!this.shot);
    const s: Shot = this.shot!, at = H.last!.spot, kind = s.kind, c: Call = { x: at.x, z: at.z, yaw: atan2(at.x - h.x, at.z - h.z), far: s.far, kind };
    this.phase = 'wait'; this.turn = `Your call: ${HOW[kind].say}`;
    if (runs(kind)) [c.x, c.z] = r.place(5, 6.4, 0.6); else { this.mark(c, 1); sound.chalk(0.6); }
    c.yaw = atan2(c.x - h.x, c.z - h.z);
    yield* this.until(() => s.done);
    this.phase = 'theirs'; this.turn = `${who.name}: ${HOW[kind].say}`;
    yield* this.go(c);
    const made = yield* this.throws(c);
    if (!made) this.say(this.pick(who.goat.bad), 2.4, 0.7); else if (s.made) this.say(this.pick(who.goat.good), 2.4, 0.4);
    yield* this.score(s.made, made);
  }
  /** The regular goes to a spot, fetching the ball on the way if need be. */
  private *go(c: Call): Step {
    const r = this.watch, { hoop: h } = this;
    r.run(this.travel(c));
    yield* this.until(() => r.idle, () => { const [x, z] = this.beside(c); r.put(x, z, c.yaw); r.run(null); });
    r.toward(h.x, h.z);
  }
  private *travel(c: Call): Step { const r = this.watch; if (!r.has) yield* r.fetch(3.4); yield* r.walk(...this.beside(c), 2.6); }
  /** The spot itself, or if the player still stands on it, one step to the side, as far from the ring. */
  private beside(c: Call): [number, number] {
    const P = this.H.g.player, { hoop: h, court } = this;
    if (hypot(P.x - c.x, P.z - c.z) > 0.9) return [c.x, c.z];
    const far = hypot(c.x - h.x, c.z - h.z), a = atan2(c.z - h.z, c.x - h.x), at = (k: number): [number, number] => [h.x + cos(a + k) * far, h.z + sin(a + k) * far], turn = 0.76 / far, [p, q] = [at(turn), at(-turn)], good = ([x, z]: [number, number]) => hypot(P.x - x, P.z - z) - 3 * court.off(x, z);
    return good(p) > good(q) ? p : q;
  }
  /** They shoot, and it is known already what comes of it. Gives whether it went in. */
  private *throws(c: Call): Generator<undefined, boolean, void> {
    const r = this.watch, make = this.rnd() < chance(this.who, c.kind, c.far, this.calls);
    r.shot = null;
    r.run(this.release(c, make));
    yield* this.until(() => !!(r.shot as Shot | null)?.done);
    return (r.shot as Shot | null)!.made;
  }
  private *release(c: Call, make: boolean): Step { const r = this.watch; if (runs(c.kind)) yield* r.runup(c.kind); else yield* r.wait(0.3, 'low'); yield* r.shoot(c.kind, make); }
  /** They get their ball and stand beside the key, out of the player's way and on the other side. */
  private clear(c: Call | null) {
    const { watch: r, hoop: h, court, H } = this, P = H.g.player, l = (x: number, z: number) => (x - h.x) * -h.dz + (z - h.z) * h.dx, side = l(c?.x ?? P.x, c?.z ?? P.z) > 0 ? -1 : 1, w = court.key + 2.7, out = 2.5, x = h.x + h.dx * out - h.dz * w * side, z = h.z + h.dz * out + h.dx * w * side;
    r.run(r.rest(x, z, () => { const b = H.state === 'loose' && H.ball ? H.ball : null; return b ? { x: b.x, y: b.y, z: b.z } : { x: P.x, y: P.y + 1.5, z: P.z }; }));
  }
  /** Who gets a letter? */
  private *score(me: boolean, them: boolean): Step {
    const { who } = this;
    this.phase = 'wait';
    if (me === them) { this.turn = me ? 'Both in' : 'Both missed'; yield* this.pause(0.5); return; }
    if (me) this.theirs++; else this.mine++;
    this.turn = me ? `${who.name} gets a letter` : 'You get a letter';
    sound.chalk(0.8); this.letters();
    yield* this.pause(0.9);
  }
  private *finish(): Step {
    const { H, who } = this, g = H.g, d = g.store.data, k = `goat:${who.id}`, won = this.theirs === 4, first = won && !d.counts[k];
    this.phase = 'over'; this.turn = won ? 'You win' : `${who.name} wins`;
    this.y.cues.hide(CUE.X);
    this.clear(null);
    yield* this.pause(1.1);
    if (won) { d.counts[k] = (d.counts[k] ?? 0) + 1; g.store.touch(); }
    const n = beaten(g), { next, medal } = judge(g, 'goat', n);
    if (first) { g.progress.gain(CREDIT, `Beat ${who.name} at Goat`); sound.chord(); }
    card(g).show({ title: `Goat with ${who.name}`, big: won ? 'You win' : `${who.name} wins`, medal: first ? medal : 0, note: first ? `${n} of 6 regulars beaten` : won ? 'Beaten before, but it still counts for something' : `You had ${who.name} at ${this.theirs ? spelled(this.theirs) : 'no letters'}`, good: won, next, facts: [['You', spelled(this.mine) || 'No letters'], [who.name, spelled(this.theirs) || 'No letters']], who: who.name, says: won ? who.goat.lost : who.goat.won });
    this.phase = 'card'; this.title = 'Goat'; this.note = won ? 'You win' : `${who.name} wins`;
    yield* this.pause(0.6);
    const { input } = g;
    while (card(g).on) { if (input.hit('Space')) { input.eat('Space'); this.begin(); return; } yield; }
    H.leave();
  }

  thrown(s: Shot) { this.shot = s; }
  over() { /* the script looks for itself */ }
  quit() { this.H.leave(); }
  stop() { this.off?.(); this.off = null; this.script = null; card(this.H.g).close(); this.wipe(); this.watch.begin(); }
}
