// Mini golf on Diversey: walk in, play nine holes with the keys, stop in the middle, bump into things, count what is drawn.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ save: { xp: 0 } }), t = suite('golf'), run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => p.evaluate((a) => sim.teleport(...a), [x, z, yaw]);
  await run(async () => {
    const at = (n) => import(new URL(`/src/landmarks/lawn/${n}.ts`, location.href).href);
    [window.putt, window.course] = await Promise.all(['putt', 'course'].map(at));
    /** Height and clock of each hole as built. */
    window.built = () => G.sites.live.get('minigolf').root.userData.course;
    window.P = sim.player; window.S = sim.store.data; window.G = sim.game; window.peek = () => G.act?.peek?.() ?? null; window.label = () => G.prompts.current?.label ?? '';
    /** Walk straight at a spot until close or until a prompt shows. Gives what is left in metres. */
    window.walk = (x, z, near = 0.4, stop = null) => { for (let i = 0; i < 500; i++) { const d = Math.hypot(x - P.x, z - P.z); if (d < near || (stop && stop.test(label()))) return d; P.yaw = Math.atan2(P.x - x, P.z - z); hold(['KeyW'], Math.min(0.1, d / 4)); } return Math.hypot(x - P.x, z - P.z); };
    /** Try strokes in the head and take the best one, as somebody who knows the hole. */
    window.think = () => {
      const q = peek(), h = course.HOLES[q.hole - 1], { to } = course.ahead(h, q.x, q.z), d0 = Math.atan2(to[1] - q.z, to[0] - q.x), rate = h.id === 3 ? 0.72 + Math.min(1, Math.hypot(...sim.stage.conditions.wind) / 14) * 0.65 : 1, now = built().clock[h.id];
      let best = null;
      for (let f = 4; f <= 81; f += 7) for (let i = 0; i < 9; i++) { const s = f / 81, dir = d0 + (i / 4 - 1) * 0.16, c = { ...putt.ball(q.x, q.z), y: q.y }; putt.hit(c, dir, s); putt.play(h, c, now + (f / 60 + 0.13) * rate); const v = c.state === 'in' ? s * 0.1 : c.state === 'lost' ? 9 : 1 + course.ahead(h, c.x, c.z).left; if (!best || v < best[0]) best = [v, dir, f]; }
      return { dir: best[1], frames: best[2], a: h.a };
    };
    window.stroke = (dir, frames, a) => { P.yaw = a - dir - Math.PI / 2; sim.input.set('Space', true); sim.advance(frames / 60 + 0.001); sim.input.set('Space', false); for (let i = 0; i < 700; i++) { sim.advance(1 / 30, 1 / 30); const q = peek(); if (!q || (q.phase === 'aim' && q.state === 'rest')) return q; } return peek(); };
    /** Open a menu and close it again, with time for the browser to hand the mouse back and forth. */
    window.glance = async (tab) => { const beat = () => new Promise((r) => setTimeout(r, 120)); sim.menu.open(tab); await beat(); sim.advance(0.3); sim.menu.close(); await beat(); sim.advance(0.5); return sim.input.active && !sim.menu.isOpen; };
    window.clean = () => { const g = sim.stage.scene.children; return { act: !G.act, dots: !g.find((o) => o.name === 'lawn-dots').visible, club: !g.some((o) => /^lawn-(putter|club)$/.test(o.name)), zoom: sim.stage.zoom === 0 }; };
  });
  const tidy = (c) => Object.entries(c).filter(([, v]) => !v).map(([k]) => k).join(', ');

  // From the footpath to the counter, a putter, and the first tee.
  await go(1243.6, -1523, 0);
  let r = await run(() => { sim.advance(0.5); walk(1245.6, -1530.5); const d = walk(1246.2, -1537.2, 0.3, /putter/); const a = label(); tap('KeyE'); const s = said(); return { d, a, s }; });
  t.ok(r.a === 'Take a putter' && /Nine holes, par 24/.test(r.s), `walks in from the path to the hut: "${r.a}", "${r.s}"`);
  r = await run(() => { walk(1246.6, -1534.2, 0.25, /hole 1/); return label(); });
  t.ok(r === 'Play hole 1', `the first tee offers itself (${r})`);

  // All nine, on foot from hole to hole.
  r = await run(() => {
    const out = { card: [], far: [], phases: new Set(), notes: [], tee: [] };
    for (const h of course.HOLES) {
      const [x, z] = course.toWorld(h, -0.75, 0), [x1, z1] = course.toWorld(h, -2.4, 0.2);
      if (h.id > 1) { walk(x1, z1, 0.5, new RegExp(`hole ${h.id}$`)); out.far.push(+walk(x, z, 0.3, new RegExp(`hole ${h.id}$`)).toFixed(1)); }
      if (label() !== `Play hole ${h.id}`) { out.tee.push(`${h.id}: ${label()} at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`); return out; }
      tap('KeyE');
      for (let n = 0; n < 8 && G.act; n++) { const q = think(); stroke(q.dir, q.frames, q.a); if (peek()) out.last = peek().card.slice(); }
      out.notes.push(said());
      out.card.push(out.last?.[h.id] ?? 0);
      if (G.act) { out.tee.push(`${h.id} does not end`); return out; }
    }
    sim.advance(0.5);
    return { ...out, best: S.best.minigolf, rounds: S.counts['rounds:minigolf'], xp: S.xp, end: out.notes.at(-1), clean: clean() };
  });
  t.ok(r.tee.length === 0 && r.rounds === 1, `plays nine holes walking from tee to tee${r.tee.length ? `: ${r.tee.join('; ')}` : ''}`);
  t.ok(r.best > 8 && r.best < 40 && new RegExp(`Nine holes in ${r.best}`).test(r.end ?? ''), `the total is kept: ${r.best} strokes ("${r.end}")`);
  t.ok(!tidy(r.clean ?? {}), `nothing is left over after the last hole${tidy(r.clean ?? {})}`);

  // Stop in the middle.
  r = await run(() => { walk(1246.4, -1534.4, 0.3, /hole 1/); const [x, z] = course.toWorld(course.HOLES[0], -0.75, 0); walk(x, z, 0.3, /hole 1/); const a = label(); tap('KeyE'); const q = peek(); sim.input.set('Space', true); sim.advance(0.5); sim.input.set('Space', false); sim.advance(0.6); const rolling = peek()?.state; tap('KeyE'); sim.advance(0.1); const c = clean(), said1 = said(), x0 = P.x, z0 = P.z; hold(['KeyS'], 0.6); return { a, first: q?.phase, rolling, c, said1, moved: Math.hypot(P.x - x0, P.z - z0) }; });
  t.ok(r.first === 'aim' && r.rolling === 'roll' && !tidy(r.c) && /Picked up/.test(r.said1) && r.moved > 1, `E ends a hole while the ball rolls and leaves nothing behind (${r.said1})`);
  r = await run(async () => { const h = course.HOLES[1], [x, z] = course.toWorld(h, -0.75, 0), [x1, z1] = course.toWorld(h, -2.4, 0.2); walk(x1, z1, 0.5, /hole 2/); walk(x, z, 0.3, /hole 2/); tap('KeyE'); const q0 = peek()?.strokes; sim.input.set('Space', true); sim.advance(0.4); const on = await glance('map'), a = peek(); sim.input.set('Space', false); sim.advance(0.1); sim.input.set('Space', true); sim.advance(0.3); sim.input.set('Space', false); sim.advance(0.3); return { q0, n: a?.strokes, phase: a?.phase, on, then: peek()?.strokes }; });
  t.ok(r.on && r.q0 === 0 && r.n === 0 && r.phase === 'aim' && r.then === 1, `opening the map in the middle of a swing is not a stroke, the next swing is (${r.n}, ${r.then})`);
  await run(() => { sim.input.set('Space', true); sim.advance(0.5); sim.input.set('Space', false); sim.advance(0.5); G.goTo(1793, 214, { yaw: 0 }); });
  r = await run(async () => { const t0 = performance.now(); do { sim.advance(1 / 30); await new Promise((q) => setTimeout(q, 10)); } while (!G.settled && performance.now() - t0 < 20000); sim.advance(1); return { c: clean(), said: said(), d: Math.hypot(P.x - 1793, P.z - 214) }; });
  t.ok(!tidy(r.c) && r.d < 60, `teleporting away from a rolling ball leaves nothing behind (${tidy(r.c) || r.said || 'quiet'})`);

  // Walls, floors, and what it costs to draw.
  await go(1278, -1546, 0);
  r = await run(() => {
    const W = sim.world, bad = [], count = (id) => { let tri = 0, calls = 0; G.sites.live.get(id).root.traverse((o) => { if (o.isMesh) { calls++; tri += (o.geometry.index.count / 3) * (o.isInstancedMesh ? o.count : 1); } }); return [tri, calls]; };
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let runs = 0, way = 0;
    const fence = [[1247.6, -1527.7], [1261.3, -1516.5], [1309.2, -1545.7], [1315.8, -1555.2], [1302.9, -1576.9], [1268.1, -1556.7], [1243.6, -1550.2]], inside = (x, z) => fence.reduce((on, [ax, az], i) => { const [bx, bz] = fence[(i + 1) % fence.length]; return (az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax ? !on : on; }, false);
    for (let k = 0; k < 80; k++) {
      const x = 1244 + rnd() * 71, z = -1576 + rnd() * 59, y = W.surface(x, z).y;
      if (!inside(x, z) || W.collision.blocked(x, z, y + 0.2, y + 1.6)) continue;
      P.place(x, z, rnd() * 7); runs++;
      for (let i = 0; i < 3; i++) { P.yaw += rnd() * 2 - 1; const x0 = P.x, z0 = P.z; for (const c of ['KeyW', 'ShiftLeft']) sim.input.set(c, true); sim.advance(0.7, 1 / 30); for (const c of ['KeyW', 'ShiftLeft']) sim.input.set(c, false); way += Math.hypot(P.x - x0, P.z - z0); const g = W.surface(P.x, P.z).y; if (W.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.6)) bad.push(`in a wall at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`); if (P.y < g - 0.25 || P.y > g + 3.2 || !Number.isFinite(P.y)) bad.push(`at height ${(P.y - g).toFixed(1)} at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`); }
    }
    const lanes = course.HOLES.map((h) => { const [x, z] = course.toWorld(h, h.cup[0], h.cup[1]); P.place(x, z); P.y = built().base[h.id] + 1.2; P.vy = 0; P.grounded = false; sim.advance(1); return Math.abs(P.y - built().base[h.id] - (h.h(h.cup[0], h.cup[1], 0) ?? 0)); });
    return { bad, runs, way, lanes: Math.max(...lanes), mini: count('minigolf'), range: count('range') };
  });
  t.ok(r.runs > 25 && r.way > 150 && !r.bad.length, `${r.runs} runs across the course, ${r.way.toFixed(0)} m: nobody ends up in a wall or under the ground ${r.bad.slice(0, 3).join('; ')}`);
  t.ok(r.lanes < 0.03, `the felt carries (${(r.lanes * 100).toFixed(1)} cm off at worst)`);
  // Besides the two sites: the keeper, the aiming dots and the club.
  t.ok(r.mini[0] + r.range[0] < 44000 && r.mini[1] + r.range[1] + 3 <= 14, `course and range together: ${Math.round(r.mini[0])} + ${Math.round(r.range[0])} triangles, ${r.mini[1]} + ${r.range[1]} + 3 draw calls`);
  r = await run(() => { delete S.best.minigolf; S.known = S.known.filter((k) => !/golfcap/.test(k)); said(); G.games.result('minigolf', 27); const no = said(); G.games.result('minigolf', 24); const yes = said(); G.games.result('minigolf', 23); const again = said(); S.look.hat = 'golfcap'; G.avatar.dress(S.look); sim.menu.open('look'); const row = [...document.querySelectorAll('.opts button')].find((e) => /Golf cap/.test(e.textContent)); const on = !!row && !row.disabled; sim.menu.close(); return { no, yes, again, on }; });
  t.ok(!/Golf cap/.test(r.no) && /New in Look: Golf cap/.test(r.yes) && !/Golf cap/.test(r.again) && r.on, 'the golf cap comes with nine holes in 24, is announced once and can be worn');

  t.end(errs);
  await b.close();
})();
