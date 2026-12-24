// Are pictures the same, pixel for pixel, as those of another version? For changes to shaders that must not show.
//   node tests/tools/same.cjs http://localhost:5199/ http://localhost:5173/ [out folder] [part of a name]
// AT='[["name","noon","summer","clear",x,up,z,yaw,pitch], …]' compares other places instead of these.
// The two servers run the two versions. Twelve places, by day and night, in all seasons; what moves is held at the same moment.
const { writeFileSync, mkdirSync } = require('fs');
const [A, B, out = '', only = ''] = process.argv.slice(2);
const PLACES = [ // name, time, season, weather, camera x, height over the ground, z, yaw, pitch
  ['newport snow', 'noon', 'winter', 'snow', -1041, 1.7, -2690, 1.2, 0], ['newport night', 'night', 'winter', 'snow', -1041, 1.7, -2690, 1.2, 0], ['newport air', 'noon', 'winter', 'snow', -1041, 150, -2600, 0, -0.7],
  ['old town summer', 'noon', 'summer', 'clear', 1130, 1.7, -560, 0.4, 0], ['old town autumn', 'noon', 'autumn', 'clear', 1130, 1.7, -560, 0.4, 0], ['old town rain', 'night', 'spring', 'rain', 1130, 1.7, -560, 0.4, 0],
  ['park spring', 'noon', 'spring', 'clear', 1300, 1.7, -1300, 0, 0], ['park winter', 'sunset', 'winter', 'snow', 1300, 1.7, -1300, 2, 0], ['beach', 'morning', 'summer', 'clear', 2067, 1.7, 655, -1, 0],
  ['wrigley night', 'night', 'summer', 'clear', -1115, 1.7, -3309, 0, 0.05], ['city air', 'sunset', 'autumn', 'clear', 0, 300, -1500, 0.5, -0.5], ['firehouse night', 'night', 'summer', 'clear', -541, 1.7, -3225, 0.3, 0.05],
].concat(process.env.AT ? JSON.parse(process.env.AT) : []).filter((p) => (process.env.AT ? JSON.parse(process.env.AT).some((q) => q[0] === p[0]) : true) && p[0].includes(only));
const shoot = async (url) => {
  process.env.URL = url;
  const { open } = require('../browser/lib.cjs'), { b, p, errs } = await open({ w: 640, h: 360, before: (_c, q) => q.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }) }), L = [];
  for (const [name, time, season, weather, x, up, z, yaw, pitch] of PLACES) {
    await p.evaluate(async ([time, season, weather, x, up, z, yaw, pitch]) => {
      const { U } = await import('/src/render/materials.ts');
      Object.assign(sim.settings, { time, season, weather }); await sim.teleport(x, z, yaw, pitch); sim.game.clock = 0; sim.advance(1.5, 1 / 10);
      for (const e of document.querySelectorAll('body > *:not(#app)')) e.style.visibility = 'hidden';
      const c = sim.stage.camera, y = sim.world.surface(x, z).y + up; c.position.set(x, y, z); c.rotation.set(pitch, yaw, 0);
      for (let i = 0; i < 400; i++) { sim.world.see(c.position); sim.world.update(x, z); if (sim.world.beyond.settled() && !sim.world.pending && i > 60) break; await new Promise((r) => setTimeout(r, 10)); }
      sim.game.avatar.root.visible = false; sim.stage.air.drops.visible = false; sim.stage.air.sheltered = true; U.uTime.value = 100; U.uWet.value = sim.stage.conditions.wet;
      sim.stage.air.skyU?.uDrift.value.set(0, 0); sim.stage.render(0, up); U.uTime.value = 100; sim.stage.render(0, up);
    }, [time, season, weather, x, up, z, yaw, pitch]);
    L.push(await p.screenshot());
  }
  const px = async (a, c) => p.evaluate(async ([a, c]) => { const D = await Promise.all([a, c].map(async (s) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const k = new OffscreenCanvas(i.width, i.height).getContext('2d'); k.drawImage(i, 0, 0); return k.getImageData(0, 0, i.width, i.height).data; })); let n = 0, most = 0; for (let i = 0; i < D[0].length; i += 4) { const d = Math.max(...[0, 1, 2].map((q) => Math.abs(D[0][i + q] - D[1][i + q]))); if (d) n++; most = Math.max(most, d); } return [n, most]; }, [a.toString('base64'), c.toString('base64')]);
  return { L, px, errs, end: () => b.close() };
};
(async () => {
  const [a, b] = await Promise.all([shoot(A), shoot(B)]); let bad = 0;
  for (let i = 0; i < PLACES.length; i++) {
    const [n, most] = await b.px(a.L[i], b.L[i]); if (n) bad++;
    console.log(`${n ? 'FAIL' : 'ok  '} ${PLACES[i][0]}${n ? `: ${n} pixels differ, by ${most} at most` : ''}`);
    if (out && n) { mkdirSync(out, { recursive: true }); writeFileSync(`${out}/${PLACES[i][0]} a.png`, a.L[i]); writeFileSync(`${out}/${PLACES[i][0]} b.png`, b.L[i]); }
  }
  for (const e of [...a.errs, ...b.errs].slice(0, 5)) console.log(e);
  await a.end(); await b.end(); process.exit(bad ? 1 : 0);
})();
