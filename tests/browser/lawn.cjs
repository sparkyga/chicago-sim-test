// Bags on five lawns: find the boards on foot, play a whole game with the keys, walk off in the middle.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open(), t = suite('lawn'), run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => p.evaluate((a) => sim.teleport(...a), [x, z, yaw]);
  await run(async () => {
    const at = (n) => import(new URL(`/src/landmarks/lawn/${n}.ts`, location.href).href);
    window.bags = await at('bags');
    window.P = sim.player; window.S = sim.store.data; window.G = sim.game; window.peek = () => G.act?.peek?.() ?? null; window.label = () => G.prompts.current?.label ?? '';
    window.walk = (x, z, near = 0.4, stop = null) => { for (let i = 0; i < 400; i++) { const d = Math.hypot(x - P.x, z - P.z); if (d < near || (stop && stop.test(label()))) return d; P.yaw = Math.atan2(P.x - x, P.z - z); hold(['KeyW'], Math.min(0.1, d / 4)); } return Math.hypot(x - P.x, z - P.z); };
    window.tick = () => new Promise((r) => setTimeout(r, 5));
    /** Open a menu and close it again, with time for the browser to hand the mouse back and forth. */
    window.glance = async (tab) => { const beat = () => new Promise((r) => setTimeout(r, 120)); sim.menu.open(tab); await beat(); sim.advance(0.3); sim.menu.close(); await beat(); sim.advance(0.5); return sim.input.active && !sim.menu.isOpen; };
    window.clean = () => { const g = sim.stage.scene.children; return !G.act && !g.find((o) => o.name === 'lawn-dots').visible && sim.stage.zoom === 0; };
    /** Hold the button for so many frames, then wait for the next throw. */
    window.press = (f, wait = 500) => { sim.input.set('Space', true); sim.advance(f / 60 + 0.001); sim.input.set('Space', false); sim.advance(0.3); for (let i = 0; i < wait; i++) { sim.advance(1 / 30, 1 / 30); const q = peek(); if (!q || q.phase === 'aim') return q; } window.stuck = true; return peek(); };
  });

  // Every pair of boards stands on open lawn, with somebody next to it.
  const lanes = await run(() => bags.LANES.map(({ id, x, z, a }) => ({ id, x, z, a })));
  for (const l of lanes) {
    await go(l.x + 6 * Math.sin(l.a), l.z + 6 * Math.cos(l.a), l.a + Math.PI / 2);
    const r = await run((l) => {
      sim.advance(0.5);
      const W = sim.world, c = Math.cos(l.a), s = Math.sin(l.a), at = (u, w) => [l.x + u * c + w * s, l.z - u * s + w * c], root = G.sites.live.get(`bags:${l.id}`)?.root, bad = [];
      if (!root) return { bad: ['not built'] };
      const y0 = W.surface(l.x, l.z).y; let low = 9, high = -9;
      for (const e of [-1, 1]) for (const u of [4.12, 5.3]) { const y = W.surface(...at(e * u, 0)).y; low = Math.min(low, y); high = Math.max(high, y); }
      for (let u = -6; u <= 6; u += 0.5) for (const w of [-1.2, 0, 1.2]) { const [x, z] = at(u, w), f = W.surface(x, z); if (f.water || [1, 2, 3, 4, 5].includes(f.cls)) bad.push(`ground class ${f.cls}`); if (Math.abs(w) > 1 && W.collision.blocked(x, z, f.y + 0.3, f.y + 1.6)) bad.push(`something solid at ${u}, ${w}`); }
      for (const c of W.chunks.values()) for (const p of c.solids.posts) { const dx = p.x - l.x, dz = p.z - l.z, u = dx * Math.cos(l.a) - dz * Math.sin(l.a), w = dx * Math.sin(l.a) + dz * Math.cos(l.a); if (Math.abs(u) < 6.5 && Math.abs(w) < 1.6) bad.push(`a post in the lane at ${u.toFixed(1)}, ${w.toFixed(1)}`); }
      let tri = 0, calls = 0; root.traverse((o) => { if (o.isMesh) { calls++; tri += (o.geometry.index.count / 3) * (o.isInstancedMesh ? o.count : 1); } });
      return { bad: [...new Set(bad)], drop: high - low, y0, tri, calls };
    }, l);
    t.ok(!r.bad.length && r.drop < 0.45, `bags at ${l.id}: clear lawn, ${(r.drop * 100 || 0).toFixed(0)} cm of slope, ${r.tri} triangles in ${r.calls} draw calls ${r.bad.slice(0, 3).join('; ')}`);
  }

  // A whole game at the beach, thrown by someone who has the timing but not perfectly.
  await go(1799, 268, 0);
  let r = await run(async () => {
    sim.advance(0.4); const far = label(); walk(1803.4, 270.6, 0.3, /bags/); const a = label(); tap('KeyE'); sim.advance(0.1); const ask = document.querySelector('.ask').textContent; tap('Digit1'); await tick(); sim.advance(5);
    const out = { far, a, ask, first: peek()?.phase, yaw: P.yaw, scores: [], most: 0, ends: new Set() };
    let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 60 && G.act && !window.stuck; i++) { out.ends.add(Math.round(P.x)); press(46 + Math.round((rnd() - 0.5) * 6)); const q = peek(); if (q) { out.scores.push([q.turn, q.you, q.them]); out.most = Math.max(out.most, q.thrown.length); } }
    for (let i = 0; i < 100 && G.act; i++) sim.advance(0.1);
    return { ...out, ends: [...out.ends].length, said: said(), best: S.best.bags, rounds: S.counts['rounds:bags'], clean: clean(), stuck: window.stuck && JSON.stringify(peek()) };
  });
  t.ok(r.far === '' && r.a === 'Play bags' && /Play a game/.test(r.ask) && r.first === 'aim', `walks up to the boards and is asked: "${r.ask}"`);
  const last = r.scores.at(-1) ?? [];
  t.ok(!r.stuck, `nobody waits for ever ${r.stuck || ''}`);
  t.ok(r.rounds >= 1 && /(You|They) win/.test(r.said) && last[0] <= 12, `a game runs to its end in ${last[0]} turns, "${(r.said.match(/(You|They) win[^|]*/) ?? [''])[0].trim()}"`);
  t.ok(r.best >= 1 && r.best <= 12 && r.ends >= 2 && r.clean, `throws from both ends, keeps the best turn (${r.best}) and clears up`);

  // Without an opponent, and away in the middle.
  r = await run(async () => { walk(1803.4, 270.6, 0.6, /bags/); tap('KeyE'); tap('Digit2'); await tick(); sim.advance(5); press(46); const one = peek(); tap('KeyV'); sim.advance(0.5); const eye = sim.stage.camera.position.y - P.y; press(20); const two = peek(); sim.input.set('Space', true); sim.advance(0.6); const on = await glance('journal'), three = peek(); sim.input.set('Space', false); sim.advance(0.1); press(46); const four = peek(), foot = S.camera.foot; tap('KeyE'); sim.advance(0.2); const tidy = clean(), x = P.x, z = P.z; hold(['KeyW'], 0.8); return { on, n1: one?.thrown.length, n2: two?.thrown.length, n3: three?.thrown.length, n4: four?.thrown.length, eye, foot, clean: tidy, walks: Math.hypot(P.x - x, P.z - z) > 1, journal: [...document.querySelectorAll('.quests li')].some((e) => /Bags/.test(e.textContent)) }; });
  t.ok(r.n1 === 1 && r.n2 === 2, 'just throwing needs nobody else');
  t.ok(r.on && r.n3 === 2 && r.n4 === 3, `the journal opened in the middle of a swing does not let go of the bag, the next swing does (${r.n3}, ${r.n4})`);
  t.ok(r.eye > 1.4 && r.eye < 2 && r.foot === 'first', 'V changes the view inside the game and not the setting for walking');
  t.ok(r.clean && r.walks && r.journal, `E ends it, the player walks on, the journal lists the game${r.clean && r.walks && r.journal ? '' : JSON.stringify(r)}`);
  r = await run(async () => { walk(1803.4, 270.6, 0.6, /bags/); tap('KeyE'); const open = !document.querySelector('.ask').hidden; for (let i = 0; i < 12; i++) { P.yaw = 1.2; hold(['KeyW'], 0.2); } return { open, closed: document.querySelector('.ask').hidden, act: !!G.act, at: [P.x, P.z], label: label() }; });
  t.ok(r.open && r.closed && !r.act, `walking away from the question closes it${r.open && r.closed && !r.act ? '' : JSON.stringify(r)}`);
  await run(async () => { walk(1803.4, 270.6, 0.6, /bags/); tap('KeyE'); tap('Digit1'); await tick(); sim.advance(5); sim.input.set('Space', true); sim.advance(0.75); sim.input.set('Space', false); sim.advance(0.6); });
  r = await run(() => { const q = peek(), air = q?.thrown.some((b) => b.at === 'air'); G.goTo(1500, 300); return { air, phase: q?.phase, at: q?.thrown.map((b) => b.at).join() }; });
  const away = await run(async () => { const t0 = performance.now(); do { sim.advance(1 / 30); await new Promise((q) => setTimeout(q, 10)); } while (!G.settled && performance.now() - t0 < 20000); sim.advance(0.5); return clean(); });
  t.ok(r.air && away, `teleporting away while a bag is in the air leaves nothing behind${r.air && away ? '' : JSON.stringify([r, away])}`);
  r = await run(() => { delete S.best.bags; S.known = S.known.filter((k) => k !== 'top:bags'); said(); G.games.result('bags', 11); const no = said(); G.games.result('bags', 12); const yes = said(); S.look.top = 'bags'; G.avatar.dress(S.look); sim.draw(); return { no, yes }; });
  t.ok(!/Bags tee/.test(r.no) && /New in Look: Bags tee/.test(r.yes), 'four in the hole earns the bags tee, once');

  t.end(errs);
  await b.close();
})();
