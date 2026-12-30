#!/usr/bin/env node
// The game pictures for pairs.py: node pairs.cjs jobs.json 0|1   (half of the list each). A lens that is shifted, not tilted, so uprights stay upright.
const { open } = require(`${process.env.V2}/../tests/browser/lib.cjs`), fs = require('fs'), [, , file, half] = process.argv, J = JSON.parse(fs.readFileSync(file)), { W, H, up, out } = J, two = J.L.length > 8, m = Math.ceil(J.L.length / 2);
const L = two ? (+half ? J.L.slice(m) : J.L.slice(0, m)) : J.L;
(async () => {
  const { b, p, errs } = await open({ w: W, h: H, settings: { viewRadius: 260, shadows: true, season: process.env.SEASON || 'winter', time: process.env.TIME || 'noon', weather: 'clear' } });
  for (let i = 0; i < L.length; i += 10) {
    const r = await p.evaluate(async ([V, W, H, up]) => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms)), S = document.createElement('canvas'), c = S.getContext('2d'), res = []; S.width = W; S.height = H; const hide = document.createElement('style'); hide.textContent = '.hud{display:none!important}'; document.head.append(hide);
      for (const v of V) {
        await sim.teleport(v.x, v.z, Math.atan2(-v.fx, -v.fz)); const t0 = performance.now(); while ((sim.world.pending || !sim.game.settled) && performance.now() - t0 < 25000) { sim.advance(1 / 60); await wait(10); }
        for (let k = 0; k < 14; k++) { sim.advance(1 / 30); if (k % 5 === 0) await wait(8); }
        const cam = sim.stage.camera, g = sim.world.surface(v.x, v.z).y; if (sim.game.avatar) sim.game.avatar.root.visible = false;
        const put = () => { cam.position.set(v.x, g + up, v.z); cam.up.set(0, 1, 0); cam.lookAt(v.x + v.fx * 10, g + up, v.z + v.fz * 10); cam.aspect = W / H; cam.fov = 80; cam.updateProjectionMatrix(); const n = cam.near; cam.projectionMatrix.makePerspective(v.l * n, v.r * n, v.t * n, v.b * n, n, cam.far, cam.coordinateSystem); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true); };
        const upd = cam.updateProjectionMatrix; put(); sim.stage.ask(up); await wait(120); put(); cam.updateProjectionMatrix = () => {}; sim.stage.render(0, up); cam.updateProjectionMatrix = upd; c.drawImage(sim.stage.renderer.domElement, 0, 0, W, H); res.push([v.a, S.toDataURL('image/jpeg', 0.86)]);
      }
      return res;
    }, [L.slice(i, i + 10), W, H, up]);
    for (const [a, u] of r) fs.writeFileSync(`${out}/g_${a}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
  }
  if (errs.length) console.log(errs.slice(0, 3).join('\n')); await b.close();
})();
