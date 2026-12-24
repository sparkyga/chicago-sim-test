import { audio } from '../../core/audio';
import { key, type Key } from '../../core/input';
import { blink } from '../../ui/blink';
import { card, judge } from '../../ui/card';
import type { Hoop } from './ball';
import { letter } from './cue';
import type { Court } from './data';
import { chalk, CUE, type Hoops, type Round, type Yard } from './hoops';
import { beaten, CREDIT, RULES, type Regular } from './regulars';
import type { Step } from './shooter';
import { HOW, type Kind, type Shot } from './shots';
import { sound } from './sounds';
import { chance } from './throw';

const { sin, cos, atan2, hypot, max, min, abs } = Math;
const WORD = 'GOAT', space = (label: string) => key('Space', 'Space', label), SHOOT = space('Shoot'), SKIP = space('Skip'), THERE = space('To the X'), WAIT = space('Wait'), STOP = key('KeyE', 'E', 'Stop'), VIEW = key('KeyV', 'V', 'View'), OVER: Key[] = [space('Again'), key('KeyE', 'E', 'Leave'), VIEW];
/** How close to the X one has to stand. A call has to come from farther out than CLOSE. And the X lies in front of the feet. */
const REACH = 0.8, CLOSE = 1.8, AHEAD = 0.34;
/** Metres off the paving from which one may still call: the other one has to get there too. */
const EDGE = 0.4;
/** Chalk beside the free throw line, metres out from the hoop: the names, and the letters below them. */
const NAMES = 2.9, LETTERS = 4.25;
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
  /** What the regular calls next. They choose it early, to be on their way while the player still looks at the letters. */
  private next: Call | null = null;
  private script: Step | null = null;
  private shot: Shot | null = null;
  private turn = ''; private off: (() => void) | null = null;
  private dt = 0; private quiet = 0;
  /** Seconds in which a second E ends the game. */
  private sure = 0;
  /** The player has never played this before. */
  private fresh = false;

  /** `i` is the ball of the player, `rnd` decides what the regular does. */
  constructor(private H: Hoops, private y: Yard, readonly hoop: Hoop, readonly court: Court, private i: number, regular: Regular, private rnd: () => number = Math.random) { this.watch = regular; }

  begin() {
    const { H } = this;
    if (H.round !== this) { H.enter(this.y); H.round = this; }
    card(H.g).close();
    this.calls = this.mine = this.theirs = this.sure = 0; this.shot = null; this.called = this.next = null; this.phase = 'wait'; this.ready = false; this.style = null; this.shrink = 1; this.turn = `${this.who.name} begins`;
    this.fresh = !H.g.games.rounds('goat');
    this.script = this.game();
  }
  /** A point on the court: metres out from the hoop, and to the right as one looks at it. */
  private at(out: number, right: number): [number, number] { const { hoop: h } = this; return [h.x + h.dx * out + h.dz * right, h.z + h.dz * out - h.dx * right]; }
  /** On which side of the hoop is this? 1 is the right one, as one looks at it. */
  private side(x: number, z: number): 1 | -1 { const { hoop: h } = this; return (x - h.x) * h.dz - (z - h.z) * h.dx > 0 ? 1 : -1; }
  /** Both of them in front of the hoop, the player to the side and farther back, so that the first call is in the picture. */
  private lineup() {
    const { H, hoop: h, court: c, watch: r, y, i } = this, P = H.g.player, side = this.side(P.x, P.z);
    let far = 6.7; while (far > 4.4 && c.off(...this.at(far + 0.3, 2.8 * side))) far -= 0.3;
    const [x, z] = this.at(far, 2.8 * side);
    this.wipe(); this.names();
    r.put(...this.at(3.4, -1.2 * side), 0); r.toward(x, z); r.run(null);
    H.stand(x, z, atan2(x - h.x, z - h.z)); H.give(y.balls[i], i);
  }
  private get who() { return this.watch.who; }

  tick(dt: number) {
    const { H } = this, P = H.g.player;
    this.dt = dt; this.quiet -= dt; this.sure -= dt;
    const now = this.script; // which may begin another one: the next game
    if (now?.next().done && this.script === now) this.script = null;
    if (H.round !== this) return;
    // Where the player may shoot from.
    const c = this.called, d = hypot(P.x - this.hoop.x, P.z - this.hoop.z), held = H.state === 'hands' || H.state === 'load';
    this.ready = this.phase === 'answer' ? !!c && (runs(c.kind) || this.on(c)) : this.phase === 'call' && this.court.off(P.x, P.z) < EDGE && (d >= CLOSE || hypot(P.vx, P.vz) > 2.5);
    this.watch.yields = this.phase === 'answer' || this.phase === 'call';
    if (this.phase === 'answer' && c && !runs(c.kind)) this.mark(c, 1, this.on(c) && held ? 1 : 0);
    if (this.phase === 'call' && H.g.input.hit('Space') && !this.ready && H.state === 'hands') this.turn = d < CLOSE ? 'Your call, but from 6 feet at least' : 'Your call, but from the court';
    // Their ball comes back by itself, so that the game goes on.
    if (H.state === 'loose' && H.t > 1.4 && H.shots.every((s) => s.by || s.done)) H.back(0.9);
    if (this.phase === 'card') { this.keys = OVER; return; }
    // What Space does right now, and what is going on. On a phone every button keeps its place, whatever happens: a thumb is faster than the eye.
    const touch = H.g.hud.touch, act = this.phase === 'answer' || this.phase === 'call', go = this.phase === 'answer' && !this.ready ? THERE : act || H.state === 'load' ? SHOOT : this.skips ? SKIP : touch ? WAIT : null, style = this.phase === 'call' || touch ? key('KeyC', 'C', HOW[this.style ?? H.style].name) : null;
    this.keys = [go, style, STOP, VIEW].filter((k) => !!k);
    this.note = this.turn; this.title = this.sure > 0 ? H.g.hud.how('E again ends the game', 'Stop again ends the game') : this.stand;
  }
  /** The view goes aside while the regular is on, or one sees nothing but one's own back: to the side where they shoot from. Less on a narrow picture. */
  get aside() { return this.phase === 'theirs' || (this.phase === 'wait' && this.next) ? this.lean * min(1.25, 0.45 + 0.5 * this.H.g.stage.camera.aspect) : false; }
  private lean = -1;
  private turned([x, z]: [number, number]) { const P = this.H.g.player, right = (x - P.x) * cos(P.yaw) - (z - P.z) * sin(P.yaw); if (abs(right) > 0.2) this.lean = right > 0 ? 1 : -1; }
  /** The letters so far: "You G-O, Curtis G". */
  private get stand() { const l = [['You', this.mine], [this.who.name, this.theirs]].filter(([, n]) => n) as [string, number][]; return l.length ? l.map(([w, n]) => `${w} ${spelled(n)}`).join(', ') : 'Goat'; }
  private on(c: Call) { const P = this.H.g.player; return hypot(P.x - c.x, P.z - c.z) < REACH; }

  // --------------------------------------------------------------- signs --
  /** The X in front of the feet. */
  private mark(c: Call, k: number, gold = 0) {
    const x = c.x - sin(c.yaw) * AHEAD, z = c.z - cos(c.yaw) * AHEAD;
    this.y.cues.show(CUE.X, x, this.court.at(x, z) + 0.02, z, 0.19, 0.9 * k, letter('X'), gold || chalk(this.court, x, z), c.yaw);
  }
  /** Beside the key, to be read by whoever looks at the hoop. The player's on the right. */
  private write(first: number, text: string, side: 1 | -1, out: number, size: number, alpha = 0.85) {
    const { court: c, y } = this, l = side * (c.key + 1.4), yaw = atan2(this.hoop.dx, this.hoop.dz), w = size * 1.85, from = -((text.length - 1) * w) / 2;
    [...text].forEach((t, i) => { const [x, z] = this.at(out, l + from + i * w); y.cues.show(first + i, x, c.at(x, z) + 0.02, z, size, alpha, letter(t), chalk(c, x, z), yaw); });
  }
  private names() { this.write(CUE.NAME, 'YOU', 1, NAMES, 0.165); this.write(CUE.NAME + 3, this.who.name.toUpperCase(), -1, NAMES, 0.165); }
  private letters() { this.write(CUE.LETTER, WORD.slice(0, this.mine), 1, LETTERS, 0.26); this.write(CUE.LETTER + 4, WORD.slice(0, this.theirs), -1, LETTERS, 0.26); }
  private wipe() { this.y.cues.hide(CUE.X); for (let i = CUE.LETTER; i < CUE.SHADE; i++) this.y.cues.hide(i); }

  // --------------------------------------------------------------- talking --
  /** What is left of each set of lines, and the last two that were said. None comes again before all of them have had their turn, nor right after that. */
  private heard = new Map<string[], { left: string[]; late: string[] }>();
  private pick(a: string[]) {
    let h = this.heard.get(a);
    if (!h) this.heard.set(a, (h = { left: [], late: [] }));
    const { late } = h, mix = (l: string[]) => l.map((t) => [this.rnd(), t] as const).sort((p, q) => p[0] - q[0]).map(([, t]) => t);
    if (!h.left.length) h.left = [...mix(a.filter((t) => late.includes(t))), ...mix(a.filter((t) => !late.includes(t)))];
    const t = h.left.pop()!;
    h.late = [...late, t].slice(-2);
    return t;
  }
  private say(text: string, seconds = 3.4) {
    this.quiet = seconds;
    const { hud } = this.H.g;
    for (const n of hud.root.querySelectorAll?.('.speech') ?? []) n.remove(); // one thing at a time
    hud.line(this.who.name, text, seconds);
  }
  /** Now and then a word about a shot. */
  private maybe(a: string[], much: number) { if (this.quiet <= 0 && this.rnd() < much) this.say(this.pick(a), 2.4); }
  /** About a shot of their own. */
  private own(made: boolean, much: number) { const { goat: t } = this.who; this.maybe(!made ? t.bad : this.watch.shot?.glass && t.glass ? t.glass : t.good, much); }

  // --------------------------------------------------------------- the game --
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
    this.say(this.fresh ? RULES : met ? who.goat.again : who.goat.begin, this.fresh ? 7 : 3.4);
    yield* this.pause(this.fresh ? 2.6 : 0.8);
    while (this.mine < 4 && this.theirs < 4) {
      this.shrink = max(0.5, 1 - 0.04 * this.calls);
      yield* this.calls % 2 ? this.yours() : this.regulars();
      this.calls++;
    }
    yield* this.finish();
  }

  /** One of the calls that they like, at a good spot. */
  private choose(): Call {
    const { watch: r, who, hoop: h } = this, L = who.calls;
    let k = this.rnd() * L.reduce((s, l) => s + l[1], 0);
    const [kind, , near, far] = L.find((l) => (k -= l[1]) <= 0) ?? L[0], [x, z] = r.place(near, far, runs(kind) ? 0.6 : kind === 'glass' ? 0.95 : 1.15, (x, z) => this.worth(x, z));
    return { x, z, yaw: atan2(x - h.x, z - h.z), far: hypot(x - h.x, z - h.z), kind };
  }
  /** The regular calls. */
  private *regulars(): Step {
    const { H, watch: r, who } = this, c = this.next ?? this.choose(), { kind } = c, lines = who.goat.call[kind];
    this.phase = 'theirs'; this.style = null; this.called = null; this.turn = `${who.name} calls`;
    this.y.cues.hide(CUE.X);
    if (!this.next) r.run(this.travel(c)); // otherwise they are on their way already
    this.next = null; this.turned([c.x, c.z]);
    yield* this.arrive(c);
    this.turn = `${who.name}: ${HOW[kind].say}`;
    if (this.quiet < 2.5) this.say(this.pick(lines && !(kind === who.own && c.far < (who.from ?? 0) - 0.5) ? lines : who.goat.call.any), 3.6);
    if (!runs(kind)) { r.run(r.chalk((p) => this.mark(c, p))); yield* this.until(() => r.idle); }
    this.mark(c, runs(kind) ? 0 : 1);
    const made = yield* this.throws(c, this.beyond(c));
    this.own(made, made ? 0.4 : 0.7);
    // Now the player.
    this.called = c; this.style = kind; this.shot = null; this.phase = 'answer';
    this.turn = runs(kind) ? `Your turn: ${HOW[kind].say}. Run at the hoop` : `Your turn: ${HOW[kind].say}, from the X`;
    r.run(this.room());
    while (!this.shot) {
      // Too far to walk? Space does it.
      if (!runs(kind) && !this.on(c) && H.state !== 'load' && H.g.input.hit('Space')) { H.g.input.eat('Space'); yield* this.cut(() => { if (hypot(r.x - c.x, r.z - c.z) < 2.2) { r.x = r.wants![0]; r.z = r.wants![1]; r.run(this.room()); } H.stand(c.x, c.z, c.yaw); if (H.state !== 'hands') H.give(this.y.balls[this.i], this.i); }); }
      yield;
    }
    const s: Shot = this.shot;
    this.phase = 'wait'; this.turn = `Your shot: ${HOW[kind].say}`;
    yield* this.until(() => s.done);
    if (made && s.made) this.maybe(who.goat.praise, 0.6);
    yield* this.score(s.made, made);
  }
  /** The player calls: whatever they shoot, from wherever they stand. */
  private *yours(): Step {
    const { H, watch: r, who, hoop: h } = this;
    this.y.cues.hide(CUE.X); this.called = null; this.style = null; this.shot = null; this.phase = 'call'; this.turn = 'Your call: any spot, any style';
    if (!r.wants) r.wants = this.beyond();
    r.run(this.room());
    yield* this.until(() => !!this.shot);
    const s: Shot = this.shot!, at = H.last!.spot, kind = s.kind, c: Call = { x: at.x, z: at.z, yaw: 0, far: s.far, kind };
    this.phase = 'wait'; this.turn = `Your call: ${HOW[kind].say}`;
    if (runs(kind)) [c.x, c.z] = r.place(5, 6.4, 0.6); else { this.mark(c, 1); sound.chalk(0.6); }
    c.yaw = atan2(c.x - h.x, c.z - h.z);
    // They know already where to go.
    r.run(this.travel(c));
    yield* this.until(() => s.done);
    this.phase = 'theirs'; this.turn = `${who.name}: ${HOW[kind].say}`; this.turned(runs(kind) ? [c.x, c.z] : this.beside(c));
    yield* this.arrive(c);
    const n = (this.next = this.choose()), made = yield* this.throws(c, [n.x, n.z]);
    this.own(made, made ? 0.4 : 0.7);
    r.run(this.travel(n));
    yield* this.score(s.made, made);
  }
  /** A good place for a call: one that the player sees past their own back, and not on top of the chalk. */
  private worth(x: number, z: number) {
    const { g } = this.H, c = g.stage.camera.position, P = g.player, a = atan2(x - c.x, z - c.z), d = (b: number) => abs(atan2(sin(b), cos(b))), l = this.court.key + 1.4;
    const seen = (d(a - atan2(-sin(P.yaw), -cos(P.yaw))) < 0.8 ? 1 : 0.3) * (g.first ? 1 : min(1, d(a - atan2(P.x - c.x, P.z - c.z)) / 0.16)), over = [1, -1].some((s) => { const [u, v] = this.at((NAMES + LETTERS) / 2, s * l); return hypot(x - u, z - v) < 1.7; });
    return 2.5 * seen - (over ? 3 : 0);
  }
  /** The regular is on the way to a spot: wait for that. */
  private *arrive(c: Call): Step {
    const r = this.watch, { hoop: h } = this;
    yield* this.until(() => r.idle, () => { const [x, z] = this.beside(c); r.put(x, z, c.yaw); r.run(null); });
    r.toward(h.x, h.z);
  }
  private *travel(c: Call): Step { const r = this.watch; if (!r.has) yield* r.fetch(3.8, undefined, 2, 4); yield* r.walk(...this.beside(c), 3.6); }
  /** The spot itself, or if the player still stands on it, one step to the side, as far from the hoop. */
  private beside(c: Call): [number, number] {
    const P = this.H.g.player, { hoop: h, court } = this;
    if (hypot(P.x - c.x, P.z - c.z) > 0.9) return [c.x, c.z];
    const far = hypot(c.x - h.x, c.z - h.z), a = atan2(c.z - h.z, c.x - h.x), at = (k: number): [number, number] => [h.x + cos(a + k) * far, h.z + sin(a + k) * far], turn = 0.76 / far, [p, q] = [at(turn), at(-turn)], good = ([x, z]: [number, number]) => hypot(P.x - x, P.z - z) - 3 * court.off(x, z);
    return good(p) > good(q) ? p : q;
  }
  /** They shoot, and it is known already what comes of it. Gives whether it went in. The ball comes down toward `wants`, where they need it next. */
  private *throws(c: Call, wants: [number, number]): Generator<undefined, boolean, void> {
    const r = this.watch, make = this.rnd() < chance(this.who, c.kind, c.far, this.calls);
    r.wants = wants; r.shot = null;
    r.run(this.release(c, make));
    yield* this.until(() => !!(r.shot as Shot | null)?.done);
    return (r.shot as Shot | null)!.made;
  }
  private *release(c: Call, make: boolean): Step { const r = this.watch; if (runs(c.kind)) yield* r.runup(c.kind); else yield* r.wait(0.22, 'low'); yield* r.shoot(c.kind, make); }
  /** Where to wait while the player is on: beside the key across from the X, or on the same side toward the baseline, whichever way does not cross theirs. */
  private beyond(c?: Call): [number, number] {
    const { player: P } = this.H.g, { hoop: h, court } = this, x = c?.x ?? P.x, z = c?.z ?? P.z, side = this.side(x, z), l = abs((x - h.x) * h.dz - (z - h.z) * h.dx);
    const over = this.at(2.3, -side * (court.key + 2.8)), near = this.at(0.7, side * max(court.key + 2.6, l + 1.8)), d = hypot(P.x - x, P.z - z);
    if (d < 1 || court.off(...near) > 0.6) return over;
    const same = ([u, v]: [number, number]) => ((u - x) * (P.x - x) + (v - z) * (P.z - z)) / (hypot(u - x, v - z) * d);
    return same(near) < same(over) ? near : over;
  }
  /** Out of the way at once, and then their own ball: as soon as it is on their side of the line from the player to the hoop. Nobody runs through the picture of somebody who shoots. */
  private *room(): Step {
    const { watch: r, hoop: h, H } = this, P = H.g.player, [x, z] = r.wants!;
    const beside = (u: number, v: number) => { const dx = h.x - P.x, dz = h.z - P.z, s = (a: number, b: number) => (a - P.x) * dz - (b - P.z) * dx; return (s(u, v) * Math.sign(s(x, z))) / (hypot(dx, dz) || 1); };
    const stay = () => (this.phase === 'answer' || this.phase === 'call') && (beside(r.x, r.z) < 0.7 || beside(r.ball.x, r.ball.z) < 1.1), look = () => (H.state === 'loose' && H.ball ? H.ball : { x: P.x, y: P.y + 1.5, z: P.z });
    while (!r.has) { if (!stay()) { yield* r.fetch(3.6, stay, 2, 4); continue; } if (r.walk(x, z, 3.4, undefined, 0.3).next().done) r.watching(look()); yield; }
    yield* r.rest(x, z, look);
  }
  /** Who gets a letter? */
  private *score(me: boolean, them: boolean): Step {
    const { who } = this, first = this.fresh && !this.mine && !this.theirs;
    this.phase = 'wait';
    if (me === them) { this.turn = me ? 'Both in, no letter' : 'Both missed, no letter'; yield* this.pause(0.4); return; }
    if (me) this.theirs++; else this.mine++;
    this.turn = first ? (me ? `${who.name} missed, you did not: a letter` : `You missed, ${who.name} did not: a letter`) : `A letter for ${me ? who.name : 'you'}`;
    sound.chalk(0.8); this.letters();
    yield* this.pause(first ? 2 : 0.7);
  }
  private *finish(): Step {
    const { H, who, watch: r } = this, g = H.g, d = g.store.data, k = `goat:${who.id}`, won = this.theirs === 4, first = won && !d.counts[k];
    this.phase = 'over'; this.turn = won ? 'You win' : `${who.name} wins`;
    this.y.cues.hide(CUE.X);
    r.wants = this.beyond(); r.run(this.room());
    yield* this.pause(1);
    if (won) { d.counts[k] = (d.counts[k] ?? 0) + 1; g.store.touch(); }
    const n = beaten(g), { next, medal } = judge(g, 'goat', n);
    if (first) { g.progress.gain(CREDIT, `Beat ${who.name} at Goat`); sound.chord(); }
    card(g).show({ title: `Goat with ${who.name}`, big: won ? 'You win' : `${who.name} wins`, medal: first ? medal : 0, note: first ? `${n} of 6 regulars beaten` : won ? `That makes ${d.counts[k]} wins against ${who.name}` : `You had ${who.name} at ${this.theirs ? spelled(this.theirs) : 'no letters'}`, good: won, next, facts: [['You', spelled(this.mine) || 'No letters'], [who.name, spelled(this.theirs) || 'No letters']], who: who.name, says: won ? who.goat.lost : who.goat.won });
    this.phase = 'card'; this.title = 'Goat'; this.note = won ? 'You win' : `${who.name} wins`;
    yield* this.pause(0.6);
    const { input } = g;
    while (card(g).on) { if (input.hit('Space')) { input.eat('Space'); this.begin(); return; } yield; }
    H.leave();
  }

  thrown(s: Shot) { this.shot = s; }
  over() { /* the script looks for itself */ }
  /** E ends it, but not by accident: it asks once, unless nothing has happened yet. */
  quit() { if (this.sure > 0 || !this.asks()) this.H.leave(); }
  asks() { if (this.phase === 'card' || !this.calls) return false; this.sure = 2.6; audio.play('click'); return true; }
  stop() { this.off?.(); this.off = null; this.script = null; this.watch.wants = null; this.watch.yields = false; card(this.H.g).close(); this.wipe(); this.watch.begin(); }
}
