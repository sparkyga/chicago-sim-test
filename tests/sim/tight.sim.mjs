// The map files as the build writes them (tools/tight.mjs) say the same as those in the repository. TIGHT=dist/data looks at every file of a finished build instead.
import { suite } from './boot.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parsePack } from '../../src/world/format';
import { lampsOf, open, shut, unlight } from '../../tools/tight.mjs';

const t = suite('tight'), D = `${process.env.SIM_ROOT}/public/data`, whole = process.env.TIGHT, read = (b) => { const q = gunzipSync(b); return parsePack(q.buffer.slice(q.byteOffset, q.byteOffset + q.length)); };
const ls = (d) => readdirSync(`${D}/${d}`).filter((f) => f.endsWith('.bin') && readFileSync(`${D}/${d}/${f}`)[0] === 0x1f && !(d === 'beyond' && f === 'far.bin')).map((f) => (d ? `${d}/${f}` : f)), every = (l, n) => (whole ? l : l.filter((_, i) => i % n === 0));
const blocks = ls('c'), list = [...ls(''), ...every(blocks, 24), ...every(ls('far'), 6), ...(whole ? [] : ['far/decks.bin']), ...every(ls('beyond'), 9), ...(whole ? [] : ['beyond/plan.bin', 'beyond/lights.bin'])], bad = [], known = new Map(); let was = 0, now = 0, ms = 0;
const lamps = whole ? null : lampsOf(blocks.map((f) => open(readFileSync(`${D}/${f}`))));
for (const f of list) {
  const a = readFileSync(`${D}/${f}`), p = whole ? null : open(a), b = whole ? readFileSync(`${whole}/${f}`) : await shut(f === 'overview.bin' ? unlight(p, lamps) : p, /\d_\d/.test(f) ? known : new Map()), x = read(a), t0 = performance.now(), y = read(b); ms += performance.now() - t0; was += a.length; now += b.length;
  for (const k of new Set([...Object.keys(x.a), ...Object.keys(y.a)])) { const u = x.a[k], v = y.a[k]; if (k === 'lamps') continue; if (!u || !v || u.constructor !== v.constructor || u.length !== v.length || !Buffer.from(u.buffer, u.byteOffset, u.byteLength).equals(Buffer.from(v.buffer, v.byteOffset, v.byteLength))) { bad.push(`${f} ${k}`); } }
  if (JSON.stringify(x.m) !== JSON.stringify(y.m)) bad.push(`${f} head`);
}
t.ok(!bad.length, `${list.length} files say the same, packed again (${(was / 1e6).toFixed(1)} MB, now ${(now / 1e6).toFixed(1)}; read in ${ms.toFixed(0)} ms) ${bad.slice(0, 5).join('; ')}`);
t.ok(now < was * 0.86, `and are at least a seventh smaller (${(100 - (now / was) * 100).toFixed(0)} %)`);
t.done();
