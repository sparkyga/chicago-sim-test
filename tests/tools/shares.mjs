// How ordinary houses by rule compare with those on street photos: node tests/tools/shares.mjs      the table, a few seconds. --fit moves the factors `STREET` in src/world/build/look.ts toward the photos (three or four times in a row)
// The notes are in fronts.json: 493 fronts by lot, seen by helpers who did not know what the rules make of them. Colours are fitted by hand, "street" in pipeline/colors.json.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/shares`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { shares: `${root}/tests/sim/shares.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/shares.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root, SIM_QUIET: '1' } }).status ?? 1);
