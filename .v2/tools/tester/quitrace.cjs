// The page is closed in the middle of a race in a borrowed vehicle; and in the middle of other things. Then one comes back.
const { start } = require('./rig.cjs');
(async () => {
  const r = await start({ settings: { time: 'noon', weather: 'clear', season: 'summer', auto: false, viewRadius: 320 }, save: { v: 1, tutorial: true, xp: 120, hoods: ['Lake Michigan'], known: [] }, size: [960, 540] }), { p } = r;
  const state = () => r.run(() => ({ at: [sim.player.x, sim.player.z].map(Math.round), y: +sim.player.y.toFixed(1), ride: sim.garage.def?.id ?? null, swim: sim.player.swimming, act: sim.game.act?.title ?? null, saved: { ...JSON.parse(localStorage.getItem('chicago-sim.save')), fish: undefined, look: undefined }.at, ridesaved: JSON.parse(localStorage.getItem('chicago-sim.save')).ride, notes: notes() }));
  const settle = () => r.run(async () => { for (let i = 0; i < 900 && !sim.game.settled; i++) { sim.advance(1 / 30, 1 / 30); await new Promise((q) => setTimeout(q, 10)); } sim.advance(1, 1 / 30); });
  const back = async (name) => { await p.reload(); await p.waitForFunction(() => window.sim && !document.querySelector('.go').disabled); await p.waitForTimeout(1200); await r.snap(`${name}: back`); console.log(name, 'button:', await p.textContent('.go')); await p.click('.go'); await r.pause(); await r.run(() => sim.advance(1, 1 / 30)); console.log(name, 'after:', JSON.stringify(await state())); await r.frame(`${name}: goes on`); };
  await p.click('.go'); await r.pause();
  const cases = {
    'jet ski race': async () => { await r.run(async () => { sim.game.races.begin('waves', false); for (let i = 0; i < 1500 && sim.game.races.on?.state !== 'run'; i++) { sim.advance(1 / 30, 1 / 30); if (i % 10 === 0) await new Promise((q) => setTimeout(q, 4)); } hold(['KeyW'], 5); }); },
    'at the plate': async () => { await r.run(() => sim.game.goTo(-480.5, -3101.7, { face: [-482.5, -3100.3] })); await settle(); await r.run(() => { tap('KeyE'); sim.advance(5, 1 / 30); }); },
  };
  for (const [name, f] of Object.entries(cases)) { await f(); console.log(name, 'before:', JSON.stringify(await state())); await back(name); }
  await r.sheet('/tmp/v2out/play/quitrace.png', 4, 0.6); await r.end();
})();
