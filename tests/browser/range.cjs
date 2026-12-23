// The driving range on Diversey: ten balls, five clubs, the upper deck, the nets and the ball picker.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ save: { xp: 0 } }), t = suite('range'), run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => p.evaluate((a) => sim.teleport(...a), [x, z, yaw]);
  await run(async () => {
    window.range = await import(new URL('/src/landmarks/lawn/range.ts', location.href).href);
    window.P = sim.player; window.S = sim.store.data; window.G = sim.game; window.peek = () => G.act?.peek?.() ?? null; window.label = () => G.prompts.current?.label ?? '';
    window.walk = (x, z, near = 0.4, stop = null) => { for (let i = 0; i < 500; i++) { const d = Math.hypot(x - P.x, z - P.z); if (d < near || (stop && stop.test(label()))) return d; P.yaw = Math.atan2(P.x - x, P.z - z); hold(['KeyW'], Math.min(0.1, d / 4)); } return Math.hypot(x - P.x, z - P.z); };
    window.glance = async (tab) => { const beat = () => new Promise((r) => setTimeout(r, 120)); sim.menu.open(tab); await beat(); sim.advance(0.3); sim.menu.close(); await beat(); sim.advance(0.5); return sim.input.active && !sim.menu.isOpen; };
    window.clean = () => { const g = sim.stage.scene.children; return { act: !G.act, dots: !g.find((o) => o.name === 'lawn-dots').visible, club: !g.some((o) => /^lawn-(putter|club)$/.test(o.name)), zoom: sim.stage.zoom === 0 }; };
  });
  const tidy = (c) => Object.entries(c).filter(([, v]) => !v).map(([k]) => k).join(', ');

  // The range: ten balls.
  await go(1235, -1553, 0);
  let r = await run(() => {
    sim.advance(0.4); walk(1231, -1564, 0.4); walk(1231.2, -1566.2, 0.2, /ten balls/); const a = label(); if (!a) return { a: `nothing at ${P.x.toFixed(1)}, ${P.y.toFixed(2)}, ${P.z.toFixed(1)}` }; tap('KeyE'); said();
    const swing = (f) => { sim.input.set('Space', true); sim.advance(f / 60 + 0.001); sim.input.set('Space', false); let far = 0; for (let i = 0; i < 700; i++) { sim.advance(1 / 30, 1 / 30); const q = peek(); if (!q) return { far, over: true }; if (q.x !== undefined) far = { x: q.x, z: q.z, net: q.net }; if (q.phase === 'aim' && i > 10) break; } return { far, q: peek() }; };
    const x0 = P.x, z0 = P.z, clean1 = swing(63), early = swing(54), late = swing(72), clubs = [];
    for (let i = 0; i < 4; i++) { tap('KeyS'); clubs.push(peek().club); }
    const wedge = swing(63); for (let i = 0; i < 4; i++) tap('KeyW');
    let n = 4; while (G.act && n++ < 14) swing(62 + (n % 3)); sim.advance(1);
    return { a, x0, z0, clean1, early, late, wedge, clubs, n, best: S.best.drive, rounds: S.counts['rounds:drive'], said: said(), c: clean() };
  });
  if (!r.clean1) { t.ok(false, `cannot get to a bay: ${r.a}`); t.end(errs); await b.close(); return; }
  const yd = (q) => Math.hypot(q.far.x - r.x0, q.far.z - r.z0) / 0.9144;
  t.ok(r.a === 'Hit ten balls' && yd(r.clean1) > 200, `a clean drive goes ${yd(r.clean1).toFixed(0)} yards`);
  t.ok(r.early.far.x > r.clean1.far.x + 4 && r.late.far.x < r.clean1.far.x - 4, `letting go early slices to the right (${(r.early.far.x - r.clean1.far.x).toFixed(0)} m), late hooks to the left (${(r.clean1.far.x - r.late.far.x).toFixed(0)} m)`);
  t.ok(r.clubs.join() === 'wood,hybrid,iron,wedge' && yd(r.wedge) < 80, `S goes through the clubs (${r.clubs.join(', ')}); a wedge goes ${yd(r.wedge).toFixed(0)} yards`);
  t.ok(r.best > 200 && r.best < 262 && r.rounds === 1 && /Ten balls/.test(r.said) && !tidy(r.c), `ten balls end the basket: longest ${r.best} yards ("${r.said.split(' | ')[0]}") ${tidy(r.c)}`);

  // Up the stairs, over the rail, along the nets, and home through the bays.
  r = await run(() => {
    walk(1239.4, -1552.5, 0.4); walk(1239.33, -1554.4, 0.3); walk(1238.46, -1562.9, 0.3); const up = P.y; walk(1238, -1566.6, 0.3, /ten balls/); const a = label(); P.yaw = 0; hold(['KeyW', 'ShiftLeft'], 1.5); const held = P.y;
    return { up, a, held };
  });
  t.ok(r.up > 6.7 && r.a === 'Hit ten balls' && r.held > 6.7, `the mapped steps lead to the upper deck at ${r.up.toFixed(2)} m, which has a rail and bays of its own`);
  r = await run(() => {
    const W = sim.world, out = [], ring = range.RANGE.net, inside = (x, z) => ring.reduce((on, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax ? !on : on; }, false); let through = 0;
    for (const [x, z, yaw] of [[1175, -1650, 1.57], [1290, -1700, -1.2], [1220, -1785, 0], [1200, -1595, 1.3]]) { P.place(x, z, yaw); const x0 = P.x, z0 = P.z; hold(['KeyW', 'ShiftLeft'], 4); if (!inside(x0, z0) || !inside(P.x, P.z)) through++; out.push(Math.hypot(P.x - x0, P.z - z0).toFixed(0)); }
    P.place(1232, -1590, Math.PI); hold(['KeyW'], 9); return { through, out, home: [P.x, P.y, P.z], floor: W.surface(P.x, P.z).y };
  });
  t.ok(!r.through, `the nets hold (stopped after ${r.out.join(", ")} m)`);
  t.ok(r.home[2] > -1562, 'whoever landed on the grass walks out through the bays');

  // A look at the map with the club in the air.
  r = await run(async () => { walk(1231, -1564, 0.4); walk(1231.2, -1566.2, 0.2, /ten balls/); tap('KeyE'); sim.advance(0.3); sim.input.set('Space', true); sim.advance(0.8); const on = await glance('map'), a = peek()?.left; sim.input.set('Space', false); sim.advance(0.2); const b = peek()?.left; sim.input.set('Space', true); sim.advance(63 / 60 + 0.001); sim.input.set('Space', false); sim.advance(0.5); const c = peek()?.left; tap('KeyE'); sim.advance(0.2); return { on, a, b, c, tidy: clean() }; });
  t.ok(r.on && r.a === 10 && r.b === 10 && r.c === 9 && !tidy(r.tidy), `opening the map in the middle of a swing hits nothing, the next swing does (${r.a}, ${r.b}, ${r.c}) ${tidy(r.tidy)}`);

  // The ball picker.
  r = await run(() => {
    walk(1231, -1564, 0.4); walk(1231.2, -1566.2, 0.2, /ten balls/); tap('KeyE'); const q = range.RANGE, b0 = q.bays.reduce((m, v) => (Math.hypot(v.x - P.x, v.z - P.z) < Math.hypot(m.x - P.x, m.z - P.z) ? v : m)), [cx, cz] = q.out(b0, 8, 0), c = G.sites.live.get('range').root.userData.cart, xp = S.xp;
    let hits = 0; for (let k = 0; k < 2; k++) { sim.input.set('Space', true); sim.advance(63 / 60 + 0.001); sim.input.set('Space', false); for (let i = 0; i < 400; i++) { c.x = cx; c.z = cz; c.hold = true; sim.advance(1 / 60); if (peek()?.phase === 'aim' && i > 20) break; } hits += S.counts.clank ?? 0; } c.hold = false;
    tap('KeyE'); sim.advance(0.2); return { hits, xp: S.xp - xp, gains: document.querySelector('.gains').textContent };
  });
  t.ok(r.hits === 2 && /ball picker/.test(r.gains), `hitting the ball picker pays once (+${r.xp} XP)`);

  t.end(errs);
  await b.close();
})();
