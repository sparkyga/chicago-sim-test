// Helpers for pictures of mini golf: give this to shot.cjs with --pre "$(cat .v2/tools/golf/help.js)". Then for instance "js:await tee(2)", "js:await tee(4); aim(0.1); hold(0.7)", "js:await tee(0); putt(0, 0.62); until('card')".
(async () => {
  const at = (n) => import(new URL(`/src/landmarks/lawn/${n}.ts`, location.href).href);
  [window.course, window.putts, window.greens] = await Promise.all(['course', 'putt', 'greens'].map(at));
  window.G = sim.game; window.P = sim.player; window.S = sim.store.data; S.camera.foot = 'third'; window.peek = () => G.act?.peek?.() ?? null;
  for (let i = 0; i < 3; i++) S.counts['how:golf'] = 3;
  window.quiet = () => { sim.hud.tick(20); sim.hud.tick(20); document.querySelector('.notes').replaceChildren(); document.querySelector('.gains').replaceChildren(); };
  /** Stand at the tee of hole i (0 to 8) and begin. With `look` the flight from the cup is not skipped. */
  window.tee = async (i, look = false, list = course.HOLES) => { if (G.act) { G.act.cancel?.(); G.act = null; } const h = list[i], [x, z] = course.toWorld(h, -0.75, 0); window.hole = h; const far = Math.hypot(P.x - x, P.z - z) > 40; if (far) await sim.teleport(x, z, 0); P.place(x, z, 0); sim.advance(0.4); tap('KeyE'); if (!look) { tap('Space'); sim.advance(1.4); } quiet(); };
  /** Turn from where the lane goes, in radians to the left. */
  window.aim = (d) => { P.yaw += d; sim.advance(0.3); };
  window.press = (s) => { sim.input.set('Space', true); sim.advance(s); }; window.release = () => sim.input.set('Space', false);
  window.putt = (d, s) => { aim(d); press(s); release(); sim.advance(0.05); };
  /** Until the phase is this, the camera is close, or `f` says so. */
  window.until = (f, most = 20) => { const ok = typeof f === 'function' ? f : f === 'close' ? () => peek()?.close : () => peek()?.phase === f; for (let t = 0; t < most && !ok(); t += 1 / 60) sim.advance(1 / 60); return ok(); };
  /** The best stroke from here, tried in the head: [turn from where one looks now, seconds]. */
  window.think = (list = course.HOLES) => { const q = peek(), h = list.find((e) => e.id === q.hole), { to } = course.ahead(h, q.x, q.z), d0 = Math.atan2(to[1] - q.z, to[0] - q.x), now = greens.course.clock[h.id]; let best = null; for (let f = 6; f <= 81; f += 3) for (let i = 0; i < 25; i++) { const dir = d0 + (i / 12 - 1) * 0.3, c = { ...putts.ball(q.x, q.z), y: q.y }; putts.hit(c, dir, f / 81); putts.play(h, c, now + f / 60 + 0.2); const v = c.state === 'in' ? f * 0.001 : c.state === 'lost' ? 9 : 1 + course.ahead(h, c.x, c.z).left; if (!best || v < best[0]) best = [v, dir, f / 60]; } const want = h.a - best[1] - Math.PI / 2; let d = (want - P.yaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return [d, best[2]]; };
})()
