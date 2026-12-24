// Time for one picture, old against new: one browser after the other, the quickest of many. Software drawing counts every instruction, so shares matter, not milliseconds.
//   node .v2/tools/light/cost.cjs http://localhost:5174/ http://localhost:5173/ [phone|desk] [moods] [places]
const { open } = require('../../../tests/browser/lib.cjs'), { P, M, W } = require('./sheet.cjs');
const [a, b, kind = 'phone', ms = 'noon', ps = 'side,beach'] = process.argv.slice(2);
(async () => {
  const all = [];
  for (const url of [a, b]) {
    process.env.URL = url; const { b, p } = await open({ w: 480, h: 270, settings: kind === 'phone' ? { viewRadius: 320 } : {}, save: { tutorial: true } }), row = []; all.push(row);
    for (const k of ps.split(',')) {
      const [x, z, up, yaw, pitch] = P[k]; await p.evaluate(async ([x, z, yaw]) => { const at = sim.world.clampToPlay(x, z); await sim.teleport(at[0], at[1], yaw, 0); sim.advance(0.3, 1 / 10); }, [x, z, yaw]);
      for (const m of ms.split(',')) row.push([`${k} ${m}`, await p.evaluate(async ([x, z, up, yaw, pitch, time, c]) => {
        const S = sim.stage, C = S.camera, gl = S.renderer.getContext(), px = new Uint8Array(4); let t = 1e9; S.conditions = { ...c, time: new Date(time) }; sim.game.avatar.root.visible = false;
        C.position.set(x, Math.max(sim.world.surface(x, z).y, 0) + up, z); C.rotation.set(pitch, yaw, 0); sim.world.see(C.position); S.render(9, up);
        for (let i = 0; i < 14; i++) { const t0 = performance.now(); S.render(0.01, up); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t = Math.min(t, performance.now() - t0); }
        return { t, tri: S.renderer.info.render.triangles / 1000, calls: S.renderer.info.render.calls };
      }, [x, z, up, yaw, pitch, M[m][0], { ...W, ...(M[m][1] ?? {}) }])]);
    }
    await b.close();
  }
  all[0].forEach(([n, o], i) => { const q = all[1][i][1]; console.log(`${kind} ${n}: ${o.t.toFixed(1)} -> ${q.t.toFixed(1)} ms (${((q.t / o.t - 1) * 100).toFixed(1)} %), ${o.tri.toFixed(0)} -> ${q.tri.toFixed(0)} k triangles, ${o.calls} -> ${q.calls} calls`); });
})();
