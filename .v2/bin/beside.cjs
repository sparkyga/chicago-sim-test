// Used by beside.py: views from the standpoints of street photos, upright, cut like the photos.   node beside.cjs list.json outdir      list: [{ f, x, z, up, tx, tz, hw, top, low }] tangents from the middle
const { open } = require(`${process.env.V2}/../tests/browser/lib.cjs`), fs = require('fs');
(async () => {
  const [list, out] = process.argv.slice(2), L = JSON.parse(fs.readFileSync(list, 'utf8')), [W, H] = (process.env.SIZE || '480x426').split('x').map(Number);
  const { b, p, errs } = await open({ w: W, h: H, settings: { viewRadius: 200, shadows: true, season: process.env.SEASON || 'winter', time: 'noon', weather: 'clear', life: 0 }, save: { tutorial: true } });
  await p.evaluate(() => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
  for (const v of L) {
    const u = await p.evaluate(async ([v, W, H]) => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms)), yaw = Math.atan2(v.x - v.tx, v.z - v.tz), at = sim.world.clampToPlay(v.x, v.z); await sim.teleport(at[0], at[1], yaw, 0); const t0 = performance.now(); while ((sim.world.pending || !sim.game.settled) && performance.now() - t0 < 20000) { sim.advance(1 / 60); await wait(10); }
      sim.advance(0.2, 1 / 10); sim.game.avatar.root.visible = false;
      const c = sim.stage.camera, T = Math.max(v.top, -v.low), full = H * 2 * T / (v.top - v.low); c.position.set(v.x, sim.world.surface(v.x, v.z).y + v.up, v.z); c.rotation.set(0, yaw, 0); c.fov = Math.atan(T) * 360 / Math.PI; c.aspect = W / full;
      c.setViewOffset(W, full, 0, (T - v.top) / (2 * T) * full, W, H); c.updateProjectionMatrix(); c.updateMatrixWorld(true); sim.stage.render(0, v.up); const u = sim.stage.renderer.domElement.toDataURL('image/jpeg', 0.86); c.clearViewOffset(); return u;
    }, [v, W, H]);
    fs.writeFileSync(`${out}/${v.f}`, Buffer.from(u.split(',')[1], 'base64'));
  }
  if (errs.length) console.log(errs.slice(0, 5).join('\n')); await b.close();
})();
