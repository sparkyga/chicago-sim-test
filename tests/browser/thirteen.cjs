// The clock that strikes thirteen in the browser: shaders of what hangs in the air, the figures, the wheel, and that a still city stands still.
const { open, suite } = require('./lib.cjs');
(async () => {
  const t = suite('thirteen'), { b, p, errs } = await open({ w: 640, h: 360, settings: { time: 'night', weather: 'snow', season: 'winter' }, save: { tutorial: true, xp: 900 } });
  await p.evaluate(async () => {
    window.peek = (await import('/src/landmarks/thirteen.ts')).peek; window.P = sim.game.player; window.G = sim.game;
    window.until = (f, s = 60) => { for (let i = 0; i < s * 30 && !f(); i++) sim.advance(1 / 30, 1 / 30); return !!f(); };
    window.calls = () => { const i = sim.stage.renderer.info; i.autoReset = false; i.reset(); sim.stage.render(0, 2); const r = [i.render.calls, i.render.triangles]; i.autoReset = true; return r; };
    await sim.teleport(710.3, -3533.1, 1.2, 0); P.place(710.3, -3533.1, 1.2); sim.advance(1.5);
  });
  t.ok(await p.evaluate(() => { tap('KeyE'); return until(() => peek.stage === 'out', 45); }), 'thirteen strokes on the bench, and the city stands');
  t.ok(await p.evaluate(() => until(() => peek.stage === 'seek', 45) && !peek.ansel.he.hidden), 'the winder has come');
  const cost = await p.evaluate(() => { const f = peek.flock.root, a = peek.ansel.people.root, on = calls(); f.visible = a.visible = false; const off = calls(); f.visible = a.visible = true; return [on[0] - off[0], on[1] - off[1]]; });
  t.ok(cost[0] <= 8 && cost[1] <= 20000, `geese, gull, key and winder: ${cost[0]} draw calls, ${cost[1]} triangles`);
  // The same picture five seconds later.
  const differ = await p.evaluate(async () => {
    tap('KeyE'); sim.advance(2); P.place(700, -3500, 0); sim.advance(1); const c = sim.stage.camera, q = [c.position.clone(), c.rotation.clone()], cv = sim.stage.renderer.domElement, two = document.createElement('canvas'); two.width = 320; two.height = 180; const x = two.getContext('2d', { willReadFrequently: true });
    peek.ansel.people.root.visible = false; const shot = () => { c.position.copy(q[0]); c.rotation.copy(q[1]); G.avatar.root.visible = false; sim.stage.render(0, 2); x.drawImage(cv, 0, 0, 320, 180); return x.getImageData(0, 0, 320, 180).data; };
    for (let i = 0; i < 100 && !sim.world.beyond.settled(); i++) { sim.world.see(c.position); await new Promise((r) => setTimeout(r, 30)); } shot(); sim.advance(1); const A = shot(); sim.advance(5); const B = shot(); let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 30) n++; peek.ansel.people.root.visible = true; return n;
  });
  t.ok(differ < 60, `two pictures five seconds apart are the same but for ${differ} of 57600 points`);
  t.ok(await p.evaluate(() => { const n = peek.hang.rung; hold(['KeyW'], 5); sim.draw(); return peek.hang.rung > n; }), 'flakes ring and fall to dust');
  await p.evaluate(async () => { await sim.teleport(1246, -1500, 0, 0); sim.advance(1); }); t.ok(await p.evaluate(() => !G.holding && !peek.stage), 'a teleport starts the world again');
  // A minute of one's own, in every season, so that each shader is compiled once.
  for (const [season, kind] of [['winter', 'frost'], ['autumn', 'leaf'], ['summer', 'f']]) {
    const r = await p.evaluate(async ([season]) => { Object.assign(sim.settings, { season, weather: 'clear' }); G.applySettings(); sim.store.data.quests.thirteen = 1; delete sim.store.data.counts['thirteen:minute']; sim.advance(2); sim.draw(); const { EMOTES } = await import('/src/game/emotes.ts'); G.gesture(EMOTES.findIndex((e) => e.id === 'hold')); sim.advance(2); sim.draw(); const k = [G.holding, peek.hang.kind]; peek.minute.end(); sim.advance(3); return k; }, [season]);
    t.ok(r[0] && r[1].startsWith(kind), `"Hold it" in ${season}: ${r[1]}`);
  }
  const wheel = await p.evaluate(() => { sim.store.data.counts['thirteen:minute'] = Date.now(); sim.input.set('KeyT', true); sim.advance(0.5); const s = [document.querySelector('.wheel')?.textContent ?? '', G.choices().filter((c) => c.e.id === 'hold').map((c) => c.locked).join()]; sim.input.set('KeyT', false); sim.advance(0.3); return s; });
  t.ok(!/undefined|NaN/.test(wheel.join()) && /^In \d+ minutes/.test(wheel[1]), `the wheel says how long it takes: "${wheel[1]}"`);
  t.end(errs); await b.close();
})();
