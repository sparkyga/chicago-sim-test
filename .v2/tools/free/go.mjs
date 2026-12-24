// Bundles a throw-away script against the game and runs it in Node:  node .v2/tools/free/go.mjs .v2/tools/free/scan.mjs out/v2
// `@/` in a script means the top of the repository. ROOT=/path/to/another/checkout runs the same script against that copy, for before and after.
import { spawnSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const here = fileURLToPath(new URL('../../..', import.meta.url)).replace(/[\\/]$/, ''), root = process.env.ROOT ?? here, f = resolve(process.argv[2]), n = (process.env.AS ?? basename(f, '.mjs')) + (process.env.ROOT ? '-other' : ''), out = `${process.env.OUT ?? `${here}/node_modules/.cache/free`}/built`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, resolve: { alias: { '@': root } }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { [n]: f }, output: { entryFileNames: '[name].mjs', chunkFileNames: `${n}-[name]-[hash].mjs` } } } });
process.exit(spawnSync(process.execPath, ['--max-old-space-size=6000', `${out}/${n}.mjs`, ...process.argv.slice(3)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
