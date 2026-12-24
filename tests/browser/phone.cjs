// The phone version, with real touch events on an emulated iPhone: upright, then on its side.
const { open, suite } = require('./lib.cjs'); // before Playwright: it says where the browser is
const { devices } = require('playwright');

(async () => {
  const t = suite('phone'), all = [];
  for (const [side, name] of [['upright', 'iPhone 14 Pro'], ['sideways', 'iPhone 14 Pro landscape']]) {
    const { defaultBrowserType, ...device } = devices[name];
    const { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, start: false, settings: { viewRadius: 320, renderScale: 0.6, shadows: false }, save: { xp: 90 } });
    const cdp = await ctx.newCDPSession(p), W = p.viewportSize().width, H = p.viewportSize().height, on = new Map();
    const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...on.entries()].map(([id, [x, y]]) => ({ id, x, y })) });
    const down = async (id, x, y) => { on.set(id, [x, y]); await send('touchStart'); }, move = async (id, x, y) => { on.set(id, [x, y]); await send('touchMove'); }, up = async (id) => { on.delete(id); await send('touchEnd'); };
    const at = (sel, text) => p.evaluate(([s, tx]) => { const e = [...document.querySelectorAll(s)].find((q) => q.offsetParent !== null && (!tx || q.textContent.trim() === tx)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [sel, text]);
    const tap = async (sel, text) => { const q = await at(sel, text); if (!q) return false; await down(9, ...q); await up(9); await p.waitForTimeout(80); return true; }; // the click follows the touch
    const run = (f, a) => p.evaluate(f, a), adv = (s) => run((s) => sim.advance(s), s);
    /** Buttons that can be pressed now must be big enough, on screen and clear of each other. */
    const layout = (what) => run((what) => {
      const seen = (e) => { for (let q = e; q; q = q.parentElement) { const s = getComputedStyle(q); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) return false; } return true; };
      const L = [...document.querySelectorAll('.touch button, .hud .prompt, .answers button, .ring button, .tabs button, .sections button, .live, .start .go, .spot .go')].filter((e) => e.offsetParent !== null && seen(e)).map((e) => ({ n: e.textContent.trim().slice(0, 16) || e.getAttribute('aria-label'), r: e.getBoundingClientRect(), tab: !!e.closest('.tabrow, .sections'), round: !!e.closest('.ring'), live: e.classList.contains('live') })), bad = [];
      for (const a of L) {
        if (!a.live && (a.r.width < 40 || a.r.height < 40)) bad.push(`${a.n} is ${Math.round(a.r.width)}x${Math.round(a.r.height)}`);
        if (!a.tab && (a.r.left < 0 || a.r.top < 0 || a.r.right > innerWidth + 0.5 || a.r.bottom > innerHeight + 0.5)) bad.push(`${a.n} is off screen`);
        for (const c of L) if (a !== c && a.n < c.n && !a.tab && !c.tab && !(a.round && c.round && Math.hypot(a.r.x - c.r.x, a.r.y - c.r.y) >= a.r.width) && a.r.left < c.r.right - 1 && c.r.left < a.r.right - 1 && a.r.top < c.r.bottom - 1 && c.r.top < a.r.bottom - 1) bad.push(`${a.n} overlaps ${c.n}`);
      }
      if (document.documentElement.scrollWidth > innerWidth) bad.push('page scrolls sideways');
      return bad.length ? `${what}: ${bad.join(', ')}` : '';
    }, what);
    const probs = [];
    const look = async (what) => { const q = await layout(what); if (q) probs.push(q); };

    await look('start');
    await tap('.go');
    let r = await run(() => { sim.advance(0.4); sim.store.data.xp = 400; /* only now, or it would not be a first visit */ return { active: sim.input.active, touch: document.body.classList.contains('is-touch'), task: document.querySelector('.ttext').textContent, kbd: [...document.querySelectorAll('.hud kbd')].some((e) => e.offsetParent) }; });
    t.ok(r.active && r.touch && /Drag/.test(r.task) && !r.kbd, `${side}: a tap starts it, with touch wording and no key names ("${r.task}")`);
    await look('tutorial');
    await tap('.pips small'); await adv(0.2);
    await run(() => { sim.hud.tick(9); sim.hud.tick(9); });
    t.ok(await run(() => !sim.game.tutorial.running), `${side}: the tutorial can be skipped`);
    // "Starboard" was missing at the wheel of the beach house: phones hid every word of nine letters.
    r = await run(() => { sim.game.onKeys([{ code: 'KeyA', name: 'A', label: 'Port' }, { code: 'KeyD', name: 'D', label: 'Starboard' }], ''); return [...document.querySelectorAll('.pads button')].map((e) => [e.textContent, e.getBoundingClientRect().width, e.scrollWidth <= e.clientWidth + 1]); });
    t.ok(r.length === 2 && r.every(([, w, fits]) => w > 40 && fits), `${side}: a round button with a long word shows, and the word fits (${r.map(([n, w]) => `${n} ${w.toFixed(0)}`).join(', ')})`);
    // Left is on the left, however the rows break.
    r = await run(() => ['Space KeyA KeyD KeyE KeyV', 'Space KeyA KeyD KeyE', 'KeyA KeyD', 'Space KeyE KeyA KeyD', 'KeyD KeyA KeyE', 'Space KeyW KeyA KeyD KeyS'].filter((l) => { sim.game.onKeys(l.split(' ').map((code) => ({ code, name: code, label: { KeyA: 'Left', KeyD: 'Right' }[code] ?? 'Other' })), ''); const at = (t) => [...document.querySelectorAll('.pads button')].find((e) => e.textContent === t).getBoundingClientRect(), a = at('Left'), d = at('Right'); return a.x >= d.x; }));
    t.ok(!r.length, `${side}: the left button is left of the right one ${r.join('; ')}`);

    // Two thumbs at once: walk and look.
    const sx = 86, sy = H - 92;
    let a = await run(() => [sim.player.x, sim.player.z, sim.player.yaw]);
    await down(1, sx, sy); await move(1, sx, sy - 56); await adv(1);
    await down(2, W * 0.75, H * 0.45); for (let i = 1; i <= 6; i++) await move(2, W * 0.75 - i * 12, H * 0.45);
    await adv(1);
    let c = await run(() => [sim.player.x, sim.player.z, sim.player.yaw]);
    const ring = await run(() => { const q = document.querySelector('.stick').getBoundingClientRect(); return [q.width, q.height, q.x + q.width / 2, q.y + q.height / 2]; });
    t.ok(ring[0] === 116 && ring[1] === 116 && Math.hypot(ring[2] - sx, ring[3] - sy) < 2, `${side}: the ring stands round the thumb (${ring.map((q) => Math.round(q))})`);
    t.ok(Math.hypot(c[0] - a[0], c[1] - a[1]) > 5 && Math.abs(c[2] - a[2]) > 0.25, `${side}: left thumb walks (${Math.hypot(c[0] - a[0], c[1] - a[1]).toFixed(1)} m) while the right one turns (${(c[2] - a[2]).toFixed(2)} rad)`);
    await up(2); await up(1); await adv(0.6);
    t.ok(await run(() => Math.hypot(sim.player.vx, sim.player.vz) < 0.1), `${side}: lifting the thumb stops`);
    await look('walking');

    await tap('.pads button', 'Run');
    await down(1, sx, sy); await move(1, sx, sy - 56); await adv(1.2);
    const fast = await run(() => Math.hypot(sim.player.vx, sim.player.vz));
    await up(1); await tap('.pads button', 'Run'); await adv(0.5);
    t.ok(fast > 7, `${side}: Run makes it ${fast.toFixed(1)} m/s`);
    const y0 = await run(() => sim.player.y), j = await at('.pads button', 'Jump');
    await down(3, ...j); await adv(0.25); const y1 = await run(() => sim.player.y); await up(3); await adv(1.2);
    t.ok(y1 - y0 > 0.5, `${side}: Jump jumps`);

    // Bike from the pictures, ride, get off, get on again through the box in the middle.
    await tap('.topkeys button', 'Rides'); await look('garage');
    await tap('.veh'); await adv(0.3);
    await down(1, sx, sy); await move(1, sx + 14, sy - 54); await adv(2);
    r = await run(() => ({ id: sim.garage.def?.id, v: sim.garage.current?.speed, keys: [...document.querySelectorAll('.pads button')].map((e) => e.textContent).join(' ') }));
    await look('riding');
    await up(1);
    t.ok(r.id === 'bike' && r.v > 3 && /Get off/.test(r.keys) && /Bell/.test(r.keys), `${side}: rides a bike picked under Rides at ${r.v?.toFixed(1)} m/s (${r.keys})`);
    // Words over the rider's back hid where one was going.
    const hid = await run(() => {
      for (let i = 0; i < 40; i++) sim.hud.tick(1);
      const over = () => [...document.querySelectorAll('.note:not(.out), .task:not([hidden])')].map((e) => [e.className, e.getBoundingClientRect()]).filter(([, b]) => b.left < innerWidth / 2 && b.right > innerWidth / 2 && b.top < innerHeight * 0.62 && b.bottom > innerHeight * 0.45).map(([c, b]) => `${c} ${Math.round(b.top)} to ${Math.round(b.bottom)} of ${innerHeight}`), out = [];
      sim.hud.waiting.length = 0; document.querySelector('.notes').replaceChildren();
      sim.hud.setTask({ text: 'Open the map. Tap any spot to drop a pin, then teleport to it.', keys: [], i: 6, n: 7, p: 0 }); sim.hud.tick(0.1); out.push(...over()); sim.hud.setTask(null);
      sim.hud.say('Unlocked: E-scooter. It is under Rides.'); out.push(...over());
      sim.hud.setTask(null); document.querySelector('.notes').replaceChildren(); return out;
    });
    t.ok(!hid.length, `${side}: messages stay off the rider${hid.length ? ` (${hid.join(', ')})` : ''}`);
    await run(() => { sim.garage.current.speed = 0; }); await tap('.pads button', 'Get off'); await adv(0.8);
    const off = await run(() => !sim.garage.riding && document.querySelector('.prompt').textContent);
    await look('prompt'); await tap('.prompt'); await adv(0.3);
    t.ok(/Ride the bike/.test(off) && (await run(() => sim.garage.riding)), `${side}: Get off, then the box in the middle gets back on`);

    // Jetpack: hold Up with one thumb, steer with the other.
    await run(() => { sim.garage.leave(true); sim.advance(0.5); }); await tap('.topkeys button', 'Rides');
    await run(() => { document.querySelectorAll('.veh')[1].scrollIntoView(); }); await p.waitForTimeout(60);
    { const q = await run(() => { const r = document.querySelectorAll('.veh')[1].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await down(9, ...q); await up(9); await p.waitForTimeout(30); }
    await adv(0.3);
    const g0 = await run(() => sim.player.y), u = await at('.pads button', 'Up');
    await down(3, ...u); await down(1, sx, sy); await move(1, sx, sy - 56); await adv(2.5);
    r = await run((g0) => ({ up: sim.player.y - g0, v: Math.hypot(sim.player.vx, sim.player.vz) }), g0);
    await look('flying');
    await up(3); await up(1);
    t.ok(r.up > 8 && r.v > 5, `${side}: flies: ${r.up.toFixed(0)} m up at ${r.v.toFixed(0)} m/s with both thumbs`);
    { const d = await at('.pads button', 'Down'); await down(3, ...d); await adv(9); await up(3); }
    await run(() => { sim.garage.leave(true); sim.advance(0.3); });

    // Map: tap, pinch, teleport.
    await tap('.topkeys button', 'Map'); await p.waitForTimeout(80); await look('map');
    const s0 = await run(() => sim.menu.map.s);
    await down(1, W / 2 - 30, H / 2 + 20); await down(2, W / 2 + 30, H / 2 + 20); for (let i = 1; i <= 5; i++) { await move(1, W / 2 - 30 - i * 10, H / 2 + 20); await move(2, W / 2 + 30 + i * 10, H / 2 + 20); } await up(2); await up(1);
    const s1 = await run(() => sim.menu.map.s);
    await down(1, W / 2, H * 0.42); await up(1); await p.waitForTimeout(60);
    const pin = await run(() => sim.menu.map.sel && { x: sim.menu.map.sel.x, z: sim.menu.map.sel.z, card: !document.querySelector('.spot').hidden });
    t.ok(s1 > s0 * 1.5 && pin?.card, `${side}: two fingers zoom the map ${(s1 / s0).toFixed(1)} times, a tap drops a pin`);
    await tap('.spot .go');
    await run(async () => { const t0 = performance.now(); do { sim.advance(1 / 30); await new Promise((r) => setTimeout(r, 10)); } while (!sim.game.settled && performance.now() - t0 < 15000); });
    const d = await run((q) => Math.hypot(sim.player.x - q.x, sim.player.z - q.z), pin);
    t.ok(d < 61, `${side}: Teleport here lands ${d.toFixed(0)} m from the pin`);

    // A question, a gesture and every menu page.
    await run(() => { window.got = -1; sim.game.ask('Cook', 'What do you want on it?', ['Everything', 'Just mustard', 'Ketchup']).then((i) => { window.got = i; }); sim.advance(0.3); });
    await p.waitForTimeout(260); await look('question'); await tap('.answers button', '2Just mustard'); await adv(0.05); await p.waitForTimeout(20);
    t.ok((await run(() => window.got)) === 1, `${side}: a tap answers a question`);
    // The tap that opens a question must not answer it: the box is gone before the finger is.
    await run(() => { window.got = -1; window.order = true; sim.game.each.push(() => { if (window.order) sim.game.prompts.offer({ label: 'Order', dist: 0, act: () => { window.order = false; sim.game.ask('Cook', 'What?', ['Dog', 'Fries', 'Lemonade']).then((i) => { window.got = i; }); } }); }); sim.advance(0.1); });
    { const q = await at('.prompt'); await down(4, ...q); await adv(0.1); const seen = await run(() => !document.querySelector('.ask').hidden); await up(4); await p.waitForTimeout(120); await adv(0.1); t.ok(seen && (await run(() => !document.querySelector('.ask').hidden && window.got === -1)), `${side}: the tap that opens a question does not answer it`); }
    await tap('.answers button', '3Lemonade'); await adv(0.05); await p.waitForTimeout(20);
    t.ok((await run(() => window.got)) === 2, `${side}: the next tap does`);

    // A second finger can open the map while the first one walks. Run survives a menu.
    await tap('.pads button', 'Run');
    await down(1, sx, sy); await move(1, sx, sy - 56); await adv(0.5); { const q = await at('.topkeys button', 'Map'); await run(([x, y]) => { const b = document.elementFromPoint(x, y); for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { pointerId: 77, pointerType: 'touch', isPrimary: false, bubbles: true, clientX: x, clientY: y })); }, q); } // the test tool cannot lift one of two fingers
    const opened = await run(() => sim.menu.isOpen && sim.menu.tab === 'map'); await up(1); await tap('.tabs .back'); await adv(0.1);
    await down(1, sx, sy); await move(1, sx, sy - 56); await adv(1.2); const again = await run(() => Math.hypot(sim.player.vx, sim.player.vz)); await up(1);
    t.ok(opened && again > 7, `${side}: a second finger opens the map while walking, and Run still runs afterwards (${again.toFixed(1)} m/s)`);
    await tap('.pads button', 'Run'); await adv(0.4);
    const wideNow = () => run(() => document.querySelector('.corner .live').classList.contains('open'));
    await tap('.corner .live'); await p.waitForTimeout(40); await look('clock card'); if (!(await wideNow())) await tap('.corner .live'); /* on a busy machine it has closed by itself by now */ await tap('.corner .live');
    t.ok(await run(() => !document.querySelector('.corner .live').classList.contains('open')), `${side}: the clock card opens and closes`);
    await tap('.corner .live'); const wide = await wideNow(), v = p.viewportSize(); await p.touchscreen.tap(v.width / 2, v.height / 2);
    t.ok(wide && (await run(() => !document.querySelector('.corner .live').classList.contains('open'))), `${side}: a tap anywhere else closes the clock card`);

    await tap('.mini'); const large = await run(() => sim.menu.isOpen && sim.menu.tab); await run(() => sim.menu.close());
    t.ok(large === 'map', `${side}: a tap on the small map opens the large one`);

    // What N does on a keyboard.
    // The open card is in view even when a message and the tutorial want the same corner.
    await run(() => { sim.hud.say('Unlocked: E-scooter. It is under Rides.'); sim.hud.setTask({ text: 'Open the map. Tap any spot to drop a pin, then teleport to it.', keys: [], i: 6, n: 7, p: 0 }); }); if (!(await wideNow())) await tap('.corner .live'); await adv(0.1); await p.waitForTimeout(300);
    t.ok(await run(() => getComputedStyle(document.querySelector('.daylit')).visibility === 'visible'), `${side}: nothing pushes the open clock card away`); await run(() => { sim.hud.setTask(null); document.querySelector('.notes').replaceChildren(); });
    if (!(await wideNow())) await tap('.corner .live'); const was = await run(() => sim.settings.time); await tap('.daylit'); const lit = await run(() => sim.settings.time); if (!(await wideNow())) await tap('.corner .live'); await tap('.daylit'); const back = await run(() => sim.settings.time);
    t.ok(lit !== was && back !== lit && [lit, back].includes('live'), `${side}: the card of the clock has daylight (${was}, ${lit}, ${back})`); await run((q) => { sim.settings.time = q; document.querySelector('.corner .live').classList.remove('open'); }, was);

    // A long place name, a message and a task at the same time: they must not run into each other.
    const clash = await run(() => {
      for (let i = 0; i < 40; i++) sim.hud.tick(1);
      sim.hud.announce('North Avenue Beach', 'The beach house is shaped like a lake steamer.', '+100 XP'); sim.hud.tick(0.1);
      sim.hud.say('Unlocked: E-scooter. It is under Rides.'); sim.hud.setTask({ text: 'Tap Rides and pick the bike', keys: [], i: 1, n: 7, p: 0 });
      const box = (e) => e.getBoundingClientRect(), lines = [...document.querySelector('.arrive').children].map(box), out = [];
      for (const q of document.querySelectorAll('.note:not(.out), .task, .topkeys button, .corner > *, .pads button')) { const b = box(q); if (b.width && getComputedStyle(q).visibility !== 'hidden' && lines.some((a) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1)) out.push(q.className || q.textContent); }
      sim.hud.setTask(null); document.querySelector('.notes').replaceChildren(); for (let i = 0; i < 8; i++) sim.hud.tick(1);
      return { out, in: lines.every((a) => a.top >= 0 && a.left >= 0 && a.right <= innerWidth) };
    });
    t.ok(clash.in && !clash.out.length, `${side}: a place title keeps clear of messages and buttons${clash.out.length ? ` (hits ${clash.out.join(', ')})` : ''}`);

    await run(() => { sim.garage.forget(); sim.advance(0.2); });
    await tap('.topkeys button', 'Wave'); await adv(0.05); await p.waitForTimeout(200); await look('gestures'); await tap('.ring button'); await adv(0.3);
    t.ok((await run(() => sim.game.emote?.e.id)) === 'wave', `${side}: the wheel makes a gesture`);
    for (const tab of ['Map', 'Garage', 'Journal', 'Look', 'Settings', 'Controls']) { await run((n) => { [...document.querySelectorAll('.tabs button')].find((b) => b.textContent.startsWith(n)).click(); sim.advance(0.1); }, tab); await p.waitForTimeout(40); await look(tab); const wide = await run(() => { const q = [...document.querySelectorAll('.pane')].find((e) => !e.hidden); return q.scrollWidth - q.clientWidth; }); if (wide > 1) probs.push(`${tab} is ${wide} px too wide`); }
    await tap('.tabs .back'); await adv(0.1);
    t.ok(await run(() => !sim.menu.isOpen && sim.input.active), `${side}: Close goes back to the street`);
    t.ok(!probs.length, `${side}: buttons are big enough, on screen and apart${probs.length ? `:\n     ${probs.join('\n     ')}` : ''}`);

    // Turning the phone.
    await p.setViewportSize({ width: H, height: W }); await p.waitForTimeout(80); await adv(0.1);
    r = await run(() => { const c = sim.stage.renderer.domElement.getBoundingClientRect(); return [c.width === innerWidth, c.height === innerHeight, Math.abs(sim.stage.camera.aspect - innerWidth / innerHeight) < 0.01]; });
    t.ok(r.every(Boolean), `${side}: turning the phone refits the picture`);
    all.push(...errs);
    await b.close();
  }
  t.end(all);
})();
