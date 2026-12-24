// What the plane, a course, the crowd and the jetty cost to draw and to run: with it minus without it.   node .v2/tools/plane/cost.cjs
const { open } = require('../../../tests/browser/lib.cjs');
(async () => {
  const { b, p, errs } = await open({ w: 1280, h: 720, settings: { weather: 'clear', season: 'summer', time: 'noon' }, save: { tutorial: true, xp: 9000 } });
  const out = await p.evaluate(async () => {
    const R = sim.stage.renderer, S = sim.stage.scene, g = sim.game, res = {};
    const cost = () => { sim.draw(); return [R.info.render.triangles, R.info.render.calls]; };
    const less = (o) => { const a = cost(), was = o.map((q) => q.visible); o.forEach((q) => { q.visible = false; }); const c = cost(); o.forEach((q, i) => { q.visible = was[i]; }); return `${((a[0] - c[0]) / 1000).toFixed(0)}k triangles, ${a[1] - c[1]} calls (all: ${(a[0] / 1000).toFixed(0)}k, ${a[1]})`; };
    const settle = async () => { for (let i = 0; i < 3000 && (!g.settled || !sim.world.isReady(sim.player.x, sim.player.z, 300)); i++) { sim.advance(1 / 60); await new Promise((r) => setTimeout(r, 5)); } };
    const time = (f, n = 300) => { const t = performance.now(); for (let i = 0; i < n; i++) f(); return ((performance.now() - t) / n).toFixed(3); };
    await sim.teleport(2300, 900, 0); sim.garage.summon('plane'); sim.input.set('KeyW', true); sim.advance(2);
    res.plane = less([sim.garage.current.model.root]);
    const own = S.children.filter((o) => o.visible && !o.geometry?.isSky && o.type === 'Mesh' && o.material?.type === 'ShaderMaterial' && o !== sim.garage.current.model.root); res.wash = less(own.filter((o) => o.renderOrder === 4 || o.renderOrder === 5));
    sim.input.set('KeyW', false); sim.garage.forget();
    // The minute of tricks in front of the beach.
    const L = g.locals.list.find((l) => l.id === 'seaplane-mechanic'); g.goTo(1729, -604); await settle();
    const n0 = new Set(S.children); L.then(g); await 0; sim.advance(0.2); sim.input.set('Digit3', true); sim.advance(1 / 60); sim.input.set('Digit3', false); await new Promise((r) => setTimeout(r, 0)); for (let i = 0; i < 60 && !g.act; i++) { sim.advance(0.05); await new Promise((r) => setTimeout(r, 5)); } await settle(); sim.advance(4.5);
    const crowd = S.children.filter((o) => !n0.has(o) && o !== sim.garage.current?.model.root && !o.isLight); res.crowdFar = less(crowd);
    { const v = sim.garage.current; v.place(2262, sim.world.surface(2262, 575).y + 6, 575, 2.2); v.flight.launch(40); sim.advance(0.3); res.crowdNear = less(crowd); }
    res.stuntsFrame = `${time(() => sim.game.act.update(1 / 60))} ms a frame for the game itself`;
    g.act.cancel(); sim.garage.forget();
    for (const id of ['pylons', 'lamps', 'postcards']) { g.races.visit(id); await settle(); sim.advance(0.5); g.races.begin(id); await settle(); sim.advance(6.5); res[`${id}State`] = g.races.on?.state ?? "not on"; const m = S.children.filter((o) => o.name === 'race'); res[id] = less(m); res[`${id}Frame`] = `${time(() => g.act?.update(1 / 60), 200)} ms`; g.races.leave(); sim.advance(0.2); }
    sim.garage.forget(); g.goTo(1729, -604); await settle(); sim.advance(0.5); sim.player.yaw = -1.2; sim.advance(0.1); const J = [...g.sites.live].filter(([id, v]) => id === 'seaplanes' && v.root).map(([, v]) => v.root); res.jetty = less(J);
    return res;
  });
  for (const [k, v] of Object.entries(out)) console.log(`${k}: ${v}`); console.log(errs.join('\n').slice(0, 500) || 'no errors'); await b.close();
})();
