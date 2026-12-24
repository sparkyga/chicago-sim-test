// A boat while it drives, seen the way the player does and from outside:   node .v2/tools/race/wake.cjs out.png boat|jetski|swan ['{"time":"night"}'] [steps]
// steps: "keys@seconds[>view]" with commas, such as "W@3,WA@1.8>side,W@0.3>back"; views: back (as in play, the default), side, top, front. Keys: W A S D _ (Space)
const { writeFileSync } = require('fs'), { open } = require('../../../tests/browser/lib.cjs');
const USUAL = { boat: 'W@1,W@6,W@0>side,WA@0.35,WA@1.7,WA@0>side,W@0.25,W@0.5>top,W@2.5>front,WD_@0.5,WD_@0.5,WD_@0.1>top', jetski: 'W@1,W@4,W@0>side,WA@0.3,WA@1.1,WA@0>side,W@0.3,W@0.3>top,W_@0.35>side,W@0.75>side,W@0.1,WD@0.8>front', swan: 'W@2,W@5,W@0>side,WA@2,WA@1>top,WA_@1.5>top' };
(async () => {
  const [out, id = 'boat', set = '{}', steps = USUAL[id]] = process.argv.slice(2), { b, p, errs } = await open({ w: 960, h: 540, settings: { viewRadius: 400, ...JSON.parse(set) }, save: { tutorial: true, xp: 9000 } }), shots = [];
  await p.evaluate(async (id) => { sim.hud.waiting.length = 0; document.querySelector('.notes').remove(); document.body.classList.add('bare'); await sim.teleport(2500, 1100); const v = sim.garage.board(id, 2500, 1100, Math.PI); v.flat = true; sim.player.pitch = -0.17; }, id);
  for (const q of steps.split(',')) {
    const [, keys, sec, cam] = /^([WASD_]*)@([\d.]+)(?:>(\w+))?$/.exec(q);
    await p.evaluate(([keys, sec, cam]) => {
      for (const [c, k] of [['W', 'KeyW'], ['A', 'KeyA'], ['D', 'KeyD'], ['S', 'KeyS'], ['_', 'Space']]) sim.input.set(k, keys.includes(c)); if (sec) sim.advance(sec);
      sim.draw(); if (!cam || cam === 'back') return;
      const v = sim.garage.current, c = sim.stage.camera, s = { top: [-16, -2, 26], side: [2, 7.5, 1.7], front: [9, -4, 1.6] }[cam], [x, z] = v.forward(s[0], s[1]); c.position.set(x, v.y + s[2], z); c.lookAt(v.x, v.y + 0.5, v.z); sim.stage.render(0, 2);
    }, [keys, +sec, cam]);
    shots.push((await p.screenshot()).toString('base64'));
    console.log(q, await p.evaluate(() => { const v = sim.garage.current; return `${Math.hypot(v.vx, v.vz).toFixed(1)} m/s, slide ${v.hull.slide.toFixed(1)}, load ${v.hull.load.toFixed(2)}, whip ${v.hull.whip.toFixed(2)}`; }));
  }
  const cols = 3, q = await b.newPage({ viewport: { width: 2880, height: 540 * Math.ceil(shots.length / cols) } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(3,960px)}img{display:block}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(out, errs.join('\n').slice(0, 2000) || 'no errors'); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 900)); process.exit(1); });
