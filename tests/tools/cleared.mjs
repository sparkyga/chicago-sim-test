// The outlines in which hand-built places take mapped buildings away: what stands there is drawn whole by hand. For .v2/bin/plain.py, which strikes these off its list.
//   node tests/tools/cleared.mjs out.json
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/cleared`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { cleared: `${root}/tests/sim/cleared.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/cleared.mjs`, resolve(process.argv[2])], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
