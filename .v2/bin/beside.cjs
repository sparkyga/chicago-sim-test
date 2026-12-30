// The game's half of beside.py: node .v2/bin/beside.cjs views.json   Each view: number, x, z, direction (east, north), half width, top and low as tangents. An upright picture like the one of the photo, cut out of a larger one. Without trees, TREES=1 keeps them.
const { open } = require('../../tests/browser/lib.cjs'), fs = require('fs');
(async () => {
  const { W, H, V, out } = JSON.parse(fs.readFileSync(process.argv[2])), { b, p, errs } = await open({ w: W, h: H, settings: { time: 'noon', weather: 'clear', season: process.env.SEASON || 'winter', life: 0, viewRadius: 260 }, save: { tutorial: true } });
  await p.evaluate(() => { for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; });
  for (const [i, x, z, fx, fy, hw, top, low] of V) {
    await p.evaluate(async ([x, z, fx, fy, hw, top, low, W, H, trees]) => {
      const c = sim.stage.camera, yaw = Math.atan2(-fx, fy), at = sim.world.clampToPlay(x, z); await sim.teleport(at[0], at[1], yaw, 0); sim.game.avatar.root.visible = false; sim.advance(0.2, 1 / 10); sim.game.avatar.root.visible = false;
      const s = Math.max(hw * 2 / W, (top - low) / H), mid = (top + low) / 2, half = Math.abs(mid) + s * H / 2, full = 2 * half / s;
      c.position.set(x, sim.world.surface(x, z).y + 2.3, z); c.rotation.set(0, yaw, 0); c.fov = 2 * Math.atan(half) * 180 / Math.PI; c.aspect = W / full; c.setViewOffset(W, full, 0, (half - mid) / s - H / 2, W, H); c.updateProjectionMatrix(); c.updateMatrixWorld(true); if (!trees) sim.stage.scene.traverse((m) => { if (m.name === 'grove' || m.name === 'grove-shade') m.visible = false; }); sim.stage.render(0, 2.3);
    }, [x, z, fx, fy, hw, top, low, W, H, !!process.env.TREES]);
    fs.writeFileSync(`${out}/g${i}.jpg`, await p.screenshot({ type: 'jpeg', quality: 88 })); await p.evaluate(() => { sim.stage.camera.clearViewOffset(); });
  }
  if (errs.length) console.log(errs.slice(0, 5).join('\n')); await b.close();
})();
