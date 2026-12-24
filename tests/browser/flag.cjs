// The ride over the red stars, on a wide screen and on a phone held upright: is it the flag, what does it cost, does a picture work, and is all as before afterwards. The rules are in tests/sim/flag.sim.mjs.
const { open, suite } = require('./lib.cjs');

(async () => {
  const t = suite('flag');
  const see = async (name, o, most) => {
    const { b, p, errs } = await open({ ...o, settings: { time: 'night', weather: 'clear', season: 'summer', ...o.settings }, save: { tutorial: true, xp: 100, counts: { 'flag:1': 1, 'flag:2': 2, 'flag:3': 3, 'flag:4': 4 } } });
    const r = await p.evaluate(async () => {
      const M = await import('/src/landmarks/flag/map.ts'), F = (await import('/src/landmarks/flag.ts')).flags.at(-1), G = sim.game, P = sim.player, S = M.STARS[1], cam = sim.stage.camera, soon = (ms) => new Promise((q) => setTimeout(q, ms)); Object.assign(window, { F, G });
      await sim.teleport(S.x + 12, S.z, 0, 0); Object.assign(P, { x: S.x, z: S.z, y: F.y[1] + 0.5, vx: 0, vy: 0, vz: 0, grounded: true });
      for (let i = 0; i < 400 && !F.lights; i++) { G.frame(1 / 30); await soon(0); }
      sim.input.active = true; G.frame(1 / 30); const label = G.prompts.current?.label; F.go(1);
      while (F.ride && F.ride.t < 23) G.frame(1 / 20); for (let i = 0; i < 500; i++) { sim.world.see(cam.position); if (sim.world.beyond.settled()) break; await soon(20); }
      sim.stage.render(0, cam.position.y); const I = sim.stage.renderer.info.render, cost = [I.triangles, I.calls], gl = sim.stage.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, d = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, d);
      const V3 = cam.position.constructor, mean = (x, z, m) => { const q = new V3(x, 6, z).project(cam), k = Math.max(2, Math.round((m / (cam.position.y * Math.tan((cam.fov * Math.PI) / 360))) * H / 2)), u = Math.round((q.x + 1) * W / 2), v = Math.round((q.y + 1) * H / 2), s = [0, 0, 0]; let n = 0; for (let j = v - k; j <= v + k; j++) for (let i = u - k; i <= u + k; i++) if (i >= 0 && j >= 0 && i < W && j < H) { for (let c = 0; c < 3; c++) s[c] += d[(j * W + i) * 4 + c]; n++; } return n ? s.map((c) => Math.round(c / n)) : null; };
      return { label, cost, stars: M.STARS.slice(0, 4).map((s) => mean(s.x, s.z, 90)), lake: mean(1800, -250, 60), river: mean(-1075, 480, 12), city: M.STARS.slice(0, 3).map((s, i) => mean((s.x + M.STARS[i + 1].x) / 2, (s.z + M.STARS[i + 1].z) / 2, 120)), y: cam.position.y };
    });
    const red = (c) => c && c[0] > 90 && c[0] > 1.8 * c[1] && c[0] > 1.8 * c[2], blue = (c) => c && c[2] > 110 && c[2] > 1.4 * c[0], pale = (c) => c && Math.max(...c) - Math.min(...c) < 35;
    t.ok(r.label === 'Stand in the middle' && r.stars.every(red) && blue(r.lake) && r.city.every(pale), `${name}: four red stars ${JSON.stringify(r.stars)}, a blue lake ${r.lake}, neither in between ${JSON.stringify(r.city)}`);
    t.ok(r.cost[0] < most[0] && r.cost[1] < most[1], `${name}: ${Math.round(r.cost[0] / 1000)} k triangles in ${r.cost[1]} calls from ${Math.round(r.y)} m`);
    const k = await p.evaluate(async () => { const c = sim.stage.camera, run = (s) => { for (let i = 0; i < s * 20; i++) G.frame(1 / 20); }; run(2.5); const line = document.querySelector('.mapline')?.textContent.trim(), a = [c.position.y, c.fov]; let asked = 0; const was = G.photo; G.photo = () => { asked++; }; sim.input.set('KeyK', true); G.frame(1 / 60); sim.input.set('KeyK', false); G.photo = was; sim.input.endFrame(); sim.input.set('KeyE', true); G.frame(1 / 60); sim.input.set('KeyE', false); sim.input.endFrame(); run(7); return { line, a, asked, over: !F.ride && !G.act && !document.querySelector('.mapline') && !document.querySelector('.hud.adrift'), done: G.quests.has('flag'), near: c.position.y < F.y[1] + 6 }; });
    t.ok(k.line === 'It was never a flag. It is a map.' && k.asked === 1 && k.over && k.done && k.near, `${name}: the line, a picture, and down again ${JSON.stringify(k)}`);
    await b.close(); return errs;
  };
  const errs = await Promise.all([see('wide', { w: 960, h: 540 }, [2.2e6, 430]), see('phone', { device: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }, settings: { viewRadius: 320 } }, [1.4e6, 300])]);
  t.end(errs.flat());
})();
