// The two long rides: The 606 end to end and the lakefront sprint, on the first bike, with everything that can interrupt them.
const { open, suite } = require('./lib.cjs');
const { bot } = require('../tools/bot.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { viewRadius: 440 } }), t = suite('rides');
  const run = (f, a) => p.evaluate(f, a);
  await bot(p);
  await run(async () => {
    const { TRAIL } = await import('/src/landmarks/jobs/trail.ts'), { ROUTE } = await import('/src/landmarks/jobs/sprint.ts');
    window.EAST = TRAIL.p.map(([x, z]) => [x, z]).filter(([x]) => x > -3040); window.WEST = [...TRAIL.p.map(([x, z]) => [x, z])].reverse(); window.TRAIL = TRAIL; window.ROUTE = ROUTE.p.map(([x, z]) => [x, z]); window.SPRINT = ROUTE;
    window.quest = (id) => sim.game.quests.has(id);
  });

  // ---- The 606. From the marker up the ramp and all the way east.
  let r = await run(async () => {
    const P = sim.player, res = {};
    sim.game.goTo(-3081, 669.5, { yaw: -Math.PI / 2 }); while (!sim.game.settled) { sim.advance(0.05); await new Promise((q) => setTimeout(q, 5)); }
    res.land = [P.x, P.z, Math.hypot(P.x + 3081, P.z - 669.5)]; sim.advance(0.2);
    sim.garage.summon('bike');
    const up = await journey([[P.x, P.z], [-3070, 669.5], [-3048, 669.4], [-3024, 669.4], [-3018, 672]], { top: 9 }); res.up = [up.done, P.y]; res.quiet = job();
    // On the way, look for anything standing on the pavement.
    const W = sim.world, posts = new Set(), look = () => { const v = Math.hypot(P.vx, P.vz) || 1, ux = P.vx / v, uz = P.vz / v; for (const k of [-0.8, 0, 0.8]) { const x = P.x + ux * 3 - uz * k, z = P.z + uz * 3 + ux * k; if (W.collision.resolve(x, z, P.y + 0.5, P.y + 1.6, 0.05, 0).hx) posts.add(`${x.toFixed(0)},${z.toFixed(0)}`); } return quest('trail606'); };
    const f = await journey([[-3018, 672], ...EAST], { fast: true, until: look }); sim.advance(0.1);
    return { ...res, posts: [...posts], f, done: quest('trail606'), best: sim.store.data.best.trail606, s: said(), job: job(), y: P.y };
  });
  t.ok(r.land[2] < 8 && r.up[0] && r.up[1] > 9 && r.quiet === null, `the marker leads to the foot of the ramp, and the ramp up to the trail (y ${r.up[1].toFixed(1)})`);
  t.ok(r.done && r.best > 100 && r.best < 170 && r.job === null && !r.f.bumps, `The 606 can be ridden from Western Avenue to Walsh Park: ${r.best} s, never more than ${r.f.worst.toFixed(1)} m off the line${r.done ? '' : `, stopped at ${r.f.at}`} (${r.s.split(' | ').pop()})`);
  t.ok(!r.posts.length, `nothing stands on its pavement${r.posts.length ? `: ${r.posts.slice(0, 8).join('; ')}` : ''}`);

  // Back again on request, with a stop in the street below, a skipped piece and a flight.
  r = await run(async () => {
    const P = sim.player, res = {}, W = sim.world;
    await sim.teleport(-1533.4, 590.4, 0); sim.advance(0.3); said(); res.o = prompt_(); tap('KeyE'); res.s = said();
    sim.garage.summon('bike');
    await journey([[P.x, P.z], ...WEST.slice(1, 8)], { fast: true }); res.on = job();
    // Off the side and along the street underneath: the count waits.
    const y = P.y; sim.garage.leave(true); sim.advance(0.2); P.x = -1800; P.z = 652; P.y = W.surface(P.x, P.z).y; sim.advance(0.1); res.jump = job();
    return { ...res, y };
  });
  t.ok(/Time yourself to Western Avenue/.test(r.o ?? '') && /clock starts/.test(r.s) && /0:.* of 1\.0 mi/.test(r.on ?? ''), `at the sign it can be started again in the other direction (${r.o}: ${r.on})`);
  t.ok(r.jump === null, 'a jump through the map ends it');
  r = await run(async () => {
    const P = sim.player, res = {}, W = sim.world;
    delete sim.store.data.quests.trail606; delete sim.store.data.best.trail606;
    await sim.teleport(-1531, 591, 0); sim.advance(0.3); sim.garage.summon('bike');
    // Slowly round the corner of the loop, where the railing of the first bridge begins.
    await journey([[P.x, P.z], ...WEST.slice(1, 9)], { top: 7, look: 4 }); const a = job(); sim.garage.leave(true); sim.advance(0.2);
    // Down the embankment on foot, and stand there.
    P.z += 9; P.y = W.surface(P.x, P.z).y; sim.advance(6); res.off = job(); const c = job(); sim.advance(4); res.wait = [c, job()];
    sim.advance(160); res.over = [job(), said()];
    return { a, ...res };
  });
  t.ok(/of 1\.0 mi/.test(r.a) && /Paused/.test(r.off) && r.wait[0] === r.wait[1] && r.over[0] === null && /stopped at 0\.[1-9]/.test(r.over[1]), `off the trail it pauses, and after a few minutes it lets go (${r.over[1]})`);

  // ---- Sprint. Slowly first, then with Shift.
  r = await run(async () => {
    const P = sim.player, res = {};
    sim.game.goTo(2190, 1888); while (!sim.game.settled) { sim.advance(0.05); await new Promise((q) => setTimeout(q, 5)); } sim.advance(0.2);
    walkTo(2190.6, 1887.4, 0.6, 6); res.o = prompt_(); tap('KeyE'); sim.advance(0.1); res.id = sim.garage.def?.id; res.s = said();
    const f = await journey([[P.x, P.z], ...ROUTE, [2134.5, 780]], { until: () => sim.store.data.best.sprint !== undefined }); sim.advance(0.1);
    return { ...res, best: sim.store.data.best.sprint, said: said(), done: quest('sprint'), len: SPRINT.length, f };
  });
  t.ok(r.o === 'Get on a bike' && r.id === 'bike' && r.best > 120 && r.best < 160 && !r.done && /Under 2:00 counts/.test(r.said), `without Shift it takes ${r.best} s for ${r.len.toFixed(0)} m, which is too slow (${r.said.split(' | ').pop()})`);
  r = await run(async () => {
    const P = sim.player;
    await sim.teleport(2191.2, 1888.4, 0); sim.advance(0.3); tap('KeyE'); sim.advance(0.1); said();
    await journey([[P.x, P.z], ...ROUTE, [2134.5, 780]], { fast: true, until: () => quest('sprint') }); sim.advance(0.1);
    return { best: sim.store.data.best.sprint, s: said(), done: quest('sprint'), job: job() };
  });
  t.ok(r.done && r.best > 80 && r.best < 108 && r.job === null, `with Shift it takes ${r.best} s and counts (${r.s.split(' | ')[0]})`);
  r = await run(async () => {
    const P = sim.player, res = {}, was = sim.store.data.best.sprint, start = async () => { await sim.teleport(2191.2, 1888.4, 0); sim.advance(0.3); tap('KeyE'); sim.advance(0.1); follow([[P.x, P.z], ...ROUTE], { fast: true, max: 6 }); };
    await start(); res.on = job(); tap('KeyE'); sim.advance(1); res.off = job(); sim.advance(8); res.gone = job();
    await start(); sim.garage.summon('jetpack'); sim.advance(9); res.swap = job();
    await start(); sim.game.goTo(-2275, 1200); sim.advance(0.05); res.tele = job();
    // Backwards over the line, or on foot: nothing starts.
    await sim.teleport(ROUTE[0][0], ROUTE[0][1] - 4, Math.PI); hold(['KeyW'], 3); res.foot = job(); await sim.teleport(ROUTE[1][0], ROUTE[1][1], Math.PI); sim.garage.summon('bike'); await journey([[P.x, P.z], ROUTE[0], [2191, 1897]], {}); res.back = job();
    return { ...res, same: was === sim.store.data.best.sprint };
  });
  t.ok(/2:00/.test(r.on) && /Back on the bike/.test(r.off) && [r.gone, r.swap, r.tele, r.foot, r.back].every((v) => v === null) && r.same, `getting off, another vehicle, a teleport, walking or going the wrong way leave nothing behind (${r.on})`);
  t.end(errs);
  await b.close();
})();
