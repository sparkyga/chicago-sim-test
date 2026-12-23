// Phones of eight sizes, upright and on their side, with everything on the screen that a player can get there: nothing one needs lies on anything else.
const { devices } = require('playwright');
const { open, suite } = require('./lib.cjs');
/** Width, height, and what the notch takes on the left and the right. */
const UPRIGHT = [[393, 660, 0], [360, 740, 0], [360, 612, 0], [375, 553, 0]], SIDEWAYS = [[740, 360, 0], [852, 343, 59], [667, 375, 0], [802, 293, 0]];
(async () => {
  const { defaultBrowserType, ...device } = devices['iPhone 14 Pro'], t = suite('fit');
  const { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 200, renderScale: 0.4, shadows: false }, save: { xp: 9200 } }), run = (f, a) => p.evaluate(f, a), cdp = await ctx.newCDPSession(p);
  await run(() => {
    Object.assign(sim.live.data, { at: Date.now(), weather: { text: 'Light freezing drizzle', kind: 'rain', temp: -12, feels: -25, cloud: 1, rain: 0.2, snow: 0, depth: 3, visibility: 9000, wind: 24, gust: 42, from: 300, source: 'Open-Meteo' }, aqi: 104, waves: 10.2, cubs: { text: 'Cubs lost to Cardinals 3–5, Sep 27', flag: 'L' }, seen: [Date.now(), Date.now(), Date.now()] });
    window.calm = () => { for (let i = 0; i < 12; i++) sim.hud.tick(2); sim.hud.waiting.length = 0; document.querySelector('.notes').replaceChildren(); };
    /** Pairs that overlap, and what sticks out of the screen. */
    window.clash = () => {
      const seen = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 2 && r.height > 2; };
      const L = [...document.querySelectorAll('.sign, .area, .placeline, .live, .mini, .xp, .ride, .note, .prompt, .task, .job, .ask, .arrive strong, .arrive span, .pads button, .topkeys button')].filter(seen).map((e) => [e.className.split(' ')[0] || e.textContent.slice(0, 20), e.getBoundingClientRect()]), out = L.filter(([, r]) => r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1 || r.top < -1).map(([n]) => `${n} sticks out`);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const [a, A] = L[i], [c, C] = L[j]; if (Math.min(A.right, C.right) - Math.max(A.left, C.left) > 2 && Math.min(A.bottom, C.bottom) - Math.max(A.top, C.top) > 2) out.push(`${a} on ${c}`); }
      return out;
    };
  });
  const each = async (what, sizes) => {
    const bad = [];
    for (const [w, h, notch] of sizes) {
      await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, bottom: 0, left: notch, right: notch } });
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(80);
      const r = await run(() => clash()); if (r.length) bad.push(`${w}x${h}: ${r.join(', ')}`);
    }
    t.ok(!bad.length, `${what}${bad.length ? `\n     ${bad.join('\n     ')}` : ''}`);
  };
  const both = async (what, u = UPRIGHT, s = SIDEWAYS) => { await each(`upright: ${what}`, u); await each(`on its side: ${what}`, s); };

  await run(async () => { await sim.teleport(1223.7, -400, 0); sim.advance(1.5, 1 / 20); calm(); sim.hud.say('Unlocked: Checker cab. It is under Rides.', 99); sim.hud.say('Three locks. You have 2 keys.', 99); });
  await both('on foot, with two messages');
  await run(async () => { await sim.teleport(1493, -1330, 0); sim.advance(1, 1 / 20); calm(); });
  await both(`a long street name (${await run(() => document.querySelector('.sign b').textContent)})`);
  await run(async () => { await sim.teleport(1294, -2402, -2.99); sim.advance(0.5); tap('KeyE'); sim.advance(0.5); hold(['KeyW'], 4); calm(); });
  await both('in the boat, with an errand and its Stop button');
  await run(() => { for (const t of ['Unlocked: Swan boat. It is under Rides.', 'New in Look: City flag tee.']) sim.hud.say(t, 99); });
  await both('the same with two messages');
  await run(() => calm());
  t.ok(await run(() => document.querySelector('.pads .big').textContent !== 'Get off'), 'getting off the boat is not the big button');
  await run(async () => { sim.garage.forget(); await sim.teleport(2067, 655, -2.95); sim.game.tutorial.begin(); sim.game.tutorial.i = 3; sim.garage.summon('bike'); sim.advance(0.5); calm(); sim.advance(0.1); });
  await both('on the bike, in the tutorial');
  await run(() => { sim.hud.say('Running slowly, so I lowered the picture quality. Settings has the switches.', 99); sim.hud.say('New in Look: City flag tee.', 99); });
  await both('the same with two messages');
  await run(() => calm());
  await run(async () => { sim.game.tutorial.stop(false); sim.garage.summon('jetpack'); sim.advance(0.4); calm(); sim.hud.announce('Lincoln Park Conservatory', 'A glasshouse from the 1890s. Palms, ferns and orchids.', '+100 XP'); sim.hud.tick(0.1); sim.hud.say('Unlocked: Checker cab. It is under Rides.', 99); });
  await both('with the jetpack, a new place and a message', UPRIGHT.slice(0, 3), SIDEWAYS.slice(0, 3));
  await run(() => { calm(); sim.hud.say('Up climbs, Down sinks. The first ring starts the clock.', 99); });
  await each('on its side: with the jetpack and a long message', SIDEWAYS);
  await run(async () => { sim.garage.forget(); await sim.teleport(522.9, -1123.9, 0.44); sim.advance(0.5); calm(); sim.game.ask('Cook', 'What goes on it?', ['Everything', 'Just mustard', 'Ketchup', 'Nothing, thanks']); sim.advance(0.1); });
  await both('a question with four answers', UPRIGHT.slice(0, 3), SIDEWAYS.slice(0, 3));
  await run(() => { tap('Backspace'); calm(); document.querySelector('.live').click(); sim.advance(0.1); });
  t.ok(await run(() => document.querySelector('.live').classList.contains('open')), 'a tap opens the clock');
  await both('the open clock, on a cold and windy day');
  t.ok(await run(async () => { await sim.teleport(1476, 271.5, 0); tap('KeyE'); sim.advance(0.4); const on = sim.garage.def?.id, b = [...document.querySelectorAll('.pads button')].find((e) => e.textContent === 'Put away'), o = { bubbles: true, pointerId: 5, pointerType: 'touch' }; b.dispatchEvent(new PointerEvent('pointerdown', o)); sim.advance(0.1); b.dispatchEvent(new PointerEvent('pointerup', o)); sim.advance(0.5); return on === 'jetpack' && !sim.garage.riding && !sim.game.act; }), 'Put away takes the jetpack off at the board of the ring run, and does nothing else');
  t.end(errs);
  await b.close();
})();
