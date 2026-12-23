// The same ride with thumbs: the prompt and the act's keys are buttons, the stick walks inside the car.
const { open, suite } = require('./lib.cjs');
const { devices } = require('playwright');

(async () => {
  const { defaultBrowserType, ...device } = devices['iPhone 14 Pro landscape'];
  const { b, p, errs } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 320, renderScale: 0.6, shadows: false }, save: { tutorial: true } }), size = p.viewportSize();
  const t = suite('trains-phone');
  const go = (s) => p.evaluate((s) => sim.advance(s, 1 / 30), s), read = () => p.evaluate(() => { const g = sim.game, T = g.trains, k = T.ride.trip; return { act: g.act?.why ?? null, seat: k?.seat, out: k?.outside, x: k?.x, z: k?.z, halt: k ? k.tr.halt : -1, open: k ? k.tr.open : 0, id: k && k.tr.halt >= 0 ? k.tr.line.halts[k.tr.halt].id : '', quest: !!sim.store.data.quests.lride, pads: [...document.querySelectorAll('.pads button')].map((e) => e.textContent) }; });
  await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, st = T.stations.find((s) => s.plan.id === 'belmont'), l = T.lines[2], h = l.halts.findIndex((k) => k.id === 'belmont'), q = {};
    sim.world.radius = 230; await sim.teleport(...st.world(...st.plan.door)); for (let i = 0; i < 300 && !g.sites.live.has('station:belmont:near'); i++) sim.advance(1 / 30, 1 / 30); sim.advance(0.2, 1 / 30);
    T.fleet.clock = l.phase + 3 * T.HEADWAY + l.halts[h].from + 3; T.fleet.update(0);
    const tr = T.fleet.list.find((k) => k.line === l && k.halt === h); l.car(T.fleet.constructor.carAt(tr, 3), q);
    const c = Math.cos(q.a), s = Math.sin(q.a), z = 2.4 * tr.side; P.x = q.x + 3.55 * c + z * s; P.z = q.z - 3.55 * s + z * c; P.y = q.y + 1.12; P.vx = P.vy = P.vz = 0; P.yaw = q.a - Math.PI / 2 + (Math.PI / 2) * tr.side; P.pitch = 0;
    sim.advance(0.1, 1 / 30);
  });
  await p.touchscreen.tap(size.width * 0.7, size.height * 0.3); await go(0.1); // the first touch brings up the buttons
  await p.locator('.prompt').tap(); await go(0.2);
  const on = await read();
  t.ok(on.act === 'You are on a train' && on.pads.join() === 'Get off,Sit,Outside', `boarded by tapping the prompt, buttons: ${on.pads.join(', ')}`);
  const button = (n) => p.locator('.pads button', { hasText: new RegExp(`^${n}$`) });
  const boxes = await p.evaluate(() => [...document.querySelectorAll('.pads button')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, r.width]; }));
  t.ok(boxes.every(([l, u, r, d, w]) => l >= 0 && u >= 0 && r <= size.width && d <= size.height && w >= 44), `buttons are on the screen and big enough (${boxes.map((q) => q[4].toFixed(0)).join(', ')} px)`);
  await button('Sit').tap(); await go(0.2); const sat = await read();
  await button('Stand').tap(); await go(0.2); const up = await read();
  t.ok(sat.seat >= 0 && up.seat < 0, 'sit and stand buttons');
  // Push the stick forward for a moment.
  await p.evaluate(() => { const s = document.querySelector('#app'), ev = (t, x, y) => new PointerEvent(t, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }); const T = sim.game.trains.ride.trip; sim.player.yaw = T.a - Math.PI / 2; (s.querySelector('canvas') ?? s).dispatchEvent(ev('pointerdown', 120, 280)); dispatchEvent(ev('pointermove', 120, 225)); sim.advance(1.2, 1 / 30); dispatchEvent(ev('pointerup', 120, 225)); });
  const moved = await read();
  t.ok(Math.hypot(moved.x - up.x, moved.z - up.z) > 0.6, `the stick walks through the car (${Math.hypot(moved.x - up.x, moved.z - up.z).toFixed(1)} m)`);
  await button('Outside').tap(); await go(0.5); const out = await read(); await button('Inside').tap(); await go(0.2);
  t.ok(out.out && !(await read()).out, 'outside view and back');
  for (let i = 0; i < 200 && (await read()).id !== 'addison-red'; i++) await go(1);
  for (let i = 0; i < 20 && (await read()).open < 0.9; i++) await go(0.5);
  await button('Get off').tap(); await go(0.2); const off = await read();
  t.ok(!off.act && off.quest && !off.pads.includes('Get off'), 'off at Addison with a tap, quest done');
  t.end(errs);
  await b.close();
})();
