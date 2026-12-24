// Three of the small jobs from start to end: the lawn chair, the harbor slalom and the ring run. Also given up halfway, and done wrong.
const { open, suite } = require('./lib.cjs');
const { bot, reload } = require('../tools/bot.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { viewRadius: 440 } }), t = suite('jobs');
  const run = (f, a) => p.evaluate(f, a);
  await bot(p);

  // ---- Dibs. The chair first, the note later: the wrong order has to work too.
  let r = await run(async () => {
    const { SPOT, BLOWN } = await import('/src/landmarks/jobs/dibs.ts'), P = sim.player, W = sim.world, out = {};
    window.SPOT = SPOT; window.BLOWN = BLOWN;
    await sim.teleport(BLOWN.x + 6, BLOWN.z + 2.2, 1); sim.advance(0.3);
    const free = (x) => [...W.collision.near(x, SPOT.z, 0.4)].filter((q) => q.style === -1).length;
    out.gap = [SPOT.x - 6, SPOT.x - 3, SPOT.x, SPOT.x + 3, SPOT.x + 5.9].map(free);
    out.near = walkTo(BLOWN.x + 1.2, BLOWN.z + 0.9, 0.5, 8); lookAt(BLOWN.x, BLOWN.z); sim.advance(0.1);
    out.offer = prompt_(); said(); tap('KeyE'); sim.advance(0.3);
    out.held = !!sim.game.avatar.carrying; out.job = job(); out.xp = sim.store.data.xp;
    // Put it down on the sidewalk, get on the bike, come back for it.
    out.drop = prompt_(); tap('KeyE'); sim.advance(0.2); out.down = [!!sim.game.avatar.carrying, prompt_()];
    tap('KeyE'); sim.advance(0.2); tap('Digit1'); sim.advance(0.2); out.bike = [!!sim.game.avatar.carrying, sim.garage.riding]; tap('KeyE'); sim.advance(0.3); sim.garage.retire(true); sim.advance(0.2);
    out.again = prompt_();
    return out;
  });
  t.ok(r.gap[0] > 0 && r.gap[2] === 0 && r.gap[4] > 0, `there is a real gap between two parked cars (${r.gap})`);
  t.ok(r.near && r.offer === 'Pick up the lawn chair' && r.held && /ft to the empty space/.test(r.job), `the chair can be picked up without having read the note (${r.job})`);
  t.ok(r.drop === 'Put the chair down' && !r.down[0] && r.down[1] === 'Pick up the lawn chair' && !r.bike[0] && r.bike[1] && r.again === 'Pick up the lawn chair', 'it can be put down anywhere, and getting on a bike drops it');
  r = await run(async () => {
    tap('KeyE'); sim.advance(0.2); const held = !!sim.game.avatar.carrying;
    sim.game.goTo(-2275, 1200); const now = [!!sim.game.avatar.carrying]; sim.advance(0.1); now.push(!!sim.game.avatar.carrying, job());
    await sim.teleport(BLOWN.x + 1.4, BLOWN.z + 1, 1); sim.advance(0.4);
    const back = prompt_(), chairs = sim.stage.scene.children.filter((o) => o.rotation?.order === 'YXZ' && o.type === 'Group').length;
    return { held, now, back, chairs };
  });
  t.ok(r.held && !r.now[1] && r.now[2] === null && r.back === 'Pick up the lawn chair' && r.chairs === 1, 'teleporting with it sends it back to where the wind left it');
  r = await run(async () => {
    lookAt(BLOWN.x, BLOWN.z); tap('KeyE'); sim.advance(0.2);
    const w = [walkTo(-1000, -2697.4, 1, 20), walkTo(-1031, -2697.6, 1, 20), walkTo(SPOT.x - 2, -2698.2, 0.6, 12), walkTo(SPOT.x - 2, -2703.8, 0.8, 12), walkTo(SPOT.x + 1, SPOT.z + 1.7, 0.6, 8)]; sim.advance(0.1);
    const o = prompt_(), xp = sim.store.data.xp; said(); tap('KeyE'); sim.advance(0.3);
    return { w, o, at: [sim.player.x, sim.player.z].map((v) => v.toFixed(1)).join(' '), done: sim.game.quests.has('dibs'), gain: sim.store.data.xp - xp, s: said(), job: job(), next: prompt_(), hands: !!sim.game.avatar.carrying };
  });
  t.ok(r.w.every(Boolean) && r.o === 'Put the chair down' && r.done && r.gain >= 150 && r.job === null && !r.hands, `carried back on foot and put between the cars (${r.s.split(' | ')[0]}; ways ${r.w.map(Number).join('')}, ${r.at}, offered: ${r.o})`);

  // ---- Slalom. Out from the pier, once with a buoy on the wrong side, once clean.
  r = await run(async () => {
    const { BUOYS } = await import('/src/landmarks/jobs/buoys.ts'), G = [1388, -2437], pts = [G, ...BUOYS, G];
    const way = (i) => { const a = pts[i - 1], c = pts[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [(c[0] - a[0]) / l, (c[1] - a[1]) / l]; };
    window.course = (off, wrong = []) => [G, ...BUOYS.map(([x, z], i) => { const w = way(i + 1), s = (i % 2 ? 1 : -1) * (wrong.includes(i) ? -1 : 1); return [x - w[1] * s * off, z + w[0] * s * off]; }), G, [1355, -2452]];
    window.toPier = async () => { await sim.teleport(1294, -2402.5, 0); sim.advance(0.3); };
    const dry = BUOYS.filter(([x, z]) => !sim.world.surface(x, z).water).length;
    await toPier(); const o = prompt_(); said(); tap('KeyE'); sim.advance(0.4);
    const ride = sim.garage.def?.id, way0 = job();
    const f = pilot(course(5.5, [2]), { max: 150, until: () => sim.store.data.best.buoys !== undefined }); sim.advance(0.1);
    return { dry, o, ride, way0, t: f.t, best: sim.store.data.best.buoys, s: said(), done: sim.game.quests.has('buoys'), job: job() };
  });
  t.ok(r.dry === 0 && r.o === 'Take a boat out' && r.ride === 'boat' && /yellow gate/.test(r.way0), `the board on the pier hands out a boat (${r.way0})`);
  t.ok(r.best > 40 && r.best < 110 && /1 on the wrong side/.test(r.s) && r.done && r.job === null, `ten buoys in ${r.best} s, one on the wrong side costs 5 s (${r.s.split(' | ')[0]})`);
  r = await run(async () => {
    const was = sim.store.data.best.buoys, res = {};
    await toPier(); tap('KeyE'); sim.advance(0.3); pilot(course(5.5), { max: 14 }); res.mid = job(); tap('KeyE'); sim.advance(1); res.off = [sim.garage.riding, job()]; sim.advance(5); res.after = job();
    await toPier(); tap('KeyE'); sim.advance(0.3); pilot(course(5.5), { max: 14 }); sim.game.goTo(-2275, 1200); sim.advance(0.05); res.tele = job();
    await toPier(); tap('KeyE'); sim.advance(0.3); pilot(course(5.5), { max: 14 }); const a = job(); sim.input.active = false; sim.advance(5); sim.input.active = true; const c = job(); res.menu = [a, c]; tap('Backspace'); sim.advance(0.05); res.back = [job(), said()];
    res.same = sim.store.data.best.buoys === was;
    return res;
  });
  t.ok(/of 10/.test(r.mid) && !r.off[0] && /Back in the boat/.test(r.off[1]) && r.after === null, `leaving the boat ends it after a few seconds (${r.off[1]})`);
  t.ok(r.tele === null && r.menu[0] === r.menu[1] && r.back[0] === null && r.same, `so do a teleport and Backspace, and a menu stops the clock (${r.menu[1]})`);

  // ---- Rings.
  r = await run(async () => {
    const { RINGS } = await import('/src/landmarks/jobs/rings.ts'); window.RINGS = RINGS;
    const W = sim.world, res = {};
    await sim.teleport(1478, 271, 0); sim.advance(0.4);
    // Nothing solid inside any ring.
    res.solid = RINGS.filter(([x, y, z]) => { for (let a = 0; a < 6.28; a += 0.5) for (const k of [0, 3.3]) if (W.collision.blocked(x + Math.cos(a) * k, z + Math.sin(a) * k, y - 3, y + 3)) return true; return W.surface(x, z).y > y - 4; }).length;
    res.o = prompt_(); tap('KeyE'); sim.advance(0.3); res.id = sim.garage.def?.id; said();
    const f = fly(RINGS, { max: 140, until: () => sim.store.data.best.rings !== undefined }); sim.advance(0.1);
    return { ...res, f, best: sim.store.data.best.rings, s: said(), done: sim.game.quests.has('rings'), job: job() };
  });
  t.ok(r.solid === 0 && r.o === 'Put on the jetpack' && r.id === 'jetpack', 'the rings hang in free air, and the board has a jetpack');
  t.ok(r.best > 20 && r.best < 75 && r.done && r.job === null, `eleven rings at walking-pilot speed in ${r.best} s of 75 (${r.s.split(' | ')[0]})`);
  r = await run(async () => {
    const res = {};
    await sim.teleport(1478, 271, 0); sim.garage.summon('jetpack'); sim.advance(0.2); fly(RINGS.slice(0, 3), { max: 60 }); res.mid = job(); said(); tap('KeyE'); sim.advance(0.1); res.e = [job(), said(), sim.garage.riding];
    // Around the outside of the second ring: it stays the next one.
    await sim.teleport(1478, 271, 0); sim.garage.summon('jetpack'); sim.advance(0.2); fly(RINGS.slice(0, 1), { max: 60 }); const [x, y, z] = RINGS[1]; fly([[x + 7, y, z + 4], [x - 4, y, z + 22]], { max: 40, near: 2 }); res.miss = job();
    const g = sim.stage.scene.children.length; sim.garage.forget(); await sim.teleport(-2275, 1200, 0); sim.advance(0.3); res.gone = [job(), sim.garage.current];
    return res;
  });
  t.ok(/of 11/.test(r.mid) && r.e[0] === null && /stopped/.test(r.e[1]) && r.e[2], `E in mid-air ends the run, not the flight (${r.e[1]})`);
  t.ok(/2 of 11/.test(r.miss) && r.gone[0] === null, `flying past a ring does not count it (${r.miss})`);

  // ---- Reload: what was done stays done.
  await reload(p);
  r = await run(async () => { const { SPOT } = await import('/src/landmarks/jobs/dibs.ts'), P = sim.player, stand = (z) => { P.x = SPOT.x; P.z = SPOT.z + z; sim.advance(0.3); return prompt_(); }; await sim.teleport(SPOT.x, SPOT.z + 1.3, 0); sim.advance(0.5); const seat = stand(1.3), o = stand(-1.35); said(); tap('KeyE'); const d = sim.store.data; return { o, seat, s: said(), q: ['dibs', 'buoys', 'rings'].every((k) => sim.game.quests.has(k)), best: [d.best.buoys, d.best.rings], job: job() }; });
  t.ok(r.q && r.o === 'Move the chair' && r.seat === 'Sit down' && r.best.every((v) => v > 0) && r.job === null, `after a reload the chair is where it belongs, to be moved from the sidewalk and to be sat on from the street (${r.s} | ${r.o} | ${r.seat})`);
  t.end(errs);
  await b.close();
})();
