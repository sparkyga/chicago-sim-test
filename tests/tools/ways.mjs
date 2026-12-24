// Surveys the whole map on foot and writes public/data/ways.bin: where one can stand, and between which squares of the router a fence, a bank or
// a wall is in the way (src/game/scout.ts). A square has one level: streets come first, then trails, then whoever is first. What that cuts off
// below a bridge or on top of one is kept as links between two squares. Routes use it. Run it again after a change to ground, buildings, bridges, fences or hand-built places.
// It takes about fifteen minutes on four cores. Without it routes still work, but they learn about a fence only when the player comes near.
// After a change to a single place, --near does only the tiles around it, in a minute, and puts them into the file that is there.
//   node tests/tools/ways.mjs [--near x z [metres]] [--parts 4] [--look out.pgm]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-ways`, /* beside the folder of run.mjs, which empties its own */ args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; };
let parts = Number(opt('--parts', Math.max(1, Math.min(4, availableParallelism())))); const t0 = Date.now(), file0 = `${root}/public/data/ways.bin`;
let some = null;
if (args.includes('--near')) {
  const i = args.indexOf('--near'), [x, z, r = 150] = args.slice(i + 1, i + 4).filter((v) => /^-?[\d.]+$/.test(v)).map(Number), M = JSON.parse(readFileSync(`${root}/public/data/manifest.json`, 'utf8')), c = M.chunk;
  const l = M.chunks.filter(([u, v]) => Math.hypot(Math.max(M.x0 + u * c - x, 0, x - M.x0 - (u + 1) * c), Math.max(M.z0 + v * c - z, 0, z - M.z0 - (v + 1) * c)) <= r).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  if (!l.length || !Number.isFinite(z)) { console.log('no tile there: --near x z [metres]'); process.exit(1); }
  parts = Math.min(parts, Math.ceil(l.length / 2)); some = Array.from({ length: parts }, (_, p) => l.slice(Math.round((p * l.length) / parts), Math.round(((p + 1) * l.length) / parts)).map((t) => t.join()).join(' '));
}
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { ways: `${root}/tests/sim/survey.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const codes = await Promise.all(Array.from({ length: parts }, (_, i) => new Promise((done) => spawn(process.execPath, ['--max-old-space-size=3500', `${out}/ways.mjs`, String(i), String(parts), `${out}/part${i}`, ...(some ? [some[i]] : [])], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done))));
if (codes.some((c) => c)) { console.log('a part failed, nothing written'); process.exit(1); }

const heads = codes.map((_, i) => JSON.parse(readFileSync(`${out}/part${i}.json`, 'utf8'))), { w, h, res } = heads[0], all = new Uint8Array(w * h);
// 255 stands for squares a part has nothing to say about.
const mine = heads.map((_, i) => readFileSync(`${out}/part${i}`)), kept = [];
if (some) { const b = gunzipSync(readFileSync(file0)), n = b.readUInt32LE(4), { a } = JSON.parse(b.subarray(8, 8 + n).toString()); all.set(b.subarray(8 + n + a.ways[1], 8 + n + a.ways[1] + a.ways[2])); const [, o, l] = a.links ?? ['i4', 0, 0], L = new Int32Array(b.buffer.slice(b.byteOffset + 8 + n + o, b.byteOffset + 8 + n + o + l * 4)); for (let i = 0; i < L.length; i += 3) if (mine.every((q) => q[L[i]] === 255)) kept.push([L[i], L[i + 1], L[i + 2]]); }
for (const b of mine) for (let k = 0; k < all.length; k++) if (b[k] !== 255) all[k] = b[k];
// The same container as all other map files: a header, then the arrays (src/world/format.ts).
const links = Int32Array.from([...kept, ...heads.flatMap((q) => q.links)].sort((p, q) => p[0] - q[0] || p[1] - q[1]).flat()), gap = Buffer.alloc((4 - (all.length % 4)) % 4), head = Buffer.from(JSON.stringify({ a: { ways: ['u1', 0, all.length], links: ['i4', all.length + gap.length, links.length] }, m: { w, h, res } })), pad = Buffer.alloc((4 - (head.length % 4)) % 4, 32), n = Buffer.alloc(8);
n.write('CHI1', 'latin1'); n.writeUInt32LE(head.length + pad.length, 4);
const file = gzipSync(Buffer.concat([n, head, pad, all, gap, Buffer.from(links.buffer)]), { level: 9 });
writeFileSync(file0, file);
if (opt('--look')) writeFileSync(opt('--look'), Buffer.concat([Buffer.from(`P5 ${w} ${h} 255\n`), Buffer.from(all.map((v) => (v & 1 ? (v & 2 ? 150 : 255) : 0) - (v & 0xf0 ? 70 : 0)))]));
let stands = 0, shut = 0; for (const v of all) { if (v & 1) { stands++; for (const e of [16, 32, 64, 128]) if (v & e) shut++; } }
console.log(`ways.bin: ${stands} squares one can stand on, ${shut} closed ways, ${links.length / 3} links on a second level (${heads.reduce((s, q) => s + q.bent, 0)} places without a straight one), ${Math.round(file.length / 1024)} KB, ${Math.round((Date.now() - t0) / 1000)} s`);
