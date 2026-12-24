// Runs a throw-away script inside the game without a browser:   node .v2/tools/race/go.mjs script.mjs args...
// In the script '@' is the root of the repository: import { boot } from '@/tests/sim/boot.mjs'
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/go`, src = resolve(process.argv[2]), name = src.replace(/^.*\//, '').replace(/\.m?[jt]s$/, '');
mkdirSync(out, { recursive: true });
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, resolve: { alias: { '@': root } }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { [name]: src }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/${name}.mjs`, ...process.argv.slice(3)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
