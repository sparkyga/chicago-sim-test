// The interface in every size of window, at every size of its own, with everything on the screen that can be there: nothing lies on anything else, nothing sticks
// out. Then the switches, the ready-made sets and the small copy of the screen in the settings.
const { devices } = require('playwright');
const { open, suite } = require('./lib.cjs');
const DESK = [[2560, 1080], [1920, 1080], [1366, 640], [1280, 720], [1024, 768], [1024, 600], [900, 560], [800, 600], [700, 500]], PHONE = [[390, 844, 59], [360, 640, 0], [393, 660, 0], [430, 932, 59], [844, 390, 59], [740, 360, 0], [932, 430, 59], [768, 1024, 0], [1024, 768, 0]];
const touch = process.argv.includes('phone'), only = process.argv.includes('desk') || touch;

async function part(t, phone) {
  const { defaultBrowserType, ...device } = devices['iPhone 14 Pro'], say = phone ? 'phone' : 'window';
  const { b, p, errs, ctx } = await open({ ...(phone ? { device: { ...device, deviceScaleFactor: 1 } } : { w: 1280, h: 720 }), settings: { viewRadius: 200, renderScale: 0.4, shadows: false }, save: { xp: 1240, places: ['wrigley'], hoods: ['Wrigleyville'] } }), run = (f, a) => p.evaluate(f, a), cdp = await ctx.newCDPSession(p);
  await run(() => {
    Object.assign(sim.live.data, { at: Date.now(), weather: { text: 'Light freezing drizzle', kind: 'rain', temp: -12, feels: -25, cloud: 1, rain: 0.2, snow: 0, depth: 3, visibility: 9000, wind: 24, gust: 42, from: 300, source: 'Open-Meteo' }, aqi: 104, waves: 10.2, cubs: { text: 'Cubs lost to Cardinals 3–5, Sep 27', flag: 'L' }, seen: [Date.now(), Date.now(), Date.now()] });
    window.calm = () => { for (let i = 0; i < 12; i++) sim.hud.tick(2); sim.hud.waiting.length = 0; document.querySelector('.notes').replaceChildren(); document.querySelector('.gains').replaceChildren(); };
    window.two = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.clash = () => {
      const seen = (e) => { for (let q = e; q && q !== document.body; q = q.parentElement) { const s = getComputedStyle(q); if (s.visibility === 'hidden' || s.display === 'none') return false; } const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
      const L = [...document.querySelectorAll('.hud :is(.result, .sign, .coord, .area, .placeline, .way, .strip, .live, .mini, .xp, .hintline, .ride, .note, .prompt, .task, .job, .ask, .race, .racelights, .sight, .bases, .rocalls, .rushtip, .gapfeet, .gaptip, .pinsay.on, .lidsay div, .song, .gains > div, .pads button, .topkeys button)')].filter(seen).map((e) => [e.className.split(' ')[0] || e.textContent.slice(0, 16), e.getBoundingClientRect()]);
      // Words have their own width, not that of their line.
      for (const e of document.querySelectorAll('.arrive > *')) if (seen(e)) { const r = document.createRange(); r.selectNodeContents(e); for (const q of r.getClientRects()) L.push([`title ${e.tagName.toLowerCase()}`, q]); }
      const out = L.filter(([, r]) => r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1 || r.top < -1).map(([n]) => `${n} sticks out`);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const [a, A] = L[i], [c, C] = L[j]; if (a.startsWith('title') && c.startsWith('title')) continue; const w = Math.min(A.right, C.right) - Math.max(A.left, C.left), h = Math.min(A.bottom, C.bottom) - Math.max(A.top, C.top); if (w > 2 && h > 2) out.push(`${a} on ${c} (${Math.round(w)}x${Math.round(h)})`); }
      return out;
    };
  });
  /** All windows at several sizes of the interface. */
  const all = async (what, set = {}) => {
    const bad = [];
    let n = 0;
    for (const [w, h, notch = 0] of phone ? PHONE : DESK) {
      if (phone) await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: w > h ? { top: 0, bottom: notch ? 21 : 0, left: notch, right: notch } : notch ? { top: notch, bottom: 34, left: 0, right: 0 } : { top: 0, bottom: 0, left: 0, right: 0 } });
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(30);
      for (const uiScale of [1, 0.8, 1.4]) {
        const r = await run(async (s) => { Object.assign(sim.settings, s); sim.game.applySettings(); sim.advance(1 / 15); await two(); return [clash(), document.querySelector('.hud').style.getPropertyValue('--ui'), [...document.querySelectorAll('.stepped')].filter((e) => e.offsetWidth).map((e) => e.className.replace(/ ?stepped/, '').split(' ')[0] || e.textContent.slice(0, 12))]; }, { uiScale, showCompass: true, mapSize: 1, ...set });
        n++; if (r[0].length) bad.push(`${w}x${h} at ${Math.round(r[1] * 100)}%: ${r[0].join(', ')}`);
        if (process.env.SAY && r[2].length) console.log(`     ${say}, ${what}, ${w}x${h} at ${Math.round(r[1] * 100)}%: ${r[2].join(', ')} stepped back`);
      }
    }
    t.ok(!bad.length, `${say}: ${what}, ${n} times${bad.length ? `, ${bad.length} not right:\n     ${bad.join('\n     ')}` : ''}`);
  };
  await run(async () => { await sim.teleport(-459, -3018, 0.3); sim.advance(1, 1 / 20); calm(); sim.game.waypoint = { x: 1347, z: -160, label: 'Peggy Notebaert Nature Museum' }; sim.hud.say('Unlocked: Checker cab. It is under Rides.', 99); sim.hud.say('Three locks. You have 2 keys.', 99); sim.hud.gain(50, 'First round: mini golf'); });
  await all('on foot, with a waypoint, two messages and XP');
  await all('the same with a large small map', { mapSize: 1.6, mapRound: true });
  await run(async () => { calm(); sim.game.each.push(() => { if (window.offer) sim.game.prompts.offer({ label: 'Take the stairs up to the trains', dist: 0, act() {} }); }); window.offer = true; sim.garage.summon('bike'); sim.advance(0.6); sim.hud.line('Denise', 'Up the stairs, in through any open door, off wherever you like. That is the whole training.', 99); });
  await all('on the bike, with a prompt and somebody speaking');
  await run(() => { window.offer = false; sim.garage.forget(); calm(); sim.hud.announce('Peggy Notebaert Nature Museum', 'Known for its butterfly house.', '+100 XP'); sim.hud.tick(0.1); });
  await all('arriving at a place with a long name');
  await run(async () => { calm(); await sim.teleport(1493, -1330, 0); sim.advance(1, 1 / 20); calm(); sim.game.waypoint = null; });
  await all('at a street with a long name');
  await run(async () => { calm(); const { card } = await import('/src/ui/card.ts'); window.round = card(sim.game); sim.hud.say('New in Look: City flag tee.', 99); round.show({ title: 'Five crates', big: '17', unit: 'of 30', medal: 2, note: 'New best, 3 more than before', good: true, next: 'Gold at 21 of 30', dots: [[1, 0, 1, 1, 2], [1, 1, 0, 0, 1], [0, 1, 1, 1, 0], [1, 0, 0, 1, 1], [1, 1, 0, 1, 2]], who: 'Noor', says: 'Your elbow comes in when you stop thinking about it.' }, 1e9); });
  await all('with the card at the end of a round');
  // A small game: on phones it has the screen to itself.
  await run(() => { round.close(); calm(); const k = (code, name, label) => ({ code, name, label }); sim.game.act = { title: 'Five crates', note: 'Crate 3 of 5, 11 so far, two of them worth two', keys: [k('Space', 'Space', 'Again'), k('KeyA', 'A', 'Left'), k('KeyD', 'D', 'Right'), k('KeyV', 'V', 'View'), k('KeyE', 'E', 'Leave')], game: 'crates', update() {}, cancel() {} }; sim.hud.say('Your best is 14 of 30.', 99); sim.hud.line('Noor', 'Your elbow comes in when you stop thinking about it.', 99); sim.advance(0.1); });
  await all('in a small game, with two messages');
  // With a bat in hand the messages stand at the side, see landmarks/baseball/frame.css.
  await run(() => document.body.classList.add('atbat')); await all('at bat, with two messages'); await run(() => document.body.classList.remove('atbat'));
  // Title cards wait until a game is over. One about something else can still be up when it begins.
  await run(() => { sim.hud.hold(false); sim.hud.announce('Peggy Notebaert Nature Museum', 'Known for its butterfly house.', '+100 XP'); sim.hud.tick(0.1); });
  await all('the same with a title');
  await run(() => { calm(); sim.game.act.title = 'Bags'; sim.game.act.note = 'You 14, Joss 17. Two bags left'; sim.hud.say('Airmail! Three points.', 99); document.querySelector('.sight').hidden = false; });
  await all('at bags, with the far board from above');
  await run(() => { document.querySelector('.sight').hidden = true; sim.game.act = null; calm(); sim.advance(0.1); });
  // Games of others that put the messages somewhere else: at the ballpark wall, in front of the bricks, in the hot dog window; and the sign with bases and outs.
  const game = (cls, title) => run(([c, name]) => { calm(); if (c) document.body.classList.add(c); sim.game.act = { title: name, note: 'Ball 3 of 10, 2 caught', keys: [['Space', 'Space', 'Catch'], ['KeyA', 'A', 'Left'], ['KeyD', 'D', 'Right'], ['KeyE', 'E', 'Leave']].map(([code, k, label]) => ({ code, name: k, label })), update() {}, cancel() {} }; sim.advance(0.2); sim.hud.say('It is up there with the wind behind it, and it keeps going', 99); sim.hud.tick(0.1); }, [cls, title]), over = (cls) => run((c) => { if (c) document.body.classList.remove(c); sim.game.act = null; calm(); sim.advance(0.1); }, cls);
  await game('hawking', 'Ballhawk'); await all('at the wall of the ballpark'); await over('hawking');
  await game('pitching', 'Strikeout'); await all('pitching at the bricks'); await over('pitching');
  await run(async () => { const { Bases } = await import('/src/landmarks/fields/bases.ts'); window.sign = new Bases(sim.game); sign.show({ on: [true, false, true], outs: 1, runs: 12 }); sim.hud.screen?.watch?.(); }); await game('atbat', 'Softball'); await all('at softball, with bases and outs'); await run(() => sign.hide()); await over('atbat');
  await game('rush', 'The rush'); await run(() => { const e = document.querySelector('.rocalls'), [who, text, red] = e.children; who.textContent = 'Ro'; text.textContent = 'Two char dogs, one with everything,'; red.textContent = 'one no onions'; e.hidden = false; e.classList.add('much'); const t = document.querySelector('.rushtip'); t.textContent = 'Press the letters on the tubs, then Space to hand it over'; t.hidden = false; document.querySelector('.notes').replaceChildren(); });
  await all('in the hot dog window'); await run(() => { document.querySelector('.rocalls').hidden = document.querySelector('.rushtip').hidden = true; }); await over('rush');
  // The cab before the bridge, the pinball table, and the bale one sits on with closed eyes. These have the corners to themselves.
  const words = (q, on) => run(([l, on]) => { for (const [s, t] of l) { const e = document.querySelector(s); if (t && on) (e.querySelector('b, span') ?? e).textContent = t; e.hidden = !on; e.classList.toggle('on', on); } }, [q, on]);
  const gap = [['.gapfeet', '148'], ['.gaptip', 'Space again, and the cab goes. The longer you wait, the more air.']]; await game('gapping', 'The gap'); await run(() => { sim.game.act.note = ''; }); await words(gap, true); await all('in the cab before the bridge'); await words(gap, false); await over('gapping');
  const pin = [['.pinsay', 'Hold Space, let go when the plunger is far enough back']]; await game('pinball', 'North Side'); await run(() => { sim.game.act.note = ''; sim.game.act.keys = []; }); await words(pin, true); await all('at the pinball table'); await words(pin, false); await over('pinball');
  const moo = [['.lidsay', '']]; await game('onbale', 'On a bale'); await run(() => { sim.game.act.note = ''; const e = document.querySelector('.lidsay'); e.classList.add('cut'); e.querySelector('span').textContent = 'And I said to them, if you want the milk that badly, you can come at four in the…'; }); await words(moo, true); await all('on the bale, with a sentence cut short'); await words(moo, false); await over('onbale');
  // The name of a song beside what has just been earned.
  await run(() => { const e = document.querySelector('.song'), t = document.createElement('span'); t.textContent = 'Now: The last train to Howard'; e.replaceChildren(t); sim.hud.gain(50, 'First round: mini golf'); sim.hud.tick(0.1); }); await all('with the name of a song'); await run(() => { document.querySelector('.song').replaceChildren(); calm(); });
  // Racing: the card before the start, the clock with everything below it, and a flight with a list of what there is to do.
  await run(async () => { sim.game.races.open('hairpins'); sim.hud.say('New in Look: City flag tee.', 99); });
  await all('with the card before a race');
  await run(() => { const R = sim.game.races, c = R.find('lakefront'), k = c.gates.length; document.body.classList.add('raced'); sim.hud.say('Unlocked: Checker cab. It is under Rides.', 99);
    R.panel.result({ course: c, base: () => 0, next: k, total: k, plan: [], again() {} }, { course: c, time: 401.23, splits: Array.from({ length: k }, (_, i) => i * 7), laps: [401.23], misses: 2, medal: 1, had: 0, was: 422.2, record: true, xp: 30, clean: false }); });
  await all('with the card after a race');
  await run(() => document.body.classList.remove('raced'));
  await run(async () => { sim.game.races.close(); calm(); const { Board } = await import('/src/landmarks/seaplanes/board.ts'); window.board = new Board(sim.hud.root, ['Loop', 'Roll', 'Low pass', 'Tight turn', 'Knife edge', 'Touch and go']); board.set('Tricks', '0:41', '3 in a row', 0.4); board.say('Pull up now, the pier is ahead', true); board.pop('Low pass', '+300'); board.pop('Loop', '+500'); sim.hud.say('A message in the middle of it', 99); });
  await all('with a clock, a list and what has just counted');
  await run(() => { document.body.classList.add('sortie'); }); await all('the same in a flight');
  await run(() => { document.body.classList.remove('sortie'); board.dispose(); calm(); sim.advance(0.1); });
  t.all = [...(t.all ?? []), ...errs];

  // Every switch takes its part away, and only that.
  await p.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1280, height: 720 });
  const r = await run(async () => {
    const { SHOWN, PRESETS, preset } = await import('/src/ui/screen.ts'), out = [];
    Object.assign(sim.settings, { uiScale: 1, mapSize: 1, mapRound: false }, PRESETS[1].set); await sim.teleport(-459, -3018, 0.3); sim.advance(1, 1 / 20); calm(); window.offer = true; sim.game.waypoint = { x: 0, z: 0, label: 'Test' };
    // Every part at once, as far as a rule about small screens lets them: then each switch may only change its own.
    const fill = () => { sim.game.applySettings(); document.querySelector('.notes').replaceChildren(); sim.hud.waiting.length = 0; sim.hud.say('A message', 99); sim.hud.line('Rosa', 'A word', 99); sim.advance(0.1); sim.hud.gain(1, 'x'); }, there = (q) => [...document.querySelectorAll(q.el.split(',').map((e) => `.hud ${e.trim()}`).join())].some((e) => e.getClientRects().length > 0), P = SHOWN.filter((q) => !(q.keys && sim.hud.touch));
    for (const q of P) {
      if (q.key === 'showRide') { sim.garage.summon('bike'); sim.advance(0.5); } else if (sim.garage.riding) sim.garage.forget();
      if (q.key === 'showDot') sim.store.data.camera.foot = 'first';
      if (q.key === 'showTitles') sim.hud.announce('Big', 'small');
      const at = (on) => { sim.settings[q.key] = on; fill(); if (q.key === 'showTitles') sim.hud.tick(0.1); return P.map(there); }, i = P.indexOf(q), a = at(true), b = at(false); sim.settings[q.key] = true;
      if (!a[i] || b[i] || a.some((v, j) => j !== i && v !== b[j]) || a.filter(Boolean).length < 9) out.push(`${q.key}: ${P.filter((_, j) => a[j]).map((o) => o.key)} / ${P.filter((_, j) => b[j]).map((o) => o.key)}`);
      if (q.key === 'showTitles') for (let j = 0; j < 9; j++) sim.hud.tick(2);
    }
    window.offer = false; sim.garage.forget();
    const sets = PRESETS.map((q) => { Object.assign(sim.settings, q.set); return preset(sim.settings)?.id === q.id; }), was = sim.settings.showXp; sim.settings.showXp = !was; const own = preset(sim.settings) === null; Object.assign(sim.settings, PRESETS[0].set); fill();
    return { out, sets, own };
  });
  t.ok(!r.out.length && r.sets.every(Boolean) && r.own, `${say}: every switch hides its own part and no other${r.out.length ? `: ${r.out.join('; ')}` : ''}; the sets are known again, a change makes it one's own`);

  // The page in the settings: a set, a switch, a slider, and the copy follows.
  const q = await run(async () => {
    const wait = () => new Promise((r) => setTimeout(r, 140)), copy = () => document.querySelector('.preview .hud'), seen = (s) => { const e = copy()?.querySelector(s); return !!e && e.getClientRects().length > 0; };
    sim.menu.open('settings', 'screen'); await wait(); const a = [seen('.live'), seen('.mini'), seen('.strip')], w = copy().getBoundingClientRect().width, box = document.querySelector('.preview').getBoundingClientRect();
    [...document.querySelectorAll('.sets button')].find((e) => e.textContent.startsWith('Almost')).click(); await wait(); const b = [seen('.live'), seen('.mini'), seen('.way')];
    [...document.querySelectorAll('.switches button')].find((e) => e.textContent.startsWith('Clock')).click(); await wait(); const c = [seen('.live'), sim.settings.showClock, document.querySelectorAll('.sets .on').length];
    const s = document.querySelector('.screens input[type=range]'), h0 = copy().querySelector('.live').getBoundingClientRect().height; s.value = '0.8'; s.dispatchEvent(new Event('input')); await wait(); const h1 = copy().querySelector('.live').getBoundingClientRect().height, kept = document.contains(s);
    [...document.querySelectorAll('.sets button')].find((e) => e.textContent.startsWith('Usual')).click(); s.value = '1'; s.dispatchEvent(new Event('input')); await wait(); sim.menu.open('settings', 'maps'); await wait(); const m = document.querySelector('.maps .mini'), r0 = m.getBoundingClientRect().width; const z = document.querySelector('.maps input'); z.value = '1.3'; z.dispatchEvent(new Event('input')); await wait(); const r1 = m.getBoundingClientRect().width; z.value = '1'; z.dispatchEvent(new Event('input'));
    sim.menu.close(); return { a, b, c, fits: Math.abs(w - box.width) < 1.5, h0, h1, kept, r0, r1, dark: document.querySelector('.preview')?.isConnected ?? false };
  });
  t.ok(q.a.join() === 'true,true,false' && q.b.join() === 'false,false,true' && q.c.join() === 'true,true,0' && q.fits, `${say}: the copy in the settings follows sets and switches (${JSON.stringify([q.a, q.b, q.c])})`);
  t.ok(q.h1 < q.h0 * 0.86 && q.kept && q.r1 > q.r0 * 1.25, `${say}: sliders change size while they are moved (${q.h0.toFixed(1)} to ${q.h1.toFixed(1)}, map ${q.r0.toFixed(0)} to ${q.r1.toFixed(0)})`);
  t.all = [...t.all, ...errs]; await b.close();
}
(async () => { const t = suite('screens'); await Promise.all([...(only && touch ? [] : [part(t, false)]), ...(only && !touch ? [] : [part(t, true)])]); t.end([...new Set(t.all)]); })();
