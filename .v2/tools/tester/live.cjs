// The first view with nothing set: the real date and hour in Chicago (weather is not fetched here), and what is close by.
const { start } = require('./rig.cjs');
(async () => {
  const r = await start({ settings: { auto: false, viewRadius: 440 }, size: [1100, 620] }), { p } = r;
  await r.snap('start screen, live'); await p.click('.go'); await p.waitForTimeout(2500); await r.pause(); await r.frame('first view', 0.5);
  await p.keyboard.press('Backspace'); await r.run(() => sim.advance(0.5)); await r.frame('tutorial skipped', 1);
  const look = async (name, x, z, tx, tz) => { await r.run(async ([x, z, tx, tz]) => { await sim.teleport(x, z, Math.atan2(x - tx, z - tz)); sim.advance(2, 1 / 30); sim.store.data.camera.foot = 'first'; sim.advance(0.3); }, [x, z, tx, tz]); await r.go(); await p.waitForTimeout(700); await r.pause(); await r.frame(name); };
  await look('volleyball', 2224, 690, 2234, 708); await look('first race board', 2312, 792, 2318, 789); await look('back over the beach', 2300, 760, 2067, 655);
  console.log(JSON.stringify(await r.run(() => ({ time: sim.stage.conditions.time.toISOString(), snow: sim.stage.conditions.snowCover, notes: notes() }))));
  await r.sheet('/tmp/v2out/play/live.png', 3, 0.7); await r.end();
})();
