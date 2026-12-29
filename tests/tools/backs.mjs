// How many houses have wooden stairs, decks and what else src/world/build/backs.ts and rooftop.ts build, in fifteen neighborhoods. Half a minute.
//   node tests/tools/backs.mjs [jobs] [places.json]      jobs: a file that keeps what the game asks of the workers, so that the next time starts at once; places.json: where all of it is
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/backs`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { backs: `${root}/tests/sim/backs.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/backs.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
