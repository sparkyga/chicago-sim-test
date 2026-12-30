// Every page of the book as it really comes out, also those written as short lists or loops, for plain.py: node .v2/bin/pages.mjs out.json   [x, z, made, what] each, with `full` the whole pages
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { build } from 'vite';
const root = new URL('../..', import.meta.url).pathname.replace(/\/$/, ''), out = mkdtempSync('/tmp/pages-'), id = 'virtual:pages';
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, plugins: [{ name: 'p', resolveId: (s) => s.endsWith(id) ? '\0' + id : null, load: (s) => s === '\0' + id ? `export { PARTS } from '${root}/src/world/book/shelf.ts'; export { HUNG } from '${root}/src/world/hung.ts';` : null }],
  build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { pages: id }, output: { entryFileNames: '[name].mjs' } } } });
const { PARTS, HUNG } = await import(`${out}/pages.mjs`), P = [];
if (process.env.EVERY) { const F = []; for (const [n, p] of Object.entries(PARTS)) for (const g of p.it ?? await p.come()) F.push({ ...g, part: n }); writeFileSync(process.env.EVERY, JSON.stringify(F)); }
for (const [n, p] of Object.entries(PARTS)) for (const g of p.it ?? await p.come()) P.push(process.env.FULL || process.argv[3] === 'full' ? { ...g, file: n } : [g.at[0], g.at[1], g.made ? 1 : 0, g.what, g.wall ?? null]);
writeFileSync(process.argv[2], JSON.stringify({ pages: P, hung: HUNG.filter((h) => !h[2]).map((h) => [h[0], h[1]]) })); rmSync(out, { recursive: true });
console.log(P.length, 'pages', HUNG.length, 'hung');
