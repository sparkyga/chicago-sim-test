// The shots without the interface.

/** A smooth way through points [time, value ...] that does not slow down at them. It starts and ends in motion. */
const way = function (K, t) {
  const n = K.length, d = (i, j) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)]; return (b[j] - a[j]) / (b[0] - a[0]); };
  let i = 0; while (i < n - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = Math.min(1, Math.max(0, (t - a[0]) / h)), v = u * u, w = v * u;
  return a.slice(1).map((p, k) => (2 * w - 3 * v + 1) * p + (w - 2 * v + u) * h * d(i, k + 1) + (3 * v - 2 * w) * b[k + 1] + (w - v) * h * d(i + 1, k + 1));
};

/** The same people, cars, waves and trains in every take, for as long as the number stays the same. */
const dice = async function (n) {
  const G = sim.game, L = G.street, { U } = await import('/src/render/materials.ts');
  while (!L.ready) await new Promise((r) => setTimeout(r, 10));
  sim.input.clear(); R.held = [];
  let s = n * 7919; const roll = () => (s = (s * 16807) % 2147483647) / 2147483647;
  Math.random = roll; L.traffic.rnd = L.walkers.rnd = roll; L.last = [1e9, 1e9];
  U.uTime.value = 1000 + n; G.trains.fleet.clock = 36000 + n * 10;
};

/** What is drawn, and how finely, follows the camera of the picture before: so there is one before the first. */
const first = function (t) { if (!t) this.camera(0); };

/** On the wide pier in the mouth of Belmont Harbor with a rod in the hands, looking over the water to the city. */
const HARBOR = '2026-06-20T19:55:00-05:00';
const fishing = async function () {
  const F = sim.game.fishing, d = sim.store.data, P = sim.player, K = await import('/src/landmarks/fishing/kinds.ts');
  Object.assign(d.fish, { view: 'third', rod: 'spin', casts: 40, landed: 12 }); d.fish.got.five = Date.now(); d.camera.foot = 'third';
  await R.go(1243, -2326.5, 1.08); await this.dice(11);
  P.place(1243, -2326.5, 1.08); sim.advance(0.5, 1 / 30);
  F.shoal.who = () => null; // no other fish comes in between
  F.begin(); sim.advance(1.7, 1 / 30);
  R.kind = K.kind;
  /** Cast this far, and wait until the bobber floats. */
  R.cast = (power, seconds = 0) => { sim.input.set('Space', true); for (let i = 0; i < 90 && !(F.angler.phase === 'load' && F.angler.power >= power); i++) sim.advance(1 / 60); sim.input.set('Space', false); for (let i = 0; i < 200 && F.angler.phase !== 'wait'; i++) sim.advance(1 / 60); sim.advance(seconds, 1 / 30); };
  /** This one bites, so many seconds from now. */
  R.bite = (id, inches, at, nibbles = []) => { const q = K.kind(id), A = F.angler; A.plan = { what: { kind: q, junk: null, len: inches, lb: q.lb * (inches / q.len[1]) ** 3 }, at: A.t + at, nibbles: nibbles.map((n) => A.t + n), window: q.window, again: false }; };
};

module.exports = [
  {
    id: 'lake', seconds: 5, way, dice, alone: true, date: '2026-06-21T05:27:00-05:00', caption: { text: 'A walkable Chicago', sub: 'Western Avenue to the lake, Irving Park Road to Oak Street', from: 1.3 }, fadeIn: 1.2,
    async setup() { await R.go(2330, 1500); await this.dice(2); },
    frame(t, dt) { if (!t) this.camera(0); V.base += dt * 1000 * 60 * 3.4; sim.game.clock = 0; }, // the sun comes up
    camera(t) { const [x, y, z, h] = this.way([[0, 3375, 3.4, 1255, 44], [2.5, 3322, 5, 1356, 50], [5, 3265, 11, 1465, 56]], t); R.look([x, y, z], [x - 469.5, y + h, z + 882.9], 42); },
  },
  {
    id: 'roofs', seconds: 3, way, dice, fly: true, date: '2026-06-20T06:08:00-05:00', caption: { text: '52,000 real buildings', sub: 'Heights measured by laser', from: 0.25 },
    async setup() { await R.go(600, 900); await this.dice(10); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 556, 31.5, 905, 1300, 13, 850], [3, 640, 28.5, 898, 1380, 13, 846]], t); R.look([x, y, z], [a, b, c], 52); },
  },
  {
    id: 'wrigley', seconds: 5, way, dice, frame: first, alone: true, date: '2026-06-20T17:35:00-05:00', caption: { text: 'Wrigley Field, inside and out', from: 2.4 },
    async setup() { await R.go(-552, -3022, -0.7); await this.dice(3); sim.advance(4, 1 / 15); },
    camera(t) { const [x, y, z, a, b, c, f] = this.way([[0, -546.5, 9.9, -3039.5, -529.5, 16.8, -3048, 58], [1, -544.5, 14.5, -3038.5, -527, 18.5, -3050, 58], [2, -540, 33, -3037, -505, 21, -3076, 58], [3.2, -530, 52, -3046, -478, 13, -3108, 58], [5, -515, 62.5, -3062, -452, 5, -3140, 58]], t); R.look([x, y, z], [a, b, c], f); },
  },
  {
    id: 'platform', seconds: 2, way, dice, frame: first, alone: true, date: '2026-06-20T18:40:00-05:00', caption: { text: 'Ride the L', from: 0.2 },
    async setup() {
      const T = sim.game.trains, st = (this.st = T.stations.find((s) => s.plan.id === 'armitage')), l = T.lines[0], h = l.halts.find((k) => k.id === 'armitage');
      await R.go(...st.world(-9, 8), 0); await this.dice(5);
      const P = sim.player; P.y = st.height(st.plan.plats[0], -9, 8); P.vy = 0; P.grounded = true; this.y = P.y;
      // The front of the train (six cars) is beside the camera after a good second.
      const s = l.nearest(...st.world(-16, 4.4)).s - 3 * 14.95; let t = h.from - 40; while (l.pos(t) < s) t += 0.02;
      T.fleet.clock = l.phase + 200 * T.HEADWAY + t - 1.15 - 2; sim.advance(2, 1 / 30);
    },
    camera(t) { const [u, v, h, a, b, c] = this.way([[0, -16.6, 6.95, 1.5, -60, 5.2, 1.35], [2, -15, 7.05, 1.55, -60, 4.4, 1.45]], t), p = this.st.world(u, v), q = this.st.world(a, b); R.look([p[0], this.y + h, p[1]], [q[0], this.y + c, q[1]], 50); },
  },
  {
    id: 'cast', seconds: 3, way, dice, fishing, date: HARBOR, caption: { text: 'Go fishing', sub: '26 kinds, and one golden fish', from: 0.3 },
    async setup() { await this.fishing(); },
    frame(t) { if (!t) this.camera(0); if (t >= 0.13 && t < 1) R.keys('Space'); else R.keys(); if (t > 2) sim.game.fishing.angler.plan.at = 99; },
    camera(t) { const [x, y, z] = this.way([[0, 1246.5, 1.72, -2322.55], [3, 1245.8, 1.58, -2323.15]], t); sim.game.fishing.signs.mesh.visible = false; R.look([x, y, z], [x - 0.855 * 30, y - 0.2, z - 0.519 * 30], 37); },
  },
  {
    id: 'bite', seconds: 2, way, dice, fishing, date: HARBOR,
    async setup() { await this.fishing(); R.cast(0.6); R.bite('largemouth', 21, 3.5 + 1 / 30, [2.97]); sim.advance(2.5, 1 / 30); }, // time for the fish to come
    frame(t) { if (!t) this.camera(0); }, // the size of the bobber follows the camera
    camera(t) { const f = sim.game.fishing, [bx, bz] = this.spot ??= f.place(f.angler.dist, f.angler.side), k = 1.62 - 0.14 * t; R.look([bx + 0.82 * k, 0.36 - 0.02 * t, bz + 0.57 * k], [bx - 0.6, 0.075, bz - 0.24], 28); },
  },
  {
    id: 'catch', seconds: 3, way, dice, fishing, date: HARBOR,
    async setup() {
      await this.fishing(); R.cast(0.5, 0.5); R.bite('largemouth', 21, 0.5);
      const F = sim.game.fishing, A = F.angler, set = (k, on) => sim.input.set(k, on);
      for (let i = 0; i < 200 && !A.biting; i++) sim.advance(1 / 60);
      sim.advance(0.2); set('Space', true); sim.advance(0.1); if (A.fish) A.fish.slips = 1e9;
      for (let i = 0; i < 6000 && A.phase === 'fight' && !(A.dist < F.near + 0.64 && (A.fish.energy <= 0.42 || A.fish.scares > 3)); i++) { const f = A.fish; set('Space', A.tension < A.limit * 0.84 && f.move.name !== 'jump'); set('KeyA', f.dir > 0); set('KeyD', f.dir < 0); sim.advance(1 / 60); }
      for (const k of ['Space', 'KeyA', 'KeyD']) set(k, false);
      if (A.phase !== 'fight' && A.phase !== 'land') throw new Error('no fish');
    },
    frame(t) { if (!t) this.camera(0); if (sim.game.fishing.angler.phase === 'fight') R.keys('Space'); else R.keys(); }, // the last pull
    camera(t) { const [x, y, z] = this.way([[0, 1245.45, 1.36, -2324.15], [3, 1245.1, 1.28, -2324.6]], t); R.look([x, y, z], [1242.95, 1.34, -2326.5], 35); },
  },
  {
    id: 'zoo', seconds: 4, way, dice, alone: true, date: '2026-06-20T18:45:00-05:00', caption: { text: 'Lincoln Park Zoo', from: 0.3 },
    async setup() {
      const P = sim.player, G = sim.game, A = (id) => G.sites.live.get(`zoo-${id}`).zone, near = (z, x, w) => z.animals.map((q) => q.a).sort((a, b) => Math.hypot(a.x - x, a.z - w) - Math.hypot(b.x - x, b.z - w))[0];
      await R.go(1379, -47.4); sim.advance(2, 1 / 15); await R.go(1351, -194); await this.dice(15);
      for (const [x, z] of [[1352, -184], [1354, -174], [1356.2, -166.3]]) { Object.assign(P, { x, z, vx: 0, vz: 0 }); sim.advance(0.2, 1 / 30); }
      this.zone = A; const L = (this.lion = near(A('lions'), 1359.6, -163.8)); L.pick('stand', 40); L.keen = true; L.mind = 40; sim.advance(4, 1 / 30); // up on its feet, and it has noticed somebody
    },
    frame(t) {
      const P = sim.player; P.vx = P.vz = 0; if (!t) this.camera(0);
      if (t >= 0.15 && !this.roared) { this.roared = true; this.lion.greet({ x: P.x, y: P.y, z: P.z, near: () => 1 }); }
      if (t >= 2 && !this.there) { // to the other side of the Lion House
        // One roar, as long as the mouth is open, and none over the flamingos.
        this.there = true; R.log = R.log.filter((e) => !(e[2][4] > 1)); for (const e of R.log) if (e[1] !== 'loop') e[2][e[1] === 'tone' ? 2 : 3] *= 3;
        Object.assign(P, { x: 1374, z: -47 }); for (let i = 0; i < 3; i++) { this.zone('water').look = 0; sim.advance(1 / 30, 1 / 30); }
        this.stand();
      }
      if (t >= 2.4 && !this.flapped) { this.flapped = true; this.pink?.greet({ x: P.x, y: P.y, z: P.z, near: () => 1 }); for (const e of R.log) if (e[0] === R.f && e[1] !== 'loop') e[2][1] *= 3; }
    },
    /** They walk about as they like: stand where most of them are in the picture, with the low sun on the water behind them. */
    stand() {
      const all = this.zone('water').animals.filter((q) => q.kind === 'flamingo').map((q) => q.a), dx = -0.985, dz = -0.174; let best = -1;
      for (let x = 1362; x <= 1373; x += 0.5) for (let z = -54; z <= -36; z += 0.5) {
        if (!all[0].yard.free(x, z, 0.7) || !all[0].yard.free(x + dx, z + dz, 0.5)) continue; // inside the fence, clear of the rocks
        let sum = 0, pink = null, near = 99;
        for (const a of all) { const ex = a.x - x, ez = a.z - z, f = ex * dx + ez * dz, s = -ex * dz + ez * dx, d = Math.hypot(ex, ez); if (d < 2.6) { sum = -99; break; } if (f > 0 && f < 4.5 && Math.abs(s / f) > 0.4 && Math.abs(s / f) < 0.9) sum -= 0.7; else if (f > 0 && f < 11 && Math.abs(s / f) < 0.56) { sum += 1 / (1 + 0.16 * f); if (f < near && Math.abs(s / f) < 0.45) { near = f; pink = a; } } }
        if (sum > best) { best = sum; this.pink = pink; this.at = [x, sim.world.surface(x, z).y, z, dx, dz]; }
      }
    },
    camera(t) {
      const y = (x, z) => sim.world.surface(x, z).y;
      if (t < 2) { const [a, h, b] = this.way([[0, 1356.0, 1.0, -166.0], [2, 1356.5, 0.95, -166.25]], t); R.look([a, y(1356.2, -166.2) + h, b], [1359.9, y(1360, -163.6) + 1.02, -163.8], 42); } else { const [x, h, z, dx, dz] = this.at, k = 0.32 * (t - 2); R.look([x + dx * k, h + 1.12, z + dz * k], [x + dx * 8, h + 0.86, z + dz * 8], 42); }
    },
  },
  {
    id: 'hoops', seconds: 2, way, dice, date: '2026-06-20T19:12:00-05:00', caption: { text: 'Basketball', from: 0.15 },
    async setup() {
      const P = sim.player; sim.store.data.camera.foot = 'third';
      await R.go(1651.7, 447.9); await this.dice(6);
      const M = sim.game.sites.live.get('courts:35').root.children, H = (this.H = M.find((m) => m.userData.hoops).userData.hoops), Y = M.find((m) => m.userData.yard).userData.yard, h = (this.h = Y.courts[0].hoops[1]), d = 5, s = 0.9;
      H.pick(Y, 0); sim.advance(0.5, 1 / 30);
      const x = h.x + h.dx * d - h.dz * s, z = h.z + h.dz * d + h.dx * s;
      this.cues = Y.cues.mesh; P.x = x; P.z = z; P.yaw = H.face = Math.atan2(x - h.x, z - h.z); P.pitch = 0; P.vx = P.vz = 0; this.aim(); sim.advance(1.2, 1 / 30); P.yaw = Math.atan2(P.x - h.x, P.z - h.z);
      R.keys('Space'); for (let i = 0; i < 12; i++) { this.aim(); sim.advance(1 / 30, 1 / 30); } this.aim(); // the ball goes through the net at a second and a half
    },
    /** The game aims from the eye of the camera, so for that moment it goes behind the player, as it is when one plays. */
    aim() { const P = sim.player, h = this.h; sim.stage.camera.position.set(P.x + (P.x - h.x) * 0.6, P.y + 2, P.z + (P.z - h.z) * 0.6); },
    frame(t) { if (!t) this.camera(0); if (!this.shot) R.keys('Space'); if (this.H.state === 'load' && this.H.t >= 0.65) { this.shot = true; R.keys(); } this.aim(); }, // let go at the top of the jump
    camera(t) { const h = this.h, f = h.y - 3.05, [a, b, y, c, d, e] = this.way([[0, 3.0, -6.8, 1.1, 2.4, 0, 2.16], [2, 2.75, -6.5, 1.1, 2.3, 0, 2.16]], t), at = (u, v) => [h.x + h.dx * u - h.dz * v, h.z + h.dz * u + h.dx * v], p = at(a, b), q = at(c, d); this.cues.visible = false; R.look([p[0], f + y, p[1]], [q[0], f + e, q[1]], 40); },
  },
  {
    id: 'tennis', seconds: 2, way, dice, date: '2026-06-20T17:50:00-05:00', caption: { text: 'Tennis', from: 0.15 },
    /** Runs to the ball and swings in time, through the keys. */
    play() {
      const r = this.T.rally, m = r.near, I = sim.input, K = (this.k ??= {}), set = (k, on) => { if (!!K[k] !== on) { K[k] = on; I.set(k, on); } };
      for (const k of ['KeyA', 'KeyD', 'Space']) set(k, false);
      if (r.phase === 'ready' || (r.phase === 'over' && r.t - r.since > 1)) set('Space', true); else if (r.phase === 'live' && r.turn === 1) {
        if (r.path !== this.seen) { this.seen = r.path; const due = r.path.when(m.x + 0.35) ?? r.t + 1.5, q = r.path.at(due); this.pz = q.z - (q.z > m.z ? 1 : -1) * 0.75; this.due = due - 0.15; }
        if (r.t > r.path.legs[0].t + 0.3) { if (this.pz - m.z > 0.12) set('KeyD', true); else if (this.pz - m.z < -0.12) set('KeyA', true); }
        if (this.due && r.t >= this.due - 1 / 60) { set('Space', true); this.due = 0; }
      }
    },
    async setup() {
      const P = sim.player; sim.store.data.camera.foot = 'third';
      await R.go(467, -30); await this.dice(7);
      const M = sim.game.sites.live.get('courts:27').root.children.find((m) => m.userData.tennis && m.userData.court.kind === 'tennis').userData, T = (this.T = M.tennis), Y = (this.Y = M.court), c = Y.courts[1], [x, z] = c.world(-1.2, 5);
      P.x = x; P.z = z; sim.advance(0.2, 1 / 30); T.start(Y, c, 'hit'); sim.advance(3.5, 1 / 30);
      for (let i = 0; i < 1200; i++) { this.play(); sim.advance(1 / 30, 1 / 30); const r = T.rally; if (r.n >= 5 && r.phase === 'live' && r.turn === 1 && this.due && this.due + 0.15 - r.t < 1 + 2 / 30) break; } // the ball comes over the net now and is hit after one second
      const q = T.rally.path.at(T.rally.path.when(-3.6)); this.far = q.z > this.pz ? 1 : -1; this.z0 = q.z + 1.75 * this.far;
    },
    frame(t) { if (!t) { this.camera(0); sim.stage.render(0, 2); } this.play(); }, // once for the shadows, which follow the camera
    /** From beside the net, looking at the player. The game's own view of the court cuts off what is close. */
    camera(t) { const f = this.T.frame, y = f.y(-6, 0), C = sim.stage.camera, p = f.world(-3.4 - 0.4 * t, this.z0), q = f.world(-12.3, this.pz * 0.92 + this.z0 * 0.08 - 0.95 * this.far); this.Y.signs.mesh.visible = false; C.near = 0.12; R.look([p[0], y + 1.12, p[1]], [q[0], y + 1.68, q[1]], 34); C.updateProjectionMatrix(); },
  },
  {
    id: 'golf', seconds: 2, way, dice, date: '2026-06-20T19:20:00-05:00', caption: { text: 'Mini golf', from: 0.15 },
    async setup() {
      const P = sim.player, G = sim.game, [putt, C] = await Promise.all(['putt', 'course'].map((n) => import(`/src/landmarks/lawn/${n}.ts`))), h = (this.h = C.HOLES[2]);
      sim.store.data.camera.foot = 'third'; sim.store.data.counts['how:golf'] = 9;
      await R.go(...C.toWorld(h, -2.2, 0.4)); await this.dice(8);
      const [x, z] = C.toWorld(h, -0.75, 0), K = (this.K = G.sites.live.get('minigolf').root.userData.course), rate = 0.72 + Math.min(1, Math.hypot(...sim.stage.conditions.wind) / 14) * 0.65; this.C = C;
      P.place(x, z, 0); sim.advance(0.4, 1 / 30); sim.input.set('KeyE', true); sim.advance(1 / 30, 1 / 30); sim.input.set('KeyE', false); sim.advance(0.5, 1 / 30);
      if (!G.act?.peek) throw new Error('no hole to play');
      /** The best stroke from here: `want` says how good an end is, smaller is better. n thirtieths of a second on the button. */
      const think = (want, wait) => { const q = G.act.peek(), { to } = C.ahead(h, q.x, q.z), d0 = Math.atan2(to[1] - q.z, to[0] - q.x); let best = null; for (let n = 4; n < 38; n++) for (let i = -16; i <= 16; i++) { const dir = d0 + i * 0.008, b = { ...putt.ball(q.x, q.z), y: q.y }; putt.hit(b, dir, n / 30 / 1.35); let k = 0; const T0 = K.clock[3] + (wait + n / 30 + 0.133) * rate; for (; k < 3000 && (b.state === 'roll' || b.state === 'air'); k++) putt.step(h, b, T0 + (k / 300) * rate); const v = want(b, k / 300); if (!best || v < best[0]) best = [v, dir, n, k / 300]; } return best; };
      const press = (dir, n) => { P.yaw = h.a - dir - Math.PI / 2; sim.input.set('Space', true); sim.advance(n / 30, 1 / 30); sim.input.set('Space', false); };
      // The first stroke goes through the mill and stops behind it.
      const a = think((b) => (b.state === 'rest' && b.x > 6.3 ? Math.abs(b.x - 6.75) + 0.6 * Math.abs(b.z) : 99), 0); this.first = a;
      press(a[1], a[2] + 1); for (let i = 0; i < 600; i++) { sim.advance(1 / 30, 1 / 30); const q = G.act?.peek(); if (!q || (q.phase === 'aim' && q.state === 'rest')) break; }
      sim.advance(1.2, 1 / 30);
      const b = think((q, s) => (q.state === 'in' ? Math.abs(s - 1.15) : 99), 0); this.second = b; this.n = b[2];
      P.yaw = h.a - b[1] - Math.PI / 2; sim.advance(0.5, 1 / 30); P.yaw = h.a - b[1] - Math.PI / 2;
      if (this.n > 6) { R.keys('Space'); sim.advance((this.n - 7) / 30, 1 / 30); } this.wait = 6 - Math.min(6, this.n); this.left = 7; // the ball drops at a second and a half
    },
    frame(t) { if (!t) this.camera(0); if (this.wait-- <= 0) R.keys('Space'); if (--this.left <= 0) { R.keys(); this.wait = 99; } },
    camera(t) { const y = this.K.base[3], [a, b, h, c, d, e] = this.way([[0, 10.05, -0.66, 0.42, 6.4, 0.1, 0.71], [2, 9.9, -0.54, 0.38, 6.4, 0.14, 0.68]], t), p = this.C.toWorld(this.h, a, b), q = this.C.toWorld(this.h, c, d); const o = sim.stage.scene.getObjectByName('lawn-dots').instanceMatrix; o.array.fill(0, 0, 14 * 16); o.needsUpdate = true; R.look([p[0], y + h, p[1]], [q[0], y + e, q[1]], 54); }, // the ball, without the aiming dots
  },
  {
    id: 'bags', seconds: 2, way, dice, frame(t) { if (!t) this.camera(0); for (const e of R.log) if (e[0] === 43) e[0] = 36; }, /* heard when it drops in, not when it lands below */ date: '2026-06-20T19:25:00-05:00', caption: { text: 'Bags', from: 0.15 },
    async setup() {
      const P = sim.player, W = sim.world, G = sim.game, { LANES } = await import('/src/landmarks/lawn/bags.ts'), T = await import('/src/landmarks/lawn/toss.ts'), l = LANES[0], H = T.APART / 2, D = Math.PI / 180;
      const at = (this.at2 = (x, z) => { const c = Math.cos(l.a), s = Math.sin(l.a); return [l.x + x * c + z * s, l.z - x * s + z * c]; }), y = (x, z) => W.surface(...at(x, z)).y;
      sim.store.data.camera.foot = 'third'; sim.store.data.counts['how:bags'] = 9;
      await R.go(...at(-H - 2.4, 0.6), l.a - Math.PI / 2); await this.dice(9);
      P.place(...at(-H - 0.9, 0.3), l.a - Math.PI / 2); sim.advance(0.5, 1 / 30);
      const tap = async (k) => { sim.input.set(k, true); sim.advance(1 / 30, 1 / 30); sim.input.set(k, false); sim.advance(1 / 30, 1 / 30); for (let i = 0; i < 5; i++) await 0; await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); };
      await tap('KeyE'); await tap('Digit2');
      for (let i = 0; i < 400 && G.act?.peek?.().phase !== 'aim'; i++) sim.advance(1 / 30, 1 / 30);
      if (G.act?.peek?.().phase !== 'aim') throw new Error('nobody plays');
      sim.advance(5, 1 / 30); // the other one sits down to watch
      // Which throw lands on the board and slides into the hole?
      const B = T.BOARD, foot = (this.foot = Math.max(y(H + 0.6, 0) + 0.005, ...[0, 0.6, 1.2].flatMap((u) => [y(H + u, -B.half), y(H + u, B.half)]).map((v) => v - 0.02))), from = [-(T.APART + 0.62) + 0.42, 0.82 + 0.235, 0.93 + y(-H - 0.62, 0.82) - foot], dir = Math.atan2(-from[1], B.hole - from[0]), [wx, wz] = sim.stage.conditions.wind, wind = [wx * Math.cos(l.a) - wz * Math.sin(l.a), wx * Math.sin(l.a) + wz * Math.cos(l.a)];
      let best = null;
      for (let m = 16; m < 78; m++) { const b = T.bag(true); T.toss(b, from, 0.5 - 0.5 * Math.cos((Math.PI * m) / 60 / 1.3), dir, 36 * D); let land = null, k = 0; while (k < 2000 && T.moving(b)) { T.step([b], wind); k++; if (land === null && b.at === 'board') land = [b.u, k / 240]; } if (b.at === 'in' && land && (!best || Math.abs(land[0] - 0.5) < Math.abs(best.u - 0.5))) best = { m, u: land[0], t: land[1], end: k / 240 }; }
      this.throw = best; if (!best) throw new Error('no such throw');
      // Thrown so that it lands after one second. Nothing shakes the hand.
      const roll = Math.random; sim.input.set('Space', true); for (let i = 0; i < best.m; i++) sim.advance(1 / 60, 1 / 60); sim.input.set('Space', false);
      Math.random = () => 0.25; for (let i = 0; i < 30 && G.act.peek().phase !== 'fly'; i++) sim.advance(1 / 30, 1 / 30); Math.random = roll;
      sim.advance(Math.round((best.t - 1) * 30 - 3) / 30, 1 / 30);
    },
    camera(t) { const [a, b, h, c, d, e] = this.way([[0, 7.15, 1.02, 0.9, 1.4, 0.42, 0.6], [2, 6.85, 0.9, 0.82, 1.4, 0.44, 0.5]], t), p = this.at2(a, b), q = this.at2(c, d), o = sim.stage.scene.getObjectByName('lawn-dots'); if (o) o.visible = false; R.look([p[0], this.foot + h, p[1]], [q[0], this.foot + e, q[1]], 36); },
  },
  {
    id: 'day', seconds: 6, way, dice, alone: true, date: '2026-06-20T06:00:00-05:00', settings: { life: 2 }, caption: { text: 'Real Chicago time and weather', from: 0.3 },
    async setup() {
      await R.go(12, -672); await this.dice(14); this.y0 = sim.world.surface(8.6, -685.2).y; sim.advance(8, 1 / 15);
      // The game takes cars away and brings new ones where the player cannot see it. Here nobody may see it in this picture.
      this.camera(0); const S = sim.game.street, hidden = S.hidden, camera = sim.stage.camera.clone(); camera.updateMatrixWorld();
      S.hidden = (x, y, z) => hidden.call({ g: { stage: { camera }, world: sim.world }, reach: S.reach }, x, y, z);
    },
    frame(t, dt) {
      if (!t) this.camera(0);
      const G = sim.game, W = sim.live.data.weather, clock = (d, h) => { V.base = new Date(`${d}T00:00:00-0${d > '2026-11' ? 6 : 5}:00`).getTime() + h * 3600000 - (V.t - V.t0); }, sky = sim.stage.air.skyU.uDrift.value;
      if (t < 3.98) { // one day, with the traffic and the clouds of a film run fast
        clock('2026-06-20', this.way([[0, 5.75], [0.8, 7.2], [1.6, 13], [2.5, 19.2], [3.2, 20.7], [4, 21.6]], t)[0]);
        for (let i = 0; i < 2; i++) sim.advance(dt, dt);
        sky.x += 0.35 * dt; sky.y += 0.1 * dt;
      } else if (t < 4.98) {
        clock('2026-06-20', 19.75); Object.assign(W, { kind: 'rain', text: 'Rain', cloud: 1, rain: 0.9, visibility: 6000, wind: 12 }); this.cut(1);
      } else {
        clock('2026-12-20', 16.62); Object.assign(W, { kind: 'snow', text: 'Snow', cloud: 1, rain: 0, snow: 0.85, depth: 4, visibility: 5000, wind: 7, temp: 27, feels: 19 }); this.cut(2);
      }
      sim.live.data.at = Date.now(); G.clock = 0;
    },
    /** From one picture to the next: sky, wet ground, bare trees and other people. */
    cut(n) { if (this.n === n) return; this.n = n; const G = sim.game; sim.live.data.at = Date.now(); G.clock = 0; sim.advance(1 / 30, 1 / 30); sim.stage.air.apply(sim.stage.conditions, sim.stage.camera.position, 0); G.street.last = [1e9, 1e9]; sim.advance(1, 1 / 15); },
    camera(t) { const [k] = this.way([[0, 0], [6, 1.2]], t); R.look([8.6 - 0.2 * k, this.y0 + 2.3, -685.2 - 0.98 * k], [3.5, this.y0 + 5.6, -721], 56); },
  },
  {
    id: 'door', seconds: 4, way, dice, frame: first, alone: true, date: '2026-06-20T20:09:00-05:00', settings: { life: 0 }, /* the camera stands in the road, and cars would drive through it */ caption: { text: 'Three old keys. One small door.', from: 0.5 },
    async setup() { sim.store.data.door = false; sim.game.sites.drop('hunt-door'); await R.go(-352, -3098, 1.2); await this.dice(12); sim.advance(3, 1 / 15); },
    camera(t) { const y = sim.world.surface(-366.1, -3110).y, [a, h, b, f, k] = this.way([[0, -357.4, 1.3, -3108.3, 38, 1.35], [4, -363.35, 0.9, -3109.45, 36, 0.6]], t); R.look([a, y + h, b], [-366.6, y + k, -3110], f); },
  },
  {
    id: 'end', seconds: 5, way, dice, frame: first, alone: true, date: '2026-06-20T21:14:00-05:00', caption: { text: 'Chicago walk sim', sub: 'Runs in your browser', at: 'mid', size: 118, from: 0.35, to: 5 },
    async setup() { document.head.append(Object.assign(document.createElement('style'), { textContent: '.film .cap { width: max-content; } .film .cap.mid span { font-size: 31px; margin-top: 14px; }' })); await R.go(2330, 1500); await this.dice(4); }, // a title wider than half of the picture would not stand in the middle
    camera(t) { const [x, y, z] = this.way([[0, 3690, 28, 660], [5, 3625, 34, 765]], t); R.look([x, y, z], [x - 469.5, y + 256, z + 882.9], 40); },
  },
  {
    id: 'goat', seconds: 3, way, dice, pace: 0.55, alone: true, date: '2026-06-20T20:42:00-05:00', save: { keys: ['beach', 'hamlin', 'walsh'] },
    async setup() {
      const P = sim.player, G = sim.game; sim.store.data.door = false; G.sites.drop('hunt-door');
      await R.go(-365.2, -3108.6, 0.8); await this.dice(13);
      P.place(-365.35, -3109.2, 0.9); sim.advance(0.6, 1 / 30);
      sim.input.set('KeyE', true); sim.advance(1 / 30, 1 / 30); sim.input.set('KeyE', false);
      if (G.act?.title !== 'Three locks') throw new Error('the door did not open');
      sim.advance(4.77, 1 / 30); G.fx.life.fill(1e-3); sim.advance(1 / 30, 1 / 30); // without the confetti
    },
    frame(t, dt) { if (!t) this.camera(0); sim.advance(dt * this.pace, dt * this.pace); const b = R.log.find((e) => e[2][0] === 'bleat'); if (b && !this.bleated) { this.bleated = true; b[0] += 5; } }, // on top of the step every shot makes, so 1.55 times as fast as in the game: the bleat is over before the last note. It is heard with the head up.
    camera(t) { const y = sim.world.surface(-366.1, -3110).y, [a, h, b, c, k, d] = this.way([[0, -363.5, 0.74, -3112.8, -366.25, 0.54, -3109.95], [1.8, -363.8, 0.75, -3112.5, -366.0, 0.64, -3110.0], [3, -364.62, 0.77, -3112.35, -365.8, 0.72, -3110.0], [5, -364.85, 0.78, -3112.4, -365.78, 0.74, -3110.0]], 0.35 + t * (1 + this.pace)); R.look([a, y + h, b], [c, y + k, d], 38); }, // round to where it looks
  },
];
