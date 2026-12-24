// Triangles and build time of the 20 chunks with most buildings, without a browser.   node .v2/tools/houses/cost.mjs [out.json] [compare.json]
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { build } from 'vite';
const root = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), out = `${process.env.OUT ?? '/tmp/v2out'}/cost`;
const L = existsSync(`${root}/src/world/build/look.ts`);
const entry = `${out}/entry.ts`; (await import('node:fs')).mkdirSync(out, { recursive: true });
writeFileSync(entry, `export { parsePack } from '${root}/src/world/format'; export { HeightGrid, buildGround } from '${root}/src/world/build/ground'; export { buildFacades } from '${root}/src/world/build/facades'; export { buildProps } from '${root}/src/world/build/props'; export { buildFar } from '${root}/src/world/build/buildings';${L ? `export * as look from '${root}/src/world/build/look';` : ''}`);
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: `${out}/js`, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { m: entry }, output: { entryFileNames: '[name].mjs' } } } });
const M = await import(`${out}/js/m.mjs?${Date.now()}`), dir = `${root}/public/data`;
const read = (f) => { let b = readFileSync(f); if (b[0] === 0x1f) b = gunzipSync(b); return M.parsePack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const looks = L && existsSync(`${dir}/houses.bin`) ? read(`${dir}/houses.bin`) : null, man = JSON.parse(readFileSync(`${dir}/manifest.json`));
const all = readdirSync(`${dir}/c`).map((f) => { const p = read(`${dir}/c/${f}`); return [f, p.a.bstyle?.length ?? 0]; }).sort((a, b) => b[1] - a[1]).slice(0, 20);
const res = {}; let sum = { tri: 0, near: 0, ms: 0, kb: 0 };
for (let round = 0; round < 3; round++) for (const [f, n] of all) {
  const p = read(`${dir}/c/${f}`), a = p.a, H = new M.HeightGrid(a.hgt), [i, j] = f.replace('.bin', '').split('_').map(Number);
  const t0 = performance.now(); if (looks) { M.look.dress(a, looks.a, j * man.nx + i); M.look.cutCorners?.(a); M.look.settle?.(a, 256); } // as worker.ts does it
  const F = M.buildFacades(p), t1 = performance.now(), P = M.buildProps(p, 256, H, [], [], [], []), t2 = performance.now();
  const kb = [...Object.values(F), ...Object.values(P)].reduce((s, v) => s + (v?.byteLength ?? 0), 0) / 1024;
  const r = (res[f] ??= { n, ms: 1e9 }); Object.assign(r, { facades: F.idx.length / 3, facadesFar: (F.shell ?? F.idx.length) / 3, props: P.idx.length / 3, kb: Math.round(kb), ms: Math.min(r.ms, t2 - t0) });
}
const old = process.argv[3] && JSON.parse(readFileSync(process.argv[3]));
for (const [f, r] of Object.entries(res)) { sum.tri += r.facades + r.props; sum.near += r.facadesFar + r.props; sum.ms += r.ms; sum.kb += r.kb; if (old) console.log(f, r.n, `${old[f].facades + old[f].props} -> ${r.facades + r.props} (${((r.facades + r.props) / (old[f].facades + old[f].props) * 100 - 100).toFixed(0)} %)  ${old[f].ms.toFixed(0)} -> ${r.ms.toFixed(0)} ms`); }
console.log(`20 chunks: ${sum.tri} triangles, shell and props ${sum.near}, ${(sum.ms / 20).toFixed(1)} ms per chunk, ${(sum.kb / 20).toFixed(0)} KB per chunk`);
if (old) { const o = Object.values(old).reduce((s, r) => [s[0] + r.facades + r.props, s[1] + r.ms, s[2] + r.kb], [0, 0, 0]); console.log(`before: ${o[0]} triangles, ${(o[1] / 20).toFixed(1)} ms, ${(o[2] / 20).toFixed(0)} KB; triangles ${((sum.tri / o[0]) * 100 - 100).toFixed(1)} %`); }
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(res));
