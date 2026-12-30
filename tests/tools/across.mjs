// What lies and stands across a sidewalk, as letters, so that one sees without a picture why it is narrow. A dozen places a second and core.
//   node tests/tools/across.mjs points.json [--parts 4]        points.json is a list of [x, z, nx, nz], or what narrow.mjs writes with --json
// Each place is 17 rows, one a metre along the walk, and 41 columns of 30 cm across it, from 6 m on one side to 6 m on the other along nx, nz. The point is in the middle.
// _ sidewalk  - other paving  , lawn or earth  . roadway  : paint  = ribbed plate  a alley  v drive  p car park  ^ sidewalk more than 60 cm higher or lower   B house  H made by hand  S steps  C car  X other block  F fence  T trunk or thick post  P pole
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-across`, i = process.argv.indexOf('--parts'), parts = i < 0 ? 4 : Number(process.argv[i + 1]), list = process.argv[2];
if (!list) { console.log('usage: node tests/tools/across.mjs points.json  (see the top of the file)'); process.exit(1); }
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { across: `${root}/tests/sim/across.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
writeFileSync(`${out}/points.json`, JSON.stringify(JSON.parse(readFileSync(list, 'utf8')).map((p) => p.slice(0, 4))));
const codes = await Promise.all(Array.from({ length: parts }, (_, p) => new Promise((done) => spawn(process.execPath, [`${out}/across.mjs`, String(p), String(parts), `${out}/points.json`, `${out}/part${p}.json`], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done)))); if (codes.some((c) => c)) process.exit(1);
for (const [n, x, z, nx, nz, rows, who] of Array.from({ length: parts }, (_, p) => JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))).flat().sort((a, b) => a[0] - b[0])) console.log(`#${n} ${x},${z} across ${nx},${nz}\n${rows.join('\n')}\n${who.join('; ')}\n`);
