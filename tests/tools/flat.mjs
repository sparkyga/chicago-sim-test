// Film strips of the flat figures of "Walk" (src/landmarks/walk), without a browser.
//   node tests/tools/flat.mjs out.png [--n 10] [--size 150] [--wide 1.7] [--high 2] [--bright 1] [name ...]
// Names are those of STRIPS in src/landmarks/walk/strips.ts; none means all of them, one row each.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/flat`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { flat: `${root}/tests/sim/flatstrip.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/flat.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
