import { audio } from '../../core/audio';
import { key, type Key } from '../../core/input';
import { blink } from '../../ui/blink';
import { card, judge } from '../../ui/card';
import type { Hoop } from './ball';
import type { Court } from './data';
import { chalk, CUE, type Hoops, type Round, type Yard } from './hoops';
import { motion } from './motion';
import { at, mix, row, take, type Row } from './moves';
import { ALL, CRATES, EACH, place, type Rack } from './rack';
import type { Kind, Shot } from './shots';
import { sound } from './sounds';

const { sin, cos, min, max, PI, hypot, floor, ceil } = Math, smooth = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SECONDS = 45;
/** Seconds: arm up after a shot, then down to the next ball and up with it; or over to the next crate. */
const STAY = 0.18, FETCH = 0.3, JOG = 1, TONE = 0.62;
/** Where the crate stands, seen from whoever shoots: ahead and to the right. */
const BESIDE = [0.22, 0.6];
const PLAY: Key[] = [key('Space', 'Space', 'Shoot'), key('KeyE', 'E', 'Stop'), key('KeyV', 'V', 'View')], OVER: Key[] = [key('Space', 'Space', 'Again'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View')];

const ABOUT = '25 balls, and the flag ball counts two';
/** Somebody who has an opinion about it. */
export interface Judge { name: string; crates: (points: number, best: number | undefined) => string }

/** Five crates of five balls in 45 seconds. The feet go from crate to crate by themselves. */
export class Crates implements Round {
  title = 'Five crates'; keys = PLAY; note = '';
  readonly free = false; readonly style: Kind = 'jump'; readonly shrink = 1; readonly aside = true;
  ready = false;
  phase: 'black' | 'tones' | 'hands' | 'fetch' | 'go' | 'over' | 'card' = 'black';
  /** Seconds in this phase, and on the clock. */
  t = 0; clock = SECONDS;
  /** Ball that is next, 0 to 24, and what came of the ones before. */
  n = 0; readonly got: number[] = new Array(ALL).fill(-1);
  points = 0;
  private off: (() => void) | null = null;
  private tone = 0; private ticks = 0; private count = new Map<Shot, number>();
  /** Seconds in which a second E ends the round. */
  private sure = 0;
  /** Never played before. */
  private fresh = false;
  private r1 = row(); private r2 = row(); private shut: (() => void) | null = null;

  /** `home` puts the crates back to where they stand when nobody plays, `who` says something at the end. */
  constructor(private H: Hoops, private y: Yard, readonly hoop: Hoop, readonly court: Court, private rack: Rack, private home: () => void, private who: Judge | null, private began: () => void, private ended: () => void) {}

  /** Set everything out behind a moment of black. */
  begin() {
    const { H } = this;
    this.phase = 'black'; this.ready = false; this.t = 0; this.clock = SECONDS; this.n = 0; this.points = 0; this.got.fill(-1); this.tone = 0; this.ticks = 0; this.sure = 0; this.keys = PLAY; this.title = 'Five crates'; this.note = ABOUT; this.fresh = !H.g.games.rounds('crates'); this.count.clear();
    card(H.g).close();
    this.off = blink(H.g, () => {
      this.off = null;
      const s = place(this.hoop, 0), y = this.y;
      this.began();
      this.rack.set(Array.from({ length: CRATES }, (_, i) => { const q = place(this.hoop, i), f = [-sin(q.yaw), -cos(q.yaw)], r = [cos(q.yaw), -sin(q.yaw)], x = q.x + f[0] * BESIDE[0] + r[0] * BESIDE[1], z = q.z + f[1] * BESIDE[0] + r[1] * BESIDE[1]; return { x, y: this.court.at(x, z), z, a: q.yaw + PI / 2 }; }));
      for (let i = 0; i < CRATES; i++) { const q = place(this.hoop, i, 6.55); y.cues.show(CUE.SPOT + i, q.x, this.court.at(q.x, q.z) + 0.02, q.z, 0.2, 0.75, i + 1, chalk(this.court, q.x, q.z), q.yaw); }
      H.move = null; H.ball = null; H.state = 'none'; H.forget();
      H.stand(s.x, s.z, s.yaw);
      this.hand();
      this.go('tones');
      sound.crate();
    });
  }
  private go(p: Crates['phase']) { this.phase = p; this.t = 0; }
  /** The next ball is in the hands. */
  private hand() { const { H, n } = this; H.city = n % EACH === EACH - 1; H.give(this.rack.take(n)); sound.crate(0.7); }

  tick(dt: number) {
    const { H, rack } = this, P = H.g.player, input = H.g.input;
    if (this.phase === 'black') { if (H.yard) H.carry(P.x, P.z, dt); return; }
    this.t += dt; this.sure -= dt;
    const crate = floor(min(ALL - 1, this.n) / EACH), was = floor(max(0, this.n - 1) / EACH), jog = this.phase === 'go' ? smooth(STAY, STAY + JOG, this.t) : 1;
    // Between two crates a little farther out, round the one that stands in the way.
    const q = place(this.hoop, this.phase === 'go' ? was + (crate - was) * jog : crate, 6 + (this.phase === 'go' ? 0.55 * sin(PI * jog) : 0)), to = place(this.hoop, this.phase === 'go' ? was + (crate - was) * smooth(0, 1, (this.t - STAY) / JOG) : crate);
    if (this.phase === 'go') P.yaw += turn(this.shown, to.yaw);
    this.shown = to.yaw;
    H.carry(q.x, q.z, dt);
    rack.step(dt, true);

    if (this.phase === 'tones') {
      if (this.t >= 0.35 + this.tone * TONE) { sound.count(this.tone === 2); this.tone++; }
      if (this.tone === 3) { this.go('hands'); this.ready = true; H.eager = input.held('Space'); }
    } else if (this.phase === 'fetch' || this.phase === 'go') {
      const T = this.phase === 'go' ? STAY + JOG : STAY;
      if (this.t >= T + FETCH) { this.go('hands'); this.hand(); this.ready = true; }
    }
    if (this.phase === 'over') {
      // A ball in the air still counts.
      if (this.t > 0.5 && (H.shots.every((s) => s.done || s.by) || this.t > 3)) this.end();
    } else if (this.phase === 'card') {
      if (this.t > 0.6 && input.hit('Space')) { input.eat('Space'); this.begin(); } else if (!card(H.g).on && this.t > 0.6) this.quit();
    } else if (this.phase !== 'tones') {
      const left = (this.clock -= dt);
      if (left < 5 && ceil(left) !== this.ticks && left > 0) { this.ticks = ceil(left); sound.tick(); }
      if (left <= 0 || (this.n >= ALL)) this.time(left <= 0);
    }
    const s = max(0, ceil(this.clock));
    rack.dial(max(0, this.clock) / SECONDS, this.phase === 'over' && this.t < 0.75 && this.clock <= 0 ? sin(this.t * 90) : 0);
    this.title = this.sure > 0 && this.phase !== 'card' ? H.g.hud.how('E again ends the round', 'Stop again ends the round') : 'Five crates';
    this.note = this.phase === 'card' ? `${this.points} of 30` : this.phase === 'tones' ? ABOUT : this.fresh && !this.n && this.phase === 'hands' && H.state === 'hands' ? H.g.hud.how('Hold Space, let go in the gold', 'Hold Shoot, let go in the gold') : `0:${String(s).padStart(2, '0')}, ${this.points} ${this.points === 1 ? 'point' : 'points'}`;
  }
  private shown = 0;
  /** The bell, or the last ball has gone. */
  private time(rang: boolean) {
    const { H } = this;
    this.ready = false;
    if (rang) sound.ring();
    if (H.move && H.move.out < 0) H.move = null;
    H.state = 'none'; H.ball = null; H.city = false;
    // Whatever is in the hands falls down.
    if (this.n < ALL) { const b = this.rack.balls[this.n], h = this.rack.home(this.n); if (hypot(b.x - h[0], b.y - h[1], b.z - h[2]) > 0.02) { this.rack.free(this.n); b.still = false; b.vx = b.vy = b.vz = 0; } }
    this.go('over');
  }
  private end() {
    const { H } = this, g = H.g, best = g.games.best('crates');
    this.go('card'); this.keys = OVER;
    const j = judge(g, 'crates', this.points);
    if (j.record && best !== undefined) sound.chord();
    card(g).show({ title: 'Five crates', big: `${this.points}`, unit: 'of 30', ...j, dots: Array.from({ length: CRATES }, (_, i) => this.got.slice(i * EACH, (i + 1) * EACH)), who: this.who?.name, says: this.who?.crates(this.points, best) });
  }

  thrown(s: Shot) {
    const { H, n } = this;
    this.count.set(s, n); this.got[n] = 0;
    this.rack.free(n); H.ball = null; H.state = 'none'; H.city = false;
    this.ready = false; this.n++;
    this.go(this.n % EACH === 0 && this.n < ALL ? 'go' : 'fetch');
  }
  over(s: Shot) {
    const i = this.count.get(s);
    if (i === undefined || !s.made) return;
    const two = i % EACH === EACH - 1;
    this.got[i] = two ? 2 : 1; this.points += two ? 2 : 1;
    this.H.tally = { t: 0, hoop: s.hoop, n: this.points, best: two };
  }

  /** Down to the crate and up again, on top of what the shot leaves the body doing. */
  body(r: Row): string | null {
    const { H, t } = this, m = H.move;
    if (this.phase === 'tones' || (this.phase === 'hands' && H.state === 'hands')) { take('hold', 0, r); return 'hold'; }
    if (this.phase === 'fetch' && m) {
      // Landing and bending down are one movement.
      motion(m, r); take('crate', min(0.42, 0.06 + max(0, t - 0.14) * (0.36 / (STAY + FETCH - 0.14))), this.r1);
      mix(r, this.r1, smooth(0.1, 0.25, t), r);
      this.lead(0.06 + max(0, t - 0.14) * (0.36 / (STAY + FETCH - 0.14)));
      return `shot${m.kind}`;
    }
    if (this.phase === 'go') {
      const u = t - STAY - JOG;
      if (t < 0.24 && m) { motion(m, r); return `shot${m.kind}`; }
      if (u > -0.06) { const c = 0.1 + max(0, u) * (0.32 / FETCH); take('crate', c, r); this.lead(c); return 'crate'; }
      H.move = null;
      return null;
    }
    if (this.phase === 'over' || this.phase === 'card') { if (m && m.out >= 0) return null; take('reach', 0, r); return 'wait'; }
    return null;
  }
  /** Bring the next ball out of its crate along with the hands. */
  private lead(c: number) {
    const { H, rack, n } = this;
    if (n >= ALL || rack.loose.has(n)) return;
    const k = smooth(0.13, 0.2, c), b = rack.balls[n], s = { x: H.g.player.x, y: H.g.player.y, z: H.g.player.z, yaw: H.face }, [u, v, w] = at.ball(take('crate', c, this.r2)), f = [-sin(s.yaw), -cos(s.yaw)], h = rack.home(n), x = s.x + f[0] * u - f[1] * w, z = s.z + f[1] * u + f[0] * w;
    b.x = h[0] + (x - h[0]) * k; b.y = h[1] + (s.y + v - h[1]) * k; b.z = h[2] + (z - h[2]) * k;
    rack.show(n);
  }

  /** The crates go back behind a moment of black as well. While the clock runs, E has to be pressed twice. */
  quit() {
    if (this.sure <= 0 && this.asks()) return;
    this.ready = false; this.shut ??= blink(this.H.g, () => { this.shut = null; this.H.leave(); });
  }
  asks() { if (this.phase !== 'hands' && this.phase !== 'fetch' && this.phase !== 'go') return false; this.sure = 2.6; audio.play('click'); return true; }
  stop() {
    this.off?.(); this.off = null; this.shut?.(); this.shut = null;
    card(this.H.g).close();
    this.H.city = false;
    for (let i = 0; i < CRATES; i++) this.y.cues.hide(CUE.SPOT + i);
    this.home(); this.ended();
  }
}
const turn = (from: number, to: number) => { const d = (to - from) % (PI * 2); return d > PI ? d - PI * 2 : d < -PI ? d + PI * 2 : d; };
