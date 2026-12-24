// How long the blocks of the map take to build, without a browser, and whether they come out as before.
//   node tests/tools/blocks.mjs [--save a.json --parts 1] [--check a.json --parts 1] [--rounds 4] [--each] [--every 3] [--jobs file] [--prof dir] [x,z ...]
// `--jobs` keeps what the game asks of the workers in a file, so that the next time starts at once; `--every 3` takes only every third block. `--save` writes a check sum of every block, `--check` compares with it. `--prof` writes a CPU profile into a folder.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/blocks`, args = process.argv.slice(2), k = args.indexOf('--prof'), prof = k < 0 ? null : args.splice(k, 2)[1];
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { blocks: `${root}/tests/sim/blocks.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [...(prof ? ['--cpu-prof', '--cpu-prof-dir', prof] : []), `${out}/blocks.mjs`, ...args], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
