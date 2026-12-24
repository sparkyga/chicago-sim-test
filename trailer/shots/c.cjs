// Camera C: animals, and all the games. Every ball is hit, thrown and caught by the game itself; the shots only press the keys at the right moment.
const { way, hands } = require('../kit.cjs');

/** What the games share. It goes into the page with each shot. */
const play = {
  ...hands, way, settings: process.env.ROUGH ? { viewRadius: 430 } : {}, save: { xp: 1310, camera: { foot: 'third', ride: 'third' } },
  /** Everything the shot meets: a line for whoever films it (the rig prints what goes to the console as an error). */
  note(...a) { console.error(JSON.stringify(a)); },
  /** Play until `done()`, at most so long. */
  async till(done, each, most = 40) { for (let t = 0; t < most; t += 1 / 30) { if (done()) return t; each?.(t); await R.ready(this.near); sim.advance(1 / 30, 1 / 30); for (const k of R.up ?? []) sim.input.set(k, false); R.up = []; } throw new Error(`${this.id}: waited ${most} s for nothing`); },
  hold(k, on = true) { sim.input.set(k, on); },
  /** The camera, in front of a game's own: that one may have cut away everything near, and hidden the player. */
  see(from, to, fov) { const C = sim.stage.camera; if (C.near !== 0.1) { C.near = 0.1; C.updateProjectionMatrix(); } R.look(from, to, fov); if (!this.empty) sim.game.avatar.root.visible = true; },
  /** Stand here at once: the ground is loaded already. */
  stand(x, z, yaw) { const P = sim.player; P.x = x; P.z = z; P.y = sim.world.floor(x, z, P.y + 2).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.yaw = yaw; },
  /** The door to something a game keeps for itself: whoever runs `name` of this class next is `window[as]`. */
  catchIt(C, name, as) { const was = C.prototype[name]; C.prototype[name] = function (...a) { window[as] = this; return was.apply(this, a); }; },
  /** Let go of the ball of a camera's way: a point that runs after a moving thing without its small jumps. */
  soft(p, k = 0.25) { const q = (this.at_ ??= [...p]); for (let i = 0; i < 3; i++) q[i] += (p[i] - q[i]) * k; return q; },
};

/** At the plate in Wrigley Field: full seats, a pitch, the swing in time. `up` and `off` are how far under the ball and how early. */
const plate = {
  async derby(n = 1) {
    const { fromHome, YAW_OUT } = await import('/src/landmarks/wrigley/plan.ts'), { SWING } = await import('/src/landmarks/baseball/swing.ts');
    this.SWING = SWING; this.fromHome = fromHome;
    await R.go(...fromHome(-1.2, 1.5), YAW_OUT); await this.luck(60 + n);
    const B = (this.B = sim.stage.scene.children.find((c) => c.name === 'ballgame').userData.batting);
    B.rnd = B.plate.rnd = this.dice(n); B.start('derby'); await this.run(0.2); B.told = true; this.y0 = B.V.flat(B.V.d.x, B.V.d.z);
  },
  /** Metres toward centre, to the right, and up. */
  spot(f, r, h) { const [x, z] = this.fromHome(f, r); return [x, this.y0 + h, z]; },
  swing(up = 0.07, off = -0.01) { const Q = this.B.plate, q = Q.pitch; if (!q || Q.gone || Q.asked) return false; Q.free = true; Q.want.x = q.r; Q.want.y = q.y - up; const late = Q.t + 1 / 30 - (q.time - this.SWING + 0.03 + off); if (late < 0) return false; this.B.button.fake = late; R.tap('Space'); return true; },
  hitBall() { return this.B.flies.filter((f) => f.on).sort((a, b) => a.t - b.t)[0]; },
};
const OUT = { temp: 78, feels: 78, wind: 28, gust: 30, from: 195 }; // the wind blows out

module.exports = [
  { ...play, ...plate, id: '601-bat', date: '2026-06-20T18:30:00-05:00', weather: OUT,
    WAIT: 112, // pictures from the start of the round to the first one of the shot, so that the bat meets the ball at 2.0 s
    async setup() { await this.derby(); await this.run(this.WAIT / 30); },
    frame(t) { if (!this.hit && this.swing(0.07, -0.02)) this.hit = t; const f = this.hitBall(); if (f && !this.on) { this.on = t; this.note('ball flies at', t, 'swing', this.hit); } },
    camera(t) {
      // Close over the batter's shoulder, slowly nearer, and with the crack after the ball, until the camera flies behind it as in the next shot.
      const b = this.hitBall()?.ball, k = b ? R.ease((t - 2.05) / 2.1) : 0, [f, r, h, tf, tr, th] = this.way([[0, -3.0, -2.2, 1.12, 18.4, 1.9, 1.9], [2, -2.05, -1.85, 1.08, 18.4, 2.1, 1.8], [4.4, -1.8, -1.8, 1.08, 18.4, 2.0, 1.9]], t), a = this.spot(tf, tr, th), c = this.spot(f, r, h);
      if (!b) { this.see(c, a, 40); return; }
      const m = (p, q, e) => p.map((v, i) => v + (q[i] - v) * e), q = [b.x, b.y, b.z], up = R.ease((t - 2.0) / 0.7), l = Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]), near = m(c, q, Math.min(1, 12 / l));
      const over = m(c, [q[0] - 2.5, q[1] + 1.2, q[2] + 9], k ** 1.3); over[1] += 1.3 * R.ease((t - 2.05) / 0.45) * (1 - k); // over the batter's head
      this.see(over, m(m(a, near, up * 0.75), [q[0] + 2.5, q[1] - 3, q[2] - 12], k ** 1.6), 40 + 16 * k);
    } },

  { ...play, ...plate, id: '602-out', date: '2026-06-20T18:30:00-05:00', weather: OUT, 
    async setup() {
      await this.derby(); await this.till(() => this.hitBall(), () => this.swing(0.07, -0.02)); const F = (this.F = this.hitBall()); await this.till(() => F.t > 2.75); this.note(F.homer, F.street, F.far, F.x, F.z, F.down);
    },
    camera(t) {
      const b = this.F.ball, [x, y, z] = this.soft([b.x, b.y, b.z], t ? 0.75 : 1), [dx, dy, dz, ax, ay, az] = this.way([[0, -2.5, 1.2, 9, 2.5, -3, -12], [1.2, -3.2, 2.6, 7.5, 2, -5, -10], [2.4, -3.6, 3.6, 6, 1.5, -5.5, -9]], t);
      this.see([x + dx, y + dy, z + dz], [x + ax, y + ay, z + az], 56);
    } },

  { ...play, id: '603-glove', date: '2026-06-20T18:30:00-05:00', weather: OUT,
    /** Runs to where the ball comes down, late enough to arrive with it. */
    chase(lazy) {
      const { round: r, eye: E, place: q } = sim.game.hawk.peek(), g = r.grab?.spot; let to = r.phase === 'lull' ? q.start : (r.phase === 'air' || r.phase === 'loose') && g && r.T > 1.8 ? [g.x, g.z] : null; const on = [];
      if (to) { const dx = to[0] - r.me.x, dz = to[1] - r.me.z, d = Math.hypot(dx, dz), a = E.yaw + E.off, f = -dx * Math.sin(a) - dz * Math.cos(a), s = dx * Math.cos(a) - dz * Math.sin(a); if (d > 0.45 && !(lazy && r.phase === 'air' && r.left > d / 5.2 + 0.35)) { if (f > d * 0.38) on.push('KeyW'); if (f < -d * 0.38) on.push('KeyS'); if (s > d * 0.38) on.push('KeyD'); if (s < -d * 0.38) on.push('KeyA'); } }
      R.keys(...on);
    },
    async setup() {
      await R.go(-457.6, -3232.4, 0.2); await this.luck(63); await this.run(0.4); R.tap('KeyE'); await this.run(0.4); const H = sim.game.hawk, r = () => H.peek().round;
      // The two regulars want the same ball. Here they stop a few steps behind whoever plays, to the left and to the right.
      r().mates.forEach((m, i) => { const step = m.step.bind(m); m.step = (...a) => { const g = r().grab?.spot; if (g && m.goal && Math.hypot(m.goal[0] - g.x, m.goal[1] - g.z) < 3) m.goal = [g.x + (i ? 2.7 : -3.1), g.z - 3.6]; step(...a); }; });
      // A ball that comes down in the open, where no car stands around the lens and no tree over the catch. A new round if there was none.
      const good = (g) => g.x > -471 && g.x < -461 && g.z > -3246 && g.z < -3225 && r().block.cars.every((c) => Math.hypot(c.x - g.x, c.z - g.z - 1.5) > 4.6);
      await this.till(() => { const q = r(), g = q.grab?.spot; if (g && this.seen !== q.n) { this.seen = q.n; this.note(q.n, g.x, g.z, good(g)); } return q.phase === 'air' && g && good(g) && q.left <= 1.0 + 1 / 60; }, (t) => { this.chase(true); if (r().phase === 'over' && Math.floor(t * 30) % 45 === 0) R.tap('Space'); }, 260);
      this.spot = { ...r().grab.spot }; this.note(r().n, r().left, this.spot, r().me.x, r().me.z);
    },
    frame(t) { this.chase(true); const r = sim.game.hawk.peek().round; if (r.phase !== 'air' && !this.got) { this.got = t; this.note('in the glove', t, r.phase); } },
    camera(t) { const g = this.spot, y = sim.player.y, [x, h, z, tx, th, tz] = this.way([[0, -1.3, 0.75, 3.2, 0.1, 1.9, -1], [1, -1.0, 0.9, 2.5, 0.1, 1.95, -1], [2.4, -0.5, 1.15, 2.1, 0.05, 1.6, -1]], t); this.see([g.x + x, y + h, g.z + z], [g.x + tx, y + th, g.z + tz], 58); } },

  { ...play, id: '604-strike', date: '2026-06-20T17:20:00-05:00',
    async setup() {
      const P = await import('/src/landmarks/strikeout/places.ts'), y = P.YARDS.find((q) => q.id === 'mayer'), F = (this.F = new P.Frame(y));
      await R.go(F.x(13.7, 0.4), F.z(13.7, 0.4), F.yaw(-1, 0)); await this.luck(64); await this.run(0.4); R.tap('KeyE'); await this.run(0.3);
      const D = () => sim.game.strikeout.peek().duel; this.D = D; this.y = sim.world.surface(F.x(1, 0), F.z(1, 0)).y;
      const was = D().say; D().say = (e) => { if (R.f) this.note(e, R.f / 30); was(e); };
      await this.till(() => D().phase === 'set' && D().t > 0.3); await this.till(() => D().phase === 'wind' && D().t >= 0.46, () => this.hold('Space'));
    },
    frame(t) { const d = this.D(); if (d.pitch && !this.calm) { this.calm = true; d.pitch.go = false; d.pitch.hit = null; } /* this one lets it go by */ this.hold('Space', d.phase === 'set' ? true : d.phase === 'wind' && d.t < 0.94); },
    camera(t) { const F = this.F, p = (u, v, h) => [F.x(u, v), this.y + h, F.z(u, v)], [u, v, h] = this.way([[0, 18.4, 1.75, 1.3], [1, 17.8, 1.6, 1.33], [1.9, 17.3, 1.5, 1.36]], t); this.see(p(u, v, h), p(0, 0.45, 1.3), 25); } },

  { ...play, id: '606-hoops', date: '2026-06-20T18:00:00-05:00',
    async setup() {
      await R.go(951.4, 1959.2, 0); await this.luck(66); await this.run(0.4);
      const root = [...sim.game.sites.live].find(([k]) => k === 'courts:33')[1].root, part = (k) => root.children.find((m) => m.userData[k])?.userData[k], Y = part('yard'), H = (this.H = part('hoops')), b = Y.balls[0], P = sim.player;
      this.stand(b.x - 0.8, b.z, 0); await this.run(0.3); R.tap('KeyE'); await this.run(1.6);
      const { RIM } = await import('/src/landmarks/courts/ball.ts'); const L = part('corner').court, hoops = b.hoops ?? H.ball?.hoops ?? []; this.note(sim.game.act?.title, H.state, hoops.map((h) => [h.x, h.y, h.z, h.dx, h.dz]), L.world(0, 0), RIM);
      const h = (this.h = hoops[0]), d = 4.3, x = h.x + h.dx * d - h.dz * 1.2, z = h.z + h.dz * d + h.dx * 1.2; this.stand(x, z, Math.atan2(-(h.x - x), -(h.z - z))); await this.run(0.6);
      await this.till(() => this.gone, () => this.shoot()); await this.run(0.1, () => this.shoot());
    },
    shoot() { const H = this.H; if (H.state === 'load' && H.move.t > H.move.rise - 0.02) this.gone = true; this.hold('Space', !this.gone); },
    frame(t) { this.shoot(); const b = this.H.ball; if (b?.made && !this.made) { this.made = t; this.note('through', t); } },
    camera(t) { const h = this.h, r = [-h.dz, h.dx], k = [[0, -2.0, 1.7, -2.25], [1.9, -1.7, 1.45, -2.35]], [u, v, y] = this.way(k, t); this.see([h.x + h.dx * u + r[0] * v, h.y + y, h.z + h.dz * u + r[1] * v], [h.x + h.dx * 2.2, h.y - 0.9, h.z + h.dz * 2.2], 64); } },

  { ...play, id: '607-tennis', date: '2026-06-20T18:05:00-05:00',
    async setup() {
      const { Keys } = await import('/tests/sim/rackets.mjs');
      await R.go(568, -3370.7, 0); await this.luck(67); let T, Y; for (const m of sim.game.sites.live.get('courts:29').root.children) if (m.userData.tennis) { T = m.userData.tennis; Y = m.userData.court; }
      this.T = T; T.start(Y, Y.courts[0], 'hit'); await this.run(0.4); this.key = new Keys({ input: sim.input }, 'very good', this.dice(4));
      await this.till(() => T.rally.phase === 'live' && T.rally.n >= 2, () => this.key.frame(T, 1 / 30)); await this.run(1.0, () => this.key.frame(T, 1 / 30)); /* their ball is on its way back */ this.F = T.frame; this.note(T.rally.phase, T.rally.n);
    },
    frame(t) { this.key.frame(this.T, 1 / 30); const n = this.T.rally.n; if (n !== this.n) { this.n = n; this.note('stroke', n, t); } },
    camera(t) { const F = this.F, y = sim.player.y, w = (u, v, h) => { const [x, z] = F.world(u, v); return [x, y + h, z]; }, [u, v, h] = this.way([[0, -15.6, 3.3, 0.8], [1.9, -14.6, 2.7, 0.9]], t); this.see(w(u, v, h), w(-6, -2.2, 1.25), 46); } },

  { ...play, id: '608-volley', date: '2026-06-20T18:10:00-05:00',
    async setup() {
      const M = await import('/src/landmarks/volley.ts'), { Hand, PLAYERS, random } = await import('/tests/sim/volleybot.mjs'); this.catchIt(M.Volley, 'start', 'VV');
      sim.store.data.counts['volley:taught'] = 1; await R.go(2240, 703 + 5.5, 0); await this.luck(68); await this.run(0.6); this.note(sim.game.prompts.current?.label);
      R.tap('KeyE'); await this.run(0.3); const V = window.VV, h = (this.hand = new Hand(V, sim.input, PLAYERS['very good'], random(5))); this.V = V;
      await this.till(() => { const m = V.match, p = m.plan; return V.mode === 'game' && p?.kind === 'hit' && p.man === m.men[0] && m.due !== null && m.due - m.t <= 0.92; }, () => h.step(), 120); this.note(V.mode, V.match.due - V.match.t);
    },
    frame(t) { this.hand.step(); },
    camera(t) { const V = this.V, m = V.match, f = V.on.f, me = m.men[0], [x, z] = f.world(-0.2, 0), s = (this.s ??= me.z > 0 ? 1 : -1), a = f.world(-3.6 + 0.3 * t, me.z * 0.2 + s * 4.6), b = f.world(-0.8, s * 0.6); this.see([a[0], f.y0 + 0.35, a[1]], [b[0], f.y0 + 2.1, b[1]], 60); } },

  { ...play, id: '609-bags', date: '2026-06-20T19:45:00-05:00',
    async setup() {
      const L = await import('/src/landmarks/lawn/lanes.ts'), l = (this.l = L.LANES.find((q) => q.id === 'oak')); this.L = L; this.peek = () => sim.game.act?.peek?.();
      const [x, z] = L.at(l, -5.6, 1.4); await R.go(x, z, 0); await this.luck(69); await this.run(0.4); this.note(sim.game.prompts.current?.label); R.tap('KeyE'); await this.run(0.2); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); R.tap('Digit1'); await this.run(0.4);
      await this.till(() => this.peek()?.phase === 'aim'); this.y = sim.player.y; this.note(this.peek().aim, sim.player.x, sim.player.z, L.into(l, sim.player.x, sim.player.z));
      sim.player.yaw -= (0.0 - this.peek().aim) / 1.43; await this.run(1 / 30); await this.throwIt(); await this.run(this.PRE);
    },
    HOLD: 55, PRE: 0.4, // sixtieths of a second that the button is down, so that the bag slides into the hole; and how long it is on its way before the shot begins
    async throwIt() { this.hold('Space'); for (let i = 0; i < this.HOLD; i++) sim.advance(1 / 60, 1 / 60); this.hold('Space', false); },
    frame(t) { const b = this.peek().thrown.at(-1); if (b && b.at !== this.was) { this.was = b.at; this.note(t, b); } },
    camera(t) { const { L, l } = this, h = L.HALF, p = (u, w, y) => { const [x, z] = L.at(l, u, w); return [x, this.y + y, z]; }, [u, w, y] = this.way([[0, h + 2.35, 0.7, 0.95], [1.9, h + 2.05, 0.45, 0.85]], t); this.see(p(u, w, y), p(h - 1.2, 0.02, 0.24), 54); } },

  { ...play, id: '610-stones', date: '2026-06-20T19:25:00-05:00',
    async setup() {
      const L = await import('/src/landmarks/lawn/piles.ts'), q = (this.q = L.PILES.find((p) => p.id === 'south')), [x, z] = L.heap(q); this.peek = () => sim.game.act?.peek?.();
      await R.go(q.from?.[0] ?? q.x, q.from?.[1] ?? q.z, q.a - Math.PI / 2); await this.luck(70); this.stand(x + (q.x - x) * 0.4, z + (q.z - z) * 0.4, q.a - Math.PI / 2); await this.run(0.5); this.note(sim.game.prompts.current?.label); R.tap('KeyE'); await this.run(0.4);
      await this.till(() => this.peek()?.phase === 'aim'); await this.till(() => this.peek().lean <= 0.385, () => this.hold('KeyS')); this.hold('KeyS', false); sim.player.yaw -= 0.06; // past the ducks
      this.hold('Space'); await this.run(0.88 * 0.9); this.hold('Space', false); await this.run(0.2); R.tap('Space'); await this.till(() => this.peek().phase === 'fly', null, 3); await this.till(() => this.peek().hops >= 2, null, 6); this.y = this.peek().shore?.y ?? sim.player.y; this.yaw = sim.player.yaw; this.note(this.peek());
    },
    frame(t) { const q = this.peek(); if (q.hops !== this.hops) { this.hops = q.hops; this.note('hop', q.hops, t, q.x); } },
    camera(t) {
      const q = this.peek(), P = sim.player, f = [-Math.sin(this.yaw), -Math.cos(this.yaw)], r = [-f[1], f[0]], [d] = (this.d_ = [(this.d_?.[0] ?? q.x) + (q.x - (this.d_?.[0] ?? q.x)) * 0.35]), p = (a, b, h) => [P.x + f[0] * a + r[0] * b, this.y + h, P.z + f[1] * a + r[1] * b];
      this.see(p(d - 2.3 - 0.5 * t, 0.95, 0.36), p(d + 3, 0, 0.12), 50);
    } },

  { ...play, id: '613-putt', date: '2026-06-20T19:20:00-05:00',
    async setup() {
      const at = (n) => import(`/src/landmarks/lawn/${n}.ts`), [putt, course, greens, golfer] = [await at('putt'), await at('course'), await at('greens'), await at('golfer')], h = course.HOLES[0], P = sim.player; this.peek = () => sim.game.act?.peek?.();
      await R.go(1239, -1537, 0); await this.luck(73); const golf = [h.x, h.z]; this.stand(golf[0], golf[1], 0); await this.run(0.4); this.note(sim.game.prompts.current?.label); R.tap('KeyE'); await this.run(0.4); if (!this.peek()) { this.note(sim.game.prompts.current?.label); R.tap('KeyE'); await this.run(0.4); }
      await this.till(() => this.peek()?.phase === 'aim', (t) => { if (this.peek()?.phase === 'look' && t > 0.5) R.tap('Space'); }, 12);
      // Every stroke tried on the real green beforehand; the one that drops, and not too fast.
      const q = this.peek(), { to } = course.ahead(h, q.x, q.z), d0 = Math.atan2(to[1] - q.z, to[0] - q.x), now = greens.course.clock[h.id], tries = []; let best = null;
      for (let f = 30; f <= 80; f += 2) for (let i = 0; i < 41; i++) { const s = f / 81, dir = d0 + (i / 20 - 1) * 0.12, c = { ...putt.ball(q.x, q.z), y: q.y }; putt.hit(c, dir, s); putt.play(h, c, now + f / 60 + golfer.Golfer.fall(s)); tries.push([f, i, dir, c.state === 'in']); }
      const hits = (f, i) => tries.filter((k) => k[3] && Math.abs(k[0] - f) <= 2 && Math.abs(k[1] - i) <= 2).length; for (const [f, i, dir, ok] of tries) if (ok) { const v = -hits(f, i); if (!best || v < best[0]) best = [v, dir, f]; }
      this.note(best, h.name); P.yaw = h.a - best[1] - Math.PI / 2; this.hold('Space'); await this.run((best[2] - 0.5) / 60 - 1e-3); this.hold('Space', false);
      await this.till(() => this.peek().state === 'roll' || Math.hypot(this.peek().x - q.x, this.peek().z - q.z) > 0.02, null, 3); this.ball = sim.stage.scene.children.find((o) => o.name === 'lawn-ball'); const b = this.ball.position; this.v = [-Math.sin(P.yaw), -Math.cos(P.yaw)];
      const left = () => course.ahead(h, this.peek().x, this.peek().z).left; let tick = 0; await this.till(() => { if (tick++ % 12 === 0) this.note(left(), this.peek().state); return left() < this.LEFT; }, () => this.lens(), 9); this.note(left());
    },
    LEFT: 1.9, // metres to the cup when the shot begins: the ball drops at 1.4 s
    frame(t) { const s = this.peek().state; if (s !== this.was) { this.was = s; this.note(s, t); } },
    /** Behind the ball, turning with it. */
    lens() { const b = this.ball.position, v = this.v; if (this.old) { const dx = b.x - this.old[0], dz = b.z - this.old[1], l = Math.hypot(dx, dz); if (l > 0.004) { v[0] += (dx / l - v[0]) * 0.2; v[1] += (dz / l - v[1]) * 0.2; } } this.old = [b.x, b.z]; return this.soft([b.x, b.y, b.z], 0.5); },
    camera(t) { const p = this.lens(), l = Math.hypot(...this.v) || 1, f = [this.v[0] / l, this.v[1] / l], d = 0.75 - 0.12 * t; this.see([p[0] - f[0] * d - f[1] * 0.16, p[1] + 0.13 + 0.05 * t, p[2] - f[1] * d + f[0] * 0.16], [p[0] + f[0] * 0.8, p[1] + 0.03, p[2] + f[1] * 0.8], 46); } },

  // At the height of a dog: one on its leash trots through Lincoln Park toward the lens and past.
  { ...play, id: '505-dogs', date: '2026-06-20T17:50:00-05:00', empty: true,
    async setup() {
      await R.go(1500, 420, 0); await this.luck(55); const A = sim.game.animals, P = sim.player, ok = (d) => { const v = Math.hypot(d.vx, d.vz), x = d.c.p[0] - P.x, z = d.c.p[2] - P.z; return !d.post && v > 0.6 && d.mind !== 'sniff' && Math.hypot(x, z) < 140; }; let tick = 0;
      await this.till(() => { if (tick++ % 300 === 0) this.note(A.dogs.all.map((d) => [d.kind, +Math.hypot(d.vx, d.vz).toFixed(2), d.mind, Math.round(d.c.p[0]), Math.round(d.c.p[2])]), sim.game.street.walkers.all.length); this.d = A.dogs.all.find(ok); return this.d; }, null, 70); let d = this.d, l = Math.hypot(d.vx, d.vz), f = [d.vx / l, d.vz / l]; this.stand(d.c.p[0] + f[0] * 11, d.c.p[2] + f[1] * 11, 0); /* dogs are only drawn near the player, who stands behind the lens */ await this.run(0.6); l = Math.hypot(d.vx, d.vz); f = this.f = [d.vx / l, d.vz / l]; this.p = [...d.c.p.slice(0, 3)]; this.v = l; this.note(d.kind, this.p, f, l, A.dogs.all.length);
    },
    camera(t) { const [x, y, z] = this.p, f = this.f, r = [-f[1], f[0]], d = this.d.c.p, a = this.v * 1.5 + 0.75, p = (u, v, h) => [x + f[0] * u + r[0] * v, sim.world.surface(x + f[0] * u, z + f[1] * u).y + h, z + f[1] * u + r[1] * v], q = this.soft([d[0], d[1], d[2]], 0.3); this.see(p(a, 0.62 - 0.12 * t, 0.34), [q[0], q[1] + 0.42, q[2]], 50); } },

  // The plaza beside the ballpark. The lens lies on the ground behind the flock, and somebody runs into it.
  { ...play, id: '506-pigeons', date: '2026-06-20T18:00:00-05:00',
    async setup() {
      const X = -573, Z = -3134, W = sim.world, A = sim.game.animals; await R.go(X + 14, Z, 0); await this.luck(56); await this.run(3);
      const flocks = A.bands.filter((b) => b.kind === 'pigeon').map((b) => b.seen().map((q) => [q.p[0], q.p[1], q.p[2]])).filter((l) => l.length > 3).map((l) => ({ n: l.length, x: l.reduce((a, q) => a + q[0], 0) / l.length, y: l[0][1], z: l.reduce((a, q) => a + q[2], 0) / l.length, l }));
      const q = (this.q = flocks.sort((a, b) => Math.hypot(a.x - X, a.z - Z) - Math.hypot(b.x - X, b.z - Z))[0]); this.note(flocks.map((f) => [f.n, f.x, f.y, f.z]));
      // From where nothing stands between the runner and the lens, and as little as possible behind the runner.
      const free = (x, z) => { const y = W.surface(x, z).y, k = W.collision.resolve(x, z, y, y + 1.8, 0.35, 0.55); return Math.hypot(k.x - x, k.z - z) < 0.02 && Math.abs(y - W.surface(q.x, q.z).y) < 0.6; }; let best = [-1, 0];
      for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, f = [-Math.sin(a), -Math.cos(a)]; let n = 0; for (let u = 4; u > -40; u -= 0.5) { if (!free(q.x + f[0] * u, q.z + f[1] * u)) break; n++; } if (n > best[0]) best = [n, a]; } this.note(best);
      // Four more flocks of the same birds on the plaza, one behind the other: they go up in a wave as the runner comes. The lens lies in the last one.
      const { Flock } = await import('/src/landmarks/animals/flock.ts'), { HARD } = await import('/src/landmarks/animals/land.ts'), a = (this.a = best[1]), f = [-Math.sin(a), -Math.cos(a)], rnd = this.dice(5), on = new Set([...HARD, 11, 12, 20, 22]), at = (u, v) => [q.x + f[0] * u - f[1] * v, q.z + f[1] * u + f[0] * v];
      for (const [u, v, n] of [[-5, 0.4, 11], [-2.6, -1.2, 11], [-0.8, 1.3, 11], [0.9, -0.2, 10]]) { const [X1, Z1] = at(u, v), l = A.land.patch(X1, Z1, 2.6, n + 6, 0.34, on, rnd); if (l.length > 3) A.bands.push(new Flock('pigeon', A.land, l, n, rnd)); this.note('flock', u, l.length); }
      const [x, z] = at(-17, 0); this.stand(x, z, a); this.y = W.surface(q.x, q.z).y; await this.run(0.4, () => this.stand(x, z, a)); R.keys('KeyW', 'ShiftLeft'); await this.run(0.67, () => this.aim(a, 0)); // the first ones go up at 0.3 s, and the runner is at the lens on the cut
    },
    frame(t) { R.keys('KeyW', 'ShiftLeft'); this.aim(this.a, 0); },
    camera(t) { const q = this.q, a = this.a, f = [-Math.sin(a), -Math.cos(a)], r = [-f[1], f[0]], p = (u, v, h) => [q.x + f[0] * u + r[0] * v, this.y + h, q.z + f[1] * u + r[1] * v]; this.see(p(2.6 + 0.3 * t, 0.35, 0.3 + 0.1 * t), p(-3, 0, 0.7 + 3.0 * R.ease((t - 0.45) / 1.0)), 66); } },

  // The giraffes, not the lions: those were in the first film.
  { ...play, id: '507-lions', date: '2026-06-20T18:10:00-05:00', empty: true,
    async setup() {
      await R.go(1328, -380, 0); await this.luck(57); await this.run(1.5); const Z = (this.Z = sim.game.zoo), A = Z.zones.get('africa').animals; this.note(A.map(({ kind, a }) => [kind, +a.x.toFixed(1), +a.y.toFixed(1), +a.z.toFixed(1), +a.beast.a.toFixed(2), a.act]));
      const all = A.filter((q) => q.kind === 'giraffe' && !q.a.away).map((q) => q.a), l = (this.l = all.find((a) => a.act !== 'browse') ?? all[0]);
      Object.assign(l.beast, { x: 1351.7, y: 5.9, z: -402, a: 3.94 }); l.goal = null; await this.run(0.2); /* in the open part of its yard, whoever stood where */ l.greet(Z.env); await this.run(0.1); this.w = l.beast.a; this.q = [l.x, l.y, l.z];
    },
    camera(t) { const [x, y, z] = this.q, w = this.w, f = [Math.cos(w), -Math.sin(w)], r = [-f[1], f[0]], p = (u, v, h) => [x + f[0] * u + r[0] * v, y + h, z + f[1] * u + r[1] * v]; this.see(p(4.7 - 0.2 * t, 2.5 - 0.6 * t, 1.9), p(1.1, 0.1, 2.6), 52); } },

  { ...play, id: '508-pond', date: '2026-06-20T18:15:00-05:00',
    async setup() { await R.go(1350, -45, 0); await this.luck(58); await this.run(1.5); const Z = sim.game.zoo; this.L = Z.zones.get('water').animals.filter((q) => q.kind === 'flamingo').map((q) => q.a); this.Z = Z; this.note(this.L.map((a) => [+a.x.toFixed(1), +a.z.toFixed(1), a.act])); const n = this.L.length, mid = [this.L.reduce((q, a) => q + a.x, 0) / n, 0, this.L.reduce((q, a) => q + a.z, 0) / n], l = this.L.reduce((a, b) => (b.x < a.x ? b : a)); 
      // The others of the flock come and stand beside it along the shore.
      const G2 = (u, v) => [l.x + 0.41 * v + 0.91 * u, l.z - 0.91 * v + 0.41 * u]; [[0.7, 1.15], [0.2, -1.2], [1.1, -2.1], [0.6, 2.3], [1.4, 0.35], [0.5, -3.2], [1.2, 3.4], [1.7, 1.6], [1.8, -1.0]].forEach(([u, v], i) => { const a = this.L.filter((q) => q !== l)[i]; if (!a) return; const [x, z] = G2(u, v); Object.assign(a.beast, { x, z, y: l.y, a: l.beast.a + ((i * 37) % 11) / 5 - 1 }); a.goal = null; }); await this.run(0.3);
      this.c = [l.x, l.y, l.z]; this.to = [l.x + (mid[0] - l.x) * 0.35, l.y, l.z + (mid[2] - l.z) * 0.35]; },
    frame(t) { if (t > 0.3 && !this.up) { this.up = true; this.L.forEach((a) => a.greet(this.Z.env, true)); } },
    empty: true, camera(t) { /* Over the water, close to the one that stands farthest out, the others behind. */ const [x, y, z] = this.c, [a, , c] = this.to; this.see([x - 3.3 + 0.35 * t, y + 0.55, z - 1.5 + 0.5 * t], [a, y + 0.95, c], 50); } },

  { ...play, id: '605-softball', date: '2026-06-20T17:30:00-05:00',
    async setup() {
      const [plan, plate, sw] = [await import('/src/landmarks/fields/plan.ts'), await import('/src/landmarks/baseball/plate.ts'), await import('/src/landmarks/baseball/swing.ts')], p = plan.FIELDS.find((q) => q.id === 'south'), d = (this.d = plan.diamond(p, sim.world)), [x, z] = plate.ahead(d, -1.3, 1.4); this.SW = sw.SWING; this.ahead = (f, r) => plate.ahead(d, f, r);
      await R.go(x, z, -d.aim); await this.luck(65); await this.run(0.6); this.note(sim.game.prompts.current?.label); R.tap('KeyE'); await this.run(0.2); this.S = () => sim.stage.scene.children.find((c) => c.name === 'softball').userData.softball; const S = this.S(); S.rnd = S.plate.rnd = this.dice(3); this.y = sim.player.y;
      await this.till(() => { const q = S.plate.pitch; return q && !S.plate.gone && !S.plate.asked && q.time - S.plate.t < 0.45; }); this.note(S.phase, S.base ?? d.base);
    },
    frame(t) { const S = this.S(), P = S.plate, q = P.pitch; if (q && !P.gone && !P.asked && !this.hit) { P.free = true; P.want.x = q.r; P.want.y = q.y + 0.04; const late = P.t + 1 / 30 - (q.time - this.SW + 0.03); if (late >= 0) { S.button.fake = late; R.tap('Space'); this.hit = true; this.note('swing', t); } } },
    camera(t) { const p = (f, r, h) => { const [x, z] = this.ahead(f, r); return [x, sim.world.surface(x, z).y + h, z]; }, b = this.S().ball, a = p(6, -1.4, 1.5 + 0.2 * t), k = R.ease((t - 0.55) / 0.9), c = p(-2.7 + 0.35 * t, 2.0 - 0.25 * t, 0.5 + 0.1 * t), q = b && this.hit ? [b.x, b.y, b.z] : a, l = Math.max(1, Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) / 9); this.see(c, a.map((v, i) => v + (c[i] + (q[i] - c[i]) / l - v) * 0.45 * k), 54); } },

  { ...play, id: '611-fish', date: '2026-06-20T19:15:00-05:00',
    async setup() {
      const F = (this.Fi = sim.game.fishing), d = sim.store.data, P = sim.player, K = await import('/src/landmarks/fishing/kinds.ts'), set = (k, on) => sim.input.set(k, on), x = 2441, z = 578, yaw = -1.3; // over the lake, with the city on the right hand
      Object.assign(d.fish, { view: 'third', rod: 'spin', casts: 40, landed: 12 }); d.fish.got.five = Date.now(); await R.go(x, z, yaw); await this.luck(71); P.place(x, z, yaw); await this.run(2.8); this.note(sim.game.prompts.current?.label, P.x, P.y, P.z);
      F.shoal.who = () => null; F.begin(); await this.run(1.7); const A = () => F.angler; this.note(A()?.phase); set('Space', true); await this.till(() => A().phase === 'load' && A().power >= 0.5, null, 4); set('Space', false); await this.till(() => A().phase === 'wait', null, 6); await this.run(0.5);
      const q = K.kind('largemouth'), a = A(); a.plan = { what: { kind: q, junk: null, len: 21, lb: q.lb * (21 / q.len[1]) ** 3 }, at: a.t + 0.5, nibbles: [], window: q.window, again: false };
      await this.till(() => a.biting, null, 4); await this.run(0.2); set('Space', true); await this.run(0.1); if (a.fish) a.fish.slips = 1e9;
      await this.till(() => a.phase !== 'fight' || (a.dist < F.near + 0.64 && (a.fish.energy <= 0.42 || a.fish.scares > 3)), () => { const f = a.fish; set('Space', a.tension < a.limit * 0.84 && f.move.name !== 'jump'); set('KeyA', f.dir > 0); set('KeyD', f.dir < 0); }, 90); for (const k of ['Space', 'KeyA', 'KeyD']) set(k, false); this.note(a.phase); this.yaw = P.yaw;
    },
    frame(t) { const a = this.Fi.angler; if (a.phase !== this.was) { this.was = a.phase; this.note(a.phase, t); } this.hold('Space', a.phase === 'fight'); },
    camera(t) { const P = sim.player, f = [-Math.sin(this.yaw), -Math.cos(this.yaw)], r = [-f[1], f[0]], p = (u, v, h) => [P.x + f[0] * u + r[0] * v, P.y + h, P.z + f[1] * u + r[1] * v], [u, v, h] = this.way([[0, 1.7, -2.5, 0.7], [2.4, 1.15, -2.2, 1.2]], t); this.see(p(u, v, h), p(0.35, 0.2, 1.28), 50); } },

  { ...play, id: '612-ice', date: '2026-01-20T08:35:00-06:00', weather: { temp: 14, feels: 4, depth: 7, cloud: 0.1, wind: 5, gust: 8 },
    // Nobody sits on the ice in a T-shirt.
    save: { xp: 1310, camera: { foot: 'third', ride: 'third' }, look: { skin: 'tan', hair: 'short', hairColor: 'brown', top: 'parka', bottom: 'jeans', hat: 'beanie', glasses: 'none', walk: 'plain' } },
    async setup() {
      const F = (this.Fi = sim.game.fishing), K = await import('/src/landmarks/fishing/kinds.ts'), i = 1, [x, z, a] = [[1296.5, -1070.5, 0.35], [1308.5, -1074.5, 0.1], [1321, -1081.5, 0.6]][i], d = sim.store.data.fish; Object.assign(d, { casts: 9, landed: 6, rod: 'spin' }); d.got.five = 1; this.hole = [x, z];
      await R.go(x + Math.sin(a) * 1.2, z + Math.cos(a) * 1.2, a); await this.luck(72); await this.run(2.7); this.note(sim.game.prompts.current?.label); R.tap('KeyE'); await this.till(() => F.down > 1, null, 8); await this.run(1);
      const q = K.kind('perch'), H = F.angler.hole; H.marks = [{ d: 1.2, m: 1, t: 20, v: 0, what: { kind: q, junk: null, len: q.len[1] * 1.5, lb: q.lb * 2 } }]; H.y = 1.2; H.next = 90; await this.till(() => H.bite, null, 5); await this.run(0.15); this.note(F.angler.phase, F.angler.biting, sim.player.x, sim.player.z, sim.player.yaw); this.yaw = sim.player.yaw; this.y = sim.world.surface(x, z).y;
    },
    frame(t) { const a = this.Fi.angler; if (a.phase !== this.was) { this.was = a.phase; this.note(a.phase, t); } if (t > 0.1 && !this.st) { this.st = true; R.tap('Space'); } else if (this.st && t > 0.25) this.hold('Space', a.phase === 'fight' && !(a.tension > a.limit * 0.8)); },
    camera(t) { const [x, z] = this.hole, P = sim.player, y = this.y, f = [P.x - x, P.z - z], l = Math.hypot(...f) || 1, [u, v] = [f[0] / l, f[1] / l], p = (a, b, h) => [x + u * a - v * b, y + h, z + v * a + u * b], [a, b, h, th] = this.way([[0, -0.75, 0.55, 0.6, 0.1], [1, -1.2, 0.8, 0.75, 0.5], [2.4, -1.7, 1.1, 0.95, 0.85]], t); this.see(p(a, b, h), p(0.4, 0, th), 50); } },

  { ...play, id: '614-pinball', date: '2026-06-20T22:30:00-05:00', near: 200,
    async setup() {
      const m = await import('/src/landmarks/pinball.ts'), plan = await import('/src/landmarks/pinball/plan.ts'), { Player, SKILL } = await import('/tests/sim/pinbot.mjs'), B = plan.builder(), at = (x, z) => { const q = B.world(x, 0, z); return [q[0], q[2]]; };
      await R.go(...at(-1.6, 1.4), B.yaw(1, 0)); await this.luck(74); await this.run(1.2); const Q = sim.player, [X, Z] = at(plan.STAND.x, plan.STAND.z); Q.x = X; Q.z = Z; Q.y = plan.SHOP.y; Q.eyeY = Q.y + 1.66; Q.yaw = B.yaw(1, 0); await this.run(0.4); R.tap('KeyE'); await this.run(1); this.note(sim.game.act?.title);
      const r = (this.r = m.parlor.play.round), pl = new Player(r, SKILL.good, 6, (k, d) => r.press(k, d)), step = r.step.bind(r); r.step = () => { pl.press(); step(); }; this.T = m.parlor.den.machine.table;
      await this.till(() => r.phase === 'play' && r.field.balls.some((b) => b.at === 'play'), null, 20); await this.run(4); await this.till(() => { const b = r.field.balls[0]; return b?.at === 'play' && b.y < 0.35 && b.vy < -0.3; }, null, 60); const b = r.field.balls[0]; this.note(b.x, b.y, b.vx, b.vy, r.score);
    },
    camera(t) { const V = sim.stage.camera.position.constructor, T = this.T; T.updateWorldMatrix(true, true); const w = (x, y, z) => { const v = T.localToWorld(new V(x, y, z)); return [v.x, v.y, v.z]; }, b = this.r.field.balls[0], [bx, by] = b ? this.soft([b.x, b.y, 0], 0.09) : this.at_, k = Math.min(0.62, Math.max(0.3, by)), z = (bx - 0.255) * 0.35; this.see(w(k - 0.33, 0.40, z + 0.05 - 0.06 * t), w(k + 0.02, 0, z), 40); } },

  { ...play, id: '615-rope', date: '2026-06-20T18:30:00-05:00',
    async setup() {
      const B = await import('/src/landmarks/arcade/rope/index.ts'), C = await import('/src/landmarks/arcade/rope/rules.ts'); this.S = C.SLAPS; await R.go(402, 1584, 0.9); await this.luck(75); await this.run(1); const O = (this.O = B.ropes.it); this.note(sim.game.prompts.current?.label); R.tap('KeyE');
      await this.till(() => O.stage === 'wait'); await this.run(1); await this.till(() => O.stage === 'jump' && O.skip?.i >= 4, () => this.hop(), 25); this.note(O.stage, O.skip?.address); this.y = sim.player.y;
    },
    /** Goes in with the pink rope, then hops once for every slap. */
    hop() { const O = this.O, Z = O.skip; if (O.stage === 'wait') { const q = (O.turn() / 2) % 1; if (!this.asked && O.s > 1 && (q < 0.05 || q > 0.97)) { this.asked = true; O.button.fake = 0; R.tap('Space'); } return; } if (O.stage === 'jump' && Z && !Z.over && Z.i !== this.did && O.t + 1 / 30 >= this.S[Z.i].t + 0.03) { this.did = Z.i; O.button.fake = 0; R.tap('Space'); } },
    frame(t) { this.hop(); if (this.O.skip?.i !== this.k) { this.k = this.O.skip?.i; this.note('hop', this.k, t, this.O.stage); } },
    camera(t) { const y = this.y; this.see([400 + 2.9 - 0.25 * t, y + 0.28, 1583 + 0.9 + 0.55 * t], [400, y + 1.25, 1583], 64); } },

  { ...play, id: '616-rush', date: '2026-06-21T02:00:00-05:00', save: { xp: 1310, camera: { foot: 'third', ride: 'third' }, counts: { 'rounds:rush': 3 } }, empty: true,
    async setup() {
      const W = await import('/src/landmarks/wieners.ts'), P = await import('/src/landmarks/wieners/rush/place.ts'), N = (this.N = W.night.on), [X, , Z] = P.HUT.world(1.4, 0, -9); N.patient = true; this.done = new Set(); N.rnd = this.dice(7);
      await R.go(X, Z, P.HUT.yaw(-1, 0)); await this.luck(76); await this.till(() => N.scene, null, 20); await this.run(0.4); this.note(sim.game.prompts.current?.label); R.tap('KeyE'); await this.run(0.4); await this.till(() => N.shift && N.shift.served >= 3, () => this.dress(), 90); await this.till(() => [N.shift.now, N.shift.then].some((b) => b?.job && b.job.order.line.replace(/\./g, '').length > 4 && Math.abs(b.at - N.T - 0.2) < 0.03), () => this.dress(), 60);
    },
    /** Presses on every beat that was ordered. */
    dress() { const N = this.N, c = N.shift, T = N.T + 1 / 30; let hit = false; if (c && !c.over) for (const b of [c.now, c.then]) if (b?.job) for (let i = 0; i < 7; i++) { const w = b.at + i * b.beat, k = `${b.at}:${i}`; if (w <= T && w > T - 0.2 && !this.done.has(k)) { this.done.add(k); if (b.job.order.line[i] === 'x') { hit = true; N.button.fake = T - w; } } } if (hit) R.tap('Space'); },
    frame() { this.dress(); } },

  { ...play, id: '617-papers', date: '2026-06-20T06:30:00-05:00',
    async setup() {
      const bot = await import('/tests/sim/paperboy.mjs'), { BUNDLE } = await import('/src/landmarks/echo/street.ts'), S = sim, tap = R.tap; S.store.data.counts['echo:note'] = 1; await R.go(BUNDLE.x - 0.5, BUNDLE.z + 1.1, 0); await this.luck(77); await this.run(0.5); this.note(sim.game.prompts.current?.label); tap('KeyE'); await this.run(0.3);
      const Q = (this.Q = bot.playing()); this.note(!!Q, sim.game.act?.title); bot.ride({ player: S.player, input: S.input, game: S.game, garage: S.garage, run: (_s, f) => { this.go = f; } }, { speed: 9 }); this.clock = 0;
      await this.till(() => Q.throws.length >= 3, () => this.pedal(), 60); const X = await import('/src/landmarks/echo/rules.ts'), n = Q.throws.length;
      // A good third of a second before the hand opens, at the next door that looks at this street.
      await this.till(() => {
        const v = S.garage.current, sp = Math.hypot(v.vx, v.vz), hx = -Math.sin(v.yaw), hz = -Math.cos(v.yaw); if (sp < 7) return false;
        return Q.street.doors.some((d) => { if (Math.abs(d.nx * hx + d.nz * hz) > 0.35 || Q.s < d.s - 26) return false; const [mx, mz] = X.matOf(d), e = (mx - v.x) * hx + (mz - v.z) * hz, w = (mx - v.x) * -hz + (mz - v.z) * hx, t = e / sp - X.AIR - (Math.abs(w) > X.NEAR_MOST + 0.3 ? 0.24 : 0.05); if (t < 0.24 || t > 0.34) return false; this.side = Math.sign(w) || 1; const i = Q.street.doors.indexOf(d); this.mat = [mx, Q.street.y[i], mz]; this.h = [hx, hz]; this.out = [d.nx, d.nz];  this.note(e, w, t); return true; });
      }, () => this.pedal(), 40); this.note(n, Q.throws.length, Q.s, this.side);
    },
    pedal() { this.go((this.clock += 1 / 30)); this.down = sim.input.held('Mouse0'); },
    frame(t) { this.pedal(); this.bend(t); const n = this.Q.throws.length; if (n !== this.n) { this.n = n; this.note('throws', n, t); } },
    // Riding along on the side to which the hand throws. The paper would be gone in a blink, so its way is bent: from the hand it tumbles past the lens in six tenths of a second.
    place(t, dt = 0) { const v = sim.garage.current, e = (a) => Math.atan2(Math.sin(a), Math.cos(a)), a = dt ? this.a_ ?? v.yaw : (this.a_ = (this.a_ ?? v.yaw) + e(v.yaw - (this.a_ ?? v.yaw)) * 0.15), f = [-Math.sin(a), -Math.cos(a)], r = [-f[1], f[0]], y = sim.player.y, s = this.side, x = v.x + v.vx * dt, z = v.z + v.vz * dt; return (u, w, h) => [x + f[0] * u + r[0] * w * s, y + h, z + f[1] * u + r[1] * w * s]; },
    lensAt(t) { return [2.1 - 0.5 * t, 2.1 - 0.15 * t, 1.0 + 0.1 * t]; },
    bend(t) {
      const f = this.Q.street.flying.filter((q) => q.state === 'air').at(-1); if (!f || f.t > 0.85) return; const T = f.t + 1 / 30, k = Math.min(1, T / 0.9), u = T / 0.6, p = this.place(t, 1 / 30), h = [0.15, 0.45, 1.45], l = this.lensAt(t), to = [l[0] - 0.36, l[1] - 0.12, l[2] + 0.04];
      const [x, y, z] = p(...h.map((v, i) => v + (to[i] - v) * u)), up = y + 0.1 * Math.sin(Math.PI * Math.min(1, u)) - 4 * (f.far ? 1.35 : 0.95) * k * (1 - k); f.from.set(x, up, z); f.to.set(x, up, z);
    },
    camera(t) { const p = this.place(t); this.see(p(...this.lensAt(t)), p(-0.1, 0.15, 1.3), 58); } },

  { ...play, ...plate, id: '618-best', date: '2026-06-20T19:35:00-05:00', weather: OUT, save: { xp: 1310, camera: { foot: 'third', ride: 'third' }, best: { homer: 398, derby: 11 }, counts: { 'rounds:homer': 7, 'medal:homer': 1, 'rounds:derby': 5, 'medal:derby': 2 } }, hud: true,
    // A whole derby in front of full seats: eighteen over the wall, then ten swings at nothing.
    async setup() { await this.derby(4); const B = this.B; await this.till(() => B.peek().phase === 'over', () => { if (B.round.t.homers < 18) this.swing(0.07, -0.02); else this.swing(0.6, 0); }, 240); this.note(B.round.score, document.querySelector('.result')?.textContent); await this.run(0.1); await this.joy(); },
    // The game would leave the batter in the stance. Here the bat is gone, the arms go up (the gesture `cheer`), and the card lands with its medal at 1.0 s.
    async joy() {
      const { CHEER } = await import('/src/anim/gestures.ts'), B = this.B, A = sim.game.avatar, R0 = A.root, C = sim.stage.camera.position, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), p = R0.position.clone(), y0 = R0.rotation.y, y1 = Math.atan2(p.x - C.x, p.z - C.z) + Math.PI / 2; let T = 0;
      A.change(0.3); B.act.pose = (dt) => { T += dt; R0.visible = true; R0.position.copy(p); R0.rotation.set(0, y0 + turn(y1 - y0) * R.ease(T / 0.5), 0); A.update(dt, 'ride', 0, { motion: { motion: CHEER, t: 0.12 + T } }); B.plate.bat.visible = false; };
      this.style('body.waits .result { display: none !important; }'); document.body.classList.add('waits');
    },
    frame(t) { if (t >= 0.74) document.body.classList.remove('waits'); },
    // The game's own view of the card, slowly nearer, with room over the head for raised arms and the caption.
    camera(t) { const C = sim.stage.camera; if (!this.c0) { const d = C.getWorldDirection(C.position.clone()), p = C.position; this.c0 = [[p.x, p.y, p.z], [d.x, d.y, d.z], C.fov]; } const [p, d, fov] = this.c0, k = 0.28 * t - 1.0, q = p.map((v, i) => v + d[i] * k); this.see(q, q.map((v, i) => v + d[i] * 6 + (i === 1 ? 0.62 : 0)), fov); } },
];
