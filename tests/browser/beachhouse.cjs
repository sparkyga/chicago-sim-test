// North Avenue Beach House: through the ground floor, up the funnel, to the wheel, down the outer stairs, onto the sand, and the same place in winter.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open(), t = suite('beachhouse'), run = (f, a) => p.evaluate(f, a);
  await run(async () => {
    const { builder, FUNNELS, MAIN, low, half, inner, wall, STAIR, BACK, SHIP } = await import('/src/landmarks/beachhouse/plan.ts'), { TOWELS, CHAIRS } = await import('/src/landmarks/beachhouse/sand.ts'), B = builder(), P = sim.player;
    Object.assign(window, { B, P, G: sim.game, S: sim.store.data, FUNNELS, MAIN, low, half, inner, wall, STAIR, BACK, SHIP, TOWELS, CHAIRS });
    window.tick = () => new Promise((r) => setTimeout(r, 0));
    window.L = (x, z) => { const [X, , Z] = B.world(x, 0, z); return [X, Z]; };
    window.loc = () => B.local(P.x, P.y, P.z);
    window.ready = async () => { for (let i = 0; i < 400 && !G.sites.ready(P.x, P.z); i++) { sim.advance(1 / 30, 1 / 30); await tick(); } sim.advance(0.2); };
    window.go = async (x, z, dx = -1, dz = 0) => { await sim.teleport(...L(x, z), B.yaw(dx, dz)); await ready(); };
    // Walks to local points with the keys. Says where it got stuck.
    window.walk = (pts, limit = 14) => { let bad = ''; for (const [x, z] of pts) { const [X, Z] = L(x, z); let s = 0; while (Math.hypot(P.x - X, P.z - Z) > 0.3 && !bad) { P.yaw = Math.atan2(P.x - X, P.z - Z); hold(['KeyW'], 0.05); if ((s += 0.05) > limit) bad = `stuck at ${loc().map((v) => v.toFixed(1))} on the way to ${x}, ${z}`; } } sim.advance(0.2); return bad; };
    window.prompt = () => { sim.advance(1 / 30); return G.prompts.current?.label ?? ''; };
    window.spiral = (cx, up) => { const at = (k) => [cx + Math.cos(k * 6.2832) * 1.15, Math.sin(k * 6.2832) * 1.15], K = [0.09, 0.17, 0.25, 0.33, 0.41, 0.49, 0.57, 0.65, 0.73, 0.81, 0.89, 0.95].map(at), door = [cx + 3.5, 0]; return walk(up ? [door, ...K, [cx + 1.4, 0.1], door] : [door, [cx + 1.4, -0.1], ...K.reverse(), door]); };
  });

  // Through the building from the lake to the park.
  let r = await run(async () => { await go(7.4, 26, 0, -1); const a = walk([[7.4, 9], [7.4, 2]]), y = loc()[1], c = walk([[7.4, -8], [7.4, -20]]); return { bad: a + c, y, out: loc(), inside: !!G.rooms.at(...B.world(5, 1.5, 0)) }; });
  t.ok(!r.bad && Math.abs(r.y) < 0.06 && r.out[2] < -19 && r.inside, `open passage from the lake to the park, floor at ${r.y.toFixed(2)} ${r.bad}`);

  // Up one funnel, across the deck to the bow, down the blue stairs outside.
  r = await run(() => { const a = walk([[7.4, -4], [3, 0]]), c = spiral(FUNNELS[0], true); return { bad: a + c, at: loc() }; });
  t.ok(!r.bad && Math.abs(r.at[1] - 3.6) < 0.06, `stairs in the front funnel reach the upper deck (${r.at[1].toFixed(2)} m) ${r.bad}`);
  r = await run(() => { const bad = walk([[1.5, 3.6], [1.5, 6.3], [5.0, 3.1], [7, 1], [18, 0], [21.6, 0], [23.4, -2.2], [26.2, -1.6], [28.4, -0.5], [28.75, 0]]); return { bad, at: loc(), label: prompt() }; });
  t.ok(!r.bad && r.label === 'Take the wheel', `on past the tables to the bridge: "${r.label}" ${r.bad}`);
  r = await run(() => {
    tap('KeyE'); const title = G.act?.title, w = G.sites.live.get('beachhouse-top').root.children.find((o) => Math.abs(o.position.x - 29.5) < 0.01), a0 = w.rotation.x, able = G.stuck === null;
    hold(['KeyD'], 2); const a1 = w.rotation.x; hold(['KeyA'], 3); const a2 = w.rotation.x, xp = S.xp; tap('KeyH'); const one = S.xp - xp, s1 = said(); sim.advance(2); tap('KeyH'); const two = S.xp - xp - one; sim.advance(0.1); const keys = G.act.keys.map((k) => k.label);
    tap('KeyE'); sim.advance(0.5); return { title, able, right: a1 - a0, left: a2 - a1, one, two, s1, keys, act: G.act, at: loc() };
  });
  t.ok(r.title === 'The bridge' && r.right > 3 && r.left < -3 && r.keys.length === 5, `the wheel turns both ways (${r.right.toFixed(1)}, ${r.left.toFixed(1)} rad)`);
  t.ok(r.one === 10 && r.two === 0, `the horn is worth ${r.one} XP, once (${r.s1})`);
  t.ok(!r.act && r.able && Math.abs(r.at[1] - 3.94) < 0.06, 'E lets go of the wheel');
  r = await run(() => { const x = STAIR.deck, bad = walk([[26.4, -1.6], [23.4, -2.2], [21.6, 0.4], [18.6, 1.2], [18.6, 5.6], [x, 7.0]]), top = loc()[1], c = walk([[x, 8.9]]), mid = loc()[1], d = walk([[x, STAIR.z], [STAIR.x1, STAIR.z], [STAIR.x0 - 0.8, STAIR.z]]), foot = loc()[1], up = walk([[STAIR.x0 - 0.8, STAIR.z], [STAIR.x1, STAIR.z], [x, STAIR.z], [x, 7.0]]); return { bad: bad + c + d + up, top, mid, foot, again: loc()[1], want: low(x) }; });
  t.ok(!r.bad && Math.abs(r.top - 3.6) < 0.06 && Math.abs(r.mid - r.want) < 0.08 && Math.abs(r.foot) < 0.06 && Math.abs(r.again - 3.6) < 0.06, `the blue stairs outside go down to the walk and back up (${r.top.toFixed(2)}, ${r.mid.toFixed(2)}, ${r.foot.toFixed(2)} m) ${r.bad}`);

  // Seats up here, and leaving one by teleport.
  r = await run(() => { const s = walk([[16.0, 5.0], [9.0, 7.0], [7.7, 6.6]]), a = prompt(); tap('KeyE'); const t1 = G.act?.title, y = G.avatar.root.position.y; sim.advance(1); tap('KeyE'); const c = walk([[7.6, 5.7], [-3, 5.7], [-8.1, 6.6]]), l = prompt(); tap('KeyE'); const on = !!G.act; return { bad: s + c, a, t1, l, on, y }; });
  t.ok(!r.bad && r.a === 'Lie back' && r.t1 === 'Upper deck' && r.l === 'Sit down' && r.on, `a lounger and a stool at the rail ("${r.a}", "${r.l}") ${r.bad}`);
  r = await run(async () => { await sim.teleport(1790, 214, 0); await ready(); const h = P.eyeY - P.y; hold(['KeyW'], 1); return { act: G.act, h, d: Math.hypot(P.x - 1790, P.z - 214), fov: sim.stage.camera.fov === G.settings.fov }; });
  t.ok(!r.act && Math.abs(r.h - 1.66) < 0.1 && r.d > 2, 'a teleport gets the player off the stool and walking');

  // The other funnel, from the rental down and up.
  r = await run(async () => { await go(-14.4, 24, 0, -1); const a = walk([[-14.4, 11], [-14.6, 2.2], [-17.5, 0]]), y = loc()[1], c = spiral(FUNNELS[1], true), top = loc()[1], d = spiral(FUNNELS[1], false); return { bad: a + c + d, y, top, back: loc()[1] }; });
  t.ok(!r.bad && Math.abs(r.y) < 0.06 && Math.abs(r.top - 3.6) < 0.06 && Math.abs(r.back) < 0.06, `the back funnel goes from the rental to the deck and back ${r.bad}`);

  // Parapet and walls, at a run.
  r = await run(() => {
    const bad = [], put = (x, y, z) => { [P.x, P.z] = L(x, z); P.y = sim.world.floor(P.x, P.z, SHIP.y + y + 0.3).y; P.vx = P.vy = P.vz = 0; };
    const dash = (a, s) => { P.yaw = a; hold(['KeyW', 'ShiftLeft'], s); };
    // Up on the deck: over the side is only possible down the stairs, and the stern is closed.
    const onStairs = (x, z) => x > STAIR.x0 - 1 && x < STAIR.deck + STAIR.gap + 0.3 && Math.abs(z) > inner(STAIR.deck) - 0.6;
    for (const [x, z] of [[14, 5.5], [-8, 6.4], [-30, 6.4], [30, 4.6], [40, 0], [45.8, 0], [-36.9, 0], [-20, -6.4], [10, -6.8], [35, -3.6], [19.3, 6.4], [19.3, -6.4]]) for (let i = 0; i < 8; i++) { put(x, MAIN, z); dash((i / 8) * 6.283, 1.6); const l = loc(); if ((l[1] < 3.4 || l[0] < BACK) && !onStairs(l[0], l[2])) bad.push(`over the side from ${x},${z} at ${l.map((v) => v.toFixed(1))}`); }
    // Outside: only the three openings let anyone in.
    const inside = () => { const [x, y, z] = loc(); return y < 2.2 && Math.abs(x) < 43 && Math.abs(z) < wall(x) - 0.6; }, open = (x, z) => (Math.abs(x - 7.4) < 4.6) || (z > 0 && Math.abs(x + 14.4) < 4.1);
    for (const s of [1, -1]) for (let x = -44; x <= 44; x += 5.5) for (const k of [-0.5, 0, 0.5]) { const z = s * (half(x) + 5); put(x, 0, z); P.yaw = B.yaw(k, -s); let was = false; for (let i = 0; i < 26; i++) { hold(['KeyW', 'ShiftLeft'], 0.05); const now = inside(), l = loc(); if (now && !was && !open(l[0], l[2])) bad.push(`through the wall at ${l.map((v) => v.toFixed(1))}`); was = now; if (l[1] < -1.6) bad.push(`fell at ${l.map((v) => v.toFixed(1))}`); } }
    return bad;
  });
  t.ok(!r.length, `parapet, railings and walls hold ${r.slice(0, 5).join(' | ')}`);

  // The walk around the building can be reached at both ends, and nothing on it is in the way.
  r = await run(() => { const bad = []; for (const s of [1, -1]) { const pts = [], from = s > 0 ? -44 : 42, to = s > 0 ? 42 : -44; for (let x = from; s > 0 ? x <= to : x >= to; x += s * 4) if (!(x > STAIR.x0 - 2 && x < STAIR.x1 + 3.4)) pts.push([x, s * (wall(x) + 1.35)]); else pts.push([x, s * (half(x) + 1.0)]); const end = s > 0 ? [-49.8, 5] : [48.4, -1.6]; [P.x, P.z] = L(end[0] * 1.15, end[1]); P.y = sim.world.surface(P.x, P.z).y; P.vx = P.vy = P.vz = 0; const w = walk([end, ...pts], 20); if (w) bad.push(w); } return bad; });
  t.ok(!r.length, `the walk around the building is open on both sides ${r.join(' | ')}`);

  // The sand.
  r = await run(async () => {
    await sim.teleport(2185, 712, 0); await ready();
    const m = []; sim.stage.scene.traverse((o) => { if (o.name === 'volleyball') m.push(o); });
    const ball = m.sort((q, w) => Math.hypot(q.position.x - P.x, q.position.z - P.z) - Math.hypot(w.position.x - P.x, w.position.z - P.z))[0], a = ball.position.clone();
    P.x = a.x; P.z = a.z + 3; P.y = sim.world.surface(P.x, P.z).y; P.yaw = 0; hold(['KeyW'], 1.4); const d = ball.position.distanceTo(a); sim.advance(9); const q = ball.position.clone(); sim.advance(1); const rest = ball.position.distanceTo(q), high = q.y - sim.world.surface(q.x, q.z).y;
    return { d, rest, high, n: m.length };
  });
  t.ok(r.d > 0.6 && r.rest < 0.02 && Math.abs(r.high - 0.12) < 0.05, `walking into the ball kicks it ${r.d.toFixed(1)} m; it comes to rest on the sand`);
  r = await run(async () => {
    const [x, z] = TOWELS[2], [cx, cz] = CHAIRS[0], out = {};
    P.x = x + 1; P.z = z + 0.6; P.y = sim.world.surface(P.x, P.z).y; out.towel = prompt(); tap('KeyE'); out.sat = G.act?.title; sim.advance(1); out.low = P.eyeY - P.y; tap('KeyE');
    P.x = cx - 1.2; P.z = cz + 0.9; P.y = sim.world.surface(P.x, P.z).y; sim.advance(0.1); out.chair = prompt(); const y = P.y; tap('KeyE'); sim.advance(0.5); out.up = P.eyeY - y; tap('KeyE'); sim.advance(0.5); out.down = Math.abs(P.y - y); out.act = G.act; return out;
  });
  t.ok(r.towel === 'Sit on the towel' && r.sat === 'North Avenue Beach' && r.low < 1, `a towel to sit on (eyes ${r.low.toFixed(2)} m up)`);
  t.ok(r.chair === 'Climb the lifeguard chair' && r.up > 2.3 && r.down < 0.1 && !r.act, `a lifeguard chair to climb (eyes ${r.up.toFixed(2)} m up) and get down from`);

  // Off season.
  r = await run(async () => {
    const n = () => { let q = 0; sim.stage.scene.traverse((o) => { if (o.name === 'volleyball') q++; }); return q; }, a = n(); G.settings.season = 'winter'; sim.advance(2.5); await tick(); sim.advance(1);
    const [x, z] = TOWELS[2]; P.x = x + 1; P.z = z + 0.6; P.y = sim.world.surface(P.x, P.z).y; const l = prompt(), c = n(); G.settings.season = 'summer'; sim.advance(2.5); await tick(); sim.advance(1); return { a, c, l, back: n(), again: prompt() };
  });
  t.ok(r.a >= 1 && r.c === 0 && !r.l && r.back === r.a && r.again, `in winter the nets, towels and balls are put away, in June they are back`);

  r = await run(async () => { await go(6, 0); let tris = 0, calls = 0; for (const [id, s] of G.sites.live) if (/^beach|^park-court/.test(id)) s.root?.traverse((o) => { if (!o.isMesh || !o.visible) return; calls++; const g = o.geometry; tris += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); }); return { tris, calls }; });
  t.ok(r.tris < 1e5 && r.calls <= 30, `${Math.round(r.tris).toLocaleString('en-US')} triangles in ${r.calls} draw calls`);
  t.end(errs);
  await b.close();
})();
