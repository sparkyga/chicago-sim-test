// Pictures from given places: node .v2/tools/views.cjs out.png x,z,time "cx,cy,cz,tx,ty,tz" ...   (camera and target; y is above the ground there with a leading +)
const { open } = require('../../tests/browser/lib.cjs'), { writeFileSync } = require('fs');
(async () => {
  const [out, place, ...views] = process.argv.slice(2), [x, z, time] = place.split(','), { b, p, errs } = await open({ w: 960, h: 600, settings: { time: time ?? 'noon' }, save: { tutorial: true } }), shots = [];
  await p.evaluate(async ([x, z]) => { await sim.teleport(+x, +z, 0, 0); sim.advance(4, 1 / 30); }, [x, z]);
  for (const v of views) {
    console.log(await p.evaluate((v) => {
      for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; sim.game.avatar.root.visible = false; sim.advance(0.4, 1 / 30);
      const q = v.split(','), c = sim.stage.camera, y = (s, X, Z) => (s[0] === '+' ? sim.world.surface(+X, +Z).y : 0) + +s, [X, Y, Z, U, V, W] = [+q[0], y(q[1], q[0], q[2]), +q[2], +q[3], y(q[4], q[3], q[5]), +q[5]];
      c.position.set(X, Y, Z); c.rotation.set(Math.atan2(V - Y, Math.hypot(U - X, W - Z)), Math.atan2(X - U, Z - W), 0); sim.game.animals.draw(); sim.stage.render(0, 2); return v;
    }, v));
    shots.push((await p.screenshot()).toString('base64'));
  }
  const n = shots.length, cols = Math.min(3, n), q = await b.newPage({ viewport: { width: cols * 960, height: Math.ceil(n / cols) * 600 } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},960px)}img{display:block}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(errs.length ? errs.join('\n').slice(0, 3000) : 'no console errors'); await b.close();
})();
