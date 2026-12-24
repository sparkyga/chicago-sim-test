// The quick one to run after every merge: does every shader compile, and is anything drawn? Types, data and the headless suites cannot tell. About half a minute.
const { open, suite } = require('./lib.cjs');
(async () => {
  const t = suite('shaders'), { b, p, errs } = await open({ w: 480, h: 270, settings: { viewRadius: 320 } });
  const r = await p.evaluate(async () => {
    const R = sim.stage.renderer, gl = R.getContext(), out = { bad: [], names: new Set() };
    // Everything the scene holds, seen or not: what is hidden now would fail at the moment it is needed.
    const all = () => { R.compile(sim.stage.scene, sim.stage.camera); sim.draw(); for (const q of R.info.programs) { if (out.names.has(q.name)) continue; out.names.add(q.name); if (!gl.getProgramParameter(q.program, gl.LINK_STATUS)) out.bad.push(q.name || '?'); } };
    for (const [x, z, yaw] of [[2067, 655, 0], [-1115, -3309, 0], [1246, -1530, 1]]) { // the beach, Clark and Addison, mini golf
      await sim.teleport(x, z, yaw); for (let i = 0; i < 20; i++) { sim.advance(1 / 30); await new Promise((r) => setTimeout(r, 10)); } all();
    }
    Object.assign(sim.stage.conditions, { rain: 1, wet: 1, cloud: 1 }); sim.advance(0.5); all();
    return { bad: out.bad, names: [...out.names], calls: R.info.render.calls };
  });
  t.ok(!r.bad.length && r.names.length > 12, `${r.names.length} shaders compile${r.bad.length ? `, but not ${r.bad.join(', ')}` : ''}`);
  t.ok(r.calls > 60, `the city is drawn (${r.calls} draw calls)`);
  await b.close();
  t.end(errs);
})();
