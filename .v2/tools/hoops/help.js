// Helpers for pic.cjs and for the console of the browser.
Object.assign(window, {
  AT: { 21: [225.6, -168.8], 35: [1651.6, 447.9], 33: [951.4, 1959.2], 7: [-2648.3, -2836.9], 20: [-175.2, 766.1], 22: [-69.2, -3125.4] },
  P: sim.player,
  part(id, k) { for (const m of sim.game.sites.live.get(`courts:${id}`)?.root.children ?? []) if (m.userData[k]) return m.userData[k]; return null; },
  /** Go to a court, by its group. `i` picks one of several. */
  async go(id, i = 0) { const [x, z] = AT[id]; await sim.teleport(x, z, 0); sim.advance(0.3, 1 / 30); window.ID = id; window.H = part(id, 'hoops'); window.Y = part(id, 'yard'); window.I = i; window.C = Y.courts[i]; window.B = Y.balls[i]; window.K = part(id, 'corner'); },
  stand(x, z, yaw = 0, pitch = 0) { P.x = x; P.z = z; P.y = sim.world.floor(x, z, C.y(0, 0) + 1).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.yaw = yaw; P.pitch = pitch; },
  key(k, s = 1 / 60) { sim.input.set(k, true); sim.advance(s, 1 / 60); sim.input.set(k, false); },
  run(s) { sim.advance(s, 1 / 60); },
  /** Pick up the ball of the court. */
  pick() { stand(B.x - 0.6, B.z + 0.2); run(0.3); key('KeyE'); run(0.5); return sim.game.act?.title; },
  /** Stand so many metres from a basket and look at it; `turn` in degrees to the side of the straight line. */
  at(k, d, pitch = 0.14, turn = 0) { const h = C.hoops[k], a = Math.atan2(h.dz, h.dx) + turn * Math.PI / 180, x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d; stand(x, z, Math.atan2(x - h.x, z - h.z), pitch); sim.game.rig.cut(); run(0.4); },
  third() { sim.store.data.camera.foot = 'third'; }, first() { sim.store.data.camera.foot = 'first'; },
  /** No messages, no title cards. */
  clean() { sim.hud.tick(20); sim.hud.tick(20); sim.hud.waiting.length = 0; document.querySelector('.notes').replaceChildren(); document.querySelector('.gains').replaceChildren(); },
  /** Press Space and stop the clock `s` seconds later. up() lets go. */
  press(s) { sim.input.set('Space', true); run(s); }, up(s = 0) { sim.input.set('Space', false); if (s) run(s); },
  /** The ball back in the hands, wherever it is. */
  again() { up(); for (let i = 0; i < 400 && H.state !== 'hands'; i++) { if (i > 90) stand(H.ball.x, H.ball.z); run(1 / 30); } },
  /** Five crates: begin and play so many balls with a good hand; stops `s` seconds into the next one. */
  crates(n = 0, s = 0) { if (!K.crates || H.round !== K.crates) K.play(); for (let i = 0; i < 6000 && K.crates.phase !== 'card' && !(K.crates.n >= n && K.crates.phase === 'hands'); i++) { sim.input.set('Space', K.crates.phase !== 'tones' && (H.state === 'hands' || (H.state === 'load' && H.move.t < 0.69))); run(1 / 60); } sim.input.set('Space', false); if (s) run(s); },
  /** Look down on the court from `up` metres above it, north at the top. */
  above(up = 42, x = C.x, z = C.z) { const y = C.y(0, 0) + up; stand(x, z); sim.advance(0.05); sim.game.act = { update() {}, view(_, c) { c.position.set(x, y, z); c.rotation.set(-Math.PI / 2, 0, 0); return true; } }; document.body.classList.add('bare'); },
  /** Triangles and draw calls of the court and what belongs to it, and of all people who are drawn with the locals. */
  cost() { const r = sim.stage.renderer, one = () => { sim.draw(); return [r.info.render.triangles, r.info.render.calls]; }, all = one(), o = sim.game.sites.live.get(`courts:${ID}`).root, q = sim.game.locals.people.root, arms = H.arms?.mesh; o.visible = false; const none = one(); o.visible = true; const v = q.visible; q.visible = false; const no = one(); q.visible = v; return { court: [all[0] - none[0], all[1] - none[1]], people: [all[0] - no[0], all[1] - no[1]], all, arms: arms?.visible }; },
  /** Go on until something is true, 40 seconds at most. */
  until(f, max = 40) { for (let t = 0; t < max && !f(); t += 1 / 30) run(1 / 30); return !!f(); },
  /** Where the map puts somebody who wants to play here, looking the way they would. */
  arrive(id = ID) { const g = sim.game, q = g.games.list.find((e) => e.id === 'hoops').spots, near = q.reduce((a, b) => (Math.hypot(a.x - AT[id][0], a.z - AT[id][1]) < Math.hypot(b.x - AT[id][0], b.z - AT[id][1]) ? a : b)); stand(near.x, near.z, Math.atan2(near.x - near.look[0], near.z - near.look[1]), 0.02); g.rig.cut(); run(0.4); },
  /** Walk up to whoever plays here, `d` metres away and `turn` degrees round. */
  meet(d = 2, turn = 0) { const r = K.regular, a = Math.atan2(P.z - r.z, P.x - r.x) + turn * Math.PI / 180; until(() => r.has && !r.swing, 12); stand(r.x + Math.cos(a) * d, r.z + Math.sin(a) * d); P.yaw = Math.atan2(P.x - r.x, P.z - r.z); sim.game.rig.cut(); run(1); P.yaw = Math.atan2(P.x - r.x, P.z - r.z); run(0.5); },
  /** Goat: begin, or go on until the regular (`theirs`), or the player (`answer`, `call`) is on, or it is over (`card`). The player shoots with a good hand. */
  goat(phase = 'theirs', calls = 0) {
    const G = K.goat; if (H.round !== G) G.begin();
    for (let i = 0; i < 9000 && !(G.phase === phase && G.calls >= calls); i++) {
      const c = G.called, act = G.phase === 'answer' || G.phase === 'call', h = G.hoop;
      if (act && H.state === 'hands' && !G.ready) { if (c && G.style !== 'layup' && G.style !== 'dunk') { P.x = c.x; P.z = c.z; } P.yaw = Math.atan2(P.x - h.x, P.z - h.z); }
      sim.input.set('KeyW', act && /layup|dunk/.test(G.style ?? '') && H.state === 'hands');
      if (H.state === 'load') { if (H.move.t > H.move.rise - 0.01) sim.input.set('Space', false); } else if (act && H.state === 'hands' && G.ready) sim.input.set('Space', true);
      run(1 / 60);
    }
    sim.input.set('Space', false); sim.input.set('KeyW', false); return G.phase;
  },
  /** Somebody at the controls for `s` seconds: walks to the X, looks at the ring, shoots in the gold. For films of a game. */
  hands(s) {
    const G = K.goat, h = (H.round ?? { hoop: C.hoops[0] }).hoop, set = (k, on) => { if (on !== sim.input.held(k)) sim.input.set(k, on); };
    for (let t = 0; t < s; t += 1 / 60) {
      const c = G.called, act = H.round === G && (G.phase === 'answer' || G.phase === 'call'), d = (a) => Math.atan2(Math.sin(a), Math.cos(a)), far = Math.hypot(P.x - h.x, P.z - h.z), runs = act && /layup|dunk/.test(G.style ?? ''), v = Math.hypot(P.vx, P.vz); let go = false, fast = false;
      if (H.round === G && H.state !== 'load') {
        // For a run: out to six metres first, then at the ring. For a call of one's own: two steps out.
        const call = G.phase === 'call' && H.state === 'hands';
        if (!runs && !call) window.out = false; else if (call ? far < 2.2 : far < 3 && v < 2) window.out = true; else if (far > (call ? 4 : 6)) window.out = false;
        const to = G.phase === 'answer' && !runs && c && !G.on(c) ? [c.x, c.z] : null, want = to ? Math.atan2(P.x - to[0], P.z - to[1]) : window.out ? Math.atan2(h.x - P.x, h.z - P.z) : Math.atan2(P.x - h.x, P.z - h.z);
        P.yaw += Math.max(-0.07, Math.min(0.07, d(want - P.yaw))); go = !!to || window.out || (runs && H.state === 'hands'); fast = runs && !window.out;
      }
      set('KeyW', go); set('ShiftLeft', fast);
      const facing = Math.abs(d(Math.atan2(P.x - h.x, P.z - h.z) - P.yaw)) < 0.05;
      if (H.state === 'load') { if (H.move.t > H.move.rise - 0.005) set('Space', false); } else set('Space', act && H.state === 'hands' && G.ready && facing && !window.out && (!runs || (!window.out && far < 3.1 && v > (G.style === 'dunk' ? 4 : 2.6))));
      sim.advance(1 / 60, 1 / 60);
    }
    set('Space', false); set('KeyW', false); set('ShiftLeft', false);
  },
  look(yaw, pitch) { P.yaw = yaw; if (pitch !== undefined) P.pitch = pitch; sim.game.rig.cut(); run(0.1); },
});
