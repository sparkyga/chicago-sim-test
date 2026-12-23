// Music Box Theatre: try without a ticket, buy one, watch the show to the end, leave another halfway.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open(), t = suite('shows'), run = (f, a) => p.evaluate(f, a);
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
    window.prompt = () => { sim.advance(1 / 30); return G.prompts.current?.label ?? ''; };
    window.hall = () => G.sites.live.get('musicbox-hall');
    /** Folded seats, curtain halves and light level: what a show changes. */
    window.state = () => { const o = hall().root.children, drapes = o.filter((c) => c.position.x && Math.abs(c.scale.y - 1) < 1e-9 && c.geometry.getAttribute('bake')); return { curtain: Math.max(...drapes.map((c) => c.scale.x)), level: hall().rooms[0].level, fov: sim.stage.camera.fov }; };
    window.xp = () => S.xp;
    // Notes are counted, not played: a whole show in a few seconds is more than a sound card can take.
    const { audio } = await import('/src/core/audio.ts'); window.notes = 0; audio.tone = () => { notes++; };
  });

  // In without a ticket.
  let r = await run(async () => { await go(-5.4, 2.4); const bad = walk([[-0.6, 2.0], [4, 2.0], [12.4, 2.1], [15, 2.1], [18.4, 2.1], [22.36, 3.0], [22.36, 14.9]]), at = loc(), bad2 = walk([[24.4, 14.9]]); const l = prompt(); tap('KeyE'); return { bad: bad + bad2, y: at[1], want: plan.floorAt(at[2]), l, act: !!G.act, said: said(), room: G.inside?.keep }; });
  t.ok(!r.bad && Math.abs(r.y - r.want) < 0.05, `street, lobby, steps, aisle, row: all on foot, floor at ${r.y.toFixed(2)} ${r.bad}`);
  t.ok(r.l === 'Take a seat' && !r.act && /ticket/.test(r.said), `without a ticket the show does not start (${r.said})`);
  r = await run(() => { const bad = walk([[22.36, 14.9], [22.36, 3.0], [18.4, 2.1], [15, 2.1], [12.4, 2.1], [4, 2.0], [-0.6, 2.0], [-1.3, 3.9]]), l = prompt(); tap('KeyE'); const s = said(); for (let i = 0; i < 40 && !/Dot/.test(prompt()); i++); const l2 = prompt(), x = xp(); tap('KeyE'); return { bad, l, s, l2, xp: xp() - x }; });
  t.ok(!r.bad && r.l === 'Buy a ticket' && /goat/.test(r.s), `the booth sells one: "${r.s.slice(0, 60)}" ${r.bad}`);
  t.ok(r.l2 === 'Talk to Dot, ticket clerk' && r.xp === 20, 'then the clerk has time to talk');

  // The whole show.
  r = await run(() => {
    const bad = walk([[-0.6, 2.0], [4, 2.0], [12.4, 2.1], [18.4, 2.1], [22.36, 3.0], [22.36, 14.9], [24.4, 14.9]]), l = prompt(), before = state(), x = xp(); tap('KeyE');
    const out = { bad, l, before, title: G.act?.title, able: G.stuck === null, keys: G.act?.keys.map((k) => k.label), notes: [] }, note = () => { const n = G.act?.note; if (n && out.notes.at(-1) !== n) out.notes.push(n); };
    const until = (s, dt = 1 / 30) => { for (; window.T < s; window.T += dt) { sim.advance(dt, dt); note(); } }; window.T = 0; window.until = until;
    notes = 0; until(8); out.organ = { quest: G.quests.has('movie'), notes, ...state() }; until(26); out.film = { quest: G.quests.has('movie'), xp: xp() - x, ...state() };
    const film = hall().root.children.find((o) => o.material?.map && o.material.type === 'MeshBasicMaterial'), px = () => { const c = document.createElement('canvas'); c.width = 64; c.height = 48; const k = c.getContext('2d'); k.drawImage(film.material.map.image, 0, 0, 64, 48); return k.getImageData(0, 0, 64, 48).data.reduce((s, v, i) => (i % 4 ? s : (s * 31 + v) % 1e9), 7); };
    out.shown = film.visible; const a = px(); until(30); const e = px(); until(34); out.moves = a !== e && e !== px(); return out;
  });
  t.ok(!r.bad && r.l === 'Take a seat' && r.title === 'Music Box Theatre' && r.keys.includes('Leave'), `a seat in the middle block (${r.keys}) ${r.bad}`);
  t.ok(!r.organ.quest && r.organ.level < r.before.level * 0.5 && r.organ.curtain > 0.99 && r.organ.notes > 100, `lights go down for the organ, curtain still closed (${r.before.level.toFixed(2)} to ${r.organ.level.toFixed(2)}, ${r.organ.notes} notes)`);
  t.ok(r.film.quest && r.film.xp >= 150 && r.film.curtain < 0.2 && r.shown && r.moves, `the curtain opens, the film moves, the quest is done (${r.film.xp} XP)`);
  r = await run(() => { const x = xp(); until(101, 1 / 12); const mid = xp() - x; until(107); return { mid, end: xp() - x, note: G.act?.note, ...state() }; });
  t.ok(r.mid === 0 && r.end === 25 && r.note === 'The end' && r.level > 0.25 && r.curtain > 0.99, `staying to the end gives ${r.end} XP, then the lights come up`);
  r = await run(() => { tap('KeyE'); sim.advance(0.5); return { act: G.act, at: loc(), eye: P.eyeY - P.y, ...state(), want: G.settings.fov }; });
  t.ok(!r.act && Math.abs(r.eye - 1.66) < 0.05 && Math.abs(r.fov - r.want) < 0.1, 'E stands up in the row');

  // Leave another show halfway, first with E, then by teleport.
  r = await run(() => { const x = xp(); prompt(); tap('KeyE'); window.T = 0; until(28); const mid = state(); tap('KeyE'); sim.advance(0.2); const n = notes; sim.advance(4); return { mid, quiet: notes === n, after: state(), act: G.act, xp: xp() - x, want: G.settings.fov }; });
  t.ok(r.mid.curtain < 0.2 && !r.act && r.quiet && r.after.curtain > 0.99 && r.after.level > 0.28 && Math.abs(r.after.fov - r.want) < 0.1 && r.xp === 0, 'leaving in the middle stops the piano, closes the curtain and brings the lights back');
  r = await run(async () => { prompt(); tap('KeyE'); window.T = 0; until(12); const on = !!G.act; await sim.teleport(...L(-24, 4), 0); sim.advance(0.5); const out = { on, act: G.act, fov: sim.stage.camera.fov, want: G.settings.fov, eye: P.eyeY - P.y }; await ready(); sim.advance(5); out.level = hall()?.rooms[0].level; hold(['KeyW'], 1); return out; });
  t.ok(r.on && !r.act && Math.abs(r.fov - r.want) < 0.1 && Math.abs(r.eye - 1.66) < 0.05 && r.level > 0.28, 'a teleport ends the show as well');

  // Walls, rows and the stage.
  r = await run(async () => {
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
