// Houses side by side that look the same and are no row: node tests/tools/twins.mjs      BOX=x0,z0,x1,z1 for a part of the map, LOOSE=1 also those that differ in their windows      ROWS=1 real rows of one build too      RUNS=4 lists where so many or more stand side by side and all look alike
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/twins`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { twins: `${root}/tests/sim/twins.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/twins.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root, SIM_QUIET: '1' } }).status ?? 1);
