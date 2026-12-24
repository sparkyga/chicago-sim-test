// What the files in shots/ share. All of it goes into the page together with the shot that uses it: { ...hands, id: '202-stride', … } or { way, dice, … }.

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

/** What is drawn, and how finely, follows the camera of the picture before: so there is one before the first. For `frame` of a shot with a camera of its own. */
const first = function (t) { if (!t) this.camera(0); };

module.exports = { way, dice, first, hands };
