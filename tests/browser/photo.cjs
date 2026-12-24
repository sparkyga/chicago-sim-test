// Photo mode: the world stands still, camera, hour and weather belong to whoever takes the picture, and afterwards everything is as it was.
// With mouse and keys, with a controller, and with fingers on a phone held both ways.
const { devices } = require('playwright'), fs = require('fs');
const { open, suite } = require('./lib.cjs');
const t = suite('photo'), all = [];
/** Width and height of a PNG file. */
const size = (f) => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20), b.length]; };
const helpers = () => {
  window.dial = (i, v) => { const e = document.querySelectorAll('.booth input')[i]; e.value = v; e.dispatchEvent(new Event('input')); sim.advance(0.05); };
  window.press = (name) => { const b = [...document.querySelectorAll('.booth button')].find((e) => e.title === name || e.textContent === name || e.textContent.startsWith(name)); b.click(); sim.advance(0.05); };
  window.hour = () => Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Chicago' }).format(sim.stage.conditions.time));
  window.shows = (q) => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; };
};

async function desk() {
  const { b, p, errs } = await open({ w: 1280, h: 720, settings: { viewRadius: 240 }, save: { xp: 1240, camera: { foot: 'third', wheels: 'third' } } }), run = (f, a) => p.evaluate(f, a);
  await run(helpers);
  let r = await run(async () => {
    await sim.teleport(2067, 655, -2.95); sim.store.data.camera.foot = 'third'; sim.garage.summon('bike'); sim.advance(0.6); hold(['KeyW'], 1.2);
    const P = sim.player, was = [P.x, P.z], q = sim.stage.conditions, v = Math.hypot(P.vx, P.vz); window.keep = { q, time: sim.settings.time, weather: sim.settings.weather };
    tap('KeyK'); keep.zoom = sim.booth.was.zoom; const old = [...document.querySelectorAll('.booth button')].find((e) => e.textContent === '1909'); hold(['KeyW'], 1); return { early: !!old && old.getClientRects().length > 0, on: sim.booth.on, v, moved: Math.hypot(P.x - was[0], P.z - was[1]), free: !document.pointerLockElement, panel: shows('.booth'), hud: ['.tl', '.mini', '.ride', '.prompt'].filter(shows) };
  });
  t.ok(!r.early, 'the look of 1909 is only there for whoever has delivered the postcards');
  t.ok(r.on && r.v > 3 && r.moved < r.v * 0.05 && r.free && r.panel && !r.hud.length, `K stops the world in the middle of a ride (${r.v.toFixed(1)} m/s, then ${r.moved.toFixed(2)} m), frees the mouse and clears the picture`);
  // Every way it can go: it stays near, and never gets into a wall or into the ground.
  r = await run(() => {
    const c = sim.stage.camera.position, P = sim.player, R = sim.game.rig; let far = 0, bad = 0, most = 0;
    for (const k of [['KeyW'], ['KeyD'], ['KeyE'], ['KeyS'], ['KeyA'], ['KeyQ'], ['KeyW', 'KeyD', 'KeyE'], ['KeyS', 'KeyA', 'KeyQ']]) for (let i = 0; i < 24; i++) { hold(k, 0.25); const d = Math.hypot(c.x - P.x, c.y - P.y - 1, c.z - P.z); far = Math.max(far, d); if (!R.clear(c.x, c.y, c.z)) bad++; most = Math.max(most, c.y - P.y); }
    return { far, bad, most, reach: sim.booth.reach };
  });
  t.ok(r.far <= r.reach + 0.05 && r.far > 4.5 && r.reach < 9 && !r.bad && r.most > 3, `the camera goes ${r.far.toFixed(1)} m from the figure at most, ${r.most.toFixed(1)} m up, and never into anything`);
  r = await run(() => { dial(0, 20.5); const h = hour(); press('Snow'); const snow = sim.stage.conditions.snow, cover = sim.stage.conditions.snowCover; dial(1, 30); const fov = sim.stage.camera.fov; press('You'); const you = sim.game.avatar.root.visible; press('You'); return { h, snow, cover, fov, you, back: sim.game.avatar.root.visible, set: [sim.settings.time, sim.settings.weather] }; });
  t.ok(r.h === 20 && r.snow > 0.5 && r.cover > 0.5 && Math.abs(r.fov - 30) < 1 && !r.you && r.back && r.set.join() === 'noon,clear', `hour, weather, field of view and figure change for the picture alone (${r.h} h, snow ${r.snow}, ${r.fov.toFixed(0)}°)`);
  // A real mouse and a real keyboard.
  const yaw = () => run(() => sim.booth.yaw); await p.mouse.move(700, 300); const y0 = await yaw(); await p.mouse.down(); await p.mouse.move(780, 300, { steps: 4 }); await run(() => sim.advance(0.05)); const y1 = await yaw(); await p.mouse.up(); await p.mouse.move(900, 300, { steps: 3 }); await run(() => sim.advance(0.05)); const y2 = await yaw(), locked = await run(() => !!document.pointerLockElement);
  t.ok(Math.abs(y1 - y0) > 0.03 && y2 === y1 && !locked, `the mouse looks around only while its button is held (${(y1 - y0).toFixed(3)})`);
  await p.mouse.wheel(0, 400); await p.waitForTimeout(60); r = await run(() => { sim.advance(0.05); return sim.stage.camera.fov; }); t.ok(r > 33, `the wheel changes the field of view (${r.toFixed(0)}°)`);
  r = await run(() => { document.querySelector('.booth input').focus(); return [sim.stage.camera.position.y, document.querySelector('.booth input').value]; }); await p.keyboard.press('ArrowRight'); await p.keyboard.down('Space'); await run(() => sim.advance(0.4)); await p.keyboard.up('Space');
  r.push(...(await run(() => [sim.stage.camera.position.y, document.querySelector('.booth input').value]))); await run(() => document.activeElement.blur());
  t.ok(Number(r[3]) === Number(r[1]) + 0.25 && Math.abs(r[2] - r[0]) < 1e-6, `an arrow key moves the slider that has the focus, and Space leaves the camera alone then (${r[1]} to ${r[3]})`);
  // The picture, with and without its edge.
  let [dl] = await Promise.all([p.waitForEvent('download'), run(() => tap('KeyK'))]); const a = size(await dl.path()), name = dl.suggestedFilename();
  await p.waitForFunction(() => !sim.booth.busy); const proof = await run(() => [document.querySelector('.proof')?.naturalWidth, document.querySelector('.shot p').textContent]);
  await run(() => press('Frame')); [dl] = await Promise.all([p.waitForEvent('download'), p.click('.booth .go')]); const c = size(await dl.path()); await p.waitForFunction(() => !sim.booth.busy);
  t.ok(/^chicago-20\d\d-\d\d-\d\d-\d{6}\.png$/.test(name) && a[2] > 200000 && a[0] > c[0] && a[1] > c[1] && c[0] === 2560 && c[1] === 1440 && proof[0] === a[0] && proof[1] === 'Picture saved' && (await run(() => innerWidth)) === 1280, `K saves ${name}: ${a[0]} by ${a[1]} with its edge, ${c[0]} by ${c[1]} without`);
  await run(() => { press('Frame'); }); await p.keyboard.press('Escape');
  r = await run(() => { const o = { on: sim.booth.on, menu: sim.menu.isOpen, same: sim.stage.conditions === keep.q, zoom: Math.abs(sim.stage.zoom - keep.zoom) < 0.01, you: sim.game.avatar.root.visible }; hold(['KeyW'], 0.6); return { ...o, hud: ['.tl', '.mini', '.ride'].every(shows), rides: Math.hypot(sim.player.vx, sim.player.vz) > 2, frame: JSON.parse(localStorage.getItem('chicago-sim.settings')).photoFrame }; });
  t.ok(!r.on && !r.menu && r.same && r.zoom && r.you && r.hud && r.rides && r.frame === true, `Escape goes back to the street: same light, same lens, and the ride goes on${Object.values(r).join() === 'false,false,true,true,true,true,true,true' ? '' : ` (${JSON.stringify(r)})`}`);
  // In first person the view does not jump, and the figure can still be had.
  r = await run(() => { sim.garage.forget(); sim.store.data.camera.foot = 'first'; sim.advance(0.4); const c = sim.stage.camera.position, was = c.clone(); tap('KeyK'); sim.advance(0.1); const same = c.distanceTo(was), hid = !sim.game.avatar.root.visible; press('You'); const step = c.distanceTo(was), you = sim.game.avatar.root.visible; tap('Backspace'); sim.advance(0.1); return { same, hid, step, you, on: sim.booth.on }; });
  t.ok(r.same < 0.02 && r.hid && r.step > 0.5 && r.you && !r.on, `from one's own eyes it starts where one looks, and steps back ${r.step.toFixed(1)} m when the figure is wanted`);
  // What the pause must not do: undo a game, or let a message about XP fall out of it.
  r = await run(() => { sim.game.tutorial.stop(false); sim.menu.open('help'); [...document.querySelectorAll('.help button')].find((e) => e.textContent === 'Take a picture').click(); return sim.menu.isOpen; }); await p.waitForFunction(() => sim.booth.asked, null, { timeout: 10000 }).catch(() => {}); // the button waits a moment, and on a busy machine a moment is long
  t.ok(!r && (await run(() => { sim.advance(0.1); const on = sim.booth.on; sim.booth.close(); return on; })), 'the page with the controls has a button for it');
  all.push(...errs); await b.close();
}

async function pad() {
  const { b, p, errs } = await open({ w: 1280, h: 720, settings: { viewRadius: 200, renderScale: 0.5 }, save: { xp: 90, camera: { foot: 'third' } }, before: (_c, p) => p.addInitScript(() => {
    const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] }; navigator.getGamepads = () => [G];
    window.pad = (i, v = 1) => { B[i].pressed = v > 0.4; B[i].value = v; }; window.hit = (i) => { pad(i); sim.advance(1 / 30, 1 / 60); pad(i, 0); sim.advance(1 / 30, 1 / 60); }; window.stick = (i, x, y, s) => { G.axes[i] = x; G.axes[i + 1] = y; sim.advance(s); G.axes[i] = G.axes[i + 1] = 0; sim.advance(1 / 60); };
  }) }), run = (f, a) => p.evaluate(f, a);
  await run(helpers);
  const r = await run(async () => {
    await sim.teleport(2067, 655, -2.95); sim.store.data.camera.foot = 'third'; sim.advance(0.5); sim.game.photo(); sim.advance(0.1); const c = sim.stage.camera.position, o = {}, from = c.clone(), at = () => document.activeElement.getAttribute('aria-label') || document.activeElement.title || document.activeElement.textContent;
    o.first = at(); stick(0, 1, 0, 0.8); o.side = c.distanceTo(from); const y = c.y; pad(7); sim.advance(0.6); pad(7, 0); o.up = c.y - y; const w = sim.booth.yaw; stick(2, 0.8, 0, 0.4); o.turn = Math.abs(sim.booth.yaw - w);
    for (let i = 0; i < 14 && at() !== 'Hour'; i++) hit(14); o.at = at(); const h = hour(); for (let i = 0; i < 4; i++) hit(12); o.later = (hour() - h + 24) % 24; pad(12); sim.advance(1.2); pad(12, 0); sim.advance(0.1); o.held = (hour() - h + 24) % 24; o.keys = document.querySelector('.boothkeys').textContent; return o;
  });
  t.ok(/Take the picture/.test(r.first) && r.side > 0.8 && r.up > 0.3 && r.turn > 0.1, `controller: the sticks move ${r.side.toFixed(1)} m and turn the camera, a trigger lifts it, and the shutter is ready`);
  t.ok(r.at === 'Hour' && r.later === 1 && r.held >= 4 && /Right stick/.test(r.keys), `the cross reaches the hour and moves it on, faster when held (${r.later} h, then ${r.held} h)`);
  await run(() => { for (let i = 0; i < 12 && !/Take/.test(document.activeElement.textContent); i++) hit(15); });
  const [dl] = await Promise.all([p.waitForEvent('download'), run(() => hit(0))]); await p.waitForFunction(() => !sim.booth.busy);
  t.ok(size(await dl.path())[2] > 100000 && (await run(() => { hit(1); return !sim.booth.on && !sim.menu.isOpen; })), 'A takes the picture, B goes back');
  all.push(...errs); await b.close();
}

async function phone() {
  for (const [side, name] of [['upright', 'iPhone 14 Pro'], ['on its side', 'iPhone 14 Pro landscape']]) {
    const { defaultBrowserType, ...device } = devices[name], { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 200, renderScale: 0.6, shadows: false }, save: { xp: 90, camera: { foot: 'third' } } }), run = (f, a) => p.evaluate(f, a), cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: side === 'upright' ? { top: 59, bottom: 34, left: 0, right: 0 } : { top: 0, bottom: 21, left: 59, right: 59 } }); await run(helpers);
    const touch = async (x, y, x1 = x, y1 = y, s = 0) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 1, x, y }] }); if (x1 !== x || y1 !== y) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ id: 1, x: x1, y: y1 }] }); if (s) await run((s) => sim.advance(s), s); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(80); }; // the click follows the touch
    const on = (sel, tx) => run(([s, tx]) => { const e = [...document.querySelectorAll(s)].find((q) => q.offsetParent && (!tx || q.textContent.trim() === tx)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [sel, tx]);
    await run(async () => { await sim.teleport(2067, 655, -2.95); sim.store.data.camera.foot = 'third'; sim.advance(0.4); sim.menu.open('help'); [...document.querySelectorAll('.help button')].find((e) => e.textContent === 'Take a picture').scrollIntoView({ block: 'center' }); }); await touch(...(await on('.help button', 'Take a picture'))); await p.waitForTimeout(200);
    let r = await run(() => { sim.advance(0.1); const R = (q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => e.getBoundingClientRect()), l = [...R('.booth'), ...R('.stick'), ...R('.pads button')], bad = []; l.forEach((a, i) => { if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) bad.push(`${i} sticks out`); l.forEach((c, j) => { if (j > i && a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) bad.push(`${i} on ${j}`); }); }); return { on: sim.booth.on, bad, round: [...document.querySelectorAll('.pads button')].map((e) => e.textContent), small: R('.booth button').filter((e) => e.width < 40 || e.height < 40).length }; });
    t.ok(r.on && !r.bad.length && !r.small && r.round.join() === 'Picture,Up,Down', `${side}: from the menu, with round buttons ${r.round.join(', ')}, nothing on top of anything${r.bad.length ? ` (${r.bad})` : ''}`);
    const c0 = await run(() => sim.stage.camera.position.toArray()), W = p.viewportSize().width, HH = p.viewportSize().height;
    await touch(W * 0.2, HH * 0.8, W * 0.2 + 50, HH * 0.8, 0.7); await touch(W * 0.6, HH * 0.62, W * 0.6 + 60, HH * 0.62); await run(() => sim.advance(0.05)); await touch(...(await on('.skies button[title=Storm]')));
    r = await run((c0) => { const c = sim.stage.camera.position; return { far: Math.hypot(c.x - c0[0], c.z - c0[2]), rain: sim.stage.conditions.rain, on: document.querySelector('.skies .on')?.title }; }, c0);
    const [dl] = await Promise.all([p.waitForEvent('download'), (async () => { await touch(...(await on('.pads button', 'Picture'))); await run(() => sim.advance(0.05)); })()]); const q = size(await dl.path()); await p.waitForFunction(() => !sim.booth.busy);
    await touch(...(await on('.booth button', 'DoneEsc'))); await p.waitForTimeout(60);
    const end = await run(() => { sim.advance(0.1); return [!sim.booth.on, shows('.topkeys'), [...document.querySelectorAll('.pads button')].some((e) => e.textContent === 'Jump')]; });
    t.ok(r.far > 0.5 && r.rain === 1 && q[2] > 60000 && end.every(Boolean), `${side}: a thumb moves the camera ${r.far.toFixed(1)} m, a storm comes up, the shutter saves ${q[0]} by ${q[1]}, Done goes back (${[r.on, r.rain, q[2], ...end]})`);
    all.push(...errs); await b.close();
  }
}
const only = process.argv[2], parts = { desk, pad, phone };
(async () => { await Promise.all((only ? [only] : ['desk', 'phone']).map((k) => parts[k]())); if (!only) await pad(); t.end(all); })();
