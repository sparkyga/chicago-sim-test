// How long the map worker takes for a block, one after the other, and how many triangles and bytes come out. Copy into tests/sim/ of either version, run, take out again.
import { boot, pause } from './boot.mjs';
const jobs = [], W = globalThis.Worker, post = W.prototype.postMessage; W.prototype.postMessage = function (m, ...r) { if (m?.type === 'near') jobs.push(structuredClone(m)); return post.call(this, m, ...r); };
const s = await boot({ radius: 560, save: { tutorial: true }, settings: { life: 0 } }), out = {};
for (const [n, x, z] of [['lake front', 2067, 655], ['Clark and Addison', -459, -3018], ['Old Town', 1253, 936], ['west', -2000, -1500]]) {
  jobs.length = 0; await s.go(x, z); for (let i = 0; i < 60; i++) { s.frame(1 / 30); await pause(); }
  const l = jobs.slice(0, 14), ms = [], mb = [], self = globalThis.self ?? globalThis, was = self.postMessage, size = (o, seen = new Set()) => { let b = 0; const go = (v) => { if (ArrayBuffer.isView(v)) { if (!seen.has(v.buffer)) { seen.add(v.buffer); b += v.buffer.byteLength; } } else if (v && typeof v === 'object') Object.values(v).forEach(go); }; go(o); return b; };
  for (const round of [0, 1]) for (const j of l) { const t0 = performance.now(); const r = await new Promise((done) => { const id = `bench${Math.random()}`; self.postMessage = (m, ...a) => (m.id === id ? done(m) : was.call(self, m, ...a)); self.onmessage({ data: { ...structuredClone(j), id } }); }); if (round) { ms.push(performance.now() - t0); mb.push(size(r.res) / 1e6); } }
  self.postMessage = was; ms.sort((a, b) => a - b); console.log(`${n}: ${l.length} blocks, ${ms[ms.length >> 1]?.toFixed(0)} ms in the middle, ${ms.at(-1)?.toFixed(0)} at most, ${(ms.reduce((a, b) => a + b, 0)).toFixed(0)} together; ${(mb.reduce((a, b) => a + b, 0) / mb.length).toFixed(1)} MB each`);
}
process.exit(0);
