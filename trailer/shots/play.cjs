// Play, with the interface on: bike, jetpack, boat, batting, the L, people, clothes, the map, and what XP unlocks.
// Everything here is done with what a player has: keys, the stick, the mouse and buttons. Only the moments are timed.

/** What the shots share. It goes into the page with each of them, so nothing in here may use this file. */
const hands = {
  /** The same people, cars and waves every time a shot is filmed, for as long as its numbers stay the same. */
  async luck(n) {
    const G = sim.game, L = G.street, { U } = await import('/src/render/materials.ts');
    while (!L.ready) await new Promise((r) => setTimeout(r, 10));
    let s = n * 7919; const roll = () => (s = (s * 16807) % 2147483647) / 2147483647;
    Math.random = roll; L.traffic.rnd = L.walkers.rnd = roll; L.last = [1e9, 1e9];
    U.uTime.value = 1000 + n; G.trains.fleet.clock = 36000 + n * 10;
  },
  dice(n) { let s = n * 7919; const roll = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) roll(); return roll; },
  /** Play on without filming: `each` is what the hands do. */
  async run(seconds, each) { for (let t = 0; t < seconds - 1e-6; t += 1 / 30) { each?.(t); await R.ready(this.near); sim.advance(1 / 30, 1 / 30); for (const k of R.up ?? []) sim.input.set(k, false); R.up = []; } },
  /** Nothing on the screen is left over from the way here, and no sign comes up that has nothing to do with the shot. */
  tidy() {
    const G = sim.game, H = sim.hud, D = sim.store.data, q = (s) => document.querySelector(s);
    H.say = () => {}; G.progress.check(); delete H.say; // what this much XP has unlocked is old news
    G.explore.said = { get: () => 1e12, set() {} }; D.xp = this.save.xp; G.trip = 0;
    for (const h of sim.atlas.hoods) if (Math.hypot(h.x - sim.player.x, h.z - sim.player.z) < 2500 && !D.hoods.includes(h.name)) D.hoods.push(h.name);
    for (const a of ['Lake Michigan', 'The lakefront']) if (!D.hoods.includes(a)) D.hoods.push(a);
    G.seen = -1; sim.input.lock = () => {};
    q('.notes').replaceChildren(); q('.gains').replaceChildren(); H.waiting.length = H.arriveQ.length = 0; H.arriveT = 0; q('.arrive').hidden = true;
    G.guide(); for (const a of document.getAnimations()) try { a.finish(); } catch { /* one without an end */ } // or the XP bar would still be on its way
  },
  /** How far to turn, -1 to 1, to follow a line of points: look `far` metres ahead and go there. `bend` is what the steering angle does. */
  steer(line, far, bend = 1, hold = 1) {
    const v = sim.garage.current, D = v.def, hyp = Math.hypot; let best = 1e9, at = 0, run = 0, to = line[line.length - 1];
    for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], l = hyp(bx - ax, bz - az), k = Math.min(1, Math.max(0, ((v.x - ax) * (bx - ax) + (v.z - az) * (bz - az)) / (l * l))), d = hyp(ax + (bx - ax) * k - v.x, az + (bz - az) * k - v.z); if (d < best) { best = d; at = run + k * l; } run += l; }
    run = 0;
    for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], l = hyp(bx - ax, bz - az); if (at + far <= run + l) { const k = (at + far - run) / l; to = [ax + (bx - ax) * k, az + (bz - az) * k]; break; } run += l; }
    let a = Math.atan2(v.x - to[0], v.z - to[1]) - v.yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
    const lock = Math.min(D.lock, Math.atan((D.grip * hold * D.base) / Math.max(1, v.speed * v.speed)));
    return Math.max(-1, Math.min(1, Math.atan((2 * Math.sin(a) * D.base) / far / bend) / lock));
  },
  /** A thumb on the stick: gas, and to the left. The stick has a dead zone. */
  thumb(gas, left) { const k = Math.abs(left) < 0.015 ? 0 : Math.sign(left) * (0.12 + 0.88 * Math.min(1, Math.abs(left) / 1.35)); sim.input.stick = [-Math.max(-0.78, Math.min(0.78, k)), gas]; },
  /** Turn the view with the mouse until it looks this way. */
  aim(yaw, pitch) { const P = sim.player, s = 0.0021 * sim.settings.sensitivity, d = Math.atan2(Math.sin(yaw - P.yaw), Math.cos(yaw - P.yaw)); sim.input.turn(-d / s, -(pitch - P.pitch) / s); },
  /** One more line for the style sheet, for this shot only. */
  style(t) { const e = document.createElement('style'); e.className = 'lab'; e.textContent = t; document.head.append(e); },
  /** The picture of a mouse pointer, which a filmed page does not have. */
  mouse(x, y, down) {
    let e = document.querySelector('.film-mouse');
    if (!e) { e = document.createElement('div'); e.className = 'film-mouse lab'; e.style.cssText = 'position:fixed;left:0;top:0;z-index:98;pointer-events:none;filter:drop-shadow(0 1px 2px #0008)'; e.innerHTML = '<svg width="23" height="33" viewBox="0 0 14 20"><path d="M1 1v15l3.6-3.3 2.3 5.6 2.5-1-2.3-5.5 4.9-.3z" fill="#111" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>'; document.body.append(e); }
    e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${down ? 0.86 : 1})`; e.style.transformOrigin = '0 0';
  },
};
const third = { foot: 'third', ride: 'third' };
/** What the Look page ends with. */
const flag = { skin: 'tan', hair: 'short', hairColor: 'brown', top: 'flag', bottom: 'jeans', hat: 'cap', glasses: 'none' };

module.exports = [
  // Along the lake toward downtown, on the Lakefront Trail.
  { ...hands, id: 'bike', seconds: 4, hud: true, date: '2026-06-20T07:40:00-05:00', save: { xp: 1240 }, weather: { temp: 71, feels: 71, wind: 7 },
    caption: { text: 'Walk or ride anywhere', at: 'high', from: 0.2 },
    points: [{ text: 'XP for exploring, quests and games', box: [246, 646], to: [203, 668], from: 1.2 }],
    line: [[2041.44, 1190.54], [2047.67, 1260.45], [2052.76, 1299.91], [2069.44, 1392.22], [2100.81, 1541.99]],
    ride() { R.keys('ShiftLeft'); this.thumb(0.6, this.steer(this.line, 9)); this.aim(-2.83, -0.045); },
    async setup() { await R.go(2054, 1307, -2.96); await this.luck(11); sim.garage.summon('bike'); await this.run(2.6, () => this.ride()); this.tidy(); },
    frame(t) { this.ride(); if (t >= 3 && !this.rang) { this.rang = true; R.tap('KeyH'); } } }, // the bell

  // Up from the corner of Wells Street and North Avenue.
  { ...hands, id: 'jetpack', seconds: 3, hud: true, date: '2026-06-20T08:20:00-05:00', save: { xp: 1262, camera: third }, weather: { temp: 73, feels: 73, wind: 8 },
    caption: { text: 'Fly over it', at: 'high', from: 0.2 },
    async setup() { await R.go(1270.5, 977, -2.9); await this.luck(12); sim.garage.summon('jetpack'); sim.player.pitch = 0.05; await this.run(1.2); this.tidy(); },
    frame(t) {
      if (t > 0.1) R.keys('Space', 'ShiftLeft');
      this.thumb(0.5 * R.ease((t - 0.9) / 1.6), 0);
      const [y, p] = R.at([[0, -2.92, 0.05], [0.5, -2.92, 0.04], [3, -2.86, -0.3]], t); this.aim(y, p);
    } },

  // Off Oak Street, the city behind.
  { ...hands, id: 'boat', seconds: 3, hud: true, date: '2026-06-20T09:00:00-05:00', save: { xp: 1285 }, weather: { temp: 75, feels: 75, wind: 9 },
    caption: { text: 'Take a boat out', at: 'high', from: 0.2 },
    ride(t) { R.keys('ShiftLeft'); this.thumb(0.6, 0.35); const [y, p] = R.at([[0, 2.38, -0.05], [3, 2.44, -0.06]], t); this.aim(y, p); },
    async setup() { await R.go(2460, 1480, 1.4); await this.luck(13); sim.garage.summon('boat'); sim.garage.current.yaw = 1.35; sim.player.yaw = 2.5; await this.run(3.4, () => this.ride(0)); this.tidy(); },
    frame(t) { this.ride(t); } },

  // Batting practice at Wrigley Field. The swing comes at the right moment, the rest is the game's own.
  { ...hands, id: 'batting', seconds: 5, hud: true, date: '2026-06-20T17:50:00-05:00', save: { xp: 1310, camera: third, quests: { homerun: 1 }, counts: { 'how:bat': 9 }, places: ['wrigley'] }, weather: { temp: 78, feels: 78, wind: 8, from: 215 },
    caption: { text: 'Step up to the plate', at: 'high', from: 0.8, to: 2.8 },
    async setup() {
      const { fromHome, YAW_OUT } = await import('/src/landmarks/wrigley/plan.ts'), { SWING } = await import('/src/landmarks/baseball/swing.ts'); this.SWING = SWING;
      await R.go(...fromHome(-1.2, 1.5), YAW_OUT); await this.luck(14); await this.run(0.6);
      const B = (this.B = sim.stage.scene.children.find((c) => c.name === 'ballgame').userData.batting);
      sim.store.data.counts['rounds:homer'] = 0; B.rnd = B.plate.rnd = this.dice(1); R.tap('KeyE'); await this.run(0.1);
      B.told = true; // the word about the wind has been said
      while (B.peek().phase !== 'pitch' || B.peek().t < 0.185) await this.run(1 / 30);
      this.tidy();
    },
    // A press may lie anywhere between two pictures. This one comes when the ring has just closed.
    frame(t, dt) {
      const B = this.B, P = B.plate, q = P.pitch, late = q && B.peek().phase === 'pitch' ? P.t + dt - (q.time - this.SWING + 0.03) : -1;
      if (q) { P.free = true; P.want.x = q.r; P.want.y = q.y - 0.07; } // as with W A S D
      if (late >= 0 && !this.swung) { this.swung = true; B.button.fake = late; R.tap('Space'); }
    } },

  // The Brown Line between Armitage and Sedgwick.
  { ...hands, id: 'ride', seconds: 3, hud: true, date: '2026-06-20T18:30:00-05:00', save: { xp: 1330, quests: { lride: 1 } }, weather: { temp: 78, feels: 78, wind: 8 },
    async setup() {
      const T = sim.game.trains, P = sim.player, l = T.lines[1], h = l.halts.findIndex((k) => k.id === 'armitage'), st = T.stations.find((s) => s.plan.id === 'armitage');
      await R.go(...st.world(...st.plan.door), 0); await this.luck(15); await this.run(0.4);
      T.fleet.clock = l.phase + 200 * T.HEADWAY + l.halts[h].from + 3; const [sx, sz] = st.world(0, 0); P.x = sx; P.z = sz; T.fleet.update(0);
      const tr = T.fleet.list.find((k) => k.line === l && k.halt === h); T.ride.board(tr, 3, -3.55, 0);
      T.fleet.clock += l.halts[h].to - tr.t + 27.5; T.ride.trip.next = h + 1; T.ride.trip.at = -1; await this.run(1.2); this.a0 = T.ride.trip.a; this.tidy();
    },
    frame(t) { const a = sim.game.trains.ride.trip.a - Math.PI / 2, [y, p] = R.at([[0, 1.1, -0.03], [3, 0.92, -0.03]], t); this.aim(a + y, p); } },

  // Gene, on the sand at North Avenue Beach.
  { ...hands, id: 'talk', seconds: 4, hud: true, date: '2026-06-20T18:55:00-05:00', save: { xp: 1345, camera: third, counts: { 'met:gene': 4 } }, settings: { fov: 56 }, weather: { temp: 77, feels: 77, wind: 8 },
    caption: { text: 'Talk to people', at: 'high', from: 0.2 },
    // To his left hand, where one sees both of them.
    walk() {
      const P = sim.player, x = 1989.02 - P.x, z = 557.78 - P.z, d = Math.hypot(x, z), way = Math.atan2(-x, -z) - P.yaw, go = Math.min(1, d / 0.3);
      if (d < 0.35) this.there = true; // and no stepping back and forth
      sim.input.stick = this.there ? [0, 0] : [-Math.sin(way) * go, Math.cos(way) * go];
    },
    async setup() { await R.go(1989.1, 551.5, -2.4); await this.luck(16); sim.player.pitch = -0.05; await this.run(1.2); await this.run(1.2, () => this.walk()); this.tidy(); },
    frame(t) {
      this.walk();
      if (t > 0.98 && !this.said) { this.said = true; R.tap('KeyE'); this.style('.prompt { display: none !important; }'); } // it would stand there for one more picture
      const [y, p] = R.at([[0, -2.4, -0.05], [4, -2.45, -0.07]], t); this.aim(y, p);
    } },

  // The window of The Wieners Circle.
  { ...hands, id: 'order', seconds: 3, hud: true, date: '2026-06-20T19:25:00-05:00', save: { xp: 1350, places: ['wieners'] }, settings: { fov: 90 }, weather: { temp: 77, feels: 77, wind: 7 },
    async setup() {
      const { builder } = await import('/src/landmarks/wieners/stand.ts'), B = builder(), [x, , z] = B.world(2.6, 0, -7.45); this.yaw = B.yaw(-1, 0);
      await R.go(x, z, this.yaw + 0.16, -0.1); await this.luck(17); await this.run(0.8); R.tap('KeyE'); await this.run(0.3); R.tap('Digit1'); await this.run(0.3); this.tidy();
    },
    frame(t) {
      if (t > 0.5 && !this.at) { this.at = 1; sim.game.question.step(1); }
      if (t > 0.98 && this.at === 1) { this.at = 2; R.tap('Digit1'); }
      const [y, p] = R.at([[0, 0.17, -0.12], [3, 0.12, -0.14]], t); this.aim(this.yaw + y, p);
    } },

  // The Look page.
  { ...hands, id: 'look', seconds: 3, hud: true, date: '2026-06-20T19:00:00-05:00', save: { xp: 2640, quests: { homerun: 1, lride: 1, hotdog: 1, dibs: 1, fish1: 1 }, camera: third }, weather: { temp: 77, feels: 77, wind: 7 },
    caption: { text: 'Make it yours', at: 'high', from: 0.2 },
    async setup() { await R.go(2110, 640, -0.4); await this.luck(18); await this.run(0.6); R.tap('KeyL'); await this.run(0.2); sim.game.studio = 3.0; await this.run(0.2); this.tidy(); this.n = 0; this.style('.film .cap.high { left: 52.8%; }'); },
    put: [['Striped tee', 'Shorts', 'Sunglasses'], ['No ketchup tee', 'Hot dog hat'], ['January parka', 'Beanie', 'Black pants', 'No glasses'], ['Dibs tee', 'Fedora', 'Khakis'], ['City flag tee', 'Ball cap', 'Jeans']],
    frame(t) {
      const n = Math.floor(t / 0.5 + 0.02);
      if (n > this.n) { this.n = n; for (const w of this.put[n - 1] ?? []) [...document.querySelectorAll('.pane.look button')].find((b) => b.textContent.trim() === w && !b.disabled)?.click(); }
      sim.game.studio = 3.0 + 0.12 * t;
    } },

  // The map: a pin on the Honeycomb, and there one stands.
  { ...hands, id: 'map', seconds: 3, hud: true, date: '2026-06-20T19:20:00-05:00', save: { xp: 2655, camera: third, look: flag, quests: { homerun: 1, lride: 1, hotdog: 1 }, places: ['wrigley', 'northbeach', 'wieners', 'zoo', 'belmontharbor', 'oakbeach', 'gallagher', 'chess'], hoods: ['Lake View', 'Lincoln Park', 'Old Town', 'Wrigleyville'] }, weather: { temp: 77, feels: 77, wind: 7 },
    caption: { text: 'Teleport anywhere', at: 'high', from: 0.05, to: 1.49 },
    async setup() { await R.go(2067, 655, 0.3); await this.luck(19); await this.run(1.6); this.tidy(); this.st = 0; R.tap('KeyM'); await this.run(0.1); const M = sim.menu.map; M.cx = 1640; M.cz = 266; M.s = 0.62; M.draw(); this.style('.film .cap.high { top: 134px; background: #17252fe8; border-radius: 8px; padding: 13px 24px 11px; text-shadow: none; } .veil.on { transition: none; }'); },
    frame(t) {
      const M = sim.menu.map, box = M.el.getBoundingClientRect(), px = (1463 - M.cx) * M.s + M.W / 2 + box.left, py = (240 - M.cz) * M.s + M.H / 2 + box.top;
      const b = M.goBtn.getBoundingClientRect(), bx = b.width ? b.left + b.width * 0.55 : px, by = b.width ? b.top + b.height * 0.6 : py;
      if (t >= 0.5 && this.st === 0) { this.st = 1; M.drop(px - box.left, py - box.top); M.draw(); }
      if (t >= 1.5 && this.st === 1) { this.st = 2; M.goBtn.click(); }
      const [x, y] = t < 0.55 ? R.at([[0, px + 210, py + 130], [0.42, px, py]], t) : R.at([[0.7, px, py], [1.35, bx, by]], t);
      this.mouse(x, y, Math.abs(t - 0.53) < 0.08 || Math.abs(t - 1.5) < 0.08); document.querySelector('.film-mouse').hidden = !sim.menu.isOpen;
      if (t > 1.51) { sim.input.stick = [0, 0.55 * R.ease((t - 1.7) / 0.5)]; this.y0 ??= sim.player.yaw; this.aim(this.y0 - 0.06 * R.ease((t - 1.6) / 1.6), -0.03); }
    } },

  // What XP unlocks, one second each.
  { ...hands, id: 'cab', seconds: 1, hud: true, caption: { text: 'Ten more vehicles to unlock', at: 'high', from: 0.1, to: 99 }, date: '2026-06-20T19:40:00-05:00', save: { xp: 2720 }, weather: { temp: 76, feels: 76, wind: 7 },
    line: [[1000, 988], [1500, 996]],
    ride(t) { R.keys('ShiftLeft'); this.thumb(0.6, this.steer(this.line, 14)); this.aim(-Math.PI / 2 - 0.5 + 0.12 * t, -0.13); },
    async setup() { await R.go(1095, 990, -Math.PI / 2); await this.luck(20); sim.garage.summon('cab'); await this.run(3, () => this.ride(0)); this.tidy(); },
    frame(t) { this.ride(t); } },
  { ...hands, id: 'hover', seconds: 1, hud: true, caption: { text: 'Ten more vehicles to unlock', at: 'high', from: -1, to: 99 }, date: '2026-06-20T19:55:00-05:00', save: { xp: 4120, look: flag }, weather: { temp: 76, feels: 76, wind: 7 },
    line: [[2302, 690], [2313, 770], [2322, 840], [2330, 920]],
    ride() { R.keys('ShiftLeft'); this.thumb(0.6, this.steer(this.line, 14, 0.42, 4.5)); },
    async setup() { await R.go(2304, 706, -2.98); await this.luck(21); sim.garage.summon('hover'); const v = sim.garage.current, wet = (d) => sim.world.surface(...v.forward(d)).water; await this.run(1.5, () => this.ride()); for (let i = 0; i < 120 && !wet(10.5); i++) await this.run(1 / 30, () => this.ride()); this.tidy(); },
    frame() { this.ride(); } },
  { ...hands, id: 'heli', seconds: 1, hud: true, caption: { text: 'Ten more vehicles to unlock', at: 'high', from: -1, to: 99 }, date: '2026-06-20T20:05:00-05:00', save: { xp: 5640 }, weather: { temp: 75, feels: 75, wind: 7 },
    // In a gentle turn: the machine follows the view a little late and leans into it.
    turn(t) { R.keys('KeyW', 'ShiftLeft'); this.aim(-2.55 - 0.5 * t, -0.1); },
    async setup() { await R.go(1860, 1330, -1.4); await this.luck(22); const P = sim.player; P.y = 118; sim.garage.summon('jetpack'); sim.garage.summon('heli'); await this.run(2.4, (t) => this.turn(t - 2.4)); this.tidy(); },
    frame(t) { this.turn(t); } },
  { ...hands, id: 'lcar', seconds: 1, hud: true, caption: { text: 'Ten more vehicles to unlock', at: 'high', from: -1, to: 0.95 }, date: '2026-06-20T20:20:00-05:00', save: { xp: 8110, keys: ['beach', 'hamlin', 'walsh'] }, weather: { temp: 74, feels: 74, wind: 6 },
    turn(t) { R.keys('KeyW', 'ShiftLeft'); this.aim(2.62 + 0.45 * t, -0.1); },
    async setup() { await R.go(2330, 1500, 1.5); await this.luck(23); const P = sim.player; P.y = 105; sim.garage.summon('jetpack'); sim.garage.summon('lcar'); await this.run(2.4, (t) => this.turn(t - 2.4)); this.tidy(); },
    frame(t) { this.turn(t); } },
];
