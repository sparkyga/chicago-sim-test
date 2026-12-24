// People on the sidewalks: how many, where they walk, how they cross, and how they treat the player.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ settings: { life: 1, viewRadius: 320, shadows: false } }), t = suite('sidewalk');
  const run = (f, a) => p.evaluate(f, a), go = (x, z, yaw = 0) => p.evaluate((a) => sim.teleport(...a), [x, z, yaw]);
  await p.waitForFunction(() => sim.game.street.ready, null, { timeout: 150000 });
  await run(() => {
    window.L = sim.game.street; window.F = L.walkers; window.T = L.traffic; window.N = L.net; window.P = sim.player;
    const W = sim.world, C = W.collision;
    /** Distance from a point to a walk's line. */
    const off = (l, x, z) => { let d = 1e9; for (let v = 0; v + 1 < l.n; v++) { const ex = l.x[v + 1] - l.x[v], ez = l.z[v + 1] - l.z[v], s = Math.max(0, Math.min(1, ((x - l.x[v]) * ex + (z - l.z[v]) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - l.x[v] - ex * s, z - l.z[v] - ez * s)); } return d; };
    window.stroll = (seconds) => {
      const o = { steps: 0, in120: 0, max: 0, wall: [], off: [], touch: 0, hit: [], jump: 0, stuck: [], popIn: 0, popOut: 0, crossed: 0, red: 0, walked: 0 }, was = new Map();
      const at = (q) => `${Math.round(q.x)},${Math.round(q.z)}`;
      for (let i = 0; i < seconds * 30; i++) {
        sim.advance(1 / 30, 1 / 30); o.steps++;
        let c = 0;
        for (const w of F.all) {
          const q = w.p, d = Math.hypot(q.x - P.x, q.z - P.z), e = was.get(w);
          if (d < 120) c++;
          if (!e) { if (i > 2 && d < 142 && !w.way && !L.hidden(q.x, q.y, q.z)) o.popIn++; // out of a door and off a bus they may come
            was.set(w, { x: q.x, z: q.z, y: q.y, d, idle: 0, walk: w.walk, gone: w.doing }); }
          else {
            const m = Math.hypot(q.x - e.x, q.z - e.z); o.walked += m; if (m > 0.15) o.jump++;
            e.idle = m < 0.004 && !w.way ? e.idle + 1 / 30 : 0; if (e.idle > 62) o.stuck.push(at(q));
            if (w.walk !== e.walk) { if (N.wk[w.walk]) { o.crossed++; const k = N.wk[w.walk]; if (k > 1) { const c = N.over[w.walk], s = (((T.time - (c >> 3) * 1.875 - [0, 30, 0, 20, 40, 0, 38, 0][c & 7]) % 60) + 60) % 60; if (s < [25, 25, 15, 15, 15, 33, 17, 25][c & 7] + 3) o.red++; } } e.walk = w.walk; }
            e.x = q.x; e.z = q.z; e.y = q.y; e.d = d; e.gone = w.way && (w.doing === 'in' || w.doing === 'board');
          }
          if (i % 3 || w.ghost || w.spot) continue; // through a door, or on a bench
          const own = C.moving.splice(0), r = C.resolve(q.x, q.z, q.y, q.y + 1.7, 0.12, 0.35); // people are solid themselves
          C.moving.push(...own);
          const deep = Math.hypot(r.x - q.x, r.z - q.z);
          // Where exactly, how deep, and what they were doing there, so that a rare one can be found again.
          if (deep > 0.03) o.wall.push(`${q.x.toFixed(2)},${q.z.toFixed(2)} by ${deep.toFixed(2)} m, ${(q.y - W.surface(q.x, q.z).y).toFixed(2)} m up, ${q.mode}, ${i} steps in, seen for ${e ? e.idle.toFixed(1) : 'the first time'}, others ${F.all.filter((u) => u !== w).map((u) => Math.hypot(u.p.x - q.x, u.p.z - q.z)).filter((v) => v < 1.5).map((v) => v.toFixed(2)).join('+') || 'none'}, player ${d.toFixed(2)} m`);
          if (!w.way && off(w.line, q.x, q.z) > 1.7) o.off.push(at(q));
          for (const u of F.all) if (u !== w && !u.ghost && !u.spot && Math.hypot(u.p.x - q.x, u.p.z - q.z) < 0.4) o.touch++;
          for (const k of T.cars) { const fx = q.x - k.x, fz = q.z - k.z; if (Math.abs(fx * k.hx + fz * k.hz) < k.len / 2 && Math.abs(fz * k.hx - fx * k.hz) < k.hw && Math.abs(k.y - q.y) < 2) o.hit.push(at(q)); }
        }
        for (const [w, e] of was) if (!F.all.includes(w)) { if (e.d < 142 && !e.gone && !L.hidden(e.x, e.y, e.z)) o.popOut++; was.delete(w); }
        o.in120 += c; o.max = Math.max(o.max, c);
      }
      o.in120 /= o.steps;
      return o;
    };
  });
  const uniq = (l) => [...new Set(l)].slice(0, 6).join(' ');

  await go(-51.5, -2226.8, 0.9);
  let r = await run(() => stroll(100));
  t.ok(r.in120 > 1.5 && r.max <= 20, `Belmont and Clark at noon: ${r.in120.toFixed(1)} people within 120 m, at most ${r.max}`);
  t.ok(!r.wall.length && !r.off.length, `nobody walks through a wall, tree or parked car, or leaves the sidewalk ${uniq(r.wall)} ${uniq(r.off)}`);
  t.ok(!r.hit.length && r.touch === 0, `nobody walks through a car or another person ${uniq(r.hit)} ${r.touch}`);
  t.ok(!r.stuck.length && r.jump === 0 && r.walked > 200, `they get along: ${r.walked.toFixed(0)} m walked ${uniq(r.stuck)}`);
  t.ok(r.popIn === 0 && r.popOut === 0, `nobody appears or disappears in view (${r.popIn}, ${r.popOut})`);
  t.ok(r.crossed > 0 && r.red === 0, `${r.crossed} crossings, none begun on red (${r.red})`);

  await go(-2190, 1160, 0.8); await run(() => stroll(15)); // the street fills
  r = await run(() => stroll(60));
  t.ok(r.in120 > 2 && r.max <= 11 && !r.wall.length && !r.hit.length, `Milwaukee Avenue: ${r.in120.toFixed(1)} on average, at most ${r.max} ${uniq(r.wall)}`);
  await go(-1900, -1500, 0);
  r = await run(() => stroll(40));
  t.ok(r.max <= 3 && !r.wall.length, `a side street: ${r.in120.toFixed(1)} on average, at most ${r.max}`);

  // Stand in someone's way, then wave.
  await go(-51.5, -2226.8, 0.9);
  r = await run(() => {
    let near = 9, moved = 0, tries = 0;
    for (let n = 0; n < 60; n++) {
      const w = F.all.find((q) => N.wk[q.walk] === 0 && !q.wave && !q.way && q.since < 4 && // one who is simply walking
        (q.forth ? q.line.len - q.s : q.s) > 9 && Math.hypot(q.p.x - P.x, q.p.z - P.z) < 150);
      if (!w) { sim.advance(1, 1 / 30); continue; }
      const q = w.p, s0 = w.forth ? w.s + 5 : w.s - 5, L0 = w.line; let k = 0; while (k < L0.n - 2 && L0.s[k + 1] < s0) k++; const f = (s0 - L0.s[k]) / (L0.s[k + 1] - L0.s[k]);
      P.x = L0.x[k] + (L0.x[k + 1] - L0.x[k]) * f; P.z = L0.z[k] + (L0.z[k + 1] - L0.z[k]) * f; P.y = sim.world.surface(P.x, P.z).y; P.vx = P.vz = 0; L.last = [P.x, P.z];
      const x = P.x, z = P.z, ux = Math.sin(q.yaw), uz = Math.cos(q.yaw); let min = 9, past = false;
      for (let i = 0; i < 330; i++) { sim.advance(1 / 30, 1 / 30); min = Math.min(min, Math.hypot(q.x - P.x, q.z - P.z)); if ((q.x - P.x) * -ux + (q.z - P.z) * -uz > 1) { past = true; break; } }
      const pushed = (moved = Math.max(moved, Math.hypot(P.x - x, P.z - z)));
      near = Math.min(near, min);
      if (!past && ++tries < 4) { sim.advance(5, 1 / 30); continue; } // turned a corner, or found no room and went back
      P.x = q.x - Math.sin(q.yaw + 1.2) * 2.5; P.z = q.z - Math.cos(q.yaw + 1.2) * 2.5; P.y = q.y; sim.advance(1 / 30);
      let waved = false;
      for (let i = 0; i < 6 && !waved; i++) { F.greet(P.x, P.z); sim.advance(1, 1 / 30); waved = F.all.some((u) => u.p.mode === 'wave'); }
      sim.advance(4, 1 / 30);
      return { min: near, past, pushed, waved, on: w.wave <= 0 && w.p.mode !== 'wave' };
    }
    return null;
  });
  t.ok(r && r.past && r.min > 0.45 && r.pushed < 0.02, `someone steps around the player, ${r?.min.toFixed(2)} m apart`);
  t.ok(r && r.waved && r.on, 'someone close waves back, then walks on');

  // Fewer at night, in rain and in snow; coats in the cold.
  r = await run(async () => {
    const S = sim.settings, o = {};
    for (const [k, set] of Object.entries({ noon: {}, night: { time: 'night' }, rain: { weather: 'rain' }, snow: { weather: 'snow', season: 'winter' } })) {
      Object.assign(S, { time: 'noon', weather: 'clear', season: 'summer' }, set); sim.game.applySettings?.(); sim.advance(4, 1 / 30);
      o[k] = +L.crowd.toFixed(2); if (k === 'noon' || k === 'snow') o[`${k}Cold`] = F.cold;
    }
    S.life = 0; sim.advance(1 / 30, 1 / 30); o.off = F.all.length;
    Object.assign(S, { time: 'noon', weather: 'clear', season: 'summer', life: 1 }); sim.advance(2, 1 / 30); o.back = F.all.length;
    return o;
  });
  t.ok(r.night < r.noon * 0.7 && r.rain < r.noon * 0.7 && r.snow < r.noon * 0.7, `fewer at night (${r.night}), in rain (${r.rain}) and in snow (${r.snow}) than at noon (${r.noon})`);
  t.ok(!r.noonCold && r.snowCold, 'coats in winter only');
  t.ok(r.off === 0 && r.back > 0, 'the setting takes them away and brings them back at once');
  t.end(errs);
  await b.close();
})();
