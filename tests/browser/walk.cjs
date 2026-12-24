// The start, walking, jumping and the edge of the map.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ start: false });
  const t = suite('walk');
  const start = await p.evaluate(() => { sim.play(); sim.game.tutorial.stop(false); const P = sim.player; return { x: P.x, z: P.z, on: sim.world.surface(P.x, P.z).cls, lake: sim.world.classAt(1950, 214) }; });
  t.ok(Math.hypot(start.x - 2067, start.z - 655) < 8 && [8, 9, 16].includes(start.on), `starts on the path at North Avenue Beach (class ${start.on})`);

  // Open road, away from walls.
  const walk = await p.evaluate(async () => {
    await sim.teleport(-2275, 1200, Math.PI); // Damen Ave, facing south
    const a = [sim.player.x, sim.player.z];
    sim.input.set('KeyW', true); sim.advance(5); sim.input.set('KeyW', false); sim.advance(0.5);
    const w = Math.hypot(sim.player.x - a[0], sim.player.z - a[1]);
    const c = [sim.player.x, sim.player.z];
    sim.input.set('KeyW', true); sim.input.set('ShiftLeft', true); sim.advance(5); sim.input.set('ShiftLeft', false); sim.input.set('KeyW', false); sim.advance(0.5);
    const r = Math.hypot(sim.player.x - c[0], sim.player.z - c[1]);
    let top = 0; const y0 = sim.player.y;
    sim.input.set('Space', true); sim.advance(1 / 60); sim.input.set('Space', false);
    for (let i = 0; i < 90; i++) { sim.advance(1 / 60); top = Math.max(top, sim.player.y - y0); }
    return { w, r, top, back: sim.player.y - y0, dz: sim.player.z - a[1] };
  });
  t.ok(walk.w > 15 && walk.w < 20, `walks ${walk.w.toFixed(1)} m in 5 s`);
  t.ok(walk.r > 38 && walk.r < 50, `runs ${walk.r.toFixed(1)} m in 5 s`);
  t.ok(walk.dz > 0, 'heading south increases z');
  t.ok(walk.top > 0.8 && walk.top < 1.4 && Math.abs(walk.back) < 0.4, `jumps ${walk.top.toFixed(2)} m and lands`);

  // The edge of the map is no wall: a few steps past it one is stopped by a barricade or a fence, or turned around farther out.
  const edge = await p.evaluate(async () => {
    const r = {};
    for (const [n, x, z, yaw] of [['west', -3080, 600, Math.PI / 2], ['east', 2872, 1200, -Math.PI / 2], ['south', 900, 2190, Math.PI], ['north', -1000, -3790, 0]]) {
      await sim.teleport(x, z, yaw);
      let far = -1e9;
      sim.input.set('KeyW', true); sim.input.set('ShiftLeft', true); for (let i = 0; i < 24; i++) { sim.advance(1); far = Math.max(far, sim.world.past(sim.player.x, sim.player.z)[0]); } sim.input.set('KeyW', false); sim.input.set('ShiftLeft', false);
      r[n] = Math.round(far);
    }
    return r;
  });
  t.ok(Object.values(edge).every((d) => d < 91) && edge.west > 1 && edge.north > 1, `nobody gets far past the edge, in metres: ${JSON.stringify(edge)}`);
  t.end(errs);
  await b.close();
})();
