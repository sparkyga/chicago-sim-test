// Camera B: wheels, wings and water, the train, and the races.
const kit = require('../kit.cjs'), { way, first } = kit;

/** What these shots share besides the kit. It goes into the page with each of them, so nothing in here may use this file. */
const hands = {
  ...kit.hands, way, thumb: undefined, // the rig asks a shot's `thumb` where thumbs lie on a phone
  /** A thumb on the stick: gas, and to the left. */
  stick(gas, left) { const k = Math.abs(left) < 0.015 ? 0 : Math.sign(left) * (0.12 + 0.88 * Math.min(1, Math.abs(left) / 1.35)); sim.input.stick = [-Math.max(-0.78, Math.min(0.78, k)), gas]; },
  /** How far to turn, -1 to 1, so that vehicle v follows a line of points: look `far` metres ahead and go there. */
  follow(v, line, far, bend = 1, hold = 1) {
    const D = v.def, hyp = Math.hypot; let best = 1e9, at = 0, run = 0, to = line[line.length - 1];
    for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], l = hyp(bx - ax, bz - az), k = Math.min(1, Math.max(0, ((v.x - ax) * (bx - ax) + (v.z - az) * (bz - az)) / (l * l))), d = hyp(ax + (bx - ax) * k - v.x, az + (bz - az) * k - v.z); if (d < best) { best = d; at = run + k * l; } run += l; }
    run = 0;
    for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], l = hyp(bx - ax, bz - az); if (at + far <= run + l) { const k = (at + far - run) / l; to = [ax + (bx - ax) * k, az + (bz - az) * k]; break; } run += l; }
    let a = Math.atan2(v.x - to[0], v.z - to[1]) - v.yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
    const lock = Math.min(D.lock, Math.atan((D.grip * hold * D.base) / Math.max(1, v.speed * v.speed)));
    return Math.max(-1, Math.min(1, Math.atan((2 * Math.sin(a) * D.base) / far / bend) / lock));
  },
  /** One more vehicle with somebody on it, beside the player's own. It follows `line` with speed `v(t)`. */
  async extra(id, line, v0, look) {
    const [{ byId, Vehicle, IDLE }, { Avatar }, { Rider }] = await Promise.all([import('/src/game/vehicles.ts'), import('/src/game/avatar.ts'), import(this.rider)]);
    const W = sim.world, v = new Vehicle(byId(id), W), [x, z] = line[0], yaw = Math.atan2(x - line[1][0], z - line[1][1]), A = new Avatar({ ...sim.store.data.look, ...look }), who = new Rider(A), w = W.surface(x, z);
    v.place(x, w.water ? w.y : W.floor(x, z, w.y + 1).y, z, yaw); v.live = true; v.age = 9; v.push(v0); v.IDLE = IDLE;
    sim.stage.scene.add(v.model.root, A.root);
    return (sim.extras ??= []).push({ v, A }), { v, A, line, drive(dt, want, H, far = 9) { const go = v.speed < want ? 1 : 0; v.update(dt, { ...IDLE, fwd: go, boost: want > v.def.top, side: H.follow(v, line, far) }); who.ride(dt, v, false); if (v.def.closed) A.root.visible = false; } };
  },
  /** No car of the traffic on this piece of road. */
  clear(x0, x1, z0, z1) { const T = sim.game.street.traffic; for (const c of [...T.cars]) { const p = c.pose ?? c; if (c.x > x0 && c.x < x1 && c.z > z0 && c.z < z1) T.remove(c); } },
  rider: '/src/game/ride/rider.ts',
  /** On the grid of a course. A driver who knows it holds the wheel: the bots of the tests, through the controls of the vehicle. */
  async race(id) {
    const Q = sim.game.races, c = Q.find(id), dir = '/tests/sim/';
    for (let i = 0; i < 200 && !Q.gold[id]; i++) await new Promise((r) => setTimeout(r, 30));
    sim.store.data.xp = 9000; const g = Q.gold[id]; if (g) { sim.store.data.best[`race:${id}`] = g.t; Q.shelf.get = (k) => (k === id ? g : null); } sim.settings.raceAgainst = 'best'; sim.settings.hints = true;
    Q.begin(id, false); const r = (this.r = Q.on);
    if (c.kind === 'water') { const { Pilot, plain } = await import(dir + 'pilot.mjs'), L = (await import(dir + 'lines.json')).default[id]; this.bot = new Pilot(c, L ?? plain(c)); } else {
      const at = location.origin, src = (await (await fetch(dir + 'airbot.mjs?raw')).text()), raw = JSON.parse(src.slice(src.indexOf('"'), src.lastIndexOf('"') + 1)).replace(/import \{ dice \} from '[^']+';/, 'const dice = () => Math.random;').replace(/'..\/..\/src\/([^']+)'/g, (_, f) => `'${at}/src/${f}.ts'`);
      const A = await import(URL.createObjectURL(new Blob([raw], { type: 'text/javascript' }))), P = (await import(dir + 'airplans.json')).default[id]; this.bot = new A.Bot(sim.world, c, A.plan(P));
    }
    return r;
  },
  /** The driver's hands in this picture. */
  wheel(dt = 1 / 30) { const r = this.r; if (r.state === 'run') { const v = r.v; v.auto = r.course.kind === 'air' ? this.bot.drive(v, r.next, dt) : this.bot.drive(v, dt, r.next); } },
  /** Race on without filming until so many seconds of the clock. */
  async until(t) { const r = this.r; for (let i = 0; i < 9000 && (r.state !== 'run' || r.t < t) && r.state !== 'over'; i++) { if (r.state === 'lights' && r.left < 0.1) R.keys('KeyW'); else R.keys(); this.wheel(); if (i % 10 === 0) await R.ready(260); sim.advance(1 / 30, 1 / 30); } R.keys(); },
  /** The ghost so many seconds further on. */
  shift(s) { const q = this.r.rival, at = q.at.bind(q); q.at = (t) => at(t + s); },
  /** On the grid of a course. A driver who knows it holds the wheel: the bots of the tests, through the controls of the vehicle. */
  async race(id) {
    const Q = sim.game.races, c = Q.find(id), dir = '/tests/sim/';
    for (let i = 0; i < 200 && !Q.gold[id]; i++) await new Promise((r) => setTimeout(r, 30));
    const g = Q.gold[id]; if (g) { sim.store.data.best[`race:${id}`] = g.t; Q.shelf.get = (k) => (k === id ? g : null); } sim.settings.raceAgainst = 'best'; sim.settings.hints = true;
    Q.begin(id, false); const r = (this.r = Q.on);
    if (c.kind === 'water') { const { Pilot, plain } = await import(dir + 'pilot.mjs'), L = (await import(dir + 'lines.json')).default[id]; this.bot = new Pilot(c, L ?? plain(c)); } else {
      const at = location.origin, src = (await (await fetch(dir + 'airbot.mjs?raw')).text()), raw = JSON.parse(src.slice(src.indexOf('"'), src.lastIndexOf('"') + 1)).replace(/import \{ dice \} from '[^']+';/, 'const dice = () => Math.random;').replace(/'..\/..\/src\/([^']+)'/g, (_, f) => `'${at}/src/${f}.ts'`);
      const A = await import(URL.createObjectURL(new Blob([raw], { type: 'text/javascript' }))), P = (await import(dir + 'airplans.json')).default[id]; this.bot = new A.Bot(sim.world, c, A.plan(P));
    }
    return r;
  },
  /** The driver's hands in this picture. */
  wheel(dt = 1 / 30) { const r = this.r; if (r.state === 'run') { const v = r.v; v.auto = r.course.kind === 'air' ? this.bot.drive(v, r.next, dt) : this.bot.drive(v, dt, r.next); } },
  /** Race on without filming until so many seconds of the clock. */
  async until(t) { const r = this.r; for (let i = 0; i < 9000 && (r.state !== 'run' || r.t < t) && r.state !== 'over'; i++) { if (r.state === 'lights' && r.left < 0.1) R.keys('KeyW'); else R.keys(); this.wheel(); if (i % 10 === 0) await R.ready(260); sim.advance(1 / 30, 1 / 30); } R.keys(); },
  /** The ghost so many seconds further on, and so many metres to the left. */
  shift(s, left = 0) { const q = this.r.rival, at = q.at.bind(q); q.at = (t) => { const p = at(t + s); p.x -= Math.cos(p.yaw) * left; p.z += Math.sin(p.yaw) * left; return p; }; },
  /** The player on a vehicle that is already on its way. */
  mount(id, x, z, yaw, v0 = 0) { sim.store.data.xp = Math.max(sim.store.data.xp, this.save?.xp ?? 0); const v = sim.garage.board(id, x, z, yaw); v.age = 9; if (v0) v.push(v0); return v; },
  /** Under way for so many seconds before the first picture, until the rider sits: `go` is what the hands do. */
  async warm(seconds, go, ...rest) { for (let i = 0; i < seconds * 30; i++) { go?.(i / 30); for (const e of rest) e(1 / 30); if (i % 8 === 0) await R.ready(260); sim.advance(1 / 30, 1 / 30); } },
  /** A camera that goes along with vehicle v: ahead, right and up in metres from its middle, looking at a point given the same way. */
  beside(v, [f, s, h], [a, b, k], fov, roll) { const p = v.forward(f, s), q = v.forward(a, b); R.look([p[0], v.y + h, p[1]], [q[0], v.y + k, q[1]], fov, roll); },
};
const third = { foot: 'third', ride: 'third' }, day = (h) => `2026-06-20T${h}:00-05:00`;
const xp = 2860; // before the wieners stand: the bus comes with 3,000

module.exports = [
  // The garage, card by card on half beats, and the bike on the last one.
  { ...hands, id: '401-garage', date: day('09:10'), save: { xp, camera: third },
    async setup() { await R.go(-430, -3105, -0.8); await this.luck(41); await this.run(0.5); this.tidy(); sim.store.data.known = ['jetpack']; },
    frame(t) {
      if (t >= 0.03 && !this.open) { this.open = true; R.tap('KeyG'); }
      const L = [...document.querySelectorAll('.pane.garage button')]; if (!L.length) return;
      this.style0 ??= (this.style('.pane.garage button { transition: transform .12s; } .pane.garage button.film-on { transform: scale(1.07); z-index: 2; box-shadow: 0 0 0 3px #b3ddf2, 0 12px 30px #0008; }'), 1);
      const order = [13, 12, 11, 8, 5, 3, 0], n = Math.min(order.length - 1, Math.floor((t - 0.02) / 0.25)); L.forEach((b, i) => b.classList.toggle('film-on', i === order[n]));
      this.note = L.length;
    } },

  // The 606, eastbound: the bike is called with its key, and the e-scooter goes by.
  { ...hands, id: '402-bike', date: day('09:15'), save: { xp, camera: third },
    async setup() {
      const { midZ, pathY } = await import('/src/landmarks/exteriors/bloomingdale/line.ts'), x0 = -2266, line = Array.from({ length: 34 }, (_, i) => [x0 - 40 + i * 6, midZ(x0 - 40 + i * 6) + 0.9]), P = sim.player; this.line = line;
      await R.go(x0, midZ(x0), -Math.PI / 2); await this.luck(42); this.s = await this.extra('scooter', line.map(([x, z]) => [x, z - 1.8]), 11.6, { top: 'stripe', hair: 'long' });
      const x1 = x0 - 6; Object.assign(P, { x: x1, y: pathY(x1) + 0.05, z: midZ(x1) + 0.9, vx: 0, vy: 0, vz: 0, grounded: true, yaw: -Math.PI / 2 }); const q = this.s.v, x2 = x1 - 13.5; q.place(x2, pathY(x2) + 0.05, midZ(x2) - 0.9, -Math.PI / 2); q.push(11.6);
      await this.warm(0.9, () => { R.keys('KeyW'); this.aim(-Math.PI / 2, 0); }, (dt) => this.s.drive(dt, 11.6, this, 7));
    },
    frame(t, dt) {
      if (!t) this.camera(0); this.s.drive(dt, 11.6, this, 7); const v = sim.garage.current;
      if (t < 0.1) R.keys('KeyW'); else if (!this.on) { this.on = true; R.keys(); R.tap('Digit1'); } else if (v) { if (!this.v) { this.v = v; v.push(3.4); } this.stick(0.6, this.follow(v, this.line, 7)); }
      const P = sim.player; this.note = [P.x, P.y, P.z, v?.speed, this.s.v.x]; },
    camera(t) { const P = sim.player, g = P.y, [f, s, h, a, k] = this.way([[0, 2.6, 3.6, 0.7, 0.1, 0.95], [1.83, 3.6, 3.0, 0.8, 0.2, 0.95]], t); this.x ??= P.x; this.x += (P.x - this.x) * (t ? 0.5 : 1); R.look([this.x + f, g + h, P.z + s], [this.x + a, g + k, P.z - 0.4], 50); } },

  // Wells Street, northbound, along the sunny side and past the iron arch of Old Town.
  { ...hands, id: '403-scooter', date: day('09:20'), save: { xp, camera: third },
    async setup() { await R.go(1277, 1020, 0); await this.luck(43); this.line = [[1274.8, 1120], [1274.1, 1062], [1273.5, 1027], [1273, 998], [1272.8, 960]]; this.v = this.mount('scooter', 1274.1, 1062, 0, 11); await this.warm(2.0, () => this.go()); },
    go() { this.clear(1273.4, 1281, 940, 1130); R.keys('ShiftLeft'); this.stick(0.6, this.follow(this.v, this.line, 7)); },
    frame(t) { if (!t) this.camera(0); this.go(); this.note = [this.v.x, this.v.z, this.v.speed]; },
    camera(t) { this.beside(this.v, this.way([[0, 3.6, 0.7, 0.75], [0.9, 2.9, 1.0, 0.8], [1.83, 1.3, 1.35, 1.0]], t), this.way([[0, -0.4, -0.45, 1.2], [1.83, 0.4, -0.5, 1.15]], t), 60); } },

  // The six corners: from North Avenue over Damen into Milwaukee Avenue, the Flat Iron behind.
  { ...hands, id: '404-moped', date: day('09:30'), save: { xp, camera: third },
    async setup() {
      await R.go(-2275, 1062, -1.2); await this.luck(44);
      this.line = [[-2350, 1058.5], [-2292, 1058.5], [-2282, 1061.5], [-2276, 1070], [-2269, 1081], [-2256, 1094], [-2200, 1150]];
      this.v = this.mount('moped', -2311, 1058.5, -Math.PI / 2, 12.5); this.cab = await this.extra('cab', [[-2324, 1058], ...this.line.slice(1)], 13.5, {}); await this.warm(2.6, () => this.go(), (dt) => this.cab.drive(dt, 13.5, this, 9));
    },
    go() { this.clear(-2370, -2190, 1000, 1160); R.keys(); this.stick(0.6, this.follow(this.v, this.line, 7)); },
    frame(t, dt) { if (!t) this.camera(0); this.go(); this.cab.drive(dt, 13.5, this, 9); this.note = [this.v.x, this.v.z, this.v.speed]; },
    camera(t) { const v = this.v, [x, z, h] = this.way([[0, -2276.2, 1080.5, 0.7], [1.83, -2271, 1086.5, 0.8]], t), g = sim.world.surface(x, z).y; R.look([x, g + h, z], [v.x + 0.3, g + 1.45, v.z], 40); } },

  // Under the tracks at Webster Avenue, with a train on them.
  { ...hands, id: '405-cab', date: day('09:40'), save: { xp, camera: third },
    async setup() {
      await R.go(-262, -194.5, -Math.PI / 2); await this.luck(45); this.line = [[-310, -194.4], [40, -194.4]]; this.v = this.mount('cab', -291, -194.4, -Math.PI / 2, 14); await this.warm(1.6, () => this.go()); R.keys();
      const T = sim.game.trains, l = T.lines[1], s = l.nearest(-229, -196).s; let t = 0; while (l.pos(t) < s + 20) t += 0.05; T.fleet.clock = l.phase + 200 * T.HEADWAY + t - 0.4; this.y = this.v.y;
    },
    go() { this.clear(-310, -120, -199.4, -190); this.stick(0.6, this.follow(this.v, this.line, 12)); },
    frame(t) { if (!t) this.camera(0); this.go(); R.keys(...(t > 0.2 ? ['ShiftLeft'] : [])); this.note = [this.v.x, this.v.speed]; },
    camera(t) { const v = this.v, [d, h, k, f] = this.way([[0, 5.6, 0.75, 1.3, 60], [0.9, 7.4, 0.8, 3.0, 62], [1.83, 11, 1.0, 6.5, 64]], t); R.look([v.x - d, this.y + h, v.z + 1.1], [v.x + 6, this.y + k, v.z - 0.4], f); } },

  // Clark Street by The Wieners Circle: the place is new, so points come in.
  { ...hands, id: '406-hotdog', date: day('09:50'), save: { xp, camera: third, places: ['wrigley', 'northbeach'], hoods: ['Lincoln Park', 'Lake View'] },
    async setup() { await R.go(516, -1160, -2.8); await this.luck(46); this.line = [[492.4, -1215], [506.4, -1184.1], [513, -1169.1], [532, -1124.4], [540, -1106], [553, -1086]]; this.v = this.mount('hotdog', 504.5, -1188, -2.74, 11); await this.warm(2.45, () => this.go()); this.tidy(); const q = sim.game.explore; q.update = ((f) => function (...a) { if (!SHOT.found) a[5] = true; return f.apply(this, a); })(Object.getPrototypeOf(q).update); },
    go() { this.clear(470, 570, -1215, -1060); R.keys(); this.stick(0.42, this.follow(this.v, this.line, 12)); },
    frame(t) { if (!t) this.camera(0); this.go(); if (t >= 0.13 && !this.found) { this.found = true; sim.game.explore.place = null; sim.game.explore.wait = 0; } this.note = [this.v.x, this.v.z, this.v.speed, sim.store.data.xp]; },
    camera(t) { this.beside(this.v, this.way([[0, 4.2, 2.6, 0.7], [1.83, 3.2, -0.0 + 3.2, 0.85]], t).map((q, i) => (i === 1 ? -q : q)), [-0.6, 0.5, 1.25], 60); } },

  // The Drive, under the steel arch at North Avenue: one more place, the points are enough, and there is the bus.
  { ...hands, id: '407-bus', date: day('10:00'), save: { xp: 2960, camera: third, places: ['wrigley', 'northbeach', 'wieners', 'passerelle'], hoods: ['Lincoln Park', 'Lake View'] },
    async setup() {
      await R.go(1808, 383, -2.75); await this.luck(47); this.line = [[1700, -10], [1743, 182], [1787, 323], [1808, 383], [1862, 518], [1910, 640]]; this.v = this.mount('hotdog', 1834, 449, -2.77, 20); await this.warm(1.7, () => this.go()); this.tidy(); sim.store.data.known = sim.store.data.known.filter((k) => k !== 'bus');
    },
    go() { this.clear(1690, 1930, -10, 660); R.keys(); this.stick(0.6, this.follow(this.v, this.line, 16)); },
    frame(t) {
      if (!t) this.camera(0); if (t < 0.5) this.go();
      if (t >= 0.03 && !this.found) { this.found = true; sim.game.progress.gain(50); for (const w of sim.hud.waiting) if (w.news) w.news.at -= 900; }
      if (t >= 0.5 && !this.called) { this.called = true; const o = this.v; R.tap('Digit0'); this.o = [o.x, o.y, o.z, o.yaw]; }
      const v = sim.garage.current; if (this.o && v && v !== this.v) { v.place(...this.o); v.push(17); this.v = v; } if (this.called) this.go();
      this.note = [this.v.x, this.v.z, this.v.def.id, sim.store.data.xp, document.querySelector('.notes')?.textContent];
    },
    camera(t) { const v = this.v, [f, s, h, k] = this.way([[0, 6, 13, 6.5, 1.2], [1.83, 11, 12, 2.6, 1.9]], t); this.beside(v, [f, s, h], [2, -2, k], 58); } },

  // Belmont, northbound Brown Line: it comes to a stop right before the lens. The timetable runs a little faster here, or the doors would still be shut at the cut.
  { ...hands, id: '408-platform', date: day('17:30'), save: { xp, camera: third }, settings: { life: 2 },
    async setup() {
      const T = sim.game.trains, st = (this.st = T.stations.find((s) => s.plan.id === 'belmont')), l = T.lines[0], h = l.halts.find((k) => k.id === 'belmont'), P = sim.player;
      await R.go(...st.world(41, 8.6), 0); await this.luck(48); this.c0 = l.phase + 200 * T.HEADWAY + h.from; T.fleet.clock = this.c0 - 60; for (let i = 0; i < 50; i++) { sim.advance(1, 1 / 15); await R.ready(260); } T.fleet.clock = this.c0 - 7;
      const [x, z] = st.world(40.9, 8.9); Object.assign(P, { x, z, y: (this.y = st.height(st.plan.plats[0], 40.9, 8.9)), vx: 0, vy: 0, vz: 0, grounded: true, yaw: -Math.PI / 2 }); sim.advance(0.4, 1 / 30);
    },
    frame(t, dt) { if (!t) this.camera(0); const [c] = R.at([[0, -6.2], [0.95, -1.4], [1.35, 1.9], [2.4, 2.8]], t, false); sim.game.trains.fleet.clock = this.c0 + c - dt; if (t > 1.2 && !this.on) { this.on = true; R.tap('KeyE'); } if (t > 1.25) R.keys('KeyW'); const tr = sim.game.trains.fleet.list.find((k) => k.near < 40 && k.line.index === 0); this.note = [tr?.open, !!sim.game.trains.ride.trip, sim.game.prompts.current?.label]; },
    camera(t) { const [u, v, h, a, b, c] = this.way([[0, 50.5, 10.1, 1.6, 20, 11.4, 1.5], [2.33, 49.6, 9.7, 1.6, 20, 12.4, 1.3]], t), p = this.st.world(u, v), q = this.st.world(a, b); R.look([p[0], this.y + h, p[1]], [q[0], this.y + c, q[1]], 54); } },

  // The Brown Line past Sedgwick, around the curve: the other train goes by, and downtown stands in the window.
  { ...hands, id: '409-inside', date: day('17:35'), save: { xp, camera: third }, fly: true,
    async setup() {
      const T = sim.game.trains, [m, l] = T.lines; await R.go(1000, 1072, 0); await this.luck(49);
      const when = (l, x, z, a) => { const s = l.nearest(x, z).s; let t = 0; while (l.pos(t) < s + a) t += 0.03; return t; };
      T.fleet.clock = this.c0 = l.phase + 201 * T.HEADWAY + when(l, 1050, 1126, 7.5); m.phase = this.c0 - 1.6 - 200 * T.HEADWAY - when(m, 1053, 1126, 0); this.l = l; T.fleet.update(0); this.camera(0); await R.ready(); await this.warm(1);
      T.fleet.clock = this.c0;
    },
    camera(t) {
      const T = sim.game.trains.fleet, tr = (this.tr ??= T.list.find((k) => k.line === this.l && k.run === 201 /* a full one */)); if (!tr) return; const q = (this.q ??= {}), s = tr.s; tr.line.car(s + ((tr.cars - 1) / 2 - 3) * 14.95, q);
      const at = (f, r, h) => [q.x + Math.cos(q.a) * f + Math.sin(q.a) * r, q.y + 1.1 + h + Math.sin(q.p) * f, q.z - Math.sin(q.a) * f + Math.cos(q.a) * r], [f, r, h, a, b, k] = this.way([[0, -2.4, 0.22, 1.6, 1.5, -1.5, 1.25], [2.33, -2.15, 0.0, 1.55, 1.9, -1.6, 1.3]], t); R.look(at(f, r, h), at(a, b, k), 64); this.note = [q.x, q.z, q.a, tr.v]; } },

  // From the paving over the sand into the lake, Oak Street Beach.
  { ...hands, id: '410-hover', date: day('18:20'), save: { xp: 5000, camera: third },
    async setup() { await R.go(2176, 1777, -Math.PI / 2); await this.luck(50); this.line = [[2140, 1777], [2300, 1777]]; this.v = this.mount('hover', 2166, 1777, -Math.PI / 2, 4); await this.warm(1.4, () => this.stick(0.3, 0)); this.v.place(2178, this.v.y, 1777, -Math.PI / 2); this.v.push(29); },
    frame(t) { if (!t) this.camera(0); R.keys('ShiftLeft'); this.stick(0.6, this.follow(this.v, this.line, 14, 0.42, 4.5)); this.note = [this.v.x, this.v.z, this.v.speed]; },
    camera(t) { const v = this.v, [x, z, h] = this.way([[0, 2201, 1785, 0.9], [1.33, 2215, 1784, 0.75]], t), y = sim.world.surface(2230, 1790).y; R.look([x, y + h, z], [v.x + 1, v.y + 1.1, v.z], 50); } },

  // Belmont Harbor, close past the bow of a boat at its dock.
  { ...hands, id: '411-boat', date: day('18:25'), save: { xp: 5000, camera: third },
    async setup() { await R.go(960, -2850, 1.94); await this.luck(51); this.line = [[1030, -2878], [882, -2824], [845, -2800], [840, -2740]]; this.v = this.mount('boat', 1008, -2870, 1.94, 17); await this.warm(1.6, () => this.go()); },
    go() { R.keys('ShiftLeft'); this.stick(0.6, this.follow(this.v, this.line, 16, 0.5, 3)); },
    frame(t) { if (!t) this.camera(0); this.go(); this.note = [this.v.x, this.v.z, this.v.speed]; },
    camera(t) { const v = this.v, u = [-0.94, 0.342], o = [975 + u[0] * 5 * t, -2857.9 + u[1] * 5 * t], x = o[0] + 0.342 * 3.3, z = o[1] + 0.94 * 3.3, y = sim.world.surface(x, z).y; R.look([x, y + 0.6, z], [v.x + u[0] * 1.5, v.y + 0.9, v.z + u[1] * 1.5], 62); } },

  // Off Oak Street, over the lens.
  { ...hands, id: '412-jetski', date: day('18:30'), save: { xp: 5000, camera: third },
    async setup() { await R.go(2380, 1560, 0.2); await this.luck(52); this.v = this.mount('jetski', 2400, 1640, 0.25, 21); await this.run(0.4, () => R.keys('KeyW', 'ShiftLeft')); this.v0 = [this.v.x, this.v.z, this.v.yaw, this.v.y]; },
    frame(t) { if (!t) this.camera(0); R.keys('KeyW', 'ShiftLeft', ...(t > 0.25 && t < 0.5 ? ['Space'] : [])); this.note = [this.v.x, this.v.y - this.v0[3], this.v.speed]; },
    camera(t) { const [x0, z0, a, y] = this.v0, f = 19, s = 1.6, x = x0 - Math.sin(a) * f + Math.cos(a) * s, z = z0 - Math.cos(a) * f - Math.sin(a) * s, v = this.v; R.look([x, y + 0.45, z], [v.x, v.y + 1.0, v.z], 52); } },

  // South Pond: the calmest second of the day. The ducks are faster.
  { ...hands, id: '413-swan', date: day('18:35'), save: { xp: 5000, camera: third },
    async setup() {
      await R.go(1475, 300, -1.5); await this.luck(53); this.v = this.mount('swan', 1489, 331, Math.PI / 2, 1.6); await this.warm(1.7, () => R.keys('KeyW')); this.at0 = [this.v.x, this.v.z];
      const [{ Ducks }, { span }] = await Promise.all([import('/src/landmarks/gap/duck.ts'), import('/src/landmarks/gap/span.ts')]), d = new Ducks(span(sim.game)); d.start(5); this.ducks = d.all;
    },
    /** One behind the other, like people late for work. */
    row(t) { const [x, z] = this.at0, y = sim.world.surface(x, z).y; this.ducks.forEach((m, i) => { m.visible = true; m.scale.setScalar(i ? 0.95 : 1.15); m.position.set(x + 1.6 + i * 0.78 - 3.7 * t, y + 0.015 * Math.sin(9 * t + i), z - 6.6 + 0.16 * Math.sin(i * 2.4 + 5 * t)); m.rotation.set(0.07 * Math.sin(13 * t + i), Math.PI, 0); if (Math.random() < 0.4) sim.game.fx.foam.add(m.position.x + 0.3, y + 0.03, m.position.z, 0.13, 1.2, 0.5, 0.4); }); },
    frame(t) { this.row(t); if (!t) this.camera(0); R.keys('KeyW'); this.note = [this.v.x, this.v.z, this.v.yaw]; },
    camera(t) { const [x, z] = this.at0, y = sim.world.surface(x, z).y; R.look([x - 0.4 - 0.25 * t, y + 0.62, z - 10.2], [x - 0.8 - 0.25 * t, y + 1.25, z], 40); } },

  // Down the river at Goose Island, toward downtown.
  { ...hands, id: '414-heli', date: day('18:50'), save: { xp: 6000, camera: third },
    async setup() { await R.go(-640, 760, -2.7); await this.luck(54); const P = sim.player; P.y = 48; sim.garage.summon('jetpack'); sim.garage.summon('heli'); await this.warm(2.4, (t) => this.turn(t - 2.4)); this.v = sim.garage.current; },
    turn(t) { R.keys('KeyW', 'ShiftLeft'); this.aim(-2.85 + 0.42 * t, -0.1); },
    frame(t) { if (!t) this.camera(0); this.turn(t); this.note = [this.v.x, this.v.y, this.v.z, this.v.yaw]; },
    camera(t) { this.beside(this.v, this.way([[0, -9.5, 7, 3.2], [1.33, -8, 8.5, 1.8]], t), [6, -1.5, 0.2], 56); } },

  // Between the towers of the Gold Coast.
  { ...hands, id: '415-lcar', date: day('19:00'), save: { xp: 9000, camera: third, keys: ['beach', 'hamlin', 'walsh'] },
    async setup() { await R.go(1900, 1240, Math.PI); await this.luck(55); const P = sim.player; P.y = 96; sim.garage.summon('jetpack'); sim.garage.summon('lcar'); await this.run(2, () => this.go()); this.v = sim.garage.current; this.v0 = [this.v.x, this.v.y, this.v.z]; },
    go() { R.keys('KeyW', 'ShiftLeft'); this.aim(-2.9, -0.05); },
    frame(t) { if (!t) this.camera(0); this.go(); this.note = [this.v.x, this.v.y, this.v.z, this.v0]; },
    camera(t) { const v = this.v; if (!this.c) { const p = v.forward(6, 1.5); this.c = [p[0], v.y - 3.2, p[1]]; this.d = v.forward(60, 0); } R.look([this.c[0], this.c[1], this.c[2]], [this.d[0], this.c[1] + 5 - 2 * t, this.d[1]], 58); } },

  // Straight up. Then the camera goes on alone, until the city is a map with the lake in the corner.
  { ...hands, id: '416-up', date: day('19:10'), save: { xp: 5000, camera: third },
    async setup() { await R.go(1274, 984, -2.9); await this.luck(56); await this.run(0.6); sim.player.pitch = 0; this.y = sim.player.y; },
    frame(t) {
      if (t >= 0.03 && !this.on) { this.on = true; R.tap('Digit2'); } if (!t) this.camera(0);
      R.keys(...(t > 0.3 ? ['Space', 'ShiftLeft'] : [])); const v = sim.garage.current, P = sim.player; if (v && t > 0.3) { v.y = Math.max(v.y, this.y + (t < 1.5 ? 44 * ((t - 0.3) / 1.2) ** 2.1 : 44 + 34 * (t - 1.5))); P.y = v.y; } this.note = [P.y, sim.stage.camera.position.y]; },
    camera(t) {
      const P = sim.player, y0 = this.y, top = y0 + 44, u = Math.max(0, (t - 1.35) / 1.98), up = u * u * (800 * u + 40);
      const [b, s, h, p, f] = this.way([[0, 2.9, 0.9, 1.0, 0.06, 60], [0.8, 2.7, 0.8, 1.8, -0.25, 64], [1.4, 2.2, 0.4, 3.2, -0.86, 68], [1.7, 1.5, 0.2, 3.6, -1.36, 71], [2.0, 0.6, 0, 3.6, -1.54, 73], [3.33, 0, 0, 3.6, -1.555, 74]], t), a = -2.9 + 0.1 * t + 0.42 * R.ease(u) * u;
      const x = P.x + Math.sin(a) * b + Math.cos(a) * s + 800 * u ** 5, z = P.z + Math.cos(a) * b - Math.sin(a) * s, y = P.y + h + up; R.look([x, y, z], [x - Math.sin(a) * Math.cos(p) * 10, y + Math.sin(p) * 10, z - Math.cos(a) * Math.cos(p) * 10], f); } },

  // The start of the harbor sprint. The lights come every half second, for the beat.
  { ...hands, id: '701-lights', date: day('18:45'), save: { xp: 5000, camera: third },
    async setup() { await R.go(693, -3072, Math.PI + 0.72); await this.luck(61); await this.race('harbor'); this.shift(0.12, -3.2); this.tidy(); const r = this.r; for (let i = 0; i < 45; i++) { r.clock = 0.35; sim.advance(1 / 30, 1 / 30); } r.clock = 0.7 - 2 / 30; r.lit = 0; },
    frame(t, dt) { if (!t) this.camera(0); const r = this.r; if (r.state === 'lights') { r.clock += dt * 0.2; R.keys(...(r.left < 0.1 ? ['KeyW'] : [])); } else R.keys('KeyW'); this.wheel(); this.note = [r.state, r.lamps, r.t]; },
    camera(t) { const v = this.r.v; this.beside(v, this.way([[0, -6.5, 1.9, 1.7], [1.5, -5.6, 1.5, 1.55], [2.33, -6.6, 1.3, 1.9]], t), [12, 0.4, 2.2], 62); } },

  // Neck and neck with one's own best run, past the docks.
  { ...hands, id: '702-ghost', date: day('18:46'), save: { xp: 5000, camera: third },
    async setup() { await R.go(693, -3072, Math.PI + 0.72); await this.luck(62); await this.race('harbor'); await this.until(9); this.shift(0.21, -4.8); this.tidy(); },
    frame(t) { if (!t) this.camera(0); this.wheel(); const r = this.r; this.note = [r.next, r.t, r.v.x, r.v.z, r.v.speed]; },
    camera(t) { this.beside(this.r.v, this.way([[0, 20, 3.5, 1.5], [1.4, 18.5, 6.5, 1.2], [2.83, 15.5, 10, 1.3]], t), [2, 2.2, 0.6], 27); } },

  // The river at Cortland Street, the leaves on their way up.
  { ...hands, id: '703-bridge', date: day('19:00'), save: { xp: 5000, camera: third },
    async setup() { await R.go(-1634, -270, -1.2); await this.luck(43); await this.race('bridges'); await this.until(37); this.shift(0.3, 3); this.span = (await import('/src/landmarks/gap/span.ts')).span(sim.game); this.span.set(0.45); },
    frame(t, dt) { if (!t) this.camera(0); this.span.alarm = true; this.span.bars(dt, true); this.span.set(0.45 + 0.75 * R.ease((t + 0.5) / 3)); this.wheel(); const r = this.r; this.note = [r.next, r.t, r.v.x, r.v.z]; },
    camera(t) { this.beside(this.r.v, this.way([[0, -9, 2.6, 1.3], [2.33, -6.5, 2.0, 1.05]], t), [10, 0, 3.4], 62); } },

  // Rough water: over the first ramp, against the evening light.
  { ...hands, id: '704-waves', date: day('19:10'), save: { xp: 5000, camera: third }, weather: { wind: 14 },
    async setup() { await R.go(1902, -545, 0); await this.luck(64); await this.race('waves'); await this.until(5.6); },
    frame(t) { if (!t) this.camera(0); R.keys('ShiftLeft'); this.wheel(); const r = this.r; this.note = [r.next, r.t, r.v.x, r.v.y, r.v.z]; },
    camera(t) { const v = this.r.v, y = sim.world.surface(1950, -690).y; R.look([1946 - 2 * t, y + 1.5, -701 - 3 * t], [v.x, Math.max(y + 1.4, v.y + 0.7), v.z - 1.5], 20); } },

  // The swan boat derby, as serious as the rest.
  { ...hands, id: '705-swans', date: day('19:15'), save: { xp: 5000, camera: third },
    async setup() { await R.go(1452, 293, -Math.PI / 2); await this.luck(65); await this.race('swans'); this.s = await this.extra('swan', [[1452, 296.4], [1500, 292], [1540, 300]], 2, { top: 'green', hair: 'long' }); for (let i = 0; i < 30 * 12 && this.r.t < 6; i++) { this.go(); if (this.r.state === 'run') this.s.drive(1 / 30, 9, this, 8); if (i % 10 === 0) await R.ready(260); sim.advance(1 / 30, 1 / 30); } },
    go() { const r = this.r; R.keys(...(r.state === 'lights' && r.left < 0.1 ? ['KeyW'] : [])); this.wheel(); },
    frame(t, dt) { if (!t) this.camera(0); this.go(); this.s.drive(dt, 9, this, 8); this.note = [this.r.t, this.r.v.x, this.r.v.z, this.r.v.speed, this.s.v.x, this.s.v.z]; },
    camera(t) { this.beside(this.r.v, this.way([[0, 8.5, 4.4, 0.9], [1.33, 7.6, 4.6, 0.8]], t), [0.6, 1.4, 1.5], 46); } },

  // Two rings between the towers of the Gold Coast.
  { ...hands, id: '706-towers', date: day('19:30'), save: { xp: 5000, camera: third },
    async setup() { await R.go(2440, 1012, 1.5); await this.luck(44); await this.race('towers'); await this.until(12.1); this.shift(1.1, 12); this.tidy(); },
    frame() { this.wheel(); const r = this.r; this.note = [r.next, r.t, r.v.x, r.v.z, r.v.y]; } },

  // From a pylon: it comes, stands on its wing, and is gone.
  { ...hands, id: '707-pylons', date: day('19:40'), save: { xp: 5000, camera: third },
    async setup() { await R.go(1945, -330, 0); await this.luck(67); await this.race('pylons'); await this.until(11.15); this.shift(99); },
    frame(t) { if (!t) this.camera(0); this.wheel(); const r = this.r; this.note = [r.next, r.t, r.v.x, r.v.y, r.v.z, r.v.roll]; },
    camera(t) { const v = this.r.v, y = sim.world.surface(2045, -850).y, [x, h, z] = this.way([[0, 2033, 3.2, -838], [2.33, 2036, 2.6, -835]], t); R.look([x, y + h, z], [v.x, v.y + 0.6, v.z], 50); } },

  // The finish of the first laps: a gold one, one's own record goes down.
  { ...hands, id: '708-medal', date: day('19:45'), save: { xp: 5000, camera: third },
    async setup() { await R.go(2288, 868, 3.14); await this.luck(45); await this.race('oval'); const g = this.r.races.gold.oval; sim.store.data.best['race:oval'] = 63.48; await this.until(56.0); this.r.t += 1.83; this.shift(-1.4, 4); this.tidy(); },
    frame() { this.wheel(); const r = this.r; this.note = [r.state, r.t, r.next, r.result?.medal, r.result?.time]; } },

];
