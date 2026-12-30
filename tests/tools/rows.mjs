// Has a front as many openings side by side as the photo it follows? Without a browser, half a minute: node tests/tools/rows.mjs [--list 20] [--every 1]
// --bare instead lists walls of 4 m and more toward a street that have no window over the ground floor, and fronts with none beside the door. The suite `rows` checks both.
// Counts them on the second floor of every home whose page says how many there are (`row`), the way the shader for walls lays them out, and prints by number and kind how often they agree. --list names places that do not.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/rows`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { rows: `${root}/tests/sim/rows.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/rows.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root, SIM_QUIET: '1' } }).status ?? 1);
