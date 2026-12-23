// Helpers that play like a person: walk or ride toward points with the keys, follow a line, measure what a site costs.
// Call `await bot(p)` once per page load; the functions then exist in the page.
exports.bot = (p) => p.evaluate(() => {
  const P = sim.player, G = sim.garage, W = sim.world;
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
    let s = 0, t = 0, stuck = 0, worst = 0, slow = 0, low = 1e9;
    const keys = ['KeyW', 'KeyA', 'KeyD', 'KeyS', 'ShiftLeft'], step = 1 / 30;
    for (; t < max; t += step) {
      // Progress is the nearest point a little ahead of the last one.
      let bd = 1e9, bs = s;
      for (let q = Math.max(0, s - 2); q <= Math.min(S[S.length - 1], s + 14); q += 0.5) { const [x, z] = at(q), d = Math.hypot(P.x - x, P.z - z); if (d < bd) { bd = d; bs = q; } }
      s = Math.max(s, bs); worst = Math.max(worst, bd);
      if (S[S.length - 1] - s < 2.5 || until()) break;
      const v = Math.hypot(P.vx, P.vz), [tx, tz] = at(s + look + v * 0.35), want = Math.atan2(P.x - tx, P.z - tz), ride = G.riding && G.def.kind !== 'pack', e = turn(want - (ride ? G.current.yaw : P.yaw));
      if (!ride) P.yaw = want;
      const down = { KeyW: v < top, KeyS: ride && v > top + 1.5, KeyA: ride && e > 0.04, KeyD: ride && e < -0.04, ShiftLeft: fast && Math.abs(e) < 0.6 && v < top };
      for (const k of keys) sim.input.set(k, !!down[k]);
      sim.advance(step, step);
      if (t > 3 && v < 0.6) { stuck += step; if (stuck > 2.5) break; } else stuck = 0;
      if (t > 3) { low = Math.min(low, v); if (v < 3) slow += step; }
    }
    for (const k of keys) sim.input.set(k, false);
    return { t, s, length: S[S.length - 1], done: S[S.length - 1] - s < 2.6, worst, stuck: stuck > 2.5, slow, low, at: [P.x, P.z].map((q) => +q.toFixed(1)) };
  };
  /** Draw calls and triangles that sites add to the picture (shadow passes included), and what they take to build. */
  window.cost = (...ids) => {
    const S = sim.game.sites, R = sim.stage.renderer.info.render, count = () => { sim.draw(); return [R.calls, R.triangles]; }, roots = ids.map((i) => S.live.get(i)?.root).filter(Boolean);
    const [a, b] = count();
    for (const r of roots) r.visible = false;
    const [c, d] = count();
    for (const r of roots) r.visible = true;
    const build = ids.map((i) => { const s = S.list.find((q) => q.id === i); let best = 1e9; for (let k = 0; k < 3; k++) { const t0 = performance.now(); s.build(); best = Math.min(best, performance.now() - t0); } return +best.toFixed(1); });
    const live = ids.map((i) => S.live.get(i)).filter((q) => q?.update), t0 = performance.now();
    for (let k = 0; k < 200; k++) for (const q of live) q.update(1 / 60, 5);
    return { calls: a - c, tris: b - d, build, update: +((performance.now() - t0) / 200).toFixed(3), live: roots.length };
  };
  window.wet = () => W.surface(P.x, P.z).water;
});

/** Save now, put `save` in its place if given, and load the page again as a player would. */
exports.reload = async (p, save) => {
  await p.evaluate((s) => { sim.store.touch(); sim.store.flush(); if (s) localStorage.setItem('chicago-sim.save', JSON.stringify(s)); }, save ?? null);
  await p.reload();
  await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 45000 });
  await p.evaluate(() => {
    sim.paused = true;
    window.hold = (keys, s) => { for (const k of keys) sim.input.set(k, true); sim.advance(s); for (const k of keys) sim.input.set(k, false); };
    window.tap = (k) => { sim.input.set(k, true); sim.advance(1 / 60); sim.input.set(k, false); sim.advance(1 / 60); };
    window.said = () => { const n = [...document.querySelectorAll('.notes .note')].map((e) => e.textContent).join(' | '); document.querySelector('.notes').replaceChildren(); return n; };
    sim.play();
  });
  await exports.bot(p);
};
