// Builds blocks of the map the way the workers do, with the clearings and cuts of the real game. Started by tests/tools/blocks.mjs.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { deserialize, serialize } from 'node:v8';
import { boot, pause } from './boot.mjs';

const args = process.argv.slice(2), opt = {}, list = [];
while (args.length) { const a = args.shift(); if (a === '--each') opt.each = true; else if (a.startsWith('--')) opt[a.slice(2)] = args.shift(); else list.push(a.split(',').map(Number)); }
// Beach, ballpark, Belmont, Milwaukee and Damen, Old Town, the zoo, the farm, the harbours, Goose Island, small streets west of the river.
const SPOTS = list.length ? list : [[2067, 655], [-530, -3085], [-51, -2226], [-2230, 1065], [1130, 830], [1240, -480], [1330, 250], [1500, -2900], [-900, 1700], [-2600, -900], [-1500, -1500], [300, -900], [-1296, -2287], [-700, 100], [600, -4300]];
const call = self.onmessage, jobs = opt.jobs && existsSync(opt.jobs) ? deserialize(readFileSync(opt.jobs)) : new Map(), post = Worker.prototype.postMessage;
if (!jobs.size) {
  Worker.prototype.postMessage = function (m) { if (m.type === 'near' && !jobs.has(m.url)) jobs.set(m.url, structuredClone(m)); post.call(this, m); };
  const s = await boot({ radius: Number(opt.near ?? 260), settings: { life: 0 } });
  for (const [x, z] of SPOTS) {
    s.player.x = x; s.player.z = z;
    for (let i = 0; i < 4000 && !(s.world.isReady(x, z, s.world.radius) && s.world.pending === 0); i++) { s.world.update(x, z); await pause(); }
  }
  if (opt.jobs) writeFileSync(opt.jobs, serialize(jobs));
}
/** One number for everything a block is made of; the time it took does not count. */
const sum = (o, h = createHash('sha1')) => {
  if (ArrayBuffer.isView(o)) h.update(o.constructor.name).update(new Uint8Array(o.buffer, o.byteOffset, o.byteLength));
  else if (o && typeof o === 'object') for (const k of Object.keys(o).sort()) { if (k === 'ms') continue; h.update(k); sum(o[k], h); }
  else h.update(String(o));
  return h;
};
let res; self.postMessage = (m) => { res = m; };
const some = [...jobs].filter((_, i) => i % Number(opt.every ?? 1) === 0), rows = new Map(), rounds = Number(opt.rounds ?? 4), first = [];
for (let r = 0; r < rounds; r++) for (const [url, j] of some) {
  const m = structuredClone(j), t = performance.now();
  await call({ data: m });
  const ms = performance.now() - t, row = rows.get(url) ?? { ms: Infinity };
  if (res.error) throw new Error(`${url}: ${res.error}`);
  if (!r) { first.push(ms); row.hash = sum(res.res).digest('hex').slice(0, 12); if (opt.parts) row.parts = Object.fromEntries(Object.entries(res.res).filter(([k]) => k !== 'ms').map(([k, v]) => [k, sum(v).digest('hex').slice(0, 12)])); }
  row.ms = Math.min(row.ms, ms); rows.set(url, row);
}
const by = [...rows].map(([u, r]) => [u.split('/').pop(), r]).sort((a, b) => a[1].ms - b[1].ms), at = (q) => by[Math.min(by.length - 1, Math.floor(q * by.length))][1].ms.toFixed(1);
console.log(`${by.length} blocks: middle ${at(0.5)} ms, nine in ten under ${at(0.9)} ms, worst ${at(1)} ms (${by.at(-1)[0]}), all ${(by.reduce((q, [, r]) => q + r.ms, 0) / 1000).toFixed(2)} s; the first time ${(first.reduce((a, b) => a + b, 0) / 1000).toFixed(2)} s`);
if (opt.each) for (const [u, r] of by.slice(-15)) console.log(u, r.ms.toFixed(1));
if (opt.save) writeFileSync(opt.save, JSON.stringify(Object.fromEntries(by)));
if (opt.check) {
  const old = JSON.parse(readFileSync(opt.check)), other = by.filter(([u, r]) => old[u] && (r.parts && old[u].parts ? Object.keys(old[u].parts).some((k) => k !== 'ms' && old[u].parts[k] !== r.parts[k]) : old[u].hash !== r.hash)), parts = {}; // with parts, what one version alone has does not count
  for (const [u, r] of other) for (const k in r.parts ?? {}) if (old[u].parts?.[k] && r.parts[k] !== old[u].parts[k]) (parts[k] ??= []).push(u);
  console.log(`${by.filter(([u]) => old[u]).length - other.length} blocks as before, ${other.length} different${Object.entries(parts).map(([k, v]) => `\n  ${k}: ${v.length}, ${v.slice(0, 5).join(' ')}`).join('')}`);
}
process.exit(0);
