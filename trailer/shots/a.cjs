// Camera A: dawn, the first steps on the beach, the way to the ballpark.
const cinema = require('./cinema.cjs'), play = require('./play.cjs');
const { way, dice } = cinema[0], { run, tidy, aim, style, mouse } = play[0];
const third = { foot: 'third', ride: 'third' };
const kit = {
  way, dice, run, tidy, aim, style, mouse,
  /** Put the player on whatever is highest here, such as a pier. */
  stand(x, z, yaw) { const P = sim.player; P.place(x, z, yaw); P.y = sim.world.floor(x, z, 20).y; P.vy = 0; P.grounded = true; P.eyeY = P.y + 1.66; },
  /** Walk along a line of points: turn the body to the point `far` metres ahead. The view turns with it. */
  along(L, far = 3) { const P = sim.player; let i = this.leg ??= 0; while (i < L.length - 1 && Math.hypot(L[i][0] - P.x, L[i][1] - P.z) < far) i++; this.leg = i; return Math.atan2(P.x - L[i][0], P.z - L[i][1]); },
};
// The pier north of the beach runs from (1950, 377.2) on the sand to its end over the water at (1987.2, 354.2).

module.exports = [
  // ---------------------------------------------------------------- dawn --
  // The sun comes up behind the posts of the breakwater. Gulls.
  { ...kit, id: 'a-sun', seconds: 4, alone: true, date: '2026-06-21T05:20:00-05:00', weather: { cloud: 0.25, visibility: 9000, wind: 5, gust: 6 }, fadeIn: 1.2,
    async setup() { await R.go(1990, 400); await this.dice(31); sim.advance(3, 1 / 15); },
    frame(t, dt) { if (!t) this.camera(0); V.base += dt * 1000 * 60 * 2.2; sim.game.clock = 0; },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 1996, 1.5, 452, 2120, 7, 330], [4, 2008, 2.3, 430, 2128, 6, 318]], t); R.look([x, y, z], [a, b, c], 44); } },
  // Low over the water toward the beach, the city out of the haze.
  { ...kit, id: 'a-haze', seconds: 5, alone: true, date: '2026-06-21T05:29:00-05:00', weather: { cloud: 0.2, visibility: 2600, wind: 6, gust: 8 },
    async setup() { await R.go(2330, 700); await this.dice(32); },
    frame(t, dt) { if (!t) this.camera(0); V.base += dt * 1000 * 60 * 2.4; const w = sim.live.data.weather; w.visibility = 2600 + 13000 * R.ease(t / 4.4); sim.live.data.at = Date.now(); sim.game.clock = 0; },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 2700, 2.0, 380, 2290, 40, 1500], [2.5, 2570, 2.6, 440, 2250, 38, 1480], [5, 2440, 5.5, 505, 2205, 30, 1440]], t); R.look([x, y, z], [a, b, c], 46); } },
  // All the roofs in the first sun, past the tower of St. Michael.
  { ...kit, id: 'a-roofs', seconds: 5, fly: true, date: '2026-06-20T05:52:00-05:00', weather: { cloud: 0.15, visibility: 15000 },
    async setup() { await R.go(500, 900); await this.dice(33); },
    frame(t, dt) { if (!t) this.camera(0); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 380, 46, 1010, 1400, 22, 800], [2.5, 470, 72, 985, 1420, 8, 800], [5, 560, 118, 965, 1440, -10, 800]], t); R.look([x, y, z], [a, b, c], 50); } },

  // --------------------------------------------------------- first steps --
  // Through the eyes: a look over the lake, round to the city, and off.
  { ...kit, id: 'a-eyes', seconds: 4.5, date: '2026-06-20T06:25:00-05:00', save: { camera: { foot: 'first', ride: 'third' } }, weather: { temp: 68, feels: 68, wind: 6 },
    async setup() { await R.go(2151, 616, -1.25); await this.dice(34); await this.run(1, () => this.aim(-1.25, -1.05)); },
    frame(t) { const [y, p] = R.at([[0, -1.25, -1.05], [0.35, -1.25, -1.05], [1.25, -1.3, 0.1], [2.7, -2.6, 0.1], [4.5, -2.72, 0.06]], t); this.aim(y, p); if (t > 2.5) R.keys('KeyW'); } },
  // In mid stride from the eyes to over the shoulder, then at a run.
  { ...kit, id: 'a-shoulder', seconds: 4, date: '2026-06-20T06:27:00-05:00', save: { camera: { foot: 'first', ride: 'third' } }, weather: { temp: 68, feels: 68, wind: 6 },
    async setup() { await R.go(2163, 632, -2.5); await this.dice(35); await this.run(1.2, () => R.keys('KeyW')); },
    frame(t) { const [y, p] = R.at([[0, -2.5, -0.02], [4, -2.36, -0.06]], t); this.aim(y, p); if (t >= 0.9 && !this.v) { this.v = true; R.tap('KeyV'); } if (t < 2.2) R.keys('KeyW'); else R.keys('KeyW', 'ShiftLeft'); } },
  // Running along the water's edge, seen from the lake, and a jump.
  { ...kit, id: 'a-run', seconds: 2.6, date: '2026-06-20T06:30:00-05:00', save: { camera: third }, weather: { temp: 68, feels: 68, wind: 6 },
    line: [[2142, 608], [2160, 624], [2178, 640], [2200, 657], [2230, 675]],
    async setup() { await R.go(2130, 596, -2.3); await this.dice(36); await this.run(1.6, () => { R.keys('KeyW', 'ShiftLeft'); this.aim(this.along(this.line), 0); }); },
    frame(t) { if (!t) this.camera(0); R.keys('KeyW', 'ShiftLeft'); this.aim(this.along(this.line), 0); if (t >= 1.2 && !this.j) { this.j = true; R.tap('Space'); } },
    camera(t) { const P = sim.player; this.cx ??= P.x; this.cz ??= P.z; const k = 0.93; const x = this.cx + (P.x - this.cx) * k, z = this.cz + (P.z - this.cz) * k; R.look([x + 5.2 - 0.6 * t, 0.75 + 0.1 * t, z - 3.4], [x + 0.6, 1.5, z + 0.6], 44); } },
  // Up the lifeguard's chair, against the sun.
  { ...kit, id: 'a-chair', seconds: 3, date: '2026-06-20T06:32:00-05:00', save: { camera: third }, weather: { temp: 69, feels: 69, wind: 6 },
    async setup() { await R.go(2150, 646, -0.95); await this.dice(37); await this.run(0.4); },
    frame(t) { if (!t) this.camera(0); const P = sim.player; if (t < 1.1) { R.keys('KeyW'); this.aim(Math.atan2(P.x - 2158, P.z - 641), 0); } else R.keys(); if (t >= 1.1 && !this.up) { this.up = true; R.tap('KeyE'); } },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 2149.4, 3.1, 650.6, 2162, 4.3, 637.4], [3, 2150.6, 3.7, 651.0, 2161, 4.9, 638.0]], t); R.look([x, y, z], [a, b, c], 46); } },
  // Off the end of the pier into the lake.
  { ...kit, id: 'a-dive', seconds: 3, date: '2026-06-20T06:45:00-05:00', save: { camera: third }, weather: { temp: 70, feels: 70, wind: 6 },
    async setup() { await R.go(1972, 363.8); await this.dice(38); this.yaw = Math.atan2(1950 - 1987.2, 377.2 - 354.2); this.stand(1974, 362.4, this.yaw); sim.advance(0.2, 1 / 30); await this.run(0.5, () => { R.keys('KeyW', 'ShiftLeft'); this.aim(this.yaw, 0); }); },
    frame(t) { if (!t) this.camera(0); const P = sim.player; if (P.swimming || this.wet) { this.wet = true; R.keys('KeyW'); } else R.keys('KeyW', 'ShiftLeft'); if (P.x > 1986.2 && !this.j && P.grounded) { this.j = true; R.tap('Space'); } this.aim(this.yaw, 0); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 1996.5, 0.9, 345.5, 1984, 2.7, 357], [1.4, 1997.4, 0.8, 344.8, 1989, 2.5, 353.5], [3, 1998.6, 0.7, 344.0, 1993, 0.9, 351]], t); R.look([x, y, z], [a, b, c], 52); } },
  // Out of the water again.
  { ...kit, id: 'a-out', seconds: 2.6, date: '2026-06-20T06:47:00-05:00', save: { camera: third }, weather: { temp: 70, feels: 70, wind: 6 },
    async setup() { await R.go(1990.2, 352.3); await this.dice(39); this.yaw = Math.atan2(1987.2 - 1950, 354.2 - 377.2); sim.player.yaw = this.yaw; await this.run(1.5); },
    frame(t) { if (!t) this.camera(0); R.keys('KeyW'); this.aim(this.yaw, 0); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 1981.6, 3.2, 361.6, 1988.5, 1.0, 353.4], [2.6, 1980.6, 3.5, 361.2, 1987, 2.6, 354.6]], t); R.look([x, y, z], [a, b, c], 48); } },

  // ------------------------------------------------------------- the way --
  // The small map, the big one, a pin on the ballpark, and the way there.
  { ...kit, id: 'a-map', seconds: 5, hud: true, date: '2026-06-20T08:30:00-05:00', save: { xp: 1240, camera: third, places: ['northbeach'], hoods: ['Lincoln Park', 'Old Town'], pin: null }, weather: { temp: 71, feels: 71, wind: 6 },
    async setup() { await R.go(2134, 652, 0.55); await this.dice(41); await this.run(1.2, () => { R.keys('KeyW'); this.aim(0.55, -0.05); }); this.tidy(); this.st = 0; },
    frame(t) {
      const M = sim.menu.map, G = sim.game;
      if (t < 0.6) { R.keys('KeyW'); this.aim(0.55, -0.05); } else R.keys();
      if (t >= 0.6 && !this.st) { this.st = 1; R.tap('KeyM'); return; }
      if (!sim.menu.isOpen) return;
      const box = M.el.getBoundingClientRect(), u = R.ease((t - 0.75) / 1.1), s = Math.exp(Math.log(0.75) + (Math.log(0.158) - Math.log(0.75)) * u); // out from the beach until the ballpark is on it, too
      if (this.st < 3) { M.s = s; M.cx = 2110 + (560 - 2110) * u; M.cz = 640 + (-1330 - 640) * u; }
      const px = (-462 - M.cx) * M.s + M.W / 2 + box.left, py = (-3128 - M.cz) * M.s + M.H / 2 + box.top, b = M.wayBtn.getBoundingClientRect(), bx = b.width ? b.left + b.width * 0.55 : px, by = b.width ? b.top + b.height * 0.6 : py;
      if (t >= 2.2 && this.st === 1) { this.st = 2; M.drop(px - box.left, py - box.top); }
      if (t >= 3.3 && this.st === 2) { this.st = 3; M.wayBtn.click(); }
      M.draw();
      const [x, y] = t < 2.3 ? R.at([[0.9, 900, 560], [2.1, px, py]], t) : R.at([[2.5, px, py], [3.15, bx, by]], t);
      this.mouse(x, y, Math.abs(t - 2.23) < 0.07 || Math.abs(t - 3.3) < 0.08);
    } },
  // Along the blue line on the map, and the map becomes the city from above.
  { ...kit, id: 'a-line', seconds: 4, hud: true, date: '2026-06-20T10:20:00-05:00', save: { xp: 1240, camera: third, places: ['northbeach'], hoods: ['Lincoln Park', 'Old Town'] }, weather: { temp: 73, feels: 73, wind: 6 },
    async setup() {
      await R.go(2134, 640, 0.55); await this.dice(42); sim.game.waypoint = { x: -462, z: -3128, label: 'Wrigley Field', place: 'wrigley' };
      const F = sim.game.finder; for (let i = 0; i < 400 && !F.course; i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); }
      this.L = F.course.line.map((p) => [...p]); this.F = F.line; const L = this.L; F.line = () => L; // the line stays while the player waits at the ballpark
      const c = (this.C = new F.course.constructor(L)); this.len = c.total;
      await R.go(-470, -2990, 0); this.tidy(); this.y = sim.world.surface(-470, -3000).y; R.tap('KeyM'); await this.run(0.2); this.style('.menu .tabs, .menu .find, .menu .zoom, .menu .legend, .menu .osm, .menu .here, .menu .spot { display: none !important; } .menu, .menu * { transition: none !important; animation: none !important; }');
    },
    frame(t) {
      const M = sim.menu.map; M.sel = null; M.refresh();
      const u = R.ease(t / 2.7), p = this.C.point(this.len * u), q = R.ease((t - 2.1) / 0.9); this.at = [p[0] + (-462 - p[0]) * q, p[1] + (-3128 - p[1]) * q];
      M.s = 1.15; M.cx = this.at[0]; M.cz = this.at[1]; M.draw();
      const e = document.querySelector('.menu'); e.style.opacity = 1 - R.ease((t - 2.95) / 0.5);
    },
    camera(t) { const h = 720 / 1.15 / 2 / Math.tan((25 * Math.PI) / 180), k = R.ease((t - 2.9) / 2.2); R.look([-462, this.y + h * (1 - 0.55 * k), -3128 + 0.5 + 300 * k], [-462, this.y, -3128], 50); } },
  // There. The sign comes up, and the place is counted.
  { ...kit, id: 'a-arrive', seconds: 4, hud: true, date: '2026-06-20T10:24:00-05:00', save: { xp: 1240, camera: third, places: ['northbeach'], hoods: ['Lincoln Park', 'Old Town', 'Wrigleyville', 'Lake View'], pin: { x: -462, z: -3128, label: 'Wrigley Field', place: 'wrigley' } }, weather: { temp: 73, feels: 73, wind: 7 },
    async setup() { await R.go(-566, -2985, -0.6); await this.dice(43); this.put(); await this.run(0.8, () => this.go(0)); this.tidy(); sim.game.explore.said = new Map(); },
    put() { sim.game.explore.place = null; },
    go(t) { R.keys('KeyW'); const [y, p] = R.at([[0, -0.62, 0.05], [4, -0.5, 0.12]], t); this.aim(y, p); },
    frame(t) { this.go(t); } },
];
