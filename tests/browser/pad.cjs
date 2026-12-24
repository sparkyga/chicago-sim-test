// A controller and nothing else: start, the whole tutorial, a teleport, a new shirt, a setting. No mouse, no keyboard.
const { open, suite } = require('./lib.cjs');
const t = suite('pad');
(async () => {
  const { b, p, errs } = await open({ w: 1280, h: 720, start: false, before: (_c, p) => p.addInitScript(() => {
    const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] };
    navigator.getGamepads = () => [G];
    window.pad = { down: (i, v = 1) => { B[i].pressed = v > 0.4; B[i].value = v; }, axes: G.axes };
    /** Press a button for a moment. */
    window.hit = (i) => { pad.down(i); sim.advance(1 / 30, 1 / 60); pad.down(i, 0); sim.advance(1 / 30, 1 / 60); };
    window.stick = (i, x, y, s) => { G.axes[i] = x; G.axes[i + 1] = y; sim.advance(s); G.axes[i] = G.axes[i + 1] = 0; sim.advance(1 / 60); };
    window.at = () => document.activeElement?.textContent.trim().slice(0, 40) || document.activeElement?.tagName;
    window.task = () => document.querySelector('.task:not([hidden]) .ttext')?.textContent ?? null;
  }) });
  const run = (f, a) => p.evaluate(f, a);
  let r = await run(() => { hit(0); const on = sim.input.active; sim.advance(0.5); return { on, task: task(), keys: [...document.querySelectorAll('.tkeys kbd')].map((e) => e.textContent).join() }; });
  t.ok(r.on && /Look around/.test(r.task) && r.keys === 'Right stick', `A presses Start, and the first step names the stick (${r.task}: ${r.keys})`);
  r = await run(async () => {
    const said = [], step = () => { sim.advance(0.7); said.push(task()); };
    stick(2, 0.8, 0, 2); step(); stick(0, 0, -1, 5); step();
    hit(12); const garage = sim.menu.isOpen && sim.menu.tab, first = at(); hit(0); const bike = sim.garage.def?.id; step(); stick(0, 0, -1, 9); step();
    hit(12); hit(15); const second = at(); hit(0); const pack = sim.garage.def?.id; step(); pad.down(0); sim.advance(5); pad.down(0, 0); sim.advance(0.2); step();
    return { said, garage, first, bike, second, pack };
  });
  t.ok(r.garage === 'garage' && r.bike === 'bike' && r.pack === 'jetpack', `the garage works: ${r.first}; then ${r.second}`);
  const steps = r.said;
  r.map = await run(() => {
    pad.down(1); sim.advance(6); pad.down(1, 0); hit(8); const map = sim.menu.tab, on = document.activeElement.tagName, x0 = sim.menu.map.cx; stick(0, 1, 0, 1); const moved = sim.menu.map.cx - x0; pad.down(7); sim.advance(0.4); pad.down(7, 0); hit(0); const go = at(), sel = !!sim.menu.map.sel; return { map, on, moved, go, sel };
  });
  t.ok(r.map.map === 'map' && r.map.on === 'CANVAS' && r.map.moved > 200 && r.map.sel && r.map.go === 'Teleport here', `the stick moves the map ${r.map.moved.toFixed(0)} m, A drops a pin and stands on "${r.map.go}"`);
  await run(() => sim.draw()); await p.screenshot({ path: process.env.SHOT ? `${process.env.SHOT}-map.png` : '/dev/null', type: 'png' }).catch(() => {});
  r = await run(async () => { const x = sim.player.x; hit(0); for (let i = 0; i < 400 && !sim.game.settled; i++) { sim.advance(0.02); await new Promise((r) => setTimeout(r, 20)); } sim.advance(1); return { far: Math.abs(sim.player.x - x), done: sim.store.data.tutorial, open: sim.menu.isOpen, task: task() }; });
  t.ok(r.far > 200 && r.done && !r.open, `A teleports ${r.far.toFixed(0)} m away and that ends the tutorial${r.done ? '' : ` (${steps.join(' | ')}; now ${r.task})`}`);
  r = await run(() => {
    hit(14); const look = sim.menu.tab, top = sim.store.data.look.top, skin = sim.store.data.look.skin; hit(15); hit(0); const dyed = sim.store.data.look.skin !== skin, kept = document.activeElement !== document.body && sim.menu.root.contains(document.activeElement);
    hit(5); const next = sim.menu.tab, names = []; for (let i = 0; i < 6; i++) { hit(13); names.push(at()); } const rain = sim.settings.weather; hit(1); const shut = !sim.menu.isOpen && sim.input.active;
    return { look, dyed, kept, next, names: new Set(names).size, shut, prompt: document.querySelector('.hintline')?.textContent };
  });
  t.ok(r.look === 'look' && r.dyed && r.kept, 'in Look the cross picks another skin tone and the place is kept');
  t.ok(r.next === 'settings' && r.names > 4 && r.shut, `the shoulder button turns to the settings, the cross walks down them (${r.names} stops), B closes`);
  t.ok(/BackMap/.test(r.prompt), `the hints name buttons (${r.prompt})`);
  // What is on the screen, chosen with the cross alone. The small copy beside it has buttons too, but only as a picture.
  r = await run(async () => {
    sim.menu.open('settings', 'screen'); await new Promise((r) => setTimeout(r, 400)); sim.advance(0.1); const to = (re) => { for (let i = 0; i < 30 && !re.test(document.activeElement.getAttribute('aria-label') ?? document.activeElement.textContent); i++) { hit(13); if (document.activeElement.closest('.preview')) copy++; } return re.test(document.activeElement.getAttribute('aria-label') ?? document.activeElement.textContent); }; let copy = 0; const o = {};
    hit(15); hit(13); o.size = to(/^Size/); const was = sim.settings.uiScale; hit(15); hit(15); o.grew = sim.settings.uiScale - was; o.clock = to(/^Clock/); hit(0); o.off = !sim.settings.showClock; hit(0); sim.settings.uiScale = 1; sim.game.applySettings(); hit(1); return { ...o, copy, shut: !sim.menu.isOpen };
  });
  t.ok(r.size && r.grew > 0.05 && r.clock && r.off && !r.copy && r.shut, `On screen: the cross reaches the size and changes it (by ${Math.round(r.grew * 100)}%), A takes the clock away, the copy is left out`);
  r = await run(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', key: 'w' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', key: 'w' })); navigator.getGamepads = () => []; sim.advance(0.1); return document.querySelector('.hintline').textContent; });
  t.ok(/MMap/.test(r), `back at the keyboard they name keys (${r})`);
  t.end(errs); await b.close();
})();
