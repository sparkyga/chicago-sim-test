// The boat from outside and from behind while it drives:   node .v2/tools/race/wake.cjs out.png boat   (straight, turning, whip, seen from three places)
const { writeFileSync } = require('fs'), { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const [out, id = 'boat', set = '{}'] = process.argv.slice(2), { b, p, errs } = await open({ w: 960, h: 540, settings: JSON.parse(set), save: { tutorial: true, xp: 9000 } }), shots = [];
  await p.evaluate(async (id) => { sim.hud.waiting.length = 0; document.querySelector('.notes').remove(); await sim.teleport(2500, 1100); sim.garage.board(id, 2500, 1100, Math.PI); sim.player.pitch = -0.17; }, id);
  for (const [keys, sec, cam] of [[['KeyW'], 1.1], [['KeyW', 'ShiftLeft'], 5], [[], 0, 'side'], [['KeyW', 'ShiftLeft', 'KeyA'], 1.8], [[], 0, 'side'], [['KeyW', 'ShiftLeft'], 0.35], [['KeyW', 'ShiftLeft'], 1.2, 'top'], [['KeyW', 'KeyD', 'Space'], 1], [['KeyS'], 1.5]]) {
    await p.evaluate(([keys, sec, cam]) => {
      for (const k of ['KeyW', 'KeyA', 'KeyD', 'KeyS', 'ShiftLeft', 'Space']) sim.input.set(k, keys.includes(k)); if (sec) sim.advance(sec);
      sim.draw(); if (!cam) return;
      const v = sim.garage.current, c = sim.stage.camera, s = cam === 'top' ? [-45, -5, 38] : [3, 7, 1.6]; const [x, z] = v.forward(s[0], s[1]); c.position.set(x, v.y + s[2], z); c.lookAt(v.x, v.y + 0.5, v.z); sim.stage.render(0, 2);
    }, [keys, sec, cam]);
    shots.push((await p.screenshot()).toString('base64'));
  }
  const q = await b.newPage({ viewport: { width: 2880, height: 1620 } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(3,960px)}img{display:block}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(out, errs.join('\n').slice(0, 2000) || 'no errors'); await b.close();
})();
