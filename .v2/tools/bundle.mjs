// node .v2/tools/bundle.mjs [tag]   Builds this copy of the game into $OUT/site/<tag> in about 4 seconds. A look then uses exactly this state,
// whatever is edited meanwhile, and the page loads one script instead of hundreds. window.kit and window.dom are src/ui/kit.ts and dom.ts.
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const tag = process.argv[2] ?? 'now', root = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, ''), site = `${process.env.OUT ?? `${root}/node_modules/.cache/look`}/site`;
const t0 = Date.now();
await build({ root, configFile: false, logLevel: 'error', publicDir: false, base: './', worker: { format: 'es' }, plugins: [{ name: 'hooks', transform(c, id) { if (id.endsWith('/src/main.ts')) return `import * as kit__ from './ui/kit';\nimport * as dom__ from './ui/dom';\n${c}\nObject.assign(window, { kit: kit__, dom: dom__ });`; } }], build: { outDir: `${site}/${tag}`, emptyOutDir: true, minify: false, target: 'es2022', chunkSizeWarningLimit: 9000, reportCompressedSize: false, rollupOptions: { input: { main: `${root}/index.html` } } } });
console.log(`built ${tag} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
