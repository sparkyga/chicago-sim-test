// The Wieners Circle: walk up, order, get told off, eat at a table, and all the ways to leave in the middle.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open(), t = suite('wieners'), run = (f, a) => p.evaluate(f, a);
  await run(async () => {
    const { builder, seats } = await import('/src/landmarks/wieners/stand.ts'), B = builder(), P = sim.player;
    Object.assign(window, { B, P, G: sim.game, seats: seats(), S: sim.store.data });
    window.tick = () => new Promise((r) => setTimeout(r, 0));
    window.L = (x, z) => { const [X, , Z] = B.world(x, 0, z); return [X, Z]; };
    window.loc = () => B.local(P.x, P.y, P.z);
    window.go = async (x, z, dx = -1, dz = 0) => { await sim.teleport(...L(x, z), B.yaw(dx, dz)); for (let i = 0; i < 300 && !G.sites.ready(P.x, P.z); i++) { sim.advance(1 / 30, 1 / 30); await tick(); } sim.advance(0.2); };
    // Walks to local points with the keys, like somebody who knows the way. Says where it got stuck.
    window.walk = (pts, limit = 10) => { let bad = ''; for (const [x, z] of pts) { const [X, Z] = L(x, z); let s = 0; while (Math.hypot(P.x - X, P.z - Z) > 0.3 && !bad) { P.yaw = Math.atan2(P.x - X, P.z - Z); hold(['KeyW'], 0.05); if ((s += 0.05) > limit) bad = `stuck at ${loc().map((v) => v.toFixed(1))} on the way to ${x}, ${z}`; } } sim.advance(0.2); return bad; };
    window.prompt = () => { sim.advance(1 / 30); return G.prompts.current?.label ?? ''; };
    window.pick = async (n) => { tap(`Digit${n}`); await tick(); sim.advance(0.05); };
    window.asked = () => { const e = document.querySelector('.ask'); return e.hidden ? null : { who: e.querySelector('b').textContent, line: e.querySelector('p').textContent, n: e.querySelectorAll('.answers button').length }; };
  });

  // Up to the window.
  let r = await run(async () => { await go(7, -8); const stuck = walk([[1.4, -8]]); return { stuck, at: loc(), prompt: prompt(), xp: S.xp }; });
  t.ok(!r.stuck && r.prompt === 'Order', `from the sidewalk to the window: "${r.prompt}" ${r.stuck}`);
  r = await run(async () => { const xp = S.xp; tap('KeyE'); const a = asked(); await pick(1); const c = asked(); await pick(1); const d = asked(); return { a, c, d, quest: G.quests.has('hotdog'), xp: S.xp - xp, food: !!G.avatar.held }; });
  t.ok(r.a?.n === 4 && r.c?.n === 5, `Ro asks what (${r.a?.line}) and what goes on it (${r.c?.line})`);
  t.ok(/[Kk]etchup/.test(r.d?.line) && r.d.n === 4 && !r.quest && r.xp === 0 && !r.food, `ketchup gets told off and has to order again (${r.d?.line})`);
  r = await run(async () => { const xp = S.xp; await pick(1); await pick(2); return { ask: asked(), quest: G.quests.has('hotdog'), xp: S.xp - xp, food: !!G.avatar.held, said: said(), prompt: prompt() }; });
  t.ok(r.quest && r.xp > 0 && r.food && !r.ask, `"Everything" completes the quest and hands over a hot dog (${r.xp} XP)`);
  t.ok(r.prompt === 'Say something', 'with a hot dog in hand there is nothing more to order');
  r = await run(() => { tap('KeyE'); return { ask: asked(), said: said() }; });
  t.ok(!r.ask && /two hands/.test(r.said), 'asking anyway gets an answer, not a second hot dog');

  // Eat it at a table.
  r = await run(() => { const s = seats[0], stuck = walk([[1.6, -8.1], [1.7, -6.6]]), label = prompt(), from = [P.x, P.z], xp = S.xp; tap('KeyE'); const on = !!G.act, title = G.act?.title; sim.advance(3); const mid = [G.act && true, !!G.avatar.held]; sim.advance(4.5); return { s, stuck, label, on, title, mid, gone: !G.avatar.held, still: !!G.act, xp: S.xp - xp, from, said: said() }; });
  t.ok(!r.stuck && /^Sit down with your char dog$/.test(r.label) && r.on, `a table offers a seat: "${r.label}" ${r.stuck}`);
  t.ok(r.gone && r.still && r.xp === 10, `three bites and it is gone, once worth ${r.xp} XP`);
  r = await run(() => { tap('KeyE'); sim.advance(0.3); return { act: G.act, y: P.y, free: !sim.world.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.7) }; });
  t.ok(!r.act && r.free && Math.abs(r.y - 7.5) < 0.5, 'E stands up again, clear of the bench');
  r = await run(async () => { walk([[1.4, -8]]); prompt(); tap('KeyE'); await pick(1); await pick(2); const xp = S.xp; walk([[1.6, -8.1], [1.7, -6.6]]); prompt(); tap('KeyE'); sim.advance(7.5); const g = S.xp - xp; tap('KeyE'); return { g, act: G.act }; });
  t.ok(r.g === 0 && !r.act, 'a second one tastes the same but gives nothing');

  // Leave in the middle: of the order, of the meal, by walking and by teleport.
  r = await run(async () => { walk([[1.4, -8]]); prompt(); tap('KeyE'); const a = !!asked(); P.yaw = B.yaw(1, 0); hold(['KeyW'], 1.6); await tick(); sim.advance(0.1); const c = asked(); walk([[1.4, -8]]); return { a, c, prompt: prompt(), said: said() }; });
  t.ok(r.a && !r.c && r.prompt === 'Order', `walking away ends the order (${r.said.slice(0, 60)})`);
  r = await run(async () => { tap('KeyE'); await pick(2); walk([[1.6, -8.1], [1.7, -6.6]]); prompt(); tap('KeyE'); sim.advance(2); const act = !!G.act; tap('KeyE'); sim.advance(0.2); return { act, after: !!G.act, held: !!G.avatar.held }; });
  t.ok(r.act && !r.after && r.held, 'getting up after one bite keeps the rest of the fries');
  // Landmarks come and go with a jump, so what is left behind is counted without them.
  r = await run(async () => { const rest = () => { const own = new Set([...G.sites.live.values()].map((q) => q.root)); return sim.stage.scene.children.filter((o) => !own.has(o)).length; }; prompt(); tap('KeyE'); sim.advance(1.5); const act = !!G.act, able = G.stuck === null, n = rest(); await sim.teleport(700, -900, 0); sim.advance(0.5); return { act, able, off: !G.act, held: !!G.avatar.held, less: rest() <= n, said: said(), eye: P.eyeY - P.y }; });
  t.ok(r.act && r.able && r.off && !r.held && r.less && /on the way/.test(r.said) && Math.abs(r.eye - 1.66) < 0.1, `a teleport in the middle of a bite leaves nothing behind (${r.said})`);

  // The cook.
  r = await run(async () => { await go(3, -2.9); const stuck = walk([[1.2, -2.93], [-1.6, -2.93], [-3.6, -3.4], [-4.3, -4.4]]), at = loc(); let l = ''; for (let i = 0; i < 40 && !/Vern/.test(l); i++) l = prompt(); const xp = S.xp; tap('KeyE'); const one = S.xp - xp; sim.advance(4); prompt(); tap('KeyE'); return { stuck, at, l, one, two: S.xp - xp - one, said: said() }; });
  t.ok(!r.stuck && Math.abs(r.at[1]) < 0.06, `through the door to the counter, standing on its floor (${r.at[1].toFixed(2)}) ${r.stuck}`);
  t.ok(r.l === 'Talk to Vern, grill cook' && r.one === 20 && r.two === 5, `the cook talks (${r.one} and ${r.two} XP)`);

  // Walls: run at them from everywhere. In and out only through the door.
  r = await run(() => {
    const inside = () => { const [x, y, z] = loc(); return x > -8.3 && x < -0.12 && z > -9.7 && z < -2.0 && y > -1 && y < 2.6; }, out = [], bad = [];
    const dash = (x, z, a, keep) => { [P.x, P.z] = L(x, z); P.y = sim.world.floor(P.x, P.z, 8.6).y; P.vx = P.vy = P.vz = 0; P.yaw = a; let was = inside(); for (let i = 0; i < 70; i++) { hold(['KeyW', 'ShiftLeft'], 1 / 20); const now = inside(), [lx, ly, lz] = loc(); if (now !== was && !(lz < -2.2 && lz > -3.7 && lx > -1.2 && lx < 0.6)) bad.push([keep, x, z, a.toFixed(2), lx.toFixed(2), lz.toFixed(2)].join()); if (ly < -1.2) bad.push(`fell ${lx},${lz}`); was = now; } };
    for (const [x, z] of [[4, -8.8], [4, -5.5], [-4, 2], [-7, 2], [-4, -13], [-12, -3], [-12, -8]]) for (let i = 0; i < 5; i++) { const [cx, cz] = L(-4.2, -5.8), [X, Z] = L(x, z); dash(x, z, Math.atan2(X - cx, Z - cz) + (i - 2) * 0.22, 'out'); }
    for (const [x, z] of [[-1.8, -4], [-4.2, -3]]) for (let i = 0; i < 12; i++) dash(x, z, (i / 12) * 6.283, 'in');
    return { bad, out };
  });
  t.ok(!r.bad.length, `walls hold from both sides ${r.bad.slice(0, 5).join(' | ')}`);

  // What it costs.
  r = await run(async () => { await go(3, -2.9); walk([[1.2, -2.93], [-2, -2.93]]); let tris = 0, calls = 0; G.sites.live.get('wieners').root.traverse((o) => { if (!o.isMesh || !o.visible) return; calls++; const g = o.geometry; tris += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); }); return { tris, calls }; });
  t.ok(r.tris < 1e5 && r.calls <= 30, `${Math.round(r.tris).toLocaleString('en-US')} triangles in ${r.calls} draw calls`);
  t.end(errs);
  await b.close();
})();
