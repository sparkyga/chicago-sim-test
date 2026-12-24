// Camera D: the way, people, quests, and what is one's own.
const { way, first, hands } = require('../kit.cjs');

/** What the shots of this file share. It goes into the page with each of them. */
const mine = { ...hands, way, first,
  /** Walk along a line of points with the stick, whatever way one looks. `gas` 1 is a brisk walk. */
  stroll(line, gas = 0.62) {
    const P = sim.player; this.leg ??= 0;
    while (this.leg < line.length && Math.hypot(line[this.leg][0] - P.x, line[this.leg][1] - P.z) < 0.35) this.leg++;
    if (this.leg >= line.length) { sim.input.stick = [0, 0]; return true; }
    const [x, z] = line[this.leg], a = Math.atan2(P.x - x, P.z - z) - P.yaw; sim.input.stick = [-Math.sin(a) * gas, Math.cos(a) * gas]; return false;
  },
  /** Once, as soon as it is this late. */
  at(t, s, f) { const k = `at${s}`; if (t >= s - 1e-6 && !this[k]) { this[k] = true; f(); } },
  /** The place or neighborhood that is announced next is new. */
  fresh(...names) { const E = sim.game.explore, D = sim.store.data; E.said = new Map(); D.places = D.places.filter((p) => !names.includes(p)); D.hoods = D.hoods.filter((h) => !names.includes(h)); E.wait = 0; E.since = 9; E.place = null; if (names.some((n) => sim.atlas.hoods.some((h) => h.name === n))) E.area = ''; },
  /** The big map, looking here. Where a place on it is in the window. */
  chart(x, z, s) { const M = sim.menu.map; M.cx = x; M.cz = z; M.s = s; M.paint(); },
  spotOn(x, z) { const M = sim.menu.map, b = M.el.getBoundingClientRect(); return [(x - M.cx) * M.s + b.width / 2 + b.left, (z - M.cz) * M.s + b.height / 2 + b.top]; },
  /** The pointer goes along points [time, x, y], down for a moment at the times in `clicks`. */
  point(t, pts, clicks = []) { const [x, y] = R.at(pts, t); this.mouse(x, y, clicks.some((c) => t >= c - 0.05 && t < c + 0.09)); },
  middle(e, u = 0.5, v = 0.5) { const b = e.getBoundingClientRect(); return [b.left + b.width * u, b.top + b.height * v]; },
};
/** Where the day has begun, and where the way goes. */
mine.start = [2064.6, 655.2]; mine.goal = { x: -462, z: -3128, label: 'Wrigley Field', place: 'wrigley' };
const third = { foot: 'third', ride: 'third' };
/** The Music Box: its own frame, x into the house, z down the street. */
const house = { async frame0() { const B = (await import('/src/landmarks/musicbox/plan.ts')).builder(); this.W = (x, y, z) => B.world(x, y, z); } };

const morning = { temp: 72, feels: 72, wind: 7 }, been = ['northbeach', 'chess', 'zoo'];
const GOAL = mine.goal;

/** What this player has done so far, for the journal. Nothing secret among it. */
const DONE = ['homerun', 'lride', 'zoo', 'hotdog', 'movie', 'dibs', 'rings', 'sprint', 'talk', 'fish1', 'fish5', 'dryer', 'cards', 'glovework', 'kings', 'rope'];
const PAST = { xp: 5400, camera: third, quests: Object.fromEntries(DONE.map((q, i) => [q, 1781000000000 + i * 52000000])), hoods: ['Lake View', 'Lincoln Park', 'Old Town', 'Wrigleyville', 'Gold Coast'] };
const book = {
  /** Places, people, animals and results, so that the pages are half full. */
  learn() {
    const D = sim.store.data, G = sim.game, C = D.counts, r = this.dice(7); G.locals.list.forEach((l) => { if (r() < 0.6) C[`met:${l.id}`] = 2; }); G.games.list.forEach((q) => { if (q.medals && r() < 0.75) { D.best[q.id] = q.medals[Math.floor(r() * 3)]; C[`rounds:${q.id}`] = 1 + Math.floor(r() * 9); } });
    for (const k of ['pigeon', 'gull', 'squirrel', 'goose', 'mallard', 'sparrow', 'cardinal', 'rabbit', 'dog', 'heron', 'monarch']) C[`seen:${k}`] = 1; for (const p of ['wrigley', 'gallagher', 'northbeach', 'chess', 'zoo', 'farm', 'southpond', 'honeycomb', 'musicbox', 'wieners', 'biograph', 'conservatory', 'belmontharbor', 'oldtowngate', 'secondcity', 'elks', 'lincoln', 'clocktower']) if (!D.places.includes(p)) D.places.push(p);
  },
  /** The page in the hands moves a little. */
  roll(y) { const e = [...document.querySelectorAll('.menu .pane')].find((q) => !q.hidden); if (e) { const f = [e, ...e.querySelectorAll('*')].find((q) => q.scrollHeight > q.clientHeight + 40 && getComputedStyle(q).overflowY !== 'visible'); if (f) f.scrollTop = y; } },
};

module.exports = [
  // ---- the way ----
  // The small map in the corner becomes the big one.
  { ...mine, id: '301-corner', date: '2026-06-20T08:30:00-05:00', save: { xp: 1240, camera: third, places: been }, weather: morning,
    async setup() { await R.go(...this.start, 0.3); await this.luck(41); await this.run(2.4); this.tidy(); sim.settings.sway = 'off'; },
    frame(t) {
      const [y, p] = R.at([[0, 0.3, -0.05], [1.3, 0.38, -0.06]], t); if (t < 1.3) this.aim(y, p);
      this.at(t, 1.3, () => { const b = document.querySelector('.mini').getBoundingClientRect(); this.box = [b.left, b.top, b.width, b.height]; R.tap('KeyM'); });
      if (t > 1.3 + 1e-6 && sim.menu.isOpen) {
        // It opens where the small one was, at the same scale, and grows from there.
        const k = R.ease((t - 1.33) / 0.62), [l, u, w, h] = this.box, e = sim.menu.root, W = innerWidth, H = innerHeight, M = sim.menu.map, m = M.el.getBoundingClientRect(), s = 0.42 + (0.3 - 0.42) * k, mx = m.left + m.width / 2, my = m.top + m.height / 2;
        e.style.transition = e.style.animation = 'none'; e.style.opacity = 1; e.style.clipPath = `inset(${u * (1 - k)}px ${(W - l - w) * (1 - k)}px ${(H - u - h) * (1 - k)}px ${l * (1 - k)}px round ${6 * (1 - k)}px)`;
        const P = sim.player; this.chart(P.x + ((mx - (l + w / 2)) / s) * (1 - k), P.z + ((my - (u + h / 2)) / s) * (1 - k) - 60 * R.ease((t - 1.9) / 0.9) / s, s);
      }
    } },

  // North to the ballpark, a pin.
  { ...mine, id: '302-pin', date: '2026-06-20T08:30:00-05:00', save: { xp: 1240, camera: third, places: been }, weather: morning, 
    async setup() { await R.go(...this.start, 0.38); await this.luck(41); await this.run(1); this.tidy(); R.tap('KeyM'); await this.run(0.4); this.chart(this.start[0], this.start[1] - 200, 0.3); },
    frame(t) {
      const M = sim.menu.map, [x, z, s] = this.way([[0, 2064, 455, 0.3], [0.55, 700, -1900, 0.27], [1.0, -330, -3020, 0.42], [1.4, -380, -3080, 0.55], [2.4, -400, -3090, 0.62]], t);
      if (!M.sel) this.chart(x, z, s); else { this.free ??= [M.cx, M.cz]; }
      const p = this.spotOn(this.goal.x, this.goal.z), [bx, by] = M.wayBtn.getBoundingClientRect().width ? this.middle(M.wayBtn) : p;
      this.at(t, 1.0, () => { const b = M.el.getBoundingClientRect(); M.drop(p[0] - b.left, p[1] - b.top); if (M.sel?.place !== 'wrigley') M.pick({ ...this.goal }); });
      this.at(t, 1.7, () => M.wayBtn.click());
      if (t < 1.02) this.point(t, [[0, 820, 520], [0.35, 790, 470], [0.95, p[0] + 3, p[1] + 2]], [1.0]); else this.point(t, [[1.08, p[0] + 3, p[1] + 2], [1.6, bx, by]], [1.0, 1.7]);
    } },

  // The line runs from the beach through the streets, and the map goes with its head.
  { ...mine, id: '303-route', date: '2026-06-20T08:30:00-05:00', save: { xp: 1240, camera: third, places: been }, weather: morning, 
    async setup() {
      await R.go(...this.start, 0.38); await this.luck(41); await this.run(1); this.tidy(); R.tap('KeyM'); await this.run(0.3);
      const M = sim.menu.map, F = sim.game.finder; M.select({ ...this.goal }, 0.4); for (let i = 0; i < 400 && !M.way; i++) await new Promise((r) => setTimeout(r, 20)); M.wayBtn.click();
      for (let i = 0; i < 400 && !F.line(); i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 20)); }
      this.all = F.line().map((p) => [...p]); this.sum = [0]; for (let i = 1; i < this.all.length; i++) this.sum.push(this.sum[i - 1] + Math.hypot(this.all[i][0] - this.all[i - 1][0], this.all[i][1] - this.all[i - 1][1]));
      F.line = () => this.shown; this.cut(0); await this.run(0.2);
    },
    /** As much of the line as this. */
    cut(k) { const S = this.sum, m = S[S.length - 1] * k; let i = 1; while (i < S.length - 1 && S[i] < m) i++; const u = (m - S[i - 1]) / (S[i] - S[i - 1] || 1), a = this.all[i - 1], b = this.all[i]; this.head = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; this.shown = [...this.all.slice(0, i), this.head]; },
    frame(t) {
      const k = R.ease(t / 1.15); this.cut(Math.max(0.002, k)); const [hx, hz] = this.head, h = this.look ??= [this.start[0], this.start[1]]; h[0] += (hx - h[0]) * 0.2; h[1] += (hz - h[1]) * 0.2;
      const [s] = R.at([[0, 0.34], [0.55, 0.24], [1.3, 0.34]], t); this.chart(h[0] - 150 / s * 0.6, h[1], s);
      const e = document.querySelector('.tell'); if (e) e.style.opacity = R.ease((t - 0.75) / 0.25);
    } },

  // On Southport, on the way.
  { ...mine, id: '304-walk', date: '2026-06-20T08:50:00-05:00', save: { xp: 1240, camera: third, places: been, pin: GOAL }, weather: morning, settings: { fov: 62 },
    line: [[-1121, -2790], [-1123, -2860], [-1125, -2960]],
    async setup() { await R.go(-1120.6, -2776, 0.02); await this.luck(44); sim.game.waypoint = this.goal; for (let i = 0; i < 300 && !sim.game.finder.line(); i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 15)); } await this.run(2.5, () => { this.stroll(this.line, 1); this.aim(0.02, -0.04); }); this.tidy(); },
    frame(t) { this.stroll(this.line, 1); const [y, p] = R.at([[0, 0.34, 0.02], [2.8, -0.12, -0.05]], t); this.aim(y, p); } },

  // Under the tracks, where the next neighborhood begins.
  { ...mine, id: '305-hood', date: '2026-06-20T08:55:00-05:00', save: { xp: 1265, camera: third, places: been, pin: GOAL }, weather: morning, settings: { fov: 66 },
    line: [[-289, -3000], [-291, -3080]],
    async setup() {
      const T = sim.game.trains, l = T.lines[2]; await R.go(-318, -3052, -0.9); await this.luck(45); sim.game.waypoint = this.goal; await this.run(1); this.tidy();
      const s = l.nearest(-300, -3052).s; let a = 0; while (l.pos(a) < s - 25 && a < 4000) a += 0.05; T.fleet.clock = l.phase + 200 * T.HEADWAY + a; T.fleet.update(0); this.hood = sim.game.explore.areaAt(sim.player.x, sim.player.z);
      await this.run(0.3);
    },
    frame(t) { this.at(t, 0.2, () => this.fresh(this.hood)); sim.input.stick = [0, 0.7]; const [y, p] = R.at([[0, -0.75, 0.16], [1.8, -0.5, 0.12]], t); this.aim(y, p); } },

  // The map once more: Teleport.
  { ...mine, id: '306-skip', date: '2026-06-20T09:00:00-05:00', save: { xp: 1290, camera: third, places: been, pin: GOAL }, weather: morning, 
    async setup() { await R.go(-318, -3052, -0.9); await this.luck(45); sim.game.waypoint = this.goal; await this.run(1); this.tidy(); R.tap('KeyM'); await this.run(0.3); const M = sim.menu.map; this.chart(-330, -3060, 0.62); M.pick({ ...this.goal }); await this.run(0.2); this.style('.veil.on { transition: none; }'); },
    frame(t) {
      const M = sim.menu.map; if (sim.menu.isOpen && t < 1.0) { const s = 0.62 + 0.09 * t; M.s = s; M.paint(); }
      if (sim.menu.isOpen) this.to = this.middle(M.goBtn, 0.55, 0.55);
      this.at(t, 1.0, () => M.goBtn.click()); this.point(t, [[0, 900, 470], [0.85, ...this.to]], [1.0]); document.querySelector('.film-mouse').hidden = !sim.menu.isOpen;
    } },

  // Clark and Addison, over the marquee until the field lies open.
  { ...mine, id: '307-wrigley', date: '2026-06-20T09:00:00-05:00', save: { xp: 1290, camera: third, places: been }, weather: morning, line: [[-538.5, -3036], [-534, -3042]],
    async setup() { await R.go(-551, -3021.5, -0.7); await this.luck(47); await this.run(1.5); this.tidy(); },
    frame(t) { this.first(t); this.at(t, 0.3, () => this.fresh('wrigley')); this.stroll(this.line, 0.6); },
    camera(t) { const [x, y, z, a, b, c, f] = this.way([[0, -556.2, 9.3, -3017.2, -533, 13.4, -3046, 56], [1.2, -554, 13, -3020.5, -528, 16.5, -3050, 56], [2.4, -545, 31, -3032, -506, 18, -3076, 57], [4.4, -524, 58, -3054, -466, 4, -3126, 58]], t); R.look([x, y, z], [a, b, c], f); } },

  // ---- people ----
  // Walt plays both sides at the Chess Pavilion. Somebody comes along the shore and asks.
  { ...mine, id: '501-walt', date: '2026-06-20T17:00:00-05:00', save: { xp: 2210, camera: third }, weather: { temp: 78, feels: 78, wind: 7 },
    line: [[2083.95, 961.15]],
    async setup() { await R.go(2082.6, 963.9, -0.4); await this.luck(51); await this.run(1.6); await this.run(0.75, () => this.stroll(this.line, 0.7)); this.tidy(); this.y = sim.player.y; },
    frame(t) { this.first(t); this.stroll(this.line, 0.7); this.aim(-1.1, -0.05); this.at(t, 1.0, () => { R.tap('KeyE'); this.style('.prompt { display: none !important; }'); }); },
    camera(t) { const [x, h, z, a, k, b] = this.way([[0, 2087.35, 1.42, 957.1, 2084.6, 1.05, 961.0], [1.6, 2086.75, 1.42, 956.5, 2084.85, 1.08, 960.6], [3.4, 2085.9, 1.4, 956.2, 2085.0, 1.1, 960.3]], t); R.look([x, this.y + h, z], [a, this.y + k, b], 44); } },

  // The window of The Wieners Circle, and the one word.
  { ...mine, id: '502-order', date: '2026-06-20T17:30:00-05:00', save: { xp: 2235, places: ['wieners'], camera: third }, weather: { temp: 78, feels: 78, wind: 7 },
    async setup() {
      const { builder } = await import('/src/landmarks/wieners/stand.ts'), B = (this.B = builder()), [x, , z] = B.world(1.5, 0, -6.2); await R.go(x, z, B.yaw(-1, 0)); await this.luck(52); await this.run(1.2);
      R.tap('KeyE'); await this.run(0.4); R.tap('Digit1'); await this.run(0.4); this.tidy();
    },
    frame(t) { this.first(t); this.at(t, 0.55, () => sim.game.question?.step(1)); this.at(t, 0.8, () => R.tap('Digit1')); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, -2.9, 1.62, -8.6, 1.4, 1.4, -5.6], [2.4, -2.4, 1.6, -8.95, 1.4, 1.42, -5.9]], t); R.look(this.B.world(x, y, z), this.B.world(a, b, c), 52); } },

  // On Wells Street, somebody comes the other way.
  { ...mine, id: '503-wheel', date: '2026-06-20T17:40:00-05:00', save: { xp: 2240, camera: third }, weather: { temp: 78, feels: 78, wind: 7 }, settings: { fov: 60 },
    async setup() { await R.go(1247.5, 1046, 0.1); await this.luck(53); await this.run(1.5); this.tidy(); },
    frame(t) {
      if (t > 0.25 && t < 1.05) R.keys('KeyT'); else if (t >= 1.05) R.keys();
      if (t > 0.55 && t < 0.95) sim.game.wheel.steer(0, -14); // up: Wave
      if (t < 0.25) this.aim(0.1 + 0.1 * t, -0.03);
    } },

  // The other side: whoever is meant waves back and walks on.
  { ...mine, id: '504-back', date: '2026-06-20T17:40:00-05:00', save: { xp: 2240, camera: third }, weather: { temp: 78, feels: 78, wind: 7 },
    async setup() {
      await R.go(1247.5, 1046, 0.1); await this.luck(53); const { folk, WEAR } = await import('/src/render/people.ts'), { WAVE } = await import('/src/anim/gestures.ts'); this.wave = WAVE;
      this.q = sim.game.locals.extra({ x: 1246.3, y: sim.world.surface(1246.3, 1034).y, z: 1033.4, yaw: Math.PI, mode: 'walk', speed: 1.35, lives: true, keen: true, folk: { ...folk(this.dice(3), {}), top: 0xd8a532, low: 0x33475c, wear: WEAR.bag | WEAR.longHair } });
      this.step(1.5); await this.run(1.5, () => this.step(1 / 30)); this.tidy();
    },
    step(dt) { const q = this.q; if (dt > 1) return; q.z += 1.35 * dt; q.y = sim.world.floor(q.x, q.z, q.y + 0.5).y; },
    frame(t, dt) { this.first(t); this.step(dt); this.at(t, 0.1, () => { this.q.over = this.wave; }); },
    camera(t) { const q = this.q, y = sim.world.surface(1247, 1043).y; R.look([1247.9 - 0.25 * t, y + 1.5, 1043.6], [q.x + 0.15, q.y + 1.32, q.z], 27); } },

  // ---- quests ----
  // Across Southport toward the lights.
  { ...mine, ...house, id: '801-marquee', date: '2026-06-20T21:10:00-05:00', save: { xp: 5200, camera: third }, weather: { temp: 72, feels: 72, wind: 6 },
    async setup() {
      await this.frame0(); const [x, , z] = this.W(-3.2, 0, 15.6); await R.go(x, z, 0); await this.luck(181);
      const { folk } = await import('/src/render/people.ts'), L = sim.game.locals, r = this.dice(4);
      // A few people who have tickets: two go in, others come up the street.
      this.guests = [[-3.6, 9.4, 1], [-3.0, 8.5, 1], [-3.9, 21.4, 0], [-3.2, 22.3, 0], [-4.0, -4.5, 2]].map(([u, w, kind]) => { const p = this.W(u, 0, w), q = L.extra({ x: p[0], y: sim.world.surface(p[0], p[2]).y, z: p[2], yaw: 0, mode: 'walk', speed: 1.2, folk: folk(r, {}) }); return { q, u, w, kind }; });
      await this.run(1, (t) => this.crowd(1 / 30)); this.leg = 0; this.tidy();
    },
    crowd(dt) {
      for (const g of this.guests) {
        const to = g.kind === 1 ? (g.w > 5.2 ? [-2.2, 5.0] : [2.6, 4.6]) : g.kind === 2 ? [-3.2, 40] : [-3.3, 5], dx = to[0] - g.u, dz = to[1] - g.w, d = Math.hypot(dx, dz) || 1, v = 1.2;
        g.u += (dx / d) * v * dt; g.w += (dz / d) * v * dt; const p = this.W(g.u, 0, g.w); g.q.yaw = Math.atan2(g.q.x - p[0], g.q.z - p[2]); g.q.x = p[0]; g.q.z = p[2]; g.q.y = sim.world.floor(p[0], p[2], g.q.y + 0.5).y; g.q.speed = v;
      }
    },
    frame(t, dt) { this.first(t); this.crowd(dt); const l = [[-3.0, 8.2], [-1.6, 5.2], [1.5, 4.5]].map(([u, w]) => { const p = this.W(u, 0, w); return [p[0], p[2]]; }); this.stroll(l, 0.6); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, -14.5, 1.5, 25, -1.5, 5.6, 4], [1.8, -12.2, 1.6, 20.2, -1.4, 4.7, 4.2], [3.9, -9.2, 1.75, 14.8, -1.2, 3.6, 4.4]], t); R.look(this.W(x, y, z), this.W(a, b, c), 48); } },

  // The painted sky of the hall, and down to the rows while the lights go out.
  { ...mine, ...house, id: '802-stars', date: '2026-06-20T21:15:00-05:00', save: { xp: 5200, camera: third }, seat: [15, 11],
    async setup() {
      await this.frame0(); const { seatAt } = await import('/src/landmarks/musicbox/plan.ts'), s = seatAt(...this.seat); this.s = s; const [x, , z] = this.W(s.x, 0, s.z + 0.3);
      await R.go(x, z, Math.PI); await this.luck(82); this.M = (await import('/src/landmarks/musicbox.ts')).house; await this.run(1.5); this.tidy();
    },
    frame(t, dt) {
      this.first(t); this.at(t, 0.4, () => R.tap('KeyE')); this.at(t, 0.5, () => { if (!sim.game.act) this.M.show.start(...this.seat); });
      if (t > 0.5 && this.M.show.t !== null) this.M.show.t += dt * 0.7; // a little faster than in the game, to be dark by the cut
    },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, 25.2, 3.6, 7.6, 25.6, 11.6, 18], [1.3, 25.4, 3.7, 8.2, 26.0, 8.2, 22], [3.4, 25.9, 3.5, 9.4, 26.3, 2.6, 30]], t); R.look(this.W(x, y, z), this.W(a, b, c), 60); } },

  // From the screen: the faces in the light of the projector.
  { ...mine, ...house, id: '803-projector', date: '2026-06-20T21:15:00-05:00', save: { xp: 5200, camera: third }, seat: [18, 11],
    async setup() {
      await this.frame0(); const { seatAt, floorAt, HOUSE } = await import('/src/landmarks/musicbox/plan.ts'), s = seatAt(...this.seat); this.s = s; const [x, , z] = this.W(s.x, 0, s.z + 0.3);
      await R.go(x, z, Math.PI); await this.luck(83);
      const M = (this.M = (await import('/src/landmarks/musicbox.ts')).house); M.show.start(...this.seat);
      const { folk } = await import('/src/render/people.ts'), r = this.dice(9);
      for (const [row, k] of [[18, 13], [18, 9], [19, 7], [17, 10], [17, 15], [17, 12], [16, 8]]) { const q = seatAt(row, k), [a, , b] = this.W(q.x, 0, q.z - 0.02); sim.game.locals.extra({ x: a, y: HOUSE.y + floorAt(q.z), z: b, yaw: Math.PI + HOUSE.a, mode: 'sit', seat: 0.45, folk: folk(r, {}) }); }
      // The light of the picture on heads and shoulders, which the hall itself is too large for.
      const [cx, , cz] = this.W(s.x, 0, s.z - 1.2), y = HOUSE.y + floorAt(s.z); this.glow = { x: cx, z: cz, a: HOUSE.a, hx: 7, hz: 3.4, y0: y + 0.78, y1: y + 1.75, color: 0xd6e2ff, level: 0.05, keep: 0 }; sim.game.rooms.add(this.glow);
      sim.advance(1 / 30); for (let i = 0; i < 900 && M.show.t < 25.17; i++) sim.advance(1 / 30, 1 / 30);
      this.tidy();
    },
    frame(t) { this.first(t); },
    camera(t) {
      const s = this.s, [x, y, z, a, b, c] = this.way([[0, s.x + 1.05, 1.62, s.z + 3.35, s.x + 0.1, 1.98, s.z - 2], [2.4, s.x + 0.45, 1.66, s.z + 2.95, s.x + 0.05, 2.0, s.z - 2]], t); R.look(this.W(x, y, z), this.W(a, b, c), 36);
      const h = this.M.show.hands, n = 0.5 + 0.5 * Math.sin(t * 61) * Math.sin(t * 37 + 1), on = R.ease((t + 0.02) / 0.12); if (h) { h.room.level = 0.05 + on * (0.05 + 0.03 * n); h.room.color = 0xb9c8f0; this.glow.level = 0.05 + on * (0.34 + 0.2 * n); sim.game.rooms.update(sim.stage.camera.position); }
    } },

  // Eighteen musicians, and nobody goes first.
  { ...mine, id: '804-band', date: '2026-06-20T17:50:00-05:00', save: { xp: 5200, camera: third }, weather: { temp: 78, feels: 78, wind: 7 },
    async setup() { await R.go(1158.2, -613.2, 1.6); await this.luck(84); await this.run(4); this.tidy(); this.y = sim.world.surface(1153.6, -611.7).y; },
    frame(t) { this.first(t); },
    camera(t) { const [x, h, z, a, k, b] = this.way([[0, 1153.9, 1.5, -607.6, 1149.6, 1.45, -613.2], [2, 1154.6, 1.5, -610.0, 1149.4, 1.4, -611.8]], t); R.look([x, this.y + h, z], [a, this.y + k, b], 40); } },

  // One dryer runs.
  { ...mine, id: '805-dryer', alone: true, date: '2026-06-21T01:00:00-05:00', save: { xp: 5200 }, weather: { temp: 66, feels: 66, wind: 5 },
    async setup() { const B = (await import('/src/landmarks/dryer/plan.ts')).builder(); this.W = (x, y, z) => B.world(x, y, z); const [x, , z] = this.W(-2.2, 0, 41.5); await R.go(x, z, -1.9); await this.luck(85); await this.run(2.5); this.tidy(); },
    frame(t) { this.first(t); },
    camera(t) { const [x, y, z, a, b, c, f] = this.way([[0, -4.2, 1.5, 40.2, 6, 1.75, 37.0, 48], [0.55, -1.0, 1.5, 38.5, 10, 1.6, 37.2, 46], [1.1, 4.6, 1.48, 37.75, 13.3, 1.46, 37.3, 42], [1.9, 9.7, 1.46, 37.45, 13.3, 1.43, 37.33, 36]], t); R.look(this.W(x, y, z), this.W(a, b, c), f); } },

  // The bridge at Cortland Street goes up, and an old cab waits at the line.
  { ...mine, id: '806-gap', date: '2026-06-20T20:10:00-05:00', save: { xp: 5200, counts: { 'step:gap': 1 } }, weather: { temp: 74, feels: 74, wind: 6 },
    async setup() {
      await R.go(-1243, 354.6, -1.57); await this.luck(86); await this.run(2.5); R.tap('KeyE'); await this.run(1.2); if (!sim.game.act) throw new Error('not in the cab');
      R.tap('Space'); await this.run(3.4); this.y = sim.world.surface(-1250, 357).y;
    },
    frame(t) { this.first(t); },
    camera(t) { const [x, h, z, a, k, b] = this.way([[0, -1251.5, 0.7, 360.6, -1236, 2.4, 356.4], [1.9, -1249.2, 0.85, 359.6, -1236, 2.9, 356.4]], t); R.look([x, this.y + h, z], [a, this.y + k, b], 46); } },

  // The paper knows.
  { ...mine, id: '807-echo', date: '2026-06-20T07:00:00-05:00', save: { xp: 5200, camera: third, quests: { homerun: 1781900000000, lride: 1781800000000 }, best: { homer: 7 }, counts: { 'rounds:homer': 4 } }, weather: { temp: 66, feels: 66, wind: 6 },
    async setup() { const x = 113.6, z = 194.9; const { BOXES } = await import('/src/landmarks/echo/box.ts'), b = BOXES.find((q) => q.name === 'Armitage and Halsted'), n = [Math.cos(b.a), -Math.sin(b.a)]; await R.go(b.x + n[0] * 1.0, b.z + n[1] * 1.0, Math.atan2(n[0], n[1])); await this.luck(87); await this.run(1.5); this.tidy(); },
    frame(t) { this.at(t, 0.2, () => R.tap('KeyE')); } },

  // The journal, a page on every beat.
  { ...mine, ...book, id: '808-journal', date: '2026-06-20T21:30:00-05:00', save: PAST, pages: ['places', 'wildlife', 'games', 'locals', 'quests'],
    async setup() { await R.go(2110, 640, -0.4); await this.luck(88); this.learn(); await this.run(0.5); this.tidy(); this.n = 0; },
    frame(t) {
      this.at(t, 0.1, () => { R.tap('KeyJ'); });
      const n = Math.floor((t - 0.5) / 0.5 + 0.02) + 1; if (n > this.n && t >= 0.5 && this.pages[n - 1]) { this.n = n; sim.game.pages.open(this.pages[n - 1]); }
      this.roll(t < 0.5 ? 0 : ((t - 0.5) % 0.5) * 60);
    } },

  // Three that nobody has been introduced to.
  { ...mine, ...book, id: '809-secret', date: '2026-06-20T21:30:00-05:00', save: PAST,
    async setup() {
      await R.go(2110, 640, -0.4); await this.luck(88); this.learn(); await this.run(0.5); this.tidy(); R.tap('KeyJ'); await this.run(0.2); sim.game.pages.open('quests'); await this.run(0.2);
      const l = document.querySelector('ul.secrets'); l.scrollIntoView({ block: 'center' }); const li = [...l.children]; if (li.some((e) => e.textContent.trim() !== '???')) throw new Error('a hint can be read'); this.li = li;
    },
    frame(t) { const l = this.li[0].parentElement, k = 2.3 + 0.12 * t, b = this.box ??= l.getBoundingClientRect(); sim.menu.root.style.transformOrigin = `${b.left + b.width / 2}px ${b.top + 40}px`; sim.menu.root.style.transform = `translate(${innerWidth / 2 - b.left - b.width / 2}px, ${innerHeight / 2 - b.top - 40}px) scale(${k})`; } },

  // ---- one's own ----
  // Something else to wear on every beat. The one with the lock opens.
  { ...mine, id: '1001-look', date: '2026-06-20T19:00:00-05:00', save: { xp: 2640, quests: { lride: 1, dibs: 1, fish1: 1 }, camera: third }, weather: { temp: 77, feels: 77, wind: 7 },
    put: [['Striped tee', 'Shorts', 'Sunglasses'], ['January parka', 'Beanie', 'Black pants', 'No glasses'], ['Dibs tee', 'Fedora', 'Khakis'], ['No ketchup tee', 'Hot dog hat', 'Shorts']],
    async setup() { await R.go(2110, 640, -0.4); await this.luck(18); await this.run(0.6); this.tidy(); this.n = 0; },
    frame(t) {
      this.at(t, 0.1, () => R.tap('KeyL')); const n = Math.floor(t / 0.5 + 0.02);
      if (n > this.n) { this.n = n; if (n === 4) { sim.store.data.quests.hotdog = 1; sim.menu.open('look'); } for (const w of this.put[n - 1] ?? []) [...document.querySelectorAll('.pane.look button')].find((b) => b.textContent.trim() === w && !b.disabled)?.click(); }
      sim.game.studio = 3.0 + 0.22 * t;
    } },

  // Pigeons go up, and the world stands still. Then the hour moves.
  { ...mine, id: '1002-photo', date: '2026-06-20T18:10:00-05:00', save: { xp: 2700, camera: third }, weather: { temp: 77, feels: 77, wind: 7 },
    async setup() {
      await R.go(1378, 968, 0.4); await this.luck(92); await this.run(2.5); const P = sim.player, A = sim.game.animals, near = A.bands.filter((b) => b.kind === 'pigeon').sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; this.flock = near; if (!near) throw new Error('no pigeons');
      const a = 0.9; P.place(near.x + Math.sin(a) * 4.6, near.z + Math.cos(a) * 4.6, a); this.yaw = a; await this.run(0.6); this.tidy();
    },
    frame(t) {
      if (t < 0.55) { R.keys('KeyW', 'ShiftLeft'); this.aim(this.yaw, 0.02); } else R.keys(...(t > 0.75 ? ['KeyD'] : []));
      this.at(t, 0.05, () => this.flock.startle(sim.game.animals.scene, sim.player.x, sim.player.z)); this.at(t, 0.6, () => R.tap('KeyK'));
      const h = document.querySelector('.dial.hour input'), k = R.ease((t - 0.95) / 1.1);
      if (t > 0.95) { h.value = String(18.25 + 2.5 * k); h.dispatchEvent(new Event('input')); sim.input.turn(5.5, 0); }
      if (t > 0.7) { const b = h.getBoundingClientRect(), x = b.left + 8 + (b.width - 16) * (Number(h.value) / 23.75); this.mouse(x, b.top + b.height / 2, t > 0.93); }
    } },

  // A song begins, and where they all are.
  { ...mine, id: '1003-song', date: '2026-06-20T19:50:00-05:00', save: { xp: 2720, camera: third }, weather: { temp: 76, feels: 76, wind: 6 }, line: [[1290, -2240], [1262, -2330]],
    async setup() { await R.go(1289, -2215, 0.5); await this.luck(93); const M = sim.game.music; M.box.songs.forEach((s, i) => { if (i % 3) sim.store.data.counts[`song:${s.id}`] = 1; }); await this.run(1.6, () => { sim.input.stick = [0, 0.62]; this.aim(0.35, -0.05); }); this.tidy(); },
    frame(t) {
      if (t < 0.85) { sim.input.stick = [0, 0.62]; this.aim(0.35 - 0.05 * t, -0.05); } else sim.input.stick = [0, 0];
      this.at(t, 0.1, () => { const M = sim.game.music; M.title(M.box.songs.find((s) => sim.store.data.counts[`song:${s.id}`])); }); this.at(t, 0.85, () => sim.game.pages.open('music'));
    } },

  // Part after part goes, until only the city is left.
  { ...mine, id: '1004-screen', date: '2026-06-20T20:00:00-05:00', save: { xp: 2720, camera: third }, weather: { temp: 76, feels: 76, wind: 6 },
    async setup() { await R.go(1262, -2300, -2.4); await this.luck(94); await this.run(1.5); this.tidy(); this.n = 0; },
    parts: [['showClock'], ['showSign', 'showGrid', 'showArea'], ['showXp'], ['minimap']],
    frame(t) { const n = Math.floor((t - 0.2) / 0.25 + 1.02); if (n > this.n && this.parts[n - 1]) { this.n = n; for (const k of this.parts[n - 1]) sim.settings[k] = false; sim.game.applySettings(); } this.aim(-2.4 - 0.05 * t, -0.03); } },

  // The same city on a phone.
  { ...mine, id: '1005-phone', date: '2026-06-20T20:05:00-05:00', save: { xp: 2740, camera: third }, weather: { temp: 75, feels: 75, wind: 6 }, line: [[2041.44, 1190.54], [2047.67, 1260.45], [2052.76, 1299.91], [2069.44, 1392.22], [2100.81, 1541.99]],
    ride(gas = 0.75) { this.left = this.steer(this.line, 9); sim.input.stick = [-Math.max(-0.78, Math.min(0.78, this.left * 0.8)), gas]; this.aim(-2.83, -0.05); },
    async setup() { await R.go(2054, 1307, -2.96); await this.luck(95); sim.garage.summon('bike'); await this.run(1.2, () => this.ride(0.4)); this.tidy(); },
    frame(t) { this.ride(0.25 + 0.7 * R.ease(t / 0.6)); const k = document.querySelector('.stick'), i = k?.firstElementChild, [x, y] = sim.input.stick; if (k) { k.classList.add('held'); i.style.transform = `translate(${x * 50}px, ${-y * 50}px)`; } },
    thumb(t) { const k = document.querySelector('.stick'); if (!k) return []; const b = k.getBoundingClientRect(), [x, y] = sim.input.stick; return [[b.left + b.width / 2 + x * 50, b.top + b.height / 2 - y * 50]]; } },
];
