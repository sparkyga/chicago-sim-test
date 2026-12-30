// Columns of the L that stand in the lane of an alley, on the whole map, before and after the rule of src/world/build/legs.ts: node tests/tools/columns.mjs [--list]      five seconds
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/columns`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { columns: `${root}/tests/sim/columns.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/columns.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
