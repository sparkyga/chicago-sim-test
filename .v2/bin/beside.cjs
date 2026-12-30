// The game's half of beside.py: node beside.cjs dir W H   reads dir/spots.json [x, z, yaw, middle, middle up, size of a pixel], writes dir/g0.jpg …
const { readFileSync, writeFileSync } = require('fs'); if (!process.env.URL && process.env.PORT) process.env.URL = `http://localhost:${process.env.PORT}/`;
const { open } = require('../../tests/browser/lib.cjs');
(async () => {
  const [dir, W, H] = process.argv.slice(2), w = +W, h = +H, all = JSON.parse(readFileSync(`${dir}/spots.json`, 'utf8')), t0 = Date.now(), N = Math.min(2, all.length); let next = 0;
  await Promise.all([...Array(N)].map(async () => {
    const { b, p } = await open({ w, h, settings: { time: 'noon', weather: 'clear', season: process.env.SEASON || 'winter', life: 0, viewRadius: 220 }, save: { tutorial: true } });
    await p.evaluate(() => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
    while (next < all.length) {
      const n = next++;
      await p.evaluate(async ([x, z, yaw, m, mid, s, w, h]) => {
        const c = sim.stage.camera, at = sim.world.clampToPlay(x, z); await sim.teleport(at[0], at[1], yaw, 0); sim.advance(0.2, 1 / 10); sim.game.avatar.root.visible = false;
        // a frame that need not be in the middle of the eye: the same rays as in the photo
        const R = Math.max(Math.abs(m) + (s * w) / 2, 0.1), U = Math.abs(mid) + (s * h) / 2, FW = (2 * R) / s, FH = (2 * U) / s; c.position.set(x, sim.world.surface(x, z).y + 2.2, z); c.rotation.set(0, yaw, 0);
        const old = [c.fov, c.aspect]; c.fov = (2 * Math.atan(U) * 180) / Math.PI; c.aspect = FW / FH; c.setViewOffset(FW, FH, (m + R) / s - w / 2, (U - mid) / s - h / 2, w, h); c.updateProjectionMatrix(); sim.stage.render(0, 2.2); c.clearViewOffset(); [c.fov, c.aspect] = old; c.updateProjectionMatrix();
      }, [...all[n], w, h]);
      writeFileSync(`${dir}/g${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 90 }));
    }
    await b.close();
  }));
  console.log(all.length, 'views', ((Date.now() - t0) / 1000).toFixed(0), 's');
})();
