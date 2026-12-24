// Helpers in the page for looking at the at-bat.
window.X = {
  async at(mode = 'practice', o = {}) {
    const plan = await import('/src/landmarks/wrigley/plan.ts'), sw = await import('/src/landmarks/baseball/swing.ts');
    X.plan = plan; X.sw = sw;
    await sim.teleport(...plan.fromHome(-1.4, 1.3), plan.YAW_OUT);
    for (let i = 0; i < 80 && !sim.game.sites.ready(sim.player.x, sim.player.z); i++) sim.advance(1 / 30, 1 / 30);
    sim.advance(1); X.G = sim.stage.scene.children.find((c) => c.name === 'ballgame').userData; X.B = X.G.batting;
    let seed = o.seed ?? 7; const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647; X.B.rnd = X.B.plate.rnd = dice;
    if (o.left) sim.store.data.counts['bat:left'] = 1;
    if (o.veteran !== false) { sim.store.data.counts['how:bat'] = 9; sim.store.data.counts['rounds:homer'] = 4; }
    sim.advance(0.1); sim.hud.waiting.splice(0); X.B.start(mode); X.step(0.05);
    sim.hud.waiting.splice(0); document.querySelector('.notes').replaceChildren();
  },
  step(s, h = 1 / 60) { while (s > 1e-6) { const d = Math.min(s, h); sim.advance(d, d); s -= d; } },
  until(phase, most = 1500) { let n = 0; while (X.B.peek().phase !== phase && n++ < most) sim.advance(1 / 60); return n < most; },
  /** Wait for the next pitch, let it be `pitch`, and swing `late` seconds after the right moment with the bat dx beside and dy under the ball. */
  swing(late = 0, dx = 0, dy = 0.03, pitch = {}) {
    const B = X.B, P = B.plate; let n = 0;
    while (!(P.pitch && !P.gone && !P.asked) && n++ < 900) sim.advance(1 / 60);
    const p = P.pitch; Object.assign(p, { kind: 'fastball', time: 0.66, y: 0.82, r: 0, ...pitch });
    X.aim(dx, dy);
    X.to(p.time - X.sw.SWING + (sim.hud.touch ? 0.05 : 0.03) + late);
    B.button.fake = 0; sim.input.set('Space', true); sim.advance(1e-4, 1e-4); sim.input.set('Space', false);
  },
  aim(dx, dy) { const P = X.B.plate, p = P.pitch, A = P.assist; P.free = true; P.want.x = P.mark.x = p.r - dx / (1 - A); P.want.y = P.mark.y = p.y - dy / (1 - A); P.moved = 0; },
  /** On to a moment of the pitch. */
  to(t) { const P = X.B.plate; while (P.t < t - 1e-5) { const d = Math.min(1 / 120, t - P.t); sim.advance(d, d); } },
  fly(t) { const B = X.B; let n = 0; while ((B.peek().fly?.t ?? 0) < t && n++ < 900) sim.advance(1 / 60); },
};
// 16-inch
window.Y = {
  async at(id = 'south', o = {}) {
    const plan = await import('/src/landmarks/fields/plan.ts'), pl = await import('/src/landmarks/baseball/plate.ts'), sw = await import('/src/landmarks/baseball/swing.ts'); X.sw = sw;
    const p = plan.FIELDS.find((q) => q.id === id), d = plan.diamond(p, sim.world), [x, z] = pl.ahead(d, -1.3, 1.4);
    await sim.teleport(x, z, -d.aim); for (let i = 0; i < 120 && !sim.game.sites.live.has('field:' + id); i++) sim.advance(1 / 30, 1 / 30);
    sim.advance(1); Y.S = sim.stage.scene.children.find((c) => c.name === 'softball').userData.softball; X.B = Y.S;
    let seed = o.seed ?? 7; Y.S.rnd = Y.S.plate.rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    if (o.left) sim.store.data.counts['bat:left'] = 1;
    sim.store.data.counts['how:bat'] = 9; if (o.stay) return; sim.hud.waiting.splice(0); Y.S.start(); X.step(0.05); sim.hud.waiting.splice(0); document.querySelector('.notes').replaceChildren();
  },
  until(f, most = 1500) { let n = 0; while (!f() && n++ < most) sim.advance(1 / 60); return n < most; },
  phase(p) { return Y.until(() => Y.S.peek().phase === p); },
  since(t) { return Y.until(() => Y.S.since >= t); },
  /** Set who is on base before the next pitch. */
  on(...b) { Y.S.I.on = b.map(Boolean); Y.S.haunt(); Y.S.bases.show(Y.S.I); },
};
window.Z = { async at(id, mode, o = {}) {
  const plan = await import('/src/landmarks/fields/plan.ts'), pl = await import('/src/landmarks/baseball/plate.ts'), sw = await import('/src/landmarks/baseball/swing.ts'); X.sw = sw;
  const p = plan.FIELDS.find((q) => q.id === id), d = plan.diamond(p, sim.world), [x, z] = pl.ahead(d, -1.3, 1.4);
  await sim.teleport(x, z, -d.aim); for (let i = 0; i < 120 && !sim.game.sites.live.has('field:' + id); i++) sim.advance(1 / 30, 1 / 30);
  sim.advance(1); Z.G = sim.stage.scene.children.filter((c) => c.name === 'ground').map((c) => c.userData.ground).find((g) => g.p.id === id); X.B = Z.G.batting; let seed = o.seed ?? 7; X.B.rnd = X.B.plate.rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  sim.store.data.counts['how:bat'] = 9; sim.store.data.counts['rounds:homer'] = 4; if (!mode) return; sim.hud.waiting.splice(0); X.B.start(mode); X.step(0.05); sim.hud.waiting.splice(0); document.querySelector('.notes').replaceChildren(); } };
