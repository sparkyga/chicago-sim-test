// Counts what is wrong with the front walks of all houses: beside the steps, short of the sidewalk or over it, under the lawn, over other paving. A minute on four cores; the first time, and with
// --fresh after places made by hand have changed, two more to ask the game what it wants of its workers.
//   node tests/tools/walks.mjs [--parts 4] [--fresh] [--near x,z] [--list check] [--max 12] [--json file] [--edges] [--lanes file]
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-walks`, opt = (n, v) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? v : process.argv[i + 1]; }, parts = Number(opt('parts', 4)), near = opt('near', '');
mkdirSync(out, { recursive: true });
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: `${out}/js`, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { walks: `${root}/tests/sim/walks.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
if (process.argv.includes('--fresh')) for (let p = 0; p < parts; p++) rmSync(`${out}/jobs${p}of${parts}`, { force: true });
const codes = await Promise.all(Array.from({ length: parts }, (_, p) => new Promise((done) => spawn(process.execPath, [`${out}/js/walks.mjs`, String(p), String(parts), `${out}/part${p}.json`, `${out}/jobs${p}of${parts}`, near], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done))));
if (codes.some((c) => c)) { console.log('a part failed'); process.exit(1); }
const R = codes.map((_, p) => JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))), all = {}, sum = {};
for (const { out: o, count } of R) { for (const [k, v] of Object.entries(o)) (all[k] ??= []).push(...v); for (const [k, v] of Object.entries(count)) sum[k] = (sum[k] ?? 0) + v; }
console.log(Object.entries(sum).map(([k, v]) => `${v} ${k}`).join(', '));
for (const [k, v] of Object.entries(all).sort((a, b) => b[1].length - a[1].length)) console.log(`${String(v.length).padStart(6)}  ${k.padEnd(34)} ${v.filter((_, i) => i % Math.ceil(v.length / (opt('list') === k ? Number(opt('max', 12)) : 3)) === 0).map((p) => `${p[0]},${p[1]}${p[2] ? ` (${p[2]})` : ''}`).join('  ')}`);
if (process.argv.includes('--edges')) { // where a walk goes on into the next block: the place where it meets the paving there, in decimetres of the world, and 1 for a roadway
  const E = [...new Set(R.flatMap((r) => r.edges).map(([x, z, k]) => `${Math.round(x * 10)},${Math.round(z * 10)}${k === 1 ? ',1' : ''}`))].sort((a, b) => a.split(',')[1] - b.split(',')[1] || a.split(',')[0] - b.split(',')[0]);
  writeFileSync(`${root}/src/world/build/leadends.ts`, `/** Made by tests/tools/walks.mjs --edges, see leads.ts. */\nexport const LEADENDS = '${E.join(' ')}';\n`); console.log(`${E.length} walks go on in the next block`);
}
if (opt('lanes')) writeFileSync(opt('lanes'), JSON.stringify(R.flatMap((r) => r.lanes))); // four corners of every walk and of the way out of every door, for passage.mjs
if (opt('json')) writeFileSync(opt('json'), JSON.stringify(all));
