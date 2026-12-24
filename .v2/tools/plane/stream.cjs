// Does the ground arrive in time at full speed, and how long do frames take?   node .v2/tools/plane/stream.cjs [phone]
// Flies down the lakefront and over the city in real time without drawing, so only loading and game logic count.
const { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const phone = process.argv[2] === 'phone', { b, p, errs } = await open({ w: 640, h: 360, settings: { viewRadius: phone ? 320 : 560 }, save: { tutorial: true, xp: 9999 } });
  console.log(await p.evaluate(async () => {
    const out = [];
    for (const [x, z, yaw, y] of [[1950, 1900, 0.42, 70], [1300, 1600, 0.6, 90]]) {
      await sim.teleport(2300, 1500, 0); if (sim.garage.def?.id !== 'plane') sim.garage.summon('plane'); await sim.teleport(x, z, yaw);
      const G = sim.garage; if (!G.riding) { G.summon('jetpack'); sim.input.set('Space', true); sim.advance(5); sim.input.set('Space', false); G.summon('plane'); }
      const v = G.current; v.place(x, y, z, yaw); v.flight.launch(68); v.flight.hold = y;
      let near = 1e9, bare = 0, n = 0; const ms = []; sim.input.set('ShiftLeft', true);
      const t0 = performance.now(); let last = t0;
      while (performance.now() - t0 < 10000) {
        const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
        if (dt > 0) { const a = performance.now(); sim.advance(dt, dt); ms.push(performance.now() - a); n++; if (!sim.world.isReady(v.x, v.z, 30)) bare++; let r = 30; while (r < 600 && sim.world.isReady(v.x, v.z, r)) r += 30; near = Math.min(near, r); }
        await new Promise((r) => setTimeout(r, 8));
      }
      sim.input.set('ShiftLeft', false); ms.sort((a, b) => a - b);
      out.push(`from ${x},${z} to ${v.x.toFixed(0)},${v.z.toFixed(0)}: ${n} frames, missing ground under it in ${bare}, loaded at least ${near} m around, ms median ${ms[n >> 1].toFixed(1)} 99% ${ms[Math.floor(n * 0.99)].toFixed(1)} worst ${ms.slice(-6).map((q) => q.toFixed(0)).join(' ')}`);
    }
    return out.join('\n');
  }), errs.join('\n').slice(0, 600));
  await b.close();
})();
