// What the rules make of the houses of the whole map, without a browser: counts, a sample to look at, and whether houses with a page stay as they are. Half a minute.
//   node tests/tools/oldhouses.mjs [--to 1945] [--from 0] [--save all.json] [--check all.json]      counts; --save writes the look of every building, --check says which ones with a page or with things made by hand differ from such a file
//   node tests/tools/oldhouses.mjs --spots spots.json [--n 60] [--seed 1] [--kind frame|brick|greystone|courtyard|store|modern]      a random sample, evenly by class and decade, as views for tests/tools/tour.cjs
//        --floors 1, --gable, --oriel, --tower, --plan 16: only those with so many floors, a pitched roof, a bay from the second floor on
//   node tests/tools/oldhouses.mjs --steps spots.json --n 12      houses with a page and a gable over a front that steps back
//   node tests/tools/oldhouses.mjs --pages spots.json --n 40      houses with a page, for a comparison picture by picture
//   node tests/tools/oldhouses.mjs --faults      what gave the rule away, counted
//   node tests/tools/oldhouses.mjs --at -1497,-726/810,20 --r 12      what the rules say about the houses there
//   node tests/tools/oldhouses.mjs --long 40      fronts that long and longer, which ones
//   node tests/tools/oldhouses.mjs --twins      how many houses by rule look like one beside them that was not built with them
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/oldhouses`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { oldhouses: `${root}/tests/sim/oldhouses.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/oldhouses.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
