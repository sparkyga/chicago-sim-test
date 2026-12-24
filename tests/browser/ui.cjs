// Map, search, teleport, waypoint, discoveries, XP, journal, look, settings and saved progress.
const { open, suite } = require('./lib.cjs');
(async () => {
  const t = suite('ui'), { b, p, errs } = await open({ w: 1280, h: 720 }), run = (f, a) => p.evaluate(f, a);
  const land = () => run(async () => { const t0 = performance.now(); do { sim.advance(1 / 30); await new Promise((r) => setTimeout(r, 8)); } while (!sim.game.settled && performance.now() - t0 < 90000); sim.advance(0.3); return [sim.player.x, sim.player.z]; });
  let r;

  // Search.
  await run(() => tap('KeyM'));
  const find = async (q) => { await p.fill('.find input', q); return run(() => [...document.querySelectorAll('.hits li')].slice(0, 3).map((e) => e.textContent)); };
  r = [await find('wrig'), await find('damen and north'), await find('1060 w addison'), await find('hot dog'), await find('zzzz')];
  t.ok(/^Wrigley Field/.test(r[0][0]) && r[1].length > 0 && /1060/.test(r[2][0]) && /Wieners/.test(r[3][0]) && /Nothing/.test(r[4][0]), `search finds a place, a corner, an address and a nickname (${r.map((e) => e[0]).join(' | ')})`);
  await p.fill('.find input', 'wrigley field'); await p.keyboard.press('Enter');
  t.ok(await run(() => sim.menu.isOpen && !document.querySelector('.spot').hidden && document.querySelector('.spot h3').textContent === 'Wrigley Field'), 'Enter selects it');
  const xp0 = await run(() => sim.store.data.xp);
  await p.click('.spot .go'); r = await land();
  t.ok(Math.hypot(r[0] + 553, r[1] + 3012) < 3, `teleport lands in front of the marquee (${r.map((v) => v.toFixed(0))})`);
  await run(() => sim.advance(3));
  r = await run(() => ({ xp: sim.store.data.xp, places: sim.store.data.places, hoods: sim.store.data.hoods, street: document.querySelector('.sign b').textContent, area: document.querySelector('.area').textContent }));
  t.ok(r.xp > xp0 && r.places.includes('wrigley') && r.hoods.length >= 1, `arriving counts as a visit: ${r.xp - xp0} XP, in ${r.hoods.join(', ')}`);
  await run(async () => { await sim.teleport(-462, -3000, 0); sim.advance(2); });
  t.ok((await run(() => sim.store.data.places.filter((e) => e === 'wrigley').length)) === 1, 'a second visit does not count again');

  // Waypoint.
  await run(async () => { await sim.teleport(-2275, 1200, Math.PI); tap('KeyM'); sim.menu.map.select({ x: -2275, z: 1290, label: 'Test corner' }, 1); });
  await p.click('.spot .plain'); await p.keyboard.press('Escape'); await run(() => sim.advance(0.2));
  const way = await run(() => document.querySelector('.way').hidden ? null : document.querySelector('.way').textContent);
  r = await run(() => { hold(['KeyW'], 24); return { way: sim.game.waypoint, said: said() }; });
  t.ok(/Test corner, \d+\sft/.test(way) && !r.way && /You are at Test corner/.test(r.said), `a waypoint shows "${way}" and clears on arrival`);

  // XP unlocks.
  r = await run(() => { said(); sim.game.progress.gain(1000, 'test'); return { said: said(), next: document.querySelector('.next').textContent }; });
  t.ok(/Unlocked: [^.|]*Checker cab/.test(r.said), `XP unlocks vehicles and says so (${r.said.slice(0, 90)})`);
  // What came with it is told in one line of a kind, one line at a time, and not while a task or a menu is up.
  {
    const wait = async (n) => { const seen = []; let most = 0; for (let i = 0; i < n; i++) { const l = await run(() => { sim.advance(0.1); return [...document.querySelectorAll('.notes .note')].map((e) => e.textContent); }); most = Math.max(most, l.length); for (const q of l) if (!seen.includes(q)) seen.push(q); await p.waitForTimeout(150); } return { seen, most }; };
    await run(() => { said(); sim.advance(9); sim.hud.setTask({ text: 'Look around', keys: [], i: 0, n: 7, p: 0 }); sim.hud.news('look', ['Cap']); sim.hud.news('look', ['Scarf', 'Cap']); sim.hud.news('ride', ['Moped'], '6'); });
    const during = await wait(10); await run(() => sim.menu.open('garage')); await run(() => sim.hud.setTask(null)); const menu = await wait(10); await run(() => sim.menu.close()); const after = await wait(60);
    t.ok(!during.seen.length && !menu.seen.length && after.most === 1 && after.seen[0] === 'New in Look: Cap, Scarf. Press L.' && after.seen[1] === 'Unlocked: Moped. Press 6.', `news waits for a quiet moment and comes in one line of a kind (${[...during.seen, ...menu.seen].join(' | ') || 'nothing'} before, then ${after.seen.join(' | ')}, ${after.most} at a time)`);
  }
  r = await run(() => { tap('Digit7'); sim.advance(0.5); const id = sim.garage.def?.id; sim.garage.forget(); return id; });
  t.ok(r === 'cab', 'an unlocked vehicle can be called');

  // Journal: its sections are listed at the side, one is open at a time, and the overview leads to each.
  await run(() => tap('KeyJ'));
  r = await run(() => {
    const P = document.querySelector('.pane.journal'), leaf = P.querySelector('.leaf'), names = [...P.querySelectorAll('.sections button span')].map((e) => e.textContent), out = { names, over: leaf.textContent }, go = (n) => { [...P.querySelectorAll('.sections button')].find((e) => e.textContent.startsWith(n)).click(); return leaf.textContent; };
    out.places = go('Places'); out.on = leaf.querySelectorAll('.places .seen').length; go('Quests'); out.q = leaf.querySelectorAll('.quests li').length; go('Games'); out.g = leaf.querySelectorAll('.quests li').length;
    go('Overview'); [...leaf.querySelectorAll('.tile')].find((e) => /Wildlife/.test(e.textContent)).click(); out.tile = sim.menu.journal.at; return out;
  });
  t.ok(['Overview', 'Quests', 'Games', 'Places', 'Wildlife', 'Locals', 'Fishing'].every((n) => r.names.includes(n)) && /XP/.test(r.over) && r.tile === 'wildlife', `the journal has sections: ${r.names.join(', ')}`);
  t.ok(/Places, 1 of \d\d/.test(r.places) && r.on === 1 && r.q >= 12 && r.g >= 5 && /Neighborhoods, \d+ of \d+/.test(r.places), `it lists ${r.q} quests, ${r.g} games and one visited place`);
  // What a module adds: a section, a part of another section, a block of settings, a pin on the maps. One that fails says so and leaves the rest alone.
  r = await run(() => {
    const G = sim.game, box = (t) => () => { const e = document.createElement('p'); e.textContent = t; return e; }, leaf = document.querySelector('.pane.journal .leaf'), log = console.error; let left = 0, n = 0, done = 0;
    G.pages.add({ id: 'races', title: 'Races', count: () => '1 of 8', build: (d) => { const e = document.createElement('div'), b = document.createElement('button'); b.textContent = `built ${++n}`; b.onclick = d.again; e.append(b); return e; }, leave: () => { left++; } }, { id: 'cards', title: 'Postcards', into: 'finds', build: box('Three cards') }, { id: 'bad', title: 'Bad', build: () => { throw new Error('test'); } });
    G.pages.open('races'); const head = leaf.querySelector('h3').textContent; leaf.querySelector('button').focus(); leaf.querySelector('button').click(); const kept = document.activeElement.textContent;
    G.pages.open('cards'); const finds = [sim.menu.journal.at, leaf.textContent];
    console.error = () => {}; G.pages.open('bad'); console.error = log; const bad = leaf.textContent; G.pages.open('quests');
    G.options.add({ id: 'test', title: 'Test block', build: (k) => k.toggle('calm', 'Something new') }); G.options.open('test'); const block = document.querySelector('.pane.settings .leaf').textContent;
    G.marks.push({ id: 'races', title: 'Races', pins: () => [{ x: 1294, z: -2402, name: 'Harbor sprint', sub: 'Boats', what: 'One lap.', icon: 'flag', medal: 2, act: ['Start here', () => { done = 1; }] }] });
    sim.menu.open('map'); const m = sim.menu.map; m.s = 1; m.cx = 1294; m.cz = -2402; m.draw(); m.drop(m.W / 2, m.H / 2); const card = document.querySelector('.spot').textContent; [...document.querySelectorAll('.spot button')].find((e) => e.textContent === 'Start here').click(); const shut = !sim.menu.isOpen;
    G.marks.length = 0; for (const id of ['races', 'cards', 'bad']) G.pages.add({ id, title: id, build: box(''), when: () => false }); G.options.add({ id: 'test', title: 'x', build: box(''), when: () => false });
    sim.menu.open('journal', 'overview'); return { head, kept, left, finds, bad, block, card, shut, done };
  });
  t.ok(r.head === 'Races, 1 of 8' && r.kept === 'built 2' && r.left >= 1 && r.finds[0] === 'finds' && /Postcards.*Three cards/.test(r.finds[1]) && /did not come out right/.test(r.bad) && /Something new/.test(r.block), `modules add sections and blocks of settings (${r.head}; ${r.finds[1]}; ${r.bad.slice(0, 40)})`);
  t.ok(/Harbor sprint.*Boats.*One lap/.test(r.card) && r.shut && r.done === 1, `and pins with a button of their own (${r.card})`);
  await run(() => tap('KeyJ')); await p.keyboard.press('Escape');

  // Look, settings, saving.
  { // from every page to the next one with the mouse
    const went = []; await run(() => { if (sim.menu.isOpen) sim.menu.close(); sim.menu.open('map'); });
    for (const name of ['Garage', 'Journal', 'Look', 'Settings', 'Controls', 'Look', 'Map']) { const b = p.locator('.menu .tabrow button', { hasText: name }); await b.click({ timeout: 4000 }).catch(() => {}); went.push(await run(() => sim.menu.tab)); }
    t.ok(went.join() === 'garage,journal,look,settings,help,look,map', `every page is left for another with a click on its tab (${went.join(', ')})`);
  }
  await run(() => { if (sim.menu.isOpen) sim.menu.close(); sim.menu.open('look'); });
  await run(() => { [...document.querySelectorAll('.opts button')].find((e) => /Navy tee/.test(e.textContent)).click(); [...document.querySelectorAll('.opts button')].find((e) => /Ball cap/.test(e.textContent)).click(); });
  const locked = await run(() => [...document.querySelectorAll('.opts button:disabled')].map((e) => e.textContent));
  t.ok(locked.length >= 4 && (await run(() => sim.store.data.look.top === 'navy' && sim.store.data.look.hat === 'cap')), `clothes change; ${locked.length} are locked with a hint`);
  await run(() => { sim.menu.open('settings', 'outside'); [...document.querySelectorAll('.seg button')].find((e) => e.textContent === 'Sunset').click(); });
  t.ok(await run(() => sim.settings.time === 'sunset' && JSON.parse(localStorage.getItem('chicago-sim.settings')).time === 'sunset'), 'settings apply and are kept');
  await run(() => { sim.menu.close(); sim.store.touch(); sim.store.flush(); });
  const keep = await run(() => JSON.stringify([sim.store.data.xp, sim.store.data.look, sim.store.data.places]));
  await p.reload(); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 150000 });
  t.ok((await run(() => JSON.stringify([sim.store.data.xp, sim.store.data.look, sim.store.data.places]))) === keep, 'progress survives a reload');

  // Quests on the big map: the pin goes to the quest, not to the marker above it.
  r = await run(() => { sim.paused = true; sim.play(); sim.menu.open('map'); const m = sim.menu.map; m.s = 0.3; m.cx = 509; m.cz = -1128; m.draw(); const q = m.spots.find((e) => e.quest?.id === 'hotdog'), px = m.W / 2, py = m.H / 2 - 13; m.drop(px, py); return { q: !!q, x: m.sel.x, z: m.sel.z, at: [q?.quest.x, q?.quest.z] }; });
  t.ok(r.q && r.x === r.at[0] && r.z === r.at[1], 'a quest marker leads to the quest itself');
  // Two presses to erase, and a double-click is one.
  r = await run(() => { sim.menu.open('settings', 'progress'); const find = (re) => [...document.querySelectorAll('.pane.settings button')].find((e) => re.test(e.textContent)); const xp = sim.store.data.xp; find(/^Erase progress/).click(); find(/^Really erase/).click(); return sim.store.data.xp === xp && !!find(/^Really erase/); });
  t.ok(r, 'a double-click does not erase progress');
  // Holding the key of a page does not close it again.
  r = await run(() => { sim.menu.close(); tap('KeyM'); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM', key: 'm', repeat: true })); const o = sim.menu.isOpen; sim.menu.close(); return o; });
  t.ok(r, 'holding M keeps the map open');

  // Moving progress to another device, through a text code.
  await run(() => { sim.paused = true; sim.play(); sim.menu.open('settings', 'progress'); [...document.querySelectorAll('.pane.settings button')].find((e) => /another device/.test(e.textContent)).click(); });
  await p.waitForFunction(() => /^CHI-/.test(document.querySelector('.code').value));
  const code = await p.inputValue('.code');
  await run(() => { sim.store.data.xp = 7; sim.store.data.places = []; });
  await p.fill('.code >> nth=1', code.slice(0, 40)); await p.click('text=Use this code'); await p.waitForTimeout(150);
  const bad = await run(() => document.querySelector('.move .fine').textContent);
  await p.fill('.code >> nth=1', ` ${code.slice(0, 60)}\n${code.slice(60)} `);
  await Promise.all([p.waitForNavigation(), p.click('text=Use this code')]);
  await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 150000 });
  t.ok(/not a complete code/.test(bad) && (await run(() => JSON.stringify([sim.store.data.xp, sim.store.data.look, sim.store.data.places]))) === keep, `a ${code.length}-letter code carries progress to another device, half a code does not`);

  // K opens photo mode, and there it takes the picture. More about it in photo.cjs.
  await run(() => { sim.paused = true; sim.play(); sim.advance(0.3); tap('KeyK'); sim.advance(0.1); });
  const [dl] = await Promise.all([p.waitForEvent('download'), run(() => tap('KeyK'))]);
  const png = require('fs').readFileSync(await dl.path()); await p.waitForFunction(() => !sim.booth.busy); await p.keyboard.press('Escape');
  t.ok(/^chicago-20\d\d-\d\d-\d\d-\d{6}\.png$/.test(dl.suggestedFilename()) && png.length > 60000 && (await run(() => !sim.booth.on && !sim.menu.isOpen)), `K twice saves a picture (${dl.suggestedFilename()}, ${Math.round(png.length / 1024)} KB)`);

  // Keys: menus toggle, hide interface, daylight.
  await run(() => { sim.paused = true; sim.play(); sim.advance(0.5); });
  r = await run(() => { const o = []; for (const [k, tab] of [['KeyG', 'garage'], ['KeyL', 'look'], ['KeyO', 'settings']]) { tap(k); o.push(sim.menu.isOpen && sim.menu.tab === tab); dispatchEvent(new KeyboardEvent('keydown', { code: k, key: k })); o.push(!sim.menu.isOpen); } return o; });
  t.ok(r.every(Boolean), `the same key opens and closes a menu page ${r}`);
  r = await run(() => { const o = [sim.settings.time]; tap('KeyN'); o.push(sim.settings.time); tap('KeyN'); o.push(sim.settings.time); tap('KeyP'); o.push(document.body.classList.contains('bare')); tap('KeyP'); o.push(document.body.classList.contains('bare')); return o; });
  t.ok(r[1] === 'live' && r[2] === 'noon' && r[3] && !r[4], `N switches daylight, P hides the interface and shows it again (${r})`);

  // The mouse is lost: with Escape the menu opens. The late notice of a menu that has let go of it by itself, and is closed again by then, opens nothing.
  r = await run(async () => {
    const nap = (t) => new Promise((r) => setTimeout(r, t)), lost = async () => { document.dispatchEvent(new Event('pointerlockchange')); await nap(160); const o = sim.menu.isOpen; if (o) sim.menu.close(); return o; }, ask = HTMLElement.prototype.requestPointerLock;
    Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => null }); let answer; HTMLElement.prototype.requestPointerLock = () => new Promise((r) => { answer = r; });
    sim.menu.open('map'); sim.menu.close(); const o = [await lost()]; await nap(700); o.push(await lost()); answer(); await nap(520); o.push(await lost()); answer(); await nap(520); sim.input.padded = true; o.push(await lost()); sim.input.padded = false;
    HTMLElement.prototype.requestPointerLock = ask; delete document.pointerLockElement; sim.advance(0.2); return o;
  });
  t.ok(r.join() === 'false,false,true,false', `Escape opens the menu, a late notice about the mouse does not (${r})`);

  // A damaged save does not break the start.
  await run(() => { sim.store.tick = () => {}; sim.store.flush = () => {}; localStorage.setItem('chicago-sim.save', '{"v":1,"xp":"lots","places":7,"look":null,"at":{"x":"a"},"keys":{},"counts":[],"best":3}'); localStorage.setItem('chicago-sim.settings', '{"fov":"wide","viewRadius":320}'); });
  await p.reload(); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 150000 });
  r = await run(() => { sim.paused = true; sim.play(); sim.advance(1); const d = sim.store.data; return [d.xp, Array.isArray(d.places), d.look.top, sim.settings.fov, sim.settings.viewRadius]; });
  t.ok(Number.isFinite(r[0]) && r[1] && typeof r[2] === 'string' && r[3] === 72 && r[4] === 320, 'a damaged save starts fresh where it has to');
  t.end(errs);
  await b.close();
})();
