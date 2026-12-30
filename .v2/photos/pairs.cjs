// The fronts of pairs.py out of the game, each from the very place where its photo was taken, made straight in the same way: node .v2/photos/pairs.cjs views.json outdir
const { open } = require('../../tests/browser/lib.cjs'), fs = require('fs');
(async () => {
  const [list, out] = process.argv.slice(2), V = JSON.parse(fs.readFileSync(list, 'utf8')), [W, H] = V[0].size;
  const { b, p, errs } = await open({ w: W, h: H, settings: { viewRadius: 200, shadows: true, season: 'winter', time: 'noon', weather: 'clear' }, save: { tutorial: true } });
  await p.evaluate(() => { const s = document.createElement('style'); s.textContent = 'body > *:not(#app){visibility:hidden!important}'; document.head.append(s); });
  for (const v of V) {
    const png = await p.evaluate(async (v) => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms)), [W, H] = v.size; await sim.teleport(v.x, v.z, v.yaw); const t0 = performance.now(); while ((sim.world.pending || !sim.game.settled) && performance.now() - t0 < 25000) { sim.advance(1 / 60); await wait(10); }
      for (let k = 0; k < 14; k++) { sim.advance(1 / 30); if (k % 5 === 0) await wait(10); }
      const c = sim.stage.camera; if (sim.game.avatar) sim.game.avatar.root.visible = false; if (v.bare) sim.world.green.grove.root.visible = false;
      const put = () => { const X = Math.max(Math.abs(v.l), Math.abs(v.r)), Y = Math.max(Math.abs(v.b), Math.abs(v.t)), k = W / (v.r - v.l); c.position.set(v.x, v.y, v.z); c.rotation.set(0, v.yaw, 0); c.near = Math.max(0.3, v.d - 5.5); c.fov = 2 * Math.atan(Y / v.d) * 180 / Math.PI; c.aspect = X / Y; c.setViewOffset(2 * X * k, 2 * Y * k, (v.l + X) * k, (Y - v.t) * k, W, H); c.updateProjectionMatrix(); c.updateMatrixWorld(true); };
      put(); sim.stage.ask(2); await wait(120); put(); sim.stage.render(0, 2); const u = sim.stage.renderer.domElement.toDataURL('image/jpeg', 0.9); c.clearViewOffset(); c.near = 0.1; return u;
    }, v);
    fs.writeFileSync(`${out}/${v.k}.jpg`, Buffer.from(png.split(',')[1], 'base64'));
  }
  if (errs.length) console.log(errs.slice(0, 4).join('\n')); await b.close();
})();
