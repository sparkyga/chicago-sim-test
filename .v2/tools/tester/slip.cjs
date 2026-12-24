// A boat of version 1 was left in the slip that freezes in V2. On a day in December one comes back to it. Then summer comes while one stands on the ice.
const { start } = require('./rig.cjs'), fs = require('fs');
(async () => {
  const save = JSON.parse(fs.readFileSync(__dirname + '/saves/v1-mid.json')); save.at = { x: 1306, z: -1074, yaw: 1 }; save.ride = 'boat'; save.pin = null;
  const r = await start({ save, settings: { time: 'noon', weather: 'clear', season: 'winter', auto: false, viewRadius: 320 }, size: [960, 540] }), { p } = r;
  await p.click('.go'); await r.pause(); await r.frame('back in the slip, winter', 1.5);
  const st = () => r.run(() => ({ at: [sim.player.x, sim.player.z, sim.player.y].map((v) => +v.toFixed(2)), ride: sim.garage.def?.id ?? null, swim: sim.player.swimming, floor: +sim.world.floor(sim.player.x, sim.player.z, sim.player.y + 0.6).y.toFixed(2), kind: sim.world.floor(sim.player.x, sim.player.z, sim.player.y + 0.6).kind, notes: notes() }));
  console.log('winter', JSON.stringify(await st()));
  await r.run(() => { hold(['KeyW'], 4); }); await r.frame('driving off'); console.log('driven', JSON.stringify(await st()));
  await r.run(async () => { await sim.teleport(1306, -1074, 1); sim.advance(1, 1 / 30); }); await r.frame('standing on the ice'); console.log('on the ice', JSON.stringify(await st()));
  await r.run(() => { sim.settings.season = 'summer'; sim.game.applySettings(); sim.advance(4, 1 / 30); }); await r.frame('summer comes'); console.log('summer', JSON.stringify(await st()));
  await r.run(() => { sim.settings.season = 'winter'; sim.game.applySettings(); sim.advance(4, 1 / 30); }); await r.frame('and winter again'); console.log('winter again', JSON.stringify(await st()));
  await r.sheet('/tmp/v2out/play/slip.png', 3, 0.8); await r.end();
})();
