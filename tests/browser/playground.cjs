// The playground at Walsh Park, used as intended and otherwise; and what every site of the hunt and the jobs costs.
const { open, suite } = require('./lib.cjs');
const { bot } = require('../tools/bot.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { viewRadius: 260 } }), t = suite('playground');
  const run = (f, a) => p.evaluate(f, a);
  await bot(p);
  await run(() => {
    window.free = () => { const P = sim.player, W = sim.world, q = W.collision.resolve(P.x, P.z, P.y, P.y + 1.8, 0.3, 0.55); return Math.hypot(q.x - P.x, q.z - P.z) < 0.08 && W.floor(P.x, P.z, P.y + 0.6).y > P.y - 0.25; };
    window.cams = () => { const c = sim.stage.camera.position, P = sim.player; return Math.hypot(c.x - P.x, c.y - P.eyeY, c.z - P.z); };
    /** Up the steps on foot. */
    window.up = async () => { await sim.teleport(-1557, 674.4, -Math.PI / 2); const w = walkTo(-1551.35, 674.4, 0.35, 12); lookAt(-1548, 674.4); sim.advance(0.15); return w; };
  });

  // ---- Slide.
  let r = await run(async () => {
    const P = sim.player, w = await up(), y0 = sim.world.surface(-1557, 674.4).y, o = prompt_(), h = P.y - y0;
    tap('KeyE'); let s = 0, fast = 0, low = 1e9; while (sim.game.act && s < 8) { sim.advance(0.05); s += 0.05; fast = Math.max(fast, Math.abs(P.vx)); low = Math.min(low, P.y); }
    sim.advance(0.8); return { w, h, o, s, x: P.x, y: P.y - sim.world.surface(P.x, P.z).y, free: free(), cam: cams(), act: !!sim.game.act };
  });
  t.ok(r.w && r.h > 1.7 && r.o === 'Slide down', `up the steps to a deck ${r.h.toFixed(2)} m above the ground`);
  t.ok(r.s > 1.2 && r.s < 4.5 && r.x > -1546.4 && r.x < -1543 && r.y < 0.35 && r.free && r.cam < 0.1, `down the slide in ${r.s.toFixed(1)} s and onto the ground at its end`);
  r = await run(async () => {
    const P = sim.player, res = {};
    await up(); tap('KeyE'); sim.advance(0.9); tap('KeyE'); const off = !sim.game.act; sim.advance(1); res.off = [off, free(), cams() < 0.1, P.y - sim.world.surface(P.x, P.z).y];
    await up(); sim.store.data.camera.foot = 'third'; tap('KeyE'); sim.advance(0.8); const side = cams(); sim.game.goTo(-2275, 1200); for (let i = 0; i < 400 && !sim.game.settled; i++) { sim.advance(0.05); await new Promise((q) => setTimeout(q, 4)); } sim.advance(0.5); res.tele = [side, !!sim.game.act, cams()]; sim.store.data.camera.foot = 'first';
    await up(); tap('KeyE'); sim.advance(0.6); const a = !!sim.game.act; sim.input.active = false; sim.advance(2); sim.input.active = true; sim.advance(4); res.menu = [a, !!sim.game.act, free()];
    return res;
  });
  t.ok(r.off[0] && r.off[1] && r.off[2] && r.off[3] < 0.35, 'E halfway down steps off beside it');
  t.ok(r.tele[0] > 2 && !r.tele[1] && r.tele[2] < 5 && r.menu[0] && !r.menu[1] && r.menu[2], 'a teleport or a menu in the middle of it leaves nothing behind');

  // ---- Swings.
  r = await run(async () => {
    const P = sim.player, res = {};
    await sim.teleport(-1550.5, 666, 0); res.w = walkTo(-1550.5, 663.1, 0.3, 6); lookAt(-1550.5, 660); sim.advance(0.1); res.o = prompt_(); tap('KeyE'); res.act = sim.game.act?.title;
    // A child's way of doing it: hold the key all the time.
    const z0 = 662; let top = 0, y = 0; sim.input.set('Space', true); for (let i = 0; i < 700; i++) { sim.advance(1 / 20, 1 / 40); top = Math.max(top, Math.abs(P.z - z0)); y = Math.max(y, P.y); } sim.input.set('Space', false);
    res.top = top; res.y = y - sim.world.surface(-1550.5, 662).y;
    // Off at the front of the arc, still on the way forward.
    for (let i = 0, was = P.z; i < 200 && !(P.z < z0 - 0.55 && P.z < was - 0.01); i++) { was = P.z; sim.advance(1 / 30); } tap('KeyE'); const off = !sim.game.act; sim.advance(1.6); res.off = [off, free(), P.z - z0, P.y - sim.world.surface(P.x, P.z).y, cams() < 0.1];
    // And off again while it hardly moves.
    await sim.teleport(-1548.85, 666, 0); walkTo(-1548.85, 663.1, 0.3, 6); lookAt(-1548.85, 660); sim.advance(0.1); res.o2 = prompt_(); tap('KeyE'); sim.advance(0.6); tap('KeyE'); sim.advance(1); res.slow = [!sim.game.act, free(), Math.abs(P.z - z0)];
    await sim.teleport(-1550.5, 666, 0); walkTo(-1550.5, 663.1, 0.3, 6); lookAt(-1550.5, 660); sim.advance(0.1); tap('KeyE'); sim.advance(1); sim.garage.summon('bike'); res.bike = [!!sim.game.act, sim.garage.riding, said()]; tap('KeyE'); sim.advance(1); sim.garage.retire(true); res.end = [!!sim.game.act, free()];
    return res;
  });
  t.ok(r.w && r.o === 'Sit on the swing' && r.act === 'Swing' && r.top > 0.98 && r.top < 1.13 && r.y < 1.4, `pumping swings up to ${((Math.asin(Math.min(1, r.top / 1.2)) * 180) / Math.PI).toFixed(0)} degrees and no further`);
  t.ok(r.off[0] && r.off[1] && r.off[2] < -0.5 && r.off[2] > -6 && r.off[3] < 0.3 && r.off[4], `hopping off in front lands ${(-r.off[2]).toFixed(1)} m ahead, on the feet`);
  t.ok(r.slow[0] && r.slow[1] && r.end.join() === 'false,true', `getting off at once works as well, and nobody rides a bike on a swing (${r.bike[2] || r.bike.slice(0, 2)})`);

  // ---- Dome, from four sides and over the top.
  r = await run(async () => {
    const P = sim.player, X = -1551.2, Z = 690.3, res = [];
    for (const a of [0, 1.6, 3.1, 4.7]) { const c = Math.cos(a), s = Math.sin(a); await sim.teleport(X + c * 4, Z + s * 4, 0); sim.advance(0.2); const y0 = P.y; let hi = 0; P.yaw = Math.atan2(P.x - X, P.z - Z); sim.input.set('KeyW', true); for (let i = 0; i < 100 && Math.hypot(P.x - X, P.z - Z) > 0.35; i++) { sim.advance(0.05); } hi = P.y - y0; for (let i = 0; i < 100; i++) sim.advance(0.05); sim.input.set('KeyW', false); sim.advance(0.5); res.push([hi, Math.hypot(P.x - X, P.z - Z), free()]); }
    return res;
  });
  t.ok(r.every(([hi, d, ok]) => hi > 1.6 && hi < 2.4 && d > 2.6 && ok), `the climbing dome can be climbed from every side, ${r[0][0].toFixed(2)} m up, and left on the other`);

  // ---- What it all costs with the player in the middle of it.
  r = await run(async () => {
    const res = {};
    for (const [x, z, ...ids] of [[2004, 575, 'hunt-beach'], [-2514, -1804, 'hunt-hamlin'], [-1545, 678, 'hunt-walsh'], [-362, -3108, 'hunt-door'], [-1037, -2703, 'job-dibs'], [1294, -2402, 'job-buoys-board', 'job-buoys'], [1475, 270, 'job-rings'], [2190, 1888, 'job-sprint-start'], [-3078, 671, 'job-606-west']]) {
      await sim.teleport(x, z, 0); sim.advance(0.5);
      const live = ids.filter((i) => sim.game.sites.live.has(i)); if (live.length) res[live[0]] = cost(...live); else res[ids[0]] = { missing: [...sim.game.sites.live.keys()].join() };
    }
    return res;
  });
  for (const [k, c] of Object.entries(r)) if (c.missing !== undefined) t.ok(false, `${k} is there (live: ${c.missing})`);
  const L = Object.entries(r).filter(([, c]) => c.calls !== undefined);
  t.ok(L.every(([, c]) => c.calls <= 28 && c.tris < 30000 && c.build[0] < 60 && c.update < 0.3), `draw calls, triangles (shadows included), ms to build: ${L.map(([k, c]) => `${k.replace(/^\w+-/, '')} ${c.calls}/${c.tris}/${c.build[0]}`).join(', ')}`);
  t.end(errs);
  await b.close();
})();
