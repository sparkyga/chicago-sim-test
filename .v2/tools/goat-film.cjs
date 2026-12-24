// The goat with somebody on it: node .v2/tools/goat-film.cjs out.png mode step count   (mode: stand trot run jump turn slope)
const { open } = require('../../tests/browser/lib.cjs'), { writeFileSync } = require('fs');
(async () => {
  const [out, mode = 'trot', step = '0.08', count = '8'] = process.argv.slice(2), { b, p, errs } = await open({ w: 640, h: 470, save: { tutorial: true, door: true } }), shots = [];
  await p.evaluate(async ([mode]) => {
    const [x, z, yaw] = mode === 'slope' ? [1405, -270, 0] : [1650, 560, 0]; await sim.teleport(x, z, yaw, 0); sim.advance(1); sim.garage.summon('goat'); sim.advance(0.6); sim.garage.mount(); sim.advance(1.5);
    if (mode !== 'stand') hold(['KeyW', ...(mode === 'run' || mode === 'jump' ? ['ShiftLeft'] : []), ...(mode === 'turn' ? ['KeyA'] : [])], mode === 'run' ? 4 : 2.2);
  }, [mode]);
  for (let i = 0; i < +count; i++) {
    const say = await p.evaluate(([mode, step, i]) => {
      for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden';
      const keys = mode === 'stand' ? [] : ['KeyW', ...(mode === 'run' || mode === 'jump' ? ['ShiftLeft'] : []), ...(mode === 'turn' ? ['KeyA'] : []), ...(mode === 'jump' && i < 2 ? ['Space'] : [])];
      if (i) { for (const k of keys) sim.input.set(k, true); for (let t = 0; t < +step - 1e-6; t += 1 / 60) sim.advance(1 / 60); for (const k of keys) sim.input.set(k, false); }
      const v = sim.garage.current, c = sim.stage.camera, a = v.yaw + 1.57 - 1.3, D = 3.6, h = 1.15; sim.game.avatar.root.visible = true;
      const cx = v.x + Math.cos(a) * D, cz = v.z - Math.sin(a) * D, cy = v.y + h + 0.4; c.position.set(cx, cy, cz); c.rotation.set(Math.atan2(-0.4, D), Math.atan2(cx - v.x, cz - v.z), 0); sim.stage.render(0, 2);
      const q = v.model.beast.billy.quad; return `${(i * step).toFixed(2)} s ${v.speed.toFixed(1)} m/s ground ${v.grounded} run ${q.S.run.toFixed(2)} leap ${q.S.leap.toFixed(2)} rate ${q.S.rate.toFixed(2)} strain ${(q.strain * 100).toFixed(1)}`;
    }, [mode, step, i]);
    console.log(say); shots.push((await p.screenshot()).toString('base64'));
  }
  const m = shots.length, cols = Math.min(4, m), q = await b.newPage({ viewport: { width: cols * 640, height: Math.ceil(m / cols) * 470 } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},640px)}img{display:block}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(errs.length ? errs.join('\n').slice(0, 3000) : 'no console errors'); await b.close();
})();
