// 16-inch softball and the derby in the parks as they are drawn, on a desktop and with real touches on an emulated phone, upright and on its side.
// Rules, odds and the fields themselves are in tests/sim/softball.sim.mjs and grounds.sim.mjs.
const { open, suite } = require('./lib.cjs');
const { devices } = require('playwright');

(async () => {
  const t = suite('softball'), all = [], part = process.argv[2];
  for (const [side, name] of [['desktop', null], ['upright', 'iPhone 14 Pro'], ['sideways', 'iPhone 14 Pro landscape']]) {
    if (part && part !== side) continue;
    const { defaultBrowserType, ...device } = name ? devices[name] : {};
    const { b, p, errs, ctx } = await open(name ? { device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 320, renderScale: 0.6, shadows: false }, save: { tutorial: true } } : { w: 960, h: 540, save: { tutorial: true } });
    const run = (f, a) => p.evaluate(f, a), cdp = name && await ctx.newCDPSession(p);
    const tap = async (text) => { const q = await run((tx) => { const e = [...document.querySelectorAll('.pads button, .prompt')].find((k) => k.offsetParent !== null && k.textContent.includes(tx)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, text); if (!q) return false; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 1, x: q[0], y: q[1] }] }); await run(() => sim.advance(1e-4, 1e-4)); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); return true; };
    await run(async () => {
      const [plan, plate, sw] = await Promise.all([import('/src/landmarks/fields/plan.ts'), import('/src/landmarks/baseball/plate.ts'), import('/src/landmarks/baseball/swing.ts')]);
      Object.assign(window, { sw });
      window.come = async (id) => { const p = plan.FIELDS.find((q) => q.id === id), d = plan.diamond(p, sim.world), [x, z] = plate.ahead(d, -1.3, 1.4); await sim.teleport(x, z, -d.aim); for (let i = 0; i < 150 && !sim.game.sites.live.has('field:' + id); i++) sim.advance(1 / 30, 1 / 30); sim.advance(1); sim.hud.tick(20); sim.hud.tick(20); };
      window.S = () => sim.stage.scene.children.find((c) => c.name === 'softball').userData.softball;
      window.until = (f, n = 1500) => { let i = 0; while (!f() && i++ < n) sim.advance(1 / 60); return i < n; };
      /** On to the moment at which one should press, with the ball `dy` over the bat. */
      window.due = (dy = 0.015) => { const P = S().plate; until(() => P.pitch && !P.gone && !P.asked); const q = P.pitch, T = q.time - sw.SWING + (sim.hud.touch ? 0.05 : 0.03); P.free = true; P.want.x = P.mark.x = q.r; P.want.y = P.mark.y = q.y - dy / (1 - P.assist); while (P.t < T - 1e-5) { const d = Math.min(1 / 60, T - P.t); sim.advance(d, d); } S().button.fake = 0; };
      window.press = () => { sim.input.set('Space', true); sim.advance(1e-4, 1e-4); sim.input.set('Space', false); };
      /** What lies on what: signs, words, messages, buttons, the card. */
      window.clash = () => { sim.draw(); for (const a of document.getAnimations()) a.finish(); const on = (e) => e && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden', ink = (e) => { const q = document.createRange(); q.selectNodeContents(e); const { left, right, top, bottom, height: h } = q.getBoundingClientRect(); return { left, right, top: top + 0.15 * h, bottom: bottom - 0.15 * h }; };
        const L = [...[...document.querySelectorAll('.hud > .word')].map((e) => ['word', e]), ['panel', document.querySelector('.ride')], ['bases', document.querySelector('.bases')], ['card', document.querySelector('.result')], ...[...document.querySelectorAll('.pads button, .topkeys button')].map((e) => ['button', e]), ...[...document.querySelectorAll('.notes .note')].map((e) => ['message', e])].filter(([, e]) => on(e)).map(([n, e]) => [n, n === 'word' ? ink(e) : e.getBoundingClientRect(), e.textContent.slice(0, 40)]), bad = [];
        for (const [i, [n, a, x]] of L.entries()) { if (a.left < -1 || a.top < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) bad.push(`${n} "${x}" is off the screen`); for (const [m, b, y] of L.slice(i + 1)) if (n !== m && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push(`${n} "${x}" on ${m} "${y}"`); } return bad.join(', '); };
      window.cost = () => { let tri = 0, calls = 0; const on = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }; for (const c of [...sim.stage.scene.children.filter((q) => /^(softball|softball-people|plate|ground|batting)$/.test(q.name)), ...[...sim.game.sites.live].filter(([k]) => k.startsWith('field:')).map(([, s]) => s.root)]) c?.traverse((o) => { if (!o.isMesh || !on(o)) return; const g = o.geometry, k = Math.min(g.index ? g.index.count : g.getAttribute('position').count, g.drawRange.count); calls++; tri += (k / 3) * (g.isInstancedBufferGeometry ? g.instanceCount : 1); }); return { tri: Math.round(tri), calls }; };
      await come('south'); let a = 5; S().rnd = S().plate.rnd = () => (a = (a * 16807) % 2147483647) / 2147483647;
    });
    const label = await run(() => document.querySelector('.prompt')?.textContent);
    if (name) await tap('Bat an inning'); else await run(() => { sim.input.set('KeyE', true); sim.advance(1 / 60); sim.input.set('KeyE', false); });
    let r = await run(() => { sim.advance(1.2); const o = { act: sim.game.act?.title, keys: sim.game.act?.keys.map((k) => k.label).join(), said: said(), bad: clash(), ...cost() }; return o; });
    t.ok(/Bat an inning/.test(label) && r.act === '16-inch softball' && r.keys === (name ? 'Swing,Leave,View,Side' : 'Swing,Bat,Side,View,Leave') && /short/i.test(r.said) && !r.bad, `${side}: ${r.act} with ${r.keys}; "${r.said.split(' | ').at(-1)}" ${r.bad}`);
    if (!name) t.ok(r.tri < 40000 && r.calls <= 24, `with the player at bat the field and everybody on it are ${r.tri} triangles in ${r.calls} draw calls`);
    // A hit, and the way to first base.
    await run(() => due()); if (name) await tap('Swing'); else await run(() => press());
    r = await run(() => { until(() => S().what || S().phase !== 'pitch'); const bad = []; let n = 0; while (S().phase === 'play' && n++ < 900) { sim.advance(1 / 60); if (n % 24 === 0) { const c = clash(); if (c) bad.push(c); } } const f = S().what ?? S().peek().play; until(() => S().phase === 'ready' || S().phase === 'over'); return { bad: [...new Set(bad)].join('; '), I: { runs: S().I.runs, hits: S().I.hits, outs: S().I.outs }, sign: [...document.querySelectorAll('.bases .on')].length, note: document.querySelector('.ridenote')?.textContent }; });
    t.ok(r.I.hits + r.I.outs === 1 && r.sign > 0 && !r.bad, `${side}: one hit, "${r.note}", and nothing lies on anything on the way ${r.bad}`);
    // One more base: a ring, a word and a button that says so.
    r = await run(() => { due(0); press(); until(() => S().what); S().what = { call: 'safe', bases: 1, dropped: false, pick: 3.4, to: 2, clear: 3.3, dare: { base: 2, seen: 6.2, comes: 6.7 } }; S().goal = 1; until(() => S().since > 2.7); return { keys: sim.game.act.keys.map((k) => k.label).join(), word: [...document.querySelectorAll('.hud > .word')].filter((e) => !e.hidden).map((e) => e.textContent).join(', '), bad: clash() }; });
    if (name) await tap('Go for it'); else await run(() => press());
    const dared = await run(() => { until(() => S().told); sim.advance(0.2); const c = clash(), w = [...document.querySelectorAll('.hud > .word')].filter((e) => !e.hidden).map((e) => e.textContent).join(', '); until(() => S().phase === 'ready' || S().phase === 'over'); return { c, w, on: S().I.on.join() }; });
    t.ok(r.keys === 'Go for it,Leave' && /second/.test(r.word) && !r.bad && /Safe/.test(dared.w) && !dared.c && dared.on.startsWith('false,true'), `${side}: "${r.word}", then "${dared.w}" ${r.bad} ${dared.c}`);
    // The card.
    r = await run(() => { S().I.outs = 3; S().I.runs = 7; S().next(0.3, true); sim.advance(1.2); return { bad: clash(), text: document.querySelector('.result strong').textContent, keys: sim.game.act.keys.map((k) => k.label).join(), best: sim.store.data.best.sixteen }; });
    t.ok(r.text === '7runs' && r.keys === 'Again,Leave' && r.best === 7 && !r.bad, `${side}: the card says ${r.text}, then ${r.keys} ${r.bad}`);
    if (name) await tap('Leave'); else await run(() => { sim.input.set('KeyE', true); sim.advance(1 / 60); sim.input.set('KeyE', false); });
    r = await run(() => { sim.advance(0.4); sim.draw(); return { act: sim.game.act, sign: document.querySelector('.bases').hidden, card: document.querySelector('.result').hidden, zoom: sim.stage.zoom }; });
    t.ok(!r.act && r.sign && r.card && !r.zoom, `${side}: Leave goes back to walking`);
    // The derby under the lamps, which also has to fit.
    if (!name) { r = await run(async () => { await come('hamlin'); const G = sim.stage.scene.children.find((c) => c.name === 'ground').userData.ground; G.batting.start('derby'); sim.advance(5); const o = cost(); sim.draw(); const bad = clash(); G.batting.leave(); sim.advance(0.3); return { ...o, bad, chairs: G.crowd.fans.length }; }); t.ok(r.tri < 60000 && r.calls <= 26 && !r.bad && r.chairs === 8, `a derby in Hamlin Park with ${r.chairs} neighbors: ${r.tri} triangles in ${r.calls} draw calls ${r.bad}`); }
    all.push(...errs);
    await b.close();
  }
  t.end(all);
})();
