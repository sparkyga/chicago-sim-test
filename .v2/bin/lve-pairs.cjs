// The game's half of pairs.py: node pairs.cjs shots.json W H     each shot has the standpoint, the way it looks, the size of a pixel and the middle of the picture as tangents
const { open } = require('../../tests/browser/lib.cjs'), fs = require('fs');
(async () => {
  const [, , f, w, h] = process.argv, W = +w, H = +h, L = JSON.parse(fs.readFileSync(f, 'utf8')), t0 = Date.now(), n = Math.min(+process.env.TABS || 2, Math.ceil(L.length / 6));
  await Promise.all(Array.from({ length: n }, async (_, i) => {
    const mine = L.slice(Math.floor((L.length * i) / n), Math.floor((L.length * (i + 1)) / n)), { b, p, errs } = await open({ w: W, h: H, settings: { life: 0, viewRadius: 200, shadows: true, season: process.env.SEASON || 'winter', time: 'noon', weather: 'clear' }, save: { tutorial: true } });
    await p.evaluate(() => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
    for (const s of mine) {
      const u = await p.evaluate(async ([s, W, H]) => {
        const c = sim.stage.camera, yaw = Math.atan2(-s.fx, -s.fz); await sim.teleport(s.x, s.z, yaw, 0); const wait = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = performance.now(); while ((sim.world.pending || !sim.game.settled) && performance.now() - t0 < 15000) { sim.advance(1 / 60); await wait(10); }
        sim.advance(0.2, 1 / 10); sim.game.avatar.root.visible = false; const y = sim.world.surface(s.x, s.z).y + 2.2, up = c.updateProjectionMatrix;
        c.updateProjectionMatrix = function () { const n = this.near, x = (W / 2) * s.s, a = s.mid + (H / 2) * s.s, b = s.mid - (H / 2) * s.s; this.projectionMatrix.makePerspective(-x * n, x * n, a * n, b * n, n, this.far, this.coordinateSystem); this.projectionMatrixInverse.copy(this.projectionMatrix).invert(); };
        c.position.set(s.x, y, s.z); c.rotation.set(0, yaw, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(true); sim.stage.render(0, 2.2); const u = sim.stage.renderer.domElement.toDataURL('image/jpeg', 0.9); c.updateProjectionMatrix = up; c.updateProjectionMatrix(); return u;
      }, [s, W, H]);
      fs.writeFileSync(s.out, Buffer.from(u.split(',')[1], 'base64'));
    }
    if (errs.length) console.log(errs.slice(0, 3).join('\n')); await b.close();
  })); console.log(L.length, 'views', ((Date.now() - t0) / 1000).toFixed(0), 's');
})();
