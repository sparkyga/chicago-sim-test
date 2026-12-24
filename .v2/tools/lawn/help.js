// Helpers for pic.cjs and for the console of the browser.
Object.assign(window, {
  P: sim.player, G: sim.game, wait: (ms) => new Promise((r) => setTimeout(r, ms)), peek: () => sim.game.act?.peek?.() ?? null,
  run(s, dt = 1 / 60) { sim.advance(s, dt); },
  key(k, s = 1 / 60) { sim.input.set(k, true); sim.advance(s, 1 / 60); sim.input.set(k, false); },
  /** No messages, no title cards. */
  clean() { sim.hud.tick(20); sim.hud.tick(20); sim.hud.waiting.length = 0; document.querySelector('.notes').replaceChildren(); document.querySelector('.gains').replaceChildren(); },
  async mods() { window.LANES ??= await import(new URL('/src/landmarks/lawn/lanes.ts', location.href).href); },
  /** Go to a lane and stand at one end of it. */
  async lane(id, end = -1) { await mods(); const l = LANES.LANES.find((q) => q.id === id), [x, z] = LANES.at(l, end * 5.6, 1.1 * -end); window.L = l; await sim.teleport(x, z, Math.atan2(x - l.x, z - l.z)); run(0.6); clean(); return sim.game.prompts.current?.label; },
  /** Play there: 1 against the regular, 2 alone. */
  async game(n = 1) { tap('KeyE'); await wait(20); if (!sim.game.act) { tap(`Digit${n}`); await wait(20); } run(0.4); clean(); return sim.game.act?.title; },
  /** Hold until the ring is at u and let go; `w` is where the hand aims. */
  throwAt(u = 0.7, w = 0.045, f = 0) { for (let i = 0; i < 900 && peek()?.phase !== 'aim'; i++) run(1 / 30, 1 / 60); const q = peek(); if (!q || q.phase !== 'aim') return q?.phase; sim.player.yaw -= (w - q.aim) / 1.43; run(1 / 60); sim.input.set('Space', true); run(0.3 + (u + 1.2) / 3 + 1 / 60); sim.input.set('Space', false); run(1 / 60 + f); clean(); return peek().phase; },
  /** Until something is true. */
  till(f, most = 20) { let t = 0; while (t < most && !f()) { run(1 / 60); t += 1 / 60; } clean(); return +t.toFixed(2); },
});
