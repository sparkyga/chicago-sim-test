// A squirrel on its tree, picture by picture: node .v2/tools/squirrel-climb.cjs out.png x,z,time step count
const { open } = require('../../tests/browser/lib.cjs'), { writeFileSync } = require('fs');
(async () => {
  const [out, place, step = '0.15', count = '12', down = ''] = process.argv.slice(2), [x, z, time] = place.split(','), { b, p, errs } = await open({ w: 480, h: 620, settings: { time: time ?? 'noon', life: 1 }, save: { tutorial: true } }), shots = [];
  console.log(await p.evaluate(async ([x, z]) => {
    Object.assign(sim.stage.conditions, { time: new Date('2026-06-21T13:00:00-05:00'), snow: 0, snowCover: 0, rain: 0 }); await sim.teleport(+x, +z, 0, 0); sim.advance(6, 1 / 30); const F = sim.game.animals, P = sim.player, l = F.bands.filter((b) => b.kind === 'squirrel').sort((a, b) => Math.hypot(a.c.x - P.x, a.c.z - P.z) - Math.hypot(b.c.x - P.x, b.c.z - P.z));
    for (const q of l) { P.x = q.c.x + 2.5; P.z = q.c.z; P.y = sim.world.surface(P.x, P.z).y; F.last = [P.x, P.z]; for (let i = 0; i < 240 && q.state !== 'climb'; i++) { if (i % 60 === 5) for (const f of sim.game.onEmote) f('clap'); sim.advance(1 / 30, 1 / 30); } if (q.state === 'climb') { window.Q = q; break; } }
    for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden'; sim.game.avatar.root.visible = false; return `${l.length} squirrels, ${window.Q ? window.Q.state : 'none climbs'}`;
  }, [x, z]));
  for (let i = 0; i < +count; i++) {
    if (down && i === +count / 2) await p.evaluate(() => { window.DOWN = 1; });
    const say = await p.evaluate((step) => { const q = window.Q, c = q.c, C = sim.stage.camera; if (step) { sim.advance(step, 1 / 60); if (window.DOWN) { q.state = 'down'; window.DOWN = 0; } } const a = q.phi + 0.9, X = c.x + Math.cos(a) * 0.75, Z = c.z + Math.sin(a) * 0.75, Y = c.y + 0.22; C.position.set(X, Y, Z); C.rotation.set(Math.atan2(c.y + 0.03 - Y, 0.75), Math.atan2(X - c.x, Z - c.z), 0); sim.game.animals.draw(); sim.stage.render(0, 2); return `${q.state} h ${q.h.toFixed(2)} pace ${c.pace.toFixed(2)}`; }, i ? +step : 0);
    console.log(say); shots.push((await p.screenshot()).toString('base64'));
  }
  const n = shots.length, cols = Math.min(6, n), q = await b.newPage({ viewport: { width: cols * 480, height: Math.ceil(n / cols) * 620 } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},480px)}img{display:block}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(errs.length ? errs.join('\n').slice(0, 2000) : 'no console errors'); await b.close();
})();
