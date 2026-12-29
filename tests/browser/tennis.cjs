// Tennis in the browser: a rally and a game for points played through the keys, what the picture costs, and every way to stop in the middle.
// The rules and the model players have a suite without a picture: tests/sim/rackets.sim.mjs.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open(), t = suite('tennis');
  const run = (f, a) => p.evaluate(f, a);

  // Oz Park, from the path at the south.
  await run(async () => {
    window.P = sim.player;
    await sim.teleport(466, -22, 0); sim.advance(0.6);
    window.mine = (id = 'courts') => { for (const [k, s] of sim.game.sites.live) if (k.startsWith(id)) for (const m of s.root.children) if (m.userData.tennis && m.userData.court.kind === 'tennis') return { ...m.userData, root: s.root }; };
    window.HM = await import('/tests/sim/rackets.mjs');
    window.T = mine().tennis; window.Y = mine().court;
    window.stand = (x, z, yaw = 0) => { P.x = x; P.z = z; P.y = sim.world.floor(x, z, P.y + 2).y; P.vx = P.vy = P.vz = 0; P.yaw = yaw; };
    window.cost = () => { const r = sim.stage.renderer, one = () => { sim.draw(); return [r.info.render.triangles, r.info.render.calls]; }, all = one(), o = mine().root; o.visible = false; const none = one(); o.visible = true; return [all[0] - none[0], all[1] - none[1]]; };
    /** Plays through the keys, with an ordinary eye unless it says otherwise. `stop` ends it: at the end of a rally, or when it says so. */
    window.bot = (secs, stop, who = 'ordinary') => {
      const key = new HM.Keys({ input: sim.input }, who);
      for (let s = 0; s < secs; s += 1 / 60) { const r = T.rally; if (stop === true ? r.phase === 'over' : stop?.(r)) break; key.frame(T); sim.advance(1 / 60); }
      key.clear();
    };
    /** E at the net, and the answer that says so if there is a question. */
    window.begin = async (what) => { tap('KeyE'); await new Promise((r) => setTimeout(r, 30)); const b = [...document.querySelectorAll('.ask .answers button')]; if (!sim.game.question.root.hidden) { const i = b.findIndex((q) => q.textContent.includes(what)); if (i >= 0) tap(`Digit${i + 1}`); await new Promise((r) => setTimeout(r, 30)); } sim.advance(0.05); return sim.game.act?.title; };
  });
  const fov = await run(() => Math.round(sim.stage.camera.fov)), past = await run(() => cost());
  t.ok(past[0] < 6000, `walking past costs ${past[0]} triangles in ${past[1]} draw calls`);

  // The net stops a walker, and so does its post.
  let r = await run(() => { const c = Y.mate.spot, [x, z] = c.world(-1.6, 1.5), [a, d] = c.dir(1, 0); stand(x, z, Math.atan2(-a, -d)); let best = -9; sim.input.set('KeyW', true); for (let i = 0; i < 60; i++) { sim.advance(1 / 30); best = Math.max(best, c.local(P.x, P.z)[0]); } sim.input.set('KeyW', false); return best; });
  t.ok(r < -0.3 && r > -0.6, `the net stops a walker ${(-r).toFixed(2)} m in front of it`);
  r = await run(() => { sim.advance(0.3); return { label: sim.game.prompts.current?.label, view: sim.store.data.camera.foot, near: sim.stage.camera.near, mate: Math.hypot(Y.mate.x - P.x, Y.mate.z - P.z) }; });
  t.ok(r.label === 'Take the racket' && r.mate < 16, `at the net: ${r.label}, the partner waits ${r.mate.toFixed(0)} m away`);

  r = await run(() => { said(); tap('KeyE'); const a = sim.game.act; sim.advance(3.4); return { title: a?.title, keys: a?.keys.map((k) => k.name + ' ' + k.label).join(), x: T.rally.near.x, far: T.rally.far.x, back: Math.hypot(...T.frame.local(sim.stage.camera.position.x, sim.stage.camera.position.z)), up: sim.stage.camera.position.y - P.y }; });
  t.ok(r.title === 'Tennis' && /Serve/.test(r.keys) && r.x < -11.5 && r.far > 10 && r.back > 18 && r.up > 3.5, `both jog to their baselines (${r.x.toFixed(1)}, ${r.far.toFixed(1)}), the picture comes from ${r.back.toFixed(0)} m behind the net and ${r.up.toFixed(1)} m up`);
  r = await run(() => { const x0 = P.x, z0 = P.z; hold(['KeyD'], 0.7); const d = [P.x - x0, P.z - z0], c = T.frame.court.dir(0, T.frame.end); hold(['ArrowLeft'], 0.92); /* turning round costs a moment: feet have to brake first */ return { side: d[0] * c[0] + d[1] * c[1], again: Math.hypot(P.x - x0, P.z - z0) }; });
  t.ok(r.side > 2 && r.again < 1.2, `D runs right ${r.side.toFixed(1)} m, the left arrow back`);

  r = await run(() => { let best = 0, tries = 0; const notes = []; for (; tries < 6 && best < 12; tries++) { bot(3, (q) => q.phase === 'live'); bot(150, true); sim.advance(0.3); best = sim.store.data.best.tennis ?? 0; notes.push(sim.game.act.note); } return { best, tries, notes, rounds: sim.store.data.counts['rounds:tennis'], label: sim.game.act.keys[0].label }; });
  t.ok(r.best >= 12 && r.rounds === r.tries && r.label === 'Serve' && r.notes.some((q) => q.includes(`${r.best} strokes`)), `played through the keys: ${r.notes.join(' / ')}; best ${r.best}`);
  r = await run(() => { sim.advance(1); tap('Space'); sim.advance(9); const note = sim.game.act.note, phase = T.rally.phase; tap('Space'); sim.advance(0.3); return { note, phase, again: T.rally.phase }; });
  t.ok(/^(Let it go by|Out of reach), 2 strokes/.test(r.note) && r.phase === 'over' && r.again === 'toss', `a ball let go by: "${r.note}", and one tap serves again`);
  // Hold, aim, let go: it goes where the cross was, and nowhere near it without the stick.
  r = await run(async () => {
    const out = [];
    for (const side of ['KeyD', 'KeyA', null]) for (let k = 0; k < 6; k++) {
      bot(4, (q) => q.phase === 'live' && q.turn === -1); const key = new HM.Keys({ input: sim.input }, 'very good'), q = T.rally; let got = null, cross = null;
      for (let s = 0; s < 6 && !got; s += 1 / 60) {
        if (q.phase === 'over') break;
        const c = q.turn === 1 ? q.cue : null;
        if (c && c.left < 0.42 && c.left > 0) { key.clear(); sim.input.set('Space', true); if (side) sim.input.set(side, true); if (c.left < 0.2) cross = q.aim(); if (c.left < 0.012) { const n = q.n; sim.input.set('Space', false); sim.advance(1 / 60); if (side) sim.input.set(side, false); for (let j = 0; j < 40 && q.n === n; j++) sim.advance(1 / 60); if (q.n > n && q.path.net === null) got = q.path.at(q.path.bounce(1)); } else sim.advance(1 / 60); continue; }
        key.frame(T); sim.advance(1 / 60);
      }
      sim.input.set('Space', false); if (side) sim.input.set(side, false); key.clear();
      if (got) { out.push([side, +(cross?.[1] ?? 0).toFixed(1), +got.z.toFixed(1)]); break; }
    }
    return out;
  });
  t.ok(r.length === 3 && r[0][2] > 1.2 && r[1][2] < -1.2 && Math.abs(r[2][2]) < 2.4, `held with the stick to the right, to the left and without it, the ball lands at ${r.map((q) => q[2]).join(', ')} m`);
  await run(() => { bot(4, (q) => q.phase === 'live' && q.n > 1 && q.turn === 1); sim.advance(0.5); });
  const play = await run(() => cost());
  t.ok(play[0] < 25000 && play[1] <= 8, `playing costs ${play[0]} triangles in ${play[1]} draw calls`);

  // Stops in the middle of a rally.
  const clean = () => run(() => { sim.advance(1.2); const C = sim.stage.camera, a = Y.cast.at, q = [0, 1, 2, 3, 4].map((i) => a[i * 2].w); return { act: !!sim.game.act, near: C.near, fov: Math.round(C.fov), foot: sim.store.data.camera.foot, balls: q.reduce((x, y) => x + y, 0), cue: Y.signs.mesh.visible, eye: +(C.position.y - P.y).toFixed(1), on: +(P.y - sim.world.floor(P.x, P.z, P.y + 0.5).y).toFixed(2) }; });
  const good = (q) => !q.act && q.near === 0.12 && q.fov === fov && q.foot === 'first' && q.balls === 0 && !q.cue && q.eye === 1.7 && q.on === 0;
  await run(() => { const n = sim.store.data.counts['rounds:tennis']; window.rounds = n; bot(3.5, (q) => q.phase === 'live' && q.n > 1); tap('KeyE'); });
  r = await clean();
  t.ok(good(r) && (await run(() => sim.store.data.counts['rounds:tennis'] === rounds + 1)), `E in the middle of a rally puts everything back and counts it ${JSON.stringify(r)}`);
  const start = () => run(() => { const c = Y.courts[1], [x, z] = c.world(1.0, c.side * 5.2); stand(x, z, 0); sim.advance(0.4); tap('KeyE'); sim.advance(2.5); bot(3, (q) => q.phase === 'live' && q.n > 1); return { on: !!sim.game.act, end: T.frame?.end, court: T.frame?.court === c }; });
  let on = await start();
  t.ok(on.on && on.end === -1 && on.court, 'the next court works as well, from the other side of the net');
  await run(() => { sim.game.goTo(P.x + 90, P.z + 40); sim.advance(0.5); });
  r = await clean();
  t.ok(good(r), `teleporting away in the middle leaves nothing behind ${JSON.stringify(r)}`);
  await run(async () => { await sim.teleport(466, -22, 0); sim.advance(0.5); window.T = mine().tennis; window.Y = mine().court; });
  on = await start();
  await run(() => { tap('Digit1'); sim.advance(0.4); });
  r = { ...(await run(() => ({ id: sim.garage.def?.id, act: !!sim.game.act, near: sim.stage.camera.near }))) };
  await run(() => { sim.garage.forget(); });
  t.ok(on.on && r.id === 'bike' && !r.act && [0.12, 0.3].includes(r.near) && good(await clean()), 'calling the bike ends the game');
  on = await start();
  r = await run(() => { sim.menu.open('journal'); sim.advance(1); return { open: [T.rally.phase, Y.signs.look.some((l, i) => l.x > 0 && [1, 2, 6, 7, 8].includes(i))], listed: /Tennis rally.*a rally of \d+/.test(document.querySelector('.pane.journal').textContent) }; });
  await p.waitForTimeout(150); // the mouse is let go a moment later
  r = { ...r, ...(await run(() => { sim.menu.close(); sim.advance(0.3); return { act: sim.game.act?.title, phase: T.rally.phase }; })) };
  t.ok(on.on && r.open[0] === 'ready' && !r.open[1] && r.act === 'Tennis' && r.phase === 'ready' && r.listed, `the menu ends the rally, not the game, and the journal lists the best one ${JSON.stringify(r)}`);
  await run(() => { tap('KeyE'); });
  r = await clean();
  t.ok(good(r), `and E still puts everything back ${JSON.stringify(r)}`);

  // Walking off: whoever keeps going at the edge while no ball is in play.
  on = await start();
  r = await run(() => { sim.input.set('KeyS', true); let live = 0, s = 0; for (; s < 14 && sim.game.act; s += 1 / 30) { if (T.rally.phase === 'live') live = s; sim.advance(1 / 30); } const x = P.x, z = P.z; sim.advance(1); sim.input.set('KeyS', false); return { act: !!sim.game.act, live, s, on: Math.hypot(P.x - x, P.z - z) }; });
  t.ok(on.on && !r.act && r.s > r.live && r.on > 2, `walking away from the baseline ends it once the ball is lost, after ${r.s.toFixed(1)} s, and the feet go on ${JSON.stringify(r)}`);
  r = await clean();
  t.ok(good(r), `and that leaves nothing behind either ${JSON.stringify(r)}`);

  // For points against Irene: the question, the serve, the score in chalk, the card at the end, and Space for another one.
  r = await run(async () => {
    const h = sim.game.locals.list.find((l) => l.id === 'irene'); await sim.teleport(h.x, h.z, 0); sim.advance(1.4); window.T = mine('courts:29').tennis; window.Y = mine('courts:29').court;
    const c = Y.mate.spot, [x, z] = c.world(1.1, c.side * (c.w + 0.3)); stand(x, z, 0); sim.advance(0.4); const label = sim.game.prompts.current?.label; const on = await begin('Points'); const r = T.rally, first = r.server; r.pts = [6, 5]; r.skill = { ...r.skill, err: 0.9 };
    bot(200, (q) => q.done, 'good'); sim.advance(1); const card = document.querySelector('.card, .result'), text = [...document.querySelectorAll('body *')].filter((e) => /^(You win|Not this time)/.test(e.textContent) && !e.children.length).map((e) => e.textContent)[0];
    return { label, on, first, pts: r.pts, done: r.done, won: r.won, row: sim.store.data.counts['row:tennis'] ?? 0, best: sim.store.data.best['tennis-points'] ?? 0, text, keys: sim.game.act.keys.map((k) => k.label).join(), score: Y.signs.look[Y.signs.kinds.findIndex((k) => Array.isArray(k) && k[1] === 0)].x > 0, card: !!card };
  });
  t.ok(r.label === 'Play with Irene' && r.on === 'Tennis' && r.done && Math.max(...r.pts) >= 7 && /Again/.test(r.keys) && r.row === (r.won === 1 ? 1 : 0) && r.text && r.score, `for points against Irene: ${r.pts.join(' : ')}, "${r.text}", ${r.row} in a row`);
  r = await run(() => { tap('Space'); sim.advance(0.4); const o = { pts: T.rally.pts.join(), act: sim.game.act?.title }; tap('KeyE'); return o; });
  t.ok(r.pts === '0,0' && r.act === 'Tennis' && good(await clean()), 'Space begins another game, E ends it');

  // A controller: A is the racket, B the soft one, the left stick runs and aims, X stops.
  r = await run(async () => {
    const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] }, old = navigator.getGamepads, set = (i, on) => { B[i].pressed = on; B[i].value = on ? 1 : 0; };
    navigator.getGamepads = () => [G]; const o = {}, step = (s = 1 / 60) => sim.advance(s, 1 / 60);
    { const c = Y.mate.spot, [x, z] = c.world(1.1, c.side * (c.w + 0.3)); for (let i = 0; i < 20 && Y.mate.lent; i++) sim.advance(1); stand(x, z, 0); step(0.4); }
    set(2, true); step(0.05); set(2, false); step(0.05); await new Promise((r) => setTimeout(r, 30)); o.asked = !sim.game.question.root.hidden;
    G.axes[1] = 0; set(13, true); step(0.05); set(13, false); step(0.05); set(0, true); step(0.05); set(0, false); await new Promise((r) => setTimeout(r, 30)); step(3); o.act = sim.game.act?.title;
    const q = T.rally, h = new HM.Hand(HM.PEOPLE.good, Math.random), still = () => Object.create(q, { step: { value: () => {} } }); let best = 0, soft = false, tap = 0, now = false; // a tap lasts a few frames on any controller
    for (let s = 0; s < 60 && best < 6; s += 1 / 60) { now = false; if (tap && !--tap) set(0, false); const [x, z] = h.act(still(), () => { set(0, true); now = true; }, () => { if (now) tap = 4; else set(0, false); }, 1 / 60); G.axes[0] = z; G.axes[1] = -x; step(); best = Math.max(best, q.n); }
    set(0, false); for (let s = 0; s < 8 && !(q.phase === 'live' && q.turn === 1); s += 1 / 60) step(); set(1, true); step(0.05); soft = !!q.near.load?.soft; set(1, false); G.axes[0] = G.axes[1] = 0; step(0.05);
    set(2, true); step(0.05); set(2, false); step(0.3); navigator.getGamepads = old; step(0.1); return { ...o, best, soft, off: !sim.game.act };
  });
  t.ok(r.asked && r.act === 'Tennis' && r.best >= 6 && r.soft && r.off, `with a controller: a rally of ${r.best}, B is the soft stroke, X stops ${JSON.stringify(r)}`);

  // Twenty strokes unlock the sweater.
  r = await run(() => { said(); delete sim.store.data.best.tennis; sim.store.data.known = sim.store.data.known.filter((k) => k !== 'top:sweater'); sim.game.games.result('tennis', 20); const m = said(); sim.menu.open('look'); const e = [...document.querySelectorAll('.opts button')].find((q) => /Tennis sweater/.test(q.textContent)), h = [...document.querySelectorAll('.opts button')].find((q) => /Headband/.test(q.textContent)); const o = { m, can: !e.disabled, locked: h.disabled && /10 baskets/.test(h.textContent) }; e.click(); o.on = sim.store.data.look.top; sim.menu.close(); return o; });
  t.ok(/Tennis sweater/.test(r.m) && r.can && r.locked && r.on === 'sweater', `a rally of 20: "${r.m}", and the headband stays locked with its hint`);
  t.end(errs);
  await b.close();
})();
