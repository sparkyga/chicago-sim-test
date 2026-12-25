// Lincoln Park Zoo: the carousel, the window under the seal pool, and the cow. From start to end, left halfway, and left by teleport.
const { open, suite } = require('./lib.cjs');
const t = suite('zoo-rides');

(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, settings: { viewRadius: 320, shadows: false } });
  await p.evaluate(() => {
    window.go = async (x, z, yaw = 0, wait = 0.8) => { await sim.teleport(x, z, yaw); sim.advance(wait); };
    window.at = () => ({ x: sim.player.x, y: sim.player.y, z: sim.player.z });
    window.offer = () => sim.game.prompts.current?.label ?? '';
    window.act = () => sim.game.act?.title ?? null;
    window.things = () => { const own = new Set([...sim.game.sites.live.values()].map((v) => v.root)); return sim.stage.scene.children.filter((o) => !own.has(o) && !o.name.startsWith('zoo-lights')).length; }; // what is loose in the world, apart from places being built and taken down
    window.put = (o) => { Object.assign(sim.player, { vx: 0, vy: 0, vz: 0 }, o); sim.advance(0.3); };
  });

  // Carousel: up the steps on foot, one whole turn.
  let r = await p.evaluate(async () => {
    await go(1433.5, -168.4, -1.5);
    hold(['KeyW'], 4.7); const up = at();
    let l = ''; for (let i = 0; i < 14 && !/^Ride/.test(l); i++) { hold(['KeyW'], 0.25); l = offer(); }
    const xp = sim.store.data.xp, s = at(); tap('KeyE'); sim.advance(1); const title = act(), seat = at(); sim.advance(10); const half = at();
    let n = 0; while (act() && n++ < 60) sim.advance(0.5);
    sim.advance(1); const e = at();
    return { up, l, s, title, seat, half, n, e, xp: sim.store.data.xp - xp, act: act() };
  });
  t.ok(Math.abs(r.up.y - 7.3) < 0.1, `the steps lead up to the terrace (${r.up.y.toFixed(2)})`);
  const on = await p.evaluate(async () => { const out = []; for (const [x, z, y] of [[1448, -168, 7.3], [1380, -172, 6.24]]) { await go(1351, -194); await go(x, z, 0, 1.5); const a = at(); hold(['KeyW'], 1.2); out.push([a.y - y, Math.hypot(at().x - x, at().z - z)]); } return out; });
  t.ok(on.every(([d, m]) => Math.abs(d) < 0.1 && m > 1.5), `a teleport onto the terrace or into the pavilion ends on the floor, not under it (${on.map((v) => v.map((q) => q.toFixed(2)).join(' off, walked ')).join('; ')})`);
  t.ok(/^Ride the /.test(r.l) && /^On the /.test(r.title ?? ''), `an animal can be mounted (${r.l}, ${r.title})`);
  t.ok(r.seat.y > 7.7 && Math.hypot(r.half.x - r.seat.x, r.half.z - r.seat.z) > 6, `it goes round (${Math.hypot(r.half.x - r.seat.x, r.half.z - r.seat.z).toFixed(1)} m across after ten seconds)`);
  t.ok(r.act === null && r.n < 40 && Math.hypot(r.e.x - 1459, r.e.z + 166) > 6.7 && Math.abs(r.e.y - 7.3) < 0.1 && r.xp === 15, `after one turn the ride ends on the terrace, with 15 XP (${r.xp}, ${r.e.y.toFixed(2)})`);

  r = await p.evaluate(async () => {
    const near = async () => { await go(1448, -166, -1.57, 0.5); put({ x: 1452.6, z: -166, y: 7.54 }); let l = offer(); for (let i = 0; i < 30 && !/^Ride/.test(l); i++) { sim.advance(0.5); l = offer(); } return l; };
    await near(); window.said(); const n = things(); tap('KeyE'); sim.advance(6); const on = act(); tap('KeyE'); sim.advance(0.3); const off = { act: act(), ...at() };
    sim.advance(4); const y = at().y; hold(['KeyW'], 1); const m = at();
    const l2 = await near(); tap('KeyE'); sim.advance(5); const on2 = act(); await go(1291, -185, 3, 1);
    return { on, off, y, walked: Math.hypot(m.x - off.x, m.z - off.z), l2, on2, act2: act(), paid: /Rode the/.test(window.said()), more: things() - n, avatar: sim.game.avatar.root.position.distanceTo({ x: 1291, y: at().y, z: -185 }) };
  });
  t.ok(r.on && r.off.act === null && Math.abs(r.y - 7.3) < 0.1 && r.walked > 1, `E gets off halfway, onto the terrace (${JSON.stringify(r.off)})`);
  t.ok(/^Ride/.test(r.l2) && r.on2 && r.act2 === null && !r.paid && r.avatar < 3, `teleporting away ends the ride, and a second ride pays nothing (${JSON.stringify(r)})`);

  // Nobody walks through the wooden animals.
  r = await p.evaluate(async () => { await go(1448, -166, -1.57, 0.5); let least = 9; for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.2; put({ x: 1459 + Math.cos(a) * 7.4, z: -166 - Math.sin(a) * 7.4, y: 7.6, yaw: Math.atan2(Math.cos(a), -Math.sin(a)) }); hold(['KeyW'], 2.6); least = Math.min(least, Math.hypot(sim.player.x - 1459, sim.player.z + 166)); } return least; });
  t.ok(r > 1.95, `the drum in the middle is solid (${r.toFixed(2)} m)`);

  // Down to the window under the pool, along the gallery, out of the other door.
  r = await p.evaluate(async () => {
    await go(1274.7, -168.5, Math.PI); hold(['KeyW'], 0.9); const l = offer(), n = things(), R = sim.game.rooms, k = R.list?.length;
    tap('KeyE'); sim.advance(0.3); const inside = act(), y0 = at().y;
    let far = 0, steps = 0; const P = sim.player;
    while (act() && steps++ < 160) { const a = Math.atan2(P.z + 166.6, P.x - 1294.5); far = Math.max(far, Math.hypot(P.x - 1294.5, P.z + 166.6)); const tx = P.x < 1283 ? [1283.6, -157.4] : P.x > 1304.4 ? [1313, -157.3] : [1294.5 + Math.cos(a - 0.22) * 14.4, -166.6 + Math.sin(a - 0.22) * 14.4]; P.yaw = Math.atan2(P.x - tx[0], P.z - tx[1]); hold(['KeyW'], 0.2); }
    sim.advance(0.3);
    return { l, inside, y0, e: at(), steps, act: act(), more: things() - n, rooms: (R.list?.length ?? 0) - (k ?? 0), far };
  });
  t.ok(/underwater window/.test(r.l) && r.inside === 'Underwater window' && r.y0 < 4, `a door leads down to the underwater window (${r.l})`);
  t.ok(r.act === null && Math.hypot(r.e.x - 1314.6, r.e.z + 157.3) < 2.5 && r.more === 0 && r.rooms === 0, `the gallery comes out at the other door and is gone afterwards (${r.e.x.toFixed(0)}, ${r.e.z.toFixed(0)}, ${r.steps} steps)`);
  r = await p.evaluate(async () => {
    const door = async () => { await go(1274.7, -165.4, Math.PI, 0.5); tap('KeyE'); sim.advance(0.5); return act(); }, n = things(), out = {};
    out.a = await door(); hold(['KeyW'], 1); const xp = sim.store.data.xp; tap('KeyF'); sim.advance(0.3); out.xp = sim.store.data.xp - xp; tap('KeyE'); sim.advance(0.3); out.up = at(); out.off = act();
    out.b = await door(); await go(1351, -194, 0, 1); out.tele = act(); out.more = things() - n; return out;
  });
  t.ok(r.a && r.off === null && Math.hypot(r.up.x - 1274.7, r.up.z + 165.1) < 1.5 && r.xp === 10, `E goes back up, and F says hello to a seal (${r.xp} XP)`);
  t.ok(r.b && r.tele === null && r.more === 0, 'teleporting out of the gallery leaves nothing behind');

  // The cow in the dairy barn: walk in through the big door, fill the pail.
  r = await p.evaluate(async () => {
    await go(1358, 267, 0, 1); hold(['KeyW'], 4); const a = at();
    put({ x: 1358.9, z: 251.9 }); const l = offer(), xp = sim.store.data.xp, n = things(); tap('KeyE'); sim.advance(0.2); const title = act();
    for (let i = 0; i < 6; i++) hold(['KeyA'], 0.1); const cheat = sim.game.act.note;
    let k = 0; while (sim.game.act?.note !== 'A full pail' && k++ < 60) { hold([k % 2 ? 'KeyD' : 'KeyA'], 0.1); sim.advance(0.05); }
    const full = sim.game.act?.note; sim.advance(2.4);
    return { a, l, title, cheat, k, full, act: act(), xp: sim.store.data.xp - xp, more: things() - n, e: at() };
  });
  t.ok(r.a.z < 258 && Math.abs(r.a.y - 5.8) < 0.05, `the dairy barn is open and has a floor (${r.a.y.toFixed(2)})`);
  t.ok(r.l === 'Milk the cow' && r.title === 'Milking' && /6%/.test(r.cheat) && r.full === 'A full pail' && r.k < 20, `left and right fill the pail, one hand alone does not (${r.cheat}, then ${r.k} pulls)`);
  t.ok(r.act === null && r.xp === 15 && r.more === 0 && Math.abs(r.e.y - 5.8) < 0.1, `then the stool and the pail are put away (${r.xp} XP)`);
  r = await p.evaluate(async () => {
    const n = things(), xp = sim.store.data.xp, out = {};
    put({ x: 1358.9, z: 251.9 }); tap('KeyE'); sim.advance(0.2); hold(['KeyA'], 0.1); hold(['KeyD'], 0.1); out.a = act(); tap('KeyE'); sim.advance(0.2); out.off = act();
    tap('KeyE'); sim.advance(0.2); out.b = act() ?? offer(); await go(1351, -194, 0, 0.5); out.tele = act(); out.more = things() - n; out.xp = sim.store.data.xp - xp; return out;
  });
  t.ok(r.a === 'Milking' && r.off === null && r.tele === null && r.more <= 0 /* nothing stays behind; what belongs to the farm may go with it */ && r.xp === 0, `and it can be left at any time (${JSON.stringify(r)})`);

  // Pens on the farm are open, and animals are not air.
  r = await p.evaluate(async () => {
    const zoo = await import('/src/landmarks/zoo/pens.ts'), { inRing } = await import('/src/world/collision.ts'), bad = [];
    for (const [id, x, z, tx, tz] of [['cow', 1367.6, 281, 1373, 276.4], ['goat', 1342.3, 268, 1342.3, 261], ['pig', 1376, 317.4, 1383, 314.4], ['pony', 1375, 350.6, 1382, 355], ['chicken', 1339.8, 305.7, 1333.6, 305.7]]) {
      await go(x, z, Math.atan2(x - tx, z - tz), 0.6); hold(['KeyW'], 2.2);
      if (!inRing(new Float32Array(zoo.PENS[id].ring.flat()), sim.player.x, sim.player.z)) bad.push(id);
    }
    return bad;
  });
  t.ok(!r.length, `every pen on the farm has an open gate${r.length ? ', except ' + r.join(', ') : ''}`);

  t.end(errs);
  await b.close();
})();
