// The tutorial is still open, and one begins a game, a race, a flight, a talk.
const { start } = require('./rig.cjs');
(async () => {
  const kind = process.argv[2] ?? 'desk', o = kind === 'phone' ? { phone: true } : kind === 'side' ? { phone: true, size: [852, 393] } : { size: [1100, 620] };
  const r = await start({ ...o, settings: { time: 'noon', weather: 'clear', season: 'summer', auto: false, viewRadius: 320, ...(kind === 'desk' ? {} : { renderScale: 0.7, shadows: false }) } }), { p } = r;
  await (kind === 'desk' ? p.click('.go') : p.tap('.go')); await r.pause(); await r.frame('new player', 1);
  const at = async (x, z, tx, tz) => { await r.run(async ([x, z, tx, tz]) => { sim.game.goTo(x, z, { face: [tx, tz] }); for (let i = 0; i < 900 && !sim.game.settled; i++) { sim.advance(1 / 30, 1 / 30); await new Promise((q) => setTimeout(q, 8)); } sim.advance(1.2, 1 / 30); }, [x, z, tx, tz]); };
  const near = async (re, x, z) => r.run(async ([re, x, z]) => { const P = sim.player, W = sim.world; for (let q = 0; q < 6; q += 0.5) for (let i = 0; i < 12; i++) { const X = x + Math.cos(i * 0.52) * q, Z = z + Math.sin(i * 0.52) * q; P.x = X; P.z = Z; P.y = W.floor(X, Z, P.y + 1).y; P.vx = P.vz = 0; sim.advance(1 / 30, 1 / 30); if (new RegExp(re).test(sim.game.prompts.current?.label ?? '')) return sim.game.prompts.current.label; } return null; }, [re, x, z]);
  await at(2224, 696, 2234, 708); const V = await r.run(() => { const v = sim.game.games.list.find((g) => /beach/i.test(g.name)); return v.spots?.[0] ?? v; }); console.log('offer', await near('Join', V.x, V.z)); await r.frame('beside the net');
  await r.run(() => { tap('KeyE'); sim.advance(4, 1 / 30); }); await r.frame('joined'); console.log(JSON.stringify(await r.run(() => ({ act: sim.game.act?.title ?? null, tut: sim.game.tutorial.running, task: !document.querySelector('.task').hidden }))));
  await r.run(() => { hold(['KeyE'], 1.2); sim.advance(1, 1 / 30); }); await r.frame('left again');
  await r.run(async () => { sim.game.races.open('oval'); sim.advance(0.5, 1 / 30); }); await p.waitForTimeout(300); await r.frame('race card'); await r.run(() => sim.game.races.close?.());
  await r.run(async () => { sim.game.races.begin('oval', false); for (let i = 0; i < 1500 && sim.game.races.on?.state !== 'run'; i++) { sim.advance(1 / 30, 1 / 30); if (i % 10 === 0) await new Promise((q) => setTimeout(q, 4)); } hold(['KeyW'], 2); }); await r.frame('race'); console.log(JSON.stringify(await r.run(() => ({ act: sim.game.act?.title ?? null, tut: sim.game.tutorial.running, i: sim.game.tutorial.i, task: !document.querySelector('.task').hidden }))));
  await r.run(() => { hold(['KeyE'], 1.4); sim.advance(1, 1 / 30); }); await r.frame('race left');
  await r.sheet(`/tmp/v2out/play/tutgame-${kind}.png`, kind === 'phone' ? 7 : 4, kind === 'phone' ? 0.62 : 0.6); await r.end();
})();
