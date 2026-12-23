// Tennis: simulated players, a rally played through the keys, and every way to stop in the middle.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open(), t = suite('tennis');
  const run = (f, a) => p.evaluate(f, a);

  // People with slow and quick eyes play without the picture.
  const sims = await run(async () => {
    const { Rally, SWING, L } = await import('/src/landmarks/courts/rally.ts');
    let seed = 777; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.283185 * rnd());
    const play = (q) => {
      const r = new Rally(rnd); r.press();
      let seen = null, at = 0, press = 0, pz = 0, px = 0;
      while (r.phase !== 'over' && r.n < 200) {
        const m = r.near; let mx = 0, mz = 0;
        if (r.phase === 'live' && r.turn === 1 && r.path !== seen) { seen = r.path; at = r.t + q.react * (0.8 + 0.4 * rnd()); const due = r.path.when(m.x + 0.35) ?? r.t + 1.5, o = r.path.at(due); pz = o.z - (o.z > m.z ? 1 : -1) * 0.75 + gauss() * q.place; px = m.x; press = due - SWING + q.bias + gauss() * q.time; if (o.y < 0.45 || due > r.path.bounce(2) - 0.05) { px += 1.6; press -= 0.12; } }
        if (r.turn === 1 && seen && r.t > at) { if (Math.abs(pz - m.z) > 0.18) mz = Math.sign(pz - m.z); if (Math.abs(px - m.x) > 0.3) mx = Math.sign(px - m.x); if (press && r.t >= press) { r.press(); press = 0; } } else if (r.turn === -1 && Math.abs(m.z) > 0.3) { mz = -Math.sign(m.z) * 0.5; if (Math.abs(-L - 0.6 - m.x) > 0.3) mx = Math.sign(-L - 0.6 - m.x) * 0.5; }
        r.step(1 / 60, mx, mz);
      }
      return r.n;
    };
    const many = (q, n = 150) => Array.from({ length: n }, () => play(q)).sort((x, y) => x - y), share = (a, k) => a.filter((x) => x >= k).length / a.length;
    const a = many({ react: 0.5, time: 0.13, bias: 0.03, place: 0.6 }), c = many({ react: 0.42, time: 0.1, bias: 0.02, place: 0.45 }), d = many({ react: 0.3, time: 0.055, bias: 0, place: 0.25 });
    return { five: 1 - (1 - share(a, 5)) ** 2, new20: share(c, 20), mid: [a, c, d].map((x) => x[x.length >> 1]), good20: share(d, 20) };
  });
  const pc = (v) => `${Math.round(v * 100)}%`;
  t.ok(sims.five > 0.7, `a first-timer gets a rally of 5 within two tries in ${pc(sims.five)} of cases`);
  t.ok(sims.new20 > 0.02 && sims.new20 < 0.35 && sims.good20 > 0.6 && sims.mid[0] < sims.mid[1] && sims.mid[1] < sims.mid[2], `a rally of 20: ${pc(sims.new20)} of tries when new, ${pc(sims.good20)} with practice; usual lengths ${sims.mid.join(', ')}`);

  // Oz Park, from the path at the south.
  await run(async () => {
    window.P = sim.player;
    await sim.teleport(466, -22, 0); sim.advance(0.6);
    window.mine = () => { for (const [k, s] of sim.game.sites.live) if (k.startsWith('courts')) for (const m of s.root.children) if (m.userData.tennis) return { ...m.userData, root: s.root }; };
    window.T = mine().tennis; window.Y = mine().court;
    window.stand = (x, z, yaw = 0) => { P.x = x; P.z = z; P.y = sim.world.floor(x, z, P.y + 2).y; P.vx = P.vy = P.vz = 0; P.yaw = yaw; };
    window.cost = () => { const r = sim.stage.renderer, one = () => { sim.draw(); return [r.info.render.triangles, r.info.render.calls]; }, all = one(), o = mine().root; o.visible = false; const none = one(); o.visible = true; return [all[0] - none[0], all[1] - none[1]]; };
    window.keys = {}; window.set = (k, on) => { if (!!keys[k] !== on) { keys[k] = on; sim.input.set(k, on); } };
    /** Plays through the keys with an ordinary eye. */
    window.bot = (secs, stop, spread = 0.07) => {
      let seen = null, press = 0, pz = 0;
      for (let s = 0; s < secs; s += 1 / 60) {
        const r = T.rally, m = r.near;
        for (const k of ['KeyA', 'KeyD', 'Space']) set(k, false);
        if (r.phase === 'ready' || (r.phase === 'over' && r.t - r.since > 1)) { if (stop && r.phase === 'over') break; set('Space', true); } else if (r.phase === 'live' && r.turn === 1) {
          if (r.path !== seen) { seen = r.path; const due = r.path.when(m.x + 0.35) ?? r.t + 1.5, q = r.path.at(due); pz = q.z - (q.z > m.z ? 1 : -1) * 0.75; press = due - 0.15 + (Math.random() - 0.5) * spread; }
          if (r.t > r.path.legs[0].t + 0.3) { if (pz - m.z > 0.2) set('KeyD', true); else if (pz - m.z < -0.2) set('KeyA', true); }
          if (press && r.t >= press) { set('Space', true); press = 0; }
        }
        sim.advance(1 / 60);
      }
      for (const k of ['KeyA', 'KeyD', 'Space']) set(k, false);
    };
  });
  const fov = await run(() => Math.round(sim.stage.camera.fov)), past = await run(() => cost());
  t.ok(past[0] < 6000, `walking past costs ${past[0]} triangles in ${past[1]} draw calls`);

  // The net stops a walker, and so does its post.
  let r = await run(() => { const c = Y.mate.spot, [x, z] = c.world(-1.6, 1.5), [a, d] = c.dir(1, 0); stand(x, z, Math.atan2(-a, -d)); let best = -9; sim.input.set('KeyW', true); for (let i = 0; i < 60; i++) { sim.advance(1 / 30); best = Math.max(best, c.local(P.x, P.z)[0]); } sim.input.set('KeyW', false); return best; });
  t.ok(r < -0.3 && r > -0.6, `the net stops a walker ${(-r).toFixed(2)} m in front of it`);
  r = await run(() => { sim.advance(0.3); return { label: sim.game.prompts.current?.label, view: sim.store.data.camera.foot, near: sim.stage.camera.near, mate: Math.hypot(Y.mate.x - P.x, Y.mate.z - P.z) }; });
  t.ok(r.label === 'Take the racket' && r.mate < 16, `at the net: ${r.label}, the partner waits ${r.mate.toFixed(0)} m away`);

  r = await run(() => { said(); tap('KeyE'); const a = sim.game.act; sim.advance(3); return { title: a?.title, keys: a?.keys.map((k) => k.name + ' ' + k.label).join(), x: T.rally.near.x, far: T.rally.far.x, back: Math.hypot(...T.frame.local(sim.stage.camera.position.x, sim.stage.camera.position.z)), up: sim.stage.camera.position.y - P.y }; });
  t.ok(r.title === 'Tennis' && /Serve/.test(r.keys) && r.x < -11.5 && r.far > 10 && r.back > 18 && r.up > 3.5, `both jog to their baselines (${r.x.toFixed(1)}, ${r.far.toFixed(1)}), the picture comes from ${r.back.toFixed(0)} m behind the net and ${r.up.toFixed(1)} m up`);
  r = await run(() => { const x0 = P.x, z0 = P.z; hold(['KeyD'], 0.7); const d = [P.x - x0, P.z - z0], c = T.frame.court.dir(0, T.frame.end); hold(['ArrowLeft'], 0.7); return { side: d[0] * c[0] + d[1] * c[1], again: Math.hypot(P.x - x0, P.z - z0) }; });
  t.ok(r.side > 2 && r.again < 1.2, `D runs right ${r.side.toFixed(1)} m, the left arrow back`);

  r = await run(() => { let best = 0, tries = 0; const notes = []; for (; tries < 6 && best < 12; tries++) { bot(35, true); for (let k = 0; k < 900 && T.rally.phase === 'live'; k++) sim.advance(1 / 60); sim.advance(0.6); best = sim.store.data.best.tennis ?? 0; notes.push(sim.game.act.note); } return { best, tries, notes, rounds: sim.store.data.counts['rounds:tennis'], label: sim.game.act.keys[0].label }; });
  t.ok(r.best >= 12 && r.rounds === r.tries && r.label === 'Serve' && r.notes.some((q) => q.includes(`${r.best} strokes`)), `played through the keys until the ball is let go by: ${r.notes.join(' / ')}; best ${r.best}`);
  r = await run(() => { for (let k = 0; k < 900 && T.rally.phase === 'live'; k++) sim.advance(1 / 60); sim.advance(1); tap('Space'); sim.advance(7); const note = sim.game.act.note, phase = T.rally.phase; tap('Space'); sim.advance(0.3); return { note, phase, again: T.rally.phase }; });
  t.ok(/^Missed it, 2 strokes/.test(r.note) && r.phase === 'over' && r.again === 'toss', `a ball let go by: "${r.note}", and one tap serves again`);
  await run(() => { bot(3.2, false, 0.02); });
  const play = await run(() => cost());
  t.ok(play[0] < 25000 && play[1] <= 8, `playing costs ${play[0]} triangles in ${play[1]} draw calls`);

  // Stops in the middle of a rally.
  const clean = () => run(() => { sim.advance(1.2); const C = sim.stage.camera, a = Y.cast.at, q = [0, 1, 2, 3, 4].map((i) => a[i * 2].w); return { act: !!sim.game.act, near: C.near, fov: Math.round(C.fov), foot: sim.store.data.camera.foot, balls: q.reduce((x, y) => x + y, 0), cue: Y.cues.mesh.visible, eye: +(C.position.y - P.y).toFixed(1), on: +(P.y - sim.world.floor(P.x, P.z, P.y + 0.5).y).toFixed(2) }; });
  const good = (q) => !q.act && q.near === 0.12 && q.fov === fov && q.foot === 'first' && q.balls === 0 && !q.cue && q.eye === 1.7 && q.on === 0;
  await run(() => { const n = sim.store.data.counts['rounds:tennis']; window.rounds = n; bot(2.4, false, 0.02); tap('KeyE'); });
  r = await clean();
  t.ok(good(r) && (await run(() => sim.store.data.counts['rounds:tennis'] === rounds + 1)), `E in the middle of a rally puts everything back and counts it ${JSON.stringify(r)}`);
  const start = () => run(() => { const c = Y.courts[1], [x, z] = c.world(1.0, c.side * 5.2); stand(x, z, 0); sim.advance(0.4); tap('KeyE'); sim.advance(2.5); bot(1.6, false, 0.02); return { on: !!sim.game.act, end: T.frame?.end, court: T.frame?.court === c }; });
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
  t.ok(on.on && r.id === 'bike' && !r.act && r.near === 0.12 && good(await clean()), 'calling the bike ends the game');
  on = await start();
  r = await run(() => { sim.menu.open('journal'); sim.advance(1); return { open: [T.rally.phase, Y.cues.mesh.visible], listed: /Tennis rally.*a rally of \d+/.test(document.querySelector('.pane.journal').textContent) }; });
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

  // Twenty strokes unlock the sweater.
  r = await run(() => { said(); delete sim.store.data.best.tennis; sim.store.data.known = sim.store.data.known.filter((k) => k !== 'top:sweater'); sim.game.games.result('tennis', 20); const m = said(); sim.menu.open('look'); const e = [...document.querySelectorAll('.opts button')].find((q) => /Tennis sweater/.test(q.textContent)), h = [...document.querySelectorAll('.opts button')].find((q) => /Headband/.test(q.textContent)); const o = { m, can: !e.disabled, locked: h.disabled && /10 baskets/.test(h.textContent) }; e.click(); o.on = sim.store.data.look.top; sim.menu.close(); return o; });
  t.ok(/Tennis sweater/.test(r.m) && r.can && r.locked && r.on === 'sweater', `a rally of 20: "${r.m}", and the headband stays locked with its hint`);
  t.end(errs);
  await b.close();
})();
