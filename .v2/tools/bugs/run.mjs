// Runs a script against the game without a browser: node .v2/tools/bugs/run.mjs script.mjs [args]. In the script `@repo` is the root of the repository, such as
//   import { boot, pause } from '@repo/tests/sim/boot.mjs'
import { build } from 'vite';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, ''), f = path.resolve(process.argv[2]), n = path.basename(f).replace(/\.mjs$/, ''), out = `${process.env.OUT ?? '/tmp'}/run/${n}-${process.pid}`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, resolve: { alias: { '@repo': root } }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { [n]: f }, output: { entryFileNames: '[name].mjs' } } } });
spawn(process.execPath, ['--expose-gc', `${out}/${n}.mjs`, ...process.argv.slice(3)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', (c) => { process.exit(c ?? 1); });
