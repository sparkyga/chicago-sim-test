// The big map as a player uses it: address under the mouse, a card with the way there, pins with names and colors, ruler, what the maps show, the list of last places.
// With mouse and keys, with a controller, with fingers. And in every window nothing on it lies on anything else.
const { devices } = require('playwright');
const { open, suite } = require('./lib.cjs');
const t = suite('map'), all = [];
const SAVE = { xp: 640, places: ['wrigley'], camera: { foot: 'third' } };
const helpers = () => {
  window.nap = (ms) => new Promise((r) => setTimeout(r, ms));
  /** The game goes on while the map is open; wait until no way is being looked for. */
  window.settle = async (n = 200) => { for (let i = 0; i < n; i++) { sim.advance(1 / 30, 1 / 30); await nap(3); if (i > 6 && !sim.game.finder.router.busy) break; } await nap(40); };
  window.card = () => { const e = document.querySelector('.spot:not(.rule)'); return e.hidden ? null : { title: (e.querySelector('h3').hidden ? e.querySelector('.pinname').value : e.querySelector('h3').textContent), tell: [...e.querySelectorAll('.tell > *')].map((q) => q.textContent), addr: e.querySelector('.addr').textContent, buttons: [...e.querySelectorAll('button')].filter((q) => q.getClientRects().length && q.textContent.length > 1).map((q) => q.textContent), due: [...e.querySelectorAll('.due li')].map((q) => q.textContent) }; };
  window.clash = () => {
    const L = [...document.querySelectorAll('.mapview :is(.find input, .hits, .zoom button, .spot, .shows, .legend, .osm, .here)')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => [e.className || e.tagName, e.getBoundingClientRect(), e]), out = [], top = document.querySelector('.tabs').getBoundingClientRect().bottom;
    for (const [n, r] of L) if (r.left < -1 || r.right > innerWidth + 1 || r.top < top - 1 || r.bottom > innerHeight + 1) out.push(`${n} sticks out`);
    L.forEach(([a, A, x], i) => L.slice(i + 1).forEach(([c, B, y]) => { if (x.contains(y) || y.contains(x)) return; const w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (w > 1 && h > 1) out.push(`${a} on ${c} (${Math.round(w)}x${Math.round(h)})`); }));
    return out;
  };
  window.pic = () => { const o = sim.menu.map.top, q = document.createElement('canvas'); q.width = o.width; q.height = o.height; const c = q.getContext('2d', { willReadFrequently: true }); c.drawImage(o, 0, 0); const d = c.getImageData(0, 0, q.width, q.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; };
};

async function desk() {
  const { b, p, errs } = await open({ w: 1280, h: 720, settings: { viewRadius: 200 }, save: SAVE }), run = (f, a) => p.evaluate(f, a); await run(helpers);
  const off = await run(async () => { await sim.teleport(-459, -3018, 0.3); sim.advance(0.3); sim.menu.open('map'); const m = sim.menu.map, a = m.world(820, 360); m.draw(); const c = m.world(820, 360); await settle(); return Math.hypot(a[0] - c[0], a[1] - c[1]); });
  t.ok(off < 1, `a finger that is quicker than the first picture of the map points to the same place (${off.toFixed(0)} m off)`);
  // Under the mouse, and a click somewhere.
  await p.mouse.move(820, 420); let r = await run(() => { const m = sim.menu.map, [x, z] = m.world(820, 420 - m.el.getBoundingClientRect().top); return { here: document.querySelector('.here').textContent, want: sim.game.finder.grid(x, z), shown: !document.querySelector('.here').hidden }; });
  t.ok(r.shown && r.here === r.want && /^\d+ N, \d+ W$/.test(r.here), `the address under the mouse: ${r.here}`);
  await p.mouse.click(820, 520); await run(() => settle()); r = await run(() => ({ c: card(), way: Array.isArray(sim.menu.map.way) ? sim.menu.map.way.length : sim.menu.map.way, here: document.querySelector('.here').hidden }));
  t.ok(r.c && /^\d+ blocks? /.test(r.c.tell[0]) && /on foot, .* by bike/.test(r.c.tell[1]) && r.c.buttons.join() === 'Teleport here,Set waypoint,Save this pin,Copy this spot' && r.way > 1 && r.here, `a click opens a card: ${r.c.title}, ${r.c.tell.join(', ')}, ${r.c.addr}, and the way there is drawn`);
  await p.click('.spot >> text=Set waypoint'); await run(() => settle()); r = await run(() => ({ w: !!sim.game.waypoint, line: sim.game.finder.line()?.length, c: card() })); t.ok(r.w && r.line > 1 && r.c.buttons.includes('Clear waypoint'), `it becomes the waypoint, with a route of ${r.line} points`);
  // A pin with a name of one's own.
  await p.click('.spot >> text=Save this pin'); await p.keyboard.type('Tacos at last'); await p.keyboard.press('Enter'); await p.click('.tints button >> nth=2');
  r = await run(() => ({ c: card(), pin: Object.values(sim.store.data.pins), open: sim.menu.isOpen, field: document.querySelector('.pinname').getBoundingClientRect().width > 200 })); t.ok(r.open && r.pin.length === 1 && r.pin[0].label === 'Tacos at last' && r.pin[0].color === '#00693e' && r.c.title === 'Tacos at last' && r.field && r.c.buttons.includes('Remove this pin'), `saved, named and colored (${r.pin[0]?.label}, ${r.pin[0]?.color})`);
  // Escape puts the ruler away and leaves the map open. With a card it goes back to the street, since that is what one wants after setting a waypoint.
  await p.click('.spot .x'); await p.click('.zoom button[title="Measure a distance"]'); await p.mouse.click(700, 300); await p.mouse.click(900, 300); r = await run(() => document.querySelector('.rule').textContent); await p.keyboard.press('Escape'); const e2 = await run(() => [document.querySelector('.rule').hidden, sim.menu.isOpen]);
  t.ok(/^[\d.]+ (mi|ft)[\d.]+ blocks? in a straight line\. .* on foot, .* by bike/.test(r) && e2[0] && e2[1], `the ruler measures (${r.slice(0, 66)}), Escape puts it away and the map stays`);
  // The list of what one may want to go back to.
  await run(() => { sim.game.finder.went({ x: 2098, z: 664, label: 'North Avenue Beach', place: 'northbeach' }); }); await p.click('.mine'); r = await run(() => [...document.querySelectorAll('.hits li')].map((e) => e.textContent)); t.ok(r.some((e) => /^Tacos at last/.test(e)) && r.some((e) => /^North Avenue Beach/.test(e)) && r.some((e) => /station/.test(e)) && r.includes('Saved'), `the list has the waypoint, the station, saved pins and last places (${r.length} lines)`);
  await p.click('.hits >> text=North Avenue Beach'); r = await run(() => card()); t.ok(r.title === 'North Avenue Beach', 'a line of it opens the card'); await p.click('.spot .x');
  await p.fill('.find input', 'tacos'); await p.keyboard.press('Enter'); await run(() => settle(20)); await p.click('.spot >> text=Remove this pin'); r = await run(() => [Object.keys(sim.store.data.pins).length, card()?.title]); t.ok(r[0] === 0, `search knows pins, and one goes away again (${r[1]})`); await run(() => sim.menu.map.pick(null));
  // What both maps show.
  const n0 = await run(() => { const m = sim.menu.map; m.cx = 0; m.cz = -1500; m.s = 0.3; m.draw(); return pic(); }); await p.click('.zoom button[title="What the maps show"]'); await p.click('.shows >> text=Places'); await p.click('.shows >> text=Address grid'); r = await run(() => { sim.menu.map.draw(); return { n: pic(), hide: sim.settings.mapHide, kept: JSON.parse(localStorage.getItem('chicago-sim.settings')).mapHide, spots: sim.menu.map.spots.filter((q) => q.place).length, open: !document.querySelector('.shows').hidden }; });
  t.ok(r.n < n0 * 0.93 && r.hide === 'places,grid' && r.kept === r.hide && !r.spots && r.open, `places and grid can be left out, on both maps and for good (${n0} painted pixels, then ${r.n})`); await p.click('.shows >> text=Places'); await p.click('.shows >> text=Address grid'); await p.keyboard.press('Escape'); t.ok(await run(() => document.querySelector('.shows').hidden && sim.menu.isOpen && !sim.settings.mapHide), 'Escape closes the switches first');
  // A station and its trains; the times run on.
  r = await run(async () => { const st = sim.game.atlas.stations.find((q) => q.n === 'Belmont'), m = sim.menu.map; m.select({ x: st.x, z: st.z, label: 'Belmont station' }, 0.6); await settle(20); const c = card(), sum = () => sim.game.finder.due(st).reduce((n, q) => n + q.wait, 0), a = sum(); sim.advance(9); m.beats = 9; m.beat = 0; m.tick(0.2); return { c, later: card().due, a, b: sum() }; });
  t.ok(r.c.due.length >= 3 && r.c.due.every((q) => /^To .+(now|in \d+ (s|min))$/.test(q)) && r.a !== r.b, `a station shows its next trains (${r.c.due.join('; ')})`);
  // Zoom with the wheel keeps the spot under the mouse; the keyboard moves and zooms; both ends hold.
  await run(() => { sim.menu.map.pick(null); sim.menu.map.s = 0.4; sim.menu.map.draw(); }); await p.mouse.move(400, 500); const at = () => run(() => { const m = sim.menu.map; return [...m.world(400, 500 - m.el.getBoundingClientRect().top), m.s]; }), a0 = await at(); await p.mouse.wheel(0, -400); await p.waitForTimeout(120); const a1 = await at();
  t.ok(a1[2] > a0[2] * 1.2 && Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) < 6, `the wheel zooms around the mouse (${a0[2].toFixed(2)} to ${a1[2].toFixed(2)})`);
  r = await run(() => { const m = sim.menu.map, k = (key) => m.cv.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), x = m.cx; m.cv.focus(); k('ArrowRight'); const dx = m.cx - x; for (let i = 0; i < 40; i++) k('+'); const hi = m.s; for (let i = 0; i < 60; i++) k('-'); const lo = m.s; m.s = 0.4; k('Enter'); return { dx, hi, lo, card: !!card() }; }); t.ok(r.dx > 0 && r.hi <= 3 && r.lo > 0.02 && r.card, `arrow keys, plus, minus and Enter do the same (${r.lo.toFixed(3)} to ${r.hi})`);
  // Windows of all sizes, with a card, the ruler, the list and the switches.
  const bad = [];
  for (const [w, h] of [[1920, 1080], [1280, 720], [1024, 600], [900, 420], [700, 500], [560, 700]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(60);
    for (const [n, f] of [['nothing', () => { sim.menu.map.pick(null); }], ['a card', () => { sim.menu.map.select({ x: 1347, z: -160, label: 'Peggy Notebaert Nature Museum', place: 'notebaert' }, 0.5); }], ['the ruler', () => { sim.menu.map.measure(true); sim.menu.map.ruler.push([0, 0], [900, 900], [400, -200]); sim.menu.map.gauge(); }], ['the switches', () => { sim.menu.map.measure(false); sim.menu.map.pick(null); document.querySelector('.zoom button[title="What the maps show"]').click(); }]]) { await run(f); await p.waitForTimeout(20); const l = await run(() => clash()); if (l.length) bad.push(`${w}x${h} with ${n}: ${l.join(', ')}`); }
    await run(() => { document.querySelector('.zoom button[title="What the maps show"]').click(); });
  }
  t.ok(!bad.length, `nothing on the map lies on anything else in six windows${bad.length ? `, but\n     ${bad.join('\n     ')}` : ''}`);
  all.push(...errs); await b.close();
}

async function pad() {
  const { b, p, errs } = await open({ w: 1280, h: 720, settings: { viewRadius: 200 }, save: SAVE, before: (_c, p) => p.addInitScript(() => {
    const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] }; navigator.getGamepads = () => [G];
    window.pad = (i, v = 1) => { B[i].pressed = v > 0.4; B[i].value = v; }; window.hit = (i) => { pad(i); sim.advance(1 / 30, 1 / 60); pad(i, 0); sim.advance(1 / 30, 1 / 60); }; window.stick = (i, x, y, s) => { G.axes[i] = x; G.axes[i + 1] = y; sim.advance(s); G.axes[i] = G.axes[i + 1] = 0; sim.advance(1 / 60); };
    window.at = () => document.activeElement?.getAttribute('aria-label') || document.activeElement?.title || document.activeElement?.textContent.trim();
  }) }), run = (f, a) => p.evaluate(f, a); await run(helpers);
  const r = await run(async () => {
    await sim.teleport(-459, -3018, 0.3); sim.advance(0.3); hit(8); const o = { open: sim.menu.tab, on: document.activeElement.tagName }; stick(0, 0.8, 0, 0.6); o.here = document.querySelector('.here').textContent; hit(0); o.go = at(); await settle(40); o.card = card().tell; hit(13); hit(13); o.save = at();
    for (let i = 0; i < 6 && at() !== 'Save this pin'; i++) hit(i % 2 ? 14 : 13); hit(0); o.pins = Object.keys(sim.store.data.pins).length; document.activeElement.blur(); sim.menu.map.pick(null); sim.menu.map.cv.focus(); hit(15); const seen = [at()]; for (let i = 0; i < 6; i++) { hit(13); seen.push(at()); } o.seen = [...new Set(seen)]; hit(1); o.shut = !sim.menu.isOpen; return o;
  });
  t.ok(r.open === 'map' && r.on === 'CANVAS' && /^\d+ N/.test(r.here) && r.go === 'Teleport here' && /blocks?/.test(r.card[0]), `controller: the address in the middle (${r.here}), A opens its card and stands on "${r.go}"`);
  t.ok(r.pins === 1 && ['Zoom in', 'Zoom out', 'Center on me', 'Measure a distance', 'What the maps show'].every((n) => r.seen.includes(n)) && r.shut, `the cross reaches the pin button and all five at the side (${r.seen.join(', ')}), B closes`);
  all.push(...errs); await b.close();
}

async function phone() {
  for (const [side, name] of [['upright', 'iPhone 14 Pro'], ['on its side', 'iPhone 14 Pro landscape']]) {
    const { defaultBrowserType, ...device } = devices[name], { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 200, renderScale: 0.6, shadows: false }, save: SAVE }), run = (f, a) => p.evaluate(f, a), cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: side === 'upright' ? { top: 59, bottom: 34, left: 0, right: 0 } : { top: 0, bottom: 21, left: 59, right: 59 } }); await run(helpers);
    const send = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ id, x, y })) }), tap = async (x, y) => { await send('touchStart', [x, y]); await p.waitForTimeout(30); await send('touchEnd'); await p.waitForTimeout(90); };
    const on = async (sel, tx) => { const q = await run(([s, tx]) => { const e = [...document.querySelectorAll(s)].find((q) => q.getClientRects().length && (!tx || q.textContent.trim().startsWith(tx))); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [sel, tx]); if (!q) return false; await tap(...q); return true; };
    const W = p.viewportSize().width, H = p.viewportSize().height, mx = side === 'upright' ? W * 0.45 : W * 0.6, my = side === 'upright' ? H * 0.5 : H * 0.62, bad = [];
    await run(async () => { await sim.teleport(-459, -3018, 0.3); sim.advance(0.3); sim.menu.open('map'); await settle(); }); const look = async (n) => { const l = await run(() => clash()); if (l.length) bad.push(`${n}: ${l.join(', ')}`); }; await look('open');
    const s0 = await run(() => sim.menu.map.s); await send('touchStart', [mx - 40, my], [mx + 40, my]); for (let i = 1; i <= 5; i++) { await send('touchMove', [mx - 40 - i * 8, my], [mx + 40 + i * 8, my]); await p.waitForTimeout(16); } await send('touchEnd'); const s1 = await run(() => sim.menu.map.s);
    await tap(mx, my); await run(() => settle(60)); const c = await run(() => card()); await look('card'); await on('.spot button', 'Save this pin'); await p.waitForTimeout(60); const pinned = await run(() => { const n = Object.keys(sim.store.data.pins).length, f = document.querySelector('.pinname'); f.value = 'Peggy Notebaert Nature Museum'; f.dispatchEvent(new Event('input')); f.blur(); const r = f.getBoundingClientRect(); return n && r.width > 150 && f.scrollWidth <= f.clientWidth + 1 ? n : `${n} pins, the name is ${r.width} wide and needs ${f.scrollWidth}`; }); await look('pin');
    await run(() => { document.activeElement.blur(); }); await on('.spot .x'); await on('.mine'); const list = await run(() => [...document.querySelectorAll('.hits li')].length); await look('list'); await on('.mine'); await on('.zoom button[title="What the maps show"]'); await look('switches'); await on('.shows button', 'Places'); const hide = await run(() => sim.settings.mapHide); await on('.zoom button[title="What the maps show"]');
    t.ok(s1 > s0 * 1.3 && c && /blocks?|You are here/.test(c.tell[0]) && pinned === 1 && list >= 3 && hide === 'places', `${side}: two fingers zoom (${s0.toFixed(2)} to ${s1.toFixed(2)}), a tap opens a card (${c?.tell[0]}), ${pinned === 1 ? 'a pin is saved and its long name fits' : pinned}, the list has ${list} lines, places can be left out`);
    t.ok(!bad.length, `${side}: nothing on the map lies on anything else${bad.length ? `, but\n     ${bad.join('\n     ')}` : ''}`);
    all.push(...errs); await b.close();
  }
}
const only = process.argv[2], parts = { desk, pad, phone };
(async () => { await Promise.all((only ? [only] : ['desk', 'phone']).map((k) => parts[k]())); if (!only) await pad(); t.end(all); })();
