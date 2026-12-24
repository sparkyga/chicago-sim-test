// Somebody opens the game for the first time and follows the tutorial.
const { start } = require('./rig.cjs');
(async () => {
  const r = await start({ settings: { time: 'noon', weather: 'clear', season: 'summer', auto: false } }), { p } = r;
  console.log('start button ready after', r.loaded, 'ms');
  await r.snap('start screen');
  await p.click('.go'); await r.pause(); await r.frame('just started', 1);
  await r.run(() => { sim.input.turn(900, 0); sim.advance(1.5, 1 / 30); }); await r.frame('looked around', 0.5);
  await r.run(() => hold(['KeyW'], 5)); await r.frame('walked');
  await r.run(() => { tap('Digit1'); sim.advance(1, 1 / 30); }); await r.frame('bike');
  await r.run(() => hold(['KeyW'], 6)); await r.frame('rode');
  await r.run(() => { tap('Digit2'); sim.advance(0.6, 1 / 30); }); await r.frame('jetpack');
  await r.run(() => hold(['Space'], 4)); await r.frame('in the air');
  await r.run(() => { hold(['KeyC'], 3); sim.advance(1, 1 / 30); }); await r.frame('down again');
  await p.keyboard.press('m'); await p.waitForTimeout(1200); await r.snap('map');
  await p.keyboard.press('m'); await r.run(() => sim.advance(1.5, 1 / 30)); await r.frame('after the map');
  await r.run(() => sim.advance(6, 1 / 30)); await r.frame('six seconds later');
  console.log(JSON.stringify(await r.run(() => ({ tut: sim.game.tutorial.running, i: sim.game.tutorial.i, xp: sim.store.data.xp, notes: notes() }))));
  await r.sheet('/tmp/v2out/play/first.png', 3, 0.6); await r.end();
})();
