// Camera A: dawn, the first steps, the one corner through the year, the night.
const { way, dice, first, hands } = require('../kit.cjs');
const { luck, thumb, ...rest } = hands; // the rig asks a shot's own `thumb` where to draw the thumbs on the phone, so the stick must not come along
const kit = {
  ...rest, way, dice, frame: first,
  /** Put the player on whatever is highest here, such as a pier. */
  stand(x, z, yaw) { const P = sim.player; P.place(x, z, yaw); P.y = sim.world.floor(x, z, 20).y; P.vy = 0; P.grounded = true; P.eyeY = P.y + 1.66; },
  /** People for this one picture, each along a line at an even pace: { v: metres a second, line: [[x, z] ...], skip: metres done at the start, folk }. Their steps are the game's own. */
  cast(list) { this.who = list.map((w) => ({ ...w, q: sim.game.locals.extra({ x: w.line[0][0], y: 0, z: w.line[0][1], yaw: 0, mode: w.mode ?? 'walk', speed: w.v, phase: w.phase ?? 0.4, scale: w.scale ?? 1, keen: true, folk: w.folk }) })); this.play(0); },
  play(t) {
    for (const { q, v, line: L, skip = 0 } of this.who ?? []) {
      let left = skip + v * t, i = 1; for (; i < L.length - 1; i++) { const l = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (left < l) break; left -= l; }
      const [a, b] = [L[i - 1], L[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); q.x = a[0] + ((b[0] - a[0]) * left) / l; q.z = a[1] + ((b[1] - a[1]) * left) / l; q.y = sim.world.floor(q.x, q.z, sim.world.surface(q.x, q.z).y + 1.2).y; q.yaw = Math.atan2(a[0] - b[0], a[1] - b[1]);
    }
  },
  /** Gulls that fly where the camera wants them: each a line of [x, y, z], and the second of the shot in which it passes its middle point. */
  async gulls(list) {
    const [{ Gulls }, { Route, Trip }] = await Promise.all([import('/src/landmarks/animals/flock.ts'), import('/src/landmarks/animals/flight.ts')]), all = new Set(), P = Gulls.prototype, u = P.update;
    P.update = function (s) { all.add(this); return u.call(this, s); }; sim.advance(0.1, 1 / 30); P.update = u;
    const birds = [...all].flatMap((b) => b.all).sort((a, b) => Math.hypot(a.bird.x - sim.player.x, a.bird.z - sim.player.z) - Math.hypot(b.bird.x - sim.player.x, b.bird.z - sim.player.z));
    list.forEach(({ line, at }, k) => {
      const m = birds[k]; if (!m) return; const r = new Route(line, 9, false, 1), mid = line[line.length >> 1]; let i = 0, bd = 1e9; for (let j = 0; j < r.n; j++) { const d = Math.hypot(r.p[j * 3] - mid[0], r.p[j * 3 + 2] - mid[2]); if (d < bd) { bd = d; i = j; } }
      const e = line[line.length - 1], to = { x: e[0], y: e[1], z: e[2] }; m.trip = new Trip(r, 0, [0, 0, 0], { x: line[0][0], y: line[0][1], z: line[0][2] }, to, m.bird).skip(Math.max(1.8, r.t[i] - at)); m.at = to; m.goal = null; m.bird.pace = 0; m.bird.air = 1;
    });
    this.birds = birds.length;
  },
  /** Which way to look from here to there. */
  to(x, z) { const P = sim.player; return Math.atan2(P.x - x, P.z - z); },
};
const calm = { temp: 68, feels: 68, wind: 6, gust: 8 };

/** The corner of Armitage and Sheffield, the L behind it. All its shots are one walk of ten seconds and more over the crossing, one way of the camera. */
const corner = (id, n, date, weather, more = {}) => ({
  ...kit, id, n, date, weather, settings: { life: 2 }, save: { xp: 1240, camera: { foot: 'third', ride: 'third' } }, ...more,
  async setup() {
    const P = sim.player, G = sim.game, T = 1.5 + 2 * this.n;
    await R.go(-292.4, 199, Math.PI); await this.dice(61); this.y = sim.world.surface(-300, 212).y; sim.advance(5, 1 / 15);
    this.stand(-292.4, 202.9, Math.PI); P.pitch = 0;
    await this.run(T, () => this.walk()); await this.ready?.();
  },
  walk() {
    sim.input.stick = [0, 0.275]; this.aim(Math.PI, 0);
    const T = sim.game.street.traffic; for (const c of [...T.cars]) if (c.hx > 0.5 && c.x > -322 && c.x < -293 && Math.abs(c.z - 211) < 6) T.remove(c); // whoever waits at the light would stand under the camera
  }, // a stroll: the stick, not all the way
  frame(t) { if (!t) this.camera(0); this.walk(); this.each?.(t); },
  camera(t) { const k = 2 * this.n + t; R.look([-299.4 + 0.12 * k, this.y + 3.3 - 0.03 * k, 208.6 - 0.02 * k], [-225, this.y + 3.4, 206.8], 50); },
});

module.exports = [
  // ---------------------------------------------------------------- dawn --
  // From the lake over the posts of the breakwater, while the haze thins and the sun comes up.
  { ...kit, id: '101-lake', alone: true, date: '2026-06-21T05:06:00-05:00', weather: { cloud: 0.22, visibility: 2400, wind: 5, gust: 7 },
    async setup() { await R.go(2040, 400); await this.dice(31); sim.advance(4, 1 / 15); await this.gulls([
      { at: 3.0, line: [[2096.5, 4.6, 366.0], [2083.7, 3.7, 378.8], [2071.0, 3.3, 391.5], [2056.9, 3.9, 405.6], [2042.7, 6, 419.8]] },
      { at: 3.9, line: [[2088.0, 3.6, 389.1], [2072.3, 4.2, 399.6], [2056.5, 4.9, 410.0], [2037.8, 6, 422.4], [2019.2, 9, 434.8]] },
      { at: 2.2, line: [[2050, 11, 440], [2070, 9, 430], [2092, 8, 424], [2112, 9, 420], [2132, 11, 418], [2150, 12, 415]] },
    ]); },
    frame(t, dt) { if (!t) this.camera(0); V.base += dt * 1000 * 60 * 4.4; const w = sim.live.data.weather; w.visibility = 2400 + 13000 * R.ease(t / 4.6) ** 1.5; sim.live.data.at = Date.now(); sim.game.clock = 0; },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 2110, 1.0, 344, 2165, 20, 1100], [2.5, 2078, 1.7, 377, 2150, 24, 1100], [5.3, 2036, 4.6, 420, 2140, 22, 1100]], t); R.look([x, y, z], [a, b, c], 44); } },
  // Armitage Avenue toward the sun, up through the crowns.
  { ...kit, id: '102-street', alone: true, date: '2026-06-20T05:24:00-05:00', weather: { cloud: 0.2, ...calm }, settings: { life: 2 },
    async setup() {
      await R.go(78, 199); await this.dice(32); sim.advance(5, 1 / 15);
      this.cast([{ v: 1.5, line: [[78, 194.2], [104, 193.6]], folk: { skin: 0xc78a5f, hair: 0x2a2220, top: 0xcfe0ea, low: 0x5a6470, accent: 0xd9d2c0, wear: 0 } }, { v: 1.4, phase: 0.1, line: [[87, 208], [87.6, 190]], folk: { skin: 0xe3ad88, hair: 0xa9a7a3, top: 0xe8b23a, low: 0x4a5568, accent: 0xd9d2c0, wear: 0 } }]);
    },
    frame(t, dt) { if (!t) this.camera(0); this.play(t); V.base += dt * 1000 * 60 * 7; sim.live.data.at = Date.now(); sim.game.clock = 0; },
    camera(t) { const y = sim.world.surface(60, 204).y, [x, h, z, a, b, c] = this.way([[0, 52, 1.1, 204.6, 200, 6, 201], [1.6, 57, 2.6, 204.2, 200, 7, 201], [3.35, 64, 8.6, 203.4, 200, 9, 201]], t); R.look([x, y + h, z], [a, y + b, c], 48); } },
  // Past the fronts of Alta Vista Terrace, then up over their roofs.
  { ...kit, id: '103-house', alone: true, date: '2026-06-20T06:02:00-05:00', weather: { cloud: 0.2, ...calm }, settings: { life: 2 },
    async setup() {
      await R.go(-540, -3505); await this.dice(33); sim.advance(4, 1 / 15);
      this.cast([{ v: 1.45, line: [[-544.6, -3508.5], [-544.4, -3480]], folk: { skin: 0x9a6038, hair: 0x2a2220, top: 0x2f64a6, low: 0x3a3d42, accent: 0xe6d9b0, wear: 0 } }, { v: 1.2, phase: 0.7, line: [[-544.3, -3496.5], [-544.5, -3545]], folk: { skin: 0xe3ad88, hair: 0x7a5232, top: 0xd8a03a, low: 0x4a5568, accent: 0xd9d2c0, wear: 0 } }]);
    },
    frame(t) { if (!t) this.camera(0); this.play(t); },
    camera(t) { const y = sim.world.surface(-540, -3500).y, [x, h, z, a, b, c] = this.way([[0, -539.0, 2.0, -3482, -553, 3.6, -3497], [1.5, -538.6, 3.4, -3491, -553, 4.8, -3507], [3.35, -537.5, 15.5, -3499, -558, 7, -3526]], t); R.look([x, y + h, z], [a, y + b, c], 52); } },
  // Up from the edge of the roofs until all of them lie open, downtown behind.
  { ...kit, id: '104-roofs', fly: true, date: '2026-06-20T06:12:00-05:00', weather: { cloud: 0.18, visibility: 16000, wind: 6 },
    async setup() { await R.go(-1500, 1290); await this.dice(34); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, -1530, 19, 1262, -1280, 20, 1390], [0.9, -1514, 34, 1274, -1180, 14, 1430], [2, -1484, 72, 1296, -1000, 8, 1510], [3.35, -1440, 112, 1326, -760, 6, 1640]], t); R.look([x, y, z], [a, b, c], 50); } },

  // --------------------------------------------------------- first steps --
  // Down at the feet, up, and round from the lake to the beach house.
  { ...kit, id: '201-sand', date: '2026-06-20T07:20:00-05:00', weather: calm, settings: { life: 2 }, save: { camera: { foot: 'first', ride: 'third' } },
    async setup() { await R.go(2163, 611.5, -1.2); await this.dice(35); await this.run(1, () => this.aim(-0.95, -0.72));
      const f = (skin, hair, top, wear) => ({ skin, hair, top, low: 0x2b2e33, accent: 0xf1efe8, wear }); // two at their morning run
      this.cast([{ v: 2.9, line: [[2176.4, 629.3], [2150, 605.6]], folk: f(0x9a6038, 0x2a2220, 0xf0c040, 1024) }, { v: 2.9, phase: 0.15, line: [[2176.8, 630.9], [2149.6, 606.8]], folk: f(0xe3ad88, 0x7a5232, 0x3f8fb0, 1024) }]);
    },
    frame(t) { const [y, p] = R.at([[0, -0.95, -0.72], [0.4, -0.95, -0.7], [1.5, -1.3, 0.07], [2.9, -2.4, 0.05], [3.4, -2.44, 0.05]], t); this.aim(y, p); this.play(t); } },
  // From a walk to a run along the trail, the city behind.
  { ...kit, id: '203-run', date: '2026-06-20T07:30:00-05:00', weather: calm, settings: { life: 2 }, save: { camera: { foot: 'third', ride: 'third' } },
    line: [[2041.44, 1190.54], [2047.67, 1260.45], [2052.76, 1299.91], [2069.44, 1392.22]],
    head() { const P = sim.player, L = this.line, z = P.z + 5; let i = 1; while (i < L.length - 1 && L[i][1] < z) i++; const [ax, az] = L[i - 1], [bx, bz] = L[i], k = (z - az) / (bz - az); return this.to(ax + (bx - ax) * k, z); },
    async setup() { await R.go(2042.3, 1200, Math.PI); await this.dice(36); await this.run(1.4, () => { R.keys('KeyW'); this.aim(this.head(), 0); });
      this.cast([{ v: 2.8, line: [[2047.6, 1228], [2045.6, 1190]], folk: { skin: 0xc78a5f, hair: 0x2a2220, top: 0xf0c040, low: 0x2b2e33, accent: 0xf1efe8, wear: 1024 } }]); },
    frame(t) { if (!t) this.camera(0); this.play(t); if (t < 0.5) R.keys('KeyW'); else R.keys('KeyW', 'ShiftLeft'); this.aim(this.head(), 0); },
    camera(t) { const P = sim.player, [back, side, h] = this.way([[0, 3.6, -3.0, 1.55], [1.2, 3.9, -2.8, 1.5], [2.35, 5.2, -2.4, 1.45]], t); R.look([P.x + side, P.y + h, P.z + back - 7.2], [P.x + 0.2, P.y + 1.25, P.z + 0.4], 40); } },
  // Over the low wall onto the trail. The camera lies on the asphalt.
  { ...kit, id: '204-jump', date: '2026-06-20T07:30:00-05:00', weather: calm, settings: { life: 2 }, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(2028.4, 1216, -1.6); await this.dice(42); this.yaw = -1.7; await this.run(1.25, () => { R.keys('KeyW', 'ShiftLeft'); this.aim(this.yaw, 0); }); },
    frame(t) { if (!t) this.camera(0); R.keys('KeyW', 'ShiftLeft'); this.aim(this.yaw, 0); if (sim.player.x > 2040.1 && !this.j) { this.j = true; R.tap('Space'); } },
    camera(t) { const P = sim.player, y = sim.world.surface(2045, 1217).y, k = R.ease((t - 0.3) / 0.55), tx = 2039 + (P.x - 0.4 - 2039) * k, tz = 1217.4 + (P.z - 1217.4) * k; R.look([2046.2 + 0.4 * t, y + 0.45 + 0.1 * t, 1214.2 - 0.3 * t], [tx, y + 1.5 - 0.25 * k, tz], 56); } },
  // Up on the lifeguard's chair: along the ladder, past the red back rest and round, until lake and city lie behind.
  { ...kit, id: '205-chair', date: '2026-06-20T07:05:00-05:00', weather: calm, settings: { life: 2 }, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(2156.6, 641.9, -0.95); await this.dice(37); await this.run(0.3); },
    frame(t) { if (!t) this.camera(0); if (t >= 0.2 && !this.up) { this.up = true; R.tap('KeyE'); } },
    camera(t) { this.alone = t < 0.24; const y = sim.world.surface(2158, 641).y, [x, h, z, a, b, c] = this.way([[0, 2155.2, 0.45, 642.5, 2157.9, 2.3, 641.0], [0.55, 2154.4, 1.6, 641.0, 2157.9, 2.35, 641.0], [1.2, 2155.0, 2.8, 638.2, 2158.3, 2.4, 641.6], [2.35, 2156.5, 2.95, 636.7, 2158.9, 2.55, 641.6]], t); R.look([x, y + h, z], [a, y + b, c], 50); } },
  // Off the corner of the pier, the sun behind. From the water.
  { ...kit, id: '206-dive', date: '2026-06-20T07:15:00-05:00', weather: calm, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(1979, 360); await this.dice(38); this.yaw = -0.12; this.stand(1978.6, 361.2, this.yaw); await this.run(0.45, () => { R.keys('KeyW', 'ShiftLeft'); this.aim(this.yaw, 0); }); },
    frame(t) {
      if (!t) this.camera(0); const P = sim.player, F = sim.game.fx, r = () => Math.random() - 0.5;
      if (!this.wet && P.y < -0.1) { for (let i = 0; i < 110; i++) { const a = i * 2.4, v = 0.7 + 1.9 * Math.random(); F.add(P.x + Math.cos(a) * 0.3, 0.08, P.z + Math.sin(a) * 0.3, Math.cos(a) * v + P.vx * 0.35, 1.6 + 4.6 * Math.random(), Math.sin(a) * v + P.vz * 0.35, 1.1, 0.05 + 0.1 * Math.random(), 0xf2f9fb, 0.9, 0, 11); } for (let i = 0; i < 7; i++) F.add(P.x + r() * 0.8, 0.15, P.z + r() * 0.8, r() * 1.6, 1.2 + Math.random(), r() * 1.6, 0.45, 0.22, 0xf2f9fb, 0.4, 0.8, 5); F.foam.add(P.x, 0.05, P.z, 0.7, 2.4, 1.4, 0.8); } // the game makes no splash of its own here
      if (P.swimming || this.wet || P.y < -0.1) { this.wet = true; R.keys(); } else R.keys('KeyW', 'ShiftLeft'); if (P.z < 355.6 && !this.j) { this.j = true; R.tap('Space'); } this.aim(this.yaw, 0); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 1975.4, 0.6, 348.6, 1981, 3.4, 352.0], [0.8, 1975.5, 0.52, 348.4, 1982.5, 3.0, 349.4], [1.85, 1975.6, 0.42, 348.3, 1983.5, 1.2, 347.0]], t); R.look([x, y, z], [a, b, c], 60); } },
  // Swimming, the city behind.
  { ...kit, id: '207-swim', date: '2026-06-20T07:40:00-05:00', weather: calm, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(2024, 384, 0.12); await this.dice(39); await this.run(1.5, () => { R.keys('KeyW'); this.aim(0.12, 0); }); },
    frame(t) { if (!t) this.camera(0); R.keys('KeyW'); this.aim(0.12, 0); },
    camera(t) { const P = sim.player; this.s ??= [P.x, P.z]; const [x, z] = this.s, u = 1.9 * t; R.look([x - 1.5 - 0.12 * u, 0.5 + 0.05 * t, z - 3.7 - u], [x + 0.1 - 0.12 * u, 0.95, z - u], 40); } },
  // Up a ladder. The camera stands on the wall.
  { ...kit, id: '208-ladder', date: '2026-06-20T07:42:00-05:00', weather: calm, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(1719.5, 336.0, 1.9); await this.dice(40); sim.advance(6, 1 / 15); Object.assign(sim.player, { x: 1718.6, z: 335.6 }); for (let i = 0; i < 400 && !(sim.player.climb?.ladder && sim.player.y > 0.15); i++) await this.run(1 / 30, () => { R.keys('KeyW'); this.aim(1.9, 0); }); },
    frame(t) { if (!t) this.camera(0); R.keys('KeyW'); this.aim(1.9, 0); },
    camera(t) { const [x, h, z, a, b, c] = this.way([[0, 1715.0, 3.05, 332.9, 1717.6, 2.2, 335.4], [1.85, 1714.4, 3.45, 332.7, 1717.2, 2.9, 335.2]], t); R.look([x, h, z], [a, b, c], 52); } },
  // A seat by the water.
  { ...kit, id: '209-bench', date: '2026-06-20T07:50:00-05:00', weather: calm, settings: { life: 2 }, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(1483.4, 275.6, -2.48); await this.dice(41); await this.run(0.5); },
    frame(t) { if (!t) this.camera(0); if (t >= 0.03 && !this.e) { this.e = true; R.tap('KeyE'); } },
    camera(t) { const y = sim.world.floor(1481, 273, 8).y, [x, h, z, a, b, c] = this.way([[0, 1479.8, 1.2, 274.0, 1492, 1.35, 289], [1.85, 1479.2, 1.35, 273.5, 1492, 1.3, 289.4]], t); R.look([x, y + h, z], [a, y + b, c], 50); } },
  // ------------------------------------------- one corner through the year --
  corner('901-summer', 0, '2026-06-20T08:00:00-05:00', { temp: 71, feels: 71, wind: 6 }),
  corner('902-rain', 1, '2026-06-20T17:00:00-05:00', { kind: 'rain', text: 'Rain', cloud: 1, rain: 0.9, visibility: 6000, wind: 11, temp: 63, feels: 62 }),
  corner('903-fall', 2, '2026-10-20T16:30:00-05:00', { temp: 55, feels: 53, wind: 10, cloud: 0.25 }),
  corner('904-snow', 3, '2026-01-20T16:00:00-06:00', { kind: 'snow', text: 'Snow', cloud: 1, snow: 0.85, depth: 4, visibility: 4500, wind: 7, temp: 24, feels: 15 }),
  corner('905-night', 4, '2026-01-20T19:00:00-06:00', { kind: 'snow', text: 'Snow', cloud: 1, snow: 0.6, depth: 4, visibility: 6000, wind: 6, temp: 21, feels: 13 }),

  // The same corner, the interface on: the clock comes close.
  corner('906-now', 5, '2026-01-20T19:00:00-06:00', { kind: 'snow', text: 'Snow', cloud: 1, snow: 0.6, depth: 4, visibility: 6000, wind: 6, temp: 21, feels: 13 }, {
    hud: true, settings: { life: 2, minimap: true },
    ready() { const T = sim.game.street.traffic; for (const c of [...T.cars]) if (c.hx < -0.5 && c.x > -305 && c.x < -222 && Math.abs(c.z - 206) < 8) T.remove(c); /* one of them would drive through the words */ this.tidy(); this.style('.hud .corner:not(.tr), .hud .topkeys { visibility: hidden !important; } .tr { transform-origin: 100% 0; }'); },
    each(t) { const k = R.ease(t / 0.9), q = 0.03 * t; document.querySelector('.hud .tr').style.transform = `translate(${-300 * k}px, ${52 * k}px) scale(${1 + 1.5 * k + q})`; },
  }),

  // --------------------------------------------------------------- night --
  // The L over Webster Avenue, from the street, close to it. Somebody is on the way home.
  { ...kit, id: '1101-train', alone: true, date: '2026-06-20T22:30:00-05:00', weather: { cloud: 0.2, ...calm }, settings: { life: 2 },
    async setup() {
      await R.go(-206, -188); await this.dice(51); sim.advance(5, 1 / 15);
      // One that does not stop here. It is in the picture from the first moment to the last.
      const T = sim.game.trains, l = T.lines[3], n = l.nearest(-226, -194), v = l.pos(200) < l.pos(201) ? 1 : -1; let t = 0; while (t < 4000 && (l.pos(t) - n.s) * v < -16) t += 0.05;
      T.fleet.clock = l.phase + 200 * T.HEADWAY + t - 2; sim.advance(2, 1 / 30);
      this.cast([{ v: 1.35, line: [[-213, -189.2], [-245, -189.6]], folk: { skin: 0xe3ad88, hair: 0x7a5232, top: 0xd8a03a, low: 0x3a4250, accent: 0x8d3a32, wear: 4 } }, { v: 1.2, phase: 0.7, line: [[-216, -201], [-190, -200.4]], folk: { skin: 0x9a6038, hair: 0x2a2220, top: 0xcfe0ea, low: 0x3a3d42, accent: 0xd9d2c0, wear: 0 } }]);
    },
    frame(t) { if (!t) this.camera(0); this.play(t); },
    camera(t) { const y = sim.world.surface(-206, -190).y, [x, h, z, a, b, c] = this.way([[0, -200.5, 1.5, -195.6, -226, 4.7, -196.6], [1.3, -202, 1.8, -195.5, -226, 5.5, -196.8], [2.85, -204, 2.3, -195.3, -226, 6.2, -197]], t); R.look([x, y + h, z], [a, y + b, c], 36); } },
  // The city at night, over the water.
  { ...kit, id: '1102-title', alone: true, date: '2026-06-20T22:40:00-05:00', weather: { cloud: 0.15, ...calm },
    async setup() { await R.go(2330, 1500); await this.dice(52); },
    camera(t) { const [x, y, z] = this.way([[0, 3180, 9, 980], [1.9, 3145, 10.5, 1040], [3.85, 3105, 12.5, 1105]], t); R.look([x, y, z], [x - 469.5, y + 215, z + 882.9], 42); } },
  // Here the map ends: a board on a buoy, a swan boat in front of it, and a fish.
  { ...kit, id: '1103-edge', date: '2026-06-20T22:50:00-05:00', weather: { cloud: 0.15, temp: 66, feels: 66, wind: 4, gust: 5 }, save: { xp: 2400, camera: { foot: 'third', ride: 'third' } },
    async setup() {
      const [{ body }, { kind }] = await Promise.all(['body', 'kinds'].map((n) => import(`/src/landmarks/fishing/${n}.ts`)));
      await R.go(3798, 676, -1.7); await this.dice(53); sim.garage.summon('swan');
      await this.run(1.2, (t) => this.pedal(t - 1.2)); const F = (this.fish = body(kind('chinook'), null)); F.scale.setScalar(1.25); F.visible = false; sim.stage.scene.add(F);
      const T = await import((await (await fetch('/src/render/people.ts')).text()).match(/"([^"]*three\.js[^"]*)"/)[1]), l = new T.PointLight(0xffc27a, 30, 14, 2); l.position.set(3803.2, 3.0, 680.6); sim.stage.scene.add(l); // a soft lamp for the board
    },
    /** It glides up to the rope and comes to rest. */
    pedal(t) { const v = sim.garage.current, u = Math.min(1, (t + 1.2) / 2.1), k = 1 - (1 - u) ** 2; if (t < 0.3) R.keys('KeyW'); else R.keys(); v.x = 3799.7 + 3.4 * k; v.z = 676.45 + 0.95 * k; v.yaw = -1.95 + 0.25 * k; v.speed = 3 * (1 - u); this.aim(-1.7, -0.02); },
    frame(t) {
      if (!t) this.camera(0); this.pedal(t);
      const f = this.fish, u = (t - 1.2) / 0.64, x = 3803.2 + 5.2 * u, y = -0.3 + 7.8 * u * (1 - u), z = 678.35 + 0.2 * u; f.visible = u > 0 && u < 1; f.position.set(x, y, z); f.rotation.set(0.5 * Math.sin(u * 9), -0.75, Math.atan2(7.8 * (1 - 2 * u), 5.4), 'YZX');
      for (const [k, at] of [['a', 1.24], ['b', 1.83]]) if (t >= at && !this[k]) { this[k] = true; const px = k === 'a' ? 3803.4 : 3808.2, pz = k === 'a' ? 678.3 : 678.5; for (let i = 0; i < 34; i++) { const a = i * 2.4, w = 0.4 + 0.9 * Math.random(); sim.game.fx.add(px, 0.06, pz, Math.cos(a) * w, 1 + 2.2 * Math.random(), Math.sin(a) * w, 0.8, 0.03 + 0.05 * Math.random(), 0xdfeaf2, 0.85, 0, 9); } sim.game.fx.foam.add(px, 0.05, pz, 0.18, 1.6, 0.45, 0.6); }
    },
    camera(t) { R.look([3797.6 + 0.05 * t, 1.25, 679.0], [3806, 1.45, 679.06], 23); } },
];
