// Music Box Theatre: walls, rows and floors hold, the clock on the marquee is right, and what it all costs.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open(), t = suite('shows-walls'), run = (f, a) => p.evaluate(f, a);
  await run(async () => {
    const plan = await import('/src/landmarks/musicbox/plan.ts'), B = plan.builder(), P = sim.player;
    Object.assign(window, { B, P, G: sim.game, S: sim.store.data, plan });
    window.tick = () => new Promise((r) => setTimeout(r, 0));
    window.L = (x, z) => { const [X, , Z] = B.world(x, 0, z); return [X, Z]; };
    window.loc = () => B.local(P.x, P.y, P.z);
    window.ready = async () => { for (let i = 0; i < 400 && !G.sites.ready(P.x, P.z); i++) { sim.advance(1 / 30, 1 / 30); await tick(); } sim.advance(0.2); };
    window.go = async (x, z, dx = 1, dz = 0) => { await sim.teleport(...L(x, z), B.yaw(dx, dz)); await ready(); };
    // Walks to local points with the keys. Says where it got stuck.
    window.walk = (pts, limit = 14) => { let bad = ''; for (const [x, z] of pts) { const [X, Z] = L(x, z); let s = 0; while (Math.hypot(P.x - X, P.z - Z) > 0.3 && !bad) { P.yaw = Math.atan2(P.x - X, P.z - Z); hold(['KeyW'], 0.05); if ((s += 0.05) > limit) bad = `stuck at ${loc().map((v) => v.toFixed(1))} on the way to ${x}, ${z}`; } } sim.advance(0.2); return bad; };
  });

  // Walls, rows and the stage.
  let r = await run(async () => {
    await go(-5.4, 2.4); const bad = [], zone = () => { const [x, y, z] = loc(); return x > 17.5 && x < 35 && z > 0.4 && z < 36 ? 'hall' : x > 2.2 && x < 16.6 && z > 0.3 && z < 7.9 ? 'lobby' : x > 16.5 && x < 17.6 && z > 0.8 && z < 3.4 ? 'pass' : x > -0.6 && x < 2.3 && z > 0.6 && z < 7.6 ? 'doors' : 'out'; };
    const near = { hall: ['hall', 'pass'], pass: ['pass', 'hall', 'lobby'], lobby: ['lobby', 'pass', 'doors'], doors: ['doors', 'lobby', 'out'], out: ['out', 'doors'] };
    const dash = (x, z, a, s = 2) => { [P.x, P.z] = L(x, z); P.y = sim.world.floor(P.x, P.z, B.y + (x > 16.5 ? 1.2 : 0.4)).y; P.vx = P.vy = P.vz = 0; P.yaw = a; let was = zone(); for (let i = 0; i < s * 20; i++) { hold(['KeyW', 'ShiftLeft'], 0.05); const now = zone(), l = loc(); if (!near[was].includes(now)) bad.push(`${was} to ${now} at ${l.map((v) => v.toFixed(1))}`); if (now !== 'out' && (l[1] < -0.35 || l[1] > 1.6)) bad.push(`height ${l.map((v) => v.toFixed(1))}`); was = now; } };
    for (const [x, z] of [[22.36, 3], [22.36, 16], [30.0, 24], [18.3, 20], [34.1, 12], [26, 31], [18.6, 30.9], [34, 31]]) for (let i = 0; i < 9; i++) dash(x, z, (i / 9) * 6.283 + x);
    for (const [x, z] of [[4, 2.5], [11, 4.6], [15.4, 5]]) for (let i = 0; i < 9; i++) dash(x, z, (i / 9) * 6.283 + x, 1.5);
    for (const [x, z] of [[-3, -3], [-3, 4], [-3, 11], [-3, 25], [15, 30], [38, 10], [38, 28], [28, 41], [26, -2]]) for (let i = 0; i < 4; i++) dash(x, z, B.yaw(8 - x + i * 6, 6 - z + i * 5), 1.6);
    // Seat backs stop people; rows end at the aisles.
    const back = (() => { [P.x, P.z] = L(26, plan.ROW0 + 0.9 * 10 + 0.45); P.y = B.y + plan.floorAt(14.8); P.vx = P.vz = 0; P.yaw = B.yaw(0, 1); hold(['KeyW'], 1.5); return loc()[2]; })();
    return { bad, back };
  });
  t.ok(!r.bad.length, `walls hold inside and out ${r.bad.slice(0, 5).join(' | ')}`);
  t.ok(r.back < 15.6, `nobody walks through the rows (stopped at ${r.back.toFixed(1)})`);

  // The clock on the marquee, and what it all costs.
  r = await run(async () => { const { Board } = await import('/src/landmarks/musicbox/front.ts'), q = new Board(); q.tick(new Date('2026-07-01T23:50:00Z')); const a = q.next; q.tick(new Date('2026-01-01T06:15:00Z')); return { a, c: q.next }; });
  t.ok(/^7:00\sPM$/.test(r.a) && /^12:30\sAM$/.test(r.c), `next show by the clock in Chicago (${r.a}, ${r.c})`);
  r = await run(async () => {
    const count = () => { let tris = 0, calls = 2; for (const [id, s] of G.sites.live) if (/^musicbox/.test(id)) s.root?.traverseVisible((o) => { if (!o.isMesh) return; calls++; const g = o.geometry; tris += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); }); return [Math.round(tris), calls]; }; // two calls for the people
    await go(-5.4, 2.4); sim.advance(0.1); const door = count(); await go(-5.4, 30); sim.advance(0.1); const street = count(); await go(-5.4, 2.4); walk([[-0.6, 2.0], [4, 2.0], [12.4, 2.1], [18.4, 2.1], [22.36, 3.0], [22.36, 14]]); return { door, street, hall: count() };
  });
  t.ok(r.door[0] < 1e5 && r.door[1] <= 30 && r.hall[0] < 1e5 && r.hall[1] <= 30 && r.street[0] < 5e4, `triangles and draw calls at the doors ${r.door}, in the hall ${r.hall}, farther down the street ${r.street}`);
  t.end(errs);
  await b.close();
})();
