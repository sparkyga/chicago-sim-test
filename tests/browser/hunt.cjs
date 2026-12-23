// The three old keys and the small door: found the way a player would, in the wrong order, stopped halfway, after a reload.
const { open, suite } = require('./lib.cjs');
const { bot, reload } = require('../tools/bot.cjs');

(async () => {
  // A save file somebody has been editing.
  const { b, p, errs } = await open({ settings: { viewRadius: 320 }, save: { tutorial: true, keys: ['hamlin', 'nonsense', 'hamlin', 7, null], door: 'yes', xp: 100 } }), t = suite('hunt');
  const run = (f, a) => p.evaluate(f, a), slots = () => run(() => { sim.advance(0.05); return document.querySelectorAll('.slots .slot.on').length; });
  await bot(p);
  let r = await run(() => ({ keys: sim.store.data.keys, door: sim.store.data.door }));
  t.ok(r.keys.join() === 'hamlin' && r.door === false && (await slots()) === 1, `odd entries in the save are dropped (${JSON.stringify(r)})`);

  // Beach. From the running path to the chest, let go halfway, then dig it out.
  r = await run(async () => {
    sim.store.data.keys = [];
    await sim.teleport(1990, 571.5, -2.4);
    const near = walkTo(2006.6, 574.3, 0.7), offer = (sim.advance(0.1), prompt_());
    lookAt(2007.8, 572.9);
    sim.input.set('KeyE', true); sim.advance(1.4); const half = sim.game.prompts.progress; sim.input.set('KeyE', false); sim.advance(1.5);
    const left = [sim.store.data.keys.length, sim.game.prompts.progress];
    walkTo(1996, 577); sim.advance(0.3); const away = prompt_();
    walkTo(2006.6, 574.3, 0.7); lookAt(2007.8, 572.9); said();
    const xp = sim.store.data.xp; hold(['KeyE'], 3.3);
    const now = [sim.store.data.keys.join(), sim.store.data.xp - xp];
    sim.advance(2.4); await new Promise((q) => setTimeout(q, 1200)); sim.advance(0.1);
    return { near, offer, half, left, away, now, said: said(), again: prompt_(), models: sim.stage.scene.children.length };
  });
  t.ok(r.near && r.offer === 'Dig' && r.half > 0.4 && r.left[0] === 0 && r.left[1] === 0, `a chest by the path can be dug at, and letting go gives nothing (${r.offer})`);
  t.ok(r.away !== 'Dig' && r.now[0] === 'beach' && r.now[1] === 50, `three seconds of digging give a key and 50 XP (${r.now})`);
  t.ok(/1 of 3/.test(r.said) && r.again !== 'Dig' && (await slots()) === 1, `it says so once and fills a slot (${r.said})`);
  await reload(p);
  r = await run(async () => { const k = sim.store.data.keys.join(); await sim.teleport(2006.6, 574.3, -1); sim.advance(0.3); return { k, offer: prompt_(), slots: document.querySelectorAll('.slots .slot.on').length }; });
  t.ok(r.k === 'beach' && r.offer !== 'Dig' && r.slots === 1, 'after a reload the key is still there and the chest stays open');

  // The door with one key.
  r = await run(async () => { await sim.teleport(-360, -3104, 1.5); const w = walkTo(-365.2, -3110.4, 0.5); lookAt(-367, -3110); sim.advance(0.1); const o = prompt_(); tap('KeyE'); const s = said(); hold(['KeyW'], 1.5); return { w, o, s, x: sim.player.x, act: !!sim.game.act }; });
  t.ok(r.w && r.o === 'Try the door' && /You have 1 key\./.test(r.s) && !r.act, `one key is not enough (${r.s})`);
  t.ok(r.x > -366.65 + 0.3, `nobody walks through the shut door or the wall (x ${r.x.toFixed(2)})`);

  // Hamlin Park: in through the gate, tip the basket, kick a ball, try the fence.
  r = await run(async () => {
    await sim.teleport(-2537, -1801.5, -1.5);
    const gate = [walkTo(-2529, -1801.7, 0.8), walkTo(-2515.4, -1805.5, 0.6), walkTo(-2514.5, -1807.8, 0.6), walkTo(-2514.7, -1809.6, 0.6)].every(Boolean); lookAt(-2513.9, -1808.8); sim.advance(0.2);
    const o = prompt_(); said(); tap('KeyE'); const k = sim.store.data.keys.join(); sim.advance(4.5); await new Promise((q) => setTimeout(q, 1200)); sim.advance(0.05);
    const s = said(), again = prompt_(), m = sim.game.sites.live.get('hunt-hamlin').root.children.find((q) => q.isInstancedMesh), a = m.instanceMatrix.array, W = sim.world, R = m.parent;
    let low = 1e9, high = -1e9, spread = 0, outside = 0;
    for (let i = 0; i < m.count; i++) { const [x, y, z] = [a[i * 16 + 12], a[i * 16 + 13], a[i * 16 + 14]], c = Math.cos(R.rotation.y), q = Math.sin(R.rotation.y), X = R.position.x + x * c + z * q, Z = R.position.z - x * q + z * c, h = R.position.y + y - W.surface(X, Z).y; low = Math.min(low, h); high = Math.max(high, h); spread = Math.max(spread, Math.hypot(x, z)); if (Math.abs(x) > 17.2 || Math.abs(z) > 16.8) outside++; }
    await sim.teleport(-2534.5, -1812, -Math.PI / 2); hold(['KeyW', 'ShiftLeft'], 1.5); const fence = sim.player.x;
    await sim.teleport(-2521, -1811, Math.PI); hold(['KeyW'], 2); const net = sim.player.z;
    return { gate, o, k, s, again, low, high, spread, outside, fence, net };
  });
  t.ok(r.gate && r.o === 'Look through the balls' && r.k === 'beach,hamlin' && /2 of 3/.test(r.s) && r.again !== r.o, `the basket at the tennis courts gives the second (${r.s})`);
  t.ok(r.low > 0.02 && r.high < 0.14 && r.spread > 5 && !r.outside, `30 balls lie on the court, up to ${r.spread.toFixed(1)} m away, none sunk or outside`);
  t.ok(r.fence < -2531 && r.net < -1807.9, `the fence and the net hold (x ${r.fence.toFixed(2)}, z ${r.net.toFixed(2)})`);

  // Walsh Park: a bucket under a bucket under a bucket.
  r = await run(async () => {
    await sim.teleport(-1531, 684, 1.2);
    const w = walkTo(-1544.5, 676.6, 0.7); lookAt(-1545.65, 675.65); sim.advance(0.2); said();
    const o = [prompt_()]; tap('KeyE'); const early = prompt_(); sim.advance(0.9); o.push(prompt_()); tap('KeyE'); sim.advance(0.9); o.push(prompt_()); const two = sim.store.data.keys.length, s1 = said();
    tap('KeyE'); const k = sim.store.data.keys.join(); sim.advance(2.5); await new Promise((q) => setTimeout(q, 1200)); sim.advance(0.05);
    return { w, o, early, two, s1, k, s: said(), end: prompt_() };
  });
  t.ok(r.w && r.o.join() === 'Lift the bucket,Lift that one too,And that one' && r.early === null && r.two === 2, `three buckets, one after the other (${r.s1})`);
  t.ok(r.k === 'beach,hamlin,walsh' && /3 of 3/.test(r.s) && r.end === null && (await slots()) === 3, `the last key names the place (${r.s})`);

  // The door with all three: teleport away early, then late, then see it through.
  const go = () => run(async () => { await sim.teleport(-364.9, -3110.2, 1.5); sim.advance(0.3); return prompt_(); });
  r = [await go(), ...(await run(async () => { tap('KeyE'); sim.advance(1.2); const on = !!sim.game.act; sim.game.goTo(-2275, 1200); return [on, !!sim.game.act, sim.store.data.door, sim.store.data.xp < 9999]; }))];
  t.ok(r[0] === 'Turn the three keys' && r[1] && !r[2] && !r[3] && r[4], 'teleporting away before the third lock changes nothing');
  r = [await go(), ...(await run(() => { tap('KeyE'); sim.advance(3.4); const d = sim.store.data; return [d.door, d.xp, d.keys.length]; }))];
  const cam = await run(async () => { sim.advance(3); const c = sim.stage.camera.position.clone(), a = sim.game.avatar.root.visible; await sim.teleport(-366.65 + 1.4, -3112.5, 1.2); sim.advance(0.4); const v = sim.stage.camera.position; return { away: Math.hypot(c.x - sim.player.x, c.z - sim.player.z), a, back: Math.hypot(v.x - sim.player.x, v.z - sim.player.z), act: !!sim.game.act }; });
  t.ok(r[1] === true && r[2] === 10000 && cam.a && !cam.act && cam.back < 0.1, `after the third lock it is open for good: ${r[2]} XP, and the camera comes back`);
  r = await run(() => { const { game } = sim, u = (id) => game.unlocked({ hunt: true, id }); return { goat: u('goat'), known: sim.store.data.known.length, offer: prompt_(), s: said(), arrive: document.querySelector('.arrive').textContent }; });
  t.ok(r.goat && r.known >= 14 && r.offer !== 'Turn the three keys', `the goat is unlocked and the door asks for nothing more (${r.s})`);
  await reload(p);
  r = await run(async () => {
    await sim.teleport(-364.6, -3112.6, 1.0); sim.advance(1); const x = prompt_();
    await sim.teleport(-340, -3080, 0); sim.advance(0.2); sim.garage.summon('goat'); const id = sim.garage.current?.def.id; sim.garage.retire(true);
    sim.advance(0.1); said(); sim.game.progress.gain(1); return { x, id, door: sim.store.data.door, quiet: said(), slots: document.querySelectorAll('.slots .slot.on').length };
  });
  t.ok(r.door && r.id === 'goat' && r.slots === 3 && r.quiet === '', `still open after a reload, the goat can be ridden, no late announcements (${r.quiet || 'quiet'})`);

  // Watched to the end, from a fresh save with the keys in another order.
  await reload(p, { v: 1, tutorial: true, keys: ['walsh', 'beach', 'hamlin'], xp: 40 });
  await go();
  r = await run(() => { tap('KeyE'); const seen = []; for (let i = 0; i < 100 && sim.game.act; i++) { sim.advance(0.1); const c = sim.stage.camera.position; seen.push(c.y); } sim.advance(0.2); const c = sim.stage.camera.position, P = sim.player; return { n: seen.length, low: Math.min(...seen), act: !!sim.game.act, back: Math.hypot(c.x - P.x, c.z - P.z), door: sim.store.data.door, s: said(), stuck: sim.world.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.5) }; });
  t.ok(r.n > 80 && r.n < 100 && !r.act && r.back < 0.1 && r.door && /goat tee/.test(r.s) && !r.stuck, `the whole scene takes ${(r.n / 10).toFixed(1)} s and hands the player back`);
  r = await run(() => { sim.advance(4); const P = sim.player, g = sim.game.sites.live.get('hunt-door'), post = g.solids.posts[0]; walkTo(post.x, post.z, 0.5, 3); return { d: Math.hypot(P.x - post.x, P.z - post.z), o: prompt_() }; });
  t.ok(r.d > 0.6 && r.o === 'Pat the goat', `the goat stands beside it and can be patted (${r.o})`);
  t.end(errs);
  await b.close();
})();
