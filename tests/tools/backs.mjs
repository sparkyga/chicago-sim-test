// How many houses have wooden stairs, decks and what else src/world/build/backs.ts and rooftop.ts build, on the whole map, and which floors stand in a house or on pavement. A minute on four cores.
//   node tests/tools/backs.mjs [places.json]      places.json: where all of it is
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/backs`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { backs: `${root}/tests/sim/backs.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const R = await Promise.all([0, 1, 2, 3].map((p) => new Promise((done, no) => spawn(process.execPath, [`${out}/backs.mjs`, String(p), '4', `${out}/part${p}.json`], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('exit', (c) => (c ? no(new Error(`part ${p} failed`)) : done(JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))))))));
const N = {}; for (const { N: n } of R) for (const k in n) N[k] = (N[k] ?? 0) + n[k];
for (const [k, v] of Object.entries(N)) console.log(String(v).padStart(6), k);
const bad = R.flatMap((r) => r.bad); console.log(String(bad.length).padStart(6), 'floors in a house or on pavement', bad.join('; '));
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(R.flatMap((r) => r.where)));
