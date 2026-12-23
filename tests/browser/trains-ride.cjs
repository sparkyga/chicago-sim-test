// Riding the L: on through an open door, a seat, both views, announcements, off at every stop, the end of the line,
// and every way of leaving halfway.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ save: { tutorial: true } });
  const t = suite('trains-ride');
  await p.evaluate(() => {
    const g = sim.game, T = g.trains, P = sim.player, S = sim.store.data;
    sim.world.radius = 230;
    window.go = (s) => sim.advance(s, 1 / 30);
    window.at = (id) => T.stations.find((s) => s.plan.id === id);
    /** On the platform of `id`, facing an open door of a train of route `r` that came in `after` seconds ago. */
    window.meet = async (id, r, after = 3) => {
      const st = at(id), l = T.lines[r], h = l.halts.findIndex((k) => k.id === id), q = {};
      if (Math.hypot(P.x - st.plan.x, P.z - st.plan.z) > 200) await sim.teleport(...st.world(...st.plan.door));
      for (let i = 0; i < 300 && !g.sites.live.has(`station:${id}:near`); i++) go(1 / 30); // the platform is there
      go(0.2); T.fleet.clock = l.phase + 3 * T.HEADWAY + l.halts[h].from + after;
      const [sx, sz] = st.world(0, 0); P.x = sx; P.z = sz; T.fleet.update(0);
      const tr = T.fleet.list.find((k) => k.line === l && k.halt === h);
      l.car(T.fleet.constructor.carAt(tr, 3), q);
      const c = Math.cos(q.a), s = Math.sin(q.a), x = 3.55, z = 2.35 * tr.side;
      P.x = q.x + x * c + z * s; P.z = q.z - x * s + z * c; P.y = q.y + 1.12; P.vx = P.vy = P.vz = 0; P.yaw = q.a - Math.PI / 2 + (Math.PI / 2) * tr.side; P.pitch = 0;
      go(1 / 15); said();
      return tr;
    };
    /** Ride on until `f` holds or the seconds are over. Gives everything that was said. */
    window.until = async (f, limit, step = 1 / 30) => {
      const lines = []; let last = '';
      for (let s = 0; s < limit && !f(); s += 0.5) {
        sim.advance(0.5, step); const w = said(); if (w && w !== last) lines.push(w); last = w;
        for (let i = 0; i < 2000 && !sim.world.isReady(P.x, P.z, 200); i++) { sim.world.update(P.x, P.z); await new Promise((r) => setTimeout(r, 2)); } // the city loads along the way
      }
      return lines;
    };
    window.onPlat = (id) => { const st = at(id), [x, z] = st.local(P.x, P.z), q = st.on(x, z); return !!q && Math.abs(P.y - st.height(q, x, z)) < 0.06; };
  });

  const first = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, S = sim.store.data, out = {};
    // On and straight off again at the same station: no reward.
    await meet('belmont', 2);
    out.offer = g.prompts.current?.label; tap('KeyE'); out.on = g.act?.why; tap('KeyE'); out.same = !g.act && onPlat('belmont') && !S.quests.lride;
    // Now walk in, the way anybody would.
    const tr = await meet('belmont', 2), xp = S.xp;
    hold(['KeyW'], 0.9);
    out.why = g.act?.why; out.title = g.act?.title; out.keys = g.act?.keys.map((k) => k.name + ' ' + k.label).join(', ');
    out.level = Math.abs(P.y - (tr.line.car(T.fleet.constructor.carAt(tr, T.ride.trip.car), {}).y + 1.1)) < 0.06;
    // Seat and views.
    tap('Space'); const eye0 = P.eyeY - P.y, seat = T.ride.trip.seat; hold(['KeyW'], 0.1); out.sat = seat >= 0 && eye0 < 1.3 && T.ride.trip.seat < 0;
    const cam = sim.store.data.camera.foot, c = sim.stage.camera.position; tap('KeyV'); go(1); out.outside = Math.hypot(c.x - P.x, c.z - P.z) > 3 && sim.game.avatar.root.visible; tap('KeyV'); go(0.3); out.inside = Math.hypot(c.x - P.x, c.z - P.z) < 0.3 && !sim.game.avatar.root.visible && sim.store.data.camera.foot === cam;
    out.heard = await until(() => tr.halt < 0 && tr.v > 9, 40);
    // Between stops E explains itself, and nobody walks out of the car.
    tap('KeyE'); out.not = said(); const Q = T.ride.trip;
    let far = 0; for (const [k, s] of [['KeyW', 4], ['KeyA', 3], ['KeyD', 5], ['KeyS', 4]]) { sim.input.set(k, true); for (let i = 0; i < s * 6; i++) { go(1 / 6); far = Math.max(far, Math.abs(Q.x) - 6.75, Math.abs(Q.z) - 1.05); } sim.input.set(k, false); }
    out.kept = far <= 0 && g.act?.why === 'You are on a train';
    out.heard.push(...await until(() => tr.halt >= 0 && tr.open > 0.95, 90)); out.note = g.act?.note;
    tap('KeyE'); out.off = !g.act && onPlat('addison-red'); out.quest = !!S.quests.lride; out.xp = S.xp - xp; out.rail = Math.round(S.far.rail ?? 0);
    return out;
  });
  t.ok(first.offer === 'Board the Red Line to Howard' && first.on === 'You are on a train' && first.same, `boarded and got off at the same station, no reward ${first.offer}`);
  t.ok(first.why === 'You are on a train' && first.level && first.keys === 'E Get off, Space Sit, V Outside', `walked in through the open door: ${first.title}, ${first.keys}`);
  t.ok(first.sat && first.outside && first.inside, `sit, stand, outside view and back ${JSON.stringify([first.sat, first.outside, first.inside])}`);
  t.ok(first.heard.some((s) => /Doors closing/.test(s)) && first.heard.some((s) => /Next stop Addison\. Doors open on the left/.test(s)) && first.heard.some((s) => /Addison\. Get off here/.test(s)), `announcements: ${first.heard.join(' / ')}`);
  t.ok(/doors open at Addison/.test(first.not) && first.kept, `between stops E says "${first.not}" and the walls hold`);
  t.ok(first.off && first.note === 'At Addison' && first.quest && first.xp >= 200 && first.rail > 700, `off at Addison: quest done, ${first.xp} XP, ${first.rail} m by rail`);

  // Back again, then the Brown Line to its last stop here and back.
  const more = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, S = sim.store.data, out = {};
    const ride = async (from, r, to) => {
      const tr = await meet(from, r), xp = S.xp, stops = []; tap('KeyE'); const on = !!g.act;
      const said2 = await until(() => { if (tr.halt >= 0 && tr.open > 0.9) { const id = tr.line.halts[tr.halt].id; if (id !== from && !stops.includes(id)) stops.push(id); } return !g.act || stops.includes(to); }, 700, 0.1);
      const last = tr.halt === tr.line.halts.length - 1;
      if (last) said2.push(...await until(() => !g.act, 40)); else tap('KeyE');
      return { on, stops, off: !g.act && onPlat(to), xp: S.xp - xp, last, end: said2[said2.length - 1] };
    };
    out.back = await ride('addison-red', 3, 'belmont');
    out.brown = await ride('belmont', 1, 'sedgwick');
    // The train that ends here takes nobody.
    go(26); const tr = await meet('sedgwick', 1); out.no = g.prompts.current?.label ?? null; hold(['KeyW'], 1); out.shut = !g.act; out.why = said();
    out.home = await ride('sedgwick', 0, 'belmont');
    return out;
  });
  t.ok(more.back.on && more.back.off && more.back.stops.join() === 'belmont' && more.back.xp < 40, `Addison to Belmont on the Red Line, quest paid only once (${more.back.xp} XP)`);
  t.ok(more.brown.off && more.brown.stops.join() === 'wellington,diversey,fullerton,armitage,sedgwick' && more.brown.last, `Belmont to Sedgwick on the Brown Line, everybody off: ${more.brown.stops.join(', ')}; ${more.brown.end}`);
  t.ok(!more.no && more.shut && /leaves the map/.test(more.why), `nobody boards where the line leaves the map: ${more.why}`);
  t.ok(more.home.off && more.home.stops.join() === 'armitage,fullerton,diversey,wellington,belmont', `Sedgwick to Belmont: ${more.home.stops.join(', ')}`);

  // Leaving in the middle.
  const half = await p.evaluate(async () => {
    const g = sim.game, T = g.trains, P = sim.player, out = {}, rooms = () => g.rooms.list.filter((r) => r.hx === 7.2).length, clean = () => !g.act && !T.ride.trip && rooms() === 0 && Math.abs(sim.stage.zoom) < 0.5;
    await meet('belmont', 0); tap('KeyE'); go(30); const was = [P.x, P.z];
    // A menu stops the ride, so nobody misses their stop.
    g.menu('map'); const c0 = T.fleet.clock; go(5); out.menu = !sim.input.active && T.fleet.clock === c0 && !!g.act && g.stuck === 'You are on a train';
    sim.menu.close(); go(1); out.goes = T.fleet.clock > c0 && Math.hypot(P.x - was[0], P.z - was[1]) > 1;
    const st = at('belmont'), to = st.world(...st.plan.door); await sim.teleport(...to); go(1);
    out.gone = clean() && Math.hypot(P.x - to[0], P.z - to[1]) < 1.5; hold(['KeyW'], 0.5); out.walks = Math.hypot(P.vx, P.vz) >= 0 && sim.game.prompts.current?.label !== 'Get off';
    // Same with the outside view on and from a seat.
    await meet('belmont', 0); tap('KeyE'); tap('Space'); tap('KeyV'); go(20); await sim.teleport(...to); go(0.5); out.view = clean() && Math.hypot(sim.stage.camera.position.x - P.x, sim.stage.camera.position.z - P.z) < 5;
    // A bike stays outside, a jetpack is put away.
    await meet('belmont', 0); g.garage.summon('jetpack'); go(0.3); const worn = g.garage.riding; tap('KeyE'); if (!g.act) tap('KeyE'); out.pack = !worn || (!!g.act && !g.garage.riding); if (g.act) tap('KeyE'); out.end = clean();
    return out;
  });
  t.ok(half.menu && half.goes, `a menu stops the ride and it goes on afterwards ${JSON.stringify(half)}`);
  t.ok(half.gone && half.view, 'a teleport ends the ride and leaves nothing behind');
  t.ok(half.pack && half.end, 'a jetpack is put away on boarding');
  t.end(errs);
  await b.close();
})();
