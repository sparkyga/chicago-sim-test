// What becomes of the porches that the pages ask for: drawn as asked or not, why not, and how wide (a tenth, the middle, nine tenths). node tests/tools/porches.mjs      --rule: of the houses without a page;  --list "wide->posts": where they are
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/porches`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { porches: `${root}/tests/sim/porches.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/porches.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root, SIM_QUIET: '1' } }).status ?? 1);
