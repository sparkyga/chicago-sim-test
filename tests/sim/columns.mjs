// Columns of the L in the lanes of alleys. Started by tests/tools/columns.mjs.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { parsePack } from '../../src/world/format';
import { C } from '../../src/world/classes';
import { P } from '../../src/world/build/props';
import { besideLanes } from '../../src/world/build/legs';

const D = `${process.env.SIM_ROOT}/public/data`, pack = (f) => { const b = readFileSync(`${D}/${f}`), q = b[0] === 31 ? gunzipSync(b) : b; return parsePack(q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength)); };
const man = JSON.parse(readFileSync(`${D}/manifest.json`)), S = man.chunk, T = { all: 0, before: 0, moved: 0, gone: 0, after: 0 }, list = [];
for (const [i, j] of man.chunks) {
  const a = pack(`c/${i}_${j}.bin`).a, k = S / 65535, at = (n) => a.cls[Math.min(511, Math.floor(a.py[n] * k * 2)) * 512 + Math.min(511, Math.floor(a.px[n] * k * 2))], count = () => { let c = 0; for (let n = 0; n < (a.pt?.length ?? 0); n++) if (a.pt[n] === P.COLUMN && at(n) === C.ALLEY) c++; return c; };
  if (!a.pt) continue; for (const t of a.pt) if (t === P.COLUMN) T.all++;
  T.before += count(); const r = besideLanes(a, S, false); T.moved += r.moved.length; T.gone += r.gone.length; T.after += count();
  for (const [w, L] of [['moved', r.moved], ['gone', r.gone]]) for (const n of L) list.push(`${(man.x0 + i * S + a.px[n] * k).toFixed(1)},${(man.z0 + j * S + a.py[n] * k).toFixed(1)} ${w}`);
}
console.log(`${T.all} columns; in the lane of an alley ${T.before} before, ${T.after} after: ${T.moved} stepped aside, ${T.gone} went`);
if (process.argv.includes('--list')) console.log(list.join('\n'));
