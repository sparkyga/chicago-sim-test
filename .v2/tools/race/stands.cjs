// Every place where a course is entered, as "Go there" leaves one and from the water:   node .v2/tools/race/stands.cjs out.png [ids] [--set '{"season":"winter"}']
const { writeFileSync } = require('fs'), { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const [out, ...a] = process.argv.slice(2), k = a.indexOf('--set'), set = k < 0 ? {} : JSON.parse(a.splice(k, 2)[1]), w = 800, h = 450, { b, p, errs } = await open({ w, h, settings: { viewRadius: 440, ...set }, save: { tutorial: true, xp: 9000 } }), shots = [];
  const ids = a.length ? a[0].split(',') : await p.evaluate(() => sim.game.races.list.filter((c) => !c.after).map((c) => c.id));
  await p.evaluate(() => { sim.hud.waiting.length = 0; document.querySelector('.notes').remove(); });
  for (const id of ids) for (const from of ['land', 'water']) {
    const say = await p.evaluate(async ([id, from]) => {
      const g = sim.game, R = g.races, c = R.find(id), S = await import('/src/landmarks/races/water.ts').then((m) => m.STANDS[id]).catch(() => null);
      if (from === 'land') { R.visit(id); for (let i = 0; i < 3000 && (!g.settled || !sim.world.isReady(sim.player.x, sim.player.z, sim.world.radius) || !g.sites.ready(sim.player.x, sim.player.z)); i++) { sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 5)); } R.close(); sim.advance(0.6); sim.hud.tick(9); sim.draw(); return `${id}: at ${sim.player.x.toFixed(1)}, ${sim.player.z.toFixed(1)}, asked for ${c.at.x.toFixed(1)}, ${c.at.z.toFixed(1)}; offers ${g.prompts.current?.label ?? 'nothing'}`; }
      if (!S) return '';
      sim.draw(); const cam = sim.stage.camera, u = (S.jetty ?? -14) + (S.jetty ? 20 : -14), v = S.jetty ? -13 : 9, co = Math.cos(S.a), s = Math.sin(S.a), y = sim.world.surface(S.x, S.z).y; cam.position.set(S.x + co * u + s * v, y + (S.jetty ? 3 : 3.4), S.z - s * u + co * v); cam.lookAt(S.x + co * (S.jetty ? 6 : 0), y + 0.3, S.z - s * (S.jetty ? 6 : 0)); sim.stage.render(0, 5); return '';
    }, [id, from]);
    if (say) console.log(say); shots.push((await p.screenshot()).toString('base64'));
  }
  const cols = 4, q = await b.newPage({ viewport: { width: cols * w, height: Math.ceil(shots.length / cols) * h } });
  await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px)}img{display:block}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join('')}`);
  writeFileSync(out, await q.screenshot()); console.log(out, errs.join('\n').slice(0, 1500) || 'no errors'); await b.close();
})().catch((e) => { console.log(e.message.slice(0, 900)); process.exit(1); });
