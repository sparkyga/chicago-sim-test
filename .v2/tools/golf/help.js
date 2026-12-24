// Helpers for pictures of mini golf: give this to shot.cjs with --pre "$(cat .v2/tools/golf/help.js)". Then for instance "js:await tee(2)", "js:await tee(4); aim(0.1); hold(0.7)", "js:await tee(0); putt(0, 0.62); until('card')".
(async () => {
  const at = (n) => import(new URL(`/src/landmarks/lawn/${n}.ts`, location.href).href);
  [window.course, window.putts, window.greens, window.range, window.drives] = await Promise.all(['course', 'putt', 'greens', 'range', 'drive'].map(at));
  window.G = sim.game; window.P = sim.player; window.S = sim.store.data; S.camera.foot = 'third'; window.peek = () => G.act?.peek?.() ?? null;
  for (let i = 0; i < 3; i++) S.counts['how:golf'] = 3;
  window.quiet = () => { sim.hud.tick(20); sim.hud.tick(20); document.querySelector('.notes').replaceChildren(); document.querySelector('.gains').replaceChildren(); };
  /** Stand at the tee of hole i (0 to 8) and begin. With `look` the flight from the cup is not skipped. */
  window.tee = async (i, look = false, list = course.HOLES) => { if (G.act) { G.act.cancel?.(); G.act = null; } const h = list[i], [x, z] = course.toWorld(h, -0.75, 0); window.hole = h; const far = Math.hypot(P.x - x, P.z - z) > 40; if (far) await sim.teleport(x, z, 0); P.place(x, z, 0); sim.advance(0.4); tap('KeyE'); if (!look) { tap('Space'); sim.advance(1.4); } quiet(); };
  /** Stand in bay i of the range, upstairs or not, and begin. */
  window.bay = async (i, up = true) => { if (G.act) { G.act.cancel?.(); G.act = null; } const R = range.RANGE, b = R.bays[i], [x, z] = R.out(b, R.tee - 0.5, -0.5), y = up ? R.deck : R.floor; if (Math.hypot(P.x - x, P.z - z) > 60) await sim.teleport(x, z, 0); P.place(x, z, b.a - Math.PI / 2); P.y = y; P.eyeY = y + 1.66; P.grounded = true; for (let k = 0; k < 3; k++) S.counts['how:swing'] = 3; sim.advance(0.3); tap('KeyE'); sim.advance(0.4); quiet(); };
  /** Draw calls and thousands of triangles of a site and of what the games add to the scene, as the camera stands now. */
  window.cost = (id) => { const R = sim.stage.renderer, root = sim.game.sites.live.get(id)?.root, own = sim.stage.scene.children.filter((o) => /^(lawn-|trail|golf)/.test(o.name)), all = [root, ...own].filter(Boolean), was = all.map((o) => o.visible), one = () => { R.info.autoReset = false; R.info.reset(); sim.draw(); const { calls, triangles } = R.info.render; R.info.autoReset = true; return [calls, triangles]; }; const a = one(); all.forEach((o) => { o.visible = false; }); const b = one(); all.forEach((o, i) => { o.visible = was[i]; }); return `${id}: ${a[0] - b[0]} calls, ${((a[1] - b[1]) / 1000).toFixed(1)}k triangles of ${a[0]} and ${(a[1] / 1000).toFixed(0)}k`; };
  /** On the platform of the ballpark. */
  window.deck = async (go = true) => { if (G.act) { G.act.cancel?.(); G.act = null; } const U = (await at('upperdeck')).UPPER, [x, y, z] = U.tee; if (Math.hypot(P.x - x, P.z - z) > 60) await sim.teleport(x, z, -0.69); P.place(x - 0.4, z + 0.5, -0.69); P.y = y; P.eyeY = y + 1.66; P.grounded = true; for (let k = 0; k < 3; k++) S.counts['how:swing'] = 3; sim.advance(0.4); if (go) { tap('KeyE'); sim.advance(0.4); } quiet(); };
  /** A whole swing: hold for the yards that are asked for (or a share), let go, tap `late` seconds off. Stops `more` seconds after the hit. */
  window.swing = (late = 0, more = 0.05, share = 0) => { const q = peek(), p = share || Math.min(1.1, (q.yards ?? q.full) / q.full); press(drives.holdFor(p)); release(); const F = 1 / 60; sim.advance(F); sim.advance(0.34 + late - 2 * F, F); tap('Space'); sim.advance(more); };
  /** Turn from where the lane goes, in radians to the left. */
  window.aim = (d) => { P.yaw += d; sim.advance(0.3); };
  window.press = (s) => { sim.input.set('Space', true); sim.advance(s); }; window.release = () => sim.input.set('Space', false);
  window.putt = (d, s) => { aim(d); press(s); release(); sim.advance(0.05); };
  /** Until the phase is this, the camera is close, or `f` says so. */
  window.until = (f, most = 20) => { const ok = typeof f === 'function' ? f : f === 'close' ? () => peek()?.close : () => peek()?.phase === f; for (let t = 0; t < most && !ok(); t += 1 / 60) sim.advance(1 / 60); return ok(); };
  /** The best stroke from here, tried in the head: [turn from where one looks now, seconds]. */
  window.think = (list = course.HOLES) => { const q = peek(), h = list.find((e) => e.id === q.hole), { to } = course.ahead(h, q.x, q.z), d0 = Math.atan2(to[1] - q.z, to[0] - q.x), now = greens.course.clock[h.id]; let best = null; for (let f = 6; f <= 81; f += 3) for (let i = 0; i < 25; i++) { const dir = d0 + (i / 12 - 1) * 0.3, c = { ...putts.ball(q.x, q.z), y: q.y }; putts.hit(c, dir, f / 81); putts.play(h, c, now + f / 60 + 0.2); const v = c.state === 'in' ? f * 0.001 : c.state === 'lost' ? 9 : 1 + course.ahead(h, c.x, c.z).left; if (!best || v < best[0]) best = [v, dir, f / 60]; } const want = h.a - best[1] - Math.PI / 2; let d = (want - P.yaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return [d, best[2]]; };
})()
