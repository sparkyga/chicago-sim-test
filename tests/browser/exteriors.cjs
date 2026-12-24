// Signs, statues, churches and small structures: things to do beside them, walls that hold, floors that carry.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open();
  const t = suite('exteriors');
  await p.evaluate(() => {
    window.go = async (x, z, tx, tz) => { await sim.teleport(x, z, Math.atan2(x - tx, z - tz)); sim.advance(0.6); said(); };
    window.face = (tx, tz) => { sim.player.yaw = Math.atan2(sim.player.x - tx, sim.player.z - tz); };
    window.label = () => sim.game.prompts.current?.label ?? '';
    window.at = () => { const P = sim.player; return [P.x, P.y, P.z]; };
  });

  // Small things to do: the prompt shows up, the first time pays 5 XP, the second time nothing.
  const small = await p.evaluate(async () => {
    const r = {};
    for (const [n, x, z, tx, tz] of [['toto', 308.2, -188.2, 306.95, -189.1], ['coin', -2229, -2591.6, -2229, -2590.4], ['drink', 1708.6, 871.9, 1707.55, 870.94], ['bell', -1172.6, 321.5, -1172.1, 320.2]]) {
      await go(x, z, tx, tz);
      const x0 = sim.store.data.xp, l = label(); tap('KeyE'); const m = said(), x1 = sim.store.data.xp; sim.advance(0.3); const again = label(); if (again === l) tap('KeyE');
      r[n] = { l, m, first: x1 - x0, second: sim.store.data.xp - x1 };
    }
    return r;
  });
  const LABEL = { toto: 'Rub Toto’s nose', coin: 'Leave a coin', drink: 'Drink from the fountain', bell: 'Ring the bridge bell' };
  for (const [k, v] of Object.entries(small)) t.ok(v.l === LABEL[k] && v.first === 5 && v.second === 0, `${k}: "${v.l}", ${v.first} XP, then ${v.second}`);

  const chess = await p.evaluate(async () => {
    const r = {}, box = () => !document.querySelector('.ask').hidden, xp = () => sim.store.data.xp, wait = () => new Promise((f) => setTimeout(f, 0));
    await go(2073.7, 961.4, 2073.68, 959.95); const x0 = xp(); r.l = label();
    tap('KeyE'); r.open = box(); tap('Digit2'); await wait(); r.wrong = [box(), xp() - x0, said()];
    sim.advance(0.2); tap('KeyE'); r.again = box(); sim.player.yaw = Math.PI; hold(['KeyW'], 4); await wait(); r.left = [box(), xp() - x0];
    await go(2073.7, 961.4, 2073.68, 959.95); tap('KeyE'); const o = box(); await sim.teleport(1790, 214, 0); await wait(); r.teleport = [o, box(), xp() - x0];
    await go(2073.7, 961.4, 2073.68, 959.95); tap('KeyE'); tap('Digit1'); await wait(); r.right = [box(), xp() - x0, said()]; sim.advance(1); r.after = label();
    return r;
  });
  t.ok(chess.l === 'Look at the chess board' && chess.open && chess.wrong[0] === false && chess.wrong[1] === 0 && chess.wrong[2].length > 5, `chess: a wrong move costs nothing (${chess.wrong[2]})`);
  t.ok(chess.again && !chess.left[0] && chess.left[1] === 0, 'chess: walking away closes the question');
  t.ok(chess.teleport[0] && !chess.teleport[1] && chess.teleport[2] === 0, 'chess: teleporting closes the question');
  t.ok(!chess.right[0] && chess.right[1] === 5 && chess.after !== 'Look at the chess board', `chess: the right move pays once (${chess.right[1]} XP) and the board is left alone`);

  // Through the Honeycomb along its axis, and not through its side.
  const comb = await p.evaluate(async () => {
    const A = [0.3275, 0.9449], c = [1462.85, 240.3], r = {};
    await go(c[0] - A[0] * 9, c[1] - A[1] * 9, c[0], c[1]); face(c[0], c[1]); hold(['KeyW'], 5.4);
    let [x, , z] = at(); r.through = (x - c[0]) * A[0] + (z - c[1]) * A[1];
    await go(c[0], c[1], c[0] + A[1] * 9, c[1] - A[0] * 9); face(c[0] + A[1] * 9, c[1] - A[0] * 9); hold(['KeyW', 'ShiftLeft'], 3);
    [x, , z] = at(); r.side = Math.abs((x - c[0]) * A[1] - (z - c[1]) * A[0]);
    return r;
  });
  t.ok(comb.through > 7, `walks through the Honeycomb (${comb.through.toFixed(1)} m past its middle)`);
  t.ok(comb.side > 1.5 && comb.side < 4.6, `its ribs hold (${comb.side.toFixed(1)} m from the middle)`);

  // Floors.
  const floors = await p.evaluate(async () => {
    const r = {};
    await go(1590, 300, 1588, 283); hold(['KeyW'], 4.6); r.up = at(); face(1610, 279); hold(['KeyW', 'ShiftLeft'], 3); r.grant = at();
    await go(2074.6, 966, 2074.6, 960); r.pavilion = at()[1] - sim.world.surface(2074.6, 966).y;
    await go(856.5, -3221.6, 845, -3222); hold(['KeyW'], 3.4); r.birds = [at()[1] - sim.world.surface(sim.player.x, sim.player.z).y, at()[0]];
    return r;
  });
  t.ok(floors.up[1] > 8.5 && floors.grant[1] > 8.5 && floors.grant[0] < 1597.5, `up from the lawn to Grant's terrace, and its parapet holds (y ${floors.up[1].toFixed(1)}, then ${floors.grant[1].toFixed(1)} at x ${floors.grant[0].toFixed(1)})`);
  t.ok(floors.pavilion > 0.05 && floors.pavilion < 1.2, `the Chess Pavilion has a floor (${floors.pavilion.toFixed(2)} m up)`);

  // The bridges of The 606 end at walls that hold, columns stand no nearer than the curbs, there is headroom, and the road between them stays open.
  const trail = await p.evaluate(async () => {
    const bad = [], W = sim.world, { CROSSINGS } = await import('/src/landmarks/exteriors/bloomingdale/line.ts');
    for (const [x, z] of [[-3096, 675], [-2488, 637.5], [-2285, 652], [-2184.5, 652], [-1881, 646], [-1577, 637.5]]) {
      await go(x, z + 24, x, z); hold(['KeyW', 'ShiftLeft'], 5.5); if (at()[2] > z - 12) bad.push(`${x}: no way through (z ${at()[2].toFixed(0)})`);
      const y = W.surface(x, z).y, c = CROSSINGS.find((q) => x > q.a[0] && x < q.b[0]);
      for (const [d, curb, wall] of [[-1, x - c.curb[0], x - c.a[0]], [1, c.curb[1] - x, c.b[0] - x]]) { let u = 0, room = 99; for (; u < 25 && !W.collision.resolve(x + d * u, z, y + 1, y + 1.6, 0.1, 0).hx; u += 0.1) room = Math.min(room, W.ceiling(x + d * u, z, y + 1.2) - W.surface(x + d * u, z).y); if (u < curb - 0.8 || u > wall + 0.3 || room < 2.5) bad.push(`${x} ${d < 0 ? 'west' : 'east'}: wall at ${u.toFixed(1)} m instead of ${wall.toFixed(1)}, ${room.toFixed(1)} m of headroom`); }
    }
    return bad;
  });
  t.ok(!trail.length, `six bridges of The 606 rest on walls and have a road between them ${trail.join(', ')}`);

  // Run at the front of each replaced building for a few seconds, through an open porch up to its doors. `dot` is how far it got towards the wall.
  const FRONTS = [['St. Michael', 762.5, 796, 762.5, 802.3], ['Moody Church', 1404, 911, 1412.4, 911], ['St. Alphonsus', -1146, -1763, -1155, -1763], ['St. Stanislaus', -1046, 1560, -1038, 1560], ['Holy Trinity', -1045, 1962.8, -1058.65, 1962.8], ['Orthodox cathedral', -2664, 1996.6, -2653, 1996.6], ['St. Mary', -1785, 472.3, -1803.7, 472.3], ['Chopin Theatre', -1395, 1855, -1395.1, 1864.8], ['The Robey', -2337.5, 1056, -2337.5, 1046.45], ['Flat Iron', -2252, 1056, -2252, 1064.9], ['Archbishop', 1769, 1011, 1777.9, 1011], ['Charnley', 1848, 1371, 1860.2, 1371], ['Salt Shed', -789.9, 1558.5, -779.6, 1557.1], ['Hideout', -1034.4, 700.2, -1038.7, 692.3], ['Terra Cotta Row', -509.6, -1710, -509.6, -1718.4]];
  const held = await p.evaluate(async (F) => {
    const r = [];
    for (const [n, x, z, tx, tz] of F) {
      await go(x, z, tx, tz); face(tx, tz); const s = at(); hold(['KeyW', 'ShiftLeft'], 3.2);
      const [X, , Z] = at(), l = Math.hypot(tx - s[0], tz - s[2]), d = ((X - s[0]) * (tx - s[0]) + (Z - s[2]) * (tz - s[2])) / l;
      r.push([n, +(d - l).toFixed(2), +l.toFixed(1), !!sim.game.sites.ready(X, Z)]);
    }
    return r;
  }, FRONTS);
  t.ok(held.every(([, d, l]) => d < 0.6 && d > -l * 0.85), `fronts hold: ${held.map(([n, d]) => `${n} ${d}`).join(', ')}`);

  // Land on roofs.
  const roofs = await p.evaluate(async () => {
    const r = {}; for (const [n, x, z] of [['stmichael', 763.2, 850], ['alphonsus', -1185, -1763], ['moody', 1440, 919], ['hideout', -1041, 688.2]]) { await go(x, z + 40, x, z); const g = sim.world.surface(x, z).y; r[n] = [+(sim.world.floor(x, z, 1e4).y - g).toFixed(1), +(sim.world.floor(x + 4, z + 4, 1e4).y - g).toFixed(1)]; } return r;
  });
  t.ok(roofs.stmichael[0] > 28 && roofs.stmichael[1] < roofs.stmichael[0] - 1 && roofs.alphonsus[0] > 26 && roofs.moody[0] > 24 && roofs.hideout[0] > 8, `roofs carry at their slope: ${JSON.stringify(roofs)}`);

  // Signs that come into being far away are painted over the next frames, those near a landing at once.
  const signs = await p.evaluate(async () => {
    const hidden = () => { let n = 0; const s = sim.game.sites.live.get('ext:lincolnave'); s?.root.traverse((o) => { if (o.isMesh && o.material.name === 'board' && !o.visible) n++; }); return s ? n : -1; };
    await go(-150, -640, 0, -700); sim.advance(5, 1 / 30); const far = hidden();
    await sim.teleport(1790, 214, 0); sim.advance(0.5); const G = sim.game, gone = hidden();
    G.goTo(-7, -698, { face: [4, -713] }); for (let i = 0; i < 2000 && !G.settled; i++) { sim.advance(0.05); await new Promise((r) => setTimeout(r, 4)); }
    return { far, gone, landed: G.settled, near: hidden() };
  });
  t.ok(signs.far === 0 && signs.gone === -1 && signs.landed && signs.near === 0, `signs are painted on the way (${signs.far} missing) and before a landing (${signs.near} missing)`);

  // Several places share one sheet of signs. Who suddenly stands at one of them must not see black boards because the middle of the sheet is far.
  const quarter = await p.evaluate(async () => {
    const r = []; for (const [n, x, z] of [['clark', -712, -3325], ['waveland', -361, -3226], ['addison', -364, -3022]]) { await sim.teleport(-1300, -2300, 0); sim.advance(0.5); await sim.teleport(x, z, 0); sim.advance(0.15, 0.05); let ok = false; sim.game.sites.live.get(`ext:${n}signs`)?.root.traverse((o) => { if (o.isMesh && o.visible) ok = true; }); r.push([n, ok]); }
    return r;
  });
  t.ok(quarter.every((q) => q[1]), `a shared sheet of signs is there at once at each of its places (${quarter.map((q) => q.join(' ')).join(', ')})`);

  // A group that is built before the map next to it has arrived is built again a moment later. Nobody may see it blink.
  const steady = await p.evaluate(async () => {
    const r = [], own = (id) => sim.stage.scene.children.filter((o) => o.name === id).length;
    for (const [id, from, to] of [['ext:latin', [1552, 1800], [1528.6, 962.3]], ['ext:dearborn', [1645, 700], [1643, 1027]], ['ext:latinmiddle', [1645, 700], [1650, 1000]]]) {
      await sim.teleport(...from); sim.advance(0.5); await sim.teleport(...to); const first = sim.game.sites.live.get(id); let least = 9, most = 0;
      for (let i = 0; i < 50; i++) { sim.advance(0.04, 0.04); await new Promise((f) => setTimeout(f, 2)); const n = own(id); least = Math.min(least, n); most = Math.max(most, n); }
      r.push([id.slice(4), least, most, sim.game.sites.live.get(id) !== first]);
    }
    return r;
  });
  t.ok(steady.every(([, least, most]) => least === 1 && most === 1), `houses stay in the picture while they are built again (${steady.map(([n, a, b, again]) => `${n} ${a} to ${b}${again ? ', built twice' : ''}`).join('; ')})`);

  // Trees and flowers of a landmark follow the season: its red maple is bare in January, its street trees go when it goes.
  const year = await p.evaluate(async () => {
    const S = sim.game.settings, roots = () => sim.stage.scene.children.filter((o) => o.name === 'ext:rowhouses'), size = () => { let n = 0; roots()[0]?.traverse((m) => { n += m.geometry?.index?.count ?? 0; }); return n / 3; };
    /** Another season. Two pictures are enough to make it known; then it may take a moment until the houses are built again. */
    const turn = async (q) => { S.season = q; sim.game.applySettings(); const old = roots()[0]; let least = 9; for (let i = 0; i < 16; i++) { if (i < 2) sim.draw(); sim.advance(0.1); await new Promise((f) => setTimeout(f, 20)); least = Math.min(least, roots().length); if (i > 2 && roots()[0] !== old) break; } return least; };
    const own = () => [...sim.world.grove.lots.keys()].filter((k) => k >= 1e6).length;
    await sim.teleport(1639, 1047.5); const a = await turn('summer'), full = size(), b = await turn('winter'), bare = size(); const c = await turn('summer'), again = size(), near = own();
    await sim.teleport(-2000, -2000); sim.advance(1); return { least: Math.min(a, b, c), full, bare, again, near, far: own() };
  });
  t.ok(year.least === 1 && year.bare < year.full - 300 && year.again === year.full, `the red maple on Dearborn is bare in winter (${year.full - year.bare} triangles of leaves), and the houses stay in the picture`);
  t.ok(year.near >= 1 && year.far === 0, `trees planted by a landmark come and go with it (${year.near} near by, ${year.far} far away)`);

  // What lamps throw on the walls is there after dark and left out by day, one mesh for each group.
  const pools = await p.evaluate(async () => {
    const state = () => ['ext:secondcity', 'ext:wells'].flatMap((id) => { const m = []; sim.game.sites.live.get(id)?.root.traverse((o) => { if (o.name === 'floods') m.push(o.visible); }); return m; });
    const at = async (time) => { sim.game.settings.time = time; sim.game.applySettings(); sim.advance(0.5); sim.draw(); sim.advance(0.5); return state(); };
    await go(1274, 985, 1253, 936); return { day: await at('noon'), night: await at('night'), again: await at('noon') };
  });
  t.ok(pools.day.length === 2 && pools.night.every((v) => v) && ![...pools.day, ...pools.again].some((v) => v), `light on the walls after dark only (noon ${pools.day}, night ${pools.night})`);

  // In winter the harbors are empty and the fountains are off.
  const winter = await p.evaluate(async () => {
    const n = async () => { await go(1000, -2560, 1000, -2700); sim.advance(2); const s = sim.game.sites.live.get('ext:belmontharbor'); let c = 0, dock = 0; s?.root.traverse((o) => { if (o.name === 'boats') c += o.count; else if (o.isInstancedMesh) dock += o.count; }); return [!!s, c, dock]; };
    const summer = await n(); const live = () => sim.game.sites.live.get('ext:belmontharbor'), was = live(); sim.game.settings.season = 'winter'; sim.game.applySettings(); sim.advance(0.5); sim.draw(); sim.advance(0.5); const swept = !!live() && live() !== was;
    const cold = await n(); await go(1708.6, 871.9, 1707.55, 870.94); return { summer, cold, swept, prompt: label() };
  });
  t.ok(winter.summer[1] > 40 && winter.swept && winter.cold[0] && winter.cold[1] === 0 && winter.cold[2] > 100 && winter.cold[2] === winter.summer[2] && winter.prompt === '', `boats: ${winter.summer[1]} in summer, ${winter.cold[1]} in winter, when ${winter.cold[2]} cleats and ladders stay on the docks, and no drink from a dry fountain`);
  t.end(errs);
  await b.close();
})();
