// Helpers for pic.cjs and for the console of the browser.
Object.assign(window, {
  P: sim.player,
  vol(id = window.ID) { return sim.game.sites.live.get(`volley:${id}`)?.root?.userData.volley; },
  AT: { north: [2234.0, 707.8, 2.612], oak: [2236, 1893, 2.6], field: [1655.3, 412.9, 1.866], quiet: [1814.9, 237.5, 2.183 + Math.PI] },
  /** Stand at a place of the court's frame and look at another. */
  at(x, z, lx = 0, lz = 0, pitch = 0) { const [cx, cz, a] = AT[ID], c = Math.cos(a), s = Math.sin(a), w = (u, v) => [cx + u * c + v * s, cz - u * s + v * c], [X, Z] = w(x, z), [U, V] = w(lx, lz); P.x = X; P.z = Z; P.y = sim.world.floor(X, Z, 1e4).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.yaw = Math.atan2(X - U, Z - V); P.pitch = pitch; sim.game.rig.cut(); },
  async go(id = 'north') { window.ID = id; const [x, z] = AT[id]; await sim.teleport(x, z + 9, 0); run(0.4); window.V = vol(); window.L = V?.live.get(id); at(-3, 7); run(0.4); },
  run(s, dt = 1 / 60) { sim.advance(s, dt); },
  key(k, s = 1 / 60) { sim.input.set(k, true); sim.advance(s, 1 / 60); sim.input.set(k, false); sim.advance(1 / 60, 1 / 60); },
  /** Join in, with or without the lesson, and somebody of a kind at the keys. */
  async join(who = 'good', { lesson = false, seed = 5, row = 0 } = {}) { sim.store.data.counts['volley:taught'] = lesson ? 0 : 1; sim.store.data.counts['volley:row'] = row; const { Hand, PLAYERS, random } = await import('/tests/sim/volleybot.mjs'); at(-3, 5.2); run(0.2); key('KeyE'); window.hand = new Hand(V, sim.input, PLAYERS[who], random(seed)); },
  /** Let it go on until something is the case, at most so many seconds. */
  until(f, most = 60) { for (let t = 0; t < most; t += 1 / 60) { hand?.step(); sim.advance(1 / 60, 1 / 60); if (f(V.match, V)) return t; } return -1; },
  /** The next touch of a kind is so many seconds away. */
  before(kind, s = 0, man = null, most = 90) { return until((m) => m.plan && m.plan.kind === kind && (man === null || m.plan.man.id === man) && m.plan.at - m.t <= s && m.phase === 'rally', most); },
  clean() { sim.hud.tick(20); sim.hud.tick(20); sim.hud.waiting.length = 0; document.querySelector('.notes').replaceChildren(); document.querySelector('.gains')?.replaceChildren(); },
});
window.hand = null;
