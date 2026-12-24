// How long one picture takes at some spots, drawn in software: a stand-in for the cost of the shaders. Run it for two versions on an idle machine.
//   URL=http://localhost:5173/ node .v2/tools/houses/frame.cjs [ids] [--lite]
const { readFileSync } = require('fs'); process.env.URL ??= `http://localhost:${process.env.PORT}/`;
const { open } = require(`${__dirname}/../../../tests/browser/lib.cjs`), a = process.argv.slice(2), lite = a.includes('--lite'), ids = (a.find((x) => !x.startsWith('--')) ?? 'dp3,sp1,wp1,lv5,uv1,gc1').split(',');
(async () => {
  const S = JSON.parse(readFileSync(`${__dirname}/spots.json`, 'utf8')), { b, p } = await open({ w: 960, h: 540, settings: { viewRadius: 300 }, save: { tutorial: true } }), out = [];
  if (lite) await p.evaluate(() => { sim.world.lite = true; });
  for (const id of ids) { const s = S.find((q) => q.id === id);
    out.push([id, ...await p.evaluate(async (s) => {
      const t0 = performance.now(); await sim.teleport(s.x, s.z, 0, 0); for (let i = 0; i < 3; i++) sim.advance(0.1, 0.05);
      const T = sim.stage, cam = T.camera, W = sim.world, gl = T.renderer.getContext(), px = new Uint8Array(4); sim.game.avatar.root.visible = false;
      const g = W.surface(s.x, s.z).y; cam.position.set(s.x, g + 1.7, s.z); cam.rotation.set(0.1, s.yaw, 0);
      const t1 = performance.now(), go = () => { const t = performance.now(); T.render(0, 1.7); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
      go(); go(); const all = Array.from({ length: 7 }, go).sort((x, y) => x - y), full = all[3];
      const walls = []; W.root.traverse((o) => { if (o.isMesh && o.material?.name === 'facade') walls.push(o); }); for (const o of walls) o.visible = false;
      go(); const no = Array.from({ length: 7 }, go).sort((x, y) => x - y)[3]; for (const o of walls) o.visible = true;
      return [full, no, t1 - t0, performance.now() - t1];
    }, s)]); }
  let f = 0, n = 0; for (const [id, x, y, w, r] of out) { f += x; n += y; console.log(id, x.toFixed(0), 'ms, without walls', y.toFixed(0), `(${(w / 1000).toFixed(1)} s to get there, ${(r / 1000).toFixed(1)} s of pictures)`); }
  console.log(`mean ${(f / out.length).toFixed(0)} ms, walls ${((f - n) / out.length).toFixed(0)} ms`); await b.close();
})();
