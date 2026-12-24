import * as THREE from 'three';
import { key } from '../../core/input';
import { solid } from '../../game/art';
import type { Game } from '../../game/game';
import { card, judge } from '../../ui/card';
import { again, ahead, HOLES, MOST, toLocal, toWorld, type Hole } from './course';
import { Golfer, golferOf, LONG, type Doing } from './golfer';
import { golf as sound } from './golfsounds';
import { buildCourse, clearCourse, course, HUT, MID } from './greens';
import { audio, clamp, clubShape, cos, D, GAP, Hold, hypot, type Kit, type Play, lag, max, min, mix, PI, sin, turnTo, type V3, yawTo } from './kit';
import { Ball3, Line } from './golfmarks';
import { ball, hit, play, R, STEP, step, trace, type Heard, type P2 } from './putt';

/** Seconds from nothing to full strength. */
const RISE = 1.35;
const strength = (t: number) => { const k = (t / RISE) % 2; return k < 1 ? k : 2 - k; };
/** Seconds of the first look at a hole, how slow time runs beside the cup and for how long at most, and how long the card at the end does not hear Space. */
const LOOK = 1.6, SLOW = 0.35, HUSH = 0.5, DEAF = 0.6;
const ease = (k: number) => { const q = clamp(k); return q * q * (3 - 2 * q); };

/** Some holes at one place. Their numbers are different all over the city, so that `course` has room for each of them. */
export interface Nine {
  id: string;
  /** Its site has to be there. */
  site: string;
  holes: Hole[];
  x: number; z: number;
  /** Tees and rack are on offer this near, and this far away the putter is given back. */
  near: number; leave: number;
  /** Where the putters are. */
  rack?: { x: number; z: number; r: number };
  /** Said with the putter in the hand, and when somebody walks off with it. */
  take: string; left: string;
  /** Title of the card after the last hole, and whether it goes into the book. */
  name: string; counts: boolean;
}

export const strokes = (n: number) => `${n} ${n === 1 ? 'stroke' : 'strokes'}`;
const WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
/** How a hole went, in words. */
const said = (n: number, par: number) => (n === 1 ? 'Hole in one' : n === par ? 'Par' : n < par ? `${WORDS[par - n - 1]} under par` : `${WORDS[n - par - 1] ?? n - par} over par`);

/** Mini golf wherever there are holes: a putter from the rack, any order of holes, a card for the nine. */
export class Rounds {
  readonly nines: Nine[] = [];
  /** Where the putter in the hand comes from, or null. */
  on: Nine | null = null;
  /** Strokes by the number of the hole. */
  book = new Map<number, number>();
  /** Holes somebody walked away from: strokes so far, and where the ball lies. */
  private open = new Map<number, { n: number; at: P2 }>();
  private me: Golfer | null = null;
  private putter: THREE.Mesh | null = null; private brass = false;
  private line = new Line();
  private white = new Ball3();
  private way = new Float32Array(110 * 3);
  /** Holes one has had a look at. */
  private seen = new Set<number>();
  private drops = 0;

  constructor(readonly g: Game, readonly kit: Kit) {
    g.stage.scene.add(this.line.mesh, this.white.mesh);
    g.each.push((dt) => this.update(dt));
  }
  add(n: Nine) { this.nines.push(n); }

  /** Stars on the signs, for holes in one. */
  star(h: Hole) { return !!this.g.store.data.counts[`ace:${h.id}`]; }
  get stars() { return this.nines.reduce((n, q) => n + q.holes.filter((h) => this.star(h)).length, 0); }
  get all() { return this.nines.reduce((n, q) => n + q.holes.length, 0); }

  private get golfer() { return (this.me ??= golferOf(this.g)); }
  /** The putter into the hand, or out of it. */
  private hand(on: boolean) {
    const { me } = this, gold = this.stars >= this.all && this.all > 0;
    if (!on) { if (me?.holding && me.holding === this.putter) me.take('putter', null); return; }
    if (!this.putter || gold !== this.brass) { this.putter?.geometry.dispose(); this.putter = solid(clubShape('putter', LONG.putter, gold)); this.putter.name = 'lawn-putter'; this.brass = gold; if (this.golfer.holding) this.golfer.take('putter', this.putter); }
    if (this.golfer.holding !== this.putter) this.golfer.take('putter', this.putter);
  }
  private fresh(n: Nine) { this.on = n; this.book.clear(); this.open.clear(); }
  private give(say = '') { this.on = null; this.book.clear(); this.open.clear(); if (say) this.g.hud.say(say); }

  private get sum() { let n = 0; for (const v of this.book.values()) n += v; return n; }
  /** The next hole that has not been played. */
  private after(n: Nine, h: Hole | null) { const i = h ? n.holes.indexOf(h) : -1; for (let k = 1; k <= n.holes.length; k++) { const q = n.holes[(i + k) % n.holes.length]; if (!this.book.has(q.id)) return q; } return null; }

  private update(dt: number) {
    const { g } = this, P = g.player, n = this.on;
    if (n && !g.act && hypot(P.x - n.x, P.z - n.z) > n.leave) this.give(g.settled ? n.left : '');
    // On the way from hole to hole the putter hangs in the hand.
    if (!g.act || !this.playing) { const on = !!this.on && !g.act && g.garage.walking && !P.swimming && !g.emote; this.hand(on); if (on) this.me!.carry(dt); }
    if (g.act || !g.input.active || !g.garage.walking) return;
    for (const q of this.nines) {
      if (hypot(P.x - q.x, P.z - q.z) > q.near || course.base[q.holes[0].id] === undefined || !g.sites.live.has(q.site)) continue;
      if (q.rack) {
        const d = hypot(P.x - q.rack.x, P.z - q.rack.z);
        if (d < q.rack.r && Math.abs(P.y - course.base[q.holes[0].id]) < 1.6) g.prompts.offer(this.on === q ? { label: 'Give back the putter', dist: d, act: () => { this.give('Come back any time.'); audio.play('click'); } } : { label: 'Take a putter', dist: d, act: () => { this.fresh(q); audio.play('mount'); this.face(q.holes[0]); g.hud.say(q.take, 3); } });
      }
      for (const h of q.holes) {
        const mine = this.on === q;
        if ((mine && this.book.has(h.id)) || Math.abs(P.y - course.base[h.id]) > 1.3) continue;
        const [x, z] = toLocal(h, P.x, P.z), was = mine ? this.open.get(h.id) : undefined, d = min(hypot(x + 0.35, z), was ? hypot(x - was.at[0], z - was.at[1]) : 9);
        if (d < 1.7) g.prompts.offer({ label: `${was ? 'Go on with' : 'Play'} hole ${this.no(q, h)}`, dist: d, act: () => { if (!mine) this.fresh(q); this.tee(q, h); } });
      }
    }
  }
  /** The number on the sign. */
  no(n: Nine, h: Hole) { return n.holes.indexOf(h) + 1; }
  private face(h: Hole) { const P = this.g.player, [x, z] = toWorld(h, h.tee[0], h.tee[1]); P.yaw = yawTo(P.x, P.z, x, z); P.pitch = -0.08; }
  private playing = false;

  /** The card with its boxes; `h` is the hole that was just played. */
  private boxes(n: Nine, h: Hole | null) { return n.holes.map((q, i) => { const v = this.book.get(q.id) ?? null; return { over: String(i + 1), n: v, how: v === null ? 0 : v < q.par ? 1 : v > q.par ? -1 : 0, on: q === h }; }); }

  /** Play a hole, or go on with it. */
  private tee(n: Nine, h: Hole) {
    const { g, kit, line } = this, P = g.player, W = g.world, golfer = this.golfer, base = course.base[h.id], b = ball(...h.tee), hold = new Hold(kit), no = this.no(n, h), was = this.open.get(h.id);
    const at = (x: number, z: number, y = 0): V3 => { const [X, Z] = toWorld(h, x, z); return [X, base + y, Z]; }, H = (x: number, z: number) => h.h(x, z, course.clock[h.id]);
    const HOW = ['Hold Space, let go when the line is long enough', 'Drag to aim. Hold Putt, let go when the line is long enough'] as const;
    let phase: 'look' | 'aim' | 'swing' | 'roll' | 'end' | 'card' = 'aim', count = was?.n ?? 0, s = 0, wait = 0, acc = 0, swing = 0, fall = 0.2, from: P2 = [...h.tee], high = false, sunk = 0, over = false, lipped = false, tip = kit.how('golf', ...HOW);
    /** The camera down behind the cup: seconds since, and the way the ball came. */
    let close: { t: number; x: number; z: number } | null = null, mood: Doing = 'watch';
    if (was) Object.assign(b, ball(...was.at));
    kit.room((x, z) => { const [u, w] = toLocal(h, x, z); return min(...h.path.slice(1).flatMap(([c, d], i) => { const [p, q] = h.path[i]; return [0, 0.25, 0.5, 0.75, 1].map((t) => hypot(u - p - (c - p) * t, w - q - (d - q) * t)); })) - 1.6; });

    // ---- the golfer: stands beside the ball, watches it roll, and steps up to it again where it stopped ----
    const you = { x: P.x, z: P.z, yaw: P.yaw, v: 0 }, [RX, RZ] = [0.682, -0.035];
    /** Where the feet belong for a stroke in this direction. */
    const stance = (yaw = P.yaw): P2 => { const [X, , Z] = at(b.x, b.z), f = yaw - PI / 2; return [X + sin(f) * RX - cos(f) * RZ, Z + cos(f) * RX + sin(f) * RZ]; };
    const stepUp = () => {
      const yaw = turning ? lineUp() : P.yaw, [x, z] = stance(yaw), side = yaw + PI / 2, d = hypot(x - you.x, z - you.z);
      const open = (X: number, Z: number) => { const l = hypot(x - X, z - Z); for (let k = 0; k < l - 0.2; k += 0.15) { const r = W.collision.resolve(X + ((x - X) * k) / l, Z + ((z - Z) * k) / l, base, base + 1.8, 0.16, 0.6); if (r.hx || r.hz) return false; } return true; };
      // A short open way is walked. From farther off they come in from outside the picture, not through a windmill or over the water.
      let wet = false;
      if (h.wet) for (let k = 0; k <= 1; k += 0.1) wet ||= h.h(...toLocal(h, you.x + (x - you.x) * k, you.z + (z - you.z) * k), 0) === null;
      if (d < 2.4 && !wet && open(you.x, you.z)) return;
      let q = 2.2;
      while (q > 0 && !open(x - sin(side) * q, z - cos(side) * q)) q -= 0.2;
      you.x = x - sin(side) * max(0, q); you.z = z - cos(side) * max(0, q); you.yaw = yaw - PI / 2;
    };
    const lineUp = () => { const to = ahead(h, b.x, b.z).to, [X, , Z] = at(b.x, b.z), [tx, , tz] = at(to[0], to[1]); return yawTo(X, Z, tx, tz); };
    /** The view turns by itself with the lane, until the player looks somewhere. */
    let turning = false, yaw1 = 0, looked = 0;
    const DOWN = -0.3;
    P.yaw = yaw1 = lineUp(); P.pitch = DOWN;
    { const [x, z] = stance(); if (was) stepUp(); else if (hypot(x - you.x, z - you.z) > 2.4) { you.x = x; you.z = z; } } // from the last hole; or the ball lies on the other side of the mill
    this.playing = true; this.hand(true);

    // ---- a look at the hole the first time: from the cup back to the player ----
    const flight = this.survey(n, h, base);
    let gone = 0;
    if (!was && !this.seen.has(h.id)) { phase = 'look'; g.hud.entitle(h.name, `Hole ${no}, par ${h.par}`); }
    this.seen.add(h.id);

    // ---- what one hears ----
    const near = () => { const [x, , z] = at(b.x, b.z); return audio.near(x, z, 30); };
    const heard: Heard = (what, f) => {
      const L = near();
      if (what === 'wall') sound.wall(f, L); else if (what === 'cup') sound.cup(L); else if (what === 'lip') { sound.lip(L); lipped = true; } else if (what === 'hop') sound.hop(f, L); else if (what === 'pipe') sound.pipe(L); else if (what === 'out') sound.off(L);
      else if (what === 'splash') { audio.play('splash', 0.5 * L); const [x, y, z] = at(b.x, b.z, -0.28); g.fx.burst(x, y, z, 14, 1.1, { color: 0xe8f4f8, size: 0.07, life: 0.6, up: 2.2 }); }
    };

    // ---- the end of a hole, and of a round ----
    const finish = (score: number, word: string) => {
      phase = 'end'; wait = 0; over = true; this.book.set(h.id, score); this.open.delete(h.id);
      const [x, y, z] = at(h.cup[0], h.cup[1], (h.h(h.cup[0], h.cup[1], course.clock[h.id]) ?? 0) + 0.78), k = `ace:${h.id}`, C = g.store.data.counts;
      if (word) kit.word(word, x, y, z, 1.3);
      mood = b.state === 'in' && (score < h.par || score === 1 || hypot(from[0] - h.cup[0], from[1] - h.cup[1]) > 2.6) ? 'yes' : b.state === 'in' ? 'watch' : 'no';
      if (score === 1 && b.state === 'in') {
        audio.play('found', 0.8); g.fx.burst(x, y - 0.7, z, close ? 18 : 26, close ? 0.5 : 1.3, { color: [0xe4002b, 0x8fcbe8, 0xffffff], size: close ? 0.012 : 0.06, life: close ? 0.9 : 1.3, up: close ? 1.4 : 3, fall: close ? 3 : 5 });
        if (!C[k]) { C[k] = 1; g.store.touch(); course.star.get(h.id)?.(); const all = this.stars; g.progress.gain(15, `A star on the sign, ${all} of ${this.all}`); if (all === this.all) { later = 'Every sign has its star. The putter is brass now.'; g.quests.complete('aces'); } }
      }
    };
    let later = '';
    /** Show the card: one hole, or all of them. */
    const show = () => {
      phase = 'card'; wait = 0; line.hide();
      const score = this.book.get(h.id)!, next = this.after(n, h), done = this.book.size, par = n.holes.reduce((q, v) => q + (this.book.has(v.id) ? v.par : 0), 0), d = this.sum - par, all = done > 1 ? `${WORDS[done - 1]} holes in ${this.sum}, ${d ? `${Math.abs(d)} ${d < 0 ? 'under' : 'over'}` : 'on'} par` : '';
      if (next) { card(g).show({ title: h.name, big: String(score), unit: `par ${h.par}`, boxes: this.boxes(n, h), note: said(score, h.par), good: score < h.par, next: all }, Infinity); return; }
      const total = this.sum, r = n.counts ? judge(g, 'minigolf', total) : null;
      if (r?.record) sound.best();
      card(g).show({ title: n.name, big: String(total), unit: d ? `${Math.abs(d)} ${d < 0 ? 'under' : 'over'} par` : 'par', boxes: this.boxes(n, h), ...(r ?? {}) }, Infinity);
    };
    const leave = () => {
      if (phase === 'card') { const end = !this.after(n, h); kit.stop(true); audio.play('click', 0.7); if (end) this.give(later); return; }
      if (count && !this.book.has(h.id)) {
        // A ball that is still rolling rolls to its end first.
        if (phase === 'roll') play(h, b, course.clock[h.id]);
        if (b.state === 'in' || count >= MOST - 1) { this.book.set(h.id, b.state === 'in' ? count : MOST); this.open.delete(h.id); g.hud.say(b.state === 'in' ? `It went in. Hole ${no} in ${count}.` : `Picked up. Hole ${no} counts ${MOST}.`); } else { this.open.set(h.id, { n: count, at: b.state === 'lost' ? again(h, from, course.clock[h.id]) : [b.x, b.z] }); g.hud.say(`Hole ${no} waits with ${strokes(count)}.`); }
      }
      if (this.on && !this.after(n, h)) { show(); return; }
      kit.stop();
    };
    const go = () => { // the next tee, or the same round again
      const next = this.after(n, h);
      if (!next) this.fresh(n);
      const to = next ?? n.holes[0];
      kit.stop(true); this.tee(n, to);
    };

    const a: Play = {
      title: '', keys: [], game: 'minigolf', music: 'game', why: g.hud.how('Finish the hole first, or leave it with E', 'Finish the hole first, or tap Leave'),
      peek: () => ({ hole: h.id, phase, strokes: count, x: b.x, y: b.y, z: b.z, state: b.state, card: Object.fromEntries(this.book), close: !!close }),
      update: (real) => {
        const I = g.input, T = course.clock[h.id], rate = h.id === 3 ? 0.72 + min(1, hypot(...g.stage.conditions.wind) / 14) * 0.65 : 1;
        // Beside the cup everything takes its time, for a moment.
        const dt = close && close.t < HUSH && phase === 'roll' ? real * SLOW : real, next = phase === 'card' ? this.after(n, h) : null;
        a.title = `Hole ${no}, par ${h.par}`;
        a.note = phase === 'card' ? '' : tip || (phase === 'end' ? strokes(count) : count ? `${strokes(count)}${this.book.size ? `, ${this.sum + count} in all` : ''}` : `${h.name}${this.book.size ? `, ${this.sum} so far` : ''}`);
        a.keys = phase === 'look' ? [key('Space', 'Space', 'Skip'), key('KeyE', 'E', 'Leave')] : phase === 'card' ? [key('Space', 'Space', next ? `Hole ${this.no(n, next)}` : 'Again'), key('KeyE', 'E', next ? 'Walk' : 'Leave')] : [key('Space', 'Space', 'Putt'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View'), ...(g.hud.touch ? [] : [key('KeyA', 'A D', 'Aim')])];
        if (I.hit('KeyE') && (phase !== 'card' || wait > 0.25)) { I.eat('KeyE'); leave(); return; }
        if (phase === 'look') { gone += real; if (I.hit('Space')) { I.eat('Space'); gone = LOOK; kit.cut(); } if (gone >= LOOK) phase = 'aim'; }
        if (phase === 'card') { wait += real; if (I.hit('Space')) { I.eat('Space'); if (wait > DEAF) { go(); return; } } }
        if (kit.viewKey() && phase !== 'look') { high = !high; P.pitch = high ? -0.95 : DOWN; }
        // Look around the ball at any time; up and down tilts the view.
        if (phase !== 'look' && phase !== 'card') kit.aim(real, 0, 9, phase === 'aim' ? 1.15 : 1.9);
        if (Math.abs(turnTo(yaw1, P.yaw)) > 1e-4) { turning = false; looked = 1.2; } else looked -= real;
        if (phase === 'roll' && looked <= 0) { // round a bend, behind the ball
          const to = h.a - ahead(h, b.x, b.z).way - PI / 2, d = turnTo(P.yaw, to);
          if (Math.abs(d) > 0.5) turning = true; else if (Math.abs(d) < 0.05) turning = false;
          if (turning) P.yaw += d * lag(3, dt);
        } else if (phase === 'aim' && turning) { const d = turnTo(P.yaw, lineUp()); P.yaw += d * lag(6, real); if (Math.abs(d) < 0.004) turning = false; }
        yaw1 = P.yaw;
        P.pitch = clamp(P.pitch + kit.lean() * 0.7 * real, -1.25, 0.05);

        if (phase === 'aim') {
          // The floor can move: a bridge leaf may tip the ball off again.
          step(h, b, T, heard);
          if (b.state !== 'rest') { phase = 'roll'; hold.take(); line.hide(); return; }
          // Close to the cup a mere touch is a tap-in.
          const e = hold.step(real, hypot(h.cup[0] - b.x, h.cup[1] - b.z) < 1.4 ? 0 : 0.1);
          s = hold.on ? strength(hold.t) : 0;
          if (e === 'tap') tip = g.hud.how(...HOW);
          if (e === 'up') { s = strength(hold.take()); phase = 'swing'; swing = I.late('Space'); fall = Golfer.fall(s); tip = ''; from = [b.x, b.z]; close = null; lipped = false; }
        } else if (phase === 'swing') {
          if ((swing += real) >= fall) { hit(b, h.a - P.yaw - PI / 2, s); count++; phase = 'roll'; acc = swing - fall; swing = fall; sound.putt(s, near()); line.hide(); }
        } else if (phase === 'roll') {
          swing += real; acc += dt;
          for (let k = 0; acc >= STEP; k++) { acc -= STEP; step(h, b, T + k * STEP * rate, heard); }
          const cx = h.cup[0] - b.x, cz = h.cup[1] - b.z, d = hypot(cx, cz), v = hypot(b.vx, b.vz);
          if (close) close.t += real;
          else if (b.state === 'roll' && d < 0.25 && v > 0.05 && v < 3 && b.vx * cx + b.vz * cz > 0 && hypot(h.cup[0] - from[0], h.cup[1] - from[1]) > 0.9) { close = { t: 0, x: b.vx / v, z: b.vz / v }; kit.cut(); }
          if (close && b.state !== 'in' && close.t > HUSH && d > 0.3) { close = null; kit.cut(); }
          if (b.state === 'in') finish(count, count === 1 ? 'Hole in one' : `In ${count}`);
          else if (b.state === 'lost') { if ((wait += real) > 0.9) { wait = 0; Object.assign(b, ball(...again(h, from, T))); if (!this.drops++) g.hud.say('Back to where it was. The stroke counts.'); settle(); } }
          else if (b.state === 'rest' || b.run > 26) { b.state = 'rest'; b.vx = b.vz = 0; settle(); }
        } else if (phase === 'end') {
          sunk = min(1, sunk + real * 4); swing += real;
          if ((wait += real) > 1.15 || (wait > 0.35 && I.hit('Space'))) { I.eat('Space'); show(); }
        }
        if (phase === 'card') { sunk = 1; swing += real; }

        // The golfer steps up to the ball, or stays where the last stroke was and watches.
        const X0 = you.x, Z0 = you.z;
        if (phase === 'aim' || phase === 'swing' || phase === 'look') {
          const [tx, tz] = stance(), dx = tx - you.x, dz = tz - you.z, d = hypot(dx, dz), m = hold.on || phase === 'swing' || d < 0.12 ? d : min(d, 3.4 * real);
          if (d > 1e-4) { you.x += (dx / d) * m; you.z += (dz / d) * m; }
        }
        const q = W.collision.resolve(you.x, you.z, base, base + 1.8, 0.16, 0.6);
        you.x = q.x; you.z = q.z;
        { const dx = you.x - X0, dz = you.z - Z0, d = hypot(dx, dz); you.v = d > 0.3 || hold.on || phase === 'swing' ? 0 : d / max(real, 1e-3); if (you.v > 1.2) you.yaw += turnTo(you.yaw, yawTo(0, 0, dx, dz)) * lag(14, real); }
        // On the ground, on a bridge that is only felt, and beside one on its edge rather than in the water.
        { const [u, w] = toLocal(h, you.x, you.z), f = max(W.floor(you.x, you.z, base + 1).y, base + (H(u, w) ?? -9), base + b.y - 0.3); foot = Math.abs(f - foot) > 0.7 ? f : foot + (f - foot) * lag(16, real); kit.feet(you.x, you.z, foot); }

        // The line on the felt: as far as the ball would roll if it were level.
        if ((phase === 'aim' && b.state === 'rest') || phase === 'swing') {
          const len = trace(h, b.x, b.z, h.a - P.yaw - PI / 2, max(0.035, s), this.way, T);
          line.lay(this.way, len, (x, z, o) => { const [X, Z] = toWorld(h, x, z); o[0] = X; o[1] = base + (H(x, z) ?? b.y) + 0.009; o[2] = Z; }, g.stage.camera.position);
        } else line.hide();
        const [bx, by, bz] = at(b.x, b.z, b.y + R - (over && b.state === 'in' ? sunk * 0.09 : 0));
        if (b.state === 'pipe' || (b.state === 'lost' && wait > 0.1) || (over && b.state === 'in' && sunk >= 1)) this.white.hide(); else { const C = g.stage.camera; this.white.put(bx, by, bz, max(R, hypot(bx - C.position.x, by - C.position.y, bz - C.position.z) * 0.0068 * Math.tan((C.fov * D) / 2))); }
        // The flag comes out when it is about to matter.
        pin = clamp(pin + (close || (phase === 'aim' && hypot(h.cup[0] - b.x, h.cup[1] - b.z) < 0.9) ? real : -real) * (close ? 9 : 4)); course.flag.get(h.id)?.(pin);
      },
      view: (dt, cam) => {
        const [x, y, z] = at(b.x, b.z, b.state === 'lost' ? 0 : b.y);
        if (close) { // down behind the cup, looking back at the ball and at whoever hit it
          const [cx, cy, cz] = at(h.cup[0], h.cup[1], H(h.cup[0], h.cup[1]) ?? 0), c = cos(h.a), n0 = sin(h.a), ux = close.x * c + close.z * n0, uz = -close.x * n0 + close.z * c, k = clamp(close.t / 1.4);
          cam.position.set(cx + ux * (0.62 + 0.1 * k) - uz * 0.16, cy + 0.17 + 0.05 * k, cz + uz * (0.62 + 0.1 * k) + ux * 0.16);
          const tx = mix(cx, x, b.state === 'in' ? 0 : 0.5), tz = mix(cz, z, b.state === 'in' ? 0 : 0.5), far = hypot(tx - cam.position.x, tz - cam.position.z);
          cam.rotation.set(Math.atan2(cy + 0.1 + 0.2 * k * (over ? 1 : 0) - cam.position.y, far), yawTo(cam.position.x, cam.position.z, tx, tz), 0);
          this.lens(52); return true;
        }
        this.lens(0);
        const d = high ? 4.6 : 2.35;
        dist += (d - dist) * lag(5, dt);
        kit.behind(dt, cam, [x, y, z], P.yaw, P.pitch, dist, 0.22, high ? 0.2 : 0.7, phase === 'roll' ? 9 : 6);
        // With a wall close behind the ball the camera looks down more, so that the ball stays in the picture.
        const C = cam.position, down = Math.atan2(C.y - y, hypot(C.x - x, C.z - z)), room = (cam.fov * PI) / 360 * 0.7;
        tilt += ((phase === 'roll' ? 0 : min(0, room - down - P.pitch)) - tilt) * lag(7, dt);
        cam.rotation.x = max(-1.45, P.pitch + tilt);
        if (phase === 'look') { flight(cam, gone / LOOK); kit.cut(); }
        return true;
      },
      pose: (dt) => {
        const A = g.avatar, C = g.stage.camera.position, [bx, by, bz] = at(b.x, b.z, b.y + R), f = you.yaw;
        // Out of the picture while the view moves past.
        A.root.visible = hypot(C.x - you.x, C.z - you.z) > 1.1;
        const aim = phase === 'aim' || phase === 'swing' || phase === 'look', seeYaw = yawTo(you.x, you.z, bx, bz), far = hypot(bx - you.x, bz - you.z);
        let what: Doing;
        if (you.v > 1.2) what = 'walk';
        else if (aim) { you.yaw = P.yaw - PI / 2; what = 'putt'; }
        else if (phase === 'roll' ? swing - fall < 1.25 : false) what = 'putt';
        else { what = phase === 'end' || phase === 'card' ? (over && swing > 0.3 ? mood : 'watch') : lipped && b.state === 'roll' ? 'no' : 'watch'; if (far > 0.5 && !close) you.yaw += turnTo(you.yaw, seeYaw) * lag(3.2, dt); }
        // Where the ball lies from here. The arms make up for a kerb, a slope or a mill that keeps the feet from their place.
        if (aim) { const dx = bx - you.x, dz = bz - you.z, y0 = you.yaw; golfer.ball[0] = -sin(y0) * dx - cos(y0) * dz; golfer.ball[1] = by - P.y; golfer.ball[2] = cos(y0) * dx - sin(y0) * dz; }
        golfer.look = [turnTo(f, seeYaw), clamp(Math.atan2(P.y + 1.55 - by, max(0.4, far)) * 0.6 - 0.05, 0, 0.6)];
        golfer.hard = s; golfer.t = phase === 'aim' || phase === 'look' ? null : swing - fall;
        back += ((phase === 'aim' && hold.on ? Golfer.rock(s) * min(1, hold.t / 0.12) : phase === 'swing' ? Golfer.rock(s) : 0) - back) * (phase === 'swing' ? 0 : lag(22, dt));
        golfer.back = back;
        golfer.show(dt, what, you.x, P.y, you.z, you.yaw, you.v);
      },
    };
    let dist = 2.35, tilt = 0, back = 0, pin = 0, foot = P.y;
    const settle = () => { if (count >= MOST - 1) { close = null; finish(MOST, `Picked up, ${MOST}`); return; } phase = 'aim'; hold.take(); s = 0; if (close) { close = null; kit.cut(); } if (looked < 0.6) { turning = true; yaw1 = P.yaw; } stepUp(); };
    GAP.value = 2.1;
    kit.start(a, () => { GAP.value = 0; this.playing = false; this.hand(false); line.hide(); this.white.hide(); course.flag.get(h.id)?.(0); card(g).close(); this.lens(0); });
  }
  /** Opening angle of the lens, or 0 for the one of the settings. */
  private lens(fov: number) { const { stage, settings } = this.g, z = fov ? fov - settings.fov : 0; if (stage.zoom !== z) { stage.zoom = z; stage.lens(); } }

  /** The way of the camera from the cup back to the tee, over whatever stands in between. Gives a function that moves the camera there: 0 at the cup, 1 at the player, whose view it was given. */
  private survey(_n: Nine, h: Hole, base: number) {
    const p = h.path, W = this.g.world, legs = p.slice(1).map((q, i) => hypot(q[0] - p[i][0], q[1] - p[i][1])), long = legs.reduce((a, b) => a + b, 0), K = 30;
    const on = (s: number): P2 => { let i = 0, q = s; while (i < legs.length - 1 && q > legs[i]) q -= legs[i++]; const f = q / legs[i]; return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]; };
    /** Round the corners. */
    const soft = (s: number): P2 => { let x = 0, z = 0; for (let k = -2; k <= 2; k++) { const q = on(s + k * 0.45); x += q[0]; z += q[1]; } return [x / 5, z / 5]; };
    const up = Array.from({ length: K }, (_, i) => { const [x, z] = soft((i / (K - 1)) * long - 1.3), [X, Z] = toWorld(h, x, z); let y = 0.95; while (y < 3.6 && (W.collision.blocked(X, Z, base + y - 0.35, base + y + 0.25) || W.collision.blocked(X + 0.4, Z, base + y - 0.35, base + y + 0.25) || W.collision.blocked(X - 0.4, Z, base + y - 0.35, base + y + 0.25))) y += 0.15; return y; });
    const top = up.map((_, i) => Math.max(...up.slice(max(0, i - 2), i + 3))), high = top.map((_, i) => { const q = top.slice(max(0, i - 3), i + 4); return q.reduce((a, b) => a + b, 0) / q.length; });
    const E = new THREE.Vector3(), Q = new THREE.Quaternion(), O = new THREE.Object3D(); O.rotation.order = 'YXZ';
    return (cam: THREE.PerspectiveCamera, k: number) => {
      const q = clamp((k - 0.1) / 0.84), e = 0.45 * q + 0.55 * ease(q), s = long * (1 - e), i = clamp((s / long) * (K - 1), 0, K - 1.001), y = mix(high[i | 0], high[(i | 0) + 1], i % 1), [x, z] = soft(s - 1.3), [tx, tz] = soft(min(long, s + 0.35)), [X, Z] = toWorld(h, x, z), [TX, TZ] = toWorld(h, tx, tz);
      E.set(X, base + y, Z); O.position.copy(E); O.rotation.set(Math.atan2((h.h(tx, tz, 0) ?? 0) + 0.1 - y, hypot(TX - X, TZ - Z)), yawTo(X, Z, TX, TZ), 0); O.updateMatrix(); Q.setFromEuler(O.rotation);
      // The last part of the way runs into the view behind the ball.
      const m = ease((k - 0.62) / 0.38);
      cam.position.lerp(E, 1 - m); cam.quaternion.slerp(Q, 1 - m);
    };
  }
}

const all = new WeakMap<Game, Rounds>();
/** The one that runs all the holes of the city. */
export const rounds = (g: Game, kit: Kit) => {
  let r = all.get(g);
  if (!r) { const n = (r = new Rounds(g, kit)); all.set(g, r); g.quests.add({ id: 'aces', name: 'A star on every sign', what: 'A hole in one puts a star on the sign of a mini golf hole.', count: () => (n.stars ? `${n.stars} of ${n.all} stars` : ''), xp: 300, x: HUT.x - 2.2, z: HUT.z }); }
  return r;
};

/** Nine holes behind the driving range on Diversey. */
export function minigolf(g: Game, kit: Kit) {
  clearCourse(g);
  const at = { x: HUT.x - 2.2, z: HUT.z, look: [HUT.x, HUT.z] as [number, number] };
  g.games.add({ id: 'minigolf', name: 'Mini golf', low: true, say: (n) => `nine holes in ${n}`, medals: [24, 20, 16], top: 12, ...at, spots: [{ name: 'Diversey', ...at }, { name: 'Flat Iron, third floor', x: -2245, z: 1087.5, look: [-2243.2, 1085.4] }, { name: 'Beach house, for the stars', x: 2148, z: 757, look: [2138, 721] }] });
  g.sites.add({ id: 'minigolf', x: MID.x, z: MID.z, r: 210, build: () => buildCourse(g, kit) });
  rounds(g, kit).add({ id: 'diversey', site: 'minigolf', holes: HOLES, x: MID.x, z: MID.z, near: 60, leave: 78, rack: { x: HUT.x - 1.7, z: HUT.z, r: 1.9 }, take: 'Nine holes, par 24. Play them in any order.', left: 'You left the putter at the hut.', name: 'Nine holes', counts: true });
}
