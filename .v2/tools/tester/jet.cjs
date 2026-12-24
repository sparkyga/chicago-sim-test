// The jetpack from behind, in third person with full thrust.
const { start } = require('./rig.cjs');
(async () => {
  const r = await start({ settings: { time: 'noon', weather: 'clear', season: 'summer', auto: false, viewRadius: 320 }, save: { v: 1, tutorial: true, camera: { foot: 'third', ride: 'third' } }, size: [720, 540] }), { p } = r;
  await p.click('.go'); await r.pause(); await r.run(async () => { await sim.teleport(2067, 655, -2.95); sim.advance(0.5, 1 / 30); tap('Digit2'); sim.advance(0.5, 1 / 30); sim.input.set('Space', true); sim.advance(1.5, 1 / 30); });
  await r.frame('rising'); await r.run(() => { sim.player.yaw += 1.2; sim.advance(0.3, 1 / 30); }); await r.frame('rising, from the side'); await r.run(() => { sim.input.set('Space', false); sim.input.set('KeyW', true); sim.advance(1.2, 1 / 30); }); await r.frame('flying ahead'); await r.run(() => { sim.input.set('KeyW', false); sim.advance(1, 1 / 30); }); await r.frame('hovering');
  await r.sheet(process.argv[2], 2, 1); await r.end();
})();
