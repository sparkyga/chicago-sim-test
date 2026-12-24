// Cost of the wall shader alone: only walls are drawn, the fastest of many pictures counts. For comparing versions on an idle machine.
//   URL=http://localhost:5173/ node .v2/tools/houses/walls.cjs [--lite] [--views row,alley] [--day] [--cut name,name: without these parts, see CUTS, to find out what they cost] [--prof: each part on its own, one after the other]
process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const { open } = require(`${__dirname}/../../../tests/browser/lib.cjs`), lite = process.argv.includes('--lite'), day = process.argv.includes('--day'), opt = (k) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1].split(',') : []; };
// x, z, height, looking at x, z, height: shops from the sidewalk, a row of houses, a side wall, a tower, down the street, from the air
const V = { shops: [-1168, -2648, 1.7, -1152, -2652, 3], row: [-126, 306, 1.7, -108, 310, 4], alley: [-701.1, -2560, 1.7, -699, -2530, 4], street: [-1164.5, -2661, 1.7, -1160, -2760, 5], air: [-900, -1700, 60, -900, -1850, 5] };
// What to replace in the source of the shader.
const CUTS = {
  soot: [/wall \*= 1\.0 - \(side \? 0\.14 : 0\.07\)[^;]*;/, ''], bricks: [/vec3 bricks\([^{]*\{/, '$& return c;'], ashlar: [/vec3 ashlar\([^{]*\{/, '$& return c;'], across: [/vec3 across\([^{]*\{/, '$& return skyAt(R);'], window: [/if \(detail > 0\.0 && abs\(fu\) < a \+ 0\.5[^{]*\{/, 'if (detail > 9.0) {'], window2: [/if \(detail > 0\.0 && abs\(fu\) < a \+ 0\.5[^{]*\{/, 'if (false) {'],
  door: [/if \(door\) \{ \/\/ stone or wood/, 'if (false) { // stone or wood'], shop: [/if \(shop && v < 4\.2\) \{/, 'if (false) {'], fog: [/gl_FragColor\.rgb = fogged\(gl_FragColor\.rgb, vWP\);/, ''], lamps: [/totalEmissiveRadiance \+= lampLight[^;]*;/, ''], all: [/void facade\([^{]*\{/, '$& return;'],
};
(async () => {
  const cuts = opt('cut'), only = opt('views');
  const { b, p } = await open({ w: 960, h: 540, settings: { viewRadius: 260, shadows: false }, save: { tutorial: true } }), R = {};
  await p.evaluate(([lite, cuts, prof]) => {
    sim.world.lite = lite; const m = sim.world.mat.facade, was = m.onBeforeCompile;
    if (cuts.length && !prof) { m.onBeforeCompile = (s, r) => { was(s, r); for (const [re, to] of cuts) { const t = s.fragmentShader.replace(new RegExp(re), to); if (t === s.fragmentShader) console.error('nothing cut', re); s.fragmentShader = t; } }; m.customProgramCacheKey = () => `cut${Math.random()}`; m.needsUpdate = true; }
  }, [lite, cuts.map((k) => [CUTS[k][0].source, CUTS[k][1]]), process.argv.includes('--prof')]);
  if (process.argv.includes('--prof')) { // what each part costs: the same picture without it
    const base = {}, rows = [];
    for (const c of ['', ...(cuts.length ? cuts : Object.keys(CUTS)), '']) {
      const r = await p.evaluate(async ([cut, V]) => {
        const T = sim.stage, cam = T.camera, W = sim.world, gl = T.renderer.getContext(), px = new Uint8Array(4), m = W.mat.facade, was = (m.userData.was ??= m.onBeforeCompile), out = {};
        m.onBeforeCompile = (s, r) => { was(s, r); if (cut) { const t = s.fragmentShader.replace(new RegExp(cut[0]), cut[1]); if (t === s.fragmentShader) console.error('nothing cut', cut[0]); s.fragmentShader = t; } }; const n = `cut${Math.random()}`; m.customProgramCacheKey = () => n; m.needsUpdate = true;
        for (const [k, v] of Object.entries(V)) {
          await sim.teleport(v[0], v[1], 0, 0); sim.advance(0.05, 0.05); sim.game.avatar.root.visible = false;
          T.conditions = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false, time: new Date('2026-03-24T13:30:00-05:00') }; T.air.apply(T.conditions, cam.position, 0);
          const g = W.surface(v[0], v[1]).y, d = [v[3] - v[0], v[5] - v[2], v[4] - v[1]]; cam.position.set(v[0], g + v[2], v[1]); cam.rotation.set(Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0);
          const off = []; T.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine) && o.visible && o.material?.name !== 'facade') { off.push(o); o.layers.disable(0); } });
          const go = () => { const t = performance.now(); T.render(0, 1.7); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; }; go(); out[k] = Math.min(...Array.from({ length: 9 }, go)); for (const o of off) o.layers.enable(0);
        } return out;
      }, [c ? [CUTS[c][0].source, CUTS[c][1]] : null, Object.fromEntries(Object.entries(V).filter(([k]) => !only.length || only.includes(k)))]);
      if (!c) for (const k in r) base[k] = Math.min(base[k] ?? 1e9, r[k]); else rows.push([c, r]);
    }
    console.log('whole frame:', Object.entries(base).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', '), 'ms'); for (const [c, r] of rows) console.log(`${c.padEnd(8)} costs`, Object.entries(r).map(([k, v]) => `${k} ${(base[k] - v).toFixed(0)}`).join(', ')); await b.close(); return;
  }
  for (const [k, v] of Object.entries(V)) for (const night of day ? [0] : [0, 1]) if (!only.length || only.includes(k)) (R[k] ??= []).push(await p.evaluate(async ([v, night]) => {
    if (!night) { await sim.teleport(v[0], v[1], 0, 0); sim.advance(0.1, 0.05); }
    const T = sim.stage, cam = T.camera, W = sim.world, gl = T.renderer.getContext(), px = new Uint8Array(4); sim.game.avatar.root.visible = false;
    T.conditions = { cloud: 0.18, rain: 0, snow: 0, snowCover: 0, wet: 0, visibility: 16000, wind: [2.4, 0.8], thunder: false, time: new Date(night ? '2026-03-24T20:45:00-05:00' : '2026-03-24T13:30:00-05:00') }; T.air.apply(T.conditions, cam.position, 0);
    const g = W.surface(v[0], v[1]).y, d = [v[3] - v[0], v[5] - v[2], v[4] - v[1]]; cam.position.set(v[0], g + v[2], v[1]); cam.rotation.set(Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0);
    const off = []; T.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine) && o.visible && o.material?.name !== 'facade') { off.push(o); o.layers.disable(0); } });
    const go = () => { const t = performance.now(); T.render(0, 1.7); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
    go(); const a = Math.min(...Array.from({ length: 14 }, go)), was = []; T.scene.traverse((o) => { if (o.isMesh && o.material?.name === 'facade') { was.push(o); o.layers.disable(0); } }); go(); const e = Math.min(...Array.from({ length: 8 }, go));
    for (const o of [...off, ...was]) o.layers.enable(0); return a - e;
  }, [v, night]));
  console.log(process.env.URL, lite ? 'lite' : '', cuts.join(), Object.entries(R).map(([k, [d, n]]) => `${k} ${d.toFixed(0)}${n === undefined ? '' : `/${n.toFixed(0)}`}`).join(', '), 'ms by day/by night'); await b.close();
})();
