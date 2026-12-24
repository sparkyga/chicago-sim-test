// Somebody who plays beach volleyball with stick and button through the same calls as a person at the keyboard, with the eyes and hands of
// a first-timer up to somebody very good. Used by the suite and for finding the right strength of the others.
export const PLAYERS = {
  'first time': { react: 0.45, sd: 0.11, aim: 0.1 }, newcomer: { react: 0.4, sd: 0.085, aim: 0.3 }, ordinary: { react: 0.34, sd: 0.06, aim: 0.55 }, good: { react: 0.3, sd: 0.045, aim: 0.75 }, 'very good': { react: 0.25, sd: 0.03, aim: 0.9 },
};
/** Repeatable random numbers, and some with a bell curve. */
export const random = (seed) => { let a = seed >>> 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.gauss = () => Math.sqrt(-2 * Math.log(1 - f() * 0.999999)) * Math.cos(6.283185 * f()); return f; };

export class Bot {
  /** `lag`: how late the match hears of the button, half a picture on average. The game takes that out, so it is told here too. */
  constructor(m, who, rnd, lag = 0) { this.lag = lag; this.m = m; this.who = who; this.r = rnd; this.ball = null; this.let = null; this.seen = 0; this.aim = { x: 0, z: 0 }; }
  /** Before every step. */
  step() {
    const { m, who, r } = this, me = m.men[0], p = m.plan?.man === me ? m.plan : null, due = m.due, T = m.t, key = m.arc ?? m.phase;
    if (key !== this.ball) { // something new in the air
      this.ball = key; this.seen = T + who.react * (0.85 + 0.3 * r());
      this.let = null;
      const smart = r() < who.aim;
      this.aim = smart ? this.corner() : { x: r() * 2 - 1, z: (r() * 2 - 1) * 0.8 };
    }
    const pad = m.pad; pad.x = pad.z = 0;
    if (m.phase === 'ready' && m.serving === me) { if (!m.hold && T - m.since > 1.2) { m.press(this.lag); this.held = T; } return; }
    if (m.phase === 'toss' && m.serving === me) {
      if (this.let === null && due !== null) this.let = due + r.gauss() * who.sd;
      pad.x = 0.6 * this.aim.x; pad.z = this.aim.z;
      if (m.hold && this.let !== null && T >= this.let) m.let(false, this.lag);
      return;
    }
    if (T < this.seen) return;
    if (p && due !== null) {
      // Run to where the ball comes down, hold in time, let go when the rings meet, more or less.
      this.let ??= due + r.gauss() * who.sd * (p.kind === 'set' ? 0.8 : 1);
      const dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz), hit = p.kind === 'hit';
      if (hit) { if (!m.hold && due - T < 1.0 + 0.16) m.press(this.lag); } else if (!m.hold && (d < 0.8 || due - T < 0.35)) m.press(this.lag);
      if (m.hold && (hit || d < 1)) { pad.x = this.aim.x; pad.z = this.aim.z; if (p.kind === 'pass') pad.x = pad.z = 0; } else if (d > 0.25) { const k = Math.min(1, d * 2) / d; pad.x = dx * k; pad.z = dz * k; }
      if (m.hold && T >= this.let) m.let(false, this.lag);
      return;
    }
    if (m.hold) m.drop();
  }
  corner() {
    // The corner nobody covers, not the one they are waiting in.
    const w = this.m.waited, all = [[1, 1], [1, -1], [-1, 1], [-1, -1]].filter(([x, z]) => !w || w !== `${x > 0 ? 'deep' : 'short'} ${z > 0 ? 'right' : 'left'}`);
    const foes = this.m.mates(1), H = this.m.half, best = all.map(([x, z]) => { const d = x > 0 ? H - 0.9 : 3, open = Math.min(...foes.map((q) => Math.hypot(q.x - d, q.z - z * 3.2))); return [open + this.r() * 1.5, { x, z }]; }).sort((a, b) => b[0] - a[0])[0][1];
    return best;
  }
}

/** Plays pairs until one of them wins, each a step better. Gives how many were beaten, and why points ended. */
export function row(Match, who, seed, { foe = 0.05, step = 0.09, most = 30, dt = 1 / 60, half } = {}) {
  const r = random(seed), m = new Match(r, true, half, [0.5, 0.5, foe, foe]), bot = new Bot(m, who, r, dt / 2), why = {}, cross = [];
  let n = 0, time = 0;
  for (; n < most; n++) {
    m.setLevel(1, Math.min(1.25, foe + step * n)); m.start(r() < 0.5 ? 0 : 1);
    const t0 = m.t;
    while (m.phase !== 'over') { bot.step(); m.step(dt); for (const e of m.news.splice(0)) if (e.what === 'point') { const k = `${e.side ? 'they' : 'we'} ${e.why}`; why[k] = (why[k] ?? 0) + 1; cross.push(m.crossings); } if (m.t - t0 > 1200) throw new Error('a game without an end'); }
    time += m.t - t0;
    if (m.won !== 0) break;
  }
  return { n, why, cross, time: time / (n + 1) };
}

/** The same person at the real keys of the game: `V` is the module (landmarks/volley.ts), `input` what the player's fingers do. Call `step` before every frame. */
export class Hand {
  constructor(V, input, who, rnd) {
    const pad = (this.pad = { x: 0, z: 0 }), key = (this.key = 'Space');
    this.V = V; this.input = input;
    // What the bot asks and does goes through the keys, so that the game hears of it the way it does from anybody.
    this.see = new Proxy({}, { get: (_, k) => { const m = V.match; if (k === 'pad') return pad; if (k === 'press') return () => input.set(key, true); if (k === 'let') return () => input.set(key, false); if (k === 'drop') return () => input.set(key, false); if (k === 'hold') return input.held(key); const v = m[k]; return typeof v === 'function' ? v.bind(m) : v; } });
    this.bot = new Bot(this.see, who, rnd);
  }
  step() {
    const { V, input, pad } = this;
    if (!V.on || (V.mode !== 'game' && V.mode !== 'lesson')) { input.stick = [0, 0]; return; }
    this.bot.step();
    input.stick = V.cam.side ? [pad.x, -pad.z] : [pad.z, pad.x];
  }
}
