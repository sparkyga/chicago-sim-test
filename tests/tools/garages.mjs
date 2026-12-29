// Which walls of the garages have a door, on the whole map, and whether a car gets out there: paving within six metres and nothing before it. Under a minute on four cores.
//   node tests/tools/garages.mjs [places.json] [--list "doors into a yard"] [--poles]      places.json: where all of it is. --poles: the doors with a pole before them go into pipeline/alleys.json, and pipeline/build_alleys.py looks for another place
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/garages`, at = process.argv.indexOf('--list');
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { garages: `${root}/tests/sim/garages.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const R = await Promise.all([0, 1, 2, 3].map((p) => new Promise((done, no) => spawn(process.execPath, [`${out}/garages.mjs`, String(p), '4', `${out}/part${p}.json`], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('exit', (c) => (c ? no(new Error(`part ${p} failed`)) : done(JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))))))));
const N = {}, where = R.flatMap((r) => r.where); for (const { N: n } of R) for (const k in n) N[k] = (N[k] ?? 0) + n[k];
for (const [k, v] of Object.entries(N).sort((p, q) => q[1] - p[1])) console.log(String(v).padStart(6), k);
if (at > 0) console.log(where.filter((w) => w[2] === process.argv[at + 1]).map((w) => `${w[0]},${w[1]}`).join('  '));
if (process.argv.includes('--poles')) { const f = `${root}/pipeline/alleys.json`; writeFileSync(f, `[\n${[...JSON.parse(readFileSync(f, 'utf8')), ...R.flatMap((r) => r.shut)].map((v) => JSON.stringify(v)).join(',\n')}\n]`); }
if (process.argv[2] && !process.argv[2].startsWith('--')) writeFileSync(process.argv[2], JSON.stringify(where));
