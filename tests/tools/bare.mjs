// How many of the long high walls beside an alley (ten metres and more, from two storeys on) are blank, by kind and style. Some seconds on four cores.
//   node tests/tools/bare.mjs [places.json]      x, z, kind (0 party, 1 side, 2 front, 3 rear), plain, style, length, height, has a page
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/bare`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { bare: `${root}/tests/sim/bare.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const R = (await Promise.all([0, 1, 2, 3].map((p) => new Promise((done, no) => spawn(process.execPath, [`${out}/bare.mjs`, String(p), '4', `${out}/part${p}.json`], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('exit', (c) => (c ? no(new Error(`part ${p} failed`)) : done(JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))))))))).flat();
const N = {}; for (const r of R) { const k = `${['party', 'side', 'front', 'rear'][r[2]]}${r[3] ? ', plain' : ''}`; (N[k] ??= [0, 0]); N[k][0]++; N[k][1] += r[5]; }
for (const [k, [n, l]] of Object.entries(N).sort((p, q) => q[1][0] - p[1][0])) console.log(String(n).padStart(6), k.padEnd(14), `${(l / 1000).toFixed(1)} km`);
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(R));
