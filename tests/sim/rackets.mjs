// Model players for tennis and pickleball: they see the ball late, run, hold and let go with an error in time, the way people do.
// They use only the button and the stick of src/landmarks/courts/rally.ts, so what they reach here a person can reach in the game.
import { LOAD, PICKLE, Rally, skill, SWING, TENNIS } from '../../src/landmarks/courts/rally';

export { PICKLE, skill, TENNIS };
/** react: seconds until they run; sd: spread of the timing in seconds; bias: always that much late; aim: how often they pick a corner; load: how much of the swing they use.
 *  And for special people: soft: how often they play from below, drop: how many of those are drop shots; net: how often they come forward behind their own stroke, wise: only if it was a good one into a corner; sees: how often they notice that the other one is at the net (as often as they aim, if left out), over: how often they lob then. */
export const PEOPLE = {
  'first time': { react: 0.48, sd: 0.11, bias: 0.01, aim: 0, load: 0 },
  newcomer: { react: 0.42, sd: 0.085, bias: 0, aim: 0.25, load: 0.3 },
  ordinary: { react: 0.36, sd: 0.06, bias: 0, aim: 0.5, load: 0.6 },
  good: { react: 0.3, sd: 0.045, bias: 0, aim: 0.7, load: 0.8 },
  'very good': { react: 0.26, sd: 0.03, bias: 0, aim: 0.85, load: 1 },
};
export function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const median = (a, k = 0.5) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * k))];

/** Somebody with a stick and a button. `keys` gets what they do: { hold(on, soft), move(x, z) }. Call `act` once a frame. */
export class Hand {
  constructor(me, rnd) { this.me = me; this.rnd = rnd; this.seen = null; this.plan = null; this.down = false; this.serve = 0; }
  gauss() { return Math.sqrt(-2 * Math.log(1 - this.rnd() * 0.999999)) * Math.cos(6.283185 * this.rnd()); }
  /** Where to stand for the ball with the least hurry. */
  read(r) {
    const P = r.path, K = r.K, m = r.near, t1 = P.bounce(1), t2 = P.bounce(2), from = r.t + this.me.react * (0.85 + 0.3 * this.rnd()), must = r.mode === 'points' && r.n <= (K.id === 'pickle' ? 2 : 1);
    let best = null, score = 1e9;
    const q = { x: 0, y: 0, z: 0 }, look = (t, extra) => { P.at(t, q); if (q.x > -K.close - K.ahead || q.x < -K.L - r.back) return; for (const s of [1, -1]) { const x = q.x - K.ahead, z = q.z - s * K.beside, d = Math.max(0, Math.hypot(x - m.x, z - m.z) - 0.35), need = d / Math.max(0.05, t - from), c = need + Math.abs(q.y - 1) * 1.4 + (s < 0 ? 0.35 : 0) + extra; if (c < score) { score = c; best = { x, z, need }; } } };
    for (let t = Math.max(r.t + 0.3, t1 + 0.06); t < t2 - 0.03; t += 0.03) look(t, 0);
    if (!must && m.x > -K.L * 0.6) for (let t = r.t + 0.3; t < t1 - 0.02; t += 0.03) if (P.at(t).y > 0.4 && P.at(t).y < 1.8) look(t, 0.3);
    const high = must ? null : P.falls(K.top);
    if (high !== null) { P.at(high, q); const x = q.x - 0.32, z = q.z - 0.3; if (x > -K.L - 1 && x < -K.close) { const need = Math.max(0, Math.hypot(x - m.x, z - m.z) - 0.35) / Math.max(0.05, high - from); if (need < K.run * 0.9) best = { x, z, need }; } }
    if (!best) return null;
    const strain = Math.min(1, best.need / K.run), me = this.me, incoming = Math.hypot(P.legs[0].vx, P.legs[0].vz) / 26;
    best.from = from; best.err = me.bias + this.gauss() * me.sd * (1 + 0.5 * strain + 0.35 * Math.max(0, incoming - 0.6));
    best.hold = Math.max(0.08, Math.min(1, (0.1 + 0.5 * (1 - strain) + 0.1) / LOAD) * me.load * LOAD);
    const side = this.rnd() < me.aim ? (this.rnd() < 0.78 ? -Math.sign(r.far.z || this.rnd() - 0.5) : Math.sign(r.far.z || 1)) : 0;
    best.side = side; best.soft = !!me.soft && this.rnd() < me.soft; best.back = best.soft && this.rnd() < (me.drop ?? 0); best.tap = me.load === 0;
    // Somebody stands at the net over there: whoever sees it plays over him, or past him on the side where there is more room.
    if (me.load && r.mode === 'points' && Math.abs(r.far.x) < K.L * 0.62 && this.rnd() < (me.sees ?? me.aim)) { best.soft = this.rnd() < (me.over ?? 0.4); best.back = false; best.side = best.soft ? 0 : -Math.sign(r.far.z || this.rnd() - 0.5); }
    return best;
  }
  /** One frame. Gives [stick toward the net, stick to the right]. */
  act(r, press, release, dt) {
    const m = r.near, K = r.K;
    if (this.down && r.phase !== 'live' && r.phase !== 'toss') { this.down = false; release(); }
    if (r.phase === 'over' || r.phase === 'ready') {
      this.plan = null; this.near = false;
      if (r.phase === 'over' ? r.mode !== 'points' && r.t - r.since > 1 : (r.mode !== 'points' || r.server === 1) && r.t - r.since > 0.5 && !r.eager) { press(); release(); this.serve = r.mode === 'points' ? 1 : 0; }
      return [0, 0];
    }
    if (r.phase === 'toss') {
      if (r.mode === 'points' && r.server === 1 && this.serve) {
        if (this.serve === 1) { this.serve = 2; this.when = this.me.bias + this.gauss() * this.me.sd; this.to = this.rnd() < this.me.aim ? (this.rnd() < 0.5 ? 1 : -1) : 0; }
        const c = r.cue;
        if (c && this.serve === 2 && -c.left + dt / 2 >= this.when) { this.serve = 0; press(); release(); }
        return [0, this.to];
      }
      return [0, 0];
    }
    if (r.turn !== 1) {
      if (this.plan) { const s = m.stroke; this.near = this.rnd() < (this.me.net ?? 0) && (m.x > -K.L * 0.75 || !this.me.wise || (s?.q > 0.7 && s.load > 0.5 && Math.abs(s.aim?.[1] ?? 0) > K.side * 0.6)); } // forward behind this one?
      this.plan = null; const net = this.near || (this.me.net && m.x > -K.L * 0.6), [x, z] = net ? [-K.L * 0.27, (r.path?.at(r.path.bounce(1)).z ?? 0) * 0.35] : [-K.L - 0.5, 0], d = Math.hypot(x - m.x, z - m.z); const k = net ? 1 : 0.65; return d > 0.3 ? [((x - m.x) / d) * k, ((z - m.z) / d) * k] : [0, 0];
    }
    if (r.path !== this.seen) { this.seen = r.path; this.plan = this.read(r); this.done = false; if (this.me.wise && r.fate === 'out' && r.near.x > -K.L * 0.6 && this.rnd() < 0.6) this.plan = null; } // that one flies out: whoever stands at the net sees it more often than not
    const p = this.plan;
    if (!p || r.t < p.from) return [0, 0];
    const c = r.cue, dx = p.x - m.x, dz = p.z - m.z, d = Math.hypot(dx, dz);
    if (c && !this.done) {
      const go = -c.left + dt / 2;
      // Run first, then set the feet: with the racket back one is slow.
      if (!this.down && go >= p.err - p.hold && go < 0.3 && (d < 0.45 || go >= p.err - 0.09)) {
        this.down = true; press(p.soft);
        // Of a quick tap the nearer end counts, so people put its middle on the right moment.
        if (go > p.err - 0.13) p.err += 0.04;
      }
      if (this.down && go >= p.err) { this.down = false; this.done = true; const aim = p.tap ? [0, 0] : [p.back ? -1 : 0, p.side]; r.step(1e-6, ...aim); release(); return aim; }
      if (this.down && !p.tap) return [p.back ? -1 : 0, p.side || (d > 0.2 ? dz / d : 0)];
    }
    return d > 0.16 ? [dx / d, dz / d] : [0, 0];
  }
}
/** Play until the game is over (or, just hitting, until the rally is). */
export function play(r, hand, dt = 1 / 60, most = 1200) {
  const press = (soft) => r.press(soft), release = () => r.release();
  for (let t = 0; t < most; t += dt) { const [x, z] = hand.act(r, press, release, dt); r.step(dt, x, z); r.events.length = 0; if (r.mode === 'points' ? r.done : r.phase === 'over') return true; }
  return false;
}
/** One game to seven against somebody of strength s. */
export function match(who, s, seed, { K = TENNIS, dt, setup, foe } = {}) {
  const rnd = dice(seed), r = new Rally(rnd, 'points', K), h = new Hand(typeof who === 'string' ? PEOPLE[who] : who, rnd);
  r.skill = foe ?? skill(Math.min(1.5, s), K); setup?.(r); r.begin(seed & 1 ? 1 : -1);
  const ok = play(r, h, dt);
  return { r, ok, won: r.won === 1 };
}
/** Wins in a row, each one makes the next opponent stronger. */
export function row(who, seed, { first = 0.1, step = 0.12, ...o } = {}) { let n = 0; while (n < 25 && match(who, first + step * n, seed * 131 + n * 7 + 1, o).won) n++; return n; }
export function rally(who, seed, { K = TENNIS, dt } = {}) { const rnd = dice(seed), r = new Rally(rnd, 'hit', K), h = new Hand(typeof who === 'string' ? PEOPLE[who] : who, rnd); r.press(); r.release(); play(r, h, dt, 400); return r; }
/** Somebody at the keys of the real game: `s` is what boot.mjs gives, `T` the tennis of the place. Call `frame` before every frame of the game. */
export class Keys {
  constructor(s, who, rnd = Math.random) { this.s = s; this.hand = new Hand(typeof who === 'string' ? PEOPLE[who] : who, rnd); this.on = {}; }
  set(k, on) { if (!!this.on[k] !== on) { this.on[k] = on; this.s.input.set(k, on); } }
  frame(T, dt = 1 / 60) {
    const r = T.rally, still = Object.create(r, { step: { value: () => {} } }); // the model turns its stick with a tiny step of the rules; here the keys do that
    const [x, z] = this.hand.act(still, (soft) => this.set(soft ? 'KeyC' : 'Space', true), () => { this.set('Space', false); this.set('KeyC', false); }, dt);
    this.set('KeyW', x > 0.3); this.set('KeyS', x < -0.3); this.set('KeyD', z > 0.3); this.set('KeyA', z < -0.3);
  }
  clear() { for (const k of Object.keys(this.on)) this.set(k, false); }
}
export { Rally, SWING };
