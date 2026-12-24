// Prints a recorded clip as numbers: hips, ankles, trunk, wrists.   node tests/tools/strip.mjs is for looking; this is for reading.
//   node .v2/tools/hoops/clip.mjs shoot 0.5 1.9 0.08
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { build } from 'vite';
const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, ''), out = `${process.env.OUT ?? '/tmp/v2out'}/clip`;
if (!process.env.INNER) {
  await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { clip: `${root}/.v2/tools/hoops/clip.src.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
  process.exit(spawnSync(process.execPath, [`${out}/clip.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
}
