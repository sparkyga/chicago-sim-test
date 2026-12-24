// Fishing on the ice of Diversey Harbor with a finger (a phone upright and on its side) and with a controller, and what the frozen harbor costs to draw.
const { devices } = require('playwright');
const { readFileSync } = require('fs');
const { open, suite } = require('./lib.cjs');
const WINTER = { viewRadius: 320, season: 'winter', time: 'night', weather: 'clear' }, SAVE = { tutorial: true, xp: 400, hoods: ['The lakefront', 'Lake Michigan', 'Lincoln Park'], fish: { casts: 9, landed: 6, got: { five: 1 }, rod: 'spin' } };
const t = suite('fishing-ice'), all = [];
/** Things for the page: sit down at one of the holes, and somebody who takes the jig. */
const page = () => {
  window.sitAt = async (i = 0) => { const at = [[1296.5, -1070.5, 0.35], [1308.5, -1074.5, 0.1], [1321, -1081.5, 0.6]][i]; await sim.teleport(at[0] + Math.sin(at[2]) * 1.2, at[1] + Math.cos(at[2]) * 1.2, at[2]); sim.advance(2.7); return sim.game.prompts.current?.label ?? ''; };
  window.comes = (id) => { const q = K.kind(id), H = A().hole; H.marks = [{ d: 3, m: 1, t: 20, v: 0, what: { kind: q, junk: null, len: q.len[1], lb: q.lb } }]; H.y = 3; H.next = 90; until(() => H.bite, 3); sim.advance(0.15); return A().biting; };
};

async function budget() {
  const { b, p, errs } = await open({ w: 1280, h: 720, settings: WINTER, save: SAVE }), run = (f, a) => p.evaluate(f, a);
  await run(readFileSync(`${__dirname}/fishing.page.js`, 'utf8')); await run(page);
  const r = await run(async () => {
    const R = sim.stage.renderer, live = sim.game.sites.live, roots = () => ['ice:harbor', 'icefield', 'derby:harbor'].map((k) => live.get(k)?.root).filter(Boolean), show = (on) => { for (const o of roots()) o.visible = on; F.gear.visible = on; if (F.rod) F.rod.mesh.visible = on; };
    const count = () => { sim.stage.render(0, 3); return [R.info.render.calls, R.info.render.triangles]; }, cost = () => { sim.draw(); show(true); const a = count(); show(false); const c = count(); show(true); return [a[0] - c[0], a[1] - c[1]]; }, out = {};
    await sim.teleport(1278, -1061, -1.3, -0.08); sim.advance(1.5); out.wall = cost();
    await sim.teleport(1300, -1066, -0.6, -0.1); sim.advance(1.5); out.ice = cost();
    const l = await sitAt(1); tap('KeyE'); until(() => F.down > 1, 6); out.sit = cost(); out.l = l;
    const time = (n) => { const t0 = performance.now(); for (let i = 0; i < n; i++) sim.advance(1 / 60); return (performance.now() - t0) / n; }; time(60); out.on = Math.min(time(150), time(150)); tap('KeyE'); time(60); out.off = Math.min(time(150), time(150));
    out.pages = [...document.querySelectorAll('.sounder:not([hidden]), .tally:not([hidden])')].length; return out;
  });
  t.ok(r.l === 'Sit down and fish' && Math.max(r.wall[0], r.ice[0], r.sit[0]) <= 12 && Math.max(r.wall[1], r.ice[1], r.sit[1]) <= 25000, `harbor and ice: ${[['from the wall', r.wall], ['on the ice', r.ice], ['with a line down', r.sit]].map(([n, c]) => `${c[0]} draw calls and ${c[1].toLocaleString('en-US')} triangles ${n}`).join(', ')}`);
  t.ok(r.on - r.off < 1.5 && !r.pages, `${r.on.toFixed(2)} ms a frame at the hole, ${r.off.toFixed(2)} ms beside it`);
  all.push(...errs); await b.close();
}

async function phone(side, name) {
  const { defaultBrowserType, ...device } = devices[name];
  const { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { ...WINTER, renderScale: 0.6, shadows: false }, save: SAVE });
  const cdp = await ctx.newCDPSession(p), run = (f, a) => p.evaluate(f, a), adv = (s) => run((s) => sim.advance(s), s), on = new Map();
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...on.entries()].map(([id, [x, y]]) => ({ id, x, y })) }), down = async (id, x, y) => { on.set(id, [x, y]); await send('touchStart'); }, up = async (id) => { on.delete(id); await send('touchEnd'); };
  const at = (sel, text) => run(([s, tx]) => { const e = [...document.querySelectorAll(s)].find((q) => q.offsetParent !== null && (!tx || q.textContent.trim() === tx)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [sel, text]);
  const press = async (text) => { const q = await at('.pads button', text); if (!q) return false; await down(5, ...q); return true; }, tap = async (text, sel = '.pads button') => { const q = await at(sel, text); if (!q) return false; await down(9, ...q); await adv(0.05); await up(9); await adv(0.05); return true; };
  await run(readFileSync(`${__dirname}/fishing.page.js`, 'utf8')); await run(page);
  const l = await run(() => sitAt(1)), sat = await tap('', '.hud .prompt'); await adv(3.4);
  /** What lies over what: the sounder and the words may not cover the buttons, the hole or the face of whoever sits there. */
  const layout = () => run(() => {
    const box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, seen = (s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0), pt = (x, y, z) => { const v = sim.stage.camera.position.clone().set(x, y, z).project(sim.stage.camera), X = (v.x + 1) / 2 * innerWidth, Y = (1 - v.y) / 2 * innerHeight; return [X - 12, Y - 8, X + 12, Y + 8]; };
    sim.stage.camera.updateMatrixWorld(); const h = F.hole, items = [...seen('.pads button').map((e) => [e.textContent.trim(), box(e)]), ...seen('.stick').map((e) => ['stick', box(e)]), ...seen('.sounder').map((e) => ['sounder', box(e)]), ...seen('.fishing p, .catch').map((e) => ['words', box(e)])], over = (a, b) => a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1, bad = [];
    const face = pt(P.x, P.y + 1.15, P.z), hole = pt(h.x, h.y, h.z);
    for (const [n, r] of items) { if (r[0] < -0.5 || r[1] < -0.5 || r[2] > innerWidth + 0.5 || r[3] > innerHeight + 0.5) bad.push(`${n} is off screen`); if (over(r, face)) bad.push(`${n} covers the face`); if (n === 'sounder' && over(r, hole)) bad.push('the sounder covers the hole'); for (const [m, q] of items) if (n < m && over(r, q)) bad.push(`${n} overlaps ${m}`); }
    return { bad, names: items.map((i) => i[0]), mini: seen('.mini').length };
  });
  let r = await layout();
  t.ok(l === 'Sit down and fish' && sat && !r.bad.length && ['Jig', 'View', 'Pack up', 'sounder'].every((n) => r.names.includes(n)) && !r.mini, `${side}: a tap sits one down; sounder, hole, face and buttons all have their place${r.bad.length ? `, but ${r.bad.join(', ')}` : ''} (${r.names.join(', ')})`);
  const y0 = await run(() => { A().hole.marks = []; A().hole.next = 90; A().hole.y = 3; return A().hole.y; }); await tap('Jig'); const y1 = await run(() => A().hole.y);
  await run(() => { A().o.rnd = dice; return comes('perch'); }); const lit = await at('.pads button', 'Strike'), hit = await tap('Strike'); const ph = await run(() => { A().fish.slips = 1e9; A().fish.energy = 0; return A().phase; });
  await press('Reel'); for (let i = 0; i < 80 && (await run(() => A().phase)) === 'fight'; i++) await adv(0.2); await up(5); await adv(1.2); r = await layout(); const got = await run(() => [A().phase, document.querySelector('.catch').innerText.split('\n')[0]]);
  t.ok(y1 < y0 - 0.15 && lit && hit && ph === 'fight' && got[0] === 'land' && got[1] === 'Yellow perch' && !r.bad.length, `${side}: Jig lifts it, Strike hooks it, Reel brings up a ${got[1].toLowerCase()}${r.bad.length ? `, but ${r.bad.join(', ')}` : ''}`);
  await tap('Pack up'); const left = await run(() => !A() && !sim.game.act && document.querySelector('.sounder').hidden); t.ok(left, `${side}: Pack up gets up`);
  { // on the wall, with a salmon in both hands: it goes back by hand, and there is a button for that
    await run(async () => { await sim.teleport(1893.9, 214.5, -2.75); sim.advance(2.7); }); await tap('', '.hud .prompt'); await adv(1.6);
    const up2 = await run(() => { const I = sim.input, a = A(); if (!a) return 'no rod'; I.set('Space', true); until(() => a.phase === 'load' && a.power > 0.5, 3); I.set('Space', false); until(() => a.phase === 'wait', 5); const q = K.kind('coho'); a.o.rnd = dice; a.plan = { what: { kind: q, junk: null, len: q.len[1], lb: q.lb }, at: a.t + 0.3, nibbles: [], window: 2, again: false }; until(() => a.biting, 3); sim.advance(0.15); I.set('Space', true); until(() => a.phase === 'fight', 1); a.fish.slips = 1e9; a.fish.energy = 0; until(() => { I.set('Space', a.tension < a.limit * 0.6); return a.phase === 'land'; }, 60); I.set('Space', false); sim.advance(1.6); return a.phase; });
    const n = () => run(() => sim.store.data.counts['fish:hand'] ?? 0), n0 = await n(), clear = await run(() => { const c = document.querySelector('.catch').getBoundingClientRect(), B = [...document.querySelectorAll('.pads button')].filter((e) => e.offsetParent !== null); return B.length === 4 && B.every((e) => { const r = e.getBoundingClientRect(); return r.right <= c.left + 1 || r.left >= c.right - 1 || r.bottom <= c.top + 1 || r.top >= c.bottom - 1; }); }), shown = await tap('By hand'); await adv(1.1); const pose = await run(() => F.actor.id), twice = await at('.pads button', 'By hand'); await adv(4); const n1 = await n(), after = await run(() => A()?.phase);
    t.ok(up2 === 'land' && clear && shown && pose === 'letgo' && !twice && n1 === n0 + 1 && after === 'ready', `${side}: "By hand" puts a salmon back on one knee, and the card leaves room for all four buttons (${up2}, ${clear}, ${shown}, ${pose}, ${n1 - n0} more, then ${after})`); await tap('Pack up');
  }
  if (process.env.SHOT) { await run(() => sitAt(1)); await tap('', '.hud .prompt'); await adv(3.4); await run(() => sim.draw()); await p.screenshot({ path: `${process.env.SHOT}-${side}.png` }); }
  all.push(...errs); await b.close();
}

async function pad() {
  const { b, p, errs } = await open({ w: 1280, h: 720, settings: WINTER, save: SAVE, before: (_c, p) => p.addInitScript(() => {
    const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] };
    navigator.getGamepads = () => [G]; window.G2 = G; window.btn = (i, on) => { B[i].pressed = on; B[i].value = on ? 1 : 0; sim.advance(1 / 30, 1 / 60); }; window.hit = (i) => { btn(i, true); btn(i, false); };
  }) }), run = (f, a) => p.evaluate(f, a);
  await run(readFileSync(`${__dirname}/fishing.page.js`, 'utf8')); await run(page);
  const r = await run(async () => {
    const o = {}; o.l = await sitAt(0); hit(2); until(() => F.down > 1, 6); o.sat = A()?.phase; o.names = [...document.querySelectorAll('.ride kbd')].map((e) => e.textContent).join();
    A().hole.marks = []; A().hole.next = 90; A().hole.y = 3; hit(0); o.tap = A().hole.y; A().o.rnd = dice; comes('perch'); btn(0, true); o.ph = A().phase; if (A().fish) { A().fish.slips = 1e9; A().fish.energy = 0; } until(() => A().phase !== 'fight', 30); btn(0, false); o.got = A().phase; hit(2); o.up = !A();
    // On the wall: B opens the tackle box, the stick goes through it, A shuts it; the lure goes round at one's feet with the stick.
    await sim.teleport(1893.9, 214.5, -2.75); sim.advance(3); hit(2); sim.advance(1.5); o.wall = A()?.phase; hit(1); o.box = !document.querySelector('.tackle').hidden; G2.axes[0] = 1; sim.advance(0.1); G2.axes[0] = 0; sim.advance(0.1); o.lure = L().tackle; hit(0); sim.advance(0.1); o.shut = document.querySelector('.tackle').hidden && A().phase === 'ready';
    btn(0, true); sim.advance(0.9); btn(0, false); until(() => A().phase === 'swim', 4); const w = A().swim, q = K.kind('pike'); w.who = { what: { kind: q, junk: null, len: 26, lb: 4.2 }, taste: 'stop', keen: 0.1 }; w.at = 0; w.f = 0.8; w.d = 3.3; btn(0, true); until(() => A().phase === 'round', 4); btn(0, false); A().o.rnd = () => 0.2;
    for (let i = 0; i < 40 && A().phase === 'round'; i++) { G2.axes[0] = Math.cos(i * 0.5); G2.axes[1] = Math.sin(i * 0.5); sim.advance(0.05); } G2.axes[0] = G2.axes[1] = 0; o.round = [A().phase, A().last]; hit(3); sim.advance(0.2); o.view = L().view; hit(3); hit(2); o.home = !A(); return o;
  });
  t.ok(r.l === 'Sit down and fish' && r.sat === 'jig' && r.names === 'A,Y,X' && r.tap < 2.9 && r.ph === 'fight' && r.got === 'land' && r.up, `controller: X sits down, A taps, strikes and reels, X gets up (${r.names})`);
  t.ok(r.wall === 'ready' && r.box && r.lure === 'lure' && r.shut && r.round.join() === 'fight,true' && r.view === 'first' && r.home, 'controller: B opens the tackle box, the stick picks the lure, A shuts it; stirring with the stick takes the lure once around');
  all.push(...errs); await b.close();
}
Promise.all([budget().then(pad), phone('upright', 'iPhone 14 Pro'), phone('sideways', 'iPhone 14 Pro landscape')]).then(() => t.end(all)).catch((e) => { console.error(e); process.exit(1); });
