// Coming back: on a platform, on a roof, on a bridge, indoors, on a boat; from a save of version 1; and when what one stood on is gone.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ settings: { viewRadius: 320, renderScale: 0.6, shadows: false } }), t = suite('continue');
  const again = async (save) => {
    if (save) await p.evaluate((s) => { sim.store.onLeave = () => {}; sim.store.data = Object.assign(sim.store.data, s); sim.store.touch(); }, save);
    const want = await p.evaluate(() => { sim.store.flush(); return sim.store.data.at; });
    await p.reload(); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled, null, { timeout: 150000 });
    const r = await p.evaluate(() => { sim.paused = true; const P = sim.player, y0 = P.y; sim.play(); sim.advance(0.6); const W = sim.world, out = { x: P.x, z: P.z, y: P.y, y0, kind: W.floor(P.x, P.z, P.y + 0.3).kind, ground: W.surface(P.x, P.z).y, riding: sim.garage.def?.id ?? '', wet: P.swimming, go: document.querySelector('.go').textContent, free: !W.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.7), cam: sim.stage.camera.position.y }; return out; });
    await p.evaluate(() => { window.hold ??= (keys, s) => { for (const k of keys) sim.input.set(k, true); sim.advance(s); for (const k of keys) sim.input.set(k, false); }; });
    return { ...r, off: Math.hypot(r.x - want.x, r.z - want.z), want };
  };
  const say = (r) => `${r.off.toFixed(1)} m off, ${(r.y - r.ground).toFixed(1)} m up on the ${r.kind}`;
  /** Stand on the highest floor below a height, and take a few steps so that the game writes it down. */
  const stand = (x, z, y) => p.evaluate(async ([x, z, y]) => { sim.garage.forget(); await sim.teleport(x, z, 0); const P = sim.player; P.y = sim.world.floor(x, z, y).y; P.eyeY = P.y + 1.66; P.grounded = true; sim.advance(2.5); return { y: P.y, up: P.y - sim.world.surface(P.x, P.z).y, z: P.z }; }, [x, z, y]);

  // The middle of a platform of the L, found by its class and height: the bed of the tracks is a deck, too, 1.2 m lower, and there a train moves one aside.
  const plat = await p.evaluate(async () => { await sim.teleport(-300, -2200, 0); const W = sim.world; for (let r = 0; r < 90; r += 1) for (let a = 0; a < 24; a++) { const x = -300 + Math.cos(a * 0.2618) * r, z = -2200 + Math.sin(a * 0.2618) * r, f = W.floor(x, z, 60), g = W.surface(x, z).y, ok = (u, v) => { const q = W.floor(x + u, z + v, 60); return q.kind === 'deck' && Math.abs(q.y - f.y) < 0.1; }; if (f.kind === 'deck' && f.y - g > 5.9 && ok(0.8, 0) && ok(-0.8, 0) && ok(0, 1) && ok(0, -1) && !W.collision.blocked(x, z, f.y + 0.3, f.y + 1.8)) return [x, z, f.y + 0.5]; } return null; });
  const s = await stand(...plat); let r = await again();
  t.ok(s.up > 4 && r.off < 1 && Math.abs(r.y - s.y) < 0.3 && r.free, `on an L platform one is still up there (${say(r)}, "${r.go}")`);
  // A roof in the neighborhood.
  const roof = await p.evaluate(async () => { const W = sim.world, P = sim.player; for (let r = 20; r < 120; r += 3) for (let a = 0; a < 32; a++) { const x = P.x + Math.cos(a * 0.196) * r, z = P.z + Math.sin(a * 0.196) * r, f = W.floor(x, z, 200), flat = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([u, v]) => Math.abs(W.floor(x + u, z + v, 200).y - f.y) < 0.05); if (f.kind === 'roof' && flat && f.y - W.surface(x, z).y > 6 && !W.enclosed(x, z)) return [x, z, 200]; } return null; });
  const q = await stand(...roof); r = await again();
  t.ok(q.up > 5 && r.off < 1 && Math.abs(r.y - q.y) < 0.3, `on a roof too (${say(r)})`);
  // The jetpack parks on the roof with its wearer.
  await p.evaluate(() => { sim.garage.summon('bike'); sim.advance(2.5); }); const bike = await p.evaluate(() => sim.garage.def?.id); r = await again();
  t.ok(bike !== 'bike' || (r.riding === 'bike' && Math.abs(r.y - q.y) < 0.6), `with a bike on the roof the bike is there as well (${r.riding || 'on foot'}, ${say(r)})`);
  // Up in the air: down to the street.
  await p.evaluate(() => { sim.garage.forget(); sim.garage.summon('jetpack'); hold(['Space', 'KeyW'], 5); }); const up = await p.evaluate(() => sim.player.y - sim.world.surface(sim.player.x, sim.player.z).y); r = await again();
  t.ok(up > 15 && r.y - r.ground < up - 8 && r.free && r.off < 60, `who left while flying is put down (${up.toFixed(0)} m up before; ${say(r)})`);
  // Wading boat on the lake, as before.
  await p.evaluate(async () => { sim.garage.forget(); await sim.teleport(2500, 500, 0); sim.garage.summon('boat'); hold(['KeyW'], 2); sim.advance(2.2); }); r = await again();
  t.ok(r.riding === 'boat' && r.off < 12, `on the lake one is in the boat (${r.riding}, ${r.off.toFixed(0)} m off)`);
  // Indoors, also where the floor is as low as the street: the rows of the Music Box.
  await stand(-1138, -3320, 7.9); r = await again(); const inside = await p.evaluate(() => !!sim.game.rooms.at(sim.player.x, sim.player.y + 1, sim.player.z));
  t.ok(inside && r.off < 1 && r.free, `who leaves in the middle of a film comes back to it (${say(r)})`);
  // A save of version 1 has whole metres and no height.
  r = await again({ at: { x: -459, z: -3018, yaw: 0.3 }, ride: '' }); t.ok(r.off < 5 && r.kind === 'ground' && r.free, `a save of version 1 comes back on the street (${say(r)})`);
  // What was underfoot is no longer there: the street, not the air.
  r = await again({ at: { x: -459, z: -3018, yaw: 0.3, y: 44 }, ride: '' }); t.ok(r.off < 8 && r.y - r.ground < 1 && r.free, `a height with nothing there is ignored (${say(r)})`);
  t.end(errs);
  await b.close();
})();
