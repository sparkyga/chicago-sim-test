// The game's half of beside.py: beside.cjs views.json 500x450   with [file, camera x, z, looks at x, z, tangent a pixel, tangent of the middle] each
const { open } = require(`${process.env.V2}/../tests/browser/lib.cjs`), fs = require('fs');
(async () => {
  const V = JSON.parse(fs.readFileSync(process.argv[2])), [W, H] = process.argv[3].split('x').map(Number);
  const { b, p, errs } = await open({ w: W, h: H, settings: { viewRadius: 260, shadows: true, season: process.env.SEASON || 'winter', time: process.env.TIME || 'noon', weather: process.env.WEATHER || 'clear', life: 0 } });
  await p.evaluate(() => { const s = document.createElement('style'); s.textContent = '.hud{display:none!important}'; document.head.append(s); });
  for (const [f, x, z, tx, tz, s, mid] of V) {
    const u = await p.evaluate(async ([x, z, tx, tz, s, mid, W, H]) => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms)); await sim.teleport(x, z, Math.atan2(x - tx, z - tz)); const t0 = performance.now(); while ((sim.world.pending || !sim.game.settled) && performance.now() - t0 < 25000) { sim.advance(1 / 60); await wait(10); }
      for (let k = 0; k < 8; k++) sim.advance(1 / 30); const cam = sim.stage.camera, y = sim.world.surface(x, z).y + 2.2; if (sim.game.avatar) sim.game.avatar.root.visible = false;
      const put = () => { cam.position.set(x, y, z); cam.fov = 80; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.lookAt(tx, y, tz); const n = cam.near; cam.projectionMatrix.makePerspective(-W / 2 * s * n, W / 2 * s * n, (mid + H / 2 * s) * n, (mid - H / 2 * s) * n, n, cam.far, cam.coordinateSystem); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true); };
      put(); sim.stage.ask(2.2); await wait(120); put(); sim.stage.render(0, 2.2); return sim.stage.renderer.domElement.toDataURL('image/jpeg', 0.85);
    }, [x, z, tx, tz, s, mid, W, H]);
    fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64'));
  }
  if (errs.length) console.log(errs.slice(0, 3).join('\n')); await b.close();
})();
