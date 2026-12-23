// Lincoln Park Zoo: what it costs to draw, with the player standing in it, and whether it leaves anything behind.
const { open, suite } = require('./lib.cjs');
const t = suite('zoo-budget');
const SPOTS = [['west gate', 1240, -190], ['sea pool', 1291, -185], ['mall', 1352, -193], ['Lion House', 1382, -150.6], ['pavilion', 1381, -172], ['carousel', 1450, -166], ['giraffes', 1350, -412.4], ['macaques', 1311, -244],
  ['otters', 1239.6, -152.2], ['flamingos', 1379, -47.4], ['chimps', 1460.9, 1.9], ['zebras', 1451, 18.8], ['deer', 1398.1, 28.2], ['ostriches', 1411.6, 83.6], ['farm', 1352, 290], ['cows', 1373, 276]];

(async () => {
  const { b, p, errs } = await open({ w: 640, h: 360, settings: { viewRadius: 320 } });
  await p.evaluate(() => {
    const G = sim.game, R = sim.stage.renderer, S = sim.stage.scene;
    window.mine = () => [...[...G.sites.live].filter(([id, v]) => id.startsWith('zoo') && v.root).map(([, v]) => v.root), ...S.children.filter((o) => o.name.startsWith('zoo-'))];
    // Everything the zoo has on show, in front of the player and behind, and twice more for the two shadow maps: drawing can only take less.
    window.most = () => {
      let tri = 0, calls = 0;
      for (const r of mine()) r.traverseVisible((o) => {
        const g = o.geometry; if (!g) return;
        const all = g.index ? g.index.count : g.getAttribute('position').count, n = g.isInstancedBufferGeometry ? (Number.isFinite(g.instanceCount) ? g.instanceCount : 0) : 1; if (!n) return;
        const use = () => (o.isPoints ? 0 : (Math.min(all, g.drawRange.count) / 3) * n);
        tri += use(); calls++;
        if (o.castShadow) { o.onBeforeShadow(R, o, null, null, g); const d = use(); o.onAfterShadow(R, o, null, null, g); tri += d * 2; calls += d ? 2 : 0; }
      });
      return { tri: Math.round(tri), calls };
    };
    const cost = () => { sim.draw(); return [R.info.render.triangles, R.info.render.calls]; };
    window.drawn = () => { const o = mine(), a = cost(), was = o.map((q) => q.visible); o.forEach((q) => { q.visible = false; }); const c = cost(); o.forEach((q, i) => { q.visible = was[i]; }); return { tri: a[0] - c[0], calls: a[1] - c[1] }; };
    window.took = {};
    for (const s of G.sites.list) if (s.id.startsWith('zoo')) { const f = s.build; s.build = () => { const t0 = performance.now(), o = f(); took[s.id] = Math.min(took[s.id] ?? 1e9, performance.now() - t0); return o; }; }
  });
  const rows = [];
  for (const [name, x, z] of SPOTS) rows.push({ name, x, z, ...(await p.evaluate(async ([x, z]) => { await sim.teleport(x, z, 0); sim.advance(1.2, 1 / 30); return most(); }, [x, z])) });
  const worst = (k) => rows.reduce((a, r) => (r[k] > a[k] ? r : a));
  t.ok(rows.every((r) => r.tri > 10000 && r.tri < 120000), `under 120,000 triangles everywhere, shadows included (at the most ${worst('tri').tri}, at the ${worst('tri').name})`);
  t.ok(rows.every((r) => r.calls <= 35), `at most 35 draw calls (${worst('calls').calls} at the ${worst('calls').name})`);
  console.log('     ' + rows.map((r) => `${r.name} ${(r.tri / 1000).toFixed(0)}k/${r.calls}`).join(', '));

  // Really drawn at the dearest spot, looking two ways: what the renderer counts has to stay below that sum.
  const { x, z } = worst('tri'), real = await p.evaluate(async ([x, z]) => { await sim.teleport(x, z, 0); sim.advance(1.2, 1 / 30); const out = []; for (const yaw of [0, Math.PI]) { sim.player.yaw = yaw; sim.advance(1 / 60); const m = most(); out.push({ m, d: drawn() }); } return out; }, [x, z]);
  t.ok(real.every(({ m, d }) => d.tri > 0 && d.tri <= m.tri && d.calls <= m.calls), `the renderer agrees (${real.map(({ m, d }) => `${d.tri} of ${m.tri} triangles, ${d.calls} of ${m.calls} calls`).join('; ')})`);

  // Far away nothing of it is left but the houses that belong to the map.
  const r = await p.evaluate(async () => { await sim.teleport(-450, -3120, 0); sim.advance(1); return { live: [...sim.game.sites.live.keys()].filter((i) => i.startsWith('zoo')), loose: sim.stage.scene.children.filter((o) => o.name.startsWith('zoo-lights')).length, took }; });
  t.ok(!r.live.length && !r.loose, `all of it is taken down again (${r.live.join(' ') || 'nothing left'})`);
  console.log('     build ms: ' + Object.entries(r.took).map(([k, v]) => `${k.slice(4)} ${v.toFixed(0)}`).join(', '));
  t.end(errs);
  await b.close();
})();
