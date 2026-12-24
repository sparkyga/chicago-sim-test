// The keyboard of whoever plays: other layouts, keys the browser wants for itself, keys held over something else.
const { open, suite } = require('./lib.cjs');
const LAYOUTS = { // what is printed on the keys that differ
  AZERTY: { KeyQ: 'a', KeyW: 'z', KeyA: 'q', KeyZ: 'w', KeyM: ',', Semicolon: 'm' }, QWERTZ: { KeyY: 'z', KeyZ: 'y', BracketLeft: 'ü' },
  Dvorak: { KeyQ: "'", KeyW: ',', KeyE: '.', KeyR: 'p', KeyT: 'y', KeyY: 'f', KeyU: 'g', KeyI: 'c', KeyO: 'r', KeyP: 'l', KeyS: 'o', KeyD: 'e', KeyF: 'u', KeyG: 'i', KeyH: 'd', KeyJ: 'h', KeyK: 't', KeyL: 'n', KeyZ: ';', KeyX: 'q', KeyC: 'j', KeyV: 'k', KeyB: 'x', KeyN: 'b' },
  Colemak: { KeyD: 's', KeyE: 'f', KeyF: 't', KeyG: 'd', KeyI: 'u', KeyJ: 'n', KeyK: 'e', KeyL: 'i', KeyN: 'k', KeyO: 'y', KeyP: ';', KeyR: 'p', KeyS: 'r', KeyT: 'g', KeyU: 'l', KeyY: 'j' },
  Russian: { KeyW: 'ц', KeyA: 'ф', KeyS: 'ы', KeyD: 'в', KeyM: 'ь', KeyE: 'у', KeyR: 'к' },
};
(async () => {
  const t = suite('keys');
  const { b, p, errs } = await open({ w: 900, h: 520, settings: { viewRadius: 320, renderScale: 0.4, shadows: false } });
  const go = async (name) => { // every layout begins on a fresh page, as nothing is known about the keyboard before the first key
    await p.reload(); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 90000 });
    return p.evaluate((L) => {
      sim.paused = true; sim.play(); sim.game.tutorial.stop(false); said();
      const ev = (t, code, o = {}) => (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent(t, { code, key: L[code] ?? (/^Key/.test(code) ? code[3].toLowerCase() : code), bubbles: true, cancelable: true, ...o }));
      window.ev = ev; window.press = (c) => { ev('keydown', c); sim.advance(0.1); ev('keyup', c); sim.advance(0.05); };
      const at = (ch) => Object.keys(L).find((c) => L[c] === ch), home = ['KeyW', 'KeyA', 'KeyS', 'KeyD'], out = {}, place = Object.values(L).some((v) => /[a-z]/.test(v) && !'wasdzqy'.includes(v) && home.includes(at(v)));
      // Walking goes by place.
      const P = sim.player, x = P.x, z = P.z; ev('keydown', 'KeyW'); sim.advance(1); ev('keyup', 'KeyW'); out.walk = Math.hypot(P.x - x, P.z - z); for (const c of ['KeyA', 'KeyS', 'KeyD']) press(c); sim.advance(1); out.still = Math.hypot(P.vx, P.vz) < 0.05;
      // The map is where M is printed, except where the hand would have to walk on other letters.
      const m = place ? 'KeyM' : at('m') ?? 'KeyM'; press(m); out.map = sim.menu.isOpen && sim.menu.tab; press(m); out.shut = !sim.menu.isOpen;
      sim.menu.open('help'); out.help = [...document.querySelectorAll('.pane.help dt')].slice(0, 1).map((e) => [...e.children].map((k) => k.textContent).join('')).join(); out.zoom = [...document.querySelectorAll('.pane.help dt')].map((e) => e.textContent)[7]; sim.menu.close();
      out.say = sim.hud.how('Stuck? R takes you to open ground.', ''); out.hint = document.querySelector('.hintline').textContent; out.tabs = [...document.querySelectorAll('.tabrow kbd')].map((e) => e.textContent).join(' ');
      return out;
    }, LAYOUTS[name] ?? {});
  };
  const want = { US: ['WASD', 'Z', 'R', 'M'], AZERTY: ['ZQSD', 'W', 'R', 'M'], QWERTZ: ['WASD', 'Z', 'R', 'M'], Dvorak: [',AOE', ';', 'P', 'M'], Russian: ['WASD', 'Z', 'R', 'M'], Colemak: ['WARS', 'Z', 'P', 'M'] };
  for (const [n, [walk, zoom, r, m]] of Object.entries(want)) {
    const q = await go(n);
    t.ok(q.walk > 2.5 && q.still && q.map === 'map' && q.shut && q.help === walk && q.zoom === zoom && q.say === `Stuck? ${r} takes you to open ground.` && q.hint.startsWith(`${m}Map`) && q.tabs.startsWith(m), `${n}: walks with ${q.help}, ${m} opens the map, "${q.say.slice(7)}" (${q.hint.slice(0, 12)}, zoom ${q.zoom}, tabs ${q.tabs})`);
  }
  // Where the browser tells the layout, the names are right before the first key.
  await p.addInitScript(() => { if (sessionStorage.getItem('fr')) Object.defineProperty(navigator, 'keyboard', { configurable: true, value: { getLayoutMap: async () => new Map([['KeyQ', 'a'], ['KeyW', 'z'], ['KeyA', 'q'], ['KeyZ', 'w'], ['KeyM', ','], ['Semicolon', 'm'], ['KeyS', 's'], ['KeyD', 'd']]) } }); });
  await p.evaluate(() => sessionStorage.setItem('fr', '1')); await p.reload(); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 90000 });
  const told = await p.evaluate(() => { sessionStorage.removeItem('fr'); sim.paused = true; sim.play(); sim.advance(0.1); sim.menu.open('help'); return [document.querySelector('.hintline').textContent, document.querySelector('.pane.help dt').textContent, [...document.querySelectorAll('.pane.help dt')][7].textContent]; });
  t.ok(told[0].startsWith('MMap') && told[1] === 'ZQSD' && told[2] === 'W', `a browser that tells the layout has the names right at once (${told.join(', ')})`);
  await go('US');
  const r = await p.evaluate(async () => {
    const out = {}, P = sim.player, v = () => Math.hypot(P.vx, P.vz);
    // A Mac says nothing about W coming up while Command is held.
    ev('keydown', 'KeyW'); sim.advance(0.5); ev('keydown', 'MetaLeft', { key: 'Meta' }); ev('keyup', 'MetaLeft', { key: 'Meta' }); sim.advance(1.2); out.meta = v();
    // The layout is changed while a key is down.
    ev('keydown', 'KeyV', { key: 'v' }); ev('keydown', 'KeyV', { key: 'k', repeat: true }); ev('keyup', 'KeyV', { key: 'k' }); out.left = sim.input.held('KeyV') || sim.input.held('KeyK'); sim.advance(0.1); ev('keydown', 'KeyV', { key: 'v' }); ev('keyup', 'KeyV', { key: 'v' }); sim.advance(0.1);
    // F3 is ours, or the search of the browser would open.
    const f3 = new KeyboardEvent('keydown', { code: 'F3', key: 'F3', bubbles: true, cancelable: true }); document.body.dispatchEvent(f3); sim.advance(0.05); out.f3 = f3.defaultPrevented && sim.hud.debugOpen; press('F3');
    // The side buttons of a mouse would go back a page.
    const back = new MouseEvent('mouseup', { button: 3, bubbles: true, cancelable: true }), left = new MouseEvent('mouseup', { button: 0, bubbles: true, cancelable: true }); document.body.dispatchEvent(back); document.body.dispatchEvent(left); out.back = back.defaultPrevented && !left.defaultPrevented;
    // A question with two answers: 4 is not one of them, and calls no scooter either.
    sim.store.data.xp = 700; let a = 'open'; void sim.game.ask('Somebody', 'Which one?', ['One', 'Two']).then((i) => { a = i; }); sim.advance(0.1); press('Digit4'); await 0; const four = [a, sim.garage.riding]; press('Digit2'); await 0; out.ask = [...four, a, sim.garage.riding]; press('Digit4'); out.later = sim.garage.def?.id;
    return out;
  });
  t.ok(r.meta < 0.05, `Command lets go of the walking key (${r.meta.toFixed(2)} m/s)`);
  t.ok(!r.left, 'a layout that changes while a key is down leaves nothing held');
  t.ok(r.f3 && r.back, 'F3 and the side buttons of the mouse stay in the game');
  t.ok(JSON.stringify(r.ask) === '["open",false,1,false]' && r.later === 'scooter', `a number that is not among the answers does nothing (${JSON.stringify(r.ask)}), and works again afterwards (${r.later})`);
  t.end(errs); await b.close();
})();
