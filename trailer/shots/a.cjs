// Camera A: dawn, the first steps, the one corner through the year, the night.
const { way, dice, first, hands } = require('../kit.cjs');
const { luck, thumb, ...rest } = hands; // the rig asks a shot's own `thumb` where to draw the thumbs on the phone, so the stick must not come along
const kit = {
  ...rest, way, dice, frame: first,
  /** Put the player on whatever is highest here, such as a pier. */
  stand(x, z, yaw) { const P = sim.player; P.place(x, z, yaw); P.y = sim.world.floor(x, z, 20).y; P.vy = 0; P.grounded = true; P.eyeY = P.y + 1.66; },
  /** Which way to look from here to there. */
  to(x, z) { const P = sim.player; return Math.atan2(P.x - x, P.z - z); },
};
const calm = { temp: 68, feels: 68, wind: 6, gust: 8 };

/** The corner of Armitage and Sheffield, the L behind it. All its shots are one walk of ten seconds and more over the crossing, one way of the camera. */
const corner = (id, n, date, weather, more = {}) => ({
  ...kit, id, n, date, weather, settings: { life: 2 }, save: { camera: { foot: 'third', ride: 'third' } }, ...more,
  async setup() {
    const P = sim.player, G = sim.game, T = 1.5 + 2 * this.n;
    await R.go(-292.4, 199, Math.PI); await this.dice(61); this.y = sim.world.surface(-300, 212).y; sim.advance(5, 1 / 15);
    this.stand(-292.4, 199.6, Math.PI); P.pace = 1.45; P.pitch = 0;
    await this.run(T, () => this.walk()); await this.ready?.();
  },
  walk() { sim.player.pace = 1.45; R.keys('KeyW'); this.aim(Math.PI, 0); },
  frame(t) { if (!t) this.camera(0); this.walk(); this.each?.(t); },
  camera(t) { const k = 2 * this.n + t; R.look([-301.5 + 0.22 * k, this.y + 2.55 - 0.03 * k, 211.6 - 0.05 * k], [-225, this.y + 6.2, 206], 46); },
});

module.exports = [
  // ---------------------------------------------------------------- dawn --
  // From the lake over the posts of the breakwater, while the haze thins and the sun comes up.
  { ...kit, id: '101-lake', alone: true, date: '2026-06-21T05:06:00-05:00', weather: { cloud: 0.22, visibility: 2400, wind: 5, gust: 7 },
    async setup() { await R.go(2040, 400); await this.dice(31); sim.advance(4, 1 / 15); },
    frame(t, dt) { if (!t) this.camera(0); V.base += dt * 1000 * 60 * 4.4; const w = sim.live.data.weather; w.visibility = 2400 + 13000 * R.ease(t / 4.6) ** 1.5; sim.live.data.at = Date.now(); sim.game.clock = 0; },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 2110, 1.0, 344, 2165, 20, 1100], [2.5, 2078, 1.7, 377, 2150, 24, 1100], [5.3, 2036, 4.6, 420, 2140, 22, 1100]], t); R.look([x, y, z], [a, b, c], 44); } },
  // Armitage Avenue toward the sun, up through the crowns.
  { ...kit, id: '102-street', alone: true, date: '2026-06-20T05:24:00-05:00', weather: { cloud: 0.2, ...calm }, settings: { life: 2 },
    async setup() { await R.go(78, 199); await this.dice(32); sim.advance(5, 1 / 15); },
    frame(t, dt) { if (!t) this.camera(0); V.base += dt * 1000 * 60 * 7; sim.live.data.at = Date.now(); sim.game.clock = 0; },
    camera(t) { const y = sim.world.surface(60, 204).y, [x, h, z, a, b, c] = this.way([[0, 52, 1.1, 204.6, 200, 6, 201], [1.6, 57, 2.6, 204.2, 200, 7, 201], [3.35, 64, 8.6, 203.4, 200, 9, 201]], t); R.look([x, y + h, z], [a, y + b, c], 48); } },
  // Past the fronts of Alta Vista Terrace, then up over their roofs.
  { ...kit, id: '103-house', alone: true, date: '2026-06-20T06:02:00-05:00', weather: { cloud: 0.2, ...calm }, settings: { life: 2 },
    async setup() { await R.go(-540, -3505); await this.dice(33); sim.advance(4, 1 / 15); },
    camera(t) { const y = sim.world.surface(-540, -3500).y, [x, h, z, a, b, c] = this.way([[0, -539.0, 2.0, -3482, -553, 3.6, -3497], [1.5, -538.6, 3.4, -3491, -553, 4.8, -3507], [3.35, -537.5, 15.5, -3499, -558, 7, -3526]], t); R.look([x, y + h, z], [a, y + b, c], 52); } },
  // Over all the roofs toward downtown.
  { ...kit, id: '104-roofs', fly: true, date: '2026-06-20T06:12:00-05:00', weather: { cloud: 0.18, visibility: 16000, wind: 6 },
    async setup() { await R.go(480, 400); await this.dice(34); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 400, 58, 300, 1420, 0, 1500], [1.7, 440, 84, 348, 1420, 10, 1500], [3.35, 486, 118, 402, 1420, 22, 1500]], t); R.look([x, y, z], [a, b, c], 48); } },

  // --------------------------------------------------------- first steps --
  // Down at the feet, up, and round from the lake to the beach house.
  { ...kit, id: '201-sand', date: '2026-06-20T07:20:00-05:00', weather: calm, settings: { life: 2 }, save: { camera: { foot: 'first', ride: 'third' } },
    async setup() { await R.go(2163, 611.5, -1.2); await this.dice(35); await this.run(1, () => this.aim(-1.05, -1.1)); },
    frame(t) { const [y, p] = R.at([[0, -1.05, -1.1], [0.45, -1.05, -1.1], [1.35, -1.25, 0.06], [3.3, -2.3, 0.05]], t); this.aim(y, p); } },
  // From a walk to a run along the trail, the city behind.
  { ...kit, id: '203-run', date: '2026-06-20T07:30:00-05:00', weather: calm, settings: { life: 2 }, save: { camera: { foot: 'third', ride: 'third' } },
    line: [[2041.44, 1190.54], [2047.67, 1260.45], [2052.76, 1299.91], [2069.44, 1392.22]],
    head() { const P = sim.player, L = this.line, z = P.z + 5; let i = 1; while (i < L.length - 1 && L[i][1] < z) i++; const [ax, az] = L[i - 1], [bx, bz] = L[i], k = (z - az) / (bz - az); return this.to(ax + (bx - ax) * k, z); },
    async setup() { await R.go(2042.3, 1200, Math.PI); await this.dice(36); await this.run(1.4, () => { R.keys('KeyW'); this.aim(this.head(), 0); }); },
    frame(t) { if (!t) this.camera(0); if (t < 0.5) R.keys('KeyW'); else R.keys('KeyW', 'ShiftLeft'); this.aim(this.head(), 0); },
    camera(t) { const P = sim.player; this.s ??= [P.x, P.z]; const [ahead, side, h] = this.way([[0, 3.5, 6.4, 0.9], [1.2, 3.0, 6.0, 0.95], [2.35, 1.0, 5.6, 1.05]], t); R.look([P.x + side, P.y + h, P.z + ahead], [P.x - 0.4, P.y + 1.12, P.z + 0.5], 40); } },
  // Up the lifeguard's chair.
  { ...kit, id: '205-chair', date: '2026-06-20T07:05:00-05:00', weather: calm, settings: { life: 2 }, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(2155.6, 644.2, -0.7); await this.dice(37); await this.run(0.35, () => { R.keys('KeyW'); this.aim(this.to(2158, 641), 0); }); },
    frame(t) { if (!t) this.camera(0); if (t < 0.3) { R.keys('KeyW'); this.aim(this.to(2158, 641), 0); } else R.keys(); if (t >= 0.33 && !this.up) { this.up = true; R.tap('KeyE'); } },
    camera(t) { const [x, h, z, a, b, c] = this.way([[0, 2152.2, 0.9, 645.4, 2158.5, 1.7, 640.5], [1, 2152.6, 2.2, 646.0, 2159, 2.4, 640], [2.35, 2153.6, 3.9, 646.4, 2160, 3.0, 639]], t), y = sim.world.surface(2158, 641).y; R.look([x, y + h, z], [a, y + b, c], 50); } },
  // Off the corner of the pier, the sun behind. From the water.
  { ...kit, id: '206-dive', date: '2026-06-20T07:15:00-05:00', weather: calm, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(1977, 359); await this.dice(38); this.yaw = -0.8; this.stand(1976.6, 358.9, this.yaw); await this.run(0.3, () => { R.keys('KeyW', 'ShiftLeft'); this.aim(this.yaw, 0); }); },
    frame(t) { if (!t) this.camera(0); const P = sim.player; if (P.swimming || this.wet) { this.wet = true; R.keys(); } else R.keys('KeyW', 'ShiftLeft'); if (t >= 0.3 && !this.j) { this.j = true; R.tap('Space'); } this.aim(this.yaw, 0); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 1977.6, 0.55, 349.8, 1982.5, 3.4, 352.6], [0.8, 1977.8, 0.5, 349.7, 1984.5, 3.0, 349.6], [1.85, 1978.0, 0.42, 349.6, 1985.5, 1.4, 347.8]], t); R.look([x, y, z], [a, b, c], 58); } },
  // Swimming, the city behind.
  { ...kit, id: '207-swim', date: '2026-06-20T07:40:00-05:00', weather: calm, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(2008, 366, 0.75); await this.dice(39); await this.run(1.5, () => { R.keys('KeyW'); this.aim(0.75, 0); }); },
    frame(t) { if (!t) this.camera(0); R.keys('KeyW'); this.aim(0.75, 0); },
    camera(t) { const P = sim.player; this.s ??= [P.x, P.z]; const [x, z] = this.s, u = 1.75 * t; R.look([x - 3.6 - 0.68 * u, 0.42 + 0.04 * t, z - 3.4 - 0.73 * u], [x + 0.4 - 0.68 * u, 0.75, z + 0.6 - 0.73 * u], 44); } },
  // Up a ladder. The camera stands on the wall.
  { ...kit, id: '208-ladder', date: '2026-06-20T07:42:00-05:00', weather: calm, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(1719.5, 336.0, 1.9); await this.dice(40); sim.advance(6, 1 / 15); Object.assign(sim.player, { x: 1718.6, z: 335.6 }); for (let i = 0; i < 400 && !(sim.player.climb?.ladder && sim.player.y > 0.15); i++) await this.run(1 / 30, () => { R.keys('KeyW'); this.aim(1.9, 0); }); },
    frame(t) { if (!t) this.camera(0); R.keys('KeyW'); this.aim(1.9, 0); },
    camera(t) { const [x, h, z, a, b, c] = this.way([[0, 1715.0, 3.05, 332.9, 1717.6, 2.2, 335.4], [1.85, 1714.4, 3.45, 332.7, 1717.2, 2.9, 335.2]], t); R.look([x, h, z], [a, b, c], 52); } },
  // A seat by the water.
  { ...kit, id: '209-bench', date: '2026-06-20T07:50:00-05:00', weather: calm, settings: { life: 2 }, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(1524.0, 261.2, 2.83); await this.dice(41); await this.run(0.4); },
    frame(t) { if (!t) this.camera(0); if (t >= 0.1 && !this.e) { this.e = true; R.tap('KeyE'); } },
    camera(t) { const y = sim.world.surface(1523.3, 262.7).y, [x, h, z, a, b, c] = this.way([[0, 1521.6, 1.5, 260.6, 1526.5, 1.5, 275], [1.85, 1521.0, 1.75, 259.4, 1526.5, 1.7, 275]], t); R.look([x, y + h, z], [a, y + b, c], 50); } },

  // ------------------------------------------- one corner through the year --
  corner('901-summer', 0, '2026-06-20T08:00:00-05:00', { temp: 71, feels: 71, wind: 6 }),
  corner('902-rain', 1, '2026-06-20T17:00:00-05:00', { kind: 'rain', text: 'Rain', cloud: 1, rain: 0.9, visibility: 6000, wind: 11, temp: 63, feels: 62 }),
  corner('903-fall', 2, '2026-10-20T16:30:00-05:00', { temp: 55, feels: 53, wind: 10, cloud: 0.25 }),
  corner('904-snow', 3, '2026-01-20T16:00:00-06:00', { kind: 'snow', text: 'Snow', cloud: 1, snow: 0.85, depth: 4, visibility: 4500, wind: 7, temp: 24, feels: 15 }),
  corner('905-night', 4, '2026-01-20T19:00:00-06:00', { kind: 'snow', text: 'Snow', cloud: 1, snow: 0.6, depth: 4, visibility: 6000, wind: 6, temp: 21, feels: 13 }),

  // --------------------------------------------------------------- night --
  // The Brown Line over Armitage Avenue.
  { ...kit, id: '1101-train', alone: true, date: '2026-06-20T22:30:00-05:00', weather: { cloud: 0.2, ...calm }, settings: { life: 2 },
    async setup() {
      await R.go(-190, 214); await this.dice(51); sim.advance(5, 1 / 15);
      const T = sim.game.trains, l = T.lines[0], h = l.halts.find((k) => k.id === 'armitage'), s = l.nearest(-226, 208).s - 45; let t = h.from - 60; while (l.pos(t) < s) t += 0.02;
      T.fleet.clock = l.phase + 200 * T.HEADWAY + t - 2; sim.advance(2, 1 / 30);
    },
    camera(t) { const y = sim.world.surface(-184, 210).y, [x, h, z, a, b, c] = this.way([[0, -180, 1.5, 213.6, -240, 4.2, 207], [1.3, -183, 1.9, 213, -240, 6.2, 207], [2.85, -187, 2.7, 212.2, -240, 7.8, 207]], t); R.look([x, y + h, z], [a, y + b, c], 48); } },
  // The city at night, over the water.
  { ...kit, id: '1102-title', alone: true, date: '2026-06-20T22:40:00-05:00', weather: { cloud: 0.15, ...calm },
    async setup() { await R.go(2330, 1500); await this.dice(52); },
    camera(t) { const [x, y, z] = this.way([[0, 3180, 9, 980], [1.9, 3145, 10.5, 1040], [3.85, 3105, 12.5, 1105]], t); R.look([x, y, z], [x - 469.5, y + 215, z + 882.9], 42); } },
  // Here the city ends.
  { ...kit, id: '1103-edge', date: '2026-06-20T22:50:00-05:00', weather: calm, save: { camera: { foot: 'third', ride: 'third' } },
    async setup() { await R.go(2125.6, 2146.2, Math.PI); await this.dice(53); sim.advance(3, 1 / 15); await this.run(0.6, () => { R.keys('KeyW'); this.aim(Math.PI, 0); }); },
    frame(t) { if (!t) this.camera(0); if (t < 0.7) { R.keys('KeyW'); this.aim(Math.PI, 0); } else R.keys(); },
    camera(t) { const y = sim.world.surface(2124, 2143).y; R.look([2123.6, y + 1.45, 2145.4 + 0.02 * t], [2127, y + 1.75, 2156], 46); } },
];
