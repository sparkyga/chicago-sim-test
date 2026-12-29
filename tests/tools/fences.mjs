// Counts on the whole map where fences, gates and garden walls stand in something: steps, porches, walls, trunks, posts, walks, in the way to a door or before a garage, beside or across another fence, over or under the ground.
// Those of the map and by rule from fences.bin are `map`, those of the houses (yards.ts) `yard`. What is built by hand is not looked at. Two minutes on four cores.
//   node tests/tools/fences.mjs [--parts 4] [--near x,z,r] [--out list.json]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-fences`, opt = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; }, near = opt('--near', ''), parts = Number(opt('--parts', 4));
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { fences: `${root}/tests/sim/fences.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const codes = await Promise.all(Array.from({ length: parts }, (_, p) => new Promise((done) => spawn(process.execPath, [`${out}/fences.mjs`, String(p), String(parts), `${out}/part${p}.json`, near], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done))));
if (codes.some((c) => c)) { console.log('a part failed'); process.exit(1); }
const R = Array.from({ length: parts }, (_, p) => JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))), sum = {}, plus = (k, v) => { if (Array.isArray(v)) { sum[k] ??= [0, 0]; sum[k][0] += v[0]; sum[k][1] += v[1]; } else sum[k] = (sum[k] ?? 0) + v; };
for (const r of R) for (const [k, v] of Object.entries(r.sum)) plus(k, v);
const { metres = 0, stretches = 0, ...rest } = sum; console.log(`${(metres / 1000).toFixed(1)} km of fence in ${stretches} stretches`);
for (const [k, [n, m]] of Object.entries(rest).sort()) console.log(`  ${k.padEnd(14)} ${String(n).padStart(6)}${m ? `  ${m.toFixed(0)} m` : ''}`);
if (opt('--out')) writeFileSync(opt('--out'), `[\n${R.flatMap((r) => r.bad).map((b) => JSON.stringify(b)).join(',\n')}\n]\n`);
