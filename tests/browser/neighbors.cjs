// Five locals: where they stand, what they say, the two favors, and what happens in the wrong order.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { life: 1, viewRadius: 320, shadows: false }, save: { xp: 0 } }), t = suite('neighbors');
  const run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => p.evaluate((a) => sim.teleport(...a), [x, z, yaw]);
  await p.waitForFunction(() => sim.game.street.ready, null, { timeout: 150000 });
  await run(() => {
    window.P = sim.player; window.g = sim.game; window.C = () => sim.store.data.counts;
    window.who = (id) => g.locals.list.find((l) => l.id === id);
    window.spoken = () => { const l = sim.hud.told.filter((q) => q.who).pop(); return l ? l.who + l.text : ''; }; // not from the screen: there nine lines wait at most, and a fast machine talks faster than that
    /** Talk once: press E next to them and wait until they are done. */
    window.talk = () => { sim.advance(4, 1 / 30); for (let n = 0; n < 30 && !/^Talk to/.test(g.prompts.current?.label ?? ''); n++) sim.advance(0.5, 1 / 30); /* a long sentence takes its time */ sim.hud.waiting.length = 0; /* real time is too short here to show it all, and a tenth message in the queue is dropped */ const l = g.prompts.current?.label ?? ''; const xp = sim.store.data.xp; tap('KeyE'); return { l, xp: sim.store.data.xp - xp }; };
  });
  const ids = ['lorna', 'walt', 'bruno', 'paula', 'nadia'], front = { lorna: [-1.7, 0.4], walt: [-1.75, 0.6], bruno: [1.7, 0.3], paula: [-1.7, -0.5], nadia: [1.1, -1.3] };

  for (const id of ids) {
    const at = await run((id) => { const l = who(id); return [l.x, l.z, l.yaw]; }, id), [dx, dz] = front[id];
    await go(at[0] + dx, at[1] + dz);
    const r = await run(([id, dx, dz]) => {
      const l = who(id), W = sim.world, K = W.collision;
      P.yaw = Math.atan2(-(l.x - P.x), -(l.z - P.z));
      sim.advance(2.2, 1 / 30);
      const q = g.locals.figure(l), s = W.surface(l.x, l.z);
      if (!q) return { seen: false };
      const push = K.resolve(q.x + 0.1, q.z, q.y, q.y + 1.7, 0.34, 0.5), solid = Math.hypot(push.x - q.x, push.z - q.z) > 0.5; g.locals.body(l, null); // they are solid themselves
      const r = K.resolve(q.x, q.z, q.y, q.y + 1.7, l.mode === 'sit' ? 0.05 : 0.28, 0.5);
      g.locals.body(l, q.y);
      // Open ground in front, a path or pavement within three metres.
      let path = 9; for (let a = 0; a < 6.3; a += 0.2) for (let d = 0.4; d < 4; d += 0.2) { const c = W.surface(l.x + Math.cos(a) * d, l.z + Math.sin(a) * d).cls; if (c !== s.cls) path = Math.min(path, d); }
      const out = { seen: true, solid, free: Math.hypot(r.x - q.x, r.z - q.z), foot: Math.abs(q.y - s.y), path, water: s.water, near: Math.hypot(P.x - l.x, P.z - l.z), lines: [] };
      for (let n = 0; n < l.lines.length; n++) { const a = talk(); out.lines.push({ ...a, text: spoken() }); if (g.asking) { out.asked = document.querySelector('.ask')?.textContent; g.answer(null); } }
      const again = talk(); if (g.asking) g.answer(null);
      out.again = again.xp; out.way = g.waypoint;
      return out;
    }, [id, dx, dz]);
    const texts = (r.lines ?? []).map((l) => l.text);
    t.ok(r.seen && r.solid && r.free < 0.05 && r.foot < 0.12 && !r.water, `${id} stands on open ground (${r.free?.toFixed(2)}, ${r.foot?.toFixed(2)})`);
    t.ok(r.lines?.length >= 4 && r.lines.length <= 6 && new Set(texts).size === texts.length && r.lines.every((l) => /^Talk to /.test(l.l)), `${id} has ${r.lines?.length} different things to say`);
    t.ok(r.lines?.[0].xp === 20 && r.lines.slice(1).every((l) => l.xp === 5) && r.again === 0, `${id}: ${r.lines?.map((l) => l.xp).join(', ')} XP, then ${r.again}`);
    const long = texts.filter((s) => s.length > 190);
    t.ok(!long.length, `${id} keeps it short ${long}`);
    if (id === 'lorna' || id === 'nadia') t.ok(!!r.asked && !r.way, `${id} asks a favor, and takes no for an answer`);
  }

  // Take the favors on, get there, come back.
  for (const [id, x, z] of [['lorna', 1333, -526], ['nadia', 487, -190.5]]) {
    const at = await run((id) => { const l = who(id); return [l.x, l.z]; }, id), [dx, dz] = front[id];
    await go(at[0] + dx, at[1] + dz);
    let r = await run(async (id) => {
      const l = who(id); P.yaw = Math.atan2(-(l.x - P.x), -(l.z - P.z)); sim.advance(2, 1 / 30);
      for (let n = 0; n < 4 && !g.asking; n++) talk();
      const asked = !!g.asking; tap('Digit1'); await new Promise((r) => setTimeout(r, 0)); sim.advance(0.1);
      return { asked, way: g.waypoint, state: C()[`favor:${id}`], xp: sim.store.data.xp };
    }, id);
    t.ok(r.asked && r.way && Math.hypot(r.way.x - x, r.way.z - z) < 1 && r.state === 1, `${id}: a yes marks ${r.way?.label} on the map`);
    const xp = r.xp;
    // Halfway there and elsewhere in between, nothing happens.
    await go(-900, -2600); r = await run((id) => { sim.advance(1, 1 / 30); return { state: C()[`favor:${id}`], way: !!g.waypoint }; }, id);
    t.ok(r.state === 1 && r.way, `${id}: going somewhere else first keeps it open`);
    await go(x + 5, z + 3); r = await run((id) => { const c = { ...C() }, x0 = sim.store.data.xp; sim.advance(1, 1 / 30); const a = sim.store.data.xp - x0; sim.advance(3, 1 / 30); return { state: C()[`favor:${id}`], a, total: sim.store.data.xp, dry: !sim.world.surface(P.x, P.z).water, way: g.waypoint }; }, id);
    t.ok(r.state === 2 && !r.way, `${id}: done on arrival (${r.state}), the marker is gone`);
    const after = r.total;
    await go(x + 90, z); await go(x + 5, z + 3); r = await run(() => { sim.advance(1, 1 / 30); return sim.store.data.xp; });
    t.ok(r === after && after - xp >= 15, `${id}: 15 XP once (${after - xp} with what else was found there)`);
    await go(at[0] + dx, at[1] + dz);
    r = await run((id) => { const l = who(id); P.yaw = Math.atan2(-(l.x - P.x), -(l.z - P.z)); sim.advance(2, 1 / 30); talk(); const a = spoken(); talk(); if (g.asking) g.answer(null); return { a, b: spoken(), state: C()[`favor:${id}`] }; }, id);
    t.ok(r.state === 3 && r.a !== r.b && /went|told/i.test(r.a), `${id} says thanks once: ${r.a.slice(0, 60)}`);
  }

  // Walk away while a question is open; leave by teleport in the middle of a line.
  await go(-2222.5 + 1.1, 1128.45 - 1.3);
  let r = await run(async () => {
    delete C()['favor:nadia']; C()['met:nadia'] = 1; const l = who('nadia'); P.yaw = Math.atan2(-(l.x - P.x), -(l.z - P.z)); sim.advance(2, 1 / 30); talk();
    const open = !!g.asking, away = P.yaw + Math.PI; for (let k = 0; k < 6 && g.asking; k++) { P.yaw = away + (k * Math.PI) / 3; hold(['KeyW'], 4); } /* past her bookcart and the parked cars */ const closed = !g.asking;
    return { open, closed, state: C()['favor:nadia'] ?? 0 };
  });
  t.ok(r.open && r.closed && r.state === 0, 'walking off closes the question and takes nothing on');
  await go(-900, -2600);
  r = await run(() => { sim.advance(3, 1 / 30); return { figures: ['lorna', 'walt', 'bruno', 'paula', 'nadia'].filter((i) => g.locals.figure(who(i))).length, sites: ['lorna', 'walt', 'bruno', 'paula', 'nadia'].filter((i) => g.sites.live.has(i)) }; });
  t.ok(r.figures === 0 && r.sites.length === 0, `far away nothing of them is left (${r.sites})`);

  // Clothes for the weather, and the cost of it all.
  await go(797, -2810.4, -1.6);
  r = await run(() => {
    sim.advance(3, 1 / 30); const l = who('paula'), warm = l.folk.wear, S = sim.settings;
    S.season = 'winter'; sim.game.applySettings?.(); sim.advance(5, 1 / 30); const cold = l.folk.wear; S.season = 'summer'; sim.advance(5, 1 / 30);
    const back = l.folk.wear, I = sim.stage.renderer.info.render, k = g.sites.live.get('paula').root; sim.draw(); const on = [I.triangles, I.calls]; k.visible = false; const u = k.parent; k.removeFromParent(); sim.draw(); u.add(k);
    return { warm, cold, back, tri: on[0] - I.triangles, calls: on[1] - I.calls };
  });
  t.ok(!(r.warm & 8) && (r.cold & 8) && r.back === r.warm, 'coats when it is cold, and off again');
  t.ok(r.tri < 4000 && r.calls <= 5, `the dog costs ${r.tri} triangles and ${r.calls} draw calls`);
  t.end(errs);
  await b.close();
})();
