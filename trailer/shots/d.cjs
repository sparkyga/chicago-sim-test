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
  /** Walk this way, wherever one looks. */
  along(yaw, gas = 0.44) { const a = yaw - sim.player.yaw; sim.input.stick = [-Math.sin(a) * gas, Math.cos(a) * gas]; },
  /** Once, as soon as it is this late. */
  at(t, s, f) { const k = `at${s}`; if (t >= s - 1e-6 && !this[k]) { this[k] = true; f(); } },
  /** The place or neighborhood that is announced next is new. */
  fresh(...names) { const E = sim.game.explore, D = sim.store.data; E.said = new Map(); D.places = D.places.filter((p) => !names.includes(p)); D.hoods = D.hoods.filter((h) => !names.includes(h)); E.wait = 0; E.since = 9; E.place = null; if (names.some((n) => sim.atlas.hoods.some((h) => h.name === n))) E.area = ''; },
  /** The map on its way from the beach to the ballpark, with the seconds from the cut between 301 and 302. */
  north(t) { return this.way([[-0.55, 2093, 930, 0.3], [-0.3, 2010, 640, 0.29], [0, 1240, -900, 0.26], [0.25, 60, -2600, 0.32], [0.45, -330, -3040, 0.45], [0.7, -380, -3080, 0.55], [2.4, -400, -3090, 0.64]], t); },
  /** While a page of the menu covers all of the city, the city need not be drawn. That saves nearly all of the time. */
  covered(when = () => true) { const S = sim.stage, draw = S.render.bind(S); S.render = (...a) => { if (sim.menu.isOpen && when()) return; draw(...a); }; },
  /** The big map, looking here. Where a place on it is in the window. */
  chart(x, z, s) { const M = sim.menu.map; M.cx = x; M.cz = z; M.s = s; M.paint(); },
  spotOn(x, z) { const M = sim.menu.map, b = M.el.getBoundingClientRect(); return [(x - M.cx) * M.s + b.width / 2 + b.left, (z - M.cz) * M.s + b.height / 2 + b.top]; },
  /** The pointer goes along points [time, x, y], down for a moment at the times in `clicks`. */
  point(t, pts, clicks = []) { const [x, y] = R.at(pts, t); this.mouse(x, y, clicks.some((c) => t >= c - 0.05 && t < c + 0.09)); },
  /** Passers-by on the way of the player: [to the right, ahead, 1 the same way or -1 toward us]. */
  async crowd(list) {
    const { folk } = await import('/src/render/people.ts'), r = this.dice(5), P = sim.player, f = [-Math.sin(this.yaw), -Math.cos(this.yaw)], o = [-f[1], f[0]];
    this.folks = list.map(([a, b, k]) => { const x = P.x + f[0] * b + o[0] * a, z = P.z + f[1] * b + o[1] * a; return { k, f, q: sim.game.locals.extra({ x, y: sim.world.surface(x, z).y, z, yaw: this.yaw + (k < 0 ? Math.PI : 0), mode: 'walk', speed: 1.3, lives: true, folk: folk(r, {}) }) }; });
  },
  pass(dt) { for (const { q, f, k } of this.folks) { q.x += f[0] * 1.3 * k * dt; q.z += f[1] * 1.3 * k * dt; q.y = sim.world.floor(q.x, q.z, q.y + 0.5).y; } },
  middle(e, u = 0.5, v = 0.5) { const b = e.getBoundingClientRect(); return [b.left + b.width * u, b.top + b.height * v]; },
};
/** Where the day has begun, and where the way goes. */
mine.start = [2093, 930]; mine.goal = { x: -462, z: -3128, label: 'Wrigley Field', place: 'wrigley' };
const third = { foot: 'third', ride: 'third' };
/** The Music Box: its own frame, x into the house, z down the street. */
const house = { async frame0() { const B = (await import('/src/landmarks/musicbox/plan.ts')).builder(); this.W = (x, y, z) => B.world(x, y, z); } };

const morning = { temp: 72, feels: 72, wind: 7 }, been = ['northbeach', 'chess', 'zoo'];
const GOAL = mine.goal;

/** What this player has done so far, for the journal. Nothing secret among it. */
const DONE = ['homerun', 'lride', 'zoo', 'hotdog', 'movie', 'dibs', 'rings', 'sprint', 'talk', 'fish1', 'fish5', 'dryer', 'cards', 'glovework', 'kings', 'rope'];
const PAST = { xp: 5400, camera: third, counts: Object.fromEntries(['michael', 'tavern', 'cafe', 'mansion', 'armitage'].map((k) => [`card:${k}`, 2])), quests: Object.fromEntries(DONE.map((q, i) => [q, 1781000000000 + i * 52000000])), hoods: ['Lake View', 'Lincoln Park', 'Old Town', 'Wrigleyville', 'Gold Coast'] };
/** Two people on the promenade by the Chess Pavilion: the player, and somebody with a bag who comes from downtown. */
const meet = {
  spot: [2096, 968], way0: 2.9,
  async guest(far) {
    const { folk, WEAR } = await import('/src/render/people.ts'); this.wave = (await import('/src/anim/gestures.ts')).WAVE; const [x, z] = this.spot, f = [-Math.sin(this.way0), -Math.cos(this.way0)], r = [-f[1], f[0]], a = far + 1.35 * 1.2; this.f = f;
    const X = x + f[0] * a + r[0] * 1.5, Z = z + f[1] * a + r[1] * 1.5; this.r = r; this.q = sim.game.locals.extra({ x: X, y: sim.world.surface(X, Z).y, z: Z, yaw: this.way0 + Math.PI, mode: 'walk', speed: 1.35, lives: true, keen: true, folk: { ...folk(this.dice(3), {}), top: 0xd8a532, low: 0x33475c, wear: WEAR.bag | WEAR.longHair } });
  },
  come(dt) { const q = this.q; q.x -= this.f[0] * 1.35 * dt; q.z -= this.f[1] * 1.35 * dt; q.y = sim.world.floor(q.x, q.z, q.y + 0.5).y; },
};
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
    async setup() { await R.go(...this.start, -2.86); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(41); await this.run(2.4); this.tidy(); sim.settings.sway = 'off'; },
    frame(t) {
      const [y, p] = R.at([[0, -2.86, -0.04], [1.3, -2.78, -0.05]], t); if (t < 1.3) this.aim(y, p);
      this.at(t, 1.3, () => { const b = document.querySelector('.mini').getBoundingClientRect(); this.box = [b.left, b.top, b.width, b.height]; R.tap('KeyM'); });
      if (t > 1.3 + 1e-6 && sim.menu.isOpen) {
        // It opens where the small one was, at the same scale, and grows from there.
        const k = R.ease((t - 1.33) / 0.62), [l, u, w, h] = this.box, e = sim.menu.root, W = innerWidth, H = innerHeight, M = sim.menu.map, m = M.el.getBoundingClientRect(), s = 0.42 + (0.3 - 0.42) * k, mx = m.left + m.width / 2, my = m.top + m.height / 2;
        e.style.transition = e.style.animation = 'none'; e.style.opacity = 1; e.style.clipPath = `inset(${u * (1 - k)}px ${(W - l - w) * (1 - k)}px ${(H - u - h) * (1 - k)}px ${l * (1 - k)}px round ${6 * (1 - k)}px)`;
        const P = sim.player; this.chart(P.x + ((mx - (l + w / 2)) / s) * (1 - k), P.z + ((my - (u + h / 2)) / s) * (1 - k), s);
        if (t > 1.95) this.chart(...this.north(t - 2.5));
      }
    } },

  // North to the ballpark, a pin.
  { ...mine, id: '302-pin', date: '2026-06-20T08:30:00-05:00', save: { xp: 1240, camera: third, places: been }, weather: morning, 
    async setup() { await R.go(...this.start, -2.78); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(41); await this.run(1); this.tidy(); R.tap('KeyM'); await this.run(0.4); this.chart(...this.north(0)); this.covered(); },
    frame(t) {
      const M = sim.menu.map, [x, z, s] = this.north(t);
      if (!M.sel) this.chart(x, z, s); else { M.s *= 1.0013; M.paint(); }
      const p = this.spotOn(this.goal.x, this.goal.z), [bx, by] = M.wayBtn.getBoundingClientRect().width ? this.middle(M.wayBtn) : p;
      this.at(t, 0.5, () => { const b = M.el.getBoundingClientRect(); M.drop(p[0] - b.left, p[1] - b.top); if (M.sel?.place !== 'wrigley') M.pick({ ...this.goal }); });
      this.at(t, 1.5, () => M.wayBtn.click());
      if (t < 0.52) this.point(t, [[0, 700, 430], [0.44, p[0] + 3, p[1] + 2]], [0.5]); else this.point(t, [[0.75, p[0] + 3, p[1] + 2], [1.4, bx, by]], [0.5, 1.5]);
    } },

  // The line runs from the beach through the streets, and the map goes with its head.
  { ...mine, id: '303-route', date: '2026-06-20T08:30:00-05:00', save: { xp: 1240, camera: third, places: been }, weather: morning, 
    async setup() {
      await R.go(...this.start, -2.78); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(41); await this.run(1); this.tidy(); R.tap('KeyM'); await this.run(0.3);
      const M = sim.menu.map, F = sim.game.finder; M.select({ ...this.goal }, 0.4); for (let i = 0; i < 400 && !M.way; i++) await new Promise((r) => setTimeout(r, 20)); M.wayBtn.click();
      for (let i = 0; i < 400 && !F.line(); i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 20)); }
      this.all = F.line().map((p) => [...p]); this.sum = [0]; for (let i = 1; i < this.all.length; i++) this.sum.push(this.sum[i - 1] + Math.hypot(this.all[i][0] - this.all[i - 1][0], this.all[i][1] - this.all[i - 1][1]));
      F.line = () => this.shown; this.bold(1.6); this.covered(); this.cut(0); await this.run(0.2);
    },
    /** The line a little wider than in the game: it is on the screen for a second and a half. */
    bold(k) { const c = sim.menu.map.cv.getContext('2d'), stroke = c.stroke.bind(c); c.stroke = (...a) => { const w = c.lineWidth, s = c.strokeStyle; if (w > 3.4 && w < 12 && (s === '#0a6fb3' || s === 'rgba(255, 255, 255, 0.9)')) c.lineWidth = w * k; stroke(...a); c.lineWidth = w; }; },
    /** As much of the line as this. */
    cut(k) { const S = this.sum, m = S[S.length - 1] * k; let i = 1; while (i < S.length - 1 && S[i] < m) i++; const u = (m - S[i - 1]) / (S[i] - S[i - 1] || 1), a = this.all[i - 1], b = this.all[i]; this.head = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; this.shown = [...this.all.slice(0, i), this.head]; },
    frame(t) {
      const k = R.ease(t / 1.15); sim.menu.map.way = null; this.cut(Math.max(0.002, k)); const [hx, hz] = this.head, h = this.look ??= [this.start[0], this.start[1]]; h[0] += (hx - h[0]) * 0.2; h[1] += (hz - h[1]) * 0.2;
      const [s] = R.at([[0, 0.42], [0.55, 0.34], [1.3, 0.52]], t); this.chart(h[0] - 150 / s * 0.6, h[1], s);
      const e = document.querySelector('.tell'); if (e) e.style.opacity = R.ease((t - 0.75) / 0.25);
    } },

  // On Southport, on the way.
  { ...mine, id: '304-walk', date: '2026-06-20T08:50:00-05:00', save: { xp: 1240, camera: third, places: been, pin: GOAL }, weather: morning, settings: { fov: 62 },
    line: [[-450, -2889.5], [-466, -2914.9]], yaw: 0.551,
    async setup() {
      await R.go(-441.4, -2875.4, 0.551); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(44); sim.game.waypoint = this.goal; for (let i = 0; i < 60 && !sim.game.finder.line(); i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 30)); }
      await this.crowd([[2.4, 9.5, -1], [2.9, 14.5, -1], [1.5, 6.5, 1]]); await this.run(1.2, () => { this.stroll(this.line, 0.44); this.aim(0.98, 0); this.pass(1 / 30); }); this.tidy();
    },
    frame(t, dt) { this.stroll(this.line, 0.44); this.pass(dt); const [y, p] = R.at([[0, 0.98, 0.02], [2.9, 0.72, -0.03]], t); this.aim(y, p); } },

  // Under the tracks, where the next neighborhood begins.
  { ...mine, id: '305-hood', date: '2026-06-20T08:55:00-05:00', save: { xp: 1265, camera: third, places: been, pin: GOAL }, weather: morning, settings: { fov: 66 },
        async setup() {
      const T = sim.game.trains, l = T.lines[2]; await R.go(-283, -3019.1, 1.4); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(45); sim.game.waypoint = this.goal; await this.run(1); this.tidy();
      const s = l.nearest(-299, -3030).s; let a = 0; while (l.pos(a) < s - 25 && a < 4000) a += 0.05; T.fleet.clock = l.phase + 200 * T.HEADWAY + a; T.fleet.update(0); this.hood = sim.game.explore.areaAt(sim.player.x, sim.player.z);
      await this.run(0.6, () => { sim.input.stick = [0, 0.44]; this.aim(1.36, 0.14); });
    },
    frame(t) { this.first(t); this.at(t, 0, () => this.fresh(this.hood)); sim.input.stick = [0, 0.44]; this.aim(1.56, 0); },
    // From the curb, past the tree that stands on the sidewalk.
    camera(t) { const y = sim.world.surface(-279, -3022).y, [x, h, z, a, k, b] = this.way([[0, -277.2, 1.5, -3024.0, -292, 3.5, -3021.4], [1.9, -279.8, 1.6, -3023.5, -294, 4.1, -3021.2]], t); R.look([x, y + h, z], [a, y + k, b], 56); } },

  // The map once more: Teleport.
  { ...mine, id: '306-skip', date: '2026-06-20T09:00:00-05:00', save: { xp: 1290, camera: third, places: been, pin: GOAL }, weather: morning, 
    async setup() { await R.go(-281, -3021.2, 1.5); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(45); sim.game.waypoint = this.goal; await this.run(0.6); this.tidy(); sim.hud.announce = () => {}; sim.game.progress.gain = () => {}; R.tap('KeyM'); await this.run(0.3); const M = sim.menu.map; this.chart(-330, -3060, 0.62); M.pick({ ...this.goal }); for (let i = 0; i < 40; i++) { sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 25)); } /* until the route has made up its mind */ this.style('.veil { display: none; }'); this.blink = document.createElement('div'); this.blink.className = 'lab'; this.blink.style.cssText = 'position:fixed;inset:0;z-index:97;pointer-events:none;background:#cfe3ea;opacity:0'; document.body.append(this.blink); this.covered(); },
    frame(t) {
      const M = sim.menu.map; if (sim.menu.isOpen && t < 0.5) { const s = 0.62 + 0.09 * t; M.s = s; M.paint(); }
      if (sim.menu.isOpen) this.to = this.middle(M.goBtn, 0.55, 0.55);
      this.at(t, 0.5, () => M.goBtn.click()); this.blink.style.opacity = t < 0.5 - 1e-6 ? 0 : 1 - R.ease((t - 0.56) / 0.24); this.point(t, [[0, 560, 560], [0.42, ...this.to]], [0.5]); document.querySelector('.film-mouse').hidden = !sim.menu.isOpen;
    } },

  // Clark and Addison, over the marquee until the field lies open.
  { ...mine, id: '307-wrigley', date: '2026-06-20T09:00:00-05:00', save: { xp: 1290, camera: third, places: been }, weather: morning,
    // Where the click has put the player, with the game's own view first.
    async setup() {
      await R.go(-318, -3021.2, 1.5); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(47); sim.hud.announce = () => {}; sim.input.lock = () => {}; /* or the browser refuses the mouse, and the game says so */ sim.menu.open('map'); sim.menu.map.pick({ ...this.goal }); sim.menu.map.goBtn.click(); await R.ready(); await this.run(2.4); delete sim.hud.announce; this.tidy();
      const P = sim.player, C = sim.stage.camera; this.yaw = P.yaw; this.p0 = [C.position.x, C.position.y, C.position.z]; this.d0 = [-Math.sin(C.rotation.y) * Math.cos(C.rotation.x), Math.sin(C.rotation.x), -Math.cos(C.rotation.y) * Math.cos(C.rotation.x)]; this.f0 = C.fov;
      console.log('landed', P.x, P.z, P.yaw, ...this.p0);
    },
    frame(t) { this.first(t); this.at(t, 1.8, () => this.fresh('wrigley')); if (t > 0.3) sim.input.stick = [0, 0.44]; },
    camera(t) {
      const p = this.p0, d = this.d0, [x, y, z, a, b, c, f] = this.way([[0, ...p, p[0] + d[0] * 40, p[1] + d[1] * 40, p[2] + d[2] * 40, this.f0], [0.7, p[0] + d[0] * 2, p[1] + 2.4, p[2] + d[2] * 2, p[0] + d[0] * 40, p[1] + 5, p[2] + d[2] * 40, this.f0 - 2], [2.2, -541, 30, -3036, -506, 17, -3076, 58], [4.4, -522, 60, -3056, -464, 4, -3128, 58]], t); R.look([x, y, z], [a, b, c], f);
    } },

  // ---- people ----
  // Walt plays both sides at the Chess Pavilion. Somebody comes along the shore and asks.
  { ...mine, id: '501-walt', date: '2026-06-20T17:00:00-05:00', save: { xp: 2210, camera: third }, weather: { temp: 78, feels: 78, wind: 7 },
    line: [[2084.4, 960.85]],
    async setup() { await R.go(2082.6, 963.9, -0.4); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(51); await this.run(1.6); await this.run(0.75, () => this.stroll(this.line, 0.7)); this.tidy(); this.y = sim.player.y; },
    frame(t) { this.first(t); this.stroll(this.line, 0.7); this.aim(-1.1, -0.05); this.at(t, 1.0, () => { R.tap('KeyE'); this.style('.prompt { display: none !important; }'); }); },
    camera(t) { const [x, h, z, a, k, b] = this.way([[0, 2087.35, 1.42, 957.1, 2084.6, 1.05, 961.0], [1.6, 2086.75, 1.42, 956.5, 2084.85, 1.08, 960.6], [3.4, 2085.9, 1.4, 956.2, 2085.0, 1.1, 960.3]], t); R.look([x, this.y + h, z], [a, this.y + k, b], 44); } },

  // The window of The Wieners Circle, and the one word.
  { ...mine, id: '502-order', date: '2026-06-20T17:30:00-05:00', save: { xp: 2235, places: ['wieners'], camera: third }, weather: { temp: 78, feels: 78, wind: 7 },
    async setup() {
      const { builder } = await import('/src/landmarks/wieners/stand.ts'), B = (this.B = builder()), [x, , z] = B.world(1.2, 0, -7.4); await R.go(x, z, B.yaw(-1, 0)); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(52); await this.run(1.2);
      R.tap('KeyE'); await this.run(0.4); R.tap('Digit1'); await this.run(0.4); this.tidy();
    },
    frame(t) { this.first(t); this.at(t, 0.55, () => sim.game.question?.step(1)); this.at(t, 0.8, () => R.tap('Digit1')); },
    camera(t) { const [x, y, z, a, b, c] = this.way([[0, -2.6, 1.57, -6.0, 0.05, 1.05, -7.65], [2.4, -2.4, 1.56, -6.3, 0.15, 1.05, -7.75]], t); R.look(this.B.world(x, y, z), this.B.world(a, b, c), 52); } },

  // Along the lake, somebody comes the other way.
  { ...mine, id: '503-wheel', date: '2026-06-20T17:40:00-05:00', save: { xp: 2240, camera: third }, weather: { temp: 78, feels: 78, wind: 7 }, settings: { fov: 60 },
    ...meet,
    async setup() { await R.go(...this.spot, 2.9); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(53); await this.guest(9.5); await this.run(1.2, () => this.come(1 / 30)); this.tidy(); },
    frame(t, dt) {
      this.come(dt); if (t > 0.15 && t < 0.85) R.keys('KeyT'); else R.keys();
      if (t > 0.4 && t < 0.8) sim.game.wheel.steer(0, -14); // up: Wave
      if (t < 0.2) this.aim(2.9 + 0.1 * t, -0.03);
    } },

  // The other side: whoever is meant waves back and walks on.
  { ...mine, id: '504-back', date: '2026-06-20T17:40:00-05:00', save: { xp: 2240, camera: third }, weather: { temp: 78, feels: 78, wind: 7 },
    ...meet,
    async setup() { await R.go(...this.spot, 2.9); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(53); await this.guest(6.4); sim.game.gesture(0); /* still waving */ await this.run(1, () => this.come(1 / 30)); this.tidy(); this.y = sim.player.y; },
    frame(t, dt) { this.first(t); this.come(dt); this.at(t, 0.05, () => { this.q.over = this.wave; }); },
    camera(t) { const q = this.q, { f, r } = this, [x, z] = this.spot, b = -1.5 + 0.1 * t, c = 0.4 - 0.1 * t; R.look([x + f[0] * b + r[0] * c, this.y + 1.55, z + f[1] * b + r[1] * c], [q.x - r[0] * 0.62, this.y + 1.36, q.z - r[1] * 0.62], 31); } },

  // ---- quests ----
  // Across Southport toward the lights.
  { ...mine, ...house, id: '801-marquee', date: '2026-06-20T21:10:00-05:00', save: { xp: 5200, camera: third }, weather: { temp: 72, feels: 72, wind: 6 },
    async setup() {
      await this.frame0(); const [x, , z] = this.W(-3.2, 0, 15.6); await R.go(x, z, 0); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(181);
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
      await R.go(x, z, Math.PI); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(82); this.M = (await import('/src/landmarks/musicbox.ts')).house; await this.run(1.5); this.tidy();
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
      await R.go(x, z, Math.PI); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(83);
      const M = (this.M = (await import('/src/landmarks/musicbox.ts')).house); M.show.start(...this.seat);
      const { folk } = await import('/src/render/people.ts'), r = this.dice(9);
      const { chuckle, popcorn } = await import('/src/anim/company.ts'), { drawn } = await import('/src/anim/gestures.ts'), { seated } = await import('/src/anim/habits.ts'), H = 0.45, ease = R.ease;
      // Somebody leans over to the left and says something.
      const whisper = drawn((q, t) => { seated(H, () => {})(q); const e = ease((t - 0.1) / 0.5), n = e * Math.sin(t * 9) * 0.03; q.p.lean = 0.06 * e; q.p.hips[2] = -0.12 * e; q.p.chest[2] = -0.34 * e; q.p.face = 0.85 * e; q.p.tilt = -0.2 * e + n; q.p.look = 0.05 + n; });
      const cast = [[18, 13, whisper, 0, 1], [18, 14, chuckle(H, 0.05, -1), -0.2, 1.2], [18, 9, chuckle(H, 0.25, 1), 0.15, 1.05], [17, 12, popcorn(H, 0.3), 0.25, 1.1, 'corn'], [17, 10, chuckle(H, 0.45, 1), -0.35, 1.1], [17, 16, popcorn(H, 0.7), 1.0, 1, 'corn'], [16, 8, chuckle(H, 0.65, -1), -0.1, 1]];
      this.rows = cast.map(([row, k, motion, from, pace, prop]) => { const q = seatAt(row, k), [a, , b] = this.W(q.x, 0, q.z - 0.02), P = sim.game.locals.extra({ x: a, y: HOUSE.y + floorAt(q.z), z: b, yaw: Math.PI + HOUSE.a, mode: 'sit', seat: H, keen: true, folk: folk(r, {}) }); if (prop) P.prop = prop; return { P, motion, from, pace, what: [1, 2, 4, 6].includes(cast.findIndex((c) => c[0] === row && c[1] === k)) ? 'laugh' : '' }; });
      this.act = (t) => { for (const q of this.rows) { const u = Math.max(0, q.from + t * q.pace); q.P.move = { motion: q.motion, t: u }; if (q.what) q.P.nod = [0, 0.11 * ease((u - 0.2) / 0.3) * Math.abs(Math.sin(u * 10.5)), 0.04 * Math.sin(u * 5)]; } }; this.act(0);
      // The light of the picture on heads and shoulders, which the hall itself is too large for.
      const [cx, , cz] = this.W(s.x, 0, s.z - 1.2), y = HOUSE.y + floorAt(s.z); this.glow = { x: cx, z: cz, a: HOUSE.a, hx: 7, hz: 3.4, y0: y + 0.78, y1: y + 1.75, color: 0xd6e2ff, level: 0.05, keep: 0 }; sim.game.rooms.add(this.glow);
      sim.advance(1 / 30); for (let i = 0; i < 900 && M.show.t < 25.17; i++) sim.advance(M.show.t < 24 ? 0.1 : 1 / 30, M.show.t < 24 ? 0.1 : 1 / 30);
      this.tidy();
    },
    frame(t) { this.first(t); this.act(t); },
    camera(t) {
      const s = this.s, [x, y, z, a, b, c] = this.way([[0, s.x + 0.85, 1.62, s.z + 3.5, s.x + 0.3, 1.84, s.z - 2], [2.4, s.x + 0.75, 1.58, s.z + 2.6, s.x + 0.4, 1.74, s.z - 2]], t); R.look(this.W(x, y, z), this.W(a, b, c), 37);
      // From the first picture on: the film gets brighter and darker, with a small tremble on top. Never a flash.
      const h = this.M.show.hands, n = 0.5 + 0.3 * Math.sin(t * 14.5 + 1.2) + 0.2 * Math.sin(t * 8.3 + 0.4), j = 0.05 * Math.sin(t * 83) * Math.sin(t * 47 + 1);
      if (h) { h.room.level = 0.05 + 0.05 * n; h.room.color = 0xb9c8f0; this.glow.level = 0.2 + 0.62 * n + j; sim.game.rooms.update(sim.stage.camera.position); }
    } },

  // Eighteen musicians, and nobody goes first.
  { ...mine, id: '804-band', date: '2026-06-20T17:50:00-05:00', save: { xp: 5200, camera: third }, weather: { temp: 78, feels: 78, wind: 7 },
    async setup() { await R.go(1158.2, -613.2, 1.6); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(84); await this.run(4); this.tidy(); this.y = sim.world.surface(1153.6, -611.7).y; },
    frame(t) { this.first(t); },
    camera(t) { const [x, h, z, a, k, b] = this.way([[0, 1153.9, 1.5, -607.6, 1149.6, 1.45, -613.2], [2, 1154.6, 1.5, -610.0, 1149.4, 1.4, -611.8]], t); R.look([x, this.y + h, z], [a, this.y + k, b], 40); } },

  // One dryer runs.
  { ...mine, id: '805-dryer', alone: true, date: '2026-06-21T01:00:00-05:00', save: { xp: 5200 }, weather: { temp: 66, feels: 66, wind: 5 },
    async setup() { const B = (await import('/src/landmarks/dryer/plan.ts')).builder(); this.W = (x, y, z) => B.world(x, y, z); const [x, , z] = this.W(-2.2, 0, 41.5); await R.go(x, z, -1.9); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(85); await this.run(2.5); this.tidy(); },
    frame(t) { this.first(t); },
    camera(t) { const [x, y, z, a, b, c, f] = this.way([[0, -4.2, 1.5, 40.2, 6, 1.75, 37.0, 48], [0.48, -1.0, 1.5, 38.5, 10, 1.6, 37.2, 46], [0.95, 4.6, 1.48, 37.75, 13.3, 1.46, 37.3, 42], [1.75, 9.9, 1.46, 37.45, 13.3, 1.43, 37.33, 36]], t); R.look(this.W(x, y, z), this.W(a, b, c), f); } },

  // The bridge at Cortland Street goes up, and an old cab waits at the line.
  { ...mine, id: '806-gap', date: '2026-06-20T20:10:00-05:00', save: { xp: 5200, counts: { 'step:gap': 1 } }, weather: { temp: 74, feels: 74, wind: 6 },
    async setup() {
      const { LINE } = await import('/src/landmarks/gap/drive.ts'), { MID } = await import('/src/landmarks/gap/model.ts'), q = sim.game.games.list.find((g) => g.id === 'gap'), along = MID - LINE - 0.4;
      // Along the street and to its right, from beside the cab.
      const a = Math.atan2(q.look[1] - q.z, q.look[0] - q.x) - Math.atan2(2.6, along), e = [Math.cos(a), Math.sin(a)]; this.on = (u, v) => [q.x + e[0] * u - e[1] * (2.6 + v), q.z + e[1] * u + e[0] * (2.6 + v)];
      await R.go(q.x, q.z, Math.atan2(-e[0], -e[1])); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(86); await this.run(2.5); R.tap('KeyE'); await this.run(1.2); if (!sim.game.act) throw new Error('not in the cab');
      R.tap('Space'); await this.run(0.5); for (let i = 0; i < 270; i++) sim.advance(1 / 15, 1 / 15); await this.run(0.3); this.y = sim.world.surface(...this.on(-7, 1)).y;
    },
    frame(t) { this.first(t); },
    camera(t) { const [u, v, h, a, b, k] = this.way([[0, -24, -0.7, 1.5, 8, -0.2, 2.7], [1.9, -20.8, -2.0, 1.6, 8, -0.1, 3.2]], t), p = this.on(u, v), q = this.on(a, b); R.look([p[0], this.y + h, p[1]], [q[0], this.y + k, q[1]], 23); } },

  // The paper knows.
  { ...mine, id: '807-echo', date: '2026-06-20T07:00:00-05:00', save: { xp: 5200, camera: third, quests: { homerun: 1781900000000, lride: 1781800000000 }, best: { homer: 7 }, counts: { 'rounds:homer': 4 } }, weather: { temp: 66, feels: 66, wind: 6 },
    async setup() { const x = 113.6, z = 194.9; const { BOXES } = await import('/src/landmarks/echo/box.ts'), b = BOXES.find((q) => q.name === 'Armitage and Halsted'), n = [Math.cos(b.a), -Math.sin(b.a)]; await R.go(b.x + n[0] * 1.0, b.z + n[1] * 1.0, Math.atan2(n[0], n[1])); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(87); await this.run(1.5); this.tidy(); },
    frame(t) { this.at(t, 0.04, () => R.tap('KeyE')); } },

  // The journal, a page on every beat.
  { ...mine, ...book, id: '808-journal', date: '2026-06-20T21:30:00-05:00', save: PAST, pages: ['places', 'wildlife', 'postcards', 'games', 'quests'],
    async setup() { await R.go(2110, 640, -0.4); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(88); this.learn(); await this.run(0.5); this.tidy(); this.n = 0; this.covered(); this.keep = await Promise.all(['michael', 'tavern', 'cafe', 'mansion', 'armitage'].map(async (k) => { const i = new Image(); i.src = (await import('/src/landmarks/postcards/view.ts')).pictureOf(k); await i.decode(); return i; })); },
    frame(t) {
      this.at(t, 0, () => R.tap('KeyJ'));
      const n = Math.floor((t - 0.5) / 0.5 + 0.02) + 1; if (n > this.n && t >= 0.5 && this.pages[n - 1]) { this.n = n; sim.game.pages.open(this.pages[n - 1]); for (const i of document.querySelectorAll('.pcards img')) { i.loading = 'eager'; i.decoding = 'sync'; } }
      // The pictures of the postcards, and in the end what is done.
      const page = this.pages[this.n - 1], e = page === 'postcards' ? document.querySelector('.pcards') : page === 'quests' ? [...document.querySelectorAll('.menu .pane h3, .menu .pane h4')].find((h) => /^Done/.test(h.textContent)) : null;
      if (e) e.scrollIntoView({ block: page === 'quests' ? 'center' : 'start' }); else this.roll(t < 0.5 ? 0 : (page === 'places' ? 330 : 0) + ((t - 0.5) % 0.5) * 60);
    } },

  // Three that nobody has been introduced to.
  { ...mine, ...book, id: '809-secret', date: '2026-06-20T21:30:00-05:00', save: PAST,
    async setup() {
      await R.go(2110, 640, -0.4); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(88); this.learn(); await this.run(0.5); this.tidy(); R.tap('KeyJ'); await this.run(0.2); sim.game.pages.open('quests'); await this.run(0.2);
      const l = document.querySelector('ul.secrets'); l.scrollIntoView({ block: 'center' }); const li = [...l.children]; if (li.some((e) => e.textContent.trim() !== '???')) throw new Error('a hint can be read'); this.li = li; this.covered();
      // The first three of them and nothing else of the page.
      li.slice(0, 3).forEach((e) => e.classList.add('film-q')); this.style('.menu { box-shadow: 0 0 0 3000px var(--paper); } .menu ul.secrets { width: 128px; grid-template-columns: 1fr; } .menu ul.secrets b { color: var(--ink); } .menu * { visibility: hidden; } .menu li.film-q, .menu li.film-q * { visibility: visible; }'); const p = li[0].getBoundingClientRect(), q = li[2].getBoundingClientRect(); this.box = { x: (p.left + q.right) / 2, y: (p.top + q.bottom) / 2, h: q.bottom - p.top };
    },
    frame(t) { this.li.forEach((e, i) => { e.style.opacity = i < 3 ? R.ease((t - 0.5 * i + 0.04) / 0.1) : 0; }); const e = sim.menu.root, m = this.box; if (!m) return; const k = (0.6 * innerHeight) / m.h * (1 + 0.02 * t); e.style.transformOrigin = `${m.x}px ${m.y}px`; e.style.transform = `translate(${innerWidth / 2 - m.x}px, ${innerHeight * 0.57 - m.y}px) scale(${k})`; } },

  // ---- one's own ----
  // Something else to wear on every beat. The one with the lock opens.
  { ...mine, id: '1001-look', date: '2026-06-20T19:00:00-05:00', save: { xp: 2640, quests: { lride: 1, dibs: 1, fish1: 1 }, camera: third }, weather: { temp: 77, feels: 77, wind: 7 },
    put: [['Striped tee', 'Shorts', 'Sunglasses'], ['January parka', 'Beanie', 'Black pants', 'No glasses'], ['Dibs tee', 'Fedora', 'Khakis'], ['No ketchup tee', 'Hot dog hat', 'Shorts']],
    async setup() { await R.go(2110, 640, -0.4); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(18); await this.run(0.6); this.tidy(); this.n = 0; R.tap('KeyL'); await this.run(0.1); sim.game.studio = 3.0; await this.run(0.3); },
    frame(t) {
      this.at(t, 0, () => R.press.push([0, 'KeyL', 1], [4, 'KeyL', 0])); // the page is open already, or its first picture would still be the street
      const n = Math.floor(t / 0.5 + 0.02);
      if (n > this.n) { this.n = n; if (n === 4) { sim.store.data.quests.hotdog = 1; sim.menu.open('look'); } for (const w of this.put[n - 1] ?? []) [...document.querySelectorAll('.pane.look button')].find((b) => b.textContent.trim() === w && !b.disabled)?.click(); }
      sim.game.studio = 3.0 + 0.22 * t;
    } },

  // Off the wall into the lake, and in the middle of it the world stands still. Then the hour moves.
  { ...mine, id: '1002-photo', date: '2026-06-20T18:10:00-05:00', save: { xp: 2700, camera: third }, weather: { temp: 77, feels: 77, wind: 7 }, settings: { fov: 62 }, yaw: 2.86,
    async setup() {
      const W = sim.world, P = sim.player, x0 = 2096, z0 = 985, e = [0.93, 0.37]; await R.go(x0, z0, this.yaw); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(92);
      let d = 0; while (d < 60 && !W.surface(x0 + e[0] * d, z0 + e[1] * d).water) d += 0.1; if (d >= 60) throw new Error('no water');
      const at = (k) => [x0 + e[0] * k, z0 + e[1] * k], [x, z] = at(d - 6.5); P.place(x, z, this.yaw); await this.run(0.8); this.tidy(); this.style('.booth button[hidden] { display: none; }');
      // The stick to the left and ahead, as somebody does who looks at the city and wants into the water.
      const a = Math.atan2(-e[0], -e[1]) - this.yaw, go = () => { R.keys('ShiftLeft'); sim.input.stick = [-Math.sin(a), Math.cos(a)]; this.aim(this.yaw, -0.02); }; let off = -1;
      for (let i = 0; i < 90 && off < 0.4; i++) { go(); const [ex, ez] = at(d), far = (ex - P.x) * e[0] + (ez - P.z) * e[1]; if (off < 0 && far < 0.7) { R.tap('Space'); off = 0; } else if (off >= 0) off += 1 / 30; sim.advance(1 / 30, 1 / 30); for (const k of R.up ?? []) sim.input.set(k, false); R.up = []; }
    },
    frame(t) {
      R.keys(...(t > 0.1 ? ['KeyA'] : [])); this.at(t, 0, () => { sim.input.stick = [0, 0]; R.tap('KeyK'); }); if (t > 0.1) sim.input.turn(6.5, 0);
      const h = document.querySelector('.dial.hour input'), k = R.ease((t - 0.5) / 1.5); if (t > 0.5) { h.value = String(18.25 + 2.75 * k); h.dispatchEvent(new Event('input')); }
      if (t > 0.15) { const b = h.getBoundingClientRect(); this.mouse(b.left + 8 + (b.width - 16) * (Number(h.value) / 23.75), b.top + b.height / 2, t > 0.45); }
    } },

  // On the way back along the hook of the pier, low sun: a song begins, and where they all are.
  { ...mine, id: '1003-song', date: '2026-06-20T19:50:00-05:00', save: { xp: 2720, camera: third }, weather: { temp: 76, feels: 76, wind: 6 }, settings: { fov: 62 },
    async setup() {
      await R.go(2316, 783, 2.1); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(93); this.style('.song span { font-size: 23px; width: max-content; background: #17252fd9; border-radius: 6px; padding: 6px 13px 5px; }'); const M = sim.game.music; M.box.songs.forEach((s, i) => { if (i % 3) sim.store.data.counts[`song:${s.id}`] = 1; }); this.song = M.box.songs.find((s) => sim.store.data.counts[`song:${s.id}`] && /lake|light|walk/i.test(s.title)) ?? M.box.songs[1];
      await this.run(1.6, () => this.go(0)); this.tidy(); this.covered();
    },
    go(t) { this.along(1.7); this.aim(2.1 + 0.16 * t, -0.03); },
    frame(t) {
      if (t < 0.85) this.go(t); else sim.input.stick = [0, 0];
      this.at(t, 0, () => sim.game.music.title(this.song)); this.at(t, 0.85, () => { sim.game.music.box.now = this.song; sim.game.pages.open('music'); });
    } },

  // Part after part goes, until only the city is left.
  { ...mine, id: '1004-screen', date: '2026-06-20T20:00:00-05:00', save: { xp: 2720, camera: third }, weather: { temp: 76, feels: 76, wind: 6 }, settings: { fov: 62 },
    async setup() { await R.go(2316, 783, 2.24); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(94); await this.run(1.6, () => this.go(0)); this.tidy(); this.n = 0; },
    go(t) { this.along(1.7); this.aim(2.24 + 0.1 * t, -0.03); },
    parts: [['showClock'], ['showSign', 'showGrid'], ['showArea'], ['showXp'], ['minimap']],
    frame(t) { this.go(t); const n = Math.floor(t / 0.25 + 0.02); if (n > this.n && this.parts[n - 1]) { this.n = n; for (const k of this.parts[n - 1]) sim.settings[k] = false; sim.game.applySettings(); } } },

  // The same city on a phone.
  { ...mine, id: '1005-phone', date: '2026-06-20T20:05:00-05:00', save: { xp: 2740, camera: third }, weather: { temp: 75, feels: 75, wind: 6 }, line: [[2041.44, 1190.54], [2047.67, 1260.45], [2052.76, 1299.91], [2069.44, 1392.22], [2100.81, 1541.99]],
    ride(gas = 0.75) { this.left = this.steer(this.line, 9); sim.input.stick = [-Math.max(-0.78, Math.min(0.78, this.left * 0.8)), gas]; this.aim(-2.83, -0.05); },
    async setup() { await R.go(2054, 1307, -2.96); sim.input.lock = sim.input.onRefused = () => {}; await this.luck(95); sim.garage.summon('bike'); await this.run(1.2, () => this.ride(0.4)); this.tidy(); },
    frame(t) { this.ride(0.25 + 0.7 * R.ease(t / 0.6)); const k = document.querySelector('.stick'), i = k?.firstElementChild, [x, y] = sim.input.stick; if (k) { k.classList.add('held'); k.style.left = '98px'; k.style.top = `${innerHeight - 96}px`; i.style.transform = `translate(${x * 50}px, ${-y * 50}px)`; } },
    // The left thumb on the stick.
    fingers(t) { const k = document.querySelector('.stick'); if (!k) return []; const b = k.getBoundingClientRect(), [x, y] = sim.input.stick; return [[b.left + b.width / 2 + x * 50, b.top + b.height / 2 - y * 50]]; } },
];
