// Somebody comes back with a save from version 1.
const { start } = require('./rig.cjs'), fs = require('fs');
(async () => {
  const which = process.argv[2] ?? 'mid', save = JSON.parse(fs.readFileSync(`${__dirname}/saves/v1-${which}.json`)), settings = process.argv[3] === 'winter' ? { time: 'noon', weather: 'snow', season: 'winter', auto: false } : { ...JSON.parse(fs.readFileSync(__dirname + '/saves/v1-settings.json')), auto: false };
  const r = await start({ save, settings, size: [1280, 720] }), { p } = r;
  await r.snap(`${which}: start`); await p.click('.go'); await r.pause(); await r.frame('continued', 1.5);
  console.log(JSON.stringify(await r.run(() => ({ at: [sim.player.x, sim.player.z, sim.player.y].map((v) => +v.toFixed(1)), ride: sim.garage.def?.id ?? null, xp: sim.store.data.xp, notes: notes(), way: document.querySelector('.way')?.textContent }))));
  for (const [n, id] of [['overview', 'overview'], ['quests', 'quests'], ['games', 'games'], ['places', 'places'], ['fishing', 'fishing']]) { const ok = await r.run((id) => { try { sim.game.pages.open(id); return true; } catch (e) { return e.message; } }, id); if (ok !== true) console.log(n, ok); await p.waitForTimeout(400); await r.snap(`journal: ${n}`); }
  await r.run(() => sim.menu.open('look')); await p.waitForTimeout(400); await r.run(() => sim.draw()); await r.snap('look');
  await r.run(() => sim.menu.open('settings')); await p.waitForTimeout(400); await r.snap('settings');
  await r.run(() => sim.menu.close()); await r.frame('back in the street', 3);
  await r.sheet(`/tmp/v2out/play/old-${which}${process.argv[3] ? '-' + process.argv[3] : ''}.png`, 3, 0.6); await r.end();
})();
