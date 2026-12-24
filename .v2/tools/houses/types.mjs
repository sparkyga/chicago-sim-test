// A random handful of buildings of every type, each seen from the street in front of it, so that no kind is forgotten.
//   node .v2/tools/houses/types.mjs out.json [--n 12] [--seed 1] [--style brick,store] [--shop 1] [--angle 28] [--far 1] [--where x,z,r] [--rear] [--air] [--any: any house, not so many of each kind]
// Then: tour2 outdir --file out.json --cond bare --pre "$(cat .v2/tools/houses/bald.js)"   (bald.js hides trees and cars)
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { build } from 'vite';
const root = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), out = `${process.env.OUT ?? '/tmp/v2out'}/types`;
const a = process.argv.slice(2), to = a.shift(), o = { n: 12, seed: 1, angle: 28, far: 1 };
while (a.length) { const k = a.shift().slice(2); if (['rear', 'air', 'any'].includes(k)) o[k] = 1; else o[k] = a.shift(); }
(await import('node:fs')).mkdirSync(out, { recursive: true });
writeFileSync(`${out}/entry.ts`, `export { parsePack } from '${root}/src/world/format'; export * from '${root}/src/world/build/look';`);
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: `${out}/js`, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { m: `${out}/entry.ts` }, output: { entryFileNames: '[name].mjs' } } } });
const M = await import(`${out}/js/m.mjs?${Date.now()}`), dir = `${root}/public/data`;
const read = (f) => { let b = readFileSync(f); if (b[0] === 0x1f) b = gunzipSync(b); return M.parsePack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const NAMES = 'garage frame brick greystone courtyard store modern industrial bigbox civic tower_old tower_concrete tower_glass church parking canopy'.split(' ');
const man = JSON.parse(readFileSync(`${dir}/manifest.json`)), looks = read(`${dir}/houses.bin`).a, S = man.chunk, play = man.play;
const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const all = [], grid = new Map(), key = (x, z) => `${Math.floor(x / 32)},${Math.floor(z / 32)}`;
for (const [i, j] of man.chunks) {
  const p = read(`${dir}/c/${i}_${j}.bin`), A = p.a; if (!A.bstyle) continue;
  M.dress(A, looks, j * man.nx + i);
  const cx = man.x0 + i * S + S / 2, cz = man.z0 + j * S + S / 2;
  for (let b = 0; b < A.bstyle.length; b++) {
    const r0 = A.pr0[A.bp0[b]], ring = []; for (let k = A.rv0[r0]; k < A.rv0[r0 + 1]; k++) ring.push([cx + A.vxy[k * 2] / 100, cz + A.vxy[k * 2 + 1] / 100, A.vf[k]]);
    const X = ring.map((q) => q[0]), Z = ring.map((q) => q[1]), box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], q = { ring, box };
    for (let x = Math.floor(box[0] / 32); x <= Math.floor(box[1] / 32); x++) for (let z = Math.floor(box[2] / 32); z <= Math.floor(box[3] / 32); z++) { const g = `${x},${z}`; (grid.get(g) ?? grid.set(g, []).get(g)).push(q); }
    let top = 0; for (let k = A.bp0[b]; k < A.bp0[b + 1]; k++) top = Math.max(top, A.pz1[k] / 100);
    q.st = A.bstyle[b]; q.shop = A.bflag[b] & 1; q.flag = A.bflag[b]; q.h = top - A.bgmed[b] / 100; q.id = `${i}_${j}_${b}`; q.year = A.byear[b] ? A.byear[b] + 1800 : 0; q.lv = A.bfl[b]; q.look = M.lookOf(A, b); all.push(q);
  }
}
const hit = (x, z) => (grid.get(key(x, z)) ?? []).some((q) => x > q.box[0] && x < q.box[1] && z > q.box[2] && z < q.box[3] && inside(q.ring, x, z));
let s = Number(o.seed) * 7919 + 13; const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
const spots = [], want = o.style?.split(','), at = o.where?.split(',').map(Number);
for (let st = 0; st < (o.any ? 1 : 16); st++) {
  if (want && !want.includes(NAMES[st])) continue;
  const L = all.filter((q) => (o.any ? q.st > 0 && q.st < 15 : q.st === st) && !(q.flag & 4) && (o.shop === undefined || !!q.shop === (o.shop === '1')) && (!at || Math.hypot(q.ring[0][0] - at[0], q.ring[0][1] - at[1]) < at[2]) && inside(play, q.ring[0][0], q.ring[0][1]));
  for (let k = L.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [L[k], L[j]] = [L[j], L[k]]; }
  let n = 0;
  for (const q of L) {
    if (n >= Number(o.n)) break;
    const kind = o.rear ? 3 : 2; let best = null;
    q.ring.forEach((p, i) => { const e = q.ring[(i + 1) % q.ring.length], l = Math.hypot(e[0] - p[0], e[1] - p[1]); if ((p[2] & 3) === kind && l > 2.5) { const v = l + (p[2] & 4 ? 6 : 0); if (!best || v > best.v) best = { v, l, p, e }; } });
    if (!best) continue;
    const { p, e, l } = best, ux = (e[0] - p[0]) / l, uz = (e[1] - p[1]) / l, nx = -uz, nz = ux, mx = (p[0] + e[0]) / 2, mz = (p[1] + e[1]) / 2, side = n % 2 ? 1 : -1;
    let ok = null;
    for (const ang of [Number(o.angle), 12, 0, -Number(o.angle)]) { const w = (ang * side * Math.PI) / 180, dx = nx * Math.cos(w) + ux * Math.sin(w), dz = nz * Math.cos(w) + uz * Math.sin(w), D = Math.min(q.h > 26 ? 150 : 34, Math.max(9, Math.max(l * 0.85, q.h * 1.15) + 2.5)) * Number(o.far);
      let d = 1; while (d < D && !hit(mx + dx * (d + 1), mz + dz * (d + 1))) d += 1;
      if (!ok || d > ok.d + 2) ok = { d, x: mx + dx * d, z: mz + dz * d }; if (d >= D - 1) break; }
    if (ok.d < Math.min(7, 0.4 * Math.max(l, q.h))) continue;
    spots.push({ id: `${o.any ? 'any' : NAMES[st]}${n}`, look: o.air ? [ok.x, q.h + 22, ok.z, mx, q.h * 0.6, mz] : [ok.x, 1.7, ok.z, mx, Math.min(q.h * 0.46, 1.7 + ok.d * 0.55), mz], what: `${q.id} ${NAMES[q.st]}${q.shop ? ' shop' : ''} ${q.year} h${q.h.toFixed(1)} lv${q.lv} L${l.toFixed(0)} x${mx.toFixed(0)} z${mz.toFixed(0)}` });
    n++;
  }
}
writeFileSync(to, JSON.stringify(spots, null, 0));
console.log(spots.length, 'spots'); if (o.list) for (const q of spots) console.log(q.id, q.what);
