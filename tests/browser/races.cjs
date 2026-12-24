// Races in the real interface: with two thumbs, with a controller, the cards on small phones, and what one has to be able to see.
const { open, suite } = require('./lib.cjs'); // before Playwright: it says where the browser is
const { devices } = require('playwright');
const t = suite('races');
const ready = () => (async () => { const g = sim.game, R = (window.R = g.races); for (let i = 0; i < 200 && !R.gold.oval; i++) await new Promise((r) => setTimeout(r, 50)); window.settle = async () => { for (let i = 0; i < 3000 && (!g.settled || !sim.world.isReady(sim.player.x, sim.player.z, 150) || !g.sites.ready(sim.player.x, sim.player.z)); i++) { sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 5)); } }; window.until = (f, s = 12) => { for (let i = 0; i < s * 60; i++) { if (f()) return true; sim.advance(1 / 60); } return false; }; })();

/** Everything on the screen during a race must be on it, clear of each other and big enough to hit. */
const clash = () => {
  const seen = (e) => { for (let q = e; q; q = q.parentElement) { const s = getComputedStyle(q); if (q.hidden || s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) return false; } return true; };
  const L = [...document.querySelectorAll('.racerow, .racelights, .race p, .racesplit, .mini, .ride, .pads button, .topkeys button')].filter((e) => seen(e) && e.getBoundingClientRect().width).map((e) => ({ n: e.className.split(' ')[0] || e.textContent.trim(), r: e.getBoundingClientRect(), b: e.tagName === 'BUTTON' })), bad = [];
  for (const a of L) {
    if (a.b && Math.min(a.r.width, a.r.height) < 40) bad.push(`${a.n} is small`);
    if (a.r.left < -1 || a.r.top < -1 || a.r.right > innerWidth + 1 || a.r.bottom > innerHeight + 1) bad.push(`${a.n} is off screen`);
    for (const c of L) if (a !== c && a.n < c.n && !(a.b && c.b) && a.r.left < c.r.right - 1 && c.r.left < a.r.right - 1 && a.r.top < c.r.bottom - 1 && c.r.top < a.r.bottom - 1) bad.push(`${a.n} lies on ${c.n}`);
  }
  return bad.join(', ');
};

async function thumbs(side, name) {
  const { defaultBrowserType, ...device } = devices[name], { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 260, renderScale: 0.5, shadows: false }, save: { tutorial: true, xp: 90 } });
  const cdp = await ctx.newCDPSession(p), H = p.viewportSize().height, on = new Map(), run = (f, a) => p.evaluate(f, a), adv = (s) => run((s) => sim.advance(s), s);
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...on.entries()].map(([id, [x, y]]) => ({ id, x, y })) });
  const down = async (id, x, y) => { on.set(id, [x, y]); await send('touchStart'); }, move = async (id, x, y) => { on.set(id, [x, y]); await send('touchMove'); await p.waitForTimeout(50); /* the browser hands it on with its next frame */ }, up = async (id) => { on.delete(id); await send('touchEnd'); };
  const at = (sel, text) => run(([s, tx]) => { const e = [...document.querySelectorAll(s)].find((q) => q.offsetParent !== null && (!tx || q.textContent.trim().endsWith(tx))); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [sel, text]);
  const tap = async (sel, text) => { const q = await at(sel, text); if (!q) return false; await down(9, ...q); await up(9); await p.waitForTimeout(80); return true; };
  await run(ready); await run(async () => { R.visit('oval'); await settle(); R.close(); sim.advance(0.5); document.querySelector('.notes').replaceChildren(); sim.hud.waiting.length = 0; });
  const probs = [], look = async (what) => { const q = await run(clash); if (q) probs.push(`${what}: ${q}`); }, sx = 86, sy = H - 92;
  await tap('.prompt'); await adv(0.2); await p.waitForTimeout(250);
  const card = await run(() => !document.querySelector('.racecard').hidden);
  await tap('.racecard button', 'Start'); await adv(0.6); const fly = await run(() => R.on?.state);
  await down(1, sx, sy); await move(1, sx, sy - 40); await adv(0.1); await up(1); const lit = await run(() => R.on?.state);
  t.ok(card && fly === 'fly' && lit === 'lights', `${side}: a tap on the board's box, Start, and a push of the stick skips the flight (${fly}, ${lit})`);
  await adv(1); await look('lights');
  await run(() => until(() => R.on.lamps === 3 && R.on.left < 0.12)); await down(1, sx, sy); await move(1, sx, sy - 56); await adv(1);
  const clean = await run(() => document.querySelector('.race p').textContent); await adv(4);
  let r = await run(() => ({ v: R.on.v.speed, yaw: R.on.v.yaw })); await look('driving');
  await move(1, sx + 50, sy - 24); await adv(1.2); const turned = await run((y) => { const d = R.on.v.yaw - y; return Math.atan2(Math.sin(d), Math.cos(d)); }, r.yaw), v1 = await run(() => R.on.v.speed);
  t.ok(clean === 'Clean start' && r.v > 17, `${side}: pushed with the green light it is a clean start, and full speed without another button (${r.v.toFixed(1)} m/s after 5 s)`);
  t.ok(turned < -0.4 && v1 > 15, `${side}: the thumb to the right turns right (${turned.toFixed(2)}) and keeps the throttle open (${v1.toFixed(1)} m/s)`);
  const s = await at('.pads button', 'Slide'); await down(2, ...s); await adv(0.6); const slide = await run(() => Math.abs(R.on.v.hull.slide)); await up(2); await up(1);
  t.ok(slide > 3, `${side}: Slide with the other thumb swings the stern out (${slide.toFixed(1)} m/s sideways)`);
  await tap('.pads button', 'Restart'); await adv(0.2); const tapped = await run(() => R.on.state); const q = await at('.pads button', 'Restart'); await down(3, ...q); await adv(0.7); await up(3); const again = await run(() => ({ s: R.on.state, t: R.on.t }));
  t.ok(tapped === 'run' && again.s === 'lights' && again.t === 0, `${side}: a tap on Restart does nothing, holding it starts again`);
  await run(() => { R.shelf.set('oval', { ...R.gold.oval, t: 60 }); }); await run(() => until(() => R.on.state === 'run')); await adv(1);
  const l = await at('.pads button', 'Leave'); await down(3, ...l); await adv(0.7); await up(3); await run(() => settle()); await p.waitForTimeout(60);
  r = await run(() => ({ on: !!R.on, keys: [...document.querySelectorAll('.topkeys button')].filter((e) => e.offsetParent).length })); t.ok(!r.on && r.keys > 2, `${side}: holding Leave ends it, and the usual buttons are back`);
  t.ok(!probs.length, `${side}: clock, lights, map and buttons keep clear of each other${probs.length ? ` (${probs.join('; ')})` : ''}`);
  await b.close(); return errs;
}

/** Every card on four phones: all of it on the screen, and no scrolling to reach a button. */
async function cards(w, h) {
  const { b, p, errs } = await open({ settings: { raceAgainst: 'gold', renderScale: 0.4, shadows: false, viewRadius: 200 }, save: { tutorial: true, xp: 9000, best: { 'race:oval': 60, 'race:hairpins': 72, 'race:harbor': 54 } }, device: { viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true } });
  await p.evaluate(ready);
  const bad = await p.evaluate(async () => {
    const g = sim.game, bad = []; let n = 0; document.querySelector('.notes').replaceChildren(); sim.hud.waiting.length = 0;
    const look = async (name) => { sim.hud.tick(0.01); await new Promise((r) => setTimeout(r, 230)); n++; const c = document.querySelector('.racecard'), r = c.getBoundingClientRect(); if (c.scrollHeight > c.clientHeight + 1) bad.push(`${name} scrolls`); if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) bad.push(`${name} is off screen`); for (const e of c.querySelectorAll('button')) { const q = e.getBoundingClientRect(); if (q.height < 38 || q.bottom > innerHeight || q.top < 0) bad.push(`${name}: ${e.textContent} is ${Math.round(q.height)} high, down to ${Math.round(q.bottom)}`); } };
    for (const c of R.list) if (!R.locked(c.id)) { R.card = { c, x: g.player.x, z: g.player.z }; R.panel.open(c); await look(c.name); }
    const c = R.find('lakefront'), k = c.gates.length; R.panel.result({ course: c, base: () => 0, next: k, total: k, plan: [], again() {} }, { course: c, time: 401.23, splits: Array.from({ length: k }, (_, i) => i * 7), laps: [401.23], misses: 2, medal: 1, had: 0, was: 422.2, record: true, xp: 30, clean: false }); await look('the result');
    // It names the next medal one does not have yet, whatever this run was worth.
    const says = (medal, had, time) => { R.panel.result({ course: c, base: () => 0, next: k, total: k, plan: [], again() {} }, { course: c, time, splits: Array.from({ length: k }, (_, i) => i * 7), laps: [time], misses: 0, medal, had, was: 340, record: false, xp: 0, clean: true }); return /(\w+ is|one more,) [\d.]+ s away/.exec(document.querySelector('.racecard').textContent)?.[1] ?? 'nothing'; };
    const told = [says(0, 0, 500), says(1, 0, 420), says(1, 2, 420), says(2, 3, 380), says(3, 4, 349)].join(); if (told !== 'Bronze is,Silver is,Gold is,one more,,nothing') bad.push(`names ${told}`);
    return n < 9 ? [`only ${n} cards`] : bad;
  });
  await b.close(); return { errs, bad };
}

async function controller() {
  const { b, p, errs } = await open({ w: 1280, h: 720, settings: { viewRadius: 260, renderScale: 0.4, shadows: false }, save: { tutorial: true, xp: 90, best: { 'race:oval': 90 } }, before: (_c, p) => p.addInitScript(() => {
    const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] }; navigator.getGamepads = () => [G];
    window.pad = { down: (i, v = 1) => { B[i].pressed = v > 0.4; B[i].value = v; }, axes: G.axes }; window.hit = (i) => { pad.down(i); sim.advance(1 / 30, 1 / 60); pad.down(i, 0); sim.advance(1 / 30, 1 / 60); };
  }) });
  await p.evaluate(ready);
  const r = await p.evaluate(async () => {
    R.visit('oval'); await settle(); R.close(); sim.advance(0.5); const o = {}; hit(2); o.card = !!R.card; const was = sim.settings.raceAgainst; sim.advance(0.3); hit(15); hit(15); o.rival = [was, sim.settings.raceAgainst]; hit(0); await settle(); sim.advance(0.5); o.fly = R.on?.state; hit(0); o.lit = R.on?.state;
    until(() => R.on.lamps === 3 && R.on.left < 0.12); pad.down(7); sim.advance(5); o.v = R.on.v.speed; o.clean = R.on.clean; const y = R.on.v.yaw; pad.axes[0] = 0.9; sim.advance(1.2); pad.axes[0] = 0; o.turn = Math.atan2(Math.sin(R.on.v.yaw - y), Math.cos(R.on.v.yaw - y)); o.v1 = R.on.v.speed;
    pad.axes[0] = -0.9; pad.down(0); sim.advance(1); o.slide = Math.abs(R.on.v.hull.slide); pad.down(0, 0); pad.axes[0] = 0; pad.down(7, 0); pad.down(6); sim.advance(2); o.slow = R.on.v.speed; pad.down(6, 0); o.menu = sim.menu.isOpen;
    pad.down(11); sim.advance(0.7); pad.down(11, 0); o.again = R.on.state; pad.down(2); sim.advance(0.7); pad.down(2, 0); o.left = !R.on; return o;
  });
  t.ok(r.card && r.rival[0] !== r.rival[1] && r.fly === 'fly' && r.lit === 'lights', `controller: X opens the card, the cross picks who to race (${r.rival.join(' to ')}), A starts, A again skips the flight`);
  t.ok(r.clean && r.v > 17 && r.turn < -0.4 && r.v1 > 15 && r.slide > 3 && r.slow < 10 && !r.menu, `controller: right trigger ${r.v.toFixed(1)} m/s, stick turns ${r.turn.toFixed(2)}, A slides ${r.slide.toFixed(1)} m/s, left trigger brakes to ${r.slow.toFixed(1)}`);
  t.ok(r.again === 'lights' && r.left, 'controller: the right stick held down starts again, X held leaves');
  await b.close(); return errs;
}

/** What has to be seen, each time in two pictures: one with it and one without. */
async function sights() {
  const { b, p, errs } = await open({ w: 960, h: 540, settings: { viewRadius: 260, raceAgainst: 'gold' }, save: { tutorial: true, xp: 90, best: { 'race:oval': 60 } } });
  await p.evaluate(ready);
  await p.evaluate(async () => {
    document.querySelector('.notes').replaceChildren(); sim.hud.waiting.length = 0; R.begin('hairpins', false); await settle(); until(() => R.on.state === 'run'); sim.input.set('KeyW', true);
    window.low = () => R.on.v.y + 0.14 - 2.4 * Math.sin(R.on.v.pitch) - sim.world.surface(R.on.v.x, R.on.v.z).y; until(() => low() < -0.3, 4);
  });
  const shot = async (f) => { await p.evaluate(f); const s = (await p.screenshot()).toString('base64'); return p.evaluate(async (s) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); (window.shots ??= []).push(c.getImageData(0, 0, i.width, i.height)); }, s); };
  /** How many pixels around a point of the world differ clearly between the last two pictures, and by how much. */
  const differ = (w, h) => p.evaluate(([w, h]) => { const [a, b] = shots, q = window.mid.clone().project(sim.stage.camera), X = Math.round((q.x + 1) * 480), Y = Math.round((1 - q.y) * 270); let n = 0, sum = 0; for (let y = Y - h; y < Y + h; y++) for (let x = X - w; x < X + w; x++) { const i = (y * a.width + x) * 4, d = Math.hypot(a.data[i] - b.data[i], a.data[i + 1] - b.data[i + 1], a.data[i + 2] - b.data[i + 2]); if (d > 60) { n++; sum += d; } } return { n, d: n ? sum / n : 0 }; }, [w, h]);
  // Getting away the stern goes down so far that the lake would stand in the cockpit, if it were not left out there.
  await shot(() => sim.draw()); await shot(async () => { const { U } = await import('/src/render/materials.ts'); Object.defineProperty(U.uAfloat, 'value', { get: () => 0, set() {}, configurable: true }); sim.draw(); /* a frame of no length, which would set it again */ Object.defineProperty(U.uAfloat, 'value', { value: 1, writable: true, configurable: true, enumerable: true }); window.mid = R.on.v.model.root.position; });
  const low = await p.evaluate(() => window.low()), dry = await differ(110, 110);
  t.ok(low < -0.3 && dry.n > 100, `the floor at the stern is ${Math.round(low * -100)} cm below the lake, which stays out of the cockpit (it would cover ${dry.n} pixels)`);
  // The shipped run a moment ahead.
  await p.evaluate(async () => { sim.input.set('KeyW', false); R.begin('oval', false); await settle(); until(() => R.on.state === 'run' && R.on.t > 0.8); sim.input.set('KeyW', true); sim.advance(4); });
  for (const time of ['noon', 'golden', 'night']) {
    await p.evaluate((time) => { sim.settings.time = time; sim.game.outside(); sim.advance(1 / 60); shots.length = 0; }, time);
    await shot(() => sim.draw()); await shot(() => { const S = R.on.shade.root, T = R.on.ribbon.mesh; S.visible = T.visible = false; sim.draw(); S.visible = T.visible = true; });
    const far = await p.evaluate(() => { window.mid = R.on.shade.root.position; return Math.hypot(R.on.pale.x - R.on.v.x, R.on.pale.z - R.on.v.z); }), r = await differ(100, 60);
    t.ok(r.n > 150 && r.d > 80, `${time}: the ghost stands out ${far.toFixed(0)} m ahead (${r.n} pixels differ, by ${r.d.toFixed(0)})`);
  }
  await b.close(); return errs;
}

(async () => {
  const errs = [], sizes = [[844, 390], [667, 375], [390, 844], [360, 640]];
  errs.push(...(await Promise.all([thumbs('upright', 'iPhone 14 Pro'), thumbs('sideways', 'iPhone 14 Pro landscape')])).flat());
  errs.push(...(await Promise.all([controller(), sights()])).flat());
  for (let i = 0; i < 4; i += 2) for (const [k, r] of (await Promise.all([cards(...sizes[i]), cards(...sizes[i + 1])])).entries()) { errs.push(...r.errs); t.ok(!r.bad.length, `every card fits on ${sizes[i + k].join(' x ')}${r.bad.length ? `: ${r.bad.slice(0, 4).join('; ')}` : ''}`); }
  t.end(errs);
})().catch((e) => { console.log(`FAIL ${e.stack}`); process.exit(1); });
