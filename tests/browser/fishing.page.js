// Helpers for the fishing suites. They run in the page.
(async () => {
  const K = await import('/src/landmarks/fishing/kinds.ts'), F = sim.game.fishing;
  Object.assign(window, { K, F, A: () => F.angler, L: () => sim.store.data.fish, P: sim.player, G: sim.garage });
  window.until = (f, max = 30) => { let s = 0; while (s < max && !f()) { sim.advance(1 / 60); s += 1 / 60; } return s; };
  /** What is offered after standing still. After packing up it takes a little longer than the second it takes at first. */
  window.offered = (s = 2.7) => { sim.advance(s); return sim.game.prompts.current?.label ?? ''; };
  /** Everything fishing may put into the world, the hands or the screen. */
  window.traces = () => ({ scene: sim.stage.scene.children.length, hands: sim.game.avatar.root.children.length, act: !!sim.game.act, rod: !!A(), arc: !document.querySelector('.fishing').hidden, near: sim.stage.camera.position.distanceTo({ x: P.x, y: P.eyeY, z: P.z }) < 6 });
  window.clean = (a, b) => a.scene === b.scene && a.hands === b.hands && !b.act && !b.rod && !b.arc && b.near;
  window.cast = (power = 0.6) => { sim.input.set('Space', true); until(() => A().phase === 'load' && A().power >= power, 3); sim.input.set('Space', false); until(() => A().phase === 'wait', 4); return A().dist; };
  /** No fish shows in the water unless a test asks for one, or it would take the bait from the fish on trial. */
  F.shoal.who = () => null;
  /** The same luck in every run. */
  let seed = 5; window.dice = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /** Put a certain fish on the hook, biting in `at` seconds. */
  window.hooked = (id, at = 1) => { A().o.rnd = dice; const q = K.kind(id); A().plan = { what: { kind: q, junk: null, len: q.len[1], lb: q.lb }, at: A().t + at, nibbles: [], window: q.window, again: false }; };
  window.strike = () => { A().o.rnd = dice; until(() => A().biting, 9); sim.advance(0.25); sim.input.set('Space', true); sim.advance(0.1); if (A().fish) A().fish.slips = 1e9; /* no hook slips by itself in a test */ return A().phase; };
  /** Let go when the line gets tight, lean against the fish, give line when it jumps. */
  window.fight = (stop = () => false, max = 90) => { let s = 0; while (s < max && A()?.phase === 'fight' && !stop(A())) { const a = A(), f = a.fish; sim.input.set('Space', a.tension < a.limit * 0.84 && f.move.name !== 'jump'); sim.input.set('KeyA', f.dir > 0); sim.input.set('KeyD', f.dir < 0); sim.advance(1 / 60); s += 1 / 60; } for (const k of ['Space', 'KeyA', 'KeyD']) sim.input.set(k, false); return A()?.phase; };
  window.leftovers = () => said();
  /** Take the rod out here. Gives an empty string, or what is in the way. */
  window.begin = () => { for (const k of ['Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD']) sim.input.set(k, false); leftovers(); const l = offered(); tap('KeyE'); sim.advance(0.3); return A() ? '' : JSON.stringify([l, F.still, F.found, P.x, P.y, P.z, P.vx, P.vz, P.grounded, P.swimming, sim.input.active, sim.game.settled, !!sim.game.act, !!sim.game.emote, G.walking]); };
})();
