// The race that is always run at night, begun at noon, left in different ways.
const { start } = require('./rig.cjs');
(async () => {
  const r = await start({ settings: { time: 'noon', weather: 'clear', season: 'summer', auto: false, viewRadius: 320 }, save: { v: 1, tutorial: true, xp: 1300, hoods: ['Lake Michigan'], known: ['scooter', 'swan', 'moped', 'cab', 'top:flag', 'top:parka'] }, size: [960, 540] }), { p } = r;
  await p.click('.go'); await r.pause();
  const hour = () => r.run(() => { const d = sim.stage.conditions.time; return new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' }).format(d); });
  const begin = (id) => r.run(async (id) => { sim.game.races.begin(id, false); for (let i = 0; i < 1500 && sim.game.races.on?.state !== 'run'; i++) { sim.advance(1 / 30, 1 / 30); if (i % 10 === 0) await new Promise((q) => setTimeout(q, 4)); } sim.input.set('KeyW', true); sim.advance(3, 1 / 30); sim.input.set('KeyW', false); return sim.game.races.on?.state; }, id);
  const live = async (ms = 1200) => { await r.go(); await p.waitForTimeout(ms); await r.pause(); };
  console.log('before', await hour()); await r.frame('noon at the beach', 0.5);
  console.log('race', await begin('dipper'), await hour()); await live(900); await r.frame('night race');
  await r.run(() => { sim.menu.open('settings', 'outside'); }); await p.waitForTimeout(500); await r.snap('settings in the race');
  await r.run(() => { sim.settings.time = 'morning'; sim.game.applySettings(); sim.menu.close(); sim.advance(1.5, 1 / 30); }); await live(700); console.log('morning chosen in the race', await hour()); await r.frame('morning chosen in the race');
  await r.run(() => { hold(['KeyE'], 1.4); sim.advance(1, 1 / 30); }); await live(900); console.log('left', await hour(), await r.run(() => sim.game.races.on?.state ?? 'none')); await r.frame('after leaving');
  await begin('dipper'); await live(600); console.log('again', await hour());
  await r.run(async () => { sim.game.goTo(-459, -3018); for (let i = 0; i < 900 && !sim.game.settled; i++) { sim.advance(1 / 30, 1 / 30); await new Promise((q) => setTimeout(q, 10)); } sim.advance(1, 1 / 30); }); await live(900); console.log('teleported', await hour(), await r.run(() => ({ race: sim.game.races.on?.state ?? 'none', ride: sim.garage.def?.id ?? null, body: document.body.className, act: sim.game.act?.title ?? null }))); await r.frame('teleported away');
  await r.sheet('/tmp/v2out/play/dipper.png', 3, 0.8); await r.end();
})();
