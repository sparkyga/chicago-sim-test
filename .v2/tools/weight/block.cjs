// What putting a block into the city consists of: a profile of a flight, everything under World.attach.   URL=… node .v2/tools/weight/block.cjs [attach]
const { open } = require('../../../tests/browser/lib.cjs'), what = process.argv[2] ?? 'attach';
(async () => {
  const { b, p, ctx } = await open({ w: 640, h: 360, settings: { viewRadius: 320 }, save: { tutorial: true, xp: 1e5 }, before: require('./noop.cjs') }), c = await ctx.newCDPSession(p);
  await p.evaluate(async () => { await sim.teleport(-459, -3018, 0.6); sim.advance(2, 1 / 30); }); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 250 }); await c.send('Profiler.start');
  const n = await p.evaluate(async () => { let x = -459, z = -3018, n = 0; const a = sim.world.attach; sim.world.attach = function attach(...q) { n++; return a.apply(this, q); }; for (let i = 0; i < 260; i++) { x += 6; z += 8; sim.player.x = x; sim.player.z = z; sim.player.y = 80; sim.advance(1 / 30, 1 / 30); await new Promise((r) => setTimeout(r, 12)); } return n; });
  const { profile: P } = await c.send('Profiler.stop'), N = new Map(P.nodes.map((q) => [q.id, q])), self = new Map(); P.samples.forEach((s, i) => self.set(s, (self.get(s) ?? 0) + (P.timeDeltas[i] ?? 0) / 1000));
  const sum = (q) => (self.get(q.id) ?? 0) + (q.children ?? []).reduce((s, k) => s + sum(N.get(k)), 0), name = (q) => `${q.callFrame.functionName || '(nameless)'} ${q.callFrame.url.replace(/.*\/src\//, '').replace(/\?.*/, '')}:${q.callFrame.lineNumber}`;
  const roots = P.nodes.filter((q) => q.callFrame.functionName === what && /world\.ts/.test(q.callFrame.url)), T = new Map(); let all = 0;
  const go = (q, d, w) => { if (d > 4) return; for (const k of q.children ?? []) { const m = N.get(k), n = w + ' > ' + name(m); T.set(n, (T.get(n) ?? 0) + sum(m)); go(m, d + 1, n); } };
  for (const r of roots) { all += sum(r); T.set('itself', (T.get('itself') ?? 0) + (self.get(r.id) ?? 0)); go(r, 1, ''); }
  console.log(`${n} blocks, ${(all / n).toFixed(1)} ms each`); for (const [k, v] of [...T].sort((a, b) => b[1] - a[1]).slice(0, 34)) console.log((v / n).toFixed(2), k.slice(0, 260)); await b.close();
})();
