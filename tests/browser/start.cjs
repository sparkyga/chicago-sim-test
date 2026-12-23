// A first visit on a computer: the start card and the whole tutorial, with real key presses and mouse moves.
const { open, suite } = require('./lib.cjs');
(async () => {
  const t = suite('start'), { b, p, errs } = await open({ w: 1280, h: 720, start: false });
  const adv = (s) => p.evaluate((s) => sim.advance(s), s), task = () => p.evaluate(() => { const e = document.querySelector('.task'); return e.hidden ? null : [...e.querySelectorAll('.tkeys kbd')].map((k) => k.textContent).join('+') + '|' + e.querySelector('.ttext').textContent; });
  const press = async (k, s) => { await p.keyboard.down(k); await adv(s); await p.keyboard.up(k); await adv(0.05); };
  t.ok(await p.evaluate(() => document.querySelector('.go').textContent === 'Start' && !document.querySelector('.start').hidden && document.querySelector('.hud').hidden), 'the start card waits for a click');
  t.ok(await p.evaluate(() => document.querySelectorAll('.card button').length >= 1 && [...document.querySelectorAll('.card button')].filter((e) => !e.hidden).length === 1), 'one button on a first visit');
  t.ok(await p.evaluate(() => sim.stage.air.flash === 0), 'no lightning while the page loads');
  await p.click('.go'); await adv(0.3);
  const at = async (re) => re.test((await task()) ?? '');
  /** Hold a key until the tutorial moves on. */
  const until = async (k, re, max) => { await p.keyboard.down(k); for (let t = 0; t < max && !(await at(re)); t += 0.5) await adv(0.5); await p.keyboard.up(k); await adv(0.05); };
  t.ok(await at(/^Mouse\|Look around/), 'step 1: look around');
  // A headless browser reports nonsense for a locked pointer, so these moves are made by hand.
  t.ok(await p.evaluate(() => sim.input.locked), 'Start takes hold of the mouse');
  for (let i = 0; i < 24; i++) { await p.evaluate((i) => document.querySelector('canvas').dispatchEvent(new MouseEvent('mousemove', { bubbles: true, movementX: i < 12 ? 60 : -60, movementY: i % 4 < 2 ? 3 : -3 })), i); await adv(0.03); }
  await adv(0.8);
  t.ok(await at(/^W\+A\+S\+D\|Walk/), 'step 2: walk');
  await until('KeyW', /Get your bike/, 9);
  t.ok(await at(/^1\|Get your bike/), 'step 3: bike');
  await press('Digit1', 0.1); await adv(0.8);
  t.ok(await at(/^W\|Ride it/), 'step 4: ride');
  await until('KeyW', /jetpack/, 16);
  t.ok(await at(/^2\|Put on the jetpack/), 'step 5: jetpack');
  await press('KeyE', 0.1); await adv(0.6); await press('Digit2', 0.1); await adv(0.8);
  t.ok(await at(/^Space\+C\|Hold Space/), 'step 6: fly');
  await until('Space', /Open the map/, 9);
  t.ok(await at(/^M\|Open the map/), 'step 7: map');
  await press('KeyM', 0.1); await p.waitForTimeout(80);
  const map = await p.evaluate(() => sim.menu.isOpen && sim.menu.tab === 'map');
  await p.keyboard.press('Escape'); await adv(0.8);
  const r = await p.evaluate(() => ({ task: !document.querySelector('.task').hidden, xp: sim.store.data.xp, done: sim.store.data.tutorial, open: sim.menu.isOpen, notes: [...document.querySelectorAll('.notes .note')].map((e) => e.textContent).join(' '), gains: document.querySelector('.gains').textContent }));
  t.ok(map && !r.open && !r.task && r.done && /Basics done/.test(r.gains), `the map opens and Escape closes it, and that ends the tutorial (${r.xp} XP: "${r.notes.slice(-90)}")`);
  // Nothing scary happened to the view on the way.
  t.ok(await p.evaluate(() => Number.isFinite(sim.stage.camera.position.y) && sim.player.y > 0), 'the player is above ground');

  // The second visit goes on where the first one stopped.
  await p.evaluate(async () => { sim.garage.forget(); await sim.teleport(-459, -3018, 0.3); hold(['KeyW'], 3.2); sim.store.flush(); });
  const was = await p.evaluate(() => ({ ...sim.store.data.at, xp: sim.store.data.xp }));
  await p.reload(); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 45000 });
  const q = await p.evaluate(() => ({ go: document.querySelector('.go').textContent, both: [...document.querySelectorAll('.card button')].filter((e) => !e.hidden).map((e) => e.textContent), x: sim.player.x, z: sim.player.z, xp: sim.store.data.xp }));
  t.ok(/^Continue in Wrigleyville$|^Continue in Lake View$/.test(q.go) && q.both.includes('Start over at the beach') && Math.hypot(q.x - was.x, q.z - was.z) < 8 && q.xp === was.xp && was.xp > 100, `a second visit offers "${q.go}" and "${q.both[1]}"`);
  t.end(errs);
  await b.close();
})();
