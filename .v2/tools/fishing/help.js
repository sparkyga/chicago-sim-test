// Helpers for pictures of fishing (pic.cjs) and for the console of the browser. Works with the bundle of V1 too.
Object.assign(window, {
  P: sim.player, G: sim.garage, F: sim.game.fishing, A: () => sim.game.fishing.angler, L: () => sim.store.data.fish,
  key(k, s = 1 / 60) { sim.input.set(k, true); sim.advance(s, 1 / 60); sim.input.set(k, false); sim.advance(1 / 60, 1 / 60); },
  down(k) { sim.input.set(k, true); }, up(k) { sim.input.set(k, false); },
  run(s) { sim.advance(s, 1 / 60); },
  until(f, m = 30) { let s = 0; while (s < m && !f()) { sim.advance(1 / 60); s += 1 / 60; } return s; },
  third() { sim.store.data.camera.foot = 'third'; L().view = 'third'; sim.game.rig.cut(); }, first() { sim.store.data.camera.foot = 'first'; L().view = 'first'; sim.game.rig.cut(); },
  clean() { sim.hud.tick(20); sim.hud.tick(20); sim.hud.waiting.length = 0; document.querySelector('.notes').replaceChildren(); document.querySelector('.gains').replaceChildren(); },
  /** Stand somewhere and take the rod out. */
  async at(x, z, yaw, pitch = 0) { await sim.teleport(x, z, yaw, pitch); run(3); const l = sim.game.prompts.current?.label ?? ''; if (l === 'Fish here') { key('KeyE'); run(1.5); } clean(); return l; },
  cast(p = 0.6) { down('Space'); until(() => A().phase === 'load' && A().power >= p, 3); up('Space'); until(() => A().phase === 'wait', 4); },
  /** The same luck every time. */
  dice: (() => { let q = 5; return () => { q = (q + 0x6d2b79f5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })(),
  /** Put a certain fish on the hook. It bites in `at` seconds. */
  hook(id, at = 1, big = 1) { const q = K.kind(id), a = A(); a.o.rnd = dice; a.plan = { what: { kind: q, junk: null, len: q.len[1] * big, lb: q.lb * big ** 3.1 }, at: a.t + at, nibbles: [], window: q.window, again: false }; },
  strike() { until(() => A().biting, 9); run(0.25); down('Space'); run(0.1); if (A().fish) A().fish.slips = 1e9; },
  /** Fight well until `stop` says so. */
  fight(stop = () => false, max = 90) { let s = 0; while (s < max && A()?.phase === 'fight' && !stop(A())) { const a = A(), f = a.fish; sim.input.set('Space', a.tension < a.limit * 0.84 && f.move.name !== 'jump'); sim.input.set('KeyA', f.dir > 0); sim.input.set('KeyD', f.dir < 0); sim.advance(1 / 60); s += 1 / 60; } for (const k of ['Space', 'KeyA', 'KeyD']) sim.input.set(k, false); return A()?.phase; },
  /** Camera at one point, looking at another; no interface. */
  look(x, y, z, a, b, c) { window.EYE = [x, y, z, a, b, c]; for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; sim.game.avatar.root.visible = true; },
  async ready() { window.K = await import('/src/landmarks/fishing/kinds.ts'); F.shoal.who = () => null; },
});
Object.assign(window, {
  /** On the ice: sit down at hole number i (the open ones are 0, 1, 2). */
  async hole(i = 0) { const h = F.ice.holes[i] ?? [[1296.5, -1070.5, 0.35], [1308.5, -1074.5, 0.1], [1321, -1081.5, 0.6]].map(([x, z, yaw]) => ({ x, z, yaw }))[i]; await sim.teleport(h.x + Math.sin(h.yaw) * 1.3, h.z + Math.cos(h.yaw) * 1.3, h.yaw); run(1.2); const l = sim.game.prompts.current?.label ?? ''; if (l === 'Sit down and fish') { key('KeyE'); run(3); } clean(); return l; },
  /** Somebody comes by the jig, and bites if `bites`. */
  mark(id = 'perch', d = 3, m = 0.4, bites = false) { const q = K.kind(id), H = A().hole, k = { d, m, t: 30, v: 0, what: { kind: q, junk: null, len: q.len[1], lb: q.lb } }; H.marks = [k]; H.next = 60; if (bites) { H.y = d; k.m = 1; } return k; },
});
