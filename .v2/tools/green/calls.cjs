// draw calls and triangles by object, for a spot: node calls.cjs x z up yaw pitch cond
process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const { open } = require(`${process.cwd()}/tests/browser/lib.cjs`);
const [x, z, up, yaw, pitch] = process.argv.slice(2, 7).map(Number), cond = process.argv[7] ?? 'summer';
const T = { summer: ['2026-07-01T13:30:00-05:00', {}], snow: ['2026-01-20T12:30:00-06:00', { snowCover: 0.9, cloud: 0.35 }], fall: ['2026-10-22T14:00:00-05:00', {}] };
(async () => {
  const { b, p } = await open({ w: 640, h: 360, settings: {}, save: { tutorial: true } });
  const r = await p.evaluate(async ([x, z, up, yaw, pitch, [t, q]]) => {
    sim.game.outside = () => {};
    await sim.teleport(x, z, 0, 0);
    const S = sim.stage, cam = S.camera;
    S.conditions = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false, time: new Date(t), ...q };
    S.air.apply(S.conditions, cam.position, 0);
    for (let i = 0; i < 3; i++) sim.advance(0.1, 0.05);
    const g = sim.world.surface(x, z).y; cam.position.set(x, g + up, z); cam.rotation.set(pitch, yaw, 0);
    const R = S.renderer, out = {}, orig = R.renderBufferDirect.bind(R); let shadow = false;
    const info = R.info.render;
    R.renderBufferDirect = (c, scene, geo, mat, obj, group) => { const a = info.calls, t = info.triangles; orig(c, scene, geo, mat, obj, group); const k = `${/Depth/.test(mat.type) ? 'SH ' : 'px '}${obj.name || ''}|${(Array.isArray(obj.material) ? obj.material[0] : obj.material).name || obj.material.type}`; const e = (out[k] ??= [0, 0]); e[0] += info.calls - a; e[1] += info.triangles - t; };
    S.render(0, up);
    R.renderBufferDirect = orig;
    return [info.calls, info.triangles, Object.entries(out).sort((a, b) => b[1][1] - a[1][1])];
  }, [x, z, up, yaw, pitch, T[cond]]);
  console.log(cond, r[0], 'calls', (r[1] / 1e6).toFixed(2), 'M'); for (const [k, v] of r[2]) if (v[0]) console.log(String(v[0]).padStart(4), String(Math.round(v[1] / 1000)).padStart(6) + 'k', k);
  await b.close();
})();
