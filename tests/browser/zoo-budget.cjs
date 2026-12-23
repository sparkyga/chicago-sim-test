// Lincoln Park Zoo: what it costs to draw, with the player standing in it, and whether it leaves anything behind.
const { open, suite } = require('./lib.cjs');
const t = suite('zoo-budget');
const SPOTS = [['west gate', 1240, -190], ['sea pool', 1291, -185], ['mall', 1352, -193], ['Lion House', 1382, -150.6], ['giraffes', 1350, -412.4], ['otters', 1239.6, -152.2], ['flamingos', 1379, -47.4], ['zebras', 1451, 18.8], ['farm', 1352, 290]];

(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, settings: { viewRadius: 320 } });
  await p.evaluate(() => {
    const G = sim.game, R = sim.stage.renderer, S = sim.stage.scene;
    window.mine = () => [...[...G.sites.live].filter(([id, v]) => id.startsWith('zoo') && v.root).map(([, v]) => v.root), ...S.children.filter((o) => o.name.startsWith('zoo-'))];
    window.cost = () => { sim.draw(); return [R.info.render.triangles, R.info.render.calls]; };
    window.took = {};
    for (const s of G.sites.list) if (s.id.startsWith('zoo')) { const f = s.build; s.build = () => { const t0 = performance.now(), o = f(); took[s.id] = Math.min(took[s.id] ?? 1e9, performance.now() - t0); return o; }; }
  });
  const rows = [];
  for (const [name, x, z] of SPOTS) {
    const r = await p.evaluate(async ([x, z]) => {
      await sim.teleport(x, z, 0); sim.advance(1.5);
      let tri = 0, calls = 0;
      for (let k = 0; k < 4; k++) {
        sim.player.yaw = k * Math.PI / 2; sim.advance(1 / 60);
        const o = mine(), a = cost(), was = o.map((q) => q.visible); o.forEach((q) => { q.visible = false; }); const c = cost(); o.forEach((q, i) => { q.visible = was[i]; });
        tri = Math.max(tri, a[0] - c[0]); calls = Math.max(calls, a[1] - c[1]);
      }
      return { tri, calls };
    }, [x, z]);
    rows.push({ name, ...r });
  }
  const worst = (k) => rows.reduce((a, r) => (r[k] > a[k] ? r : a));
  t.ok(rows.every((r) => r.tri < 120000), `under 120,000 triangles everywhere, shadows included (most at the ${worst('tri').name}: ${worst('tri').tri})`);
  t.ok(rows.every((r) => r.calls <= 35), `at most 35 draw calls (most at the ${worst('calls').name}: ${worst('calls').calls})`);
  console.log('     ' + rows.map((r) => `${r.name} ${(r.tri / 1000).toFixed(0)}k/${r.calls}`).join(', '));

  // Far away nothing of it is left but the houses that belong to the map.
  const r = await p.evaluate(async () => { await sim.teleport(-450, -3120, 0); sim.advance(1); return { live: [...sim.game.sites.live.keys()].filter((i) => i.startsWith('zoo')), loose: sim.stage.scene.children.filter((o) => o.name.startsWith('zoo-lights')).length, took }; });
  t.ok(!r.live.length && !r.loose, `all of it is taken down again (${r.live.join(' ') || 'nothing left'})`);
  console.log('     build ms: ' + Object.entries(r.took).map(([k, v]) => `${k.slice(4)} ${v.toFixed(0)}`).join(', '));
  t.end(errs);
  await b.close();
})();
