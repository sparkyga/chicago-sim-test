// The season is changed in the settings in the middle of a match on the beach, and while one skips stones on the frozen pond.
const { start } = require('./rig.cjs');
(async () => {
  const r = await start({ size: [1000, 560], save: { v: 1, tutorial: true, xp: 1300, counts: { 'volley:taught': 1 }, hoods: ['Lincoln Park', 'Lake Michigan'], places: ['northbeach'], known: ['scooter', 'swan', 'moped', 'cab', 'jetski', 'top:flag', 'top:parka', 'gesture:fly', 'hat:fedora'] }, settings: { time: 'noon', weather: 'clear', season: 'summer', auto: false, viewRadius: 320 } }), { p } = r;
  await p.click('.go'); await r.pause();
  const go = (x, z, tx, tz) => r.run(async ([x, z, tx, tz]) => { sim.game.goTo(x, z, { face: [tx, tz] }); for (let i = 0; i < 900 && !sim.game.settled; i++) { sim.advance(1 / 30, 1 / 30); await new Promise((q) => setTimeout(q, 8)); } sim.advance(1.2, 1 / 30); }, [x, z, tx, tz]);
  const near = (re, x, z, R = 6) => r.run(async ([re, x, z, R]) => { const P = sim.player, W = sim.world; for (let q = 0; q < R; q += 0.5) for (let i = 0; i < 12; i++) { const X = x + Math.cos(i * 0.52) * q, Z = z + Math.sin(i * 0.52) * q; P.x = X; P.z = Z; P.y = W.floor(X, Z, P.y + 1).y; P.vx = P.vz = 0; sim.advance(1 / 30, 1 / 30); if (new RegExp(re).test(sim.game.prompts.current?.label ?? '')) return sim.game.prompts.current.label; } return null; }, [re, x, z, R]);
  const live = async (ms = 1500) => { await r.go(); await p.waitForTimeout(ms); await r.pause(); };
  const set = (o) => r.run((o) => { Object.assign(sim.settings, o); sim.game.applySettings(); }, o);
  const st = () => r.run(() => ({ act: sim.game.act?.title ?? null, note: sim.game.act?.note, y: +sim.player.y.toFixed(1), swim: sim.player.swimming, notes: notes() }));
  const V = await r.run(() => { const v = sim.game.games.list.find((g) => /beach/i.test(g.name)); return v.spots?.[0] ?? v; });
  await go(V.x - 8, V.z - 8, V.x, V.z); console.log(await near('Join', V.x, V.z)); await r.run(() => { tap('KeyE'); sim.advance(6, 1 / 30); }); await live(); await r.frame('match in summer');
  await set({ season: 'winter' }); await live(2500); await r.run(() => sim.advance(2, 1 / 30)); await r.frame('winter in the middle'); console.log('winter', JSON.stringify(await st()));
  await set({ season: 'summer', time: 'night', weather: 'storm' }); await live(2500); await r.run(() => sim.advance(2, 1 / 30)); await r.frame('storm at night'); console.log('storm', JSON.stringify(await st()));
  await r.run(() => { hold(['KeyE'], 1.2); }); await set({ season: 'winter', time: 'noon', weather: 'clear' });
  const S = await r.run(() => { const v = sim.game.games.list.find((g) => /stone/i.test(g.name)); return (v.spots ?? [v]).find((q) => /north pond/i.test(q.name)); }); console.log('pile', JSON.stringify(S));
  await go(S.x + 2, S.z + 2, S.x, S.z); console.log(await near('stone', S.x, S.z)); await live(); await r.run(() => { tap('KeyE'); sim.advance(2, 1 / 30); }); await live(); await r.frame('stones on the ice'); console.log('ice', JSON.stringify(await st()));
  await set({ season: 'summer' }); await live(3000); await r.run(() => sim.advance(2, 1 / 30)); await r.frame('the ice melts in the middle'); console.log('melted', JSON.stringify(await st()));
  await r.sheet('/tmp/v2out/play/season.png', 3, 0.75); await r.end();
})();
