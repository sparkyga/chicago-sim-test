// Pictures of the game for beside.py: node beside.cjs PREFIX W H reads PREFIX.json, [x, z, dx, dz, half width, top, low] each (slopes), and writes PREFIX-0.jpg …  SEASON, TIME, WEATHER as in look.
const { open } = require(`${__dirname}/../../tests/browser/lib.cjs`), fs = require('fs');
(async () => {
  const [pre, w, h] = process.argv.slice(2), W = +w, H = +h, V = JSON.parse(fs.readFileSync(pre + '.json'));
  const { b, p, errs } = await open({ w: W, h: H, settings: { viewRadius: 260, shadows: true, season: process.env.SEASON || 'summer', time: process.env.TIME || 'noon', weather: process.env.WEATHER || 'clear' } });
  for (let i = 0; i < V.length; i++) {
    const url = await p.evaluate(async ([v, W, H, first]) => {
      const [x, z, dx, dz, hw, top, low] = v, wait = (ms) => new Promise((r) => setTimeout(r, ms)); if (first) { const s = document.createElement('style'); s.textContent = '.hud{display:none!important}'; document.head.append(s); }
      await sim.teleport(x, z, Math.atan2(-dx, -dz)); const t0 = performance.now(); while ((sim.world.pending || !sim.game.settled) && performance.now() - t0 < 25000) { sim.advance(1 / 60); await wait(8); }
      for (let k = 0; k < 12; k++) { sim.advance(1 / 30); if (k % 4 === 0) await wait(8); }
      // Looking level with a shifted lens, so that walls stay upright as in the photo: a frame as high as twice the larger half, of which the part from top to low is drawn.
      const cam = sim.stage.camera, y = sim.world.surface(x, z).y + 2.3, half = Math.max(top, -low), full = half * 2 / (top - low) * H;
      const put = () => { cam.position.set(x, y, z); cam.fov = Math.atan(half) * 360 / Math.PI; cam.aspect = W / full; cam.setViewOffset(W, full, 0, (half - top) / (2 * half) * full, W, H); cam.lookAt(x + dx * 10, y, z + dz * 10); cam.updateMatrixWorld(true); };
      if (sim.game.avatar) sim.game.avatar.root.visible = false; put(); sim.stage.ask(2.3); await wait(100); put(); sim.stage.render(0, 2.3); const u = sim.stage.renderer.domElement.toDataURL('image/jpeg', 0.88); cam.clearViewOffset(); return u;
    }, [V[i], W, H, i === 0]);
    fs.writeFileSync(`${pre}-${i}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  }
  if (errs.length) console.log(errs.slice(0, 5).join('\n')); await b.close();
})();
