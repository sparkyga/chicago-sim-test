// Who makes garbage: samples every allocation while the game runs without drawing. URL=http://localhost:5173/ node alloc.cjs x,z[,yaw] [seconds]
const { start } = require('./rig.cjs');
(async () => {
  const [x, z, yaw = 0] = process.argv[2].split(',').map(Number), secs = Number(process.argv[3] ?? 10);
  const r = await start({ settings: { time: 'noon', weather: 'clear', season: 'summer', auto: false, viewRadius: 560 }, save: { v: 1, tutorial: true, xp: 1300, known: ['scooter', 'swan', 'moped', 'cab'] }, size: [320, 200] }), { p, ctx } = r;
  await p.click('.go'); await r.pause(); await r.run(async ([x, z, y]) => { await sim.teleport(x, z, y); for (let i = 0; i < 50 && sim.game.street && !sim.game.street.ready; i++) await new Promise((q) => setTimeout(q, 200)); sim.advance(5, 1 / 30); }, [x, z, yaw]);
  const c = await ctx.newCDPSession(p); await c.send('HeapProfiler.enable'); await c.send('HeapProfiler.startSampling', { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  await r.run((s) => sim.advance(s), secs); const { profile } = await c.send('HeapProfiler.stopSampling');
  const by = new Map(); let sum = 0; const walk = (n, up) => { const f = n.callFrame, k = `${f.functionName || '(anonymous)'} ${f.url.split('/').slice(-2).join('/').replace(/\?.*/, '')}:${f.lineNumber + 1}`; sum += n.selfSize; const e = by.get(k) ?? { n: 0, up: new Map() }; e.n += n.selfSize; e.up.set(up, (e.up.get(up) ?? 0) + n.selfSize); by.set(k, e); for (const q of n.children) walk(q, k); }; walk(profile.head, '');
  const frames = secs * 60; console.log(`(${x}, ${z}): ${(sum / frames / 1024).toFixed(1)} KB a frame`); for (const [k, e] of [...by].sort((a, b) => b[1].n - a[1].n).slice(0, 14)) console.log(`${(e.n / frames / 1024).toFixed(2).padStart(7)} KB  ${k}   < ${[...e.up].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([u]) => u).join(' | ')}`);
  await r.end();
})();
