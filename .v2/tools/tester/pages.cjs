// Everything that modules add to maps, journal and settings, seen together. node pages.cjs desk|phone|side out.png
const { start } = require('./rig.cjs'), fs = require('fs');
(async () => {
  const kind = process.argv[2] ?? 'desk', o = kind === 'phone' ? { phone: true } : kind === 'side' ? { phone: true, size: [852, 393] } : { size: [1280, 720] };
  const save = JSON.parse(fs.readFileSync(__dirname + '/saves/v1-mid.json')); save.at = { x: 2067, z: 655, yaw: -2.95 }; save.ride = ''; save.best['race:oval'] = 63.2; save.counts['race:oval:n'] = 3; save.counts['race:oval:m'] = 2;
  const r = await start({ ...o, save, settings: { time: 'noon', weather: 'clear', season: 'summer', auto: false, viewRadius: 320, ...(kind === 'desk' ? {} : { renderScale: 0.7, shadows: false }) } }), { p } = r;
  await (kind === 'desk' ? p.click('.go') : p.tap('.go')); await r.pause(); await r.frame('start', 2);
  await r.run(() => sim.menu.open('map')); await p.waitForTimeout(900); await r.snap('map');
  await r.run(() => { const m = sim.menu.map; m.zoom?.(0.35); }); await p.waitForTimeout(500);
  await p.mouse.move(200, 300); for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(80); } await p.waitForTimeout(400); await r.snap('map, far out');
  const ids = await r.run(() => sim.game.pages.list.map((q) => q.id)); console.log('journal sections:', ids.join(' '));
  for (const id of ids.filter((q) => !['places', 'fishing', 'wildlife', 'locals'].includes(q))) { await r.run((id) => sim.game.pages.open(id), id); await p.waitForTimeout(350); await r.snap(`journal ${id}`); }
  const op = await r.run(() => sim.game.options.list.map((q) => q.id)); console.log('settings blocks:', op.join(' '));
  for (const id of op.filter((q) => ['races', 'screen', 'picture', 'sound'].includes(q))) { await r.run((id) => sim.game.options.open(id), id); await p.waitForTimeout(300); await r.snap(`settings ${id}`); }
  await r.run(() => sim.menu.open('garage')); await p.waitForTimeout(500); await r.snap('garage');
  await r.sheet(process.argv[3] ?? `/tmp/v2out/play/pages-${kind}.png`, kind === 'phone' ? 6 : 3, kind === 'phone' ? 0.62 : kind === 'side' ? 0.8 : 0.58); await r.end();
})();
