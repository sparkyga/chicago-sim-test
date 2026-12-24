// Goat and five crates from the first hello to the card: with a controller, with fingers on a phone, and what it costs to draw.
const { devices } = require('playwright');
const { open, suite } = require('./lib.cjs');

/** Runs in the page: somebody who plays. */
const HELP = () => {
  window.P = sim.player; window.G = sim.game;
  window.part = (id, k) => sim.game.sites.live.get(`courts:${id}`).root.children.find((m) => m.userData[k])?.userData[k];
  window.arrive = async (id, x, z) => { await sim.teleport(x, z, 0); sim.advance(0.4); window.K = part(id, 'corner'); window.H = part(id, 'hoops'); window.Y = part(id, 'yard'); window.C = K.court; sim.hud.tick(20); sim.hud.tick(20); };
  window.stand = (x, z, yaw = P.yaw) => { P.x = x; P.z = z; P.y = sim.world.floor(x, z, C.y(0, 0) + 1).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.yaw = yaw; };
  /** Next to the regular, when they have the ball and stand. */
  window.meet = () => { const r = K.regular; for (let i = 0; i < 400 && (!r.has || r.swing); i++) sim.advance(0.05); let label = ''; for (const a of [0, 1.6, 3.1, 4.7]) { stand(r.x + 1.4 * Math.cos(a), r.z + 1.4 * Math.sin(a), Math.PI / 2 - a); sim.advance(0.6); label = sim.game.prompts.current?.label ?? ''; if (label.startsWith('Talk to')) break; } return label; }; // the ball may lie nearer than they stand
  /** At the board that offers the crates. */
  window.board = () => { const q = K.nook.page.position, a = K.nook.page.rotation.y; stand(q.x + Math.cos(a) * 1.4, q.z - Math.sin(a) * 1.4); sim.advance(0.3); return sim.game.prompts.current?.label; };
  /** Plays whatever is on with `press(on)`, until `done()`. */
  window.play = (done, press, most = 200) => {
    let placed = '', held = false; const hold = (v) => { if (v !== held) press((held = v)); };
    for (let t = 0; t < most && !done(); t += 1 / 60) {
      const g = K.goat, goat = H.round === g, act = goat && (g.phase === 'answer' || g.phase === 'call'), now = goat ? g.phase + g.calls : '', runs = /layup|dunk/.test(H.round?.style ?? '');
      if (act && now !== placed && H.state === 'hands') { placed = now; const h = g.hoop; if (g.phase === 'answer' && !runs) stand(g.called.x, g.called.z, g.called.yaw); else stand(h.x + h.dx * 4, h.z + h.dz * 4, Math.atan2(h.dx, h.dz)); }
      if (H.state === 'load') { if (H.move.t > H.move.rise - 0.005) hold(false); } else hold(H.state === 'hands' && (!goat || act) && (H.round?.ready ?? true) && t > 0.2);
      sim.advance(1 / 60);
    }
    hold(false); sim.advance(0.1);
  };
  window.cost = (id) => { const r = sim.stage.renderer, one = () => { sim.draw(); return [r.info.render.triangles, r.info.render.calls]; }, all = one(), o = sim.game.sites.live.get(`courts:${id}`).root; o.visible = false; const none = one(); o.visible = true; return [all[0] - none[0], all[1] - none[1]]; };
};
const PLACES = { 21: [225.6, -168.8], 35: [1651.6, 447.9], 33: [951.4, 1959.2], 7: [-2648.3, -2836.9], 20: [-175.2, 766.1], 22: [-69.2, -3125.4] };

(async () => {
  const t = suite('hoops'), all = [];
  // ------------------------------------------------------- a controller --
  const desk = async () => {
    const { b, p, errs } = await open({ settings: { viewRadius: 320, time: 'night', weather: 'snow', season: 'winter' }, save: { tutorial: true, xp: 400 }, before: (_c, p) => p.addInitScript(() => {
      const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] };
      navigator.getGamepads = () => [G]; window.pad = (i, on) => { B[i].pressed = on; B[i].value = on ? 1 : 0; }; window.hit = (i) => { pad(i, true); sim.advance(1 / 30); pad(i, false); sim.advance(1 / 30); }; window.axes = G.axes;
    }) }), run = (f, a) => p.evaluate(f, a);
    await run(HELP);
    let r = await run(async (at) => {
      await arrive(21, ...at); const B = Y.balls[0]; stand(B.x - 0.8, B.z); sim.advance(0.3); hit(2); sim.advance(0.6);
      const title = G.act?.title, name = () => G.act.keys.map((k) => k.label).join(), first = name(), names = [...document.querySelectorAll('.ride kbd')].map((e) => e.textContent).join(''); hit(1); sim.advance(0.1); const second = name(); hit(1); hit(1); hit(1); sim.advance(0.1); const round = name();
      let made = 0; const f = (s) => { if (s.made) made++; }; H.onShot.push(f); const h = C.hoops[1];
      for (let i = 0; i < 3; i++) { stand(h.x + h.dx * 4.2, h.z + h.dz * 4.2, Math.atan2(h.dx, h.dz)); P.pitch = 0.1; sim.advance(0.3); pad(0, true); sim.advance(0.7); pad(0, false); for (let k = 0; k < 120 && H.state !== 'hands'; k++) { if (k > 80) stand(H.ball.x, H.ball.z); sim.advance(1 / 30); } }
      H.onShot.pop(); const v = sim.store.data.camera.foot; hit(3); sim.advance(0.1); const view = sim.store.data.camera.foot !== v; hit(3); hit(2); sim.advance(0.3);
      return { title, first, second, round, made, view, names, act: !!G.act };
    }, PLACES[21]);
    t.ok(r.title === 'Shooting hoops' && r.first === 'Shoot,Jump shot,Put down,View' && r.second === 'Shoot,Underhand,Put down,View' && r.round === r.first && r.made >= 2 && r.view && !r.act, `controller: X picks up the ball, A shoots (${r.made} of 3 in), B goes through the styles, Y changes the view, X puts it down (buttons ${r.names})`);
    r = await run(() => { const talk = meet(); hit(2); sim.advance(0.5); const ask = G.prompts.current?.label; hit(2); sim.advance(1); const on = H.round === K.goat, seen = []; play(() => { const k = K.goat.phase; if (seen.at(-1) !== k) seen.push(k); return k === 'card'; }, (v) => pad(0, v)); sim.advance(0.5); const c = document.querySelector('.result'), text = c.innerText.replace(/\s+/g, ' '); return { talk, ask, on, seen: [...new Set(seen)].join(), text, shown: !c.hidden, title: G.act?.title, goat: G.games.best('goat'), rounds: G.games.rounds('goat'), cost: cost(21) }; });
    t.ok(/Talk to Curtis/.test(r.talk) && r.ask === 'Play Goat with Curtis' && r.on && /answer/.test(r.seen) && /call/.test(r.seen) && r.shown && /Goat with Curtis (You win|Curtis wins)/.test(r.text) && r.rounds === 1, `Goat: "${r.talk}", "${r.ask}", then ${r.seen}; the card says "${r.text}"`);
    t.ok(r.cost[0] < 25000 && r.cost[1] <= 8, `Goat costs ${r.cost[0]} triangles in ${r.cost[1]} draw calls`);
    r = await run(() => { hit(2); sim.advance(0.5); const off = !G.act && document.querySelector('.result').hidden, label = board(); hit(2); sim.advance(1); const on = H.round === K.crates; play(() => K.crates.n >= 7, (v) => pad(0, v)); const c = cost(21); play(() => K.crates.phase === 'card', (v) => pad(0, v)); sim.advance(0.5); const e = document.querySelector('.result'), text = e.innerText.replace(/\s+/g, ' '), dots = e.querySelectorAll('.dots i').length, pts = K.crates.points; hit(0); play(() => K.crates.n === 1, (v) => pad(0, v), 20); const again = K.crates.n === 1 && H.round === K.crates; hit(2); sim.advance(0.3); const asks = H.round === K.crates ? G.act.title : ''; hit(2); sim.advance(1); return { off, label, on, text, dots, pts, again, asks, act: !!G.act, cost: c, best: G.games.best('crates') }; });
    t.ok(r.off && r.label === 'Set out five crates' && r.on && r.dots === 25 && r.pts > 14 && r.best === r.pts && new RegExp(`Five crates ${r.pts} of 30`).test(r.text) && /Curtis/.test(r.text) && r.again && / again ends the round$/.test(r.asks) && !r.act, `five crates: "${r.text}" with ${r.dots} dots, A plays again, X asks once ("${r.asks}") and leaves`);
    t.ok(r.cost[0] < 25000 && r.cost[1] <= 8, `crates cost ${r.cost[0]} triangles in ${r.cost[1]} draw calls`);
    // The five other places: everything there, and nobody pays for more than eight calls.
    const costs = [];
    for (const [id, at] of Object.entries(PLACES)) if (id !== '21') costs.push([id, ...(await run(async ([id, at]) => { await arrive(id, ...at); G.prompts.only = null; K.goat.begin(); sim.advance(2.5); const c = cost(id); H.leave(); sim.advance(0.3); return c; }, [id, at]))]);
    t.ok(costs.every(([, a, n]) => a < 25000 && n <= 8), `the other places: ${costs.map(([id, a, n]) => `${id} ${a} in ${n}`).join(', ')}`);
    all.push(...errs); await b.close();
  };
  // ------------------------------------------------------------ a phone --
  const phone = async (side, name) => {
    const { defaultBrowserType, ...device } = devices[name], { b, p, errs, ctx } = await open({ device: { ...device, deviceScaleFactor: 1 }, settings: { viewRadius: 260, renderScale: 0.6, shadows: false }, save: { tutorial: true, xp: 400 } }), cdp = await ctx.newCDPSession(p), run = (f, a) => p.evaluate(f, a);
    await run(HELP);
    /** What is on the screen: buttons that are too small, off the edge or on top of each other or of the card. */
    const layout = (at) => run((at) => {
      const L = [...document.querySelectorAll('.pads button, .result, .ride, .clock, .hud .prompt, .note')].filter((e) => e.offsetParent !== null && !e.hidden && getComputedStyle(e).visibility !== 'hidden' && !e.classList.contains('out')).map((e) => [e.classList.contains('result') ? 'the card' : e.classList.contains('ride') ? 'the panel' : e.textContent.trim().slice(0, 20), e.getBoundingClientRect(), e.tagName === 'BUTTON']), bad = [];
      for (const [n, r, k] of L) { if (k && (r.width < 40 || r.height < 40)) bad.push(`${n} is small`); if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push(`${n} is off the screen`); for (const [m, q] of L) if (n < m && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) bad.push(`${n} overlaps ${m}`); }
      return bad.map((x) => `${at}: ${x}`);
    }, at);
    const tap = async (sel, text) => { const q = await run(([s, x]) => { const e = [...document.querySelectorAll(s)].find((o) => o.offsetParent !== null && (!x || o.textContent.trim() === x)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [sel, text]); if (!q) return false; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: q[0], y: q[1] }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(60); return true; };
    /** Where the buttons are, by their places: what they say changes. */
    const spots = () => run(() => [...document.querySelectorAll('.pads button')].filter((e) => e.offsetParent !== null).map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2].map(Math.round).join(); }).join(' ')), places = {};
    const names = () => run(() => [...document.querySelectorAll('.pads button')].filter((e) => e.offsetParent !== null).map((e) => e.textContent.trim()).join()), bad = [];
    await run(async (at) => { await arrive(35, ...at); meet(); }, PLACES[35]);
    const one = await tap('.prompt'); await run(() => sim.advance(0.5)); const two = await tap('.prompt'); await run(() => { sim.advance(1.4); for (const e of document.querySelectorAll('.note')) e.remove(); play(() => K.goat.phase === 'theirs', () => {}); }); places.theirs = await spots(); await run(() => play(() => K.goat.phase === 'answer', () => {}));
    const mine = await names(); places.answer = await spots(); bad.push(...(await layout('your turn')));
    await run(() => play(() => K.goat.phase === 'wait', (v) => sim.input.set('Space', v))); places.wait = await spots();
    await run(() => play(() => K.goat.phase === 'call' && H.state === 'hands', (v) => sim.input.set('Space', v))); const call = await names(); places.call = await spots(); bad.push(...(await layout('your call')));
    await tap('.pads button', 'Stop'); const asks = await run(() => { sim.advance(0.2); return H.round === K.goat ? G.act.title : 'it has ended'; }); bad.push(...(await layout('the question'))); const calm = await run(() => { sim.advance(3); return H.round === K.goat && G.act.title === K.goat.stand; });
    t.ok(new Set(Object.values(places)).size === 1 && asks === 'Stop again ends the game' && calm, `${side}: no button changes its place in Goat, and one tap on Stop ends nothing ("${asks}")${new Set(Object.values(places)).size > 1 ? `: ${JSON.stringify(places)}` : ''}`);
    await run(() => { K.goat.mine = 3; K.goat.theirs = 3; K.goat.letters(); sim.advance(0.2); }); bad.push(...(await layout('three letters each')));
    await run(() => { play(() => K.goat.phase === 'card', (v) => sim.input.set('Space', v)); sim.advance(0.8); for (const e of document.querySelectorAll('.note')) e.remove(); }); const end = await names(); bad.push(...(await layout('the card')));
    const again = await tap('.pads button', 'Again'); await run(() => play(() => K.goat.phase === 'answer', () => {}, 40)); const back = await run(() => K.goat.phase === 'answer' && K.goat.calls === 0 && H.round === K.goat); await tap('.pads button', 'Stop'); await run(() => sim.advance(0.6));
    t.ok(one && two && /^(To the X|Shoot),/.test(mine) && /Shoot/.test(call) && /Jump shot/.test(call) && /Again/.test(end) && /Leave/.test(end) && again && back && (await run(() => !G.act)), `${side}: Goat with fingers, buttons ${mine}; ${call}; ${end}`);
    // Through all the styles with a thumb: four buttons each time, whatever the word on them.
    await run(() => { const B = Y.balls[0]; stand(B.x - 0.8, B.z); sim.advance(0.3); }); await tap('.prompt'); await run(() => sim.advance(1.8)); const said = [await names()];
    for (const n of ['Jump shot', 'Underhand', 'Hook', 'Backwards']) { await tap('.pads button', n); await run(() => sim.advance(0.1)); said.push(await names()); bad.push(...(await layout(n))); }
    t.ok(said.join(' | ') === ['Jump shot', 'Underhand', 'Hook', 'Backwards', 'Jump shot'].map((n) => `Shoot,${n},Put down,View`).join(' | '), `${side}: a thumb goes through all four styles (${said.map((x) => x.split(',')[1]).join(', ')})`);
    await tap('.pads button', 'Put down'); await run(() => sim.advance(0.5));
    await run(() => { board(); }); const set = await tap('.prompt'); await run(() => { sim.advance(1); play(() => K.crates.n >= 2, (v) => sim.input.set('Space', v)); }); const on = await names(); bad.push(...(await layout('crates')));
    await run(() => { K.crates.clock = 0.4; play(() => K.crates.phase === 'card', (v) => sim.input.set('Space', v)); sim.advance(0.8); }); bad.push(...(await layout('the card of the crates'))); await tap('.pads button', 'Leave'); await run(() => sim.advance(0.8));
    t.ok(set && /Shoot/.test(on) && /Stop/.test(on) && (await run(() => !G.act)), `${side}: five crates with fingers, buttons ${on}`);
    t.ok(!bad.length, `${side}: nothing lies on top of anything else${bad.length ? `: ${bad.join('; ')}` : ''}`);
    all.push(...errs); await b.close();
  };
  await desk();
  await Promise.all([phone('upright', 'iPhone 14 Pro'), phone('sideways', 'iPhone 14 Pro landscape')]);
  t.end(all);
})();
