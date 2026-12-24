// Cost of the wall shader alone: only walls are drawn, the fastest of many pictures counts. For comparing versions on an idle machine. Without a graphics
// card everything behind an "if" is worked out too, so this measures how long the programs are rather than how fast a real card is.
//   URL=http://localhost:5173/ node .v2/tools/houses/walls.cjs [--lite] [--views row,alley] [--day]
process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const { open } = require(`${__dirname}/../../../tests/browser/lib.cjs`), lite = process.argv.includes('--lite'), day = process.argv.includes('--day'), i = process.argv.indexOf('--views'), only = i > 0 ? process.argv[i + 1].split(',') : null;
// x, z, height, looking at x, z, height: shops from the sidewalk, a row of houses, a side wall, down the street, from the air
const V = { shops: [-1168, -2648, 1.7, -1152, -2652, 3], row: [-126, 306, 1.7, -108, 310, 4], alley: [-701.1, -2560, 1.7, -699, -2530, 4], street: [-1164.5, -2661, 1.7, -1160, -2760, 5], air: [-900, -1700, 60, -900, -1850, 5] };
(async () => {
  const { b, p } = await open({ w: 960, h: 540, settings: { viewRadius: 260, shadows: false }, save: { tutorial: true } }), R = {};
  await p.evaluate((lite) => { sim.world.lite = lite; }, lite);
  for (const [k, v] of Object.entries(V)) for (const night of day ? [0] : [0, 1]) if (!only || only.includes(k)) (R[k] ??= []).push(await p.evaluate(async ([v, night]) => {
    if (!night) { await sim.teleport(v[0], v[1], 0, 0); sim.advance(0.1, 0.05); }
    const T = sim.stage, cam = T.camera, W = sim.world, gl = T.renderer.getContext(), px = new Uint8Array(4), wall = (o) => [o.material].flat().some((m) => m?.name?.startsWith('facade')); sim.game.avatar.root.visible = false;
    T.conditions = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false, time: new Date(night ? '2026-03-24T20:45:00-05:00' : '2026-03-24T13:30:00-05:00') }; T.air.apply(T.conditions, cam.position, 0);
    const g = W.surface(v[0], v[1]).y, d = [v[3] - v[0], v[5] - v[2], v[4] - v[1]]; cam.position.set(v[0], g + v[2], v[1]); cam.rotation.set(Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0);
    const off = []; T.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine) && o.visible && !wall(o)) { off.push(o); o.layers.disable(0); } });
    const go = () => { const t = performance.now(); T.render(0, 1.7); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
    go(); const a = Math.min(...Array.from({ length: 14 }, go)), was = []; T.scene.traverse((o) => { if (o.isMesh && wall(o)) { was.push(o); o.layers.disable(0); } }); go(); const e = Math.min(...Array.from({ length: 8 }, go));
    for (const o of [...off, ...was]) o.layers.enable(0); return a - e;
  }, [v, night]));
  console.log(process.env.URL, lite ? 'lite' : '', Object.entries(R).map(([k, [d, n]]) => `${k} ${d.toFixed(0)}${n === undefined ? '' : `/${n.toFixed(0)}`}`).join(', '), 'ms by day/by night'); await b.close();
})();
