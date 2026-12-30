// The mean of the corners of mapped buildings as the worker takes it, which has to lie in the ring of `vacate` for the house to go: node .v2/bin/middles.mjs in.json out.json   in: { name: [x, z] inside the building }, out: { name: [x, z] }
import { readFileSync, writeFileSync } from 'node:fs'; import { build } from 'vite';
const root = process.cwd(), out = process.env.OUT + '/midb';
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, rollupOptions: { input: { f: root + '/src/world/format.ts' }, output: { entryFileNames: '[name].mjs' } } } });
globalThis.fetch = async (u) => new Response(readFileSync(String(u).replace(/^file:\/\//, '')));
const { loadPack } = await import(out + '/f.mjs'); const man = JSON.parse(readFileSync('public/data/manifest.json', 'utf8')), S = man.chunk, P = JSON.parse(readFileSync(process.argv[2], 'utf8')), R = {}, C = new Map();
for (const [k, [x, z]] of Object.entries(P)) for (let a = -1; a < 2 && !R[k]; a++) for (let c = -1; c < 2 && !R[k]; c++) {
  const i = Math.floor((x - man.x0) / S) + a, j = Math.floor((z - man.z0) / S) + c, id = `${i}_${j}`; let q = C.get(id); if (q === undefined) { try { q = (await loadPack(`file://${root}/public/data/c/${id}.bin`)).a; } catch { q = null; } C.set(id, q); } if (!q) continue;
  const { bp0, pr0, rv0, vxy } = q, X = man.x0 + (i + 0.5) * S, Z = man.z0 + (j + 0.5) * S, px = x - X, pz = z - Z;
  for (let b = 0; b + 1 < bp0.length; b++) { const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; let inn = false, mx = 0, mz = 0; for (let u = s, v = e - 1; u < e; v = u++) { const ax = vxy[u * 2] * .01, az = vxy[u * 2 + 1] * .01, bx = vxy[v * 2] * .01, bz = vxy[v * 2 + 1] * .01; mx += ax; mz += az; if (az > pz !== bz > pz && px < ((bx - ax) * (pz - az)) / (bz - az) + ax) inn = !inn; } if (inn) { R[k] = [+(mx / (e - s) + X).toFixed(2), +(mz / (e - s) + Z).toFixed(2)]; break; } }
}
writeFileSync(process.argv[3], JSON.stringify(R)); console.log(Object.keys(R).length, 'of', Object.keys(P).length);
