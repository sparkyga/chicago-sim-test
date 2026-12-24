// Downtown beyond Oak Street, and what the exteriors cost: triangles, draw calls, build times.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open();
  const t = suite('skyline');
  const size = await p.evaluate(async () => (await (await fetch('/data/skyline.bin')).arrayBuffer()).byteLength);
  t.ok(size > 4e4 && size < 4e5, `skyline.bin is ${(size / 1024).toFixed(0)} KB`);
  await p.waitForFunction(() => sim.stage.scene.getObjectByName('skyline'), null, { timeout: 20000 });

  const cost = await p.evaluate(async () => {
    await sim.teleport(2230, 1880, Math.PI); sim.advance(0.5);
    const S = sim.stage.scene.getObjectByName('skyline'), R = sim.stage.renderer.info.render, c = sim.stage.camera;
    const tri = (o) => { let n = 0; o.traverse((m) => { if (m.isMesh) n += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return n; };
    const draw = () => { sim.draw(); return [R.calls, R.triangles]; };
    c.rotation.set(0.05, Math.PI, 0); const a = draw(); S.visible = false; const o = draw(); S.visible = true;
    const wheel = []; S.traverse((m) => { if (m.matrixAutoUpdate) wheel.push(m); }); const w0 = wheel.map((m) => m.rotation.x); sim.advance(2); const turned = wheel.map((m, i) => m.rotation.x - w0[i]);
    return { calls: a[0] - o[0], drawn: a[1] - o[1], tri: tri(S), turned, st: tri(sim.stage.scene.getObjectByName('steeples')) };
  });
  t.ok(cost.tri < 60000 && cost.calls <= 6 && cost.drawn > 1000, `downtown: ${Math.round(cost.tri)} triangles, ${cost.calls} draw calls`);
  t.ok(cost.turned.length === 1 && Math.abs(cost.turned[0]) > 0.02, `the wheel turns (${(cost.turned[0] ?? 0).toFixed(3)} rad in 2 s)`);
  t.ok(cost.st > 1000 && cost.st < 12000, `steeples: ${Math.round(cost.st)} triangles in one draw call`);

  // Every group of exteriors, built where it stands. What is drawn of all that exist at the same time is added up, for someone who stands
  // at a group: pieces too small to be seen from there are left out. In a picture 720 pixels high, about that of a phone.
  const groups = await p.evaluate(() => {
    const L = sim.game.sites.list.filter((s) => s.id.startsWith('ext:')), out = [], made = [];
    for (const s of L) {
      const t0 = performance.now(), k = s.build(), t1 = performance.now(), ms = t1 - t0; let tri = 0, calls = 0;
      k.update?.(0, 0); const paint = performance.now() - t1; // near the player all its signs are painted at once, further off a few milliseconds per frame
      k.root.traverse((m) => { if (m.isMesh) { calls++; tri += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); m.geometry.dispose(); m.material.map?.dispose?.(); } });
      out.push({ id: s.id.slice(4), x: s.x, z: s.z, r: s.r, tri: Math.round(tri), calls, ms: Math.round(ms), paint: Math.round(paint) }); made.push(k.root);
    }
    // Near a group: within its own reach. Buildings stay as long as their map chunk does, so those count up to 300 m.
    for (const a of out) {
      const y = sim.world.surface(a.x, a.z).y + 1.7; a.near = { tri: 0, calls: 0, with: [] }; const shared = new Set(); // these are drawn in one call for all groups, see landmarks/exteriors/bulk.ts
      out.forEach((q, i) => { if (Math.hypot(a.x - q.x, a.z - q.z) >= (q.r === 'chunk' ? 300 : q.r)) return; const d = made[i].userData.drawn?.(a.x, y, a.z, 720) ?? q; a.near.tri += Math.round(d.tri); a.near.calls += d.calls; a.near.with.push(`${q.id} ${Math.round(d.tri)}/${d.calls}`); for (const s of d.shared ?? []) shared.add(s); }); a.near.calls += shared.size;
    }
    return out;
  });
  t.ok(groups.length > 60, `${groups.length} groups`);
  const big = [...groups].sort((a, b2) => b2.tri - a.tri).slice(0, 8), slow = [...groups].sort((a, b2) => b2.ms - a.ms).slice(0, 6), wet = [...groups].sort((a, b2) => b2.paint - a.paint).slice(0, 6);
  console.log(`     largest: ${big.map((g) => `${g.id} ${g.tri}/${g.calls}`).join(', ')}`);
  console.log(`     slowest to build: ${slow.map((g) => `${g.id} ${g.ms} ms`).join(', ')}`);
  console.log(`     slowest signs: ${wet.map((g) => `${g.id} ${g.paint} ms`).join(', ')}`);
  // The budget of docs/building.md: what is drawn around a place, for all groups together.
  const near = groups.map((g) => ({ id: g.id, ...g.near })).sort((a, b2) => b2.tri - a.tri), most = [...near].sort((a, b2) => b2.calls - a.calls)[0];
  console.log(`     fullest places: ${near.slice(0, 6).map((n) => `${n.id} ${n.tri}/${n.calls}`).join(', ')}`);
  t.ok(near[0].tri <= 150000, `most triangles together: ${near[0].tri} around ${near[0].id} (${near[0].with.join(', ')})`);
  t.ok(most.calls <= 40, `most draw calls together: ${most.calls} around ${most.id} (${most.with.join(', ')})`);
  t.end(errs);
  await b.close();
})();
