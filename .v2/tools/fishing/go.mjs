// Runs a script with the game's own modules, without a browser:   node .v2/tools/fishing/go.mjs script.mjs [arguments]     ROOT=<other checkout> runs it with that one's game.
// In the script `@/` is the checkout: import { boot } from '@/tests/sim/boot.mjs'.
import { spawnSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { build } from 'vite';
const root = resolve(process.env.ROOT ?? process.cwd()), f = resolve(process.argv[2]), n = basename(f).replace(/\.m?[jt]s$/, ''), out = `${process.env.OUT ?? '/tmp/v2out'}/go/${basename(root)}/${n}-${process.pid}`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, resolve: { alias: { '@': root } }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { [n]: f }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/${n}.mjs`, ...process.argv.slice(3)], { env: { ...process.env, SIM_ROOT: root }, stdio: 'inherit' }).status ?? 1);
