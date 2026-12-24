// The player's figure and everybody else as they are really drawn: no shader errors, nothing that piles up from frame to frame, and what they cost.
const { open, suite } = require('./lib.cjs');
(async () => {
  const { b, p, errs } = await open({ w: 640, h: 400, settings: { shadows: false, viewRadius: 200 } }), t = suite('figures');
  const r = await p.evaluate(async () => {
    const { People, folk, MODES } = await import('/src/render/people.ts'), info = sim.stage.renderer.info, P = sim.player;
    await sim.teleport(-520, -3040, 0.4); sim.store.data.camera.foot = 'third'; sim.advance(0.5);
    const crowd = new People(60, 120, 60), rnd = (() => { let a = 7; return () => (a = (a * 16807) % 2147483647) / 2147483647; })(), all = [];
    for (let i = 0; i < 40; i++) all.push(crowd.add({ x: P.x + 3 + (i % 8) * 0.9, y: P.y, z: P.z - 6 + Math.floor(i / 8) * 1.1, yaw: i, mode: MODES[i % MODES.length], speed: 1.3, folk: folk(rnd, { cold: i % 3 === 0 }) }));
    sim.stage.scene.add(crowd.root);
    const step = () => { for (const q of all) if (q.mode === 'walk') { q.x -= Math.sin(q.yaw) * q.speed / 60; q.z -= Math.cos(q.yaw) * q.speed / 60; } crowd.update(sim.stage.camera.position); };
    // Warm up, then six hundred frames, some of them drawn.
    for (let i = 0; i < 30; i++) { sim.advance(1 / 60); step(); }
    sim.draw(); sim.draw();
    const look = () => [info.memory.geometries, info.memory.textures, info.programs.length], a = look(), heap0 = performance.memory?.usedJSHeapSize ?? 0;
    let time = 0;
    for (let i = 0; i < 600; i++) { sim.advance(1 / 60); const q = performance.now(); step(); time += performance.now() - q; if (i % 7 === 0) all[i % 40].mode = MODES[(i * 5) % MODES.length]; if (i % 60 === 0) sim.draw(); }
    sim.draw();
    const z = look(), heap = ((performance.memory?.usedJSHeapSize ?? 0) - heap0) / 1e6, tris = crowd.root.children.map((m) => [m.geometry.instanceCount, m.geometry.index.count / 3]);
    crowd.root.removeFromParent(); crowd.dispose();
    const figure = []; sim.game.avatar.root.traverseVisible((o) => { if (o.isMesh) figure.push(o.geometry.index.count / 3); });
    return { a, z, heap, ms: time / 600, tris, figure };
  });
  t.ok(r.a.join() === r.z.join(), `600 frames with 40 people near: geometries, textures and programs stay at ${r.a.join(', ')}${r.a.join() === r.z.join() ? '' : `, no: ${r.z.join(', ')}`}`);
  t.ok(r.heap < 60, `the heap has grown by ${r.heap.toFixed(0)} MB`);
  t.ok(r.ms < 4, `40 people take ${r.ms.toFixed(2)} ms a frame here`);
  t.ok(r.tris[0][1] < 2300 && r.tris[1][1] < 420, `a figure near by has ${r.tris[0][1]} triangles with everything it could wear, far away ${r.tris[1][1]}`);
  t.ok(r.figure.length <= 3 && r.figure.reduce((s, n) => s + n, 0) < 6500, `the player's figure: ${r.figure.map((n) => Math.round(n)).join(' + ')} triangles`);
  t.end(errs);
  await b.close();
})();
