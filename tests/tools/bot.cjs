// Helpers that play like a person: walk or ride toward points with the keys, follow a line, measure what a site costs.
// Call `await bot(p)` once per page load; the functions then exist in the page.
exports.bot = (p) => p.evaluate(() => {
  const P = sim.player, G = sim.garage, W = sim.world;
  // Passers-by and traffic turn up by chance. The bot does not look out for them, so they are not solid for it.
  const crowd = W.collision.moving;
  if (crowd) crowd.push = () => crowd.length;
  const turn = (a) => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };
  window.prompt_ = () => sim.game.prompts.current?.label ?? null;
  /** Walk to a point on foot. True when it got there. */
  window.walkTo = (x, z, stop = 0.8, max = 40, run = false) => {
    const keys = run ? ['KeyW', 'ShiftLeft'] : ['KeyW'];
    for (let t = 0; t < max && Math.hypot(P.x - x, P.z - z) > stop; t += 0.1) { P.yaw = Math.atan2(P.x - x, P.z - z); for (const k of keys) sim.input.set(k, true); sim.advance(0.1, 1 / 30); }
    for (const k of keys) sim.input.set(k, false);
    sim.advance(0.15);
    return Math.hypot(P.x - x, P.z - z) <= stop + 0.35;
  };
  window.lookAt = (x, z) => { P.yaw = Math.atan2(P.x - x, P.z - z); };
  /** Follow a line of [x, z] points with a vehicle or on foot, steering with A and D and braking for corners.
   *  o: look (metres ahead), max (seconds), top (speed to hold), fast (press Shift), until (stop early). */
  window.follow = (line, o = {}) => {
    const { look = 7, max = 240, top = 99, fast = false, until = () => false } = o, S = [0];
    for (let i = 1; i < line.length; i++) S.push(S[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const at = (s) => { let i = 1; while (i < line.length - 1 && s > S[i]) i++; const t = Math.min(1, Math.max(0, (s - S[i - 1]) / (S[i] - S[i - 1] || 1))); return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t]; };
    let s = 0, t = 0, stuck = 0, worst = 0, slow = 0, low = 1e9, back = 0, bumps = 0;
    const keys = ['KeyW', 'KeyA', 'KeyD', 'KeyS', 'ShiftLeft'], step = 1 / 30;
    for (; t < max; t += step) {
      // Progress is the nearest point a little ahead of the last one.
      let bd = 1e9, bs = s;
      for (let q = Math.max(0, s - 2); q <= Math.min(S[S.length - 1], s + 14); q += 0.5) { const [x, z] = at(q), d = Math.hypot(P.x - x, P.z - z); if (d < bd) { bd = d; bs = q; } }
      s = Math.max(s, bs); worst = Math.max(worst, bd);
      if (S[S.length - 1] - s < 2.5 || until()) break;
      const v = Math.hypot(P.vx, P.vz), [tx, tz] = at(s + look + v * 0.35), want = Math.atan2(P.x - tx, P.z - tz), ride = G.riding && G.def.kind !== 'pack', e = turn(want - (ride ? G.current.yaw : P.yaw));
      if (!ride) P.yaw = want;
      // Against a railing: back off once or twice, as anybody would.
      back -= step;
      const down = back > 0 ? { KeyS: true } : { KeyW: v < top, KeyS: ride && v > top + 1.5, KeyA: ride && e > 0.04, KeyD: ride && e < -0.04, ShiftLeft: fast && Math.abs(e) < 0.6 && v < top };
      for (const k of keys) sim.input.set(k, !!down[k]);
      sim.advance(step, step);
      if (t > 3 && v < 0.6 && back <= 0) { stuck += step; if (ride && stuck > 0.7 && bumps < 3) { bumps++; back = 1.2; stuck = 0; } if (stuck > 2.5) break; } else stuck = 0;
      if (t > 3) { low = Math.min(low, v); if (v < 3) slow += step; }
    }
    for (const k of keys) sim.input.set(k, false);
    return { t, s, length: S[S.length - 1], done: S[S.length - 1] - s < 2.6, worst, stuck: stuck > 2.5, bumps, slow, low, at: [P.x, P.z].map((q) => +q.toFixed(1)) };
  };
  /** Like follow, for long lines: stops the clock every 160 m until the ground ahead has loaded. */
  window.journey = async (line, o = {}) => {
    const total = { t: 0, s: 0, done: true, worst: 0, bumps: 0, at: null, legs: [] };
    for (let i = 0; i < line.length - 1; ) {
      while (!W.isReady(P.x, P.z, 230)) { W.update(P.x, P.z); await new Promise((r) => setTimeout(r, 3)); }
      let j = i + 1, l = Math.hypot(line[j][0] - P.x, line[j][1] - P.z);
      // A long straight is cut up as well.
      if (l > 170) { const k = 150 / l, mid = [P.x + (line[j][0] - P.x) * k, P.z + (line[j][1] - P.z) * k]; line = [...line.slice(0, j), mid, ...line.slice(j)]; l = 150; }
      while (j < line.length - 1 && l < 130) { const d = Math.hypot(line[j + 1][0] - line[j][0], line[j + 1][1] - line[j][1]); if (l + d > 170) break; l += d; j++; }
      const r = follow([[P.x, P.z], ...line.slice(i + 1, j + 1)], o);
      total.t += r.t; total.s += r.s; total.worst = Math.max(total.worst, r.worst); total.bumps += r.bumps; total.at = r.at; total.legs.push(+r.t.toFixed(1));
      if (o.until?.()) return total;
      if (!r.done) { total.done = false; return total; }
      i = j;
    }
    return total;
  };
  /** Everything said until a message matches, in game time and real time, since some things run on the page's own clock. */
  window.heard = async (re, max = 9000) => {
    let all = '', k = 0;
    for (const t0 = performance.now(); performance.now() - t0 < max; ) { sim.advance(0.1); const s = said(); if (s) all += (all && ' | ') + s; if (re.test(all)) break; if (++k > 30) await new Promise((r) => setTimeout(r, 60)); }
    return all;
  };
  /** What the line for timed runs says, or null. */
  window.job = () => { const e = document.querySelector('.job'); return !e || e.hidden ? null : [...e.children].filter((c) => !c.hidden && c.tagName !== 'BUTTON').map((c) => c.textContent).filter(Boolean).join(' | '); };
  /** Take a boat past points [x, z] in turn, steering the way people do: by where it is really going, not by the bow.
   *  o: max (seconds), ease (let go of the throttle when this far off), fast, until. */
  window.pilot = (pts, o = {}) => {
    const { max = 160, ease = 0.45, fast = false, until = () => false } = o, step = 1 / 30, keys = ['KeyW', 'KeyA', 'KeyD', 'ShiftLeft'];
    let i = 0, t = 0;
    for (; i < pts.length && t < max && !until(); t += step) {
      const p = pts[i], a = i ? pts[i - 1] : [P.x - (p[0] - P.x), P.z - (p[1] - P.z)], n = pts[i + 1] ?? p, l = Math.hypot(n[0] - a[0], n[1] - a[1]) || 1;
      if ((P.x - p[0]) * (n[0] - a[0]) / l + (P.z - p[1]) * (n[1] - a[1]) / l > 0 && Math.hypot(P.x - p[0], P.z - p[1]) < 30) { i++; continue; }
      const B = G.current, v = Math.hypot(P.vx, P.vz), d = Math.hypot(P.x - p[0], P.z - p[1]), k = Math.max(0, 1 - (d - 4) / (0.8 * Math.max(6, v))) * 0.5, tx = p[0] + (n[0] - p[0]) * k, tz = p[1] + (n[1] - p[1]) * k;
      const rate = (Math.max(4, v) / B.def.base) * Math.tan(B.steer) * 0.42, going = v > 2 ? Math.atan2(-P.vx, -P.vz) : B.yaw, e = turn(Math.atan2(P.x - tx, P.z - tz) - going - turn(B.yaw - going) / 2 - rate * 0.5), down = { KeyW: Math.abs(e) < ease || v < 7, KeyA: e > 0.05, KeyD: e < -0.05, ShiftLeft: fast && Math.abs(e) < 0.12 && d > 30 };
      for (const q of keys) sim.input.set(q, !!down[q]);
      sim.advance(step, step);
    }
    for (const q of keys) sim.input.set(q, false);
    return { t, done: i >= pts.length, i };
  };
  /** Fly the jetpack to points [x, y, z] in turn, passing within `near` metres. Steers like a player: looks where it goes, holds W, Space and C. */
  window.fly = (pts, o = {}) => {
    const { near = 1.6, max = 120, fast = false, until = () => false, beyond = 4 } = o, step = 1 / 30, keys = ['KeyW', 'KeyS', 'Space', 'KeyC', 'ShiftLeft'];
    let t = 0, i = 0;
    const legs = pts.map((p, k) => { const a = k ? pts[k - 1] : [P.x, P.y, P.z], b = pts[k + 1] ?? p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; return { p, d: d.map((q) => q / l) }; });
    for (; i < legs.length && t < max && !until(); t += step) {
      const { p, d } = legs[i], y = P.y + 1, along = (P.x - p[0]) * d[0] + (y - p[1]) * d[1] + (P.z - p[2]) * d[2];
      if (along > 0 && Math.hypot(P.x - p[0], y - p[1], P.z - p[2]) < near + 8) { i++; continue; }
      // Line up a little in front of the ring first, then go through it.
      const k = Math.max(-9, Math.min(beyond, along + 7)), tx = p[0] + d[0] * k - P.vx * 0.45, ty = p[1] + d[1] * k - P.vy * 0.35, tz = p[2] + d[2] * k - P.vz * 0.45, h = Math.hypot(tx - P.x, tz - P.z);
      P.yaw = Math.atan2(P.x - tx, P.z - tz);
      const down = { KeyW: h > 0.6, KeyS: false, Space: ty - y > 0.5, KeyC: ty - y < -0.5, ShiftLeft: fast && h > 14 };
      for (const q of keys) sim.input.set(q, !!down[q]);
      sim.advance(step, step);
    }
    for (const q of keys) sim.input.set(q, false);
    return { t, done: i >= legs.length, i };
  };
  /** Draw calls and triangles that sites add to the picture (shadow passes included), and what they take to build. */
  window.cost = (...ids) => {
    const S = sim.game.sites, R = sim.stage.renderer.info.render, count = () => { sim.draw(); return [R.calls, R.triangles]; }, roots = ids.map((i) => S.live.get(i)?.root).filter(Boolean);
    const [a, b] = count();
    for (const r of roots) r.visible = false;
    const [c, d] = count();
    for (const r of roots) r.visible = true;
    const build = ids.map((i) => { const s = S.list.find((q) => q.id === i); let best = 1e9; for (let k = 0; k < 10 && (k < 3 || best > 15); k++) { const t0 = performance.now(); s.build(); best = Math.min(best, performance.now() - t0); } return +best.toFixed(1); });
    const live = ids.map((i) => S.live.get(i)).filter((q) => q?.update), t0 = performance.now();
    for (let k = 0; k < 200; k++) for (const q of live) q.update(1 / 60, 5);
    return { calls: a - c, tris: b - d, build, update: +((performance.now() - t0) / 200).toFixed(3), live: roots.length };
  };
  window.wet = () => W.surface(P.x, P.z).water;
});

/** Save now, put `save` in its place if given, and load the page again as a player would. */
exports.reload = async (p, save) => {
  await p.evaluate((s) => { sim.store.touch(); sim.store.flush(); if (s) { localStorage.setItem('chicago-sim.save', JSON.stringify(s)); sim.store.over = true; } }, save ?? null); // the game writes once more when its page goes away
  await p.reload();
  await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 150000 }); // slow only when the machine is busy
  await p.evaluate(() => {
    sim.paused = true;
    window.hold = (keys, s) => { for (const k of keys) sim.input.set(k, true); sim.advance(s); for (const k of keys) sim.input.set(k, false); };
    window.tap = (k) => { sim.input.set(k, true); sim.advance(1 / 60); sim.input.set(k, false); sim.advance(1 / 60); };
    window.said = () => { const n = [...document.querySelectorAll('.notes .note'), ...sim.hud.waiting.splice(0).map((w) => w.n)].map((e) => e.textContent).join(' | '); document.querySelector('.notes').replaceChildren(); return n; };
    sim.play();
  });
  await exports.bot(p);
};
