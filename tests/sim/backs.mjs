// What stands behind and on the houses of fifteen neighborhoods, started by tests/tools/backs.mjs. The blocks are built the way the workers do it.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { deserialize, serialize } from 'node:v8';
import { STYLE } from '../../src/world/palette';
import { tally } from '../../src/world/build/backs';
import { boot, pause } from './boot.mjs';

const file = process.argv[2], call = self.onmessage, jobs = file && existsSync(file) ? deserialize(readFileSync(file)) : new Map(), post = Worker.prototype.postMessage;
const SPOTS = [[2067, 655], [-530, -3085], [-51, -2226], [-2230, 1065], [1130, 830], [1240, -480], [1330, 250], [1500, -2900], [-900, 1700], [-2600, -900], [-1500, -1500], [300, -900], [-1296, -2287], [-700, 100], [600, -4300]];
if (!jobs.size) {
  Worker.prototype.postMessage = function (m) { if (m.type === 'near' && !jobs.has(m.url)) jobs.set(m.url, structuredClone(m)); post.call(this, m); };
  const s = await boot({ radius: 260, settings: { life: 0 } });
  for (const [x, z] of SPOTS) { s.player.x = x; s.player.z = z; for (let i = 0; i < 4000 && !(s.world.isReady(x, z, s.world.radius) && s.world.pending === 0); i++) { s.world.update(x, z); await pause(); } }
  if (file) writeFileSync(file, serialize(jobs));
}
let res; self.postMessage = (m) => { res = m; };
const N = { blocks: 0, 'old flats of brick and stone': 0 }, where = []; tally.to = [];
for (const [url, j] of jobs) {
  tally.to.length = 0; await call({ data: structuredClone(j) }); if (res.error) throw new Error(`${url}: ${res.error}`);
  N.blocks++; const { bstyle, bflag, byear, bp0, pz1, bgmed } = res.res.keep;
  for (let b = 0; b < bstyle.length; b++) if (bstyle[b] >= STYLE.BRICK && bstyle[b] <= STYLE.COURTYARD && !(bflag[b] & 24) && byear[b] < 166 && pz1[bp0[b]] - bgmed[b] > 650) N['old flats of brick and stone']++;
  for (const q of tally.to) { N[q.what] = (N[q.what] ?? 0) + 1; where.push([Math.round(j.at[0] - j.size / 2 + q.x), Math.round(j.at[1] - j.size / 2 + q.z), q.what]); }
}
for (const [k, v] of Object.entries(N)) console.log(String(v).padStart(6), k);
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(where));
process.exit(0);
